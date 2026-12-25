/* Christmas gift desk, independent from the weather city and music playlist.
   Repeats are genuine; each discovered spot persists as one tree ornament. */
(function(){
'use strict';
const $=id=>document.getElementById(id),W=240,H=220,CAPACITY=12,KEY='pixel-weather-christmas-tree-v1',SFXKEY='pixel-weather-gift-sfx-v1';
const catalog=window.WORLD_CATALOG||[],ids=new Set(catalog.map(x=>x.id)),find=id=>catalog.find(x=>x.id===id);
const variants=[{id:'ribbon',title:'金缎带礼盒',steps:['解开丝带','拆开礼纸','掀开盒盖'],wrap:'#a95648',dark:'#753f3c',bright:'#c67e58',gold:'#dfbf77',pattern:'stars'}, {id:'frost',title:'雪花封印礼盒',steps:['吹散雪花','撕开冰晶封纸','打开雪盒'],wrap:'#4b8393',dark:'#344f6b',bright:'#84adad',gold:'#d9e5d0',pattern:'snow'}, {id:'wreath',title:'松枝花环礼盒',steps:['解开花环结','展开绿绒礼布','揭开礼物'],wrap:'#4c805c',dark:'#294e42',bright:'#6d9f73',gold:'#e6c078',pattern:'leaves'}, {id:'bell',title:'铃铛糖果礼盒',steps:['摘下铃铛','撕开糖果纸','打开星光盒'],wrap:'#a46067',dark:'#703e51',bright:'#d89b8c',gold:'#ead2a6',pattern:'stripes'}];
const world={active:false,item:null,stage:0,phase:'day',last:0,fade:-1,old:null,burstsAt:-1,stepAt:-1,variant:Math.floor(Math.random()*variants.length),discovered:[],treePage:0,lastDraw:null};
const phases={day:{label:'日间',hour:12,day:1,dusk:0,sunX:123},dusk:{label:'黄昏',hour:17.5,day:.46,dusk:.94,sunX:201},night:{label:'夜色',hour:23,day:.03,dusk:0,sunX:154}};
const reduced=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let nativeSync=null,nativeReady=true,persistent=true,oldFocus=null,sfx=true,fxCtx=null,soundCount=0;
function validList(raw){const seen=new Set();return (Array.isArray(raw)?raw:[]).filter(x=>x&&ids.has(x.id)&&Number.isFinite(Number(x.count))&&Number(x.count)>=1&&!seen.has(x.id)&&(seen.add(x.id),true)).slice(0,catalog.length).map(x=>({id:x.id,count:Math.max(1,Math.min(9999,Math.floor(Number(x.count))))}))}
try{world.discovered=validList(JSON.parse(localStorage.getItem(KEY)||'[]'));sfx=localStorage.getItem(SFXKEY)!=='off'}catch(_){persistent=false}
function syncTreeCount(){const count=world.discovered.length;$('treeCount').textContent=count+' / '+catalog.length;$('treeSummary').textContent=count+' / '+catalog.length+' 已发现 · '+(persistent?'仅本机，离线可看':'本次会话，设备未能保存');if(!$('treeVeil').hidden)renderTree()}
function saveTree(){try{localStorage.setItem(KEY,JSON.stringify(world.discovered));persistent=true}catch(_){persistent=false}
 if(nativeSync&&nativeReady)nativeSync('tree_save',JSON.stringify(world.discovered));syncTreeCount()}
function connectNative(send){nativeSync=send;nativeReady=false;persistent=false;send('tree_load','{}');syncTreeCount()}
function nativeResponse(kind,value){if(kind==='tree_load'){
 nativeReady=true;if(value&&value.ok&&Array.isArray(value.items)){const current=world.discovered,merged=validList(value.items);
  current.forEach(c=>{const prev=merged.find(x=>x.id===c.id);if(prev)prev.count=Math.max(prev.count,c.count);else merged.push(c)});
  world.discovered=merged;persistent=true;if(current.some(c=>!value.items.some(x=>x.id===c.id&&x.count>=c.count)))saveTree()
 }else persistent=false;syncTreeCount();if(world.active)show()
 }else if(kind==='tree_save'){persistent=!!(value&&value.ok);syncTreeCount()}}
function env(t){if(reduced())t=0;const p=phases[world.phase];return {hour:p.hour,day:p.day,dusk:p.dusk,sunX:p.sunX,rise:6,set:18,cloud:true,rain:0,snow:0,heavy:false,wind:4,fog:false,t:t/1000}}
function rng(seed){let s=seed>>>0;return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)}
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function polygon(g,ps,c){const lo=Math.floor(Math.min(...ps.map(p=>p[1]))),hi=Math.ceil(Math.max(...ps.map(p=>p[1])));for(let y=lo;y<=hi;y++){let x=[];for(let i=0,j=ps.length-1;i<ps.length;j=i++){const a=ps[i],b=ps[j];if((a[1]>y)!=(b[1]>y))x.push(Math.round(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])))}x.sort((a,b)=>a-b);for(let i=0;i+1<x.length;i+=2)box(g,x[i],y,x[i+1]-x[i]+1,1,c)}}
function pine(g,x,y,h,c,snow){box(g,x-2,y-6,4,8,'#59473d');for(let k=0;k<4;k++){let top=y-h+k*h*.17,w=h*(.12+k*.032),bottom=top+h*.39;polygon(g,[[x,top],[x-w,bottom],[x+w,bottom]],c);if(snow){polygon(g,[[x,top+4],[x-w*.7,bottom-4],[x+w*.25,bottom-8]],'#aabdb0');box(g,x-w,bottom-2,w*.65,2,'#d0d9c3')}}}
function star(g,x,y,c){box(g,x,y-4,2,9,c);box(g,x-4,y,10,2,c);box(g,x-2,y-2,6,6,c);box(g,x,y,2,2,'#fff2bc')}
function snowScene(g,t,h=220){const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#203747');grad.addColorStop(.65,'#406457');grad.addColorStop(1,'#829b87');g.fillStyle=grad;g.fillRect(0,0,W,h);
 const r=rng(8162),time=reduced()?0:t;
 for(let i=0;i<90;i++){let x=(r()*W+i*.017*time)%W,y=(r()*h+time*(.012+(i%4)*.004))%h;g.globalAlpha=.2+(i%4)*.15;box(g,x,y,i%9===0?2:1,i%9===0?2:1,i%7?'#f6e9c7':'#f2c97e')}
 g.globalAlpha=1;box(g,0,h-35,240,35,'#c1ccbb');polygon(g,[[0,h-30],[56,h-42],[111,h-27],[161,h-37],[240,h-29],[240,h],[0,h]],'#d3d8c6');
 for(let i=0;i<9;i++){let x=6+i*29,hp=40+r()*37;pine(g,x,h-32,hp,'#284e49',true)}
 for(let i=0;i<4;i++)pine(g,i<2?6+i*17:194+(i-2)*20,h-8,61+(i%2)*12,'#22483f',true);
 for(let i=0;i<55;i++)box(g,r()*240,h-27+r()*25,1+r()*2,1,'#e0e1cb')}
