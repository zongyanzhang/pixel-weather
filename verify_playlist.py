"""Press to start, advance near each natural ending through all three actual decoded tracks."""
from verify import make,js,clicks,until,QTest,errors
from PyQt5.QtCore import QPoint,Qt
from pathlib import Path
import tempfile
with tempfile.TemporaryDirectory() as t:
    w=make(Path(t),True);w.resize(432,955)
    pos=js(w,"(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    QTest.mouseClick(w.view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,pos)))
    until(w,"weatherAudio.state().playing&&weatherAudio.state().position>.3")
    names=[];n=js(w,"weatherAudio.state().trackCount")
    for i in range(n+1):
        state=js(w,"weatherAudio.state()")
        assert state["playing"] and state["duration"]>50 and state["position"]>0
        if names:assert state["track"]!=names[-1]
        names.append(state["track"]);print("Real decoded random track",state["track"],state["duration"],flush=True)
        if i<n:
            clicks(w,"(()=>{let a=Array.from(document.querySelectorAll('audio[data-weather-deck]')).find(x=>!x.paused&&x.volume>0);a.currentTime=a.duration-2.7})()")
            until(w,"weatherAudio.state().fading",6)
            until(w,"!weatherAudio.state().fading && weatherAudio.state().playing",6)
    assert len(set(names[:n]))==n
    clicks(w,"document.querySelector('#musicToggle').click()");w.close();assert not errors,errors
print("PASS: all three CC0 recordings decode in shuffle bag; no consecutive repeats, including bag boundary.")
