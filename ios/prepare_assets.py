"""Refresh the iOS Web folder from the audited Windows/Android source.
Run in the main project checkout. Output is generated and ignored by Git.
A standalone iOS source ZIP already contains these assets.
"""
from pathlib import Path
import hashlib, json, shutil
ROOT=Path(__file__).resolve().parents[1]
IOS=ROOT/"ios"; WEB=IOS/"PixelWeather"/"Web"
def prepare():
    required=["style.css","station.js","coast.js","scenes.js","landscapes.js","landmarks.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","station.svg"]
    WEB.mkdir(parents=True,exist_ok=True)
    for name in required:shutil.copy2(ROOT/name,WEB/name)
    html=(ROOT/"index.html").read_text(encoding="utf-8")
    qt='<script defer src="qrc:///qtwebchannel/qwebchannel.js"></script>'
    assert qt in html, "Shared UI entry changed; review adapter"
    html=html.replace(qt,'<script defer src="ios_bridge.js"></script>')
    html=html.replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover')
    (WEB/"index.html").write_text(html,encoding="utf-8")
    station=(ROOT/"station.js").read_text(encoding="utf-8")
    anchor="else if(window.NativeStation)"
    assert anchor in station,"Shared bridge entry changed; review adapter"
    station=station.replace(anchor,"else if(window.iOSStation)attach(window.iOSStation);\n"+anchor,1)
    station=station.replace("请用 Windows 启动入口搜索城市","请从 iOS 应用启动入口搜索城市").replace("请通过 Windows 启动入口连接观测站。","请从 iOS 应用连接观测站。")
    (WEB/"station.js").write_text(station,encoding="utf-8")
    shutil.copy2(IOS/"bridge"/"ios_bridge.js",WEB/"ios_bridge.js")
    shutil.copy2(IOS/"bridge"/"ios_audio.js",WEB/"audio.js")
    (WEB/"geo").mkdir(exist_ok=True);(WEB/"music").mkdir(exist_ok=True)
    for name in ("places.tsv","SOURCE.txt"):shutil.copy2(ROOT/"geo"/name,WEB/"geo"/name)
    shutil.copy2(ROOT/"music"/"sources.json",WEB/"music"/"sources.json")
    shutil.copy2(ROOT/"NOTICE.md",WEB/"NOTICE.md")
    # Explicit iOS keyboard/zoom safe area; UIKit also respects safeAreaLayoutGuide.
    css=WEB/"style.css"
    css.write_text(css.read_text(encoding="utf-8")+"\n/* iOS WebView viewport adaptation. */\nhtml{-webkit-text-size-adjust:100%;text-size-adjust:100%}body{-webkit-tap-highlight-color:transparent}input{font-size:16px}#timeline{touch-action:pan-y}#bars{touch-action:none}#panel{max-height:82vh}\n",encoding="utf-8")
    inventory={str(p.relative_to(WEB)).replace("\\","/"):hashlib.sha256(p.read_bytes()).hexdigest() for p in WEB.rglob("*") if p.is_file()}
    (IOS/"WebAssets.sha256.json").write_text(json.dumps(inventory,ensure_ascii=False,indent=2),encoding="utf-8")
    print("Prepared",len(inventory),"iOS web assets",sum(p.stat().st_size for p in WEB.rglob("*") if p.is_file()),"bytes")
if __name__=="__main__":prepare()
