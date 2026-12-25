"""Extract the actual portable share ZIP; run its Windows launch script, not a development server."""
from pathlib import Path
import zipfile,tempfile,subprocess,time,os,threading,queue,sys,json
from PyQt5.QtWidgets import QApplication
from PyQt5.QtCore import QUrl,Qt,QPoint
from PyQt5.QtTest import QTest
from PyQt5.QtWebEngineWidgets import QWebEngineView,QWebEnginePage,QWebEngineProfile,QWebEngineScript
from PIL import Image
ROOT=Path(__file__).resolve().parent
app=QApplication([]);app.setQuitOnLastWindowClosed(False)
errors=[]
class Page(QWebEnginePage):
    def javaScriptConsoleMessage(self,level,message,line,source):
        if int(level)>=2:errors.append((message,line,source))
def test(temp):
    with zipfile.ZipFile(ROOT/"像素天气-便携分享版.zip") as z:
        assert z.testzip() is None
        z.extractall(temp)
    root=temp/"像素天气-便携分享版"
    # Test the same actual double-click entry, with test-only time limit and no visible external browsing.
    p=subprocess.Popen(['启动网页版.cmd','--no-browser','--port','0','--shutdown-after','35'],cwd=root,shell=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding="utf-8",errors="replace")
    lines=queue.Queue()
    def read_lines():
        for line in p.stdout:lines.put(line.strip())
    threading.Thread(target=read_lines,daemon=True).start()
    try:
        deadline=time.monotonic()+12;url=None
        while time.monotonic()<deadline:
            try:line=lines.get(timeout=1)
            except queue.Empty:continue
            if line.startswith("Pixel Weather: "):url=line.split("Pixel Weather: ",1)[1];break
        assert url and url.startswith("http://127.0.0.1:"),url
        print("Extracted launcher:",url,flush=True)
        from urllib.request import Request,urlopen
        media=url.replace("index.html","music/christmas-jingle-bells.ogg")
        with urlopen(Request(media,headers={"Range":"bytes=-64"}),timeout=5) as partial:
            assert partial.status==206 and len(partial.read())==64 and partial.headers["Accept-Ranges"]=="bytes"
        print("Actual HTTP audio byte-range 206 verified.",flush=True)
        profile=QWebEngineProfile(app);downloaded=[];target=temp/"shared-card.png"
        def download(d):
            d.setPath(str(target));d.accept();d.finished.connect(lambda:downloaded.append(d.state()))
        profile.downloadRequested.connect(download)
        view=QWebEngineView();page=Page(profile,view);view.setPage(page);view.resize(430,960);view.show()
        # Use only a fixed public simulated location; no OS location request.
        script=QWebEngineScript();script.setWorldId(QWebEngineScript.MainWorld);script.setInjectionPoint(QWebEngineScript.DocumentCreation)
        script.setSourceCode("Object.defineProperty(navigator.geolocation,'getCurrentPosition',{value:function(success){success({coords:{latitude:31.82377,longitude:117.23474}})},configurable:true});")
        page.scripts().insert(script);view.load(QUrl(url))
        def js(expr):
            out=[];page.runJavaScript(expr,lambda x:out.append(x))
            for _ in range(450):
                if out:return out[0]
                QTest.qWait(10)
            raise TimeoutError(expr)
        def until(exp,timeout=22):
            end=time.monotonic()+timeout
            while time.monotonic()<end:
                if js(exp):return
                QTest.qWait(80)
            raise AssertionError(exp)
        until("document.querySelectorAll('#presets button').length>=12")
        until("['live','cache','demo'].includes(document.querySelector('#status').dataset.mode)",24)
        print("Browser forecast status:",js("document.querySelector('#status').dataset.mode"),flush=True)
        assert js("weatherPlayback.state().sceneMs")==5000
        js("document.querySelector('#cityBtn').click()");js("document.querySelector('#locate').click()")
        until("document.querySelector('#locHint').textContent.includes('合肥市')",12)
        js("document.querySelector('#useLocation').click()");until("document.querySelector('#cityBtn').textContent.includes('合肥市')")
        until("['live','cache','demo'].includes(document.querySelector('#status').dataset.mode)",24)
        assert js("document.querySelector('#regionLine').textContent.includes('安徽省')")
        js("document.querySelector('[data-theme=city]').click()");js("document.querySelector('#sceneHotspot').click()")
        assert js("postcards.state().count")==1
        js("document.querySelector('#albumOpen').click()")
        until("document.querySelector('.postcardMini img').complete&&document.querySelector('.postcardMini img').naturalWidth===240")
        js("document.querySelector('.exportCard').click()")
        end=time.monotonic()+7
        while time.monotonic()<end and not target.exists():QTest.qWait(40)
        assert target.exists()
        with Image.open(target) as img:assert img.size==(720,855) and not img.getexif()
        js("document.querySelector('#albumClose').click()")
        pos=js("(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
        QTest.mouseClick(view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,pos)))
        until("weatherAudio.state().playing && weatherAudio.state().position>0.25",8)
        print("Portable audio actually playing:",js("weatherAudio.state().track"),flush=True)
        old=js("weatherAudio.state()")
        js("document.querySelector('#tabWorld').click()")
        until("weatherAudio.state().mode==='christmas' && weatherAudio.state().playing && !weatherAudio.state().modeTransition",6)
        print('Portable festive first state:', js('weatherAudio.state()'), 'scenes:',js('worldTravel.state().total'),flush=True)
        until("weatherAudio.state().track.includes('1918') && weatherAudio.state().duration>52 && weatherAudio.state().duration<54 && worldTravel.state().total===112",8)
        js("document.querySelector('#worldRandom').click();document.querySelector('#worldRandom').click();document.querySelector('#worldRandom').click()")
        until("worldTravel.state().unique===1 && JSON.parse(localStorage.getItem('pixel-weather-christmas-tree-v1')).length===1",5)
        js("document.querySelector('#treeOpen').click()")
        assert js("document.querySelectorAll('.treeBell').length===3 && document.querySelectorAll('.ornament').length===1")
        js("document.querySelector('#treeClose').click();document.querySelector('#tabWeather').click()")
        until("weatherAudio.state().mode==='weather' && weatherAudio.state().playing && !weatherAudio.state().modeTransition",6)
        assert js("weatherAudio.state().track")==old["track"] and js("weatherAudio.state().position")>=old["position"]
        print("Portable: 112-scene world, 1918 Jingle Bells playback, local tree and weather position resume.",flush=True)
        js("document.querySelector('#musicToggle').click()")
        view.close()
        print("PASS ZIP extraction + original Windows .cmd launcher + local browser app, location mock, postcard storage, browser PNG download, no GPS EXIF.",flush=True)
    finally:
        # Test server has its own 55-second auto shutdown. Stop only our test child / process group.
        if p.poll() is None:
            try:p.wait(timeout=55)
            except subprocess.TimeoutExpired:p.terminate();p.wait(timeout=5)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as temp:test(Path(temp))
