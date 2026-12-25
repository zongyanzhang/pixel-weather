"""Weather and place lookup. Requests contain only a chosen city's coordinates."""
import hashlib
import json
import math
import os
import time
import tempfile
from datetime import datetime
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

HOME = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "PixelWeatherField"
GEO_INDEX = Path(__file__).resolve().parent / "geo" / "places.tsv"
CITIES = [
    ("合肥",31.82,117.23),("宁德",26.67,119.55),("武汉",30.59,114.30),
    ("上海",31.23,121.47),("北京",39.90,116.41),("深圳",22.54,114.06),
    ("杭州",30.27,120.15),("成都",30.57,104.07),("南京",32.06,118.80),
    ("广州",23.13,113.26),("西安",34.34,108.94),("哈尔滨",45.80,126.53),
    ("東京 Tokyo",35.68,139.69),("新加坡 Singapore",1.35,103.82),("London",51.51,-0.13),
    ("Paris",48.85,2.35),("New York",40.71,-74.01),("Sydney",-33.87,151.21),
    ("敦煌",40.14,94.66),("桂林",25.27,110.29),("青岛",36.07,120.38),("Dubai",25.20,55.27)]
PRESETS = [dict(name=n, lat=y, lon=x, region="中国" if i<12 else ["日本","新加坡","英国","法国","美国","澳大利亚","中国","中国","中国","阿联酋"][i-12]) for i,(n,y,x) in enumerate(CITIES)]
THEMES = ["lake","coast","city","sky","forest","desert","rural","river","landmark"]
FIELDS = "temperature_2m,weather_code,wind_speed_10m"
DAYFIELDS = "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset"

def city(raw):
    coords = float(raw["lat"]), float(raw["lon"])
    if not (-90 <= coords[0] <= 90 and -180 <= coords[1] <= 180):
        raise ValueError("城市坐标无效")
    name = str(raw["name"]).strip()[:60]
    if not name: raise ValueError("城市名称缺失")
    loc=raw.get("source")=="location"
    result=dict(name=name, lat=round(coords[0],2 if loc else 3), lon=round(coords[1],2 if loc else 3), region=str(raw.get("region",""))[:100])
    if loc:result.update(source="location",nearby=bool(raw.get("nearby")))
    return result

def nearby_location(lat,lon,index=GEO_INDEX):
    """Nearest populated place in local GeoNames data, not boundary geocoding.
    Only approximate coordinates are used; no network, no precise location retention."""
    y,x=round(float(lat),2),round(float(lon),2)
    fallback=dict(name="约略位置",lat=y,lon=x,region="附近城市未确认 · 可手动选择",source="location",nearby=False)
    if not (-90<=y<=90 and -180<=x<=180):raise ValueError("无效位置")
    best=None;best_score=None;coslat=max(.01,math.cos(math.radians(y)))
    try:
        with index.open("r",encoding="utf-8") as f:
            for row in f:
                a,b,n,region,pop,feature=row.rstrip("\n").split("\t")
                dy=(float(a)-y)*111.2
                if abs(dy)>36:continue
                dl=abs(float(b)-x);dx=min(dl,360-dl)*111.2*coslat
                distance=math.hypot(dy,dx)
                if distance>32:continue
                # Modest preference for well-known/administrative seats, not a
                # claim that the point is inside a named boundary.
                score=distance-min(3.2,math.log10(int(pop)+1)*.42)
                if best_score is None or score<best_score:
                    best_score=score;best=(n,region)
        if best:
            return city(dict(name=best[0],lat=y,lon=x,region=best[1],source="location",nearby=True))
    except (OSError,ValueError):pass
    return city(fallback)

def read_json(path):
    with path.open("r",encoding="utf-8") as file: return json.load(file)

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(mode="w",encoding="utf-8",dir=path.parent,delete=False) as f:
            name = f.name
            json.dump(value,f,ensure_ascii=False,allow_nan=False)
        os.replace(name,path)
    finally:
        if name and os.path.exists(name): os.unlink(name)

def request_json(host,params):
    req = Request("https://"+host+"?"+urlencode(params),headers={"User-Agent":"PixelWeatherField/1.0 (desktop weather)","Accept":"application/json"})
    for attempt in range(2):
        try:
            with urlopen(req,timeout=6) as response:
                data = response.read(500001)
            break
        except (OSError, TimeoutError) as exc:
            if attempt or getattr(exc, "code", None) is not None: raise
            time.sleep(.35)
    if len(data)>500000: raise ValueError("响应过大")
    return json.loads(data)

def valid_num(x): return isinstance(x,(int,float)) and math.isfinite(x)
def validate(data):
    daily,hourly,cur = data["daily"],data["hourly"],data["current"]
    dates = daily["time"]
    if not isinstance(dates,list) or len(dates)!=7 or len(set(dates))!=7: raise ValueError("日期不完整")
    for date in dates: datetime.strptime(date,"%Y-%m-%d")
    for field in DAYFIELDS.split(","):
        if len(daily[field])!=7: raise ValueError("日预报不完整")
        if field in ("sunrise","sunset"):
            for x in daily[field]:
                if x is not None: datetime.fromisoformat(x)
        elif not all(valid_num(x) for x in daily[field]): raise ValueError("日预报缺少数值")
    hours=hourly["time"]
    if not isinstance(hours,list) or any(sum(1 for x in hours if x[:10]==date)<23 for date in dates): raise ValueError("小时序列不完整")
    for x in hours: datetime.fromisoformat(x)
    for field in FIELDS.split(","):
        if len(hourly[field])!=len(hours) or not all(valid_num(x) for x in hourly[field]): raise ValueError("小时预报缺少数值")
    if not all(valid_num(cur[f]) for f in FIELDS.split(",")): raise ValueError("当前天气不完整")
    datetime.fromisoformat(cur["time"])
    if cur["time"][:10] not in dates: raise ValueError("实况日期与预报不符")
    return data

def forecast(where,home=HOME,fetch=request_json):
    c=city(where)
    key=hashlib.sha256(("%s/%s"%(c["lat"],c["lon"])).encode()).hexdigest()[:16]
    path=home/("weather-"+key+".json")
    try:
        data=validate(fetch("api.open-meteo.com/v1/forecast",dict(latitude=c["lat"],longitude=c["lon"],timezone="auto",current=FIELDS,hourly=FIELDS,daily=DAYFIELDS,forecast_days=7)))
        result=dict(mode="live",saved=int(time.time()),data=data)
    except Exception:
        try:
            cache=read_json(path); validate(cache["data"]); saved=int(cache["saved"])
            return dict(mode="cache",saved=saved,data=cache["data"],reason="未取得新预报，显示上次下载的数据")
        except Exception: return dict(mode="demo",reason="未取得该城市的预报，当前为演示数据")
    try: write_json(path,result)
    except OSError: pass
    return result

def search(name,fetch=request_json):
    name=str(name).strip()[:80]
    if len(name)<2: return []
    hits=fetch("geocoding-api.open-meteo.com/v1/search",dict(name=name,count=8,language="zh",format="json")).get("results",[])
    return [city(dict(name=h["name"],lat=h["latitude"],lon=h["longitude"],region=" · ".join(filter(None,[h.get("admin3"),h.get("admin2"),h.get("admin1"),h.get("country")])))) for h in hits]

def settings(home=HOME):
    try:
        s=read_json(home/"settings.json")
        return dict(city=city(s["city"]),theme=s["theme"] if s.get("theme") in THEMES else "lake")
    except Exception: return dict(city=PRESETS[0], theme="lake")
