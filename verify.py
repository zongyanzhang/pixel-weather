"""Run on the target Windows machine: python verify.py . Does not change user preferences."""
import importlib.machinery
import importlib.util
import json
import tempfile
import time
from pathlib import Path
from PyQt5.QtCore import QEventLoop,QTimer,Qt
from PyQt5.QtWidgets import QApplication
from PyQt5.QtTest import QTest
import weather_data as model
root=Path(__file__).resolve().parent
(root/"build").mkdir(exist_ok=True)
loader=importlib.machinery.SourceFileLoader("station_window",str(root/"widget.pyw"))
spec=importlib.util.spec_from_loader(loader.name,loader)
mod=importlib.util.module_from_spec(spec);loader.exec_module(mod)
app=QApplication([]); app.setQuitOnLastWindowClosed(False)
errors=[]
orig=mod.Page.javaScriptConsoleMessage
def log(self, level,message,line,source):
    if int(level)>=2: errors.append((message,line,source.split('/')[-1]))
    orig(self,level,message,line,source)
mod.Page.javaScriptConsoleMessage=log
def js(w,expr):
    ret=[]
    w.page.runJavaScript(expr,lambda x:ret.append(x))
    for _ in range(300):
        if ret:return ret[0]
        QTest.qWait(12)
    raise RuntimeError("JS timed out: "+expr)
def until(w,exp,timeout=24):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        if js(w,exp): return
        QTest.qWait(60)
    raise AssertionError("Timed out: "+exp+" errors="+repr(errors))
def label(w):return js(w,"document.querySelector('#status').dataset.mode")
def make(home,offline):
    w=mod.Window(home,offline);w.show()
    until(w,"document.querySelectorAll('#presets button').length>=12")
    until(w,"['live','demo','cache'].includes(document.querySelector('#status').dataset.mode)")
    return w
def clicks(w,expr):
    js(w,expr);QTest.qWait(60)
