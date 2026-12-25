(function(){
'use strict';
const $=s=>document.getElementById(s);
const themes=[['lake','湖畔','湖畔 · 地域绘景'],['coast','海岸','海岸 · 地域绘景'],['city','城市','通用城市 · 艺术绘景'],['sky','天光','天光 · 艺术绘景'],['rural','乡村','乡村 · 通用艺术绘景'],['forest','森林','森林 · 通用艺术绘景'],['river','河边','河边 · 通用艺术绘景'],['landmark','地标','代表风景 · 地标绘景'],['desert','沙漠','沙漠 · 地域绘景']];
const state={city:{name:'合肥',lat:31.82,lon:117.23},theme:'lake',p:null,day:0,h:12,now:true,play:null,net:'',places:'',mode:'loading',pending:false,hourTimer:null,sceneAuto:false,sceneTimer:null,suspended:false,view:'weather'};
const SCENE_MS=5000,HOUR_MS=3000,FADE_MS=360;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pad=x=>String(x).padStart(2,'0'), clamp=(a,min,max)=>Math.max(min,Math.min(max,a));
const clock=s=>s?s.slice(11,16):'—', decimal=s=>s?Number(s.slice(11,13))+Number(s.slice(14,16))/60:null;
const weekday=s=>['周日','周一','周二','周三','周四','周五','周六'][new Date(s+'T12:00:00Z').getUTCDay()];
const nameWeather=c=>c===0?'晴':c===1?'大部晴朗':c===2?'局部多云':c===3?'阴天':c===45||c===48?'有雾':c>=51&&c<=57?'毛毛雨':c===61?'小雨':c===63?'中雨':c===65?'大雨':c===66||c===67?'冻雨':c===71?'小雪':c===73?'中雪':c===75?'大雪':c===77?'雪粒':c>=80&&c<=82?'阵雨':c===85||c===86?'阵雪':c>=95?'雷雨':'天气待识别';
const snow=c=>[71,73,75,77,85,86].includes(c),rain=c=>c>=51&&!snow(c);
function demo(){
 const start=new Date();const y=start.getFullYear(),m=start.getMonth(),day=start.getDate();const d={time:[],weather_code:[],temperature_2m_max:[],temperature_2m_min:[],sunrise:[],sunset:[]},h={time:[],weather_code:[],temperature_2m:[],wind_speed_10m:[]};
 for(let j=0;j<7;j++){let date=new Date(Date.UTC(y,m,day+j)).toISOString().slice(0,10),c=[2,3,61,71,0,2,45][j];d.time.push(date);d.weather_code.push(c);d.sunrise.push(date+'T06:45');d.sunset.push(date+'T17:35');
 let vals=[];for(let i=0;i<24;i++){let v=Math.round((j===3?-1:10)+5*Math.sin((i-8)*Math.PI/12)+j*.26);vals.push(v);h.time.push(date+'T'+pad(i)+':00');h.weather_code.push(c);h.temperature_2m.push(v);h.wind_speed_10m.push(9+j)}
 d.temperature_2m_max.push(Math.max(...vals));d.temperature_2m_min.push(Math.min(...vals))}
 let k=start.getHours();return {daily:d,hourly:h,current:{time:d.time[0]+'T'+pad(k)+':'+pad(start.getMinutes()),weather_code:h.weather_code[k],temperature_2m:h.temperature_2m[k],wind_speed_10m:h.wind_speed_10m[k]}};
}
function clearHour(){if(state.hourTimer!==null)clearTimeout(state.hourTimer);state.hourTimer=null}
function clearScene(){if(state.sceneTimer!==null)clearTimeout(state.sceneTimer);state.sceneTimer=null}
function allowedThemes(){return (window.localSceneKeys?localSceneKeys(state.city):['city','sky']).filter(x=>themes.some(t=>t[0]===x))}
function awake(){return state.view==='weather'&&!state.suspended&&!document.hidden}
function hourCue(){
 clearHour();if(!state.play||!awake()||!state.p)return;
 state.hourTimer=setTimeout(()=>{state.hourTimer=null;if(state.play&&awake()){step((state.h+1)%indices().length);hourCue()}},HOUR_MS);
}
function sceneCue(){
 clearScene();if(!state.sceneAuto||!awake())return;
 state.sceneTimer=setTimeout(()=>{state.sceneTimer=null;if(state.sceneAuto&&awake()){const local=allowedThemes(),index=local.indexOf(state.theme);selectTheme(local[(index+1)%local.length],false);sceneCue()}},SCENE_MS);
}
function stop(){clearHour();state.play=false;$('play').textContent='▷ 播放';$('play').setAttribute('aria-pressed','false')}
function scenePlayback(on){
 state.sceneAuto=on;$('sceneAuto').setAttribute('aria-pressed',String(on));$('sceneAuto').classList.toggle('on',on);
 $('sceneAuto').textContent=on?'Ⅱ 暂停换景':'▷ 自动换景';$('sceneRate').textContent=on?'5 秒/景 · 循环':'5 秒/景';
 if(on)sceneCue();else clearScene();
}
function freeze(){clearHour();clearScene()}
window.weatherPlayback={pause:()=>{state.suspended=true;freeze()},resume:()=>{state.suspended=false;if(awake()){hourCue();sceneCue()}},
 state:()=>({hour:state.play===true,scene:state.sceneAuto,theme:state.theme,hourMs:HOUR_MS,sceneMs:SCENE_MS,suspended:state.suspended,fade:FADE_MS,view:state.view,available:allowedThemes()})};
document.addEventListener('visibilitychange',()=>{if(!awake())freeze();else{hourCue();sceneCue()}});
window.addEventListener('pagehide',freeze);window.addEventListener('pageshow',()=>{if(awake()){hourCue();sceneCue()}});
function selectNow(){stop();const p=state.p;state.now=true;state.day=Math.max(0,p.daily.time.indexOf(p.current.time.slice(0,10)));const idx=p.hourly.time.findIndex(t=>t.slice(0,13)===p.current.time.slice(0,13));state.h=Math.max(0,indices().indexOf(idx));render()}
function indices(){let d=state.p.daily.time[state.day];let out=[];state.p.hourly.time.forEach((t,i)=>{if(t.startsWith(d))out.push(i)});return out}
function getRead(){let p=state.p,a=indices(),i=a[clamp(state.h,0,a.length-1)],h=p.hourly;return state.now?p.current:{time:h.time[i],temperature_2m:h.temperature_2m[i],weather_code:h.weather_code[i],wind_speed_10m:h.wind_speed_10m[i]}}
const chars={'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111'],'-':['000','000','111','000','000'],'°':['11','11','00','00','00']};
function digits(n){const el=$('digits'),g=el.getContext('2d'),s=Math.round(n)+'°',p=4;el.width=s.length*4*p-4;el.height=21;el.style.width=(el.width*2.55)+'px';el.style.height='auto';g.fillStyle='#fff0cd';for(let i=0;i<s.length;i++)(chars[s[i]]||chars['-']).forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')g.fillRect(i*4*p+x*p,y*p,p,p)}));g.clearRect((s.length-1)*4*p+2,2,4,4);el.setAttribute('aria-label',Math.round(n)+' 摄氏度')}
function btn(container,text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;container.appendChild(b);return b}
function cityName(){
 const b=$('cityBtn'),c=state.city,loc=c.source==='location',reg=$('regionLine');b.textContent='';
 if(loc){const pin=document.createElement('span');pin.className='locationPin';pin.textContent='⌖';pin.setAttribute('aria-label','约略定位');b.appendChild(pin)}
 b.appendChild(document.createTextNode(c.name+' '));let sm=document.createElement('small');sm.textContent='⌄';b.appendChild(sm);
 reg.hidden=!c.region&&!loc;reg.textContent=(loc?(c.nearby?'附近 · ':'约略 · '):'')+(c.region||'');reg.title=reg.textContent;b.title=loc?'来自约略定位：'+c.name+' '+(c.region||''):'选择城市：'+c.name+' '+(c.region||'');
}
function selectTheme(k,manual){
 if(!allowedThemes().includes(k))return;
 if(manual)scenePlayback(false);
 if(k===state.theme)return;
 // Start from the visible canvas, including an in-flight fade, so fast manual
 // selections never flash blank or jump backwards.
 if(env&&!motion.matches){fadeCanvas.width=canvas.width;fadeCanvas.height=canvas.height;fadeCtx.clearRect(0,0,canvas.width,canvas.height);fadeCtx.drawImage(canvas,0,0);fadeStart=performance.now()}
 state.theme=k;save();render();
}
function drawThemes(){
 const wrap=$('themes'),allowed=allowedThemes(),signature=allowed.join('|');
 if(wrap.dataset.allowed!==signature){wrap.textContent='';wrap.dataset.allowed=signature;allowed.forEach(k=>{const n=themes.find(t=>t[0]===k)[1];const b=btn(wrap,n,()=>selectTheme(k,true));b.dataset.theme=k})}
 Array.from(wrap.children).forEach(b=>{const on=b.dataset.theme===state.theme;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on)});
}
$('sceneAuto').onclick=()=>scenePlayback(!state.sceneAuto);
function switchView(view){
 if(view===state.view||!['weather','world'].includes(view))return;
 state.view=view;freeze();if(window.weatherAudio&&weatherAudio.setMode)weatherAudio.setMode(view==='world'?'christmas':'weather');$('weatherView').hidden=view!=='weather';$('worldView').hidden=view!=='world';
 $('tabWeather').setAttribute('aria-selected',String(view==='weather'));$('tabWorld').setAttribute('aria-selected',String(view==='world'));
 if(window.worldTravel)worldTravel.activate(view==='world');
 if(view==='weather'){render();if(awake()){hourCue();sceneCue()}}window.scrollTo(0,0);
}
$('tabWeather').onclick=()=>switchView('weather');$('tabWorld').onclick=()=>switchView('world');
function drawDays(){const d=state.p.daily,p=$('days');p.textContent='';d.time.forEach((x,i)=>{let b=btn(p,'',()=>{onDay(i)});b.className=i===state.day?'on':'';const a=document.createElement('span'),m=document.createElement('small');a.textContent=weekday(x);m.textContent=x.slice(5).replace('-','/');a.appendChild(m);b.appendChild(a);let c=document.createElement('span'),code=d.weather_code[i],icon=document.createElement('i');c.className='dayWeather';icon.className='dayGlyph';icon.setAttribute('aria-hidden','true');icon.textContent=code===0?'☀︎':code<=2?'◉':code===3?'☁︎':code===45||code===48?'≈':snow(code)?'❄︎':code>=95?'ϟ':'☂︎';c.appendChild(icon);c.appendChild(document.createTextNode(nameWeather(code)));b.appendChild(c);let t=document.createElement('span');t.className='low';t.textContent=Math.round(d.temperature_2m_min[i])+'° / '+Math.round(d.temperature_2m_max[i])+'°';b.appendChild(t)})}
function onDay(i){stop();state.day=clamp(i,0,6);state.h=clamp(state.h,0,indices().length-1);state.now=false;render()}
function localClock(p,now=new Date()){
 if(!p||!p.timezone)return null;
 try{const f=new Intl.DateTimeFormat('en-CA',{timeZone:p.timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),parts={};
  f.formatToParts(now).forEach(t=>{parts[t.type]=t.value});const hour=Number(parts.hour)%24,minute=Number(parts.minute);
  if(Number.isFinite(hour)&&Number.isFinite(minute))return {date:parts.year+'-'+parts.month+'-'+parts.day,time:pad(hour)+':'+pad(minute),at:hour+minute/60}
 }catch(_){}
 const offset=Number(p.utc_offset_seconds);if(Number.isFinite(offset)&&Math.abs(offset)<=86400){const t=new Date(now.getTime()+offset*1000),s=t.toISOString();return {date:s.slice(0,10),time:s.slice(11,16),at:t.getUTCHours()+t.getUTCMinutes()/60}}
 return null
}
function readingClock(p,r,date){
 const here=localClock(p),useLocal=!!(state.mode==='live'&&state.now&&here&&here.date===date);
 return {here,at:useLocal?here.at:decimal(r.time),shown:useLocal?here.time:clock(r.time),label:useLocal?'当地时间':state.now?(state.mode==='cache'?'缓存时刻':state.mode==='demo'||state.mode==='loading'?'模拟时刻':'数据时刻'):'预览时刻'}
}
function render(){
 const p=state.p;if(!p)return;const local=allowedThemes();if(!local.includes(state.theme)){state.theme=local[0];fadeStart=-1}
 const d=p.daily, date=d.time[state.day], hours=indices(),r=getRead(),timeView=readingClock(p,r,date),at=timeView.at;
 const rise=decimal(d.sunrise[state.day]),set=decimal(d.sunset[state.day]);
 const code=r.weather_code; const alt=Math.min(at-(rise===null?6:rise),(set===null?18:set)-at);
 const day=clamp(.49+alt*.35,0,1), dusk=clamp(1-Math.abs(alt+.06)/1.65,0,1)*.88;
 env={city:state.city,regional:true,hour:at,day:day,dusk:dusk,rise:rise===null?6:rise,set:set===null?18:set,rain:rain(code)?(code>=63?.8:.5):0,snow:snow(code)?.85:0,heavy:[65,75,82,86,95,96,99].includes(code),cloud:code>=2,fog:code===45||code===48,wind:r.wind_speed_10m,sunX:Math.round(22+clamp((at-(rise===null?6:rise))/Math.max(1,(set===null?18:set)-(rise===null?6:rise)),0,1)*196),t:0};
 cityName();$('dateStamp').textContent=date.replace(/-/g,'.')+'  '+weekday(date);$('clock').textContent=timeView.shown;
 const clockContext=$('clockContext');clockContext.textContent=timeView.label+(timeView.here&&!state.now?' · 当地 '+timeView.here.time:'');clockContext.title=timeView.here?'观测地点当地时间 '+timeView.here.date+' '+timeView.here.time+'；天气数据时刻 '+clock(r.time):'当前只显示此组数据的时刻';
 $('conditions').textContent=nameWeather(code)+' · '+Math.round(r.wind_speed_10m)+' km/h';
 $('measure').textContent=state.mode==='demo'?'模拟读数':state.mode==='loading'?'载入中':state.mode==='cache'?(state.now?'缓存时刻':'缓存预报'):(state.now?'当前天气':'逐时预报');
 $('phase').textContent=(day<.22?'夜色':dusk>.4?'晨昏':'日间')+' / '+String(themes.findIndex(a=>a[0]===state.theme)+1).padStart(2,'0');
 const extra=state.theme==='landmark'&&window.localExtraLandmark?localExtraLandmark(state.city):null;
 const lm=extra?{id:extra.id,label:state.city.name+' · '+extra.title}:state.theme==='city'&&window.landmarkFor?window.landmarkFor(state.city):null;
 $('sceneName').textContent=lm?lm.label:state.theme==='city'?'通用城市 · 原创绘景':themes.find(a=>a[0]===state.theme)[2];
 $('sceneName').title=lm?'地点启发的原创像素艺术画卷，并非实景照片':'通用或地域灵感艺术绘景；不代表城市实际地形或相机实况。天气数据独立连接真实服务。';digits(r.temperature_2m);
 $('sun').textContent='日出 '+clock(d.sunrise[state.day])+'　日落 '+clock(d.sunset[state.day]);
 $('hourReadout').textContent=clock(r.time)+' · '+Math.round(r.temperature_2m)+'°';
 $('dayBtn').textContent=date.slice(5).replace('-',' / ');$('prev').disabled=state.day===0;$('next').disabled=state.day===6;
 let wrap=$('bars');wrap.textContent='';let vals=hours.map(i=>p.hourly.temperature_2m[i]),lo=Math.min(...vals),hi=Math.max(...vals);
 hours.forEach((idx,j)=>{let v=vals[j],s=document.createElement('div'),hour=decimal(p.hourly.time[idx]);s.className='bar'+(rise!==null&&set!==null&&(hour<rise||hour>=set)?' night':'')+(j===state.h?' sel':'');
 s.style.height=Math.round(12+(hi===lo?.45:(v-lo)/(hi-lo))*31)+'px';if((rise!==null&&Math.floor(rise)===hour)||(set!==null&&Math.floor(set)===hour)){s.dataset.solar=rise!==null&&Math.floor(rise)===hour?'↑':'↓'}s.title=clock(p.hourly.time[idx])+' · '+Math.round(v)+'°';wrap.appendChild(s)});
 $('timeline').setAttribute('aria-valuemax',hours.length-1);$('timeline').setAttribute('aria-valuenow',state.h);$('timeline').setAttribute('aria-valuetext',clock(r.time)+' '+Math.round(r.temperature_2m)+'度');
 drawThemes();drawDays();
 if(window.postcards&&state.view==='weather'){
  const phase=day<.22?'夜色':dusk>.4?'晨昏':'日间',kind=state.mode==='live'?(state.now?'live':'forecast'):state.mode;
  const source=state.mode==='live'?(state.now?'在线 · 当前':'在线 · 预报'):state.mode==='cache'?'缓存 · 非实时':'演示 · 非真实天气';
  postcards.update({theme:state.theme,landmark:lm&&lm.id,scene:lm?lm.label.split(' · ').slice(1).join(' · '):themes.find(a=>a[0]===state.theme)[1],city:state.city.name,region:state.city.region||'',date,time:timeView.shown,timeLabel:timeView.label,dataTime:clock(r.time),weather:nameWeather(code),temp:Math.round(r.temperature_2m),phase,source,kind,collectable:state.mode!=='loading'},()=>{
    const photo=document.createElement('canvas');photo.width=240;photo.height=220;window.paintScene(photo.getContext('2d'),state.theme,Object.assign({},env,{t:performance.now()/1000}));return photo.toDataURL('image/png')
  });
 }
 if(state.view==='weather'){if(window.weatherAudio)weatherAudio.update(state.theme,env);paintFrame(performance.now())}
}
function step(h){const next=clamp(h,0,indices().length-1);if(!state.now&&next===state.h)return;state.h=next;state.now=false;render()}
let drag=false;
function pointer(ev){let r=$('timeline').getBoundingClientRect();step(clamp(Math.floor((ev.clientX-r.left)/r.width*indices().length),0,indices().length-1))}
$('timeline').onpointerdown=ev=>{stop();drag=true;$('timeline').setPointerCapture(ev.pointerId);pointer(ev)};
$('timeline').onpointermove=ev=>{if(drag)pointer(ev)};$('timeline').onpointerup=ev=>{if(drag)pointer(ev);drag=false};$('timeline').onpointercancel=()=>{drag=false};
$('timeline').onkeydown=ev=>{let val=({ArrowLeft:state.h-1,ArrowRight:state.h+1,Home:0,End:indices().length-1})[ev.key];if(val!==undefined){ev.preventDefault();stop();step(val)}};
$('prev').onclick=()=>onDay(state.day-1);$('next').onclick=()=>onDay(state.day+1);$('now').onclick=selectNow;$('dayBtn').onclick=()=>$('days').scrollIntoView({block:'center'});
$('play').onclick=()=>{if(state.play){stop();return}state.now=false;render();$('play').textContent='Ⅱ 暂停';$('play').setAttribute('aria-pressed','true');state.play=true;hourCue()};
let bridge=null,seq=0,env=null,last=0;
window.postcardExportNative=(png,name)=>{
 if(!bridge||window.PortableStation)return false;
 bridge.query('postcard_export','post-'+String(++seq),JSON.stringify({png,name}));return true
};
const canvas=$('art'),cg=canvas.getContext('2d');
const fadeCanvas=document.createElement('canvas'),fadeCtx=fadeCanvas.getContext('2d');let fadeStart=-1;
function paintFrame(t){if(env){env.t=motion.matches?0:t/1000;window.paintScene(cg,state.theme,env);
 if(fadeStart>=0){const q=clamp((t-fadeStart)/FADE_MS,0,1);if(q<1){cg.save();cg.globalAlpha=1-q*q*(3-2*q);cg.drawImage(fadeCanvas,0,0);cg.restore()}else fadeStart=-1;}if(window.postcards)postcards.paint(cg,t)}}
function frame(t){if(!motion.matches&&awake()&&t-last>(fadeStart>=0||(window.postcards&&postcards.animating())?33:100)){last=t;paintFrame(t)}requestAnimationFrame(frame)}
function save(){if(bridge)bridge.save(JSON.stringify({city:state.city,theme:state.theme}),ok=>{if(!ok)$('updated').textContent='偏好未能保存'})}
function badge(mode,title,extra){$('refresh').disabled=mode==='loading';let b=$('status');b.dataset.mode=mode;b.textContent=title;b.title=extra||title}
function apply(v){state.pending=false;state.mode=v.mode;state.p=v.data||demo();selectNow();
 if(v.mode==='demo'){badge('demo','演示数据 · 非真实天气',v.reason);$('updated').textContent='可点击 ↻ 重试'}
 else if(v.mode==='cache'){let dt=new Date(v.saved*1000);badge('cache','离线缓存 · 非实时');$('updated').textContent='缓存 '+(dt.getMonth()+1)+'/'+dt.getDate()+' '+pad(dt.getHours())+':'+pad(dt.getMinutes())}
 else{badge('live','在线预报 · Open-Meteo');$('updated').textContent='数据时刻 '+clock(v.data.current.time)}}
function loadWeather(reset=true){if(!bridge)return;let id=String(++seq);state.net=id;state.pending=true;stop();
 if(reset){state.mode='loading';state.p=demo();selectNow();$('measure').textContent='示意预览'}
 badge('loading','正在更新 · '+(reset?'暂显示示意':'保留上次读数'));$('updated').textContent='';bridge.query('weather',id,JSON.stringify(state.city))}
function choose(c){state.city=c;const allowed=allowedThemes();if(!allowed.includes(state.theme))state.theme=allowed[0];fadeStart=-1;save();closePicker();loadWeather()}
let locToken='',candidate=null;
function locReset(){const token=locToken;locToken='';if(token&&bridge)bridge.query('cancel_location',token,'{}');candidate=null;$('locate').disabled=false;$('locHint').textContent='';$('useLocation').hidden=true}
function closePicker(){state.places='';locReset();$('veil').hidden=true;$('cityBtn').focus({preventScroll:true})}
$('locate').onclick=()=>{if(!bridge){$('locHint').textContent='请从原生应用启动定位';return}locToken=String(++seq);candidate=null;$('locate').disabled=true;$('locHint').textContent='等待系统定位权限…';$('useLocation').hidden=true;bridge.query('location',locToken,'{}')};
$('useLocation').onclick=()=>{if(candidate)choose(candidate)};
$('coordForm').onsubmit=ev=>{ev.preventDefault();const lat=Number($('lat').value),lon=Number($('lon').value);if($('lat').value.trim()&&$('lon').value.trim()&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180)choose({name:'自选位置',lat:Math.round(lat*1000)/1000,lon:Math.round(lon*1000)/1000,region:lat.toFixed(3)+'°, '+lon.toFixed(3)+'°'})};
// Search stays on the device while typing. A submit explicitly requests online matches.
const allPresets=[],normalizePlace=value=>String(value).toLowerCase().normalize('NFD')
 .replace(/[\u0300-\u036f\s.'’·_-]/g,'').replace(/^(.{2,})[市县区]$/,'$1');
const placeIndex=(window.PLACE_INDEX||[]).map(([name,region,lat,lon,aliases])=>({
 city:{name,region,lat,lon},keys:[name,...aliases.split('|')].filter(Boolean).map(normalizePlace)
}));
function localPlaces(value){
 const q=normalizePlace(value);if(q.length<2)return [];
 const hits=[];
 for(const entry of placeIndex){
  const exact=entry.keys.includes(q);
  if(exact||entry.keys.some(k=>k.startsWith(q)))hits.push({c:entry.city,rank:exact?0:3})
 }
 for(const c of allPresets){
  const key=normalizePlace(c.name);if(key.includes(q))hits.push({c,rank:key===q?1:4})
 }
 return hits.sort((a,b)=>a.rank-b.rank).map(v=>v.c)
}
function showPlaces(local,online=[],status=''){
 const host=$('results'),items=[];
 for(const c of [...local,...online]){
  if(!c||!c.name||!Number.isFinite(c.lat)||!Number.isFinite(c.lon))continue;
  // Different spellings often point to the same city centre. Keep distant namesakes.
  if(items.some(a=>Math.hypot(a.lat-c.lat,(a.lon-c.lon)*Math.cos(c.lat*Math.PI/180))<.075&&
    (normalizePlace(a.name)===normalizePlace(c.name)||Math.abs(a.lat-c.lat)+Math.abs(a.lon-c.lon)<.015)))continue;
  items.push(c);if(items.length===10)break
 }
 host.textContent='';
 items.forEach(c=>{const b=btn(host,c.name,()=>choose(c)),r=document.createElement('small');
  const area=[...new Set((c.region||'').split(' · ').filter(x=>x&&normalizePlace(x)!==normalizePlace(c.name)))];
  r.textContent=[...area,c.lat.toFixed(2)+'°, '+c.lon.toFixed(2)+'°'].join(' · ');b.appendChild(r)});
 $('searchHint').textContent=status||(items.length?'找到 '+items.length+' 个地点，请核对省份或国家':'未找到匹配地点，可试试拼音或经纬度');
}
function inputPlaces(){
 state.places='';const q=$('q').value.trim();$('results').textContent='';
 if(q.length<2){$('searchHint').textContent='';return}
 const local=localPlaces(q);
 showPlaces(local,[],local.length?'本机匹配 · 选择地点或继续联网搜索':'本机暂无匹配，按「搜索」联网查找')
}
function expandCities(on){
 $('moreCities').setAttribute('aria-expanded',String(on));
 $('moreCities').textContent=on?'收起':'展开全部 '+allPresets.length+' 个';
 $('presets').classList.toggle('expanded',on)
}
$('moreCities').onclick=()=>expandCities($('moreCities').getAttribute('aria-expanded')!=='true');
$('cityBtn').onclick=()=>{
 locReset();$('veil').hidden=false;$('q').value='';$('results').textContent='';$('searchHint').textContent='';
 $('coordDetails').open=false;expandCities(false);$('panel').scrollTop=0;
 if(!matchMedia('(pointer: coarse)').matches)$('q').focus();else $('close').focus()
};
$('q').oninput=ev=>{if(!ev.isComposing)inputPlaces()};$('q').oncompositionend=inputPlaces;
$('close').onclick=closePicker;$('veil').onclick=e=>{if(e.target===$('veil'))closePicker()};
document.addEventListener('keydown',e=>{
 if($('veil').hidden)return;
 if(e.key==='Escape'){e.preventDefault();closePicker();return}
 if(e.key!=='Tab')return;
 const els=[...$('panel').querySelectorAll('button:not(:disabled),input,summary')].filter(x=>x.getClientRects().length);
 const first=els[0],last=els[els.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});
$('searchForm').onsubmit=ev=>{
 ev.preventDefault();state.places='';const q=$('q').value.trim();$('results').textContent='';
 if(q.length<2){$('searchHint').textContent='请输入至少两个字或字母';return}
 const local=localPlaces(q);$('panel').scrollTop=0;
 if(!bridge){showPlaces(local,[],local.length?'本机匹配 · 联网搜索暂不可用':'联网搜索暂不可用，可选常用城市');return}
 state.places=String(++seq);showPlaces(local,[],local.length?'已显示本机匹配，正在补充在线结果…':'正在联网搜索…');
 bridge.query('places',state.places,JSON.stringify(q))
};
$('refresh').onclick=()=>{if(!state.pending)loadWeather(false)};
function init(data){
 state.city=data.settings.city;state.theme=data.settings.theme;const list=$('presets');list.textContent='';const names=new Set();
 const provinces=['安徽省','福建省','湖北省','上海市','北京市','广东省','浙江省','四川省','江苏省','广东省','陕西省','黑龙江省'];
 [...data.presets,...(window.CHINA_CITY_PRESETS||[])].forEach((c,i)=>{
  if(names.has(c.name))return;names.add(c.name);
  if(i<provinces.length&&c.region==='中国'&&c.name===['合肥','宁德','武汉','上海','北京','深圳','杭州','成都','南京','广州','西安','哈尔滨'][i])c={...c,region:provinces[i]+' · 中国'};
  allPresets.push(c);btn(list,c.name,()=>choose(c)).title=c.region||c.name
 });
 expandCities(false);loadWeather()
}
state.mode='demo';apply({mode:'demo',reason:'请通过 Windows 启动入口连接观测站。'});requestAnimationFrame(frame);
function attach(b){
 bridge=b;bridge.received.connect(raw=>{let x=JSON.parse(raw);
 if(x.kind==='tree_load'||x.kind==='tree_save'){if(window.worldTravel)worldTravel.nativeResponse(x.kind,x.value);return}
 if(x.kind==='postcard_load'||x.kind==='postcard_save'){if(window.postcards)postcards.nativeResponse(x.kind,x.value);return}
 if(x.kind==='postcard_export'){if(window.postcards)postcards.exportResult(x.value||{message:x.error});return}
 if(x.kind==='location'&&x.id===locToken){$('locate').disabled=false;locToken='';candidate=x.value||null;$('locHint').textContent=x.error||(candidate?(candidate.nearby?'⌖ 附近 '+candidate.name+' · '+candidate.region+'。本地近邻，不是精确行政区。':'已取得约略位置，但附近城市未确认，可搜索或使用坐标。')+' 确认后查询天气。':'无法取得位置');$('useLocation').hidden=!candidate}
 if(x.kind==='weather'&&x.id===state.net)apply(x.value||{mode:'demo',reason:x.error});
 if(x.kind==='places'&&x.id===state.places){
  state.places='';const local=localPlaces($('q').value.trim());
  showPlaces(local,x.value||[],x.error?(local.length?'网络不可用 · 以下为本机匹配':'城市搜索暂不可用，可选常用城市或输入坐标'):'')
 }});
 if(window.postcards&&!window.PortableStation)postcards.connectNative((kind,payload)=>bridge.query(kind,'album-'+String(++seq),payload));
 if(window.worldTravel&&!window.PortableStation)worldTravel.connectNative((kind,payload)=>bridge.query(kind,'tree-'+String(++seq),payload));
 bridge.init(raw=>init(JSON.parse(raw)));
 setInterval(()=>{if(!document.hidden&&!state.pending&&state.now&&!state.play)loadWeather(false)},30*60*1000);
 let lastLocalMinute='',checkedNewDate='';
 setInterval(()=>{if(!awake()||!state.p)return;const here=localClock(state.p);if(!here)return;
  const k=here.date+'T'+here.time;if(k===lastLocalMinute)return;lastLocalMinute=k;
  if(state.now&&state.mode==='live'&&here.date!==state.p.current.time.slice(0,10)&&checkedNewDate!==here.date&&!state.pending){checkedNewDate=here.date;loadWeather(false);return}
  if(!state.pending)render()
 },1000);
}
if(window.qt&&typeof QWebChannel==='function')new QWebChannel(qt.webChannelTransport,ch=>attach(ch.objects.station));
else if(window.NativeStation){let callback;window.androidStationReceived=raw=>{if(callback)callback(raw)};attach({received:{connect:fn=>{callback=fn}},init:cb=>cb(NativeStation.init()),save:(raw,cb)=>cb(NativeStation.save(raw)),query:(k,id,p)=>NativeStation.query(k,id,p)})}
})();