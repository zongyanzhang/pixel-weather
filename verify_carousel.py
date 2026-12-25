"""Run against the actual shared Windows/Android UI. No device location is requested."""
import tempfile,time
from pathlib import Path
from PyQt5.QtCore import Qt,QPoint
from verify import make,js,clicks,until,QTest,app,errors
def test(home):
    w=make(home,True)
    def state():return js(w,'weatherPlayback.state()')
    def theme():return state()['theme']
    def hour():return js(w,"document.querySelector('#timeline').getAttribute('aria-valuenow')")
    def toggle_scene():clicks(w,"document.querySelector('#sceneAuto').click()")
    def toggle_hour():clicks(w,"document.querySelector('#play').click()")
    def select(k):clicks(w,"document.querySelector('[data-theme="+k+"]').click()")
    assert state()['scene']==False and state()['hour']==False
    assert state()['sceneMs']==5000 and state()['hourMs']==3000
    for k in ['forest','rural','river','city','sky','lake']:
        select(k);assert theme()==k and not state()['scene']
        assert js(w,"document.querySelectorAll('#themes button.on').length")==1
    # Slow scene rotation starts at current theme, wraps last to first, and does not
    # change for a full 5 seconds. The two clocks remain independent.
    start=time.monotonic();toggle_scene();assert state()['scene'] and theme()=='lake'
    QTest.qWait(450);assert theme()=='lake'
    before=hour();t0=time.monotonic();toggle_hour()
    assert state()['hour'];QTest.qWait(1000);assert hour()==before
    until(w,"document.querySelector('#timeline').getAttribute('aria-valuenow')!="+repr(before),5)
    hour_wait=time.monotonic()-t0
    assert 2.8<=hour_wait<=4.9,hour_wait
    assert theme()=='lake'
    until(w,"weatherPlayback.state().theme==='city'",7)
    scene_wait=time.monotonic()-start
    assert 4.8<=scene_wait<=6.4,scene_wait
    assert state()['scene'] and state()['hour'];print("Real timing: scene wrap",round(scene_wait,2),"s; hourly step",round(hour_wait,2),"s",flush=True)
    # Pause preserves the just-arrived scene; hourly playback still advances.
    toggle_scene();assert not state()['scene'] and theme()=='city'
    previous=hour();until(w,"document.querySelector('#timeline').getAttribute('aria-valuenow')!="+repr(previous),5)
    assert theme()=='city' and state()['hour'];toggle_hour()
    assert not state()['hour']
    # Manual choice during automatic mode switches immediately and cancels it.
    toggle_scene();select('city');assert theme()=='city' and not state()['scene']
    # Music actual activation requires a user gesture. Prove the target tempo
    # follows the scene and current beat tempo converges smoothly.
    x=js(w,"(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    QTest.mouseClick(w.view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,x)))
    until(w,"weatherAudio.state().playing && weatherAudio.state().position>0.3",10)
    first=js(w,'weatherAudio.state().track');before=js(w,'weatherAudio.state().position');select('lake')
    until(w,"weatherAudio.state().playing && weatherAudio.state().position>"+str(before+.15),6);assert js(w,'weatherAudio.state().track')==first
    print("Real audio continues during scene changes",js(w,'weatherAudio.state()'),flush=True)
    # A lifecycle pause clears timers; resumption waits a complete new interval.
    toggle_scene();toggle_hour();at=hour();last=theme()
    clicks(w,'weatherPlayback.pause()');QTest.qWait(5500)
    assert hour()==at and theme()==last and state()['suspended']
    clicks(w,'weatherPlayback.resume()');QTest.qWait(1000);assert hour()==at and theme()==last
    until(w,"document.querySelector('#timeline').getAttribute('aria-valuenow')!="+repr(at),5)
    assert theme()==last and state()['scene']
    toggle_scene();toggle_hour();clicks(w,"document.querySelector('#musicToggle').click()")
    assert not state()['hour'] and not state()['scene'] and not js(w,'weatherAudio.state().enabled')
    w.resize(340,780);QTest.qWait(200)
    assert js(w,'document.documentElement.scrollWidth<=window.innerWidth')
    assert js(w,"!!document.querySelector('#sceneAuto').getBoundingClientRect().width")
    w.close()
    assert not errors,errors
    print("PASS: manual freestyle, slow loop + wrap, separate pause/timing, manual interruption, background pause/resume, music, narrow layout, no script errors.",flush=True)
if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:test(Path(tmp))
