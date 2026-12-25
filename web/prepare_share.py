"""Produce a static deployable folder and portable ZIP containing only audited runtime assets."""
from pathlib import Path
import hashlib,shutil,zipfile,json
ROOT=Path(__file__).resolve().parents[1];WEB=ROOT/"web";OUT=WEB/"share"
OUT.mkdir(exist_ok=True)
for n in ("coast.js","landscapes.js","landmarks.js","scenes.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","style.css","station.svg","NOTICE.md"):
    shutil.copy2(ROOT/n,OUT/n)
for n in ("portable_bridge.js","serve.py","启动网页版.cmd","README.md"):shutil.copy2(WEB/n,OUT/n)
html=(ROOT/"index.html").read_text(encoding="utf-8")
qt='<script defer src="qrc:///qtwebchannel/qwebchannel.js"></script>'
assert qt in html
html=html.replace(qt,'<script defer src="portable_bridge.js"></script>')
(OUT/"index.html").write_text(html,encoding="utf-8")
station=(ROOT/"station.js").read_text(encoding="utf-8")
anchor="else if(window.NativeStation)"
assert anchor in station
station=station.replace(anchor,"else if(window.PortableStation)attach(window.PortableStation);\n"+anchor,1)
station=station.replace("请用 Windows 启动入口搜索城市","请从网页版启动入口搜索城市").replace("请通过 Windows 启动入口连接观测站。","请从网页版启动入口连接观测站。")
(OUT/"station.js").write_text(station,encoding="utf-8")
music=(ROOT/"audio.js").read_text(encoding="utf-8")
# Browser Safari may not decode Vorbis; use the already verified AAC copies as fallback.
music=music.replace("deck.media.src=tracks[i].file;","deck.media.src=deck.media.canPlayType('audio/ogg; codecs=\"vorbis\"')?tracks[i].file:tracks[i].file.replace('.ogg','.m4a');")
(OUT/"audio.js").write_text(music,encoding="utf-8")
for n in ("music","geo"):(OUT/n).mkdir(exist_ok=True)
sources=json.loads((ROOT/"music"/"sources.json").read_text(encoding="utf-8"))
for n in [s["file"] for s in sources]+["sources.json"]:shutil.copy2(ROOT/"music"/n,OUT/"music"/n)
for n in [Path(s["file"]).stem+".m4a" for s in sources]+["sources-ios.json"]:shutil.copy2(ROOT/"ios"/"PixelWeather"/"NativeAudio"/n,OUT/"music"/n)
for n in ("places.tsv","SOURCE.txt"):shutil.copy2(ROOT/"geo"/n,OUT/"geo"/n)
archive=ROOT/"像素天气-便携分享版.zip"
allow={str(p.relative_to(OUT)).replace("\\","/") for p in OUT.rglob("*") if p.is_file() and "__pycache__" not in p.parts}
expected={"coast.js","landscapes.js","landmarks.js","scenes.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","style.css","station.svg","NOTICE.md","portable_bridge.js","serve.py","启动网页版.cmd","README.md","index.html","station.js","audio.js","music/sources.json","music/sources-ios.json","geo/places.tsv","geo/SOURCE.txt"}
expected.update("music/"+s["file"] for s in sources)
expected.update("music/"+Path(s["file"]).stem+".m4a" for s in sources)
assert allow==expected,(allow-expected,expected-allow)
with zipfile.ZipFile(archive,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for name in sorted(allow):z.write(OUT/name,"像素天气-便携分享版/"+name)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert not any(n.endswith((".apk",".jks",".keystore",".pass",".p12",".mobileprovision",".log")) for n in z.namelist())
print("Portable",archive,archive.stat().st_size,hashlib.sha256(archive.read_bytes()).hexdigest())
