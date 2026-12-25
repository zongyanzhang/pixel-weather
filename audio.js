/* Two independent recorded/public-domain playlists. No scene or weather event skips music.
   Entering the Christmas desk changes the pool; returning resumes weather position. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const tracks=window.PIXEL_TRACKS||[
 {title:'CC0 Lofi 1',file:'music/lofi1.ogg',artist:'Holizna Radio',gain:1,pool:'weather'},
 {title:'CC0 Lofi 2',file:'music/lofi2.ogg',artist:'Holizna Radio',gain:1,pool:'weather'}
];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)),FADE=2200,MODE_FADE=850;
function context(pool){return {pool,indices:tracks.map((t,i)=>((t.pool||'weather')===pool?i:-1)).filter(i=>i>=0),decks:[],slot:0,bag:[],planned:-1,fade:null,switches:0,pending:false,active:false}}
const ctxs={weather:context('weather'),christmas:context('christmas')};
let mode='weather',volume=30,enabled=false,requested=false,hidden=document.hidden,generation=0,modeFade=null,msg='';
try{let x=JSON.parse(localStorage.getItem('weather-cc0-playlist')||'{}');if(Number.isFinite(x.volume))volume=clamp(x.volume,0,100);requested=!!x.enabled}catch(_){}
function remember(){try{localStorage.setItem('weather-cc0-playlist',JSON.stringify({volume,enabled:requested}))}catch(_){}}
function current(c=ctxs[mode]){return c.decks[c.slot]}
function pick(c,exclude=-1){
 if(!c.indices.length)return -1;if(c.indices.length===1)return c.indices[0];
 if(!c.bag.length){c.bag=c.indices.slice();for(let i=c.bag.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[c.bag[i],c.bag[j]]=[c.bag[j],c.bag[i]]}}
 let j=c.bag.findIndex(i=>i!==exclude);if(j<0){c.bag=[];return pick(c,exclude)}return c.bag.splice(j,1)[0]
}
function assign(deck,i){if(deck.index===i||i<0)return;deck.index=i;deck.media.src=tracks[i].file;deck.media.load()}
function makeDeck(c,index){
 const media=new Audio();media.preload='metadata';media.playsInline=true;media.volume=0;media.dataset.weatherDeck='1';media.dataset.pool=c.pool;media.hidden=true;document.body.appendChild(media);
 const d={media,index:-1};
 media.addEventListener('ended',()=>{if(c.pool===mode&&enabled&&c.active&&current(c)===d&&!c.fade&&!modeFade){if(c.indices.length>1)change(c);else{try{d.media.currentTime=0;d.media.play().catch(()=>{})}catch(_){}}}});
 media.addEventListener('error',()=>{if(enabled&&c.pool===mode&&current(c)===d){msg='录音暂无法播放，请点恢复';enabled=false;pauseAll();ui()}});
 assign(d,index);return d
}
function init(c){if(!c.decks.length&&c.indices.length){let first=c.pool==='christmas'?c.indices.find(i=>tracks[i].file.endsWith('/christmas-jingle-bells.ogg')):undefined;if(first===undefined)first=pick(c);c.planned=pick(c,first);c.decks=[makeDeck(c,first),makeDeck(c,c.planned)]}}
function gain(d){return d?clamp(tracks[d.index]?.gain??1,0,1):0}
function levels(c,q=1,scale=1){if(!c.decks.length)return;const v=volume/100*scale;if(c.fade){c.decks[c.fade.from].media.volume=clamp(v*(1-q)*gain(c.decks[c.fade.from]),0,1);c.decks[c.fade.to].media.volume=clamp(v*q*gain(c.decks[c.fade.to]),0,1)}else{current(c).media.volume=clamp(v*gain(current(c)),0,1);c.decks[1-c.slot].media.volume=0}}
const smooth=q=>q*q*(3-2*q);
function settle(c){if(!c.fade)return;const old=c.decks[c.fade.from];c.slot=c.fade.to;old.media.pause();c.fade=null;old.media.volume=0;c.planned=pick(c,current(c).index);assign(old,c.planned);levels(c);ui()}
function forcePause(c){if(c.fade)settle(c);for(const d of c.decks){d.media.pause();d.media.volume=0}c.active=false;c.pending=false}
function settleMode(){if(!modeFade)return;const f=modeFade;modeFade=null;forcePause(f.from);levels(f.to);ui()}
function pauseAll(){generation++;if(modeFade)settleMode();for(const c of Object.values(ctxs))forcePause(c);ui()}
function ui(){
 const a=$('musicToggle'),b=$('musicMute'),v=$('musicVolume'),el=$('musicMode'),c=ctxs[mode];if(!a||!b||!v)return;
 a.classList.toggle('on',enabled);a.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-pressed',String(enabled));a.title=enabled?'暂停背景音乐':'开启随机背景音乐';
 b.textContent=enabled?'暂停':requested?'继续':'开启';v.value=volume;v.style.setProperty('--pct',volume+'%');$('musicPercent').textContent=volume+'%';
 const d=current(c),tr=d?tracks[d.index]:null;
 el.textContent=msg||(enabled&&tr?tr.title+(c.fade||modeFade?' · 淡入淡出':''):'随机播放 · '+ctxs.weather.indices.length+' 首');
 el.title=tr?tr.title+' / '+tr.artist+' · 公共领域录音':'天气音乐与圣诞专辑独立；切换当前页面内部风景不断歌'
}
function begin(c,scale=1,token=++generation){
 if(!enabled||hidden)return Promise.resolve(false);
 init(c);if(!current(c)){msg='本页节庆曲库暂不可用';enabled=false;ui();return Promise.resolve(false)}
 const d=current(c);levels(c,1,scale);c.pending=true;d.token=token;
 if(d.media.ended)try{d.media.currentTime=0}catch(_){}
 return Promise.resolve(d.media.play()).then(()=>{
  if(token!==generation||!enabled||hidden||c.pool!==mode){if(d.token===token){d.media.pause();c.pending=false}return false}
  c.active=true;c.pending=false;msg='';ui();return true
 }).catch(()=>{if(token!==generation)return false;c.pending=false;c.active=false;enabled=false;requested=true;msg='音频未开启，请点继续';forcePause(c);ui();return false})
}
function toggle(){if(enabled){enabled=false;requested=false;pauseAll();remember();msg='';ui()}else{enabled=true;requested=true;msg='';remember();begin(ctxs[mode]);ui()}}
function setMode(next){
 if(!ctxs[next]||next===mode)return;
 const from=ctxs[mode],to=ctxs[next];if(modeFade)settleMode();
 if(from.fade)settle(from);
 generation++;from.pending=false;mode=next;msg='';
 for(const other of Object.values(ctxs))if(other!==from&&other!==to)forcePause(other);
 if(!enabled||hidden){forcePause(from);ui();return}
 if(!to.indices.length){forcePause(from);msg='圣诞音乐暂未准备好';ui();return}
 init(to);const token=generation;
 if(from.active&&current(from)&&!current(from).media.paused){
  modeFade={from,to,start:performance.now(),token};levels(from);begin(to,0,token).then(ok=>{if(!ok&&token===generation){forcePause(from);modeFade=null;ui()}});
 }else{forcePause(from);begin(to,1,token)}
 ui()
}
function change(c){
 if(!enabled||!c.active||hidden||c.pending||c.fade||modeFade||c.pool!==mode||c.indices.length<2)return;
 const from=c.slot,to=1-c.slot,d=c.decks[to],token=generation,old=c.decks[from];if(c.planned<0||c.planned===old.index)c.planned=pick(c,old.index);
 assign(d,c.planned);try{d.media.currentTime=0}catch(_){}d.media.volume=0;c.pending=true;d.token=token;ui();
 Promise.resolve(d.media.play()).then(()=>{
  if(token!==generation||!enabled||hidden||c.pool!==mode){if(d.token===token){d.media.pause();c.pending=false}return}
  c.pending=false;c.fade={from,to,start:performance.now()};c.switches++;msg='';ui()
 }).catch(()=>{if(token!==generation)return;c.pending=false;msg='下一首暂无法播放';ui();if(old.media.ended){enabled=false;pauseAll()}})
}
function tick(){
 if(!enabled||hidden)return;const now=performance.now(),c=ctxs[mode];
 if(modeFade){const f=modeFade,q=clamp((now-f.start)/MODE_FADE,0,1),v=smooth(q);levels(f.from,1,1-v);levels(f.to,1,v);if(q>=1)settleMode();return}
 if(!c.active||!c.decks.length)return;
 if(c.fade){const q=clamp((now-c.fade.start)/FADE,0,1);levels(c,smooth(q));if(q>=1)settle(c);return}
 if(c.pending)return;const d=current(c),remain=d.media.duration-d.media.currentTime;
 if(c.indices.length>1&&Number.isFinite(remain)&&remain<=2.8&&remain>=0)change(c)
}
function visibility(v){hidden=!!v;if(hidden)pauseAll();else if(enabled)begin(ctxs[mode])}
function poolState(c){const d=current(c);return {track:d?tracks[d.index].title:null,position:d?d.media.currentTime:0,playing:!!(d&&!d.media.paused&&c.active),count:c.indices.length}}
window.weatherAudio={update:()=>{},setMode,pause:()=>visibility(true),resume:()=>visibility(document.hidden),
 state:()=>{const c=ctxs[mode],d=current(c);return {mode,enabled,requested,message:msg,active:c.active,volume,track:d?tracks[d.index].title:null,nextTrack:c.planned>=0?tracks[c.planned].title:null,trackCount:c.indices.length,weatherCount:ctxs.weather.indices.length,christmasCount:ctxs.christmas.indices.length,playing:!!(d&&!d.media.paused&&c.active),position:d?d.media.currentTime:0,duration:d?d.media.duration:null,fading:!!c.fade,modeTransition:!!modeFade,switches:c.switches,deckVolumes:c.decks.map(x=>x.media.volume),context:c.active?'running':'suspended',pools:{weather:poolState(ctxs.weather),christmas:poolState(ctxs.christmas)}}}
};
window.addEventListener('DOMContentLoaded',()=>{
 $('musicToggle').onclick=toggle;$('musicMute').onclick=toggle;
 $('musicVolume').oninput=e=>{volume=Number(e.target.value);let c=ctxs[mode];if(modeFade)tick();else levels(c,c.fade?smooth(clamp((performance.now()-c.fade.start)/FADE,0,1)):1);remember();ui()};
 document.addEventListener('visibilitychange',()=>visibility(document.hidden));window.addEventListener('pagehide',()=>visibility(true));
 setInterval(tick,100);ui()
});
})();
