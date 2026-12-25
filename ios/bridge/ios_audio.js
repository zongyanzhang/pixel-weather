/* UI adapter for native AVAudioPlayer playback on iOS.
 * CC0 and public-domain tracks are bundled as offline AAC. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
let data={enabled:false,requested:false,active:false,playing:false,volume:30,track:'CC0 Lofi 1',targetTrack:'CC0 Lofi 2',fading:false,position:0,switches:0,context:'suspended'};

function ui(){
 const a=$('musicToggle'),b=$('musicMute'),v=$('musicVolume'),mode=$('musicMode');if(!a||!b||!v)return;
 a.classList.toggle('on',data.enabled);a.setAttribute('aria-pressed',String(data.enabled));b.setAttribute('aria-pressed',String(data.enabled));
 a.title=data.enabled?'关闭背景音乐':'开启背景音乐';b.textContent=data.enabled?'暂停':data.requested?'恢复':'开启';
 v.value=data.volume;v.style.setProperty('--pct',data.volume+'%');$('musicPercent').textContent=data.volume+'%';
  mode.textContent=data.message||(data.enabled?data.track+(data.fading?' · 淡入淡出':''):'随机播放 · '+(data.weatherCount||(window.PIXEL_TRACKS||[]).filter(t=>t.pool==='weather').length)+' 首');
 mode.title=(data.track||'随机播放')+' / 公共领域离线录音；页面内换景不断音乐';
}
const send=(k,v)=>window.iOSStation&&window.iOSStation.audio(k,v);
window.weatherAudio={
 update:()=>{},
 setMode:m=>send('mode',m),
 pause:()=>send('pause'),
 resume:()=>{if(!document.hidden)send('resume')},
 state:()=>Object.assign({},data)
};
window.addEventListener('DOMContentLoaded',()=>{
 iOSStation.onAudio(x=>{data=Object.assign({},data,x);ui()});
 $('musicToggle').onclick=$('musicMute').onclick=()=>send('toggle');
  $('musicVolume').oninput=e=>{data.volume=Number(e.target.value);ui();send('volume',data.volume)};
 document.addEventListener('visibilitychange',()=>send(document.hidden?'pause':'resume'));
 window.addEventListener('pagehide',()=>send('pause'));
 send('state');ui();
});
})();