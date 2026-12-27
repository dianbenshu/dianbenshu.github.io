"""给 data/books.js 里的书找封面，存到 covers/。
用法: python3 tools/get_covers.py find   按书名和作者在微信读书的公开搜索里找，结果写进 tools/covers.json
      python3 tools/get_covers.py save   把找到的封面缩成小图存好，并在 books.js 里填上 cover"""
import json, re, sys, time, pathlib, subprocess, tempfile, urllib.request, urllib.parse, concurrent.futures as cf
ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA, MAP, DIR = ROOT / 'data/books.js', ROOT / 'tools/covers.json', ROOT / 'covers'
UA = {'User-Agent': 'Mozilla/5.0'}
norm = lambda s: re.sub(r'[\W_]', '', s or '').lower()
key = lambda b: b['t'] + '|' + b.get('sub', '') + '|' + b['a']

def load(): return [json.loads(l.rstrip(',')) for l in DATA.read_text().split('\n') if l.startswith('{')]
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25).read()
        except Exception as e: err = e; time.sleep(2 + 3 * i)
    raise err

def names(a): return [n for n in (norm(re.split(r'[·.]', x)[-1]) for x in re.split(r'[\s、,，]+', a)) if len(n) > 1]
def score(b, i):
    t, full, T = norm(b['t']), norm(b['t'] + b.get('sub', '')), norm(i['title'])
    s = 0
    if T == full or T == t: s = 60
    elif T.startswith(full): s = 55
    elif T.startswith(t): s = 45
    elif t in T: s = 25
    if s and b.get('sub') and norm(b['sub'])[:5] in T: s += 10
    A = norm(i.get('author')); n = names(b['a'])
    if s and n and any(x in A for x in n): s += 40
    return s

def find1(b):
    best = (0, None)
    for q in dict.fromkeys([b['t'], b['t'] + ' ' + b['a'].split(' ')[0]]):
        d = json.loads(get('https://weread.qq.com/web/search/global?count=15&keyword=' + urllib.parse.quote(q)))
        time.sleep(.3)
        for x in d.get('books', []):
            i = x['bookInfo']; s = score(b, i)
            if i.get('cover') and s > best[0]: best = (s, i)
        if best[0] >= 85: break
    s, i = best
    return key(b), dict(score=s, title=i['title'], author=i.get('author'), id=i['bookId'], cover=i['cover']) if i else dict(score=0)

def find():
    old = json.loads(MAP.read_text()) if MAP.exists() else {}
    todo = [b for b in load() if key(b) not in old]
    with cf.ThreadPoolExecutor(4) as p:
        for f in cf.as_completed([p.submit(find1, b) for b in todo]):
            try: k, v = f.result(); old[k] = v
            except Exception as e: print('出错', repr(e)[:100])
    MAP.write_text(json.dumps(old, ensure_ascii=False, indent=0))
    print('共', len(old), '对得上', sum(v['score'] >= 85 for v in old.values()), '要人看', sum(0 < v['score'] < 85 for v in old.values()), '没找到', sum(not v['score'] for v in old.values()))

def save1(k, v):
    import io
    from PIL import Image
    f = DIR / (re.sub(r'[^\w-]', '', str(v['id'])) + '.jpg')
    if not f.exists():
        u, im = v['cover'], None
        for x in dict.fromkeys([re.sub(r'/(s|t\d)_', '/t7_', u), re.sub(r'/(s|t\d)_', '/t6_', u), u]):
            try: n = Image.open(io.BytesIO(get(x))).convert('RGB')
            except Exception: continue
            if not im or n.width > im.width: im = n
            if im.width >= 192: break
        if not im: return k, None
        if im.width > 192: im = im.resize((192, round(im.height * 192 / im.width)), Image.LANCZOS)
        im.save(f, quality=80, optimize=True, progressive=True)
    return k, f.name

def save():
    DIR.mkdir(exist_ok=True); m = json.loads(MAP.read_text())
    with cf.ThreadPoolExecutor(6) as p: got = dict(p.map(lambda x: save1(*x), [(k, v) for k, v in m.items() if v.get('cover')]))
    out = []
    for l in DATA.read_text().split('\n'):
        if l.startswith('{'):
            b = json.loads(l.rstrip(',')); c = got.get(key(b))
            if c: b['cover'] = c
            l = json.dumps(b, ensure_ascii=False) + (',' if l.endswith(',') else '')
        out.append(l)
    DATA.write_text('\n'.join(out))
    print('存好', sum(bool(v) for v in got.values()), '没存成', [k for k, v in got.items() if not v])

if __name__ == '__main__': {'find': find, 'save': lambda: save()}[sys.argv[1]]()
