"""Developer-only overview generated from shipped canvas, never shown in app."""
from pathlib import Path
import sys,tempfile,base64,io
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT))
from verify import make,js,errors
with tempfile.TemporaryDirectory() as t:
    w=make(Path(t),True)
    entries=js(w,"(()=>{const a=[];let c=document.createElement('canvas');c.width=240;c.height=220;let g=c.getContext('2d');for(let item of WORLD_CATALOG){paintWorldScene(g,item,{hour:12,day:1,dusk:0,sunX:123,rise:6,set:18,cloud:true,rain:0,snow:0,heavy:false,wind:4,fog:false,t:18});a.push({title:item.title,place:item.place,png:c.toDataURL()})}return a})()")
    w.close();assert not errors,errors
def font(n):
    for f in ("C:/Windows/Fonts/msyh.ttc","C:/Windows/Fonts/simhei.ttf"):
        if Path(f).exists():return ImageFont.truetype(f,n)
    return ImageFont.load_default()
sheet=Image.new("RGB",(1080,1188),"#1b3737");d=ImageDraw.Draw(sheet)
d.text((20,16),"世界风景盲盒 · 16 个原创地标（仅供开发者审核）",font=font(23),fill="#e4d8ab")
d.text((20,50),"以下为程序实际 Canvas 像素画，不是联网实景、概念图或玩家界面",font=font(15),fill="#b6caba")
for i,row in enumerate(entries):
    x=18+(i%4)*264;y=82+(i//4)*274
    im=Image.open(io.BytesIO(base64.b64decode(row["png"].split(",")[1]))).convert("RGB")
    sheet.paste(im,(x+12,y));d.text((x+12,y+224),row["title"],font=font(19),fill="#f0dc9c")
    d.text((x+12,y+247),row["place"],font=font(14),fill="#b5cfc1")
p=ROOT/"build"/"像素天气-v2.5-16景开发者合集.png";sheet.save(p);print(p)
