/* Original 240 × 220 pixel environments. No sprites, textures or remote fonts. */
(function(){
'use strict';
const W=240,H=220, floor=Math.floor,round=Math.round,sin=Math.sin,cos=Math.cos;
const clamp=x=>Math.max(0,Math.min(1,x));
function blend(a,b,q){return a.map((v,i)=>round(v+(b[i]-v)*clamp(q)))}
const rgb=a=>'rgb('+a.join(',')+')', toRGB=n=>[n>>16&255,n>>8&255,n&255];
function painter(g,e){
 let s=31279;const rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(floor(x),floor(y),Math.ceil(w),Math.ceil(h))};
 const line=(x,y,u,v,c)=>{let n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)));for(let i=0;i<=n;i++){let a=i/(n||1);box(round(x+(u-x)*a),round(y+(v-y)*a),1,1,c)}};
 function poly(points,c){for(let y=Math.max(0,floor(Math.min(...points.map(p=>p[1]))));y<=Math.min(H,Math.max(...points.map(p=>p[1])));y++){
   const xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let a=points[i],b=points[j];if((a[1]>y)!=(b[1]>y))xs.push(round(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])))}
   xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)box(xs[i],y,xs[i+1]-xs[i]+1,1,c)}}
 const tone=(d,n,x)=>{const dp=toRGB(d),np=toRGB(n),sunset=x===undefined?dp.map((v,i)=>Math.min(255,Math.round(v*[.86,.63,.63][i]+[31,15,32][i]))):toRGB(x);return rgb(blend(blend(blend(np,dp,e.day),sunset,e.dusk*.72),blend([55,69,84],[120,139,149],e.day),e.rain*.25))};
 function pine(x,y,h,shadow,needle,shine,w=.27){
   box(x-1,y-h*.39,2,h*.4,shadow);
   for(let a=0;a<4;a++){let top=y-h+h*a*.13,base=top+h*(.33+a*.055),width=h*w*(.36+a*.21);
     poly([[x,top],[x+width,base-1],[x+2,base-2],[x,base+1],[x-width,base]],needle);
     poly([[x,top+2],[x,base],[x-width-1,base],[x-width*.45,base-h*.13]],shadow);
     if(h>28){box(x+1,top+h*.21,width*.33,1,shine);box(x+3,base-3,width*.4,1,shine)} }}
 return {box,line,poly,tone,pine,rand};
}
function sky(g,e){
 const {box,tone,rand}=painter(g,e);
 const top=tone(0x6cabb8,0x182740,0x90778c), bot=tone(0xe3dcae,0x5a6481,0xf1b77b);
 const grd=g.createLinearGradient(0,0,0,170);grd.addColorStop(0,top);grd.addColorStop(1,bot);g.fillStyle=grd;g.fillRect(0,0,W,H);
 if(e.day<.38){g.globalAlpha=(.38-e.day)*2.35;for(let i=0;i<85;i++){let x=rand()*W,y=rand()*118;if(i%4 || sin(e.t*.6+i)>.15)box(x,y,1,1,'#e8e4c9')}g.globalAlpha=1}
 const moon=e.day<.18;let y=moon?45+sin(e.hour*.3)*12:103-66*Math.max(0,sin(Math.PI*(e.hour-e.rise)/(e.set-e.rise)));
 let x=moon?176:e.sunX;let disc=moon?'#dedfd0':tone(0xffedb5,0xf3c498,0xffd5a0);
 for(let i=-8;i<=8;i++){let width=floor(Math.sqrt(70-i*i));box(x-width,y+i,width*2,1,disc)}
 if(moon){box(x-3,y-3,3,2,'#c3ccc1');box(x+3,y+2,2,2,'#c3ccc1')}
 let cloud=tone(0xe0e1ce,0x596577,0xe2b598), shade=tone(0xc4d4ca,0x404f65,0xc69685);
 g.globalAlpha=.61;for(let i=0;i<(e.cloud?10:4);i++){
   let cx=((i*79+e.t*(.25+i%3*.1))%(W+60))-30,cy=25+(i*31)%61;
   box(cx,cy+4,23,3,shade);box(cx-8,cy+3,42,2,cloud);box(cx+1,cy,22,4,cloud);box(cx+5,cy-3,10,5,cloud)
 }g.globalAlpha=1;
}
function lake(g,e){
 const {box,line,poly,pine,tone,rand}=painter(g,e);
 const mt=tone(0x819f9e,0x465873), face=tone(0xb3bdad,0x617085),ice=tone(0xf0e5cc,0xa0a6b4),fir=tone(0x42746b,0x213d49),fir2=tone(0x65927b,0x3b5361),dark=tone(0x294f48,0x182f3a),grass=tone(0x7f9b6a,0x3e5750);
 poly([[0,125],[26,96],[44,112],[72,85],[95,105],[129,69],[146,87],[160,77],[186,106],[202,90],[239,117],[239,153],[0,153]],mt);
 for(const [x,y,h] of [[26,96,13],[72,85,19],[129,69,27],[160,77,20],[202,90,14]]){
   poly([[x,y],[x+21,y+h],[x+9,y+h-3],[x+4,y+h+11],[x+3,y+h/2],[x-8,y+h-1]],face);
   poly([[x,y],[x+13,y+h*.62],[x+6,y+h*.48],[x+2,y+h*.27],[x-1,y+h*.5],[x-5,y+h*.43],[x-11,y+h*.53]],ice)}
 for(let x=-3;x<245;x+=2+rand()*3){let y=137+sin(x/22)*3;pine(x,y,9+rand()*16+4*cos(x/38),fir,fir2,fir2,.34)}
 const water=tone(0x71a69d,0x334960),shine=tone(0xbad3b9,0x678091);
 box(0,136,240,84,water);
 for(let i=0;i<230;i++){let x=rand()*240,y=136+rand()*80;box(x,y,2+rand()*8,1,rand()>.48?shine:tone(0x599489,0x2a4059))}
 poly([[0,158],[23,152],[39,154],[61,145],[85,141],[108,147],[128,152],[115,156],[74,158],[49,163],[0,170]],dark);
 poly([[0,157],[34,154],[62,143],[84,140],[114,148],[98,151],[61,150],[23,161],[0,163]],grass);
 for(let i=0;i<25;i++){let x=rand()*120;pine(x,150+Math.sin(x/17)*5,13+rand()*22,dark,fir,grass)}
 const wood=tone(0xa86b42,0x594446),board=tone(0xd49657,0x795851),roof=tone(0x79483a,0x393646);
 box(61,127,32,18,wood);box(85,127,10,18,board);
 for(let i=129;i<145;i+=3)box(61,i,23,1,roof);
 poly([[56,127],[70,112],[88,112],[100,127]],roof);
 poly([[69,113],[79,125],[59,125]],board);
 line(57,127,70,112,tone(0xe1ba80,0x9a8083));line(71,112,89,112,ice);
 box(85,109,3,7,roof);box(83,109,6,2,roof);
 box(66,131,6,6,dark);box(67,132,4,4,e.day<.55?'#ffce72':ice);
 box(77,132,5,13,roof);box(88,131,4,5,e.day<.55?'#ffe09a':ice);
 box(92,149,24,2,board);[96,111].forEach(x=>box(x,151,2,4,roof));
 for(let i=0;i<5;i++)box(86+i*1.4,106-i*3,2+i*.6,1,tone(0xb1bcad,0x74808b));
 poly([[0,203],[23,201],[42,202],[61,210],[88,214],[117,220],[0,220]],dark);
 for(let i=0;i<30;i++){let x=rand()*57;pine(x,212+rand()*10,11+rand()*31,dark,fir,grass)}
 for(let i=0;i<72;i++){let x=rand()*82,y=203+x*.15+rand()*18;box(x,y,1+rand()*3,1,rand()>.76?'#d0a66e':grass)}
}
function forest(g,e){
 const {box,line,poly,pine,tone,rand}=painter(g,e);
 const far=tone(0x86a997,0x526478),mid=tone(0x648d77,0x354f5d),green=tone(0x477757,0x2e4946),dark=tone(0x294e41,0x192e34),fern=tone(0xa0ae70,0x5b6a58),bark=tone(0x755e43,0x322e36),creek=tone(0x78a999,0x415e71),foam=tone(0xc9d9b7,0x8a9a9c);
 for(let k=0;k<3;k++){let base=145+k*18;let p=[[0,H]];for(let x=0;x<=240;x+=4)p.push([x,base-22+(11-k*2)*sin(x/27+k)]);p.push([240,H]);poly(p,[far,mid,green][k]);
  for(let x=-5;x<250;x+=4+rand()*4){let y=base+9*sin(x/27+k);pine(x,y,14+rand()*(k*8+9),[far,mid,dark][k],[far,mid,green][k],fern)}}
 poly([[0,165],[75,153],[141,149],[196,142],[239,150],[239,220],[0,220]],green);
 poly([[114,151],[151,147],[144,154],[124,161],[126,165],[164,171],[173,175],[162,182],[130,190],[128,194],[189,203],[215,220],[92,220],[84,209],[86,196],[117,184],[141,178],[137,174],[104,168],[103,161]],creek);
 for(let i=0;i<25;i++){let x=rand()*85+(i%2?0:154);pine(x,169+rand()*19,28+rand()*45,dark,green,fern)}
 for(const x of [7,25,215,234]){let height=100+rand()*34;pine(x,212,height,dark,dark,green,.27);box(x,209,3,7,bark)}
 for(let i=0;i<200;i++){let x=rand()*240,y=165+rand()*55;if(x<68||x>199){box(x,y,1+rand()*3,1,rand()>.93?'#e3b777':fern)}}
 for(let i=0;i<18;i++)box(96+rand()*54,204+rand()*12,1+rand()*4,1,foam);
}
function desert(g,e){
 const {box,line,poly,tone,rand}=painter(g,e);
 const sand=tone(0xe0b579,0x8f7874),rock=tone(0xb77957,0x755e69),shade=tone(0x9a624f,0x574d64),bright=tone(0xf0c48c,0xb39a8c),dark=tone(0x986349,0x5e4d58),green=tone(0x667551,0x3a464c);
 for(let k=0;k<2;k++){let p=[[0,165]];for(let x=0;x<=240;x+=3)p.push([x,132+k*12+sin(x/28+k)*8+sin(x/10)*2]);p.push([240,165]);poly(p,k?sand:rock)}
 for(const [x,y,w,h] of [[8,111,32,33],[40,99,36,44],[169,104,40,39],[198,91,32,49]]){
 poly([[x-10,y+h],[x,y+12],[x+3,y+2],[x+w-9,y],[x+w-7,y+5],[x+w-2,y+7],[x+w,y+18],[x+w+13,y+h]],rock);
 poly([[x+w*.52,y+5],[x+w-9,y+1],[x+w-7,y+7],[x+w-2,y+8],[x+w,y+20],[x+w+12,y+h],[x+w*.63,y+h]],shade);
 box(x+4,y+2,w-12,2,bright);for(let i=0;i<6;i++)box(x+2+rand()*10,y+8+i*4,w*.48,1,dark)}
 for(let k=0;k<3;k++){let p=[[0,H]];for(let x=0;x<=240;x+=2)p.push([x,145+21*k+sin(x/(27+10*k)+k*2)*8]);p.push([240,H]);poly(p,[sand,bright,sand][k])}
 for(let i=0;i<330;i++){let x=rand()*240,y=156+rand()*64;if(sin(x/29+y*.24)>.05)box(x,y,1+rand()*3,1,rand()>.45?bright:rock)}
 function cactus(x,y,h){let w=Math.max(2,floor(h*.14));box(x,y-h,w,h,green);box(x+1,y-h,1,h-2,bright);box(x-w*2,y-h*.67,w,h*.27,green);box(x-w,y-h*.45,w+1,w,green);box(x+w*2,y-h*.81,w,h*.29,green);box(x+w,y-h*.55,w*1.3,w,green);box(x+w/2,y-h-1,1,1,rock)}
 cactus(32,196,40);cactus(204,170,17);cactus(171,161,9);
 for(let i=0;i<40;i++){let x=rand()*240,y=171+rand()*48;if(i%4===0){line(x,y,x+2,y-4,green);line(x+1,y,x-2,y-2,green)}else box(x,y,1+rand()*3,1,dark)}
}
let frozen=null,key='';
window.paintScene=function(g,theme,e){
 g.save();g.imageSmoothingEnabled=false;sky(g,e);
 if(theme==='sky')window.drawRegional(g,e,'sky');
 else if(theme==='rural')window.drawRegional(g,e,'homeRural');
 else if(theme==='river')window.drawRegional(g,e,'homeRiver');
 else if(theme==='landmark'){const it=window.localExtraLandmark&&localExtraLandmark(e.city);if(it)window.drawWorldArtwork(g,it,e);else window.drawLandmarkCity(g,e)}
 else if(theme==='lake'&&e.regional)window.drawRegional(g,e,'homeLake');
 else if(theme==='desert'&&e.regional)window.drawRegional(g,e,'homeDesert');
 else if(theme==='coast')window.drawCoast(g,e);
 else if(theme==='city')window.drawLandmarkCity(g,e);
 else {
  let next=[theme,e.day.toFixed(2),e.dusk.toFixed(2),e.rain,e.snow].join(':');
  if(next!==key){key=next;frozen=document.createElement('canvas');frozen.width=W;frozen.height=H;({lake,forest,desert}[theme]||lake)(frozen.getContext('2d'),e)}
  g.drawImage(frozen,0,0);
  const {box,tone}=painter(g,e);
  if(theme==='lake'){g.globalAlpha=.5;for(let i=0;i<65;i++){let x=(i*79+e.t*(i%3+.7))%244,y=137+(i*23)%72;if(y<158 && x<125 || (y>200&&x<67))continue;box(x,y,2+2*sin(e.t+i),1,tone(0xe1ddba,0x9a9bb4))}}
  if(theme==='forest'&&e.day<.5&&!e.rain){for(let i=0;i<18;i++){g.globalAlpha=clamp(.35+.56*sin(e.t+i));box((i*79+2*cos(e.t+i))%240,142+(i*19)%72+2*sin(e.t+i),1,1,'#fceaa0')}}
  if(theme==='desert'&&e.wind>12){g.globalAlpha=.42;for(let i=0;i<28;i++)box((i*97+e.t*24)%240,163+i*11%50,3,1,'#ecd5ac')}
  g.globalAlpha=1;
 }
 if(e.fog){g.fillStyle='rgba(194,205,199,.26)';g.fillRect(0,60,240,160)}
 if(e.rain||e.snow){const {box,line}=painter(g,e);g.globalAlpha=e.snow?.74:.46;for(let i=0;i<(e.heavy?108:60);i++){
   let x=(i*37+e.t*(e.snow?5:21))%245,y=(i*79+e.t*(e.snow?12:104))%230;
   if(e.snow)box(x+sin(i+e.t)*2,y,i%4?1:2,1,'#f1ecd9');else line(x,y,x-2,y+5,'#d3e2db')
 }}
 g.restore();
};
window.paintWorldScene=function(g,item,e){g.save();g.imageSmoothingEnabled=false;sky(g,e);window.drawWorldArtwork(g,item,e);g.restore()};
})();