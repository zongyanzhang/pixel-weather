"""Use actual prepared iOS Web UI in Windows Qt with a mock native bridge.
This verifies HTML/JS wiring only, not WKWebView, UIKit or native audio/location execution.
"""
from pathlib import Path
import json,time
from PyQt5.QtCore import QUrl
from PyQt5.QtTest import QTest
from PyQt5.QtWidgets import QApplication
from PyQt5.QtWebEngineWidgets import QWebEngineView,QWebEnginePage,QWebEngineScript,QWebEngineProfile
IOS=Path(__file__).resolve().parent
app=QApplication([])
errors=[]
class Page(QWebEnginePage):
    def javaScriptConsoleMessage(self,level,message,line,source):
        if int(level)>=2:errors.append((message,line,source))
profile=QWebEngineProfile(app)
view=QWebEngineView();page=Page(profile,view);view.setPage(page)
hook=r"""
(()=>{const calls=[];window.__mockCalls=calls;
let audio={mode:'weather',trackCount:3,weatherCount:3,christmasCount:2,enabled:false,requested:false,active:false,playing:false,volume:30,track:'CC0 Lofi 1',targetTrack:'CC0 Lofi 2',fading:false,position:0,duration:156};
function send(v){setTimeout(()=>window.iosStationDeliver&&window.iosStationDeliver(JSON.stringify(v)),5)}
const city={name:'合肥',lat:31.82,lon:117.23,region:'安徽省 · 中国'};
const wk={messageHandlers:{station:{postMessage:m=>{
 calls.push(m);
 if(m.action==='init')send({action:'init',id:m.id,value:{presets:[city,{name:'London',lat:51.51,lon:-.13,region:'英国'}],settings:{city,theme:'lake'}}});
 else if(m.action==='save')send({action:'save',id:m.id,value:true});
 else if(m.action==='query'){
  if(m.kind==='tree_load')send({kind:m.kind,id:m.id,value:{ok:true,items:[]}});else if(m.kind==='tree_save')send({kind:m.kind,id:m.id,value:{ok:true}});else if(m.kind==='postcard_load')send({kind:m.kind,id:m.id,value:{ok:true,cards:[]}});else if(m.kind==='postcard_save')send({kind:m.kind,id:m.id,value:{ok:true}});else if(m.kind==='postcard_export')send({kind:m.kind,id:m.id,value:{message:'mock share'}});else if(m.kind==='weather')send({kind:'weather',id:m.id,value:{mode:'demo',reason:'Mock native client, not a real forecast'}});
  if(m.kind==='places')send({kind:'places',id:m.id,value:[{name:'London',lat:51.51,lon:-.13,region:'England · 英国'}]});
  if(m.kind==='location')send({kind:'location',id:m.id,value:{name:'合肥市',lat:31.82,lon:117.23,region:'安徽省 · 中国',source:'location',nearby:true}});
 }else if(m.action==='audio'){
  if(m.command==='toggle'){audio.enabled=!audio.enabled;audio.playing=audio.enabled;audio.requested=audio.enabled}
  if(m.command==='volume')audio.volume=m.value;
  if(m.command==='mode'){audio.mode=m.value;audio.trackCount=m.value==='christmas'?2:3}
  send({action:'audioState',value:audio});
 }
}}}};
 Object.defineProperty(window,'webkit',{value:wk,configurable:true});
})();
"""
script=QWebEngineScript();script.setInjectionPoint(QWebEngineScript.DocumentCreation);script.setWorldId(QWebEngineScript.MainWorld);script.setSourceCode(hook);page.scripts().insert(script)
view.resize(390,850);view.show();view.load(QUrl.fromLocalFile(str(IOS/"PixelWeather/Web/index.html")))
def js(expr):
    got=[];page.runJavaScript(expr,lambda v:got.append(v))
    for _ in range(500):
        if got:return got[0]
        QTest.qWait(10)
    raise TimeoutError(expr)
def until(exp,timeout=10):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        if js(exp):return
        QTest.qWait(50)
    raise AssertionError(exp)
until("document.querySelectorAll('#presets button').length>50")
assert js("document.querySelector('#status').dataset.mode")=="demo"
assert js("weatherPlayback.state().sceneMs")==5000
assert js("weatherPlayback.state().hourMs")==3000
js("document.querySelector('#cityBtn').click()")
js("document.querySelector('#locate').click()")
until("document.querySelector('#locHint').textContent.includes('合肥市')")
js("document.querySelector('#useLocation').click()")
until("document.querySelector('#cityBtn').textContent.includes('合肥市')")
assert js("document.querySelector('#regionLine').textContent.includes('安徽省')")
assert js("!!document.querySelector('.locationPin')")
assert js("__mockCalls.some(x=>x.action==='save'&&JSON.parse(x.payload).city.source==='location')")
js("document.querySelector('[data-theme=city]').click()")
assert js("document.querySelector('#sceneName').textContent.includes('清风阁')")
js("document.querySelector('#cityBtn').click()");js("document.querySelector('#q').value='London';document.querySelector('#searchForm').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))")
until("document.querySelectorAll('#results button').length===1")
js("document.querySelector('#close').click()")
js("document.querySelector('#musicToggle').click()")
until("weatherAudio.state().enabled")
assert js("__mockCalls.some(x=>x.action==='audio'&&x.command==='toggle')")
js("(()=>{let v=document.querySelector('#musicVolume');v.value=42;v.dispatchEvent(new Event('input'))})()")
until("weatherAudio.state().volume===42")
assert js("__mockCalls.some(x=>x.action==='audio'&&x.command==='volume'&&x.value===42)")
js("document.querySelector('#sceneAuto').click()");assert js("weatherPlayback.state().scene")
js("document.querySelector('[data-theme=forest]').click()");assert not js("weatherPlayback.state().scene")
js("document.querySelector('#sceneHotspot').click()")
until("postcards.state().count===1")
js("document.querySelector('#albumOpen').click()")
until("document.querySelector('.postcardMini img').complete")
js("document.querySelector('.exportCard').click()")
until("__mockCalls.some(x=>x.kind==='postcard_export'&&JSON.parse(x.payload).png.startsWith('data:image/png;base64,'))")
js("document.querySelector('#albumClose').click()")
js("document.querySelector('#tabWorld').click()"); until("worldTravel.state().nativeReady")
js("document.querySelector('#worldRandom').click(); document.querySelector('#worldRandom').click(); document.querySelector('#worldRandom').click()")
until("worldTravel.state().unique===1 && __mockCalls.some(x=>x.kind==='tree_save')")
until("weatherAudio.state().mode==='christmas' && weatherAudio.state().trackCount===2")
assert js("worldTravel.state().total===112")
js("document.querySelector('#tabWeather').click()")
until("weatherAudio.state().mode==='weather' && weatherAudio.state().trackCount===3")
view.resize(340,760);QTest.qWait(150);assert js("document.documentElement.scrollWidth<=window.innerWidth")
assert not errors,errors
view.close()
print("PASS actual prepared UI + simulated native init/settings/weather fallback/search/approximate location confirmation/audio messages/manual and 5-second carousel/narrow layout.")
print("Mock only: no physical position queried; no Apple native playback or IPA installation proven.")
