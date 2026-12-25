"""Obtain two independently verified CC0 Ishizaka recordings from Wikimedia original file links."""
from pathlib import Path
import requests,bs4,hashlib,json,sys,subprocess,concurrent.futures,time
ROOT=Path(__file__).resolve().parents[1];BUILD=ROOT/"build";SRC=BUILD/"music-source";SRC.mkdir(exist_ok=True)
sys.path.insert(0,str(BUILD/"demo-tools"));import imageio_ffmpeg
FF=imageio_ffmpeg.get_ffmpeg_exe()
tracks=[
 ("piano-e","Bach: Prelude No. 9 in E major, BWV 854","https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_17_Prelude_No._9_in_E_major,_BWV_854.ogg","https://kimikoishizaka.bandcamp.com/album/bach-well-tempered-clavier-book-1"),
 ("piano-fsharp","Bach: Prelude No. 13 in F-sharp major, BWV 858","https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_25_Prelude_No._13_in_F-sharp_major,_BWV_858.ogg","https://kimikoishizaka.bandcamp.com/album/bach-well-tempered-clavier-book-1"),
 ("piano-prelude","Bach: Prelude No. 1 in C major, BWV 846","https://commons.wikimedia.org/wiki/File:Kimiko_Ishizaka_-_Bach_-_Well-Tempered_Clavier,_Book_1_-_01_Prelude_No._1_in_C_major,_BWV_846.ogg","https://kimikoishizaka.bandcamp.com/album/bach-well-tempered-clavier-book-1")]
headers={"User-Agent":"PixelWeatherPersonalReview/2.5 (CC0 audio; personal offline use; source linked in NOTICE)"}
def loudness(path):
    r=subprocess.run([FF,"-hide_banner","-i",str(path),"-af","loudnorm=I=-23:TP=-2:LRA=12:print_format=json","-f","null","-"],capture_output=True,text=True,errors="replace",check=True)
    start=r.stderr.rfind("{");end=r.stderr.rfind("}")
    stats=json.loads(r.stderr[start:end+1]);return float(stats["input_i"]),float(stats["input_tp"])
def fetch(info):
    stem,title,page,official=info
    response=requests.get(page,headers=headers,timeout=25);response.raise_for_status()
    soup=bs4.BeautifulSoup(response.text,"html.parser");body=soup.get_text(" ",strip=True)
    if not all(s in body for s in ("Kimiko Ishizaka","Johann Sebastian Bach","CC0 1.0 Universal")):raise ValueError("Track license or performer not verified")
    a=next((a for a in soup.find_all("a") if a.get_text(" ",strip=True)=="Original file" and "upload.wikimedia.org" in a.get("href","")),None)
    if not a:raise ValueError("No public original file link")
    url=a.get("href","");assert url.startswith("https://upload.wikimedia.org/") and url.split("?",1)[0].lower().endswith(".ogg")
    source=SRC/(stem+".ogg")
    sha=hashlib.sha256()
    if source.is_file() and source.stat().st_size>50000 and source.read_bytes()[:4]==b"OggS":
        sha.update(source.read_bytes())
    else:
        response=requests.get(url,headers=headers,timeout=35,stream=True)
        if response.status_code==429:
            wait=response.headers.get("Retry-After","")
            response.close()
            raise RuntimeError("Public original currently rate-limited; no bypass. Retry-After: "+wait)
        with response as r:
            r.raise_for_status()
            if not ("audio" in r.headers.get("Content-Type","") or "ogg" in r.headers.get("Content-Type","")):raise ValueError("Not an audio file")
            with source.open("wb") as f:
                size=0
                for chunk in r.iter_content(65536):
                    size+=len(chunk)
                    if size>25_000_000:raise ValueError("Unexpected audio size")
                    sha.update(chunk);f.write(chunk)
    if source.read_bytes()[:4]!=b"OggS":raise ValueError("Invalid Ogg")
    i,tp=loudness(source)
    # Constant gain only: aim near -23 LUFS and preserve piano dynamic range,
    # limiting *gain* if needed to avoid peaks above -2 dBTP.
    gain=min(-23-i,-2-tp)
    out=ROOT/"music"/(stem+".ogg")
    subprocess.run([FF,"-hide_banner","-loglevel","error","-y","-i",str(source),"-map","0:a:0","-af",f"volume={gain:.2f}dB","-map_metadata","-1","-c:a","libvorbis","-q:a","3",str(out)],check=True)
    subprocess.run([FF,"-hide_banner","-loglevel","error","-i",str(out),"-f","null","-"],check=True)
    print(title,source.stat().st_size,out.stat().st_size,"input",i,tp,"gain",round(gain,2),flush=True)
    return dict(title=title,artist="Kimiko Ishizaka",composer="Johann Sebastian Bach",license="CC0 1.0 Universal (recording); public-domain Bach composition",source=page,official=official,attachment=url,originalSHA256=sha.hexdigest(),packagedSHA256=hashlib.sha256(out.read_bytes()).hexdigest(),file=out.name,constantGainDB=round(gain,2))
results=[]
# Preserve the successfully downloaded recording even if the other original link
# is rate limited. Never use a different mirror to circumvent a refusal.
for info in reversed(tracks):
    try:
        if info[0]!="piano-prelude":time.sleep(3)
        results.append(fetch(info))
    except Exception as e:print("Unavailable",info[1],type(e).__name__,str(e),flush=True)
if not results:raise RuntimeError("No verified accessible piano recording")
p=ROOT/"music"/"sources.json";old=json.loads(p.read_text(encoding="utf-8"));old=[x for x in old if x.get("file") not in [r["file"] for r in results]]
for tr in old:
    i,tp=loudness(ROOT/"music"/tr["file"]);tr["measuredLUFS"]=round(i,2);tr["measuredTruePeakDB"]=round(tp,2)
p.write_text(json.dumps(old+results,ensure_ascii=False,indent=2),encoding="utf-8")