def test(home):
    w=make(home,False)
    print("API interface startup:",label(w),js(w,"document.querySelector('#updated').textContent"),flush=True)
    assert js(w,"document.querySelectorAll('#days button').length")==7
    assert js(w,"document.querySelectorAll('.bar').length")==24
    hashes=[]
    for k in js(w,"weatherPlayback.state().available"):
        clicks(w,"document.querySelector('[data-theme="+k+"]').click()")
        hashes.append(js(w,"document.querySelector('#art').toDataURL().slice(-900)"))
    assert len(set(hashes))==6, "Distinct scenes not rendered"
    clicks(w,"document.querySelector('[data-theme=lake]').click()")
    w.view.grab().save(str(root/"build"/"v27-check-startup.png"))
    clicks(w,"document.querySelector('[data-theme=forest]').click()");clicks(w,"document.querySelector('#next').click()")
    clicks(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}))")
    for _ in range(12): js(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))")
    w.resize(432,957);QTest.qWait(250);w.view.grab().save(str(root/"build"/"v27-check-forest.png"))
    clicks(w,"document.querySelector('#now').click()")
    clicks(w,"document.querySelector('#next').click()")
    assert js(w,"document.querySelector('#prev').disabled")==False
    clicks(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}))")
    assert js(w,"document.querySelector('#clock').textContent")=="00:00"
    clicks(w,"document.querySelector('#timeline').dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}))")
    assert js(w,"document.querySelector('#clock').textContent")=="23:00"
    # Native mouse drag on the actual embedded view.
    from PyQt5.QtCore import QPoint
    geom=js(w,"(()=>{let r=document.querySelector('#timeline').getBoundingClientRect();return [r.left+3,r.right-3,r.y+r.height/2]})()")
    target=w.view.focusProxy(); x1,x2,y=map(int,geom)
    QTest.mousePress(target,Qt.LeftButton,pos=QPoint(x1,y));QTest.mouseMove(target,QPoint(x2,y),50);QTest.mouseRelease(target,Qt.LeftButton,pos=QPoint(x2,y));QTest.qWait(160)
    assert js(w,"document.querySelector('#timeline').getAttribute('aria-valuenow')")=='23'
    clicks(w,"document.querySelector('#play').click()");a=js(w,"document.querySelector('#clock').textContent");QTest.qWait(3300)
    assert js(w,"document.querySelector('#clock').textContent")!=a;clicks(w,"document.querySelector('#now').click()");assert js(w,"document.querySelector('#play').getAttribute('aria-pressed')")=='false'
    clicks(w,"document.querySelector('#days button:last-child').click()"); assert js(w,"document.querySelector('#next').disabled")
    clicks(w,"document.querySelector('[data-theme=forest]').click()");clicks(w,"document.querySelector('#cityBtn').click()");clicks(w,"document.querySelectorAll('#presets button')[1].click()")
    until(w,"['live','demo','cache'].includes(document.querySelector('#status').dataset.mode)");assert '宁德' in js(w,"document.querySelector('#cityBtn').textContent")
    clicks(w,"document.querySelector('[data-theme=coast]').click()")
    assert model.settings(home)['city']['name']=='宁德';assert model.settings(home)['theme']=='coast'
    w.close()
    live_file=any(home.glob("weather-*.json"));print("Preferences persisted; forecast cache:",live_file,flush=True)
    offline=make(home,True); assert '宁德' in js(offline,"document.querySelector('#cityBtn').textContent")
    assert js(offline,"document.querySelector('[data-theme=coast]').getAttribute('aria-pressed')")=='true'
    print("Offline with existing local state:",label(offline),flush=True)
    assert label(offline) in ("cache","demo")
    # Deterministic cache path: use clearly synthetic fixture in the isolated TEMP dir only.
    fixture=js(offline,"(()=>{let currentDate='2026-12-25', dates=Array.from({length:7},(_,i)=>new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10)),hours=dates.flatMap(d=>Array.from({length:24},(_,h)=>d+'T'+String(h).padStart(2,'0')+':00'));return {current:{time:hours[0],temperature_2m:1,weather_code:2,wind_speed_10m:10},daily:{time:dates,sunrise:dates.map(d=>d+'T06:45'),sunset:dates.map(d=>d+'T17:30'),weather_code:dates.map(d=>2),temperature_2m_min:dates.map(d=>1),temperature_2m_max:dates.map(d=>8)},hourly:{time:hours,temperature_2m:hours.map(d=>2),weather_code:hours.map(d=>2),wind_speed_10m:hours.map(d=>9)}}})()")
    offline.close()
    model.forecast(model.PRESETS[1],home,lambda *args:fixture)
    cached=make(home,True); assert label(cached)=='cache';cached.close()
    bare=make(home/'empty',True); assert label(bare)=='demo'
    # Verify consent gating and safe denial with the offline Qt bridge; no real location is read.
    clicks(bare,"document.querySelector('#cityBtn').click()")
    assert js(bare,"document.querySelector('#locHint').textContent")=='' 
    clicks(bare,"document.querySelector('#locate').click()")
    until(bare,"document.querySelector('#locHint').textContent.includes('不获取')")
    assert js(bare,"document.querySelector('#useLocation').hidden")
    clicks(bare,"document.querySelector('#close').click()")
    # Audio runs only after a click, adapts to themes/day/weather; silence controls.
    assert js(bare,"weatherAudio.state().enabled")==False
    from PyQt5.QtCore import QPoint
    geom=js(bare,"(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    QTest.mouseClick(bare.view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,geom)))
    until(bare,"weatherAudio.state().playing && weatherAudio.state().position>0.3",10)
    before=js(bare,"weatherAudio.state().position")
    clicks(bare,"document.querySelector('[data-theme=city]').click()")
    until(bare,"weatherAudio.state().playing && weatherAudio.state().position>"+str(before+.15),6)
    clicks(bare,"(()=>{let v=document.querySelector('#musicVolume');v.value=0;v.dispatchEvent(new Event('input'));})()")
    assert js(bare,"weatherAudio.state().volume")==0
    clicks(bare,"document.querySelector('#musicToggle').click()")
    assert js(bare,"weatherAudio.state().enabled")==False
    bare.resize(360,790);QTest.qWait(200)
    assert js(bare,"document.documentElement.scrollWidth<=window.innerWidth")
    clicks(bare,"document.querySelector('[data-theme=forest]').click()")
    bare.view.grab().save(str(root/"build"/"v27-check-narrow.png"))
    bare.close()
    print("PASS: offline location denial; recorded audio opt-in, continued playback on scene change, volume zero and mute; narrow layout.",flush=True)
    assert not errors,errors
    print("PASS: native window; six region-appropriate and explicitly illustrative terrains; timeline drag + keys; player; now; day; saved city/theme; offline cache/demo; JS console clear.",flush=True)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp: test(Path(tmp))
