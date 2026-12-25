"""Generate UI and native metadata from verified CC0 and public-domain sources."""
from pathlib import Path
import json,hashlib,math
ROOT=Path(__file__).resolve().parents[1];p=ROOT/"music"/"sources.json"
tracks=json.loads(p.read_text(encoding="utf-8"))
names={"lofi1.ogg":"CC0 Lofi 1","lofi2.ogg":"CC0 Lofi 2","piano-prelude.ogg":"巴赫 · C大调前奏曲","piano-aria.ogg":"巴赫 · 哥德堡咏叹调","piano-e.ogg":"巴赫 · E大调前奏曲","piano-fsharp.ogg":"巴赫 · 升F大调前奏曲"}
catalog=[]
for t in tracks:
    f=ROOT/"music"/t["file"]
    assert f.is_file() and hashlib.sha256(f.read_bytes()).hexdigest()==t["packagedSHA256"]
    assert "CC0" in t["license"] or "Public domain" in t["license"]
    gain=min(1.0,10**((-23-t.get("measuredLUFS",-23))/20))
    t["playbackGain"]=round(gain,4)
    t["displayTitle"]=names.get(t["file"],t.get("displayTitle",t["title"]))
    t["pool"]=t.get("pool","weather")
    catalog.append(dict(title=t["displayTitle"],artist=t["artist"],file="music/"+t["file"],gain=t["playbackGain"],pool=t["pool"]))
p.write_text(json.dumps(tracks,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
(ROOT/"music_catalog.js").write_text("/* Generated from music/sources.json; CC0 and public-domain audio. */\nwindow.PIXEL_TRACKS="+json.dumps(catalog,ensure_ascii=False,indent=2)+";\n",encoding="utf-8")
print("Verified playlist:",[(x["title"],x["gain"]) for x in catalog])
