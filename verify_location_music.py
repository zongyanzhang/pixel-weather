"""Use fixed public coordinates and actual packaged music; never request device location."""
from pathlib import Path
import tempfile,json,math,time
from PyQt5.QtCore import QPoint,Qt
from verify import make, js, clicks, until, QTest, errors
import weather_data as wd
ROOT=Path(__file__).resolve().parent
def check():
    for coords,part in [((31.82,117.23),"合肥"),((26.67,119.55),"宁德"),((39.99,116.29),"海淀"),((51.51,-.13),"London"),((42.98,-81.23),"London")]:
        result=wd.nearby_location(*coords)
        assert result['nearby'] and part in result['name'],result
        print("Public test coordinates:",result,flush=True)
    assert not wd.nearby_location(0,-160)['nearby']
    assert wd.nearby_location(31.82377,117.23474)['lat']==31.82
    assert wd.nearby_location(31.82377,117.23474)['lon']==117.23
    with tempfile.TemporaryDirectory() as folder:
        home=Path(folder);w=make(home,True);w.resize(432,955)
        # No actual locator call; mock the platform's explicit permission failure.
        clicks(w,"document.querySelector('#cityBtn').click()")
        clicks(w,"document.querySelector('#locate').click()")
        until(w,"document.querySelector('#locHint').textContent.includes('不获取')")
        assert js(w,"document.querySelector('#useLocation').hidden")
        clicks(w,"document.querySelector('#close').click()")
        # Fixed public library coordinates, never taken from this user's device.
        def mock(token):
            c=wd.nearby_location(31.82,117.23)
            w.bridge.received.emit(json.dumps(dict(kind="location",id=token,value=c),ensure_ascii=False))
        w.bridge.locate=mock
        clicks(w,"document.querySelector('#cityBtn').click()")
        clicks(w,"document.querySelector('#locate').click()")
        until(w,"document.querySelector('#locHint').textContent.includes('合肥')")
        assert '安徽' in js(w,"document.querySelector('#locHint').textContent")
        assert wd.settings(home)['city'].get('source') is None
        clicks(w,"document.querySelector('#useLocation').click()")
        until(w,"document.querySelector('#cityBtn').textContent.includes('合肥市')")
        assert js(w,"document.querySelector('.locationPin')!==null")
        assert '安徽省' in js(w,"document.querySelector('#regionLine').textContent")
        assert wd.settings(home)['city']['source']=='location'
        clicks(w,"document.querySelector('[data-theme=city]').click()")
        assert '清风阁' in js(w,"document.querySelector('#sceneName').textContent")
        QTest.qWait(1000);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-模拟定位城市标签.png"))
        # Real decoded local recordings: first opt in via actual widget click.
        assert not js(w,"weatherAudio.state().enabled")
        pos=js(w,"(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
        QTest.mouseClick(w.view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,pos)))
        until(w,"weatherAudio.state().playing && weatherAudio.state().position>0.5",10)
        first=js(w,"weatherAudio.state()");assert first['duration']>50 and first['trackCount']>=3
        print("Real track 1 ready/advancing",first,flush=True)
        # Rapid changes incl. 5-second auto must not reset the music.
        clicks(w,"document.querySelector('#sceneAuto').click()");QTest.qWait(5500)
        assert js(w,"weatherAudio.state().track")==first['track'] 
        assert js(w,"weatherAudio.state().position")>first['position']+3
        clicks(w,"document.querySelector('#sceneAuto').click()")
        # Near natural end (seek the test deck only) performs random automatic crossfade.
        clicks(w,"(()=>{let a=Array.from(document.querySelectorAll('audio[data-weather-deck]')).find(x=>!x.paused&&x.volume>0);a.currentTime=a.duration-2.7})()")
        until(w,"weatherAudio.state().fading",6)
        QTest.qWait(800)
        levels=js(w,"weatherAudio.state().deckVolumes")
        assert len(levels)==2 and min(levels)>0 and max(levels)<=.31,levels
        until(w,"!weatherAudio.state().fading && weatherAudio.state().playing",6)
        second=js(w,"weatherAudio.state()");assert second['track']!=first['track'] and second['duration']>50
        print("Real track 2 crossfade complete",second,flush=True)
        # The new recording plays even with network unavailable; volume and lifecycle.
        clicks(w,"(()=>{let v=document.querySelector('#musicVolume');v.value=0;v.dispatchEvent(new Event('input'))})()")
        assert max(js(w,'weatherAudio.state().deckVolumes'))==0
        clicks(w,"(()=>{let v=document.querySelector('#musicVolume');v.value=42;v.dispatchEvent(new Event('input'))})()")
        assert 0<max(js(w,'weatherAudio.state().deckVolumes'))<=.42
        clicks(w,"weatherAudio.pause()");QTest.qWait(150);at=js(w,'weatherAudio.state().position')
        QTest.qWait(900);assert abs(js(w,'weatherAudio.state().position')-at)<.15 and not js(w,'weatherAudio.state().playing')
        clicks(w,"weatherAudio.resume()");until(w,"weatherAudio.state().playing",5)
        QTest.qWait(300);assert js(w,'weatherAudio.state().position')>at
        clicks(w,"document.querySelector('#musicToggle').click()");assert not js(w,"weatherAudio.state().playing")
        w.resize(340,760);QTest.qWait(200);assert js(w,'document.documentElement.scrollWidth<=innerWidth')
        w.close()
    assert not errors,errors
    print("PASS: no precise device location requested; permission denial, simulated location label, local nearest lookup, live audio decoding and crossfade, autoplay dwell, volume, lifecycle and narrow screen.",flush=True)
if __name__=="__main__":check()
