"""在自己电脑上看网站：python3 tools/dev.py [端口]
提交表单时不会寄邮件，只把内容写到终端。书名写“测试失败”会假装寄信失败。"""
import http.server, json, os, pathlib, sys
os.chdir(pathlib.Path(__file__).resolve().parent.parent)
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def do_GET(self):
        if self.path.split('?')[0] != '/config.js': return super().do_GET()
        self.reply(200, 'text/javascript', open('config.js').read() + "\nSITE.endpoint = '/test-mail';\n")
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        print('收到：', json.dumps(d, ensure_ascii=False), flush=True)
        bad = '测试失败' in d.get('书单外的', '')
        self.reply(500 if bad else 200, 'application/json', json.dumps({'success': 'false' if bad else 'true'}))
    def reply(self, code, typ, s):
        b = s.encode(); self.send_response(code); self.send_header('Content-Type', typ + '; charset=utf-8'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
http.server.ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1]) if len(sys.argv) > 1 else 8765), H).serve_forever()
