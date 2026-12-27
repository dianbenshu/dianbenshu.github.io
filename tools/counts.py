"""把点单人数汇总到 data/counts.js，由 GitHub 每小时运行。只写整数，读不全就保留旧数字。
用法: python3 tools/counts.py [计数地址]"""
import concurrent.futures as cf, json, pathlib, re, sys, time, urllib.error, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/counts.js'
BASE = sys.argv[1] if len(sys.argv) > 1 else re.search(r"count: '([^']*)'", (ROOT / 'config.js').read_text())[1]

def bid(b):   # 和 app.js 里的 bid 一样
    h, u = 0, '|'.join([b['t'], b['a'], b.get('sub', '')]).encode('utf-16-be')
    for i in range(0, len(u), 2): h = (h * 31 + u[i] * 256 + u[i + 1]) % 2**32
    return 'b%08x' % h

def read(k):
    for n in range(4):
        try:
            r = urllib.request.Request(BASE.replace('/hit/', '/get/') + k, headers={'User-Agent': 'booklist-counts'})
            return max(0, int(json.load(urllib.request.urlopen(r, timeout=15))['value']))
        except urllib.error.HTTPError as e:
            if e.code == 404: return 0
            if e.code < 429: raise
            err = e
        except Exception as e: err = e
        time.sleep(5 * (n + 1))
    raise err

def main():
    if not BASE: return print('没有开计数')
    old = json.loads(re.search(r'=\s*(\{.*\})', OUT.read_text())[1])
    ids = [bid(json.loads(l.rstrip(','))) for l in (ROOT / 'data/books.js').read_text().split('\n') if l.startswith('{')]
    assert len(set(ids)) == len(ids), '两本书的编号撞了'
    try:
        total = read('all')
        if total <= old['total']: return print('没有新点单', total)
        # 书按编号最后一位分成 16 组，每组也有一个数；只读有变化的组里的书
        with cf.ThreadPoolExecutor(3) as p:
            def many(ks): return dict(p.map(lambda k: (k, read(k), time.sleep(.7))[:2], ks))
            groups = many(['grp-' + x for x in '0123456789abcdef'])
            moved = [k for k in ids if groups['grp-' + k[-1]] > old.get('groups', {}).get('grp-' + k[-1], 0)]
            new = {**old['books'], **{k: max(n, old['books'].get(k, 0)) for k, n in many(moved).items()}}
            new = {k: n for k, n in new.items() if n and k in ids}
    except Exception as e: return print('::warning::这次没读到人数，保留旧数字：', repr(e)[:200])
    OUT.write_text('window.COUNTS = ' + json.dumps({'total': total, 'groups': {k: n for k, n in groups.items() if n}, 'books': new}, sort_keys=True) + ';\n')
    print('点单', total, '次，', len(new), '本书有人点')
if __name__ == '__main__': main()
