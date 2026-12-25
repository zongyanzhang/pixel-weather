"""Package audited iOS project and generated assets; no certificates or caches."""
from pathlib import Path
import zipfile,hashlib,os
ROOT=Path(__file__).resolve().parents[1];IOS=ROOT/"ios"
target=ROOT/"像素天气-iOS-Xcode源码.zip";pending=ROOT/(target.name+".pending")
files=[p for p in IOS.rglob("*") if p.is_file() and not any(x in p.parts for x in ("__pycache__","DerivedData",".git","xcuserdata")) and p.name!=".gitignore"]
assert not any(p.suffix.lower() in (".apk",".ipa",".p12",".jks",".pass",".mobileprovision",".keystore",".log",".pyc") for p in files)
with zipfile.ZipFile(pending,"w",zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p in files:z.write(p,"像素天气-iOS-Xcode源码/"+p.relative_to(IOS).as_posix())
with zipfile.ZipFile(pending) as z:
    assert z.testzip() is None
    assert any(name.endswith("PixelWeather.xcodeproj/project.pbxproj") for name in z.namelist())
os.replace(pending,target)
print("iOS source ZIP",target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest())
