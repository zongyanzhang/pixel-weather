"""Actual Qt component tests for the postcard UI and a real PNG export."""
from pathlib import Path
from unittest.mock import patch
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
import tempfile,json,math,shutil
from PIL import Image
from PyQt5.QtCore import QPoint,Qt
from verify import make,js,clicks,until,QTest,errors,mod
from verify_landmarks import city,time_at
ROOT=Path(__file__).resolve().parent
def offline(home):
    w=make(home,True);w.resize(435,970)
    assert js(w,'postcards.state().count')==0
    assert js(w,"!document.querySelector('#sceneHotspot').hidden")
    clicks(w,"document.querySelector('#sceneHotspot').click()")
    assert js(w,'postcards.state().count')==1
    latest=js(w,'postcards.state().latest');assert latest['source']=='演示 · 非真实天气',latest
    assert latest['city']=='合肥' and 'lat' not in latest and 'lon' not in latest
    clicks(w,"document.querySelector('#sceneHotspot').click()")
    assert js(w,'postcards.state().count')==1
    clicks(w,"document.querySelector('[data-theme=forest]').click()")
    time_at(w,12);QTest.qWait(950)
    clicks(w,"document.querySelector('#sceneHotspot').click()")
    assert js(w,'postcards.state().count')==2
    assert js(w,'postcards.state().latest.timeLabel')=='预览时刻'
    clicks(w,"document.querySelector('#albumOpen').click()")
    until(w,"document.querySelectorAll('.postcardMini').length===2 && Array.from(document.querySelectorAll('.postcardMini img')).every(i=>i.complete&&i.naturalWidth===240)")
    target=home/"export-test.png"
    with patch.object(mod.QFileDialog,"getSaveFileName",return_value=(str(target),"PNG")):
        clicks(w,"document.querySelector('.exportCard').click()")
        for _ in range(100):
            if target.exists():break
            QTest.qWait(30)
    assert target.exists()
    with Image.open(target) as picture:
        assert picture.size==(720,855) and not picture.getexif(),picture.size
    print("PNG native export OK:",target.stat().st_size,"bytes; no EXIF/GPS",flush=True)
    # Save a review screenshot of the actual album and share PNG for inspection.
    w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-风景邮局实拍.png"))
    shutil.copy2(target,ROOT/"build"/"像素天气-v2.7-导出明信片示例.png")
    clicks(w,"document.querySelector('.removeCard').click()")
    assert js(w,'postcards.state().count')==1
    clicks(w,"document.querySelector('#albumClose').click()")
    assert js(w,"document.querySelector('#postcardVeil').hidden")
    loaded=[];w.view.loadFinished.connect(lambda ok:loaded.append(ok));w.view.reload()
    for _ in range(120):
        if loaded:break
        QTest.qWait(100)
    assert loaded and loaded[-1]
    until(w,"typeof postcards!=='undefined'&&document.querySelectorAll('#presets button').length>=12 && postcards.state().count===1 && !document.querySelector('#sceneHotspot').hidden")
    # Collection while auto is enabled doesn't stop it or restart the audio.
    clicks(w,"document.querySelector('#sceneAuto').click()")
    clicks(w,"document.querySelector('#sceneHotspot').click()")
    assert js(w,'weatherPlayback.state().scene')
    clicks(w,"document.querySelector('#sceneAuto').click()")
    w.resize(340,790);clicks(w,"document.querySelector('#albumOpen').click()")
    assert js(w,'document.documentElement.scrollWidth<=innerWidth')
    w.close()
    print("PASS: offline local cards, no duplicate, real/preview label, native PNG export, removal/reload persistence, independent carousel and narrow album",flush=True)
def live(home):
    w=make(home,False);w.resize(435,970)
    city(w,"London")
    mode=js(w,"document.querySelector('#status').dataset.mode")
    print("Actual London data status:",mode,flush=True)
    if mode=='live':
        expected=datetime.now(ZoneInfo("Europe/London")).strftime("%H:%M")
        actual=js(w,"document.querySelector('#clock').textContent")
        a=int(actual[:2])*60+int(actual[3:]); b=int(expected[:2])*60+int(expected[3:])
        assert min(abs(a-b),1440-abs(a-b))<=1,(actual,expected)
        assert js(w,"document.querySelector('#clockContext').textContent")=="当地时间"
        assert '数据时刻' in js(w,"document.querySelector('#updated').textContent")
    time_at(w,12)
    assert js(w,"document.querySelector('#clock').textContent")=="12:00"
    assert js(w,"document.querySelector('#clockContext').textContent").startswith("预览时刻")
    clicks(w,"document.querySelector('[data-theme=city]').click()");QTest.qWait(950)
    clicks(w,"document.querySelector('#sceneHotspot').click()")
    latest=js(w,'postcards.state().latest');assert latest['time']=='12:00' and latest['timeLabel']=='预览时刻'
    if mode=='live':assert latest['source']=='在线 · 预报'
    js(w,"document.activeElement.blur()");QTest.qWait(3000)
    w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-伦敦新版实拍.png"))
    w.close();print("PASS: city-local clock vs forecast preview and postcard source label",flush=True)
if __name__=="__main__":
    with tempfile.TemporaryDirectory() as d:offline(Path(d))
    with tempfile.TemporaryDirectory() as d:live(Path(d))
    assert not errors,errors
