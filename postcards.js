/* A tiny offline postcard album. No tracking, account, GPS access or network requests. */
(function(){
'use strict';
const $=id=>document.getElementById(id),KEY='pixel-weather-postcards-v1',MAX=40;
const safeText=(v,n=100)=>String(v==null?'':v).slice(0,n);
const trimCard=c=>({
 key:safeText(c.key,360),city:safeText(c.city,70),region:safeText(c.region,100),
 scene:safeText(c.scene,90),date:safeText(c.date,10),time:safeText(c.time,5),timeLabel:safeText(c.timeLabel,12),
 weather:safeText(c.weather,60),temp:c.travel?null:Number(c.temp),phase:safeText(c.phase,12),source:safeText(c.source,38),travel:!!c.travel,worldId:safeText(c.worldId,30),
 dataTime:safeText(c.dataTime,22),note:safeText(c.note,90),image:safeText(c.image,220000)
});
const validCard=c=>c&&typeof c.key==='string'&&c.key.length<=360&&typeof c.image==='string'&&c.image.length<220000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(c.image)&&(c.travel===true||Number.isFinite(Number(c.temp)));
let cards=[],persistent=true,meta=null,snapshot=null,burst=null,lastToast=null,oldFocus=null,nativeSync=null,nativeReady=true;
try{const raw=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(raw))cards=raw.filter(validCard).slice(0,MAX).map(trimCard)}
catch(_){persistent=false;cards=[]}
const spots={
 lake:[87,139,'湖畔的小屋','小屋亮起一扇窗，湖水把光揉成碎银。'],
 coast:[171,83,'海岸的灯塔','灯塔为过路的船留了一束温柔的光。'],
 forest:[128,174,'林间的微光','溪水带着一小团萤光慢慢流向山脚。'],
 desert:[33,172,'沙丘的绿意','连最安静的沙丘也藏着一点生机。'],
 city:[128,138,'城市的一扇窗','一扇窗替今天留了一个有光的位置。'],
 sky:[133,151,'天光中的微光','让一片天光替今天留下一封来信。'],
 rural:[78,147,'乡村的一扇窗','通用乡村画卷中缓缓亮起一扇窗。'],
 river:[66,134,'河畔微光','通用河岸绘景为这一天留下水光。'],
 landmark:[128,128,'代表风景','在当地地标启发的艺术绘景中留下来信。']
};
const monuments={
 hefei:[128,99,'清风阁'],ningde:[143,84,'如意宝塔'],shanghai:[112,108,'东方明珠'],beijing:[122,107,'祈年殿'],
 hangzhou:[147,101,'雷峰塔'],london:[167,93,'大本钟'],paris:[132,103,'埃菲尔铁塔'],newyork:[100,83,'自由女神像'],tokyo:[138,100,'东京塔']
};
function point(m){
 if(m.surface==='world'&&Array.isArray(m.spot))return [m.spot[0],m.spot[1],m.spotTitle||m.scene,m.note||'这封世界来信已收好。'];
 const s=spots[m.theme]||spots.lake;
 if(m.theme==='city'&&monuments[m.landmark]){const a=monuments[m.landmark];return [a[0],a[1],a[2],a[2]+'的轮廓轻轻亮了起来，一封城市来信已送到。']}
 return s
}
function saveLocal(){
 try{localStorage.setItem(KEY,JSON.stringify(cards));persistent=true}catch(_){persistent=false}
 if(nativeSync&&nativeReady){nativeSync('postcard_save',JSON.stringify(cards));}uiCount()
}
function connectNative(send){
 nativeSync=send;nativeReady=false;persistent=false;send('postcard_load','{}');if(meta&&snapshot)update(meta,snapshot)
}
function nativeResponse(kind,value){
 if(kind==='postcard_load'){
  nativeReady=true;
  if(value&&value.ok&&Array.isArray(value.cards)){
   cards=value.cards.filter(validCard).slice(0,MAX).map(trimCard);persistent=true;
  }else persistent=false;
  if(meta&&snapshot)update(meta,snapshot);if(albumVisible())renderAlbum()
 }else if(kind==='postcard_save'){persistent=!!(value&&value.ok);uiCount()}
}
function key(m){return [m.city,m.region,m.date,m.theme,m.phase,m.kind].map(s=>safeText(s,100)).join('|').slice(0,360)}
function uiCount(){const count=$('albumCount'),worldCount=$('worldAlbumCount'),summary=$('albumSummary');if(count)count.textContent=cards.length;if(worldCount)worldCount.textContent=cards.length;
 if(summary)summary.textContent=cards.length+' / '+MAX+' 张 · '+(persistent?'仅本机收藏，离线可看':'仅本次会话（设备未能保存）')}
function notice(text){
 const b=$(meta&&meta.surface==='world'?'worldToast':'postcardToast');if(!b)return;b.textContent=text;b.hidden=false;const feedback=$('albumFeedback');if(feedback&&albumVisible()){feedback.textContent=text;feedback.hidden=false}
 if(lastToast)clearTimeout(lastToast);lastToast=setTimeout(()=>{b.hidden=true;if(feedback)feedback.hidden=true},2800)
}
function heart(g,t){
 if(!burst)return;
 const q=(t-burst.start)/1040;if(q>=1){burst=null;return}if(q<0)return;
 g.save();g.globalAlpha=Math.max(0,1-q);
 const x=burst.x,y=burst.y;
 for(let i=0;i<18;i++){const a=i*2*Math.PI/18,dist=5+q*(20+i%4*3),xx=Math.round(x+Math.cos(a)*dist),yy=Math.round(y+Math.sin(a)*dist-q*5);
   g.fillStyle=i%3===0?'#f3c278':i%3===1?'#e8ead0':'#c8e0b6';g.fillRect(xx,yy,i%3?1:2,i%3?1:2);
   if(i%4===0){g.fillRect(xx-1,yy+1,3,1);g.fillRect(xx,yy,1,3)}
 }
 for(let i=0;i<7;i++){const a=i*2*Math.PI/7,dist=3+q*8;g.fillStyle='#f9df9c';g.fillRect(Math.round(x+dist*Math.cos(a)),Math.round(y+dist*Math.sin(a)),2,1)}
 g.restore()
}
function current(){return meta&&cards.some(c=>c.key===key(meta))}
function update(m,makeSnapshot){
 const distinct=!meta||key(meta)!==key(m);
 if(distinct&&burst)burst=null;
 meta=m;snapshot=makeSnapshot;
 const inWorld=m.surface==='world',hot=$(inWorld?'worldHotspot':'sceneHotspot');if(!hot)return;const p=point(m);hot.style.left=(p[0]/240*100)+'%';hot.style.top=(p[1]/220*100)+'%';
 const collected=current(),hint=inWorld?null:$('postcardHint');hot.hidden=!m.collectable||!nativeReady;
 hot.classList.toggle('collected',collected);hot.setAttribute('aria-label','点亮'+p[2]+'，'+(collected?'已收下此景，可重复点亮':'收藏当前明信片'));hot.title='点亮 '+p[2]+' · '+(collected?'已收下':'收下明信片');
 if(hint)hint.textContent=m.collectable?(collected?'这封来信已收藏，换个时段再发现吧':'点亮风景里的微光，收下此刻'):'天气同步中 · 稍后收下风景';
 uiCount()
}
function collect(){
 if(!meta||!meta.collectable||!snapshot||!nativeReady)return;
 const p=point(meta);burst={x:p[0],y:p[1],start:performance.now()};
 if(current()){notice('✦ '+p[2]+' · 已在你的邮册');return}
 if(cards.length>=MAX){notice('邮册已满 40 张，可移除一张再收集');return}
 let image;try{image=snapshot()}catch(_){notice('这张来信暂时无法保存，再试一次吧');return}
 const note=p[3];
 const c=trimCard(Object.assign({},meta,{key:key(meta),image,note}));
 if(!validCard(c)){notice('画片暂未准备好，请稍后重试');return}
 cards.unshift(c);saveLocal();update(meta,snapshot);burst={x:p[0],y:p[1],start:performance.now()};
 notice('✦ 收到一封'+(meta.surface==='world'?'世界':meta.phase==='夜色'?'夜色':'风景')+'来信 · '+p[2]);if(albumVisible())renderAlbum();
}
function exportCard(c,img){
 if(!img.complete||!img.naturalWidth){notice('画片正在载入，稍后再试');return}
 const out=document.createElement('canvas');out.width=720;out.height=855;const g=out.getContext('2d');
 g.fillStyle='#e7dfc5';g.fillRect(0,0,720,855);g.fillStyle='#294c41';g.fillRect(0,0,720,54);
 g.fillStyle='#eadc9d';g.font='bold 21px Consolas, monospace';g.fillText('FIELD POST / 像素天气',26,34);
 g.fillStyle='#849578';g.fillRect(27,74,666,611);g.imageSmoothingEnabled=false;g.drawImage(img,30,77,660,605);
 function txt(s,x,y,size,color,weight,max){
  g.fillStyle=color;g.font=(weight||'normal')+' '+size+'px "Microsoft YaHei UI","PingFang SC",sans-serif';
  let text=String(s);while(text.length>1&&g.measureText(text).width>max)text=text.slice(0,-2)+'…';g.fillText(text,x,y)
 }
 txt(c.city+' · '+c.scene,30,722,30,'#294c41','bold',655);
 txt(c.date+' '+c.timeLabel+' '+c.time+(c.travel?' · 世界艺术画卷':'   '+c.temp+'°  '+c.weather),30,761,22,'#3f594c','normal',660);
 txt(c.source+(c.dataTime?' · 天气数据时刻 '+c.dataTime:''),30,792,17,'#4c6a5d','normal',660);
 g.fillStyle='#aab393';g.fillRect(30,808,660,1);
 txt('Open-Meteo · 原创像素绘景 / PIXEL WEATHER',30,835,15,'#56715e','normal',660);
 const png=out.toDataURL('image/png'),name='像素天气-明信片-'+c.date+'-'+c.time.replace(':','')+'.png';
 if(typeof window.postcardExportNative==='function'&&window.postcardExportNative(png,name))return;
 try{const bytes=Uint8Array.from(atob(png.split(',')[1]),ch=>ch.charCodeAt(0));const blob=new Blob([bytes],{type:'image/png'});
  const file=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
   navigator.share({files:[file],title:'像素天气明信片'}).catch(e=>{if(e.name!=='AbortError')downloadPNG(blob,name)});return
  }downloadPNG(blob,name)
 }catch(_){const a=document.createElement('a');a.href=png;a.download=name;document.body.appendChild(a);a.click();a.remove();notice('已准备 PNG 明信片')}
}
function downloadPNG(blob,name){const link=URL.createObjectURL(blob),a=document.createElement('a');a.href=link;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(link),1500);notice('已准备 PNG 明信片')}
function renderAlbum(){
 const grid=$('postcardGrid');if(!grid)return;grid.textContent='';uiCount();
 if(!cards.length){const e=document.createElement('div');e.className='postcardEmpty';e.textContent='还没有来信。去点亮湖畔小屋、灯塔或城市的一束微光吧。';grid.appendChild(e);return}
 cards.forEach(c=>{
  const card=document.createElement('article');card.className='postcardMini';
  const img=document.createElement('img');img.src=c.image;img.alt=c.city+' '+c.scene+' 的像素明信片';img.loading='lazy';card.appendChild(img);
  const body=document.createElement('div');body.className='letterText';card.appendChild(body);
  const head=document.createElement('div');head.className='letterHeader';
  const title=document.createElement('b');title.textContent=c.city+' · '+c.scene;head.appendChild(title);
  const del=document.createElement('button');del.type='button';del.className='removeCard';del.setAttribute('aria-label','移除'+c.city+'的'+c.scene+'明信片');del.title='移除这张明信片';del.textContent='×';
  del.onclick=()=>{cards=cards.filter(x=>x.key!==c.key);saveLocal();renderAlbum();if(meta&&snapshot)update(meta,snapshot)};head.appendChild(del);body.appendChild(head);
  const details=document.createElement('p');details.className='letterMeta';details.textContent=c.date.slice(5)+' '+c.timeLabel+' '+c.time+(c.travel?' · 世界艺术画卷':' · '+c.temp+'° · '+c.weather);body.appendChild(details);
  const badge=document.createElement('span');badge.className='letterSource';badge.textContent=c.source;body.appendChild(badge);
  const line=document.createElement('p');line.className='letterNote';line.textContent=c.note;body.appendChild(line);
  const small=document.createElement('small');small.className='letterRegion';small.textContent=(c.region?c.region+' · ':'')+(c.dataTime?'数据 '+c.dataTime:'仅本地收藏');body.appendChild(small);
  const exportButton=document.createElement('button');exportButton.type='button';exportButton.className='exportCard';exportButton.textContent='↗ 导出 PNG';exportButton.setAttribute('aria-label','导出'+c.city+'的明信片PNG');exportButton.onclick=()=>exportCard(c,img);body.appendChild(exportButton);
  grid.appendChild(card)
 })
}
function albumVisible(){const a=$('postcardVeil');return a&&!a.hidden}
function openAlbum(){oldFocus=document.activeElement;renderAlbum();$('postcardVeil').hidden=false;$('albumClose').focus()}
function closeAlbum(){$('postcardVeil').hidden=true;if(oldFocus&&oldFocus.focus)oldFocus.focus()}
window.postcards={update,paint:heart,collect,connectNative,nativeResponse,exportResult:r=>notice((r&&r.message)||'明信片导出已取消'),animating:()=>!!burst,state:()=>({count:cards.length,collected:!!current(),persistent,latest:cards.length?Object.fromEntries(Object.entries(cards[0]).filter(x=>x[0]!=='image')):null})};
document.addEventListener('DOMContentLoaded',()=>{
 $('sceneHotspot').onclick=collect;$('worldHotspot').onclick=collect;$('albumOpen').onclick=openAlbum;$('worldAlbumOpen').onclick=openAlbum;$('albumClose').onclick=closeAlbum;
 $('postcardVeil').onclick=e=>{if(e.target===$('postcardVeil'))closeAlbum()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&albumVisible())closeAlbum()});
 uiCount()
});
})();