"""Windows-friendly static verification. This is not an Apple SDK compilation."""
from pathlib import Path
import hashlib,json,plistlib,subprocess,sys,xml.etree.ElementTree as ET
IOS=Path(__file__).resolve().parent
ROOT=IOS.parent
sys.path.insert(0,str(ROOT/"build"/"ios-validation"))
from openstep_parser import OpenStepDecoder
import tree_sitter,tree_sitter_swift
from PIL import Image
project=OpenStepDecoder.ParseFromString((IOS/"PixelWeather.xcodeproj/project.pbxproj").read_text(encoding="utf-8"))
objects=project["objects"];root=objects[project["rootObject"]];assert root["isa"]=="PBXProject"
target=objects[root["targets"][0]]; assert target["productType"]=="com.apple.product-type.application"
assert objects[target["productReference"]]["path"]=="PixelWeather.app"
files=[]
for key,obj in objects.items():
    for refkey in ("fileRef","buildConfigurationList","productReference","mainGroup","productRefGroup"):
        if refkey in obj:assert obj[refkey] in objects,(key,refkey,obj[refkey])
    for refkey in ("children","buildPhases","files","targets","buildConfigurations"):
        if refkey in obj:assert all(ref in objects for ref in obj[refkey]),(key,refkey)
    if obj["isa"]=="PBXFileReference" and obj["sourceTree"]=="<group>":
        p=IOS/"PixelWeather"/obj["path"];assert p.exists(),p
        files.append(obj["path"])
assert set(files)=={"AppDelegate.swift","StationController.swift","WeatherStore.swift","Playlist.swift","Info.plist","PrivacyInfo.xcprivacy","Assets.xcassets","LaunchScreen.storyboard","Web","NativeAudio"}
for obj_id in objects[target["buildConfigurationList"]]["buildConfigurations"]:
    cfg=objects[obj_id]["buildSettings"]
    assert cfg["CODE_SIGN_STYLE"]=="Automatic" and cfg["DEVELOPMENT_TEAM"]==""
    assert cfg["PRODUCT_BUNDLE_IDENTIFIER"]=="com.pixelweather.fieldstation.ios"
    assert cfg["IPHONEOS_DEPLOYMENT_TARGET"]=="15.0"
    assert cfg["TARGETED_DEVICE_FAMILY"]=="1,2"
scheme=ET.parse(IOS/"PixelWeather.xcodeproj/xcshareddata/xcschemes/PixelWeather.xcscheme")
assert all(x.attrib["BlueprintIdentifier"]==root["targets"][0] for x in scheme.findall(".//BuildableReference"))
ET.parse(IOS/"PixelWeather/LaunchScreen.storyboard")
info=plistlib.load(open(IOS/"PixelWeather/Info.plist","rb"))
assert info["NSLocationDefaultAccuracyReduced"] is True
assert "NSLocationWhenInUseUsageDescription" in info and "NSLocationAlwaysUsageDescription" not in info
assert "NSLocationAlwaysAndWhenInUseUsageDescription" not in info and "UIBackgroundModes" not in info and "NSAppTransportSecurity" not in info
priv=plistlib.load(open(IOS/"PixelWeather/PrivacyInfo.xcprivacy","rb"))
assert priv["NSPrivacyTracking"] is False
parser=tree_sitter.Parser(tree_sitter.Language(tree_sitter_swift.language()))
for p in sorted((IOS/"PixelWeather").glob("*.swift")):
    tree=parser.parse(p.read_bytes())
    if tree.root_node.has_error:
        raise ValueError("Swift syntax parse error: "+p.name)
    print("Swift syntax OK:",p.name)
db=json.loads((IOS/"WebAssets.sha256.json").read_text(encoding="utf-8"))
web=IOS/"PixelWeather"/"Web"
assert set(db)=={p.relative_to(web).as_posix() for p in web.rglob("*") if p.is_file()}
for f,sha in db.items():
    assert hashlib.sha256((web/f).read_bytes()).hexdigest()==sha,f
assert (web/"geo/places.tsv").stat().st_size>10000000
for name in ("coast.js","landscapes.js","landmarks.js","scenes.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","station.svg"):
    if (ROOT/name).is_file():assert (web/name).read_bytes()==(ROOT/name).read_bytes(),name
html=(web/"index.html").read_text(encoding="utf-8")
assert "ios_bridge.js" in html and "qrc:///" not in html
assert "else if(window.iOSStation)attach(window.iOSStation)" in (web/"station.js").read_text(encoding="utf-8")
assert "SCENE_MS=5000" in (web/"station.js").read_text(encoding="utf-8")
for f in sorted(web.glob("*.js")):subprocess.run(["node","--check",str(f)],check=True)
nativeAudio=IOS/"PixelWeather/NativeAudio"
music=json.loads((nativeAudio/"sources-ios.json").read_text(encoding="utf-8"))
assert len(music)==5
assert [tr["pool"] for tr in music].count('weather')==3 and [tr["pool"] for tr in music].count('christmas')==2
assert all('CC0' in tr['license'] or 'Public domain' in tr['license'] for tr in music)
for tr in music:
    p=nativeAudio/tr["iOSFile"];assert p.is_file() and p.stat().st_size>100000
    assert hashlib.sha256(p.read_bytes()).hexdigest()==tr["iOSAudioSHA256"]
    assert b"ftyp" in p.read_bytes()[:24]
assets=IOS/"PixelWeather/Assets.xcassets/AppIcon.appiconset"
for row in json.loads((assets/"Contents.json").read_text(encoding="utf-8"))["images"]:
    im=Image.open(assets/row["filename"])
    side=int(float(row["size"].split("x")[0])*int(row["scale"].rstrip("x")))
    assert im.size==(side,side) and im.mode=="RGB"
print("PASS static project refs, scheme, plists, Swift syntax, asset hashes, JS syntax, original shared scenes, 5-second mode, AAC assets, and valid RGB app icons.")
print("Native iOS SDK compilation, codesign and device installation have NOT been performed.")
