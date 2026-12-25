"""Actual Qt shared UI: 112 distinct arts, festive unboxing, repeats and persistent paged tree."""
from pathlib import Path
from verify import make,js,clicks,until,QTest,errors
from verify_landmarks import city,time_at
from PyQt5.QtCore import QPoint,Qt
from PIL import Image,ImageDraw,ImageFont
import tempfile,hashlib,io,base64,json
ROOT=Path(__file__).resolve().parent
def actual_catalog(w):
    rows=[]
    for start in range(0,112,8):
        batch=js(w,"(()=>{const all=[];let c=document.createElement('canvas');c.width=240;c.height=220;let g=c.getContext('2d');for(let item of WORLD_CATALOG.slice("+str(start)+","+str(start+8)+")){let pair=[];for(let day of [1,.03]){g.clearRect(0,0,240,220);paintWorldScene(g,item,{hour:day===1?12:23,day,dusk:0,sunX:123,rise:6,set:18,cloud:true,rain:0,snow:0,heavy:false,wind:4,fog:false,t:18});pair.push(c.toDataURL())}all.push({id:item.id,title:item.title,place:item.place,day:pair[0],night:pair[1]})}return all})()")
        assert batch and len(batch)==8,(start,errors)
        rows.extend(batch)
    assert len(rows)==112 and len(set(x["id"] for x in rows))==112
    assert len({hashlib.sha256(x["day"].encode()).hexdigest() for x in rows})==112
    assert len({hashlib.sha256(x["night"].encode()).hexdigest() for x in rows})==112
    assert len({x["title"] for x in rows})==112
    assert all(x["day"]!=x["night"] for x in rows)
    assert js(w,"WORLD_CATALOG.every(c=>c.note && c.note.length>=10 && c.spot.length===2 && (c.kind==='city'||c.id in EXTRA_WORLD_ARTISTS||['wall','guilin','dunhuang','giza','taj','opera','golden'].includes(c.id)))")
    assert js(w,"WORLD_CATALOG.every(c=>/^[a-z0-9-]{1,30}$/.test(c.id))")
    print("Real Canvas: 112 distinct day and 112 distinct night renderings, each with differing artwork.",flush=True)
    def font(n):
        return ImageFont.truetype("C:/Windows/Fonts/msyh.ttc",n)
    for group in range(7):
        sheet=Image.new("RGB",(1080,1188),"#1b3737");d=ImageDraw.Draw(sheet)
        d.text((20,16),"圣诞风景盲盒 · 开发者审核 · 第 "+str(group+1)+" / 7 组",font=font(23),fill="#e4d8ab")
        d.text((20,50),"实际 Canvas 原创像素画（普通用户只能看已揭晓的风景）",font=font(15),fill="#b6caba")
        for i,row in enumerate(rows[group*16:(group+1)*16]):
            x=18+i%4*264;y=82+i//4*274
            im=Image.open(io.BytesIO(base64.b64decode(row["day"].split(",")[1]))).convert("RGB")
            sheet.paste(im,(x+12,y));d.text((x+12,y+224),row["title"],font=font(18),fill="#f0dc9c")
            d.text((x+12,y+248),row["place"],font=font(14),fill="#b5cfc1")
        sheet.save(ROOT/"build"/("像素天气-v2.7-112景开发者合集-"+str(group+1)+".png"))
