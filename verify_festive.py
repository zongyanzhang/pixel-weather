"""Live Qt v2.7 interactions: actual taps/swipes, four wrapping variants, three bells, both music modes."""
from pathlib import Path
from PyQt5.QtCore import QPoint,Qt
from verify import make,js,clicks,until,QTest,errors
import tempfile
ROOT=Path(__file__).resolve().parent
def test(home):
    w=make(home,True);w.resize(432,955)
    clicks(w,"document.querySelector('#tabWorld').click()");until(w,"worldTravel.state().nativeReady")
    def rect(selector):
        return js(w,"(()=>{let r=document.querySelector("+repr(selector)+").getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()")
    def click(selector):
        x,y,dx,dy=rect(selector)
        QTest.mouseClick(w.view.focusProxy(),Qt.LeftButton,pos=QPoint(round(x+dx/2),round(y+dy/2)));QTest.qWait(90)
    def swipe():
        x,y,dx,dy=rect('#giftTouch');a=QPoint(round(x+dx*.27),round(y+dy*.52));b=QPoint(round(x+dx*.76),round(y+dy*.52))
        QTest.mousePress(w.view.focusProxy(),Qt.LeftButton,pos=a);QTest.mouseMove(w.view.focusProxy(),b,120);QTest.mouseRelease(w.view.focusProxy(),Qt.LeftButton,pos=b);QTest.qWait(120)
    def stage():return js(w,"worldTravel.state().stage")
    variants=[]
    for k in range(4):
        variant=js(w,"worldTravel.state().variant");variants.append(variant)
        assert stage()==0
        click('#giftTouch');assert stage()==1,(variant,stage())
        swipe();assert stage()==2,(variant,stage())
        click('#giftTouch');assert stage()==3 and js(w,"worldTravel.state().revealed"),(variant,stage())
        if k<3:
            clicks(w,"(()=>{let r=Math.random;Math.random=()=>0;document.querySelector('#worldRandom').click();Math.random=r})()")
    assert len(set(variants))==4,variants
    print("Actual tap/swipe on all four gift variants:",variants,flush=True)
    clicks(w,"document.querySelector('#treeOpen').click()")
    assert js(w,"document.querySelectorAll('.treeBell').length")==3
    before=js(w,"worldTravel.state()")
    for i in range(3):click('.treeBell:nth-child('+str(i+1)+')')
    until(w,"worldTravel.state().bellsHeard===7 && worldTravel.state().treeCelebrations===1")
    assert js(w,"worldTravel.state().bellSounds")==before['bellSounds']+3
    until(w,"worldTravel.state().sfxRunning")
    assert js(w,"document.querySelector('#treePicture').classList.contains('starry')")
    QTest.qWait(200);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-铃铛点亮圣诞树.png"))
    assert js(w,"worldTravel.state().unique")==before['unique']
    clicks(w,"document.querySelector('#treeClose').click()")
    clicks(w,"document.querySelector('#sfxToggle').click()");assert not js(w,"worldTravel.state().sfx")
    clicks(w,"document.querySelector('#treeOpen').click()")
    base=js(w,"worldTravel.state().bellSounds")
    clicks(w,"window.__savedMatch=window.matchMedia;window.matchMedia=()=>({matches:true})")
    for i in range(3):click('.treeBell:nth-child('+str(i+1)+')')
    assert js(w,"worldTravel.state().treeCelebrations")==2
    assert js(w,"worldTravel.state().bellSounds")==base and js(w,"worldTravel.state().reduced")
    assert js(w,"document.querySelector('#treePicture').classList.contains('starry')")
    clicks(w,"window.matchMedia=window.__savedMatch");clicks(w,"document.querySelector('#treeClose').click()")
    print("Actual bells: three distinct audible synth strikes in test, visual-only mute, reduced motion, no collection slots consumed.",flush=True)
    # Fresh opt-in directly on right screen starts the familiar-score Jingle Bells.
    clicks(w,"document.querySelector('#worldMusicToggle').scrollIntoView({block:'center'})")
    click('#worldMusicToggle')
    until(w,"weatherAudio.state().mode==='christmas' && weatherAudio.state().playing && weatherAudio.state().position>.3")
    first=js(w,"weatherAudio.state()");assert '铃儿响叮当' in first['track'] and '1918' in first['track'] and first['trackCount']==2 and 52 < first['duration'] < 54,first
    w.view.grab().save(str(ROOT/'build'/'像素天气-v2.7-圣诞音乐首曲.png'))
    assert not first['pools']['weather']['playing']
    # Seek near ending in test only; second distinct PD recording must automatically follow.
    clicks(w,"(()=>{let a=Array.from(document.querySelectorAll('audio[data-pool=christmas]')).find(x=>!x.paused&&x.volume>0);a.currentTime=a.duration-2.6})()")
    until(w,"weatherAudio.state().fading",6)
    until(w,"!weatherAudio.state().fading && weatherAudio.state().playing && weatherAudio.state().track.includes('平安夜')",7)
    holiday=js(w,"weatherAudio.state()");print("Jingle Bells first, natural transition:",holiday['track'],flush=True)
    clicks(w,"document.querySelector('#tabWeather').click()")
    until(w,"weatherAudio.state().mode==='weather' && weatherAudio.state().playing && !weatherAudio.state().modeTransition")
    weather=js(w,"weatherAudio.state()")
    assert weather['trackCount']==3 and not weather['pools']['christmas']['playing']
    clicks(w,"document.querySelector('#tabWorld').click()")
    until(w,"weatherAudio.state().mode==='christmas' && weatherAudio.state().playing && !weatherAudio.state().modeTransition")
    assert js(w,"weatherAudio.state().track")==holiday['track'] and js(w,"weatherAudio.state().position")>=holiday['position']
    clicks(w,"document.querySelector('#tabWeather').click()")
    until(w,"weatherAudio.state().mode==='weather' && weatherAudio.state().playing && !weatherAudio.state().modeTransition")
    assert js(w,"weatherAudio.state().track")==weather['track'] and js(w,"weatherAudio.state().position")>=weather['position']
    assert not js(w,"weatherAudio.state().pools.christmas.playing")
    clicks(w,"document.querySelector('#musicToggle').click()")
    w.close();assert not errors,errors
    print("PASS festive variants + jingling bell visual/audio + real album first track + independent mode positions/volume.",flush=True)
if __name__=="__main__":
    with tempfile.TemporaryDirectory() as t:test(Path(t))
