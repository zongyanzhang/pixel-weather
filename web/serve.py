"""Serve this extracted portable folder on the current device only.

Media supports single HTTP byte ranges: Chromium/Safari can read the Ogg/AAC
end metadata and avoid an incorrect estimated duration / premature crossfade.
"""
import argparse,http.server,webbrowser,threading,re,os
from pathlib import Path
ROOT=Path(__file__).resolve().parent
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k):self._remaining=None;super().__init__(*a,directory=str(ROOT),**k)
    def log_message(self,fmt,*args):pass
    def send_head(self):
        self._remaining=None
        path=Path(self.translate_path(self.path)).resolve()
        # Range handling is only for packaged audio, and only within our own folder.
        try:path.relative_to(ROOT/"music")
        except ValueError:return super().send_head()
        if path.suffix.lower() not in (".ogg",".m4a") or not path.is_file():
            return super().send_head()
        f=path.open("rb")
        try:
            size=os.fstat(f.fileno()).st_size
            start,end,status=0,size-1,200
            req=self.headers.get("Range")
            if req:
                match=re.fullmatch(r"bytes=(\d*)-(\d*)",req.strip())
                if not match or not any(match.groups()):start=size
                else:
                    a,b=match.groups()
                    if a:
                        start=int(a);end=min(end,int(b)) if b else end
                    else:
                        suffix=int(b);start=max(0,size-suffix)
                if start<0 or start>=size or end<start:
                    self.send_response(416);self.send_header("Content-Range",f"bytes */{size}")
                    self.send_header("Accept-Ranges","bytes");self.send_header("Content-Length","0");self.end_headers()
                    f.close();return None
                status=206
            length=end-start+1;f.seek(start);self._remaining=length
            self.send_response(status)
            self.send_header("Content-Type","audio/ogg" if path.suffix.lower()==".ogg" else "audio/mp4")
            self.send_header("Accept-Ranges","bytes")
            self.send_header("Content-Length",str(length))
            if status==206:self.send_header("Content-Range",f"bytes {start}-{end}/{size}")
            self.send_header("Last-Modified",self.date_time_string(os.fstat(f.fileno()).st_mtime))
            self.end_headers();return f
        except Exception:
            f.close();raise
    def copyfile(self,sourcefile,outputfile):
        if self._remaining is None:return super().copyfile(sourcefile,outputfile)
        remaining=self._remaining
        while remaining>0:
            data=sourcefile.read(min(remaining,65536))
            if not data:break
            outputfile.write(data);remaining-=len(data)
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--no-browser",action="store_true");p.add_argument("--port",type=int,default=8765);p.add_argument("--shutdown-after",type=int,default=0,help=argparse.SUPPRESS);args=p.parse_args()
    try:server=http.server.ThreadingHTTPServer(("127.0.0.1",args.port),Handler)
    except OSError:
        print("Preferred local port is unavailable; using a temporary port. Browser storage is separate for this launch.",flush=True)
        server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler)
    with server:
        url="http://127.0.0.1:"+str(server.server_address[1])+"/index.html"
        print("Pixel Weather:",url,flush=True)
        print("Close this window to stop the local server.",flush=True)
        if args.shutdown_after>0:
            timer=threading.Timer(args.shutdown_after,server.shutdown);timer.daemon=True;timer.start()
        if not args.no_browser:webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
