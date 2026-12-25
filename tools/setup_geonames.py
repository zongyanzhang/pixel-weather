"""Prepare a compact offline nearby-place index. Source: GeoNames CC-BY-4.0."""
import io,zipfile,requests,concurrent.futures,re,json
from pathlib import Path
from babel import Locale
ROOT=Path(__file__).resolve().parents[1]; B=ROOT/"build"/"geo-source"; B.mkdir(exist_ok=True)
BASE="https://download.geonames.org/export/dump/"
files=["cities500.zip","admin1CodesASCII.txt","admin2Codes.txt","countryInfo.txt"]
def retrieve(name):
    p=B/name
    if p.exists() and p.stat().st_size>1000:return p
    for attempt in range(3):
        try:
            with requests.get(BASE+name,timeout=30,stream=True) as r:
                r.raise_for_status()
                with p.open("wb") as f:
                    for part in r.iter_content(1<<20):f.write(part)
            print("GeoNames",name,p.stat().st_size,flush=True);return p
        except Exception:
            if p.exists():p.unlink()
            if attempt==2:raise
def clean(s):return s.replace("\t"," ").replace("\n"," ").strip()[:100]
zh=Locale.parse("zh")
def country(code):return str(zh.territories.get(code,code))
zhprovs={"Anhui":"安徽省","Beijing":"北京市","Shanghai":"上海市","Zhejiang":"浙江省","Fujian":"福建省","Guangdong":"广东省","Jiangsu":"江苏省","Shandong":"山东省","Sichuan":"四川省","Hubei":"湖北省","Hunan":"湖南省","Jiangxi":"江西省","Henan":"河南省","Hebei":"河北省","Shanxi":"山西省","Shaanxi":"陕西省","Liaoning":"辽宁省","Jilin":"吉林省","Heilongjiang":"黑龙江省","Tianjin":"天津市","Chongqing":"重庆市","Yunnan":"云南省","Guizhou":"贵州省","Guangxi":"广西壮族自治区","Hainan":"海南省","Gansu":"甘肃省","Qinghai":"青海省","Ningxia":"宁夏回族自治区","Xinjiang":"新疆维吾尔自治区","Tibet":"西藏自治区","Inner Mongolia":"内蒙古自治区"}
han=re.compile(r"^[\u3400-\u9fff]{2,24}$")
def localized(n,alts,code):
    if code in ("CN","TW","HK","MO"):
        if han.fullmatch(n):return n
        options=[s for s in alts.split(",") if han.fullmatch(s)]
        if options:
            return sorted(options,key=lambda s:(not s.endswith(("市","区","县","镇","自治州")),len(s)))[0]
    return n
def main():
    with concurrent.futures.ThreadPoolExecutor(4) as p: list(p.map(retrieve,files))
    a1={};a2={}
    for name,table in [("admin1CodesASCII.txt",a1),("admin2Codes.txt",a2)]:
        for line in (B/name).read_text(encoding="utf-8").splitlines():
            v=line.split("\t"); 
            if len(v)>=3:
                key=v[0];n=v[1];table[key]=zhprovs.get(re.sub(r" (Municipality|Province|Sheng)$","",v[2]),n) if key.startswith("CN.") else n
    # Resolve Chinese prefecture labels from the same gazetteer's admin seats.
    with zipfile.ZipFile(B/"cities500.zip") as z, io.TextIOWrapper(z.open("cities500.txt"),encoding="utf-8") as r:
        for row in r:
            t=row.rstrip("\n").split("\t")
            if len(t)>=19 and t[8]=="CN" and t[7] in ("PPLA","PPLA2"):
                n=localized(t[1],t[3],t[8]);key="CN."+t[10]+"."+t[11]
                if t[11] and han.fullmatch(n):a2[key]=n
    root=ROOT/"geo"; root.mkdir(exist_ok=True)
    out=root/"places.tsv"
    total=0
    with zipfile.ZipFile(B/"cities500.zip") as z, io.TextIOWrapper(z.open("cities500.txt"),encoding="utf-8") as source, out.open("w",encoding="utf-8",newline="\n") as target:
        for row in source:
            t=row.rstrip("\n").split("\t")
            if len(t)<19 or t[6]!="P" or t[7] in ("PPLH","PPLQ","PPLW"):continue
            # Retain all named seats, sections, Chinese localities and substantial places elsewhere.
            pop=int(t[14] or 0)
            if pop<1500 and not t[7].startswith("PPLA") and t[7] not in ("PPLC","PPLX") and t[8] not in ("CN","TW","HK","MO"):continue
            n=localized(t[1],t[3],t[8])
            prov=a1.get(t[8]+"."+t[10],"")
            district=a2.get(t[8]+"."+t[10]+"."+t[11],"")
            # County name is useful even when GeoNames only has romanization.
            region=" · ".join(dict.fromkeys(x for x in (district,prov,country(t[8])) if x and x!=n))
            try:lat=float(t[4]);lon=float(t[5])
            except ValueError:continue
            fields=[f"{lat:.4f}",f"{lon:.4f}",clean(n),clean(region),str(pop),t[7]]
            target.write("\t".join(fields)+"\n");total+=1
    print("OFFLINE INDEX",total,out.stat().st_size,flush=True)
    (root/"SOURCE.txt").write_text("Data: GeoNames cities500, admin1CodesASCII, admin2Codes, countryInfo. https://download.geonames.org/export/dump/readme.txt . CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . Filtered, localized, converted to compact lookup index. Nearest populated place; not an administrative boundary lookup. Records: "+str(total)+"\n",encoding="utf-8")
if __name__=="__main__":main()
