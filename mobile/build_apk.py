"""Build without Gradle. Official Google SDK 35 only, Java 8-compatible code.
Run from anywhere: python mobile/build_apk.py
The generated personal review key stays outside the repository.
"""
import os
import shutil
import subprocess
import zipfile
import tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; SRC=ROOT/"mobile"
SDK=ROOT/".android-tools"; WORK=ROOT/"build"/"android"; OUT=ROOT/"build"
def run(*args):
    exe=str(args[0])
    args=list(map(str,args))
    if exe.lower().endswith(".bat"): subprocess.run([os.environ.get("COMSPEC","cmd.exe"),"/d","/c",*args],check=True)
    else:subprocess.run(args,check=True)
def tool(p,name):
    return next((x for x in p.rglob(name) if x.is_file()),None)
def main():
    if not (SDK/"platform"/".verified").exists() or not (SDK/"build-tools"/".verified").exists():
        raise SystemExit("请先运行 python mobile/setup_sdk.py")
    platform=tool(SDK/"platform","android.jar")
    b=SDK/"build-tools"
    aapt=tool(b,"aapt2.exe");align=tool(b,"zipalign.exe");d8jar=tool(b,"d8.jar");signer=tool(b,"apksigner.jar")
    if not all([platform,aapt,align,d8jar,signer]):raise SystemExit("SDK incomplete")
    # AAPT2 on Windows is not consistently Unicode-path safe. Stage in the ASCII
    # temporary directory, not a system SDK installation or a drive-letter mount.
    scratch=tempfile.TemporaryDirectory(prefix="pixel-weather-")
    stage=Path(scratch.name)
    work=stage/"work";work.mkdir()
    manifest=stage/"AndroidManifest.xml";shutil.copy2(SRC/"AndroidManifest.xml",manifest)
    res=stage/"res";shutil.copytree(SRC/"res",res)
    src=stage/"src";shutil.copytree(SRC/"src",src)
    jar=stage/"android.jar";shutil.copy2(platform,jar)
    assets=work/"assets"; classes=work/"classes"; dex=work/"dex"
    for folder in (assets,classes,dex):folder.mkdir(exist_ok=True)
    for n in ("style.css","station.js","coast.js","scenes.js","landscapes.js","landmarks.js","audio.js","postcards.js","worldscapes.js","world.js","world-catalog26.js","world-china-a.js","world-china-b.js","world-global-b.js","world-china-c.js","world-global-c.js","world-extra-d.js","world-catalog27.js","place-index.js","music_catalog.js","station.svg"):shutil.copy2(ROOT/n,assets/n)
    for folder in ("music","geo"):shutil.copytree(ROOT/folder,assets/folder)
    shutil.copy2(ROOT/"NOTICE.md",assets/"NOTICE.md")
    html=(ROOT/"index.html").read_text(encoding="utf-8").replace('<script defer src="qrc:///qtwebchannel/qwebchannel.js"></script>','')
    (assets/"index.html").write_text(html,encoding="utf-8")
    # Ensure tools only see known project paths; pass all arguments independently.
    run(aapt,"compile","--dir",res,"-o",work/"resources.zip")
    run(aapt,"link","-o",work/"resource.apk","-I",jar,"--manifest",manifest,"-A",assets,work/"resources.zip")
    run("javac","-encoding","UTF-8","--release","8","-classpath",jar,"-d",classes,*src.rglob("*.java"))
    run("java","-cp",d8jar,"com.android.tools.r8.D8","--min-api","26","--lib",jar,"--output",dex,*classes.rglob("*.class"))
    shutil.copyfile(work/"resource.apk",work/"unsigned.apk")
    with zipfile.ZipFile(work/"unsigned.apk","a",compression=zipfile.ZIP_DEFLATED) as z:
        for f in sorted(dex.glob("classes*.dex")):z.write(f,f.name)
    run(align,"-f","4",work/"unsigned.apk",work/"aligned.apk")
    # A random local self-signed key is generated once. Password is in a private
    # ignored file; never upload either key or password. Use official release key before publishing.
    key=SDK/"review-signing.jks";pwfile=SDK/"review-signing.pass"
    if not key.exists():
        import secrets
        password=secrets.token_hex(16)
        pwfile.write_text(password,encoding="ascii")
        run("keytool","-genkeypair","-noprompt","-keystore",key,"-storepass",password,"-keypass",password,"-alias","pixel-review","-keyalg","RSA","-keysize","2048","-validity","3650","-dname","CN=Local Pixel Weather Review")
    signed=work/"PixelWeather-2.7-review.apk"
    run("java","-jar",signer,"sign","--ks",key,"--ks-pass","file:"+str(pwfile) ,"--ks-key-alias","pixel-review","--out",signed,work/"aligned.apk")
    run("java","-jar",signer,"verify","--verbose","--print-certs",signed)
    run(align,"-c","4",signed)
    run(aapt,"dump","badging",signed)
    # The previous APK remains untouched until signature, alignment, CRC and
    # every shared runtime asset have been verified in the new signed archive.
    with zipfile.ZipFile(signed) as verified:
        assert verified.testzip() is None
        for source in assets.rglob("*"):
            if source.is_file():
                item="assets/"+source.relative_to(assets).as_posix()
                assert verified.read(item)==source.read_bytes(),item
    OUT.mkdir(exist_ok=True);output=ROOT/"像素天气.apk";temp=ROOT/"像素天气.apk.pending"
    shutil.copy2(signed,temp);os.replace(temp,output)
    import hashlib
    print("APK:",output,"bytes:",output.stat().st_size, "SHA256:",hashlib.sha256(output.read_bytes()).hexdigest(),flush=True)
if __name__=="__main__":main()
