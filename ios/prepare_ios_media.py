"""Convert verified CC0 and public-domain tracks into iOS AAC and draw app icons."""
from pathlib import Path
import hashlib,json,sys,subprocess,shutil
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
IOS=ROOT/"ios"/"PixelWeather";target=IOS/"NativeAudio";target.mkdir(exist_ok=True)
ff=shutil.which("ffmpeg")
if not ff:
    sys.path.insert(0,str(ROOT/"build"/"demo-tools"))
    import imageio_ffmpeg
    ff=imageio_ffmpeg.get_ffmpeg_exe()
sources=json.loads((ROOT/"music"/"sources.json").read_text(encoding="utf-8"))
out=[]
for i,s in enumerate(sources,1):
    original=ROOT/"build"/"music-source"/f"cc0-lofi-{i}.wav"
    # If the authorized WAV remains locally available, avoid an extra lossy generation.
    if original.is_file() and hashlib.sha256(original.read_bytes()).hexdigest()==s["originalSHA256"]:src=original
    else:
        src=ROOT/"music"/s["file"]
        if hashlib.sha256(src.read_bytes()).hexdigest()!=s["packagedSHA256"]:raise RuntimeError("Source audio hash changed")
    dest=target/(Path(s["file"]).stem+".m4a")
    subprocess.run([ff,"-hide_banner","-loglevel","error","-y","-i",str(src),"-map","0:a:0","-map_metadata","-1","-vn","-c:a","aac","-b:a","128k","-movflags","+faststart",str(dest)],check=True)
    subprocess.run([ff,"-hide_banner","-loglevel","error","-i",str(dest),"-f","null","-"],check=True)
    info=dict(s);info.update(iOSFile=dest.name,iOSAudioSHA256=hashlib.sha256(dest.read_bytes()).hexdigest())
    out.append(info)
(target/"sources-ios.json").write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding="utf-8")
icon=Image.new("RGB",(48,48),"#233e3b");d=ImageDraw.Draw(icon)
d.rectangle((27,8,34,14),fill="#efd293")
d.polygon([(3,31),(11,22),(14,23),(18,15),(33,34),(3,34)],fill="#90bcaa")
d.polygon([(17,17),(18,15),(33,34),(27,34)],fill="#628e79")
d.rectangle((4,35,43,37),fill="#639992")
d.rectangle((11,39,25,40),fill="#bdd6b5")
d.rectangle((30,39,38,40),fill="#bdd6b5")
dest=IOS/"Assets.xcassets"/"AppIcon.appiconset";dest.mkdir(exist_ok=True)
images=[]
for idiom,items in [("iphone",[(20,2),(20,3),(29,2),(29,3),(40,2),(40,3),(60,2),(60,3)]),("ipad",[(20,1),(20,2),(29,1),(29,2),(40,1),(40,2),(76,1),(76,2),(83.5,2)])]:
    for size,scale in items:
        px=int(size*scale);name=f"{idiom}-{size}-{scale}x.png"
        icon.resize((px,px),Image.Resampling.NEAREST).save(dest/name)
        images.append(dict(idiom=idiom,size=f"{size}x{size}",scale=f"{scale}x",filename=name))
icon.resize((1024,1024),Image.Resampling.NEAREST).save(dest/"marketing-1024.png")
images.append(dict(idiom="ios-marketing",size="1024x1024",scale="1x",filename="marketing-1024.png"))
(dest/"Contents.json").write_text(json.dumps(dict(images=images,info=dict(author="xcode",version=1)),indent=2),encoding="utf-8")
print("AAC",[(p.name,p.stat().st_size) for p in target.glob("*.m4a")],"app icons",len(images))
