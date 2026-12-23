"""Serves the site at http://127.0.0.1:5192 with range requests, so films can seek."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import os,re,sys,webbrowser
os.chdir(os.path.dirname(os.path.abspath(__file__)))
class H(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.avif':'image/avif','.mp4':'video/mp4'}
    def end_headers(self):self.send_header('Cache-Control','no-cache');super().end_headers()
    def log_message(self,*a):pass
    def do_GET(self):
        m=re.match(r'bytes=(\d+)-(\d*)$',self.headers.get('Range',''));p=self.translate_path(self.path)
        if not m or not os.path.isfile(p):return super().do_GET()
        n=os.path.getsize(p);a=int(m[1]);b=min(int(m[2] or n-1),n-1)
        if a>=n:return self.send_error(416)
        self.send_response(206);self.send_header('Content-Type',self.guess_type(p));self.send_header('Accept-Ranges','bytes');self.send_header('Content-Range',f'bytes {a}-{b}/{n}');self.send_header('Content-Length',str(b-a+1));self.end_headers()
        try:
            with open(p,'rb') as f:
                f.seek(a);left=b-a+1
                while left>0:
                    d=f.read(min(1<<18,left))
                    if not d:break
                    self.wfile.write(d);left-=len(d)
        except (ConnectionError,OSError):pass
class Server(ThreadingHTTPServer):request_queue_size=128;daemon_threads=True
s=Server(('127.0.0.1',5192),H)
if '--open' in sys.argv:webbrowser.open('http://127.0.0.1:5192')
s.serve_forever()
