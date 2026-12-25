/* Portable web/native-shaped bridge. No service, account or tracking. */
(function(){
'use strict';
let receiver=null,locationToken='',memory={};
const KEY='pixel-portable-settings-v1',C='pixel-portable-forecast-';
const presets=[
 ['合肥',31.82,117.23,'中国'],['宁德',26.67,119.55,'中国'],['武汉',30.59,114.30,'中国'],
 ['上海',31.23,121.47,'中国'],['北京',39.90,116.41,'中国'],['深圳',22.54,114.06,'中国'],
 ['杭州',30.27,120.15,'中国'],['成都',30.57,104.07,'中国'],['南京',32.06,118.80,'中国'],
 ['广州',23.13,113.26,'中国'],['西安',34.34,108.94,'中国'],['哈尔滨',45.80,126.53,'中国'],
 ['東京 Tokyo',35.68,139.69,'日本'],['新加坡 Singapore',1.35,103.82,'新加坡'],
 ['London',51.51,-.13,'英国'],['Paris',48.85,2.35,'法国'],['New York',40.71,-74.01,'美国'],['Sydney',-33.87,151.21,'澳大利亚'],['敦煌',40.14,94.66,'中国'],['桂林',25.27,110.29,'中国'],['青岛',36.07,120.38,'中国'],['Dubai',25.20,55.27,'阿联酋']
].map(x=>({name:x[0],lat:x[1],lon:x[2],region:x[3]}));
const themes=new Set(['lake','coast','city','sky','forest','desert','rural','river','landmark']),fields=['temperature_2m','weather_code','wind_speed_10m'],days=['weather_code','temperature_2m_max','temperature_2m_min','sunrise','sunset'];
const valid=x=>typeof x==='number'&&Number.isFinite(x);
function city(raw){
 if(!raw||typeof raw.name!=='string'||!valid(+raw.lat)||!valid(+raw.lon)||Math.abs(raw.lat)>90||Math.abs(raw.lon)>180)throw Error('Invalid position');
 const loc=raw.source==='location',f=loc?100:1000,o={name:raw.name.trim().slice(0,60)||'自选位置',lat:Math.round(raw.lat*f)/f,lon:Math.round(raw.lon*f)/f,region:String(raw.region||'').slice(0,100)};
 if(loc){o.source='location';o.nearby=!!raw.nearby}return o
}
function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')||memory[k]}catch(_){return memory[k]}}
function put(k,v){memory[k]=v;try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}}
function send(kind,id,value,error){if(receiver)receiver(JSON.stringify(error?{kind,id,error}:{kind,id,value}))}
async function request(host,path,params){
 const url=new URL('https://'+host+path);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,String(v)));
 for(let i=0;i<2;i++){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
 try{const r=await fetch(url.href,{mode:'cors',credentials:'omit',signal:controller.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP');return await r.json()}catch(e){if(i)throw e}finally{clearTimeout(timer)}}
}
function validate(o){
 const d=o.daily,h=o.hourly,c=o.current;if(!d||!h||!c||!Array.isArray(d.time)||d.time.length!==7||!Array.isArray(h.time)||!d.time.some(x=>String(c.time).startsWith(x)))throw Error('Incomplete forecast');
 for(const x of d.time){if(h.time.filter(t=>t.startsWith(x+'T')).length<23)throw Error('Incomplete day')}
 for(const f of fields){if(!valid(c[f])||h[f].length!==h.time.length||!h[f].every(valid))throw Error('Invalid hours')}
 for(const f of days){if(!Array.isArray(d[f])||d[f].length!==7||(!['sunrise','sunset'].includes(f)&&!d[f].every(valid)))throw Error('Invalid daily')}
 return o
}
async function forecast(where){
 const c=city(where),key=C+c.lat+'/'+c.lon;
 try{const data=validate(await request('api.open-meteo.com','/v1/forecast',{latitude:c.lat,longitude:c.lon,timezone:'auto',current:fields.join(','),hourly:fields.join(','),daily:days.join(','),forecast_days:7})),r={mode:'live',saved:Math.floor(Date.now()/1000),data};put(key,r);return r}
 catch(_){try{const old=get(key);validate(old.data);return {mode:'cache',saved:old.saved,data:old.data,reason:'天气服务暂不可用，显示上次缓存'}}catch(_){return {mode:'demo',reason:'网络或浏览器限制，当前为模拟演示'}}}
}
async function search(q){
 const r=await request('geocoding-api.open-meteo.com','/v1/search',{name:String(q).slice(0,80),count:12,language:'zh',format:'json'});
 return (r.results||[]).map(h=>city({name:h.name,lat:h.latitude,lon:h.longitude,region:Array.from(new Set([h.admin3,h.admin2,h.admin1,h.country].filter(Boolean))).join(' · ')}))
}
let geoData=null;
async function near(y,x){
 const fallback={name:'约略位置',lat:y,lon:x,region:'附近城市未确认 · 可手动选择',source:'location',nearby:false};
 try{
  if(!geoData){const r=await fetch('geo/places.tsv');if(!r.ok)throw Error('Index unavailable');geoData=await r.text()}
  let best=Infinity,win=null,cos=Math.max(.01,Math.cos(y*Math.PI/180));
  for(const row of geoData.split('\n')){const f=row.split('\t');if(f.length<6)continue;const dy=(+f[0]-y)*111.2;if(Math.abs(dy)>36)continue;const dl=Math.abs(+f[1]-x),dx=Math.min(dl,360-dl)*111.2*cos,d=Math.hypot(dy,dx);if(d>32)continue;const score=d-Math.min(3.2,Math.log10(+f[4]+1)*.42);if(score<best){best=score;win=f}}
  if(win)return city({name:win[2],lat:y,lon:x,region:win[3],source:'location',nearby:true})
 }catch(_){}
 return fallback
}
function locate(id){
 locationToken=id;
 if(!window.isSecureContext||!navigator.geolocation){send('location',id,null,'浏览器定位需要 HTTPS 或本机启动入口，可手动选择城市。');locationToken='';return}
 navigator.geolocation.getCurrentPosition(async p=>{
  if(locationToken!==id)return;
  const y=Math.round(p.coords.latitude*100)/100,x=Math.round(p.coords.longitude*100)/100;
  const c=await near(y,x);if(locationToken===id){locationToken='';send('location',id,c)}
 },()=>{if(locationToken===id){locationToken='';send('location',id,null,'未授权定位或定位失败，可手动选城市。')}},{enableHighAccuracy:false,maximumAge:0,timeout:15000})
}
window.PortableStation={
 received:{connect:fn=>{receiver=fn}},
 init:cb=>{let s=get(KEY);try{s={city:city(s.city),theme:themes.has(s.theme)?s.theme:'lake'}}catch(_){s={city:presets[0],theme:'lake'}}cb(JSON.stringify({settings:s,presets}))},
 save:(raw,cb)=>{try{const s=JSON.parse(raw);cb(put(KEY,{city:city(s.city),theme:themes.has(s.theme)?s.theme:'lake'}))}catch(_){cb(false)}},
 query:async(kind,id,p)=>{
  if(kind==='location'){locate(id);return}
  if(kind==='cancel_location'){if(locationToken===id)locationToken='';return}
  try{const v=kind==='weather'?await forecast(JSON.parse(p)):kind==='places'?await search(JSON.parse(p)):null;send(kind,id,v)}
  catch(_){send(kind,id,null,'暂时无法访问网络服务，可手动选地点、离线浏览。')}
 }
}
})();