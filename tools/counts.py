"""把点单人数汇总到 data/counts.js，由 GitHub 每小时运行。只写整数，读不全就保留旧数字。
用法: python3 tools/counts.py [计数地址]"""
import json, pathlib, re, sys, time, urllib.error, urllib.request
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
        new = {}
        for k in ids:
            n = max(read(k), old['books'].get(k, 0)); time.sleep(.4)
            if n: new[k] = n
    except Exception as e: return print('::warning::这次没读到人数，保留旧数字：', repr(e)[:200])
    OUT.write_text('window.COUNTS = ' + json.dumps({'total': total, 'books': new}, sort_keys=True) + ';\n')
    print('点单', total, '次，', len(new), '本书有人点')
if __name__ == '__main__': main()
