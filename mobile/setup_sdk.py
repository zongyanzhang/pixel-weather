"""Fetch only official Google Android SDK 35 components into this project's private tool directory."""
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
import hashlib
import zipfile
import shutil
import time
ROOT=Path(__file__).resolve().parents[1]
SDK=ROOT/".android-tools"
BASE="https://dl.google.com/android/repository/"
PACKAGES=[
    ("platform-35_r02.zip",64273788,"0bb560a90a7a2cbd0dd8348224d518b638fe7949","platform"),
    ("build-tools_r35_windows.zip",59878107,"af059bb67cf7786f45ee0db85e2d24985df1b4b6","build-tools")]
def fetch(p):
    name,size,digest,dest=p
    path=SDK/name
    target=SDK/dest
    if (target/".verified").exists() and (target/".verified").read_text()==digest: return
    for attempt in range(3):
        try:
            if not path.exists() or path.stat().st_size!=size or hashlib.sha1(path.read_bytes()).hexdigest()!=digest:
                h=hashlib.sha1();count=0;last=0
                with urlopen(BASE+name,timeout=35) as r,path.open("wb") as f:
                    while True:
                        buf=r.read(1024*1024)
                        if not buf: break
                        count+=len(buf);h.update(buf);f.write(buf)
                        if count-last>=10*1024*1024:
                            last=count;print(name,count,size,flush=True)
                if count!=size or h.hexdigest()!=digest: raise ValueError("SDK checksum or byte count does not match Google repository XML")
            target.mkdir(parents=True,exist_ok=True)
            with zipfile.ZipFile(path) as z:
                z.extractall(target)
            (target/".verified").write_text(digest)
            print(dest,"verified and extracted",flush=True);return
        except Exception as e:
            print(name,attempt+1,type(e).__name__,str(e),flush=True)
            if attempt==2: raise
            time.sleep(1)
if __name__=="__main__":
    SDK.mkdir(exist_ok=True)
    with ThreadPoolExecutor(2) as pool:
        list(pool.map(fetch,PACKAGES))
