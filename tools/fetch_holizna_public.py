"""Use Holizna's public Patreon attachment links after verifying his explicit CC0 declaration.
Never fetch authenticated/locked attachments, scrape streaming media, or bypass a download gate."""
import requests,bs4,hashlib,json,subprocess,concurrent.futures,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];BUILD=ROOT/"build"; SRC=BUILD/"music-source";SRC.mkdir(exist_ok=True)
sys.path.insert(0,str(BUILD/"demo-tools"));import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe();DEST=ROOT/"music";DEST.mkdir(exist_ok=True)
POST="https://www.patreon.com/Holizna/posts/cc0-lo-fi-public-123291910"
r=requests.get(POST,timeout=25);r.raise_for_status()
page=bs4.BeautifulSoup(r.text,"html.parser");body=page.get_text(" ",strip=True)
if not all(s in body for s in ("Holizna Radio","This music is dedicated to the public domain via a creative commons zero license.","Attachments")):
    raise ValueError("Public CC0 release not verified")
links={a.get_text(" ",strip=True).lower():a.get("href") for a in page.find_all("a") if a.get("href") and a.get_text(" ",strip=True).lower().endswith(".wav")}
TRACKS=[("cc0 lofi 1.wav","CC0 Lofi 1","lofi1.ogg"),("cc0 lofi 2.wav","CC0 Lofi 2","lofi2.ogg"),("cc0 lofi 4.wav","CC0 Lofi 4","lofi4.ogg")]
def fetch(item):
    key,title,name=item; url=links[key]
    if not url.startswith("https://www.patreon.com/file?"):raise ValueError("Unexpected public attachment link")
    file=SRC/(key.replace(" ","-"));sha=hashlib.sha256();size=0
    if file.exists() and file.stat().st_size>50000 and file.read_bytes()[:4]==b"RIFF" and (DEST/name).exists():
        sha.update(file.read_bytes());size=file.stat().st_size
        target=DEST/name
        return dict(title=title,artist="Holizna Radio / HoliznaCC0",license="CC0 1.0 Universal",source=POST,attachment=url,originalSHA256=sha.hexdigest(),packagedSHA256=hashlib.sha256(target.read_bytes()).hexdigest(),file=name)
    for attempt in range(2):
        try:
            sha=hashlib.sha256();size=0
            with requests.get(url,stream=True,timeout=30) as f:
                f.raise_for_status()
                typ=f.headers.get("Content-Type","")
                if not ("audio/" in typ or "octet-stream" in typ):
                    raise RuntimeError("Attachment unavailable publicly; not bypassing: "+typ)
                with file.open("wb") as out:
                    for buf in f.iter_content(1<<20):
                        size+=len(buf)
                        if size>70_000_000:raise RuntimeError("Unexpected attachment size")
                        out.write(buf);sha.update(buf)
            if size<50000 or file.read_bytes()[:4]!=b"RIFF":raise RuntimeError("Invalid WAV")
            break
        except requests.RequestException:
            if attempt:raise
    target=DEST/name
    subprocess.run([FF,"-hide_banner","-loglevel","error","-y","-i",str(file),"-map","0:a:0","-map_metadata","-1","-vn","-c:a","libvorbis","-q:a","3",str(target)],check=True,creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
    subprocess.run([FF,"-hide_banner","-loglevel","error","-i",str(target),"-f","null","-"],check=True,creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
    print(title,size,target.stat().st_size,flush=True)
    return dict(title=title,artist="Holizna Radio / HoliznaCC0",license="CC0 1.0 Universal",source=POST,attachment=url,originalSHA256=sha.hexdigest(),packagedSHA256=hashlib.sha256(target.read_bytes()).hexdigest(),file=name)
results=[]
for t in TRACKS:
    try:results.append(fetch(t))
    except Exception as e:print("Attachment not usable:",t[1],type(e).__name__,str(e),flush=True)
if len(results)<2:raise RuntimeError("Need at least two verified public tracks")
(DEST/"sources.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
