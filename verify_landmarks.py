"""Exercise all nine city landmark scenes in the actual native widget.
All test cities are fixed public presets. No location permission is requested.
Optional screenshots are real widget views with online/cache status when available."""
import tempfile,time,json,hashlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PyQt5.QtCore import QPoint,Qt
from verify import make,js,clicks,until,QTest,errors
import weather_data as wd
ROOT=Path(__file__).resolve().parent
CASES=[
 ('合肥','hefei','清风阁'),('宁德','ningde','如意宝塔'),('上海','shanghai','东方明珠'),
 ('北京','beijing','祈年殿'),('杭州','hangzhou','雷峰塔'),('London','london','大本钟'),
 ('Paris','paris','埃菲尔铁塔'),('New York','newyork','自由女神像'),('東京 Tokyo','tokyo','东京塔'),
 ('Sydney',None,'通用城市')]
def city(w,name):
    clicks(w,"document.querySelector('#cityBtn').click()")
    clicks(w,"Array.from(document.querySelectorAll('#presets button')).find(b=>b.textContent==="+json.dumps(name,ensure_ascii=False)+").click()")
    until(w,"['live','cache','demo'].includes(document.querySelector('#status').dataset.mode)")
def time_at(w,h):
    # Exercise the same timeline slider handlers as actual keyboard use.
    expr="(()=>{let t=document.querySelector('#timeline');t.dispatchEvent(new KeyboardEvent('keydown',{key:'Home',bubbles:true}));for(let i=0;i<"+str(h)+";i++)t.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))})()"
    js(w,expr);QTest.qWait(120)
    assert js(w,"document.querySelector('#clock').textContent").startswith(str(h).zfill(2))
def digest(w):
    return hashlib.sha256(js(w,"document.querySelector('#art').toDataURL()").encode()).hexdigest()
def test(home):
    w=make(home,True);w.resize(432,960)
    clicks(w,"document.querySelector('[data-theme=city]').click()")
    hashes=[]
    for name,key,detail in CASES:
        city(w,name)
        until(w,"document.querySelector('#sceneName').textContent.includes("+json.dumps(detail,ensure_ascii=False)+")")
        if key:
            preset=next(x for x in wd.PRESETS if x['name']==name)
            assert js(w,"landmarkFor("+json.dumps(preset,ensure_ascii=False)+").id")==key
        time_at(w,12);day=digest(w)
        time_at(w,23);night=digest(w)
        assert day!=night,(name,day)
        hashes.append(day)
        print(name,detail,"day/night rendering distinct",flush=True)
    assert len(set(hashes))==len(CASES)
    assert js(w,"landmarkFor({name:'London',lat:42.98,lon:-81.23})===null")
    assert js(w,"landmarkFor({name:'Paris',lat:33.66,lon:-95.55})===null")
    assert js(w,"landmarkFor({name:'当前位置',lat:31.82,lon:117.23})===null")
    w.resize(340,740);QTest.qWait(150)
    assert js(w,"document.documentElement.scrollWidth<=innerWidth")
    w.close()
    assert not errors,errors
    print("PASS: nine landmark identities, distinct daylight/night scenes, same-name cities and generic fallback, narrow layout.",flush=True)
def previews(home):
    # Fresh public-city forecasts are fetched for actual screenshots; if the
    # network fails the source UI honestly shows cache/demo. No fake live data.
    screenshots=[('上海',12,'上海东方明珠'),('北京',12,'北京祈年殿'),('London',17,'伦敦大本钟')]
    candidates=[x for x in wd.PRESETS if x['name'] in [v[0] for v in screenshots]]
    with ThreadPoolExecutor(3) as pool: list(pool.map(lambda c:wd.forecast(c,home),candidates))
    w=make(home,False);w.resize(432,955)
    clicks(w,"document.querySelector('[data-theme=city]').click()")
    for name,h,f in screenshots:
        city(w,name);time_at(w,h);QTest.qWait(1000)
        status=js(w,"document.querySelector('#status').dataset.mode")
        path=ROOT/"build"/("像素天气-v2.7-"+f+".png")
        if not w.view.grab().save(str(path)):raise RuntimeError("screenshot failed")
        print(str(path),status,flush=True)
    w.close()
if __name__=='__main__':
    import sys
    with tempfile.TemporaryDirectory() as t:
        test(Path(t))
    if '--previews' in sys.argv:
        with tempfile.TemporaryDirectory() as t:previews(Path(t))
