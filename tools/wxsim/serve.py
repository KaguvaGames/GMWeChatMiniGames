"""wxsim server: serves a WeChat Mini Game folder to the simulator page.

    python tools/wxsim/serve.py <mini game folder> [port]      then open http://127.0.0.1:<port>/__sim/sim.html

Routes:
  /__sim/<file>   the simulator (sim.html, sim_main.js, wxsim_worker.js)
  /__mod/<path>   a game JS file wrapped as a CommonJS module, like WeChat's require(): own scope, require/module/exports
  /<path>         raw game files (package files read by wx.getFileSystemManager, images, wx.request)
The worker script is served with Content-Security-Policy "script-src 'self'": no eval, no new Function, no
WebAssembly, as in WeChat.
"""
import http.server, json, os, sys, threading
from socketserver import ThreadingMixIn

SIM = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8790
TYPES = {'.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
         '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.html': 'text/html', '.wasm': 'application/wasm', '.txt': 'text/plain'}


class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body, ctype='application/octet-stream', extra=None):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split('?')[0]
        try:
            from urllib.parse import unquote
            path = unquote(path)
        except Exception:
            pass
        if path.startswith('/__sim/'):
            f = os.path.join(SIM, path[len('/__sim/'):])
            if not os.path.isfile(f):
                return self.send(404, b'not found')
            extra = {}
            if f.endswith('wxsim_worker.js'):
                extra['Content-Security-Policy'] = "script-src 'self'"
            return self.send(200, open(f, 'rb').read(), TYPES.get(os.path.splitext(f)[1], 'application/octet-stream'), extra)
        if path.startswith('/__mod/'):
            rel = path[len('/__mod/'):]
            f = os.path.normpath(os.path.join(GAME, rel))
            if not f.startswith(GAME) or not os.path.isfile(f):
                return self.send(404, b'module not found')
            code = open(f, 'rb').read().decode('utf-8-sig')
            body = ('__wxsim_define(%s, function (require, module, exports, wx, GameGlobal) {\n%s\n});\n' % (json.dumps(rel), code)).encode('utf-8')
            return self.send(200, body, 'text/javascript')
        if path == '/__game':
            return self.send(200, json.dumps({'root': GAME}).encode(), 'application/json')
        f = os.path.normpath(os.path.join(GAME, path.lstrip('/')))
        if not f.startswith(GAME) or not os.path.isfile(f):
            return self.send(404, b'not found')
        return self.send(200, open(f, 'rb').read(), TYPES.get(os.path.splitext(f)[1].lower(), 'application/octet-stream'),
                         {'Access-Control-Allow-Origin': '*'})

    def do_POST(self):
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        if self.path.startswith('/__echo'):
            return self.send(200, data, self.headers.get('Content-Type', 'application/octet-stream'))
        return self.send(404, b'')


class Server(ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = False   # on Windows True lets two servers share a port
    request_queue_size = 128


if __name__ == '__main__':
    print('wxsim: serving %s on http://127.0.0.1:%d/__sim/sim.html' % (GAME, PORT), flush=True)
    Server(('127.0.0.1', PORT), Handler).serve_forever()