def test(home):
    w=make(home,False);w.resize(432,955)
    assert js(w,"weatherPlayback.state().view")=="weather"
    assert js(w,"weatherPlayback.state().available")==["city","sky","rural","forest","river","lake"]
    assert js(w,"localSceneKeys({name:'Unknown',lat:2,lon:4})")==["city","sky","rural","forest","river"]
    assert js(w,"localSceneKeys({name:'London',lat:42.98,lon:-81.23})")==["city","sky","rural","forest","river"]
    assert js(w,"document.querySelectorAll('#presets button').length")>=80
    assert js(w,"worldTravel.state().total") == 112
    city(w,"敦煌");assert "desert" in js(w,"weatherPlayback.state().available")
    city(w,"广州");assert "landmark" in js(w,"weatherPlayback.state().available")
    clicks(w,"document.querySelector('[data-theme=landmark]').click()")
    assert "广州塔" in js(w,"document.querySelector('#sceneName').textContent")
    city(w,"乌鲁木齐");assert not js(w,"weatherPlayback.state().available.includes('coast')")
    city(w,"合肥");time_at(w,12);clicks(w,"document.querySelector('[data-theme=rural]').click()")
    QTest.qWait(1000);print("Local data:",js(w,"document.querySelector('#status').dataset.mode"),flush=True)
    w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-当地乡村艺术.png"))
    clicks(w,"document.querySelector('#tabWorld').click()")
    until(w,"worldTravel.state().nativeReady")
    assert js(w,"document.querySelector('#weatherView').hidden") and js(w,"worldTravel.state().stage")==0
    assert js(w,"document.querySelector('#worldTitle').textContent")=="下一站，未知"
    assert js(w,"document.querySelector('#worldPhasePicker').hidden")
    QTest.qWait(700);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-圣诞礼物初始.png"))
    # Toggle independent SFX and ensure state; silent test for mass reveals.
    clicks(w,"document.querySelector('#sfxToggle').click()");assert not js(w,"worldTravel.state().sfx")
    effects=js(w,"worldTravel.state().soundCount")
    clicks(w,"document.querySelector('#worldRandom').click()");assert js(w,"worldTravel.state().stage")==1 and not js(w,"worldTravel.state().revealed")
    QTest.qWait(350);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-拆开丝带.png"))
    clicks(w,"document.querySelector('#worldRandom').click()");assert js(w,"worldTravel.state().stage")==2 and not js(w,"worldTravel.state().revealed")
    QTest.qWait(350);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-拆开礼纸.png"))
    def choose_index(i):
        clicks(w,"(()=>{const r=Math.random;Math.random=()=>("+str(i)+"+.2)/WORLD_CATALOG.length;document.querySelector('#worldRandom').click();Math.random=r})()")
    choose_index(0);assert js(w,"worldTravel.state().id")=="wall"
    assert js(w,"worldTravel.state().unique")==1 and js(w,"worldTravel.state().soundCount")==effects
    QTest.qWait(1300);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-揭晓长城.png"))
    clicks(w,"document.querySelector('[data-world-phase=night]').click()");assert js(w,"worldTravel.state().phase")=="night"
    clicks(w,"document.querySelector('#worldCollectBtn').click()")
    card=js(w,"postcards.state().latest");assert card["travel"] and card["temp"] is None and "非实况" in card["source"],card
    def draw(i):
        if js(w,"worldTravel.state().revealed"):clicks(w,"document.querySelector('#worldRandom').click()")
        assert js(w,"worldTravel.state().stage")==0
        clicks(w,"document.querySelector('#worldRandom').click()")
        clicks(w,"document.querySelector('#worldRandom').click()")
        choose_index(i)
    draw(0);assert js(w,"worldTravel.state().draw.count")==2 and js(w,"worldTravel.state().unique")==1
    # Repeated destinations keep one ornament; 13 discoveries create tree 2.
    for i in range(1,13):draw(i)
    assert js(w,"worldTravel.state().unique")==13
    clicks(w,"document.querySelector('#treeOpen').click()")
    assert js(w,"worldTravel.state().treePage")==1 and js(w,"document.querySelectorAll('.ornament').length")==1
    clicks(w,"document.querySelector('#treePrev').click()")
    assert js(w,"document.querySelectorAll('.ornament').length")==12
    assert js(w,"document.querySelector('#treePicture').getBoundingClientRect().height")>300
    QTest.qWait(350);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-圣诞树收藏.png"))
    clicks(w,"document.querySelector('.ornament').click()")
    assert js(w,"worldTravel.state().id")=="wall" and js(w,"worldTravel.state().unique")==13
    assert js(w,"worldTravel.state().discovered[0].count")==2
    actual_catalog(w)
    # Deliberately simulate screen-reader/OS reduced motion preference in isolated test.
    clicks(w,"window.__match=window.matchMedia;window.matchMedia=()=>({matches:true})")
    assert js(w,"worldTravel.state().reduced")
    draw(40);assert js(w,"worldTravel.state().id")=="fuji"
    QTest.qWait(250);w.view.grab().save(str(ROOT/"build"/"像素天气-v2.7-富士山.png"))
    clicks(w,"window.matchMedia=window.__match")
    w.resize(340,760);QTest.qWait(150);assert js(w,"document.documentElement.scrollWidth<=window.innerWidth")
    clicks(w,"document.querySelector('#treeOpen').click()");assert js(w,"document.documentElement.scrollWidth<=window.innerWidth")
    clicks(w,"document.querySelector('#treeClose').click()")
    clicks(w,"document.querySelector('#tabWeather').click()");assert '合肥' in js(w,"document.querySelector('#cityBtn').textContent")
    pos=js(w,"(()=>{let r=document.querySelector('#musicToggle').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    QTest.mouseClick(w.view.focusProxy(),Qt.LeftButton,pos=QPoint(*map(int,pos)))
    until(w,"weatherAudio.state().playing && weatherAudio.state().position>0.4",10)
    first=js(w,"weatherAudio.state()")
    clicks(w,"document.querySelector('#tabWorld').click()")
    until(w,"weatherAudio.state().mode==='christmas' && weatherAudio.state().playing && !weatherAudio.state().modeTransition")
    holiday=js(w,"weatherAudio.state()")
    assert holiday['trackCount']==2 and holiday['track']!=first['track'] and not holiday['pools']['weather']['playing']
    draw(42);QTest.qWait(1200)
    assert js(w,"weatherAudio.state().track")==holiday["track"] and js(w,"weatherAudio.state().position")>holiday["position"]+1
    clicks(w,"document.querySelector('#tabWeather').click()");clicks(w,"document.querySelector('[data-theme=forest]').click()")
    until(w,"weatherAudio.state().mode==='weather' && weatherAudio.state().playing && !weatherAudio.state().modeTransition")
    assert not js(w,"weatherAudio.state().pools.christmas.playing")
    assert js(w,"weatherAudio.state().track")==first["track"] and js(w,"weatherAudio.state().position")>first["position"]
    clicks(w,"document.querySelector('#musicToggle').click()")
    # Verify durable native storage on page reload, including repeat and tree page.
    saved=json.loads((home/"christmas-tree.json").read_text(encoding="utf-8"));assert len(saved)==15 and saved[0]["count"]==2
    loaded=[];w.view.loadFinished.connect(lambda ok:loaded.append(ok));w.view.reload()
    for _ in range(120):
        if loaded:break
        QTest.qWait(100)
    assert loaded and loaded[-1]
    until(w,"typeof worldTravel!=='undefined' && worldTravel.state().nativeReady && worldTravel.state().unique===15 && document.querySelectorAll('#presets button').length>=80")
    clicks(w,"document.querySelector('#tabWorld').click()");clicks(w,"document.querySelector('#treeOpen').click()")
    assert js(w,"worldTravel.state().treePage")==1 and js(w,"document.querySelectorAll('.ornament').length")==3
    clicks(w,"document.querySelector('#treeClose').click()")
    assert not errors,errors
    w.close();print("PASS geography & 80+ presets, three gift stages, repeats, 12-capacity tree pages, durable reload, real 112 day/night arts, reduced motion, SFX mute and no interrupted music.",flush=True)
if __name__=="__main__":
    with tempfile.TemporaryDirectory() as t:test(Path(t))
