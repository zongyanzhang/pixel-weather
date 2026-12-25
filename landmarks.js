/* Original, hand-authored pixel interpretations; architecture references in README.
 * No photographs, remote assets or traced pixel sprites. Coordinates prevent
 * same-name places (e.g. London, Ontario) from borrowing another city's landmark. */
(function(){
'use strict';
const W=240,H=220,R=Math.round,F=Math.floor,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const registry=[
 ['hefei','合肥 · 清风阁',31.82,117.23,45,['合肥','hefei','hofei']],
 ['ningde','宁德 · 如意宝塔',26.67,119.55,42,['宁德','寧德','ningde']],
 ['shanghai','上海 · 东方明珠',31.23,121.47,65,['上海','shanghai']],
 ['beijing','北京 · 祈年殿',39.90,116.41,65,['北京','beijing','peking']],
 ['hangzhou','杭州 · 雷峰塔',30.27,120.15,48,['杭州','hangzhou','hangchow']],
 ['london','伦敦 · 大本钟',51.51,-0.13,48,['伦敦','倫敦','london']],
 ['paris','巴黎 · 埃菲尔铁塔',48.85,2.35,38,['巴黎','paris']],
 ['newyork','纽约 · 自由女神像',40.71,-74.01,48,['纽约','紐約','newyork','nyc']],
 ['tokyo','东京 · 东京塔',35.68,139.69,48,['东京','東京','tokyo','tōkyō']]
];
function lookup(city){
 if(!city||!Number.isFinite(+city.lat)||!Number.isFinite(+city.lon))return null;
 const text=String((city.name||'')+' '+(city.source==='location'?(city.region||''):'')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.\-_]/g,'');
 for(const [id,label,y,x,r,aliases] of registry){
  const a=(+city.lat-y)*111.2,b=(+city.lon-x)*111.2*Math.cos(y*Math.PI/180);
  if(Math.hypot(a,b)<=r&&aliases.some(n=>text.includes(n.normalize('NFD').replace(/[\u0300-\u036f]/g,''))))return {id,label};
 }return null
}
window.landmarkFor=lookup;
const rgb=v=>[(v>>16)&255,(v>>8)&255,v&255], mix=(a,b,k)=>a.map((v,i)=>R(v+(b[i]-v)*clamp(k)));
function painter(g,e,seed){
 const sx=n=>Math.round(n);
 let s=seed>>>0;const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const tone=(d,n,tw)=>{
  const day=rgb(d),night=rgb(n),sun=tw===undefined?mix(day,[230,139,90],.24):rgb(tw);
  let a=mix(night,day,e.day);a=mix(a,sun,e.dusk*.58);a=mix(a,mix([54,65,82],[127,145,150],e.day),e.rain*.21);
  return 'rgb('+a.join(',')+')'
 };
 const rect=(x,y,w,h,c)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(sx(x),sx(y),Math.max(1,sx(w)),Math.max(1,sx(h)))};
 function line(x,y,u,v,c,w=1){const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)}
 function poly(points,c){if(!points.length)return;for(let y=Math.max(0,F(Math.min(...points.map(p=>p[1]))));y<=Math.min(H-1,Math.ceil(Math.max(...points.map(p=>p[1]))));y++){
  let xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let a=points[i],b=points[j];if((a[1]>y)!=(b[1]>y))xs.push(R(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])))}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,c);
 }}
 function oval(x,y,rx,ry,c){if(rx<=0||ry<=0)return;for(let v=-R(ry);v<=R(ry);v++){const q=Math.sqrt(Math.max(0,1-v*v/(ry*ry))),r=R(rx*q);rect(x-r,y+v,2*r+1,1,c)}}
 const cold=tone(0x93aeac,0x3a4e65),haze=tone(0xa2b6ae,0x354964),light=tone(0xe1d8bc,0x7a7a87),rock=tone(0x89968a,0x3c4d5c);
 const grass=tone(0x748d5d,0x324e48),leaf=tone(0x557969,0x244144),shade=tone(0x304f4f,0x142a36),gold=tone(0xf1d398,0xffcd6d,0xf6b876);
 const water=tone(0x659a9e,0x263f5e),waterShade=tone(0x457f86,0x21364f),foam=tone(0xb4cec5,0x597a92);
 function hills(y,amp,colors,phase=0){colors.forEach((c,k)=>{let pts=[[0,220]];for(let x=0;x<=240;x+=3)pts.push([x,y+k*9+(amp-k*2)*Math.cos(x/(24+k*7)+phase+k*.8)+3*Math.sin(x/7+k)]);pts.push([240,220]);poly(pts,c)})}
 function tree(x,y,h,kind=0){
  const dark=shade,mid=leaf,bright=grass;
  rect(x-1,y-h*.65,2,h*.7,tone(0x665a46,0x292f36));
  if(kind===1){for(let i=0;i<5;i++){let w=h*(.18+i*.045),a=y-h+i*h*.12;poly([[x,a],[x+w,a+h*.34],[x+1,a+h*.31],[x-w,a+h*.35]],mid);line(x-w*.85,a+h*.33,x,a+2,dark)}}
  else {for(let j=0;j<9;j++){const a=rand()*6.283,rr=rand()*h*.24,xx=x+Math.cos(a)*rr,yy=y-h*.7+Math.sin(a)*rr*.8;oval(xx,yy,h*.18+rand()*2,h*.11+rand()*2,dark)}
   for(let j=0;j<35;j++){let xx=x+(rand()-.5)*h*.65,yy=y-h*.78+(rand()-.5)*h*.43;rect(xx,yy,1+rand()*3,1,rand()>.45?mid:bright)}}
 }
 function blocks(y,min,max,count,depth=1,exclude=null){
  const far=depth===0?[haze,cold,tone(0x839eaa,0x34465f)]:[tone(0x8b9d9d,0x31455d),tone(0xc4c0ac,0x46566b),tone(0x748f9c,0x233750),tone(0xa7b1aa,0x3c495f)];
  for(let i=0;i<count;i++){let x=F(i*W/count-7+rand()*8),w=5+F(rand()*13),h=R(min+rand()*(max-min));if(exclude&&x+w>exclude[0]&&x<exclude[1])continue;let top=y-h;
   rect(x,top,w,h,far[i%far.length]);rect(x+w-3,top,3,h,depth?shade:cold);rect(x,top,w,1,light);
   if(i%4===0){rect(x+w/2,top-4,1,4,depth?shade:cold);if(e.day<.32)rect(x+w/2,top-4,1,1,gold)}
   for(let yy=top+3;yy<y-2;yy+=5)for(let xx=x+2;xx<x+w-3;xx+=4){
    rect(xx,yy,1+(depth?1:0),2,e.day<.45&&rand()>.58?gold:depth?rock:cold)
   }
  }
 }
 function river(y,kind=0){
  rect(0,y,W,H-y,water);rect(0,y,W,2,waterShade);
  for(let i=0;i<380;i++){let x=rand()*W,v=y+rand()*(H-y);let w=1+rand()*(3+(v-y)*.12);rect(x,v,w,1,rand()>.54?foam:waterShade)}
  if(kind===1){for(let i=0;i<18;i++)rect(40+(rand()-.2)*120,y+rand()*(H-y),1+rand()*4,1,tone(0xf1d5a2,0x817380))}
 }
 function quay(y,x1=0,x2=W){rect(x1,y,x2-x1,5,rock);rect(x1,y,x2-x1,1,light);for(let x=x1+2;x<x2;x+=7){rect(x,y+2,3,2,shade);rect(x,y-2,1,4,light)}}
 function skiff(x,y,c=light){poly([[x-11,y],[x+11,y],[x+7,y+3],[x-8,y+3]],shade);rect(x-8,y-1,17,1,c);rect(x,y-6,1,6,shade);poly([[x,y-6],[x-6,y-1],[x,y-1]],c)}
 function bridge(x,y,w,arches,ink=rock){rect(x,y,w,3,light);rect(x,y+3,w,6,ink);for(let i=0;i<arches;i++){const a=x+(i+.5)*w/arches;oval(a,y+8,w/arches*.29,3,waterShade);rect(a-w/arches*.29,y+8,w/arches*.58,2,water)}for(let x1=x+2;x1<x+w;x1+=4)rect(x1,y-2,1,3,light)}
 function towerBase(cx,y,w,levels=3,c=light){for(let i=0;i<levels;i++){rect(cx-w/2-i*2,y+i*3,w+i*4,3,i%2?rock:c);line(cx-w/2-i*2,y+i*3,cx+w/2+i*2,y+i*3,c)}}
 function roof(cx,y,w,h,roofColor,edge){
  poly([[cx-w/2,y+h-1],[cx-w*.33,y+h-4],[cx-w*.16,y+2],[cx-w*.08,y],[cx+w*.08,y],[cx+w*.16,y+2],[cx+w*.33,y+h-4],[cx+w/2,y+h-1],[cx+w*.42,y+h+2],[cx-w*.42,y+h+2]],roofColor);
  line(cx-w/2,y+h-1,cx-w*.42,y+h+2,edge);rect(cx-w*.42,y+h+1,w*.84,1,edge);
  line(cx-w*.15,y+2,cx-w*.34,y+h,edge);line(cx+w*.11,y+1,cx+w*.31,y+h-1,edge)
 }
 function pagoda(cx,base,levels,baseW,story,roofH,colors){
  const [wall,wood,rooftop,edge]=colors;towerBase(cx,base,baseW+7,2,light);
  for(let j=0;j<levels;j++){
   const w=baseW*(1-j*.055),y=base-(j+1)*story;
   rect(cx-w*.35,y+roofH,w*.7,story-roofH,wall);rect(cx-w*.33,y+roofH+1,w*.66,story-roofH-2,wood);
   const win=e.day<.47?gold:shade;for(let i=-2;i<=2;i++){let xx=cx+i*w*.12;rect(xx-1,y+roofH+2,2,story-roofH-3,win);rect(xx+1,y+roofH+1,1,story-roofH-1,wall)}
   rect(cx-w*.44,y+story-1,w*.88,1,edge);
   roof(cx,y,w,roofH,rooftop,edge)
  }
  let top=base-levels*story;rect(cx-1,top-5,3,5,edge);rect(cx,top-8,1,3,gold)
 }
 function latticeTower(x,base,h,japan){
  const metal=japan?tone(0xd1553e,0x9b4747):tone(0x8c7860,0x87705d),lit=japan?tone(0xf6e6cc,0xdaad91):tone(0xbda68a,0xe0ad64),dark=tone(0x554b44,0x513b43);
  // Tapering curved legs, two observation decks, repeating X-shaped struts.
  function span(v){return japan?(2+31*Math.pow(v,1.32)):(2+31*Math.pow(v,2.0))}
  for(let i=0;i<h;i++){let v=i/h,y=base-h+i,w=span(v),n=1+F(v*3),c=japan?(F(i/12)%2===0?metal:lit):(e.day<.34?lit:metal);
    rect(x-w,y,n,1,c);rect(x+w-n,y,n,1,c);}
  for(let i=10;i<h-2;i+=9){let y=base-h+i,w=span(i/h),ww=span((i+9)/h),c=japan?(F(i/12)%2===0?metal:lit):(e.day<.42?lit:metal);
   line(x-w+1,y,x+ww-1,y+9,c);line(x+w-1,y,x-ww+1,y+9,c);
   if(i%18===1)rect(x-w,y,w*2+1,1,dark)
  }
  const decks=japan?[.32,.64]:[.46,.77];
  decks.forEach(v=>{let y=base-h+v*h,w=span(v)+5;rect(x-w,y-2,w*2,5,dark);rect(x-w+1,y-1,w*2-2,2,lit);for(let xx=x-w+2;xx<x+w-1;xx+=3)rect(xx,y-1,1,2,e.day<.4?gold:dark);rect(x-w-1,y+3,w*2+2,1,lit)});
  rect(x-1,base-h-9,2,10,japan?metal:lit);rect(x,base-h-11,1,3,gold);
  if(!japan){for(let i=0;i<=20;i++){let xx=x-20+i*2,yy=base-3-R(18*Math.sqrt(Math.max(0,1-(i-10)**2/100)));rect(xx,yy,2,2,e.day<.42?lit:metal)}}
 }
 return {rand,tone,rect,line,poly,oval,hills,tree,blocks,river,quay,skiff,bridge,towerBase,roof,pagoda,latticeTower,grass,leaf,shade,gold,water,rock,light,cold,haze,foam,waterShade};
}
function ancient(g,e,id){
 const p=painter(g,e,13913+id.length),{rand,tone,rect,line,poly,oval,hills,tree,blocks,river,quay,skiff,bridge,towerBase,roof,pagoda,light,rock,shade,leaf,grass,water,gold}=p;
 const wood=tone(0x8b4d39,0x563641),wall=tone(0xe0d7ba,0x6a6773),tile=tone(0x675d54,0x253947),edge=tone(0xd4a66f,0x825c48);
 if(id==='beijing'){
  // The Hall of Prayer for Good Harvests: three blue round tiered roofs.
  hills(137,4,[tone(0xa4b5a7,0x3e5062),tone(0x849c87,0x2c4655)]);
  for(let i=0;i<32;i++){let x=i*8-4,y=154+rand()*6;if(x<72||x>174)tree(x,y,18+rand()*23,1)}
  rect(0,155,240,65,tone(0xa5a291,0x49525c));poly([[105,155],[142,155],[214,220],[30,220]],wall);
  for(let y=166;y<220;y+=7)line(30+(220-y),y,210-(220-y),y,rock);
  towerBase(122,151,108,3,wall);towerBase(122,144,91,2,wall);towerBase(122,138,76,2,wall);
  for(let i=0;i<30;i++){let x=69+i*3;rect(x,151,1,5,light);rect(x,149,1,2,wall)}
  const blue=tone(0x315f86,0x29405f),blueEdge=tone(0x77a0b5,0x6386a3),red=tone(0xac5339,0x784b43);
  oval(122,137,34,5,rock);rect(91,113,62,25,red);for(let x=94;x<152;x+=6){rect(x,116,3,20,e.day<.4?gold:shade);rect(x-1,113,2,25,wood)}
  [[122,99,84,14],[122,81,67,15],[122,62,52,17]].forEach(([x,y,w,h],i)=>{
   rect(x-w*.27,y+h*.25,w*.54,h*.7,red);
   poly([[x,y],[x-w*.13,y+3],[x-w*.22,y+8],[x-w*.33,y+h-4],[x-w*.50,y+h],[x-w*.34,y+h+3],[x+w*.34,y+h+3],[x+w*.50,y+h],[x+w*.33,y+h-4],[x+w*.22,y+8],[x+w*.13,y+3]],blue);
   for(let z=-3;z<=3;z++)line(x+z*2,y+3,x+z*w*.11,y+h,blueEdge);
   oval(x,y+h+1,w*.45,1.5,blueEdge);rect(x-w*.34,y+h+3,w*.68,1,gold);
  });oval(122,58,2,4,gold);rect(122,53,1,3,gold);
  const paving=tone(0x949383,0x354656),rim=tone(0xaba795,0x65727a);
  for(let y=161;y<220;y+=6){let left=105-(y-155)*1.09,right=142+(y-155)*1.1;
   for(let x=3+(y%12);x<240;x+=12){if(x<left-2||x>right+2){rect(x,y,1,5,paving);rect(x,y+5,10,1,paving)}}
   rect(left,y,2,2,rim);rect(right,y,2,2,rim)}
  // Symmetric ceremonial stone lanterns and subtle marble step edges.
  for(const x of [69,178]){rect(x,159,7,3,rock);rect(x+2,151,3,9,wall);rect(x,145,7,5,light);rect(x+2,146,3,3,shade);poly([[x-2,144],[x+3,140],[x+8,144]],rock)}
  for(let i=0;i<85;i++){let x=rand()*240,y=159+rand()*59;if(x<72||x>171)rect(x,y,1+rand()*2,1,i%4?paving:rim)}
  for(let x=98;x<147;x+=6){rect(x,114,2,2,gold);rect(x+2,129,1,3,wall)}
 }else{
  hills(id==='ningde'?112:122,11,[tone(0x86a3a2,0x455974),tone(0x688e77,0x334d58),tone(0x6c9074,0x2e4b4e)],id==='hangzhou'?2:0);
  if(id==='hefei')blocks(139,17,42,19,0,[82,183]);
  const waterY=156;river(waterY,1);
  if(id==='ningde'){
   poly([[48,155],[56,143],[69,129],[87,122],[106,109],[119,112],[139,99],[156,106],[178,126],[199,141],[211,155]],leaf);
   for(let i=0;i<72;i++){let x=57+rand()*145,y=142+5*Math.sin(x/11)+rand()*14;tree(x,y,10+rand()*14,1)}
   // Nine-storey Ruyi Pagoda on the ridge.
   pagoda(143,105,9,31,7.5,3,[wall,wood,tile,edge]);blocks(153,9,25,16,1,[115,169]);
   quay(153,0,100);quay(153,185,240);skiff(54,189);skiff(198,176);
  }else if(id==='hangzhou'){
   poly([[70,154],[85,141],[103,129],[121,123],[139,118],[161,126],[179,131],[201,146],[212,156]],leaf);
   for(let i=0;i<52;i++){let x=82+rand()*124,y=139+Math.sin(x/14)*6+rand()*15;tree(x,y,12+rand()*17)}
   // Broad base, copper-red pillars and five outward-rising main eaves.
   pagoda(147,126,5,48,13,6,[wall,wood,tone(0x705a49,0x343d48),edge]);towerBase(147,128,54,3,rock);
   for(const x of [45,58,72]){rect(x,182,2,8,rock);oval(x,180,3,3,light);rect(x-3,177,6,1,rock)}
   skiff(108,189);skiff(206,166)
  }else{
   poly([[42,153],[55,147],[89,145],[108,139],[131,135],[156,137],[180,143],[198,152],[200,157],[35,157]],leaf);
   for(let i=0;i<30;i++){let x=42+rand()*157,y=150+rand()*7;tree(x,y,10+rand()*13)}
   // Song-style Qingfeng Pavilion: five conspicuous eaves, pale walls, chestnut lattice.
   pagoda(128,142,5,49,15,7,[wall,wood,tile,edge]);towerBase(128,143,57,2,wall);
   bridge(24,155,69,5,rock);skiff(198,183);skiff(55,199)
  }
  for(let x of [8,21,226,238])tree(x,205+rand()*13,29+rand()*18)
 }
}
function modern(g,e,id){
 const p=painter(g,e,97113+id.length),{rand,tone,rect,line,poly,oval,hills,tree,blocks,river,quay,skiff,bridge,towerBase,latticeTower,light,rock,shade,grass,leaf,water,gold,cold,haze}=p;
 const steel=tone(0x9fb9be,0x506680),shadow=tone(0x557686,0x20374e),sand=tone(0xd0b991,0x737382),warm=tone(0xbe9f70,0x76624e);
 if(id==='shanghai'){
  blocks(147,23,62,24,0);blocks(153,18,49,22,1,[71,209]);river(157,1);
  // The trio of Lujiazui towers: a tapering, twisting Shanghai Tower;
  // the bottle-opener-shaped World Financial Center; Jin Mao stepped crown.
  poly([[170,150],[165,69],[169,52],[178,45],[187,47],[192,59],[195,150]],steel);
  poly([[183,150],[177,53],[187,47],[192,59],[195,150]],shadow);
  for(let y=59;y<150;y+=5){line(168+(y-60)*.02,y,190+(y-60)*.025,y-4,light);if(e.day<.5)rect(183,y,2,2,gold)}
  rect(149,76,4,72,shadow);rect(157,76,7,73,steel);rect(150,71,14,5,steel);rect(152,91,12,58,steel);rect(159,90,4,58,shadow);
  for(let i=0;i<7;i++){let y=97-i*3,x=137+i*.65;rect(x,y,9-i*.6,55+i*3,steel)}
  rect(143,77,1,7,steel);
  // Oriental Pearl: spherical pods, cylindrical supports, delicately flared feet.
  const red=tone(0xc66e84,0xc66289),rose=tone(0xefb8bd,0xf9a5b1),dark=tone(0x88566e,0x754966);
  line(106,117,84,151,steel,3);line(116,117,135,151,steel,3);line(112,119,112,151,shadow,3);
  rect(106,58,4,88,steel);rect(115,59,4,87,shadow);rect(110,55,5,92,light);
  oval(112,112,15,13,dark);oval(111,110,13,11,red);oval(108,106,9,5,rose);
  oval(112,82,10,9,dark);oval(111,80,9,7,red);oval(108,78,6,3,rose);
  oval(112,61,4,4,red);rect(111,42,3,16,steel);rect(112,38,1,6,red);
  // Highlight the sphere glazing and the steel support lattice.
  for(let x=99;x<125;x+=4){const d=Math.abs(x-112);rect(x,114-R(d*.22),2,1,dark);rect(x,116-R(d*.18),1,1,rose)}
  for(let x=104;x<120;x+=3)rect(x,83,1,1,dark);
  for(let y=128;y<147;y+=4){line(108-(y-128)*.61,y,116+(y-128)*.60,y,shadow)}
  rect(86,148,49,4,steel);rect(88,148,45,1,light);
  for(let x=89;x<133;x+=5)rect(x,149,2,2,e.day<.42?gold:shadow);
  if(e.day<.45)for(let x=101;x<123;x+=3)rect(x,111,1,2,gold);
  quay(153);skiff(52,181);skiff(201,197);
 }else if(id==='london'){
  blocks(143,16,51,24,0);
  rect(29,109,113,42,sand);rect(36,103,98,10,warm);rect(44,98,7,13,warm);rect(85,99,7,12,warm);rect(132,97,8,13,warm);
  for(let x=31;x<141;x+=8){rect(x,103,3,9,warm);rect(x+1,97,1,7,warm);rect(x,116,4,22,shadow);rect(x+1,119,2,3,e.day<.47?gold:light);rect(x,140,5,3,warm)}
  for(let y of [111,136,145])rect(28,y,116,2,warm);
  // Elizabeth Tower: Gothic buttresses, four-sided clock and tall pyramidal spire.
  rect(152,81,32,71,sand);rect(179,82,6,70,warm);for(let x=153;x<185;x+=8)rect(x,82,2,66,warm);
  for(let y=111;y<149;y+=8){rect(159,y,4,5,shadow);rect(169,y,4,5,shadow)}
  rect(149,79,38,27,warm);rect(153,82,28,23,sand);
  rect(155,83,24,20,shade);oval(167,93,9,9,light);oval(167,93,8,8,e.day<.4?gold:light);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;rect(167+Math.cos(a)*7,93+Math.sin(a)*7,1,1,shade)}
  let hh=e.hour||12;line(167,93,167+Math.sin(hh*Math.PI/6)*4,93-Math.cos(hh*Math.PI/6)*4,shade);line(167,93,167,87,shade);
  rect(151,77,34,3,light);rect(156,64,24,14,sand);for(let x=158;x<180;x+=5)rect(x,65,2,11,warm);
  poly([[151,64],[167,42],[183,64]],shadow);line(167,43,167,34,warm,1);rect(166,36,3,3,gold);
  for(let x of [151,182]){rect(x,69,2,8,warm);poly([[x-2,70],[x+1,65],[x+4,70]],shadow)}
  // Gothic tracery, pointed arches, masonry bands and the spire ribs.
  for(let y=108;y<148;y+=8){rect(154,y,2,2,light);rect(181,y,2,2,light);
    line(159,y+3,161,y+1,warm);line(161,y+1,163,y+3,warm);line(169,y+3,171,y+1,warm);line(171,y+1,173,y+3,warm)}
  for(let x=31;x<140;x+=8){poly([[x,119],[x+2,115],[x+4,119]],warm);rect(x,121,4,1,light);rect(x+2,124,1,12,sand);rect(x+1,103,1,3,gold)}
  line(167,45,158,63,warm);line(167,45,176,63,warm);rect(158,62,19,1,light);
  river(158,1);quay(153);bridge(0,165,87,4,rock);skiff(209,190);
  if(e.day<.5){g.save();g.globalAlpha=.45;for(let i=0;i<40;i++)rect(109+rand()*75,160+rand()*50,1+rand()*4,1,gold);g.restore()}
 }else if(id==='paris'){
  blocks(139,14,32,25,0);for(let i=0;i<15;i++){let x=i*17-6,h=18+rand()*15,y=150-h;rect(x,y,13,h,sand);poly([[x-1,y],[x+2,y-6],[x+11,y-6],[x+14,y]],shadow);for(let a=x+2;a<x+12;a+=4)for(let yy=y+3;yy<148;yy+=6)rect(a,yy,2,3,e.day<.4?gold:steel)}
  latticeTower(132,150,103,false);river(158,1);quay(154);bridge(0,163,73,4,rock);skiff(208,192)
 }else if(id==='newyork'){
  blocks(149,24,83,26,0,[52,125]);blocks(154,18,52,22,1,[56,128]);
  // A stepped Art Deco silhouette across the harbour.
  rect(174,83,17,70,steel);rect(177,77,12,10,steel);rect(179,67,7,11,shadow);rect(182,53,1,14,light);
  for(let y=90;y<153;y+=5){rect(176,y,13,1,shadow);if(e.day<.4)rect(180,y,3,2,gold)}
  river(159);poly([[50,156],[62,151],[84,147],[128,150],[139,156],[141,161],[43,161]],rock);quay(151,59,130);
  const copper=tone(0x77b7a6,0x42776e),copperDark=tone(0x43877b,0x24595c),copperLight=tone(0x9bceba,0x659f89);
  // Statue: tall stone pedestal, draped robe, tablet, seven crown rays and torch.
  towerBase(99,151,36,2,sand);rect(85,125,28,24,sand);rect(111,126,4,24,warm);rect(88,127,2,18,rock);rect(94,131,10,11,shadow);rect(83,121,32,4,light);
  poly([[93,82],[105,82],[109,101],[113,119],[89,121],[95,104]],copper);
  poly([[100,84],[106,87],[109,101],[113,119],[104,119],[101,104]],copperDark);line(98,91,94,118,copperLight);line(102,94,107,118,copperDark);
  // Raised right arm at viewer's left and tablet held at viewer's right.
  poly([[94,84],[86,78],[83,66],[88,63],[92,74],[99,79]],copper);rect(84,60,3,9,copper);
  rect(82,58,7,2,copperDark);rect(85,54,2,5,warm);oval(86,52,2,4,gold);
  poly([[105,86],[112,91],[113,99],[107,99],[103,91]],copperDark);poly([[108,90],[114,88],[117,99],[111,102]],copperLight);
  oval(100,76,5,7,copper);rect(102,75,3,5,copperDark);rect(98,70,6,2,copperLight);rect(94,69,12,2,copperDark);
  for(let i=0;i<7;i++){let a=(-Math.PI*.98)+i*Math.PI/6;line(100+Math.cos(a)*5,70+Math.sin(a)*3,100+Math.cos(a)*10,70+Math.sin(a)*8,copperLight)}
  skiff(33,188);skiff(192,177)
 }else if(id==='tokyo'){
  poly([[8,128],[53,77],[76,103],[101,130]],cold);poly([[53,77],[70,98],[62,96],[56,89],[51,94],[47,88],[38,94]],light);
  blocks(139,18,52,26,0);river(161);
  blocks(158,16,40,24,1,[106,174]);latticeTower(138,156,105,true);rect(114,153,51,6,steel);
  quay(158);line(0,178,240,178,rock,2);line(0,182,240,182,shade,2);
  let x=45;for(let j=0;j<4;j++){rect(x+j*21,171,19,8,light);rect(x+j*21,176,19,2,tone(0x9e5b40,0x72443b));for(let z=1;z<18;z+=5)rect(x+j*21+z,173,3,3,shadow)}
 }else{
  // International fallback: fictional buildings, no named or recognizable landmark.
  hills(126,7,[haze,cold]);blocks(145,12,59,25,0);blocks(158,18,65,25,1);river(162);quay(156);skiff(64,187);skiff(201,179);
 }
}
let cached=null,cacheKey='';
window.drawLandmarkCity=function(target,e){
 const lookupResult=lookup(e.city),id=lookupResult?lookupResult.id:'generic';
 const key=[id,R(e.day*20),R(e.dusk*20),R(e.rain*10),R(e.snow*10),id==='london'?F(e.hour||0):0].join(':');
 if(key!==cacheKey||!cached){cacheKey=key;cached=document.createElement('canvas');cached.width=W;cached.height=H;const ctx=cached.getContext('2d');ctx.imageSmoothingEnabled=false;
  if(['hefei','ningde','hangzhou','beijing'].includes(id))ancient(ctx,e,id);else modern(ctx,e,id)}
 target.drawImage(cached,0,0);
 const p=painter(target,e,3211),{rect,tone}=p;
 if(id!=='beijing'){
  const glint=tone(0xc5d9bc,0x95a8b8);target.save();target.globalAlpha=.38;
  for(let i=0;i<53;i++){const y=170+(i*31)%49,x=(i*73+e.t*(.4+(i%4)*.33))%244;if(id==='tokyo'&&y<=185)continue;rect(x,y,1+Math.max(0,3*Math.sin(i+e.t*.7)),1,glint)}
  target.restore()
 }
};
})();