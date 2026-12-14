"""Syncast local preview with HTTP byte ranges for video seeking. Python 3 only."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse,re,shutil,webbrowser
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kw):
        self.byte_range=None
        super().__init__(*args,directory=str(Path(__file__).resolve().parent),**kw)
    def end_headers(self):
        if self.path.split("?",1)[0].endswith((".js", ".css", ".html")) or self.path.split("?",1)[0] == "/":
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()
    def send_head(self):
        path=Path(self.translate_path(self.path))
        if not path.is_file():return super().send_head()
        f=path.open('rb');size=path.stat().st_size
        header=self.headers.get('Range')
        start,end=0,size-1
        if header:
            m=re.fullmatch(r'bytes=(\d*)-(\d*)',header.strip())
            if not m or not (m[1] or m[2]):
                f.close();self.send_error(416);return None
            if m[1]:start=int(m[1]);end=min(int(m[2]) if m[2] else end,end)
            else:start=max(0,size-int(m[2]))
            if start>=size or end<start:
                f.close();self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.end_headers();return None
            self.byte_range=(start,end);self.send_response(206);self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
        else:self.send_response(200)
        self.send_header('Content-Type',self.guess_type(str(path)));self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(end-start+1));self.send_header('Last-Modified',self.date_time_string(path.stat().st_mtime));self.end_headers();f.seek(start);return f
    def copyfile(self,source,outputfile):
        if self.byte_range is None:return shutil.copyfileobj(source,outputfile)
        remaining=self.byte_range[1]-self.byte_range[0]+1
        while remaining:
            block=source.read(min(65536,remaining))
            if not block:break
            try:outputfile.write(block)
            except (BrokenPipeError,ConnectionResetError):break
            remaining-=len(block)
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=8766);parser.add_argument('--open',action='store_true',help='Open the app in the default browser');args=parser.parse_args()
    try:
        server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    except OSError as exc:
        raise SystemExit(f'Cannot start port {args.port}: {exc}. Stop the old server or use --port 8767.')
    base=f'http://127.0.0.1:{args.port}/'
    print(f'Syncast v0.3.2 | files: {Path(__file__).resolve().parent}',flush=True)
    print(f'Presentation (app only): {base}',flush=True)
    print(f'Studio (task controls): {base}?mode=studio',flush=True)
    if args.open:webbrowser.open(base)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