// Build a quiet night village once. The snow and the hands-on gift use separate layers.
let nightCard=null,dragPreview=0;
function oval(g,x,y,rx,ry,c){
 for(let i=-Math.round(ry);i<=Math.round(ry);i++){
  const half=Math.round(rx*Math.sqrt(Math.max(0,1-i*i/(ry*ry))));box(g,x-half,y+i,half*2+1,1,c)
 }
}
function stroke(g,x1,y1,x2,y2,c,w=1){
 const steps=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1)))||1;
 for(let i=0;i<=steps;i++)box(g,x1+(x2-x1)*i/steps,y1+(y2-y1)*i/steps,w,w,c)
}
function frostedFir(g,x,y,h,back){
 const r=rng(Math.round(x*971+y*413+h)),dark=back?'#2a4858':'#102f3b',green=back?'#496171':'#24505a';
 box(g,x-1,y-h*.5,3,h*.5,'#3d3742');
 for(let i=0;i<7;i++){
  const top=y-h+i*h*.111,w=h*(.051+i*.03),hem=top+h*.27;
  polygon(g,[[x,top],[x+w*.53,hem-5],[x+w,hem],[x+w*.76,hem+1],[x+2,hem-2],[x-2,hem+1],[x-w-1,hem],[x-w*.67,hem-5]],dark);
  polygon(g,[[x,top+1],[x+w*.5,hem-5],[x+w,hem],[x+2,hem-2]],green);
  for(let j=-1;j<=1;j+=2){
   const cap=hem-3-h*.03;
   polygon(g,[[x,top],[x+j*w*.43,cap-4],[x+j*w*.95,cap+1],[x+j*w*.54,cap],[x+j*w*.28,cap+2],[x,cap-2]],back?'#7e99a3':j<0?'#819ead':'#b6ced0');
   for(let k=0;k<4;k++)box(g,x+j*r()*w,cap-2+r()*4,1+r()*2,1,back?'#91a9b3':'#dce3d2')
  }
 }
}
function winterCard(){
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),r=rng(890091);
 const grad=g.createLinearGradient(0,0,0,166);grad.addColorStop(0,'#152440');grad.addColorStop(.53,'#334c6a');grad.addColorStop(1,'#b78985');
 g.fillStyle=grad;g.fillRect(0,0,W,H);
 // Narrow ribbons of northern light and softly stepped moonlight.
 for(let x=0;x<240;x++){let y=56+Math.sin(x/31)*13+Math.sin(x/15)*3;
  for(let j=0;j<7;j++){g.globalAlpha=.072-j*.009;box(g,x,y-j*4,1,4,'#78e5cc')}}
 g.globalAlpha=1;
 for(let i=0;i<88;i++)box(g,r()*240,r()*111,1,1,i%4?'#9cbdc8':'#fff6cf');
 for(let n=5;n>0;n--){g.globalAlpha=.065;oval(g,199,34,14+n*4,14+n*4,'#ffdb93')}
 g.globalAlpha=1;oval(g,199,34,14,14,'#ffefbd');oval(g,197,31,12,11,'#fff6d4');
 box(g,203,38,4,2,'#f9e1a4');box(g,192,27,3,2,'#efdbaa');
 for(let i=0;i<3;i++){const p=[[0,170]];
  for(let x=0;x<=242;x+=2)p.push([x,96+i*12+13*Math.sin(x/35+i*1.6)+6*Math.sin(x/12+i)+r()*3]);
  p.push([240,170]);polygon(g,p,['#586a86','#3c576e','#254457'][i])
 }
 for(let i=0;i<53;i++){let x=i*5;frostedFir(g,x,147+Math.sin(x/25)*3,15+r()*19,true)}
 box(g,0,144,240,76,'#97b3c5');
 for(let i=0;i<20;i++)oval(g,r()*240,148+r()*35,12+r()*30,2+r()*7,i%3?'#bacfd4':'#d4dad5');
 function cottage(x,y,w){
  box(g,x,y-w*.42,w,w*.42,'#713e3a');
  polygon(g,[[x-3,y-w*.42],[x+w*.27,y-w*.78],[x+w*.86,y-w*.78],[x+w+4,y-w*.42]],'#263349');
  polygon(g,[[x-3,y-w*.49],[x+w*.27,y-w*.84],[x+w*.89,y-w*.84],[x+w+4,y-w*.49]],'#d4e0dc');
  box(g,x+w*.28,y-w*.95,3,6,'#684646');
  for(let j=0;j<3;j++){box(g,x+3+j*w*.28,y-8,4,5,'#ef9b53');box(g,x+4+j*w*.28,y-8,2,4,'#ffe195')}
 }
 cottage(23,146,28);cottage(189,143,31);cottage(45,148,19);
 // Two strands of lanterns leading into the picture.
 for(let x=0;x<W;x++){
  let y=45+20*Math.sin(Math.PI*x/W);box(g,x,y,1,1,'#273544');
  if(x%14===5){box(g,x,y+1,1,4,'#2e3440');box(g,x-1,y+4,3,2,'#74534b')}
 }
 for(const [x,y,h] of [[6,172,104],[34,170,62],[215,166,77],[238,168,105],[11,198,81],[230,199,60]])frostedFir(g,x,y,h,false);
 for(let i=0;i<3;i++){const y=176+i*16;polygon(g,[[0,y],[44,y-4],[96,y+3],[184,y-6],[240,y],[240,220],[0,220]],['#adbdcc','#ccd9d8','#e0e3d7'][i])}
 for(let i=0;i<230;i++)box(g,r()*240,173+r()*46,r()*4+1,1,i%2?'#a9c1ce':'#e8ede3');
 for(let i=0;i<10;i++){let x=i<5?i*10:194+(i-5)*10,y=166+(i%4)*2;box(g,x,y,3,15,'#553942');box(g,x-1,y-1,5,3,'#d7e2db')}
 for(let x of [0,193]){for(let y of [171,176]){box(g,x,y,47,2,'#815042');box(g,x,y,47,1,'#cfbdae')}}
 oval(g,121,181,76,10,'#849caf');oval(g,122,179,64,7,'#637e98');
 return c
}
function flake(g,x,y,r,c,angle=0){
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+angle,ux=Math.cos(a),uy=Math.sin(a);
  stroke(g,x,y,x+ux*r,y+uy*r,c,2);
  for(let s of [-1,1])stroke(g,x+ux*r*.57,y+uy*r*.57,x+ux*r*.8-uy*s*r*.24,y+uy*r*.8+ux*s*r*.24,c)
 }
 oval(g,x,y,3,3,'#fffdea')
}
function rosette(g,kind,x,y,t,p){
 g.save();g.globalAlpha=Math.max(0,1-p*.94);
 const shift=p*26;
 if(kind==='ribbon'){
  for(let s of [-1,1]){
   const u=x+s*shift,v=y-8*Math.sin(p*Math.PI);
   polygon(g,[[u,v+1],[u+s*13,v+1],[u+s*24,v+24],[u+s*15,v+20],[u+s*10,v+27]],'#a54e2e');
   polygon(g,[[u,v],[u+s*11,v],[u+s*22,v+21],[u+s*15,v+17],[u+s*11,v+24]],'#efae4a');
   polygon(g,[[u,v-2],[u+s*17,v-18],[u+s*29,v-19],[u+s*35,v-14],[u+s*35,v-5],[u+s*26,v+1],[u+s*6,v+3]],'#a75a32');
   polygon(g,[[u,v-2],[u+s*17,v-20],[u+s*29,v-20],[u+s*35,v-14],[u+s*32,v-8],[u+s*22,v-6],[u+s*8,v+1]],'#f8ca65');
   polygon(g,[[u+s*7,v-3],[u+s*21,v-14],[u+s*29,v-14],[u+s*30,v-10],[u+s*19,v-6]],'#b56739');
   stroke(g,u+s*6,v-7,u+s*19,v-18,'#fff4b6',2);box(g,u+s*21-3,v-19,8,2,'#fff1a6')
  }
  box(g,x-7,y-7,15,13,'#b76534');box(g,x-6,y-8,13,11,'#f3b34a');box(g,x-5,y-8,10,3,'#fff0a1')
 }else if(kind==='frost'){
  const v=y+3-shift;oval(g,x,v,19,19,'#42688b');oval(g,x,v,17,17,'#70b3ca');
  flake(g,x-1,v-1,16,'#ecfcfa',p*1.8);for(let i=0;i<4;i++)star(g,x+Math.cos(i*1.57+.5)*20,v+Math.sin(i*1.57+.5)*17,'#c0e9ea')
 }else if(kind==='wreath'){
  const v=y+5-shift;
  for(let k=0;k<22;k++){
   let a=k/22*Math.PI*2+p*1.4,u=x+Math.cos(a)*20,z=v+Math.sin(a)*17;
   oval(g,u,z,6,5,'#163e36');polygon(g,[[u-6,z+2],[u+3,z-6],[u+6,z],[u+1,z+4]],k%2?'#5f985c':'#77ac68');
   stroke(g,u-3,z+2,u+4,z-3,'#bed077');if(k%3===0){oval(g,u,z,2,2,'#d44836');box(g,u,z-1,1,1,'#ffd090')}
  }
  polygon(g,[[x,v+17],[x-13,v+11],[x-14,v+22],[x,v+19],[x+12,v+23],[x+12,v+11]],'#d54939');box(g,x-3,v+15,7,6,'#ffbc61')
 }else{
  const v=y+3-shift,u=x+Math.sin(p*9)*13;
  oval(g,u,v-14,4,6,'#fcc36c');oval(g,u,v+16,5,5,'#c37639');
  polygon(g,[[u-17,v+13],[u-16,v+8],[u-12,v+4],[u-11,v-8],[u-5,v-14],[u+5,v-14],[u+11,v-8],[u+12,v+3],[u+17,v+10],[u+17,v+14]],'#a55437');
  polygon(g,[[u-16,v+10],[u-11,v+4],[u-9,v-8],[u-4,v-12],[u+3,v-12],[u+8,v-7],[u+10,v+5],[u+15,v+10]],'#efae48');
  stroke(g,u-7,v-6,u-9,v+4,'#ffe897',3);box(g,u-15,v+9,31,3,'#ffdc7b');
  for(let k=0;k<3;k++)box(g,u-5+k*5,v+2,2,2,'#fff3a9');
  polygon(g,[[u,v-14],[u-13,v-22],[u-13,v-12],[u,v-14],[u+11,v-21],[u+13,v-12]],'#d64549')
 }
 g.restore()
}
function gift(g,t){
 if(!nightCard)nightCard=winterCard();g.drawImage(nightCard,0,0);
 const now=reduced()?0:t,v=variants[world.variant],{wrap,dark,bright,gold}=v,
  stage=world.stage,age=world.stepAt<0||reduced()?1:Math.max(0,Math.min(1,(t-world.stepAt)/380)),
  ease=1-Math.pow(1-age,3),first=stage===0?dragPreview:stage===1?ease:1,peel=stage===2?ease:stage===1?dragPreview:0;
 const r=rng(19622);
 for(let i=0;i<17;i++){
  let x=5+i*14,y=51+20*Math.sin(Math.PI*x/W);
  g.globalAlpha=.12+.09*Math.sin(now*.002+i);oval(g,x,y+1,5,5,'#ffc450');
  g.globalAlpha=1;box(g,x-1,y,3,3,['#ffd36c','#ff8175','#a0e3c2'][i%3]);box(g,x,y+1,1,3,'#fffac4')
 }
 const shine=.36+.1*Math.sin(now*.002);
 for(let i=0;i<6;i++){g.globalAlpha=shine*.09;oval(g,120,130,64+i*6,45+i*5,'#ffcc6a')}g.globalAlpha=1;
 // The same box keeps its shape as each part comes away.
 const y=103,base=178,left=63,right=165;
 box(g,left-1,y+6,105,base-y-4,'#3d2935');
 box(g,left,y+7,102,base-y-7,stage===2?'#c08a5c':wrap);
 box(g,left+2,y+9,4,base-y-11,stage===2?'#e6b982':bright);
 polygon(g,[[right,y+6],[183,y-4],[183,169],[right,base]],stage===2?'#886041':dark);
 box(g,left,base-3,103,3,stage===2?'#91583d':dark);
 for(let i=0;i<9;i++)box(g,right+i*2,base-i-2,2,1,'#492e39');
 if(stage<2){
  // Wrapping printed at deliberately different scales and patterns.
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
   const x=74+i*20+(j%2)*5,z=126+j*18;
   if(v.pattern==='snow'){flake(g,x,z,4,'#afdae0',.5)}
   else if(v.pattern==='leaves'){polygon(g,[[x,z-6],[x-5,z+2],[x+5,z+2]],'#8eb972');box(g,x-1,z+2,2,3,gold);box(g,x,z-5,1,2,'#e2e6ae')}
   else if(v.pattern==='stripes'){stroke(g,x-4,z-3,x+2,z+3,'#e2a7a0',3);stroke(g,x+1,z-3,x+4,z,'#ffe0ab',2)}
   else {star(g,x,z,i%2?'#d78856':'#e69f59');box(g,x-5,z-4,1,1,'#ffd580')}
  }
  for(let i=0;i<8;i++)box(g,171+(i%2)*6,114+i*7,2,2,bright)
 }else{
  for(let i=0;i<6;i++){box(g,66,120+i*9,96,1,'#bf7e51');box(g,66,121+i*9,96,1,'#eab273')}
  for(let side of [-1,1]){
   const ax=side===1?168:62,k=peel*36;
   polygon(g,[[ax,115],[ax+side*(k+4),115-k*.3],[ax+side*(k-4),148+k*.42],[ax+side*4,170]],dark);
   polygon(g,[[ax,115],[ax+side*k,107],[ax+side*(k-6),147],[ax,164]],bright);
   stroke(g,ax,116,ax+side*k,107,gold,2);stroke(g,ax,162,ax+side*(k-6),146,gold);
   for(let j=0;j<4;j++)box(g,ax+side*k*.5,122+j*7,2,2,gold)
  }
  box(g,101,128,27,24,'#93543c');box(g,103,129,23,20,'#ffdb8a');box(g,105,131,19,16,'#ae633a');star(g,114,139,'#ffdf87')
 }
 const lift=peel*14;
 polygon(g,[[58,101],[77,91],[188,91],[168,101]],bright);
 if(stage===2){
  box(g,63,103,103,10,'#f4a54d');box(g,66,104,98,5,'#fff3ac');
  for(let i=0;i<4;i++){g.globalAlpha=.06+shine*.12;polygon(g,[[68+i*22,107],[53+i*25,55-r()*17],[88+i*28,66-r()*12],[90+i*21,107]],'#ffed9e')}g.globalAlpha=1
 }
 polygon(g,[[58,100-lift],[78,89-lift],[188,89-lift],[168,100-lift]],stage===2?'#e2af73':bright);
 polygon(g,[[168,100-lift],[188,89-lift],[188,105-lift],[168,116-lift]],dark);
 box(g,58,100-lift,111,16,stage===2?'#a3633a':dark);
 box(g,59,100-lift,109,12,stage===2?'#e0a35b':bright);box(g,60,100-lift,107,2,gold);
 for(let i=0;i<27;i++)box(g,61+i*4,110-lift,2,1,gold);
 if(first<1){
  const ribbonColor=v.id==='wreath'?'#b64135':v.id==='bell'?'#df5056':gold;
  const h=(1-first)*78;
  box(g,104,100,20,h,ribbonColor);box(g,106,100,3,h,v.id==='bell'?'#ff9392':'#ffe7a1');
  box(g,121,101,2,h,'#8f4c38');
  polygon(g,[[104,100],[123,89],[142,89],[124,100]],ribbonColor);
  for(let s of [-1,1]){
   let x=s===1?113+first*51:63;box(g,x,136,52*(1-first),13,ribbonColor);box(g,x,137,52*(1-first),2,'#ffe2a1');
   if(first>0)stroke(g,x,144,x+s*26*first,144+Math.sin(first*Math.PI)*23,ribbonColor,4)
  }
  rosette(g,v.id,114,96,now,first)
 }
 if(stage===1){
  const shift=7*ease;
  polygon(g,[[114,114],[114-shift,131],[118,138],[110,151],[115,175],[120,175],[116,151],[123,138],[114,131],[119,114]],'#f1c88b');
  for(let i=0;i<6;i++)box(g,111+i%2*5,119+i*10,1,4,'#ffedbb')
 }
 if(stage===2)for(let i=0;i<13;i++){
  const f=(i/13+now*.00031)%1;g.globalAlpha=1-f;star(g,74+i*23%89+Math.sin(i+f*5)*6,104-f*49,i%2?'#ffdd6c':'#fff1bd')
 }g.globalAlpha=1;
 for(let i=0;i<100;i++){
  let x=(r()*242+now*.0035+i%4*Math.sin(now*.001+i))%242,y=(r()*220+now*(.009+i%4*.003))%220;
  if(x>53&&x<186&&y>70&&y<178&&i%4)continue;
  g.globalAlpha=.34+(i%4)*.16;box(g,x,y,i%9?1:2,i%9?1:2,'#fff7dc')
 }
 g.globalAlpha=1
}
function paint(t){
 if(!world.active)return;
 const g=$('worldArt').getContext('2d');g.imageSmoothingEnabled=false;
 if(world.item)window.paintWorldScene(g,world.item,env(t));else gift(g,t);
 if(world.fade>=0&&world.old&&!reduced()){const q=Math.min(1,Math.max(0,(t-world.fade)/390));if(q<1){g.save();g.globalAlpha=1-q*q*(3-2*q);g.drawImage(world.old,0,0);g.restore()}else world.fade=-1}
 if(world.stepAt>=0&&!reduced()&&!world.item){const q=(t-world.stepAt)/700;if(q<1){let r=rng(443+world.variant*31+world.stage);g.globalAlpha=.9*(1-q);for(let i=0;i<38;i++){let a=r()*Math.PI*2,spread=14+q*(25+r()*85),x=120+Math.cos(a)*spread,y=116+Math.sin(a)*spread+q*30;box(g,x,y,1+i%4,1+i%2,i%3===0?variants[world.variant].gold:i%3===1?'#f1e3cc':variants[world.variant].bright)}g.globalAlpha=1}else world.stepAt=-1}
 if(world.item&&world.burstsAt>=0&&!reduced()){const q=(t-world.burstsAt)/2100;if(q<1){const r=rng(123+world.variant*131),colors=['#f7d286','#ffecc1','#c1e2c2','#d7867f','#9cbdcc','#efe1ad'];for(let burst=0;burst<4;burst++){let d=(q-.11*burst)/.6;if(d<0||d>1)continue;let cx=[45,194,124,84][burst],cy=[58,67,32,104][burst];g.globalAlpha=(1-d)*.86;for(let i=0;i<28;i++){const a=i/28*Math.PI*2,spread=4+Math.sin(d*Math.PI/2)*(39+r()*20),x=cx+Math.cos(a)*spread,y=cy+Math.sin(a)*spread+d*d*17;box(g,x,y,1+i%2,1+i%3,colors[(i+burst+world.variant)%colors.length]);if(i%8===0)star(g,x,y,colors[(i+burst)%colors.length])}}g.globalAlpha=(1-q)*.7;for(let i=0;i<26;i++){let x=r()*240,y=((q*(45+r()*88)+i*17)%210);box(g,x,y,i%3+1,i%2+1,colors[i%6])}g.globalAlpha=1;}else world.burstsAt=-1}
 if(world.item&&window.postcards)postcards.paint(g,t)
}
function stampDate(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function syncCollection(){if(!world.item||!world.active||!window.postcards)return;const it=world.item,p=phases[world.phase],parts=it.place.split(' · '),city=parts.length>1?parts.slice(1).join(' · '):it.place;
 postcards.update({surface:'world',travel:true,worldId:it.id,theme:it.id,landmark:it.kind==='city'?it.id:null,spot:it.spot,spotTitle:it.title,note:it.note,city,region:it.place,scene:it.title,date:stampDate(),time:p.label,timeLabel:'展映',dataTime:'',weather:'',temp:null,phase:p.label,source:'世界风景 · 艺术展映（非实况）',kind:'travel',collectable:true},()=>{const c=document.createElement('canvas');c.width=W;c.height=H;window.paintWorldScene(c.getContext('2d'),it,env(performance.now()));return c.toDataURL('image/png')})}
function playSfx(kind){
 if(!sfx)return;try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!fxCtx)fxCtx=new C();const ctx=fxCtx;ctx.resume().catch(()=>{});
  const secs=kind===2?.42:kind===1?.28:.16,len=Math.floor(ctx.sampleRate*secs),buffer=ctx.createBuffer(1,len,ctx.sampleRate),raw=buffer.getChannelData(0),r=rng(Date.now()%65536);
  // Non-musical paper/ribbon air & tiny tap: filtered random noise only; no notes/samples.
  for(let i=0;i<len;i++){let t=i/len;const envelope=Math.sin(Math.PI*t)*(1-t);raw[i]=(r()*2-1)*envelope*(kind===1?.55:.33)*(kind===1?(0.55+0.45*Math.sin(97*t)):1)}
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type='bandpass';filter.frequency.value=kind===1?1850:kind===2?820:1350;filter.Q.value=.55;gain.gain.value=.14;source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);source.start();soundCount++
 }catch(_){}
}
function markStage(){document.querySelectorAll('[data-box-step]').forEach(el=>{const n=+el.dataset.boxStep;el.classList.toggle('done',world.stage>n);el.classList.toggle('current',world.stage===n);if(world.stage===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})}
const unwrapNotes=[
 ['拉开金缎带，听听盒子里藏着什么。','沿着纸缝拆开星星包装纸。','窗外下雪了。掀开盒盖，看看这封远方来信。'],
 ['轻拂雪花，解开冰晶封印。','顺着亮线，撕开薄薄的冰晶纸。','雪光从盒缝里漏了出来。打开它吧。'],
 ['拨开松枝，取下小小的花环。','松开翠绿的绒布，让礼物露出来。','枝叶间亮起了星光。看看它带你去哪里。'],
 ['轻摇铃铛，摘下这枚金色挂饰。','拆开糖果纸，里面还有一个小盒子。','铃声停下了。推开盖子，收下今晚的风景。']
];
function show(){
 const it=world.item,p=phases[world.phase],stage=world.stage,v=variants[world.variant];
 $('worldPlace').textContent=it?it.place:v.title;$('worldTitle').textContent=it?it.title:'下一站，未知';
 $('worldAtmosphere').textContent=it?'艺术展映 · '+p.label:['点一下，或轻划礼物','包装松开了','最后一步，打开盒子'][stage];
 $('giftTouch').hidden=!!it;$('giftTouch').setAttribute('aria-label',it?'已揭晓':v.steps[stage]);
 $('worldView').classList.toggle('opened',!!it);
 $('worldView').dataset.gift=v.id;
 $('worldKind').textContent=it?it.type==='自然'?'自然风光':'人文地标':'未揭晓';$('worldIndex').textContent=it?'ART / '+p.label:'CHRISTMAS';
 $('worldNote').textContent=it?it.note:unwrapNotes[world.variant][stage];
 $('worldRandom').textContent=it?'再拆一份礼物':v.steps[stage];
 $('worldRandom').disabled=!nativeReady&&!it&&stage===2;$('giftTouch').disabled=$('worldRandom').disabled;
 $('worldPhasePicker').hidden=!it;$('worldCollect').hidden=!it;$('worldHotspot').hidden=!it;
 document.querySelectorAll('[data-box-step]').forEach((el,n)=>el.textContent='0'+(n+1)+' '+v.steps[n]);markStage();document.querySelectorAll('[data-world-phase]').forEach(b=>{const on=b.dataset.worldPhase===world.phase;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 if(it)syncCollection();paint(performance.now());syncMusic();syncTreeCount()
}
function drawGift(){
 if(!world.active)return;
 dragPreview=0;if(world.item){world.item=null;world.stage=0;world.phase='day';world.lastDraw=null;world.fade=-1;world.burstsAt=-1;world.stepAt=-1;world.variant=(world.variant+1+Math.floor(Math.random()*(variants.length-1)))%variants.length;$('boxFeedback').hidden=true;show();return}
 if(world.stage<2){playSfx(world.stage);world.stage++;world.stepAt=reduced()?-1:performance.now();show();return}
 if(!nativeReady)return;
 // Uniform independent draw, explicitly allows consecutive repeats.
 const item=catalog[Math.floor(Math.random()*catalog.length)];if(!item)return;
 world.old=document.createElement('canvas');world.old.width=W;world.old.height=H;world.old.getContext('2d').drawImage($('worldArt'),0,0);
 world.item=item;world.stage=3;world.fade=reduced()?-1:performance.now();world.burstsAt=reduced()?-1:performance.now();
 let entry=world.discovered.find(x=>x.id===item.id),isNew=!entry;
 if(isNew){entry={id:item.id,count:1};world.discovered.push(entry)}else entry.count=Math.min(9999,entry.count+1);
 world.lastDraw={id:item.id,isNew,count:entry.count};saveTree();playSfx(2);
 $('boxFeedback').textContent=isNew?'✦ 新风景已挂上圣诞树！'+item.title+' · 已发现 '+world.discovered.length+' / '+catalog.length:'✧ 再次遇见 '+item.title+' · 第 '+entry.count+' 次；仍可随时回看';$('boxFeedback').hidden=false;show()
}
const positions=[[104,67],[138,67],[83,104],[120,103],[157,104],[64,142],[101,144],[139,144],[176,142],[48,183],[96,185],[150,185]];
// The three little chimes are independent of the twelve discovered landscapes on each tree.
const bellPalette=[
 {name:'金铃',x:60,y:65,hz:781,colors:['#905332','#df892e','#ffc159','#fff19d']},
 {name:'银铃',x:181,y:65,hz:1049,colors:['#486980','#78a8c0','#bddce1','#f8fcde']},
 {name:'红铃',x:196,y:184,hz:931,colors:['#713843','#b54442','#ec7650','#ffdc83']}
];
let bellsHeard=0,bellRings=0,bellSounds=0,treeCelebrations=0,twinkleFrame=0;
function bellSprite(c,bell){
 const g=c.getContext('2d'),[rim,shade,base,shine]=bell.colors;
 g.imageSmoothingEnabled=false;
 oval(g,13,6,3,4,rim);oval(g,13,6,2,3,shine);oval(g,13,6,1,2,rim);
 oval(g,13,23,3,3,rim);oval(g,13,23,2,2,base);
 polygon(g,[[2,22],[2,19],[5,16],[6,10],[9,7],[15,7],[19,10],[20,16],[23,19],[23,22]],rim);
 polygon(g,[[4,20],[7,16],[7,11],[10,8],[15,8],[18,11],[19,17],[22,20]],shade);
 polygon(g,[[5,19],[8,15],[8,11],[11,8],[14,8],[16,12],[16,16],[19,19]],base);
 box(g,9,11,2,4,shine);box(g,8,15,2,2,shine);box(g,3,19,20,2,shine);box(g,4,21,18,1,base);
 polygon(g,[[13,6],[7,2],[5,2],[5,7],[10,8],[13,6],[21,8],[21,2],[18,2]],bell.name==='红铃'?'#367654':'#b9443c');
 box(g,11,4,4,4,'#ffb94d');box(g,11,4,3,1,'#ffe6ad')
}
function chime(bell){
 if(!sfx)return;
 const C=window.AudioContext||window.webkitAudioContext;
 if(!C){$('treeChimeStatus').textContent='此设备暂不支持铃声，灯光仍可点亮。';return}
 if(!fxCtx)fxCtx=new C();
 const ctx=fxCtx,at=ctx.currentTime;
 ctx.resume().catch(()=>{$('treeChimeStatus').textContent='当前设备未开启音频，灯光仍可点亮。'});
 // One inharmonic strike per gesture, with a brief brass attack and a soft tail.
 const modes=[[1,.072,1.09],[1.006,.023,.8],[2.013,.031,.46],[2.76,.016,.25],[4.17,.009,.19],[5.43,.004,.09]];
 for(const [ratio,level,seconds] of modes){
  const wave=ctx.createOscillator(),env=ctx.createGain();
  wave.type='sine';wave.frequency.value=bell.hz*ratio;
  env.gain.setValueAtTime(.00001,at);env.gain.exponentialRampToValueAtTime(level,at+.005);
  env.gain.exponentialRampToValueAtTime(.00001,at+seconds);
  wave.connect(env);env.connect(ctx.destination);wave.start(at);wave.stop(at+seconds+.015);
  wave.onended=()=>{wave.disconnect();env.disconnect()}
 }
 bellSounds++;soundCount++
}
function treeSparkles(bell,all){
 const surface=$('treeSparkles'),g=surface.getContext('2d'),time=performance.now();
 cancelAnimationFrame(twinkleFrame);g.clearRect(0,0,240,250);
 if(reduced())return;
 const r=rng(3308+bellRings),stars=Array.from({length:all?80:13},()=>[r(),r(),r(),r()]);
 function frame(t){
  const q=(t-time)/(all?1680:570);g.clearRect(0,0,240,250);
  if(q>=1||$('treeVeil').hidden||reduced())return;
  for(const [a,b,d,f] of stars){
   let x,y;
   if(all){x=a*240+Math.sin(q*5+d*9)*5;y=(q*272-b*105)*(1+d*.34)}
   else{x=bell.x+Math.cos(a*6.28)*(9+q*(15+25*b));y=bell.y+Math.sin(a*6.28)*(9+q*(16+19*b))+q*q*12}
   g.globalAlpha=Math.min(1,(1-q)*3)*(.65+.35*Math.sin(f*34+t*.014));
   box(g,x,y,1+d*2,1+d*2,d>.4?'#ffe37d':'#fff6d2');
   if(f>.82){box(g,x-2,y,6,1,'#fff6ca');box(g,x,y-2,1,6,'#fff6ca')}
  }
  g.globalAlpha=1;twinkleFrame=requestAnimationFrame(frame)
 }
 twinkleFrame=requestAnimationFrame(frame)
}
function ringBell(i,button){
 const bell=bellPalette[i];bellRings++;
 if(bellsHeard===7){
  bellsHeard=0;$('treePicture').classList.remove('starry');
  document.querySelectorAll('.treeBell').forEach(b=>b.classList.remove('lit'))
 }
 bellsHeard|=1<<i;button.classList.add('lit');const all=bellsHeard===7;
 button.classList.remove('ringing');void button.offsetWidth;button.classList.add('ringing');
 $('treeChimeStatus').textContent=all?'星星亮了，圣诞快乐！':bell.name+'亮了'+(sfx?'。':' · 已静音');
 if(all){treeCelebrations++;$('treePicture').classList.add('starry')}
 treeSparkles(bell,all);try{chime(bell)}catch(_){$('treeChimeStatus').textContent=all?'星星亮了，圣诞快乐！':'铃铛已点亮；当前设备音频不可用。'}
}
function setupBells(){
 bellPalette.forEach((bell,i)=>{
  const b=document.createElement('button'),icon=document.createElement('canvas');
  b.type='button';b.className='treeBell';b.style.left=bell.x/240*100+'%';b.style.top=bell.y/250*100+'%';
  b.title='轻敲'+bell.name;b.setAttribute('aria-label',b.title);
  icon.width=26;icon.height=28;icon.setAttribute('aria-hidden','true');bellSprite(icon,bell);
  b.appendChild(icon);b.onclick=()=>ringBell(i,b);$('treeBells').appendChild(b)
 })
}
const miniature=new Map();
function ornamentArt(item){
 if(!miniature.has(item.id)){
  const c=document.createElement('canvas');c.width=W;c.height=H;
  window.paintWorldScene(c.getContext('2d'),item,{...env(0),...phases.day,hour:12,day:1,dusk:0,t:0});
  const icon=document.createElement('canvas');icon.width=icon.height=48;
  const g=icon.getContext('2d');g.imageSmoothingEnabled=false;
  const x=Math.max(0,Math.min(80,item.spot[0]-80));
  g.drawImage(c,x,53,160,160,0,0,48,48);
  miniature.set(item.id,icon.toDataURL())
 }
 return miniature.get(item.id)
}
const ornamentColors=['#d4ae65','#c66e58','#83b5a3','#e2d5a7','#87a5c0','#d29574'];
function treeArt(page){
 const g=$('treeArt').getContext('2d');g.imageSmoothingEnabled=false;snowScene(g,0,250);
 const r=rng(2043+page*715),lights=['#ff9872','#ffda81','#c0f3ce','#fbc5ac'];
 for(let i=0;i<75;i++){let x=r()*240,y=r()*195;box(g,x,y,1,1,i%2?'#b9dada':'#fff4b4')}
 oval(g,119,224,77,9,'#98afa8');box(g,109,193,22,30,'#513836');box(g,111,203,13,20,'#90624b');
 // Branches and frost follow the four hanging rails, including on an empty tree.
 for(let i=0;i<5;i++){
  let top=19+i*31,width=29+i*15,hem=top+67;
  polygon(g,[[120,top],[120-width*.52,hem-23],[120-width,hem-3],[120-width*.82,hem-4],[120-width*.86,hem+1],[120,hem+5],[120+width*.85,hem+1],[120+width*.8,hem-5],[120+width,hem-3],[120+width*.57,hem-24]],'#133d39');
  for(let s of [-1,1]){
   for(let j=0;j<8;j++){
    const h=j*6.75,x=120+s*width*(.16+j*.107),y=top+12+h,w=width*.3;
    polygon(g,[[120,y-10],[x-s*w*.34,y-6],[x,y+2],[x-s*w*.5,y-1],[x-s*w*.3,y+5],[120,y+7]],s===1?'#29624f':'#34715a');
    stroke(g,120,y-6,x,y+2,j%2?'#50886a':'#3d795f',2);
    for(let k=0;k<9;k++){let p=r();box(g,120+(x-120)*p,y-6+8*p+r()*4,1+r()*3,1,k%3?'#679472':'#b4c69c')}
    if(j%3===0){stroke(g,x-s*7,y-2,x,y+2,'#afd1be',2);box(g,x-s*5,y,4,1,'#e6e8d1')}
   }
  }
  const a=width*.78;
  for(let j=0;j<=a*2;j++){
   let x=120-a+j,y=hem-19+Math.sin(j/(2*a)*Math.PI)*12;
   box(g,x,y,1,1,'#bc9459');
   if(j%10===3){let color=lights[(i+j)%4];g.globalAlpha=.2;oval(g,x,y+2,4,4,color);g.globalAlpha=1;box(g,x-1,y+1,3,3,color);box(g,x,y+1,1,2,'#fff5c4')}
  }
 }
 for(let n=16;n>=7;n-=3){g.globalAlpha=.09;oval(g,120,17,n,n,'#ffca70')}g.globalAlpha=1;
 for(let [u,v,z,w] of [[98,46,60,51],[142,46,181,51],[175,155,196,170]]){
  const span=Math.abs(z-u),side=Math.sign(z-u);
  for(let j=0;j<span;j++){
   const y=v+(w-v)*j/span+Math.sin(j/span*Math.PI)*4;
   box(g,u+j*side,y,1,1,'#cead6d');if(j%9===5)box(g,u+j*side,y,2,2,'#ffea9d')
  }
  box(g,z,w,1,5,'#e5cc79')
 }
 const tips=[];for(let n=0;n<10;n++){let angle=-Math.PI/2+n*Math.PI/5,rad=n%2?5:11;tips.push([120+Math.cos(angle)*rad,17+Math.sin(angle)*rad])}
 polygon(g,tips,'#ffc957');star(g,119,17,'#ffea94');
 for(let [x,y,w,c] of [[65,219,22,'#b14b43'],[90,227,18,'#497b87'],[140,224,21,'#925367'],[161,220,19,'#a44b3b'],[124,231,14,'#5b826b']]){
  box(g,x,y-w*.7,w,w*.7,c);box(g,x-1,y-w*.7,w+2,3,'#e5ac59');box(g,x+w*.45,y-w*.7,3,w*.7,'#ffe09a');
  stroke(g,x+w*.5,y-w*.7,x+w*.24,y-w*.95,'#ffd173',2);stroke(g,x+w*.5,y-w*.7,x+w*.77,y-w*.96,'#ffd173',2)
 }
 for(let i=0;i<87;i++)box(g,r()*240,229+r()*20,1+r()*3,1,i%3?'#b8ccbf':'#edf0dc')
}
function renderTree(){
 const all=world.discovered,pages=Math.max(1,Math.ceil(all.length/CAPACITY));world.treePage=Math.max(0,Math.min(world.treePage,pages-1));const page=world.treePage,items=all.slice(page*CAPACITY,(page+1)*CAPACITY);
 $('treePrev').disabled=page===0;$('treeNext').disabled=page>=pages-1;
 $('treePage').textContent='第 '+(page+1)+' / '+pages+' 棵 · '+items.length+'/12 枚';treeArt(page);
 const wrap=$('ornaments'),legend=$('treeLegend');wrap.textContent='';legend.textContent='';
 for(let i=0;i<positions.length;i++){const entry=items[i],spot=positions[i];if(!entry){let stub=document.createElement('span');stub.className='ornamentEmpty';stub.style.left=spot[0]/W*100+'%';stub.style.top=spot[1]/250*100+'%';stub.setAttribute('aria-hidden','true');wrap.appendChild(stub);continue}
  const item=find(entry.id);if(!item)continue;let button=document.createElement('button');button.className='ornament';button.style.left=spot[0]/W*100+'%';button.style.top=spot[1]/250*100+'%';button.style.setProperty('--ball',ornamentColors[(page*CAPACITY+i)%ornamentColors.length]);const picture=document.createElement('img');picture.alt='';picture.src=ornamentArt(item);button.appendChild(picture);button.title=item.title+' · '+item.place;button.setAttribute('aria-label','回看 '+item.title+'，'+entry.count+'次遇见');button.onclick=()=>revisit(item);wrap.appendChild(button);
  let link=document.createElement('button');link.className='treeLandmark';link.textContent=item.title+(entry.count>1?' ×'+entry.count:'');link.onclick=()=>revisit(item);legend.appendChild(link)
 }
 if(!items.length){let p=document.createElement('p');p.textContent='第一枚挂饰在尚未拆开的圣诞礼物里。';legend.appendChild(p)}
}
function openTree(){oldFocus=document.activeElement;world.treePage=Math.max(0,Math.ceil(world.discovered.length/CAPACITY)-1);$('treeVeil').hidden=false;renderTree();$('treeClose').focus()}
function closeTree(){if($('treeVeil').hidden)return;cancelAnimationFrame(twinkleFrame);$('treeSparkles').getContext('2d').clearRect(0,0,240,250);$('treeVeil').hidden=true;if(oldFocus&&oldFocus.focus)oldFocus.focus()}
function revisit(item){if(!world.discovered.some(x=>x.id===item.id))return;closeTree();world.item=item;world.stage=3;world.phase='day';world.fade=-1;world.burstsAt=-1;world.lastDraw=null;$('boxFeedback').textContent='✦ 从你的圣诞树回看 '+item.title;$('boxFeedback').hidden=false;show();window.scrollTo(0,0)}
function syncMusic(){if(!world.active||!window.weatherAudio)return;const a=weatherAudio.state(),mode=$('worldMusicMode'),b=$('worldMusicToggle');b.textContent=a.enabled?'暂停':a.requested?'恢复':'开启';b.setAttribute('aria-pressed',String(!!a.enabled));mode.textContent=a.message||(a.enabled?(a.track||'圣诞专辑')+(a.fading||a.modeTransition?' · 淡入淡出':''):'随机播放 · '+(a.christmasCount??a.trackCount??0)+' 首');const v=$('worldMusicVolume');if(v){v.value=a.volume;v.style.setProperty('--pct',a.volume+'%');$('worldMusicPercent').textContent=a.volume+'%'}}
function syncSound(){const b=$('sfxToggle');b.textContent=sfx?'音效开':'音效关';b.setAttribute('aria-pressed',String(sfx));b.title='礼物音效与背景音乐独立'}
window.worldTravel={activate(on){world.active=!!on;if(on){world.last=0;show()}else{world.fade=-1;dragPreview=0;closeTree()}},connectNative,nativeResponse,state:()=>({active:world.active,revealed:!!world.item,id:world.item&&world.item.id,phase:world.phase,stage:world.stage,variant:variants[world.variant].id,variantCount:variants.length,kind:'art-preview',draw:world.lastDraw,discovered:world.discovered.map(x=>Object.assign({},x)),unique:world.discovered.length,total:catalog.length,treePage:world.treePage,treeCapacity:CAPACITY,sfx,soundCount,bellRings,bellSounds,bellsHeard,treeCelebrations,sfxRunning:!!(fxCtx&&fxCtx.state==='running'),persistent,nativeReady,reduced:reduced()})};
function tick(t){if(world.active&&!document.hidden&&!reduced()&&$('treeVeil').hidden&&$('postcardVeil').hidden&&t-world.last>(world.fade>=0||world.burstsAt>=0||world.stepAt>=0||(window.postcards&&postcards.animating())?33:120)){world.last=t;paint(t)}requestAnimationFrame(tick)}
document.addEventListener('DOMContentLoaded',()=>{
 $('worldRandom').onclick=()=>{drawGift();if($('worldRandom').getBoundingClientRect().top<0)window.scrollTo(0,0)};
 // Tap / swipe / keyboard all advance exactly one seal. Horizontal dragging previews the ribbon.
 const touch=$('giftTouch');let origin=null,ignoreClick=false;
 touch.onpointerdown=ev=>{
  if(!ev.isPrimary||ev.button!==0||world.item)return;
  origin={x:ev.clientX,y:ev.clientY,id:ev.pointerId,stage:world.stage};
  ignoreClick=false;touch.setPointerCapture(ev.pointerId)
 };
 touch.onpointermove=ev=>{
  if(!origin||ev.pointerId!==origin.id)return;
  const dist=Math.hypot(ev.clientX-origin.x,ev.clientY-origin.y);
  if(dist>7)ignoreClick=true;
  if(!reduced()&&ignoreClick){dragPreview=Math.min(.83,dist/Math.max(94,touch.clientWidth*.45));paint(performance.now())}
 };
 touch.onpointerup=ev=>{
  if(!origin||origin.id!==ev.pointerId)return;
  const dist=Math.hypot(ev.clientX-origin.x,ev.clientY-origin.y),stage=origin.stage;
  origin=null;dragPreview=0;
  if(dist>=24&&stage===world.stage){ignoreClick=true;drawGift()}else paint(performance.now())
 };
 touch.onpointercancel=()=>{origin=null;dragPreview=0;paint(performance.now())};
 touch.onclick=ev=>{if(!world.item&&(!ignoreClick||ev.detail===0))drawGift();ignoreClick=false};

 $('sfxToggle').onclick=()=>{sfx=!sfx;try{localStorage.setItem(SFXKEY,sfx?'on':'off')}catch(_){}syncSound();if(sfx)playSfx(0)};
 document.querySelectorAll('[data-world-phase]').forEach(b=>b.onclick=()=>{if(world.item){world.phase=b.dataset.worldPhase;show()}});
 $('worldMusicToggle').onclick=()=>{$('musicToggle').click();syncMusic()};$('worldMusicVolume').oninput=e=>{const v=$('musicVolume');v.value=e.target.value;v.dispatchEvent(new Event('input'));syncMusic()};
 $('worldCollectBtn').onclick=()=>{if(world.item&&window.postcards)postcards.collect()};
 $('treeOpen').onclick=openTree;$('treeClose').onclick=closeTree;$('treePrev').onclick=()=>{world.treePage--;renderTree()};$('treeNext').onclick=()=>{world.treePage++;renderTree()};$('treeVeil').onclick=e=>{if(e.target===$('treeVeil'))closeTree()};
 document.addEventListener('keydown',e=>{if($('treeVeil').hidden)return;if(e.key==='Escape'){e.preventDefault();closeTree();return}if(e.key==='Tab'){let b=[...$('treePanel').querySelectorAll('button:not([disabled])')];if(e.shiftKey&&document.activeElement===b[0]){e.preventDefault();b[b.length-1].focus()}else if(!e.shiftKey&&document.activeElement===b[b.length-1]){e.preventDefault();b[0].focus()}}});
 setupBells();syncSound();syncTreeCount();setInterval(syncMusic,350);requestAnimationFrame(tick)
})
})();
