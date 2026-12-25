/* Local terrain choices are conservative geographic curation, never live terrain claims.
   World art is independently hand-drawn, with architectural references listed in README. */
(function(){
'use strict';
const W=240,H=220,R=Math.round,F=Math.floor,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const local=[
 [31.82,117.23,52,['合肥','hefei'],['lake','forest']],
 [26.67,119.55,48,['宁德','寧德','ningde'],['coast','lake','forest']],
 [30.59,114.30,48,['武汉','武漢','wuhan'],['lake']],
 [31.23,121.47,62,['上海','shanghai'],['coast']],
 [39.90,116.41,65,['北京','beijing','peking'],['lake','forest']],
 [22.54,114.06,40,['深圳','shenzhen'],['coast','forest']],
 [30.27,120.15,48,['杭州','hangzhou'],['lake','forest']],
 [30.57,104.07,55,['成都','chengdu'],['forest']],
 [32.06,118.80,47,['南京','nanjing'],['lake','forest']],
 [23.13,113.26,43,['广州','廣州','guangzhou'],['forest']],
 [34.34,108.94,48,['西安','xian'],['forest']],
 [45.80,126.53,50,['哈尔滨','哈爾濱','harbin'],[]],
 [35.68,139.69,48,['东京','東京','tokyo'],['coast']],
 [1.35,103.82,35,['新加坡','singapore'],['coast','forest']],
 [51.51,-.13,48,['伦敦','倫敦','london'],[]],
 [48.85,2.35,38,['巴黎','paris'],[]],
 [40.71,-74.01,48,['纽约','紐約','newyork','nyc'],['coast']],
 [-33.87,151.21,48,['悉尼','雪梨','sydney'],['coast']],
 [40.14,94.66,45,['敦煌','dunhuang'],['desert']],
 [25.20,55.27,48,['迪拜','杜拜','dubai'],['coast','desert']],
 [30.04,31.24,53,['开罗','開羅','cairo','giza','吉萨'],['desert']],
 [36.17,-115.14,55,['拉斯维加斯','拉斯維加斯','lasvegas'],['desert']],
 [25.27,110.29,45,['桂林','guilin'],['forest']],
 [36.07,120.38,45,['青岛','青島','qingdao'],['coast']]
];
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s.\-_]/g,'');
window.localSceneKeys=function(city){
 const keys=new Set(['city','sky','rural','forest','river']);if(!city||!Number.isFinite(+city.lat)||!Number.isFinite(+city.lon))return Array.from(keys);
 let text=norm(city.name+' '+(city.source==='location'?city.region||'':''));
 for(const [y,x,r,aliases,types] of local){
  const dx=(+city.lon-x)*111.2*Math.cos(y*Math.PI/180),dy=(+city.lat-y)*111.2;
  if(Math.hypot(dx,dy)<=r&&aliases.some(a=>text.includes(norm(a)))){types.forEach(t=>keys.add(t));break}
 }
 if(window.localExtraLandmark&&localExtraLandmark(city))keys.add('landmark');
 return ['city','sky','rural','forest','river','landmark','lake','coast','desert'].filter(k=>keys.has(k))
};
const catalog=[
 {id:'wall',title:'长城',place:'中国 · 京北山岭',country:'中国',type:'人文',note:'城墙随群山的起伏延展，烽火台像一枚枚守望的印记。',spot:[152,101],kind:'custom'},
 {id:'guilin',title:'桂林山水',place:'中国 · 广西漓江',country:'中国',type:'自然',note:'塔状石山倒映在漓江，一叶竹筏穿过清晨的水雾。',spot:[106,179],kind:'custom'},
 {id:'dunhuang',title:'鸣沙山月牙泉',place:'中国 · 甘肃敦煌',country:'中国',type:'自然',note:'连绵金色沙丘围绕一弯清泉，绿洲在大漠中格外醒目。',spot:[151,137],kind:'custom'},
 {id:'beijing',title:'祈年殿',place:'中国 · 北京',country:'中国',type:'人文',kind:'city',city:{name:'北京',lat:39.9,lon:116.41},spot:[122,107],note:'蓝色三层圆顶、红柱与石台，构成天坛最熟悉的轮廓。'},
 {id:'hefei',title:'清风阁',place:'中国 · 安徽合肥',country:'中国',type:'人文',kind:'city',city:{name:'合肥',lat:31.82,lon:117.23},spot:[128,99],note:'飞檐层层，水岸上的仿宋式楼阁收藏着庐州的记忆。'},
 {id:'ningde',title:'如意宝塔',place:'中国 · 福建宁德',country:'中国',type:'人文',kind:'city',city:{name:'宁德',lat:26.67,lon:119.55},spot:[143,84],note:'塔山之巅的九层宝塔，与海城群山共同构成地方风貌。'},
 {id:'shanghai',title:'东方明珠',place:'中国 · 上海',country:'中国',type:'人文',kind:'city',city:{name:'上海',lat:31.23,lon:121.47},spot:[112,108],note:'粉色球形塔身与陆家嘴的高楼，在江水上留下一道城市天际线。'},
 {id:'hangzhou',title:'雷峰塔',place:'中国 · 浙江杭州',country:'中国',type:'人文',kind:'city',city:{name:'杭州',lat:30.27,lon:120.15},spot:[147,101],note:'西湖的水光与山影环抱铜瓦塔楼。夕照是它最有名的画面之一。'},
 {id:'giza',title:'吉萨金字塔',place:'埃及 · 吉萨',country:'海外',type:'人文',kind:'custom',spot:[102,111],note:'古老石砌金字塔在沙地上投下巨大的几何阴影。'},
 {id:'taj',title:'泰姬陵',place:'印度 · 阿格拉',country:'海外',type:'人文',kind:'custom',spot:[122,102],note:'白色穹顶与四座尖塔，倒映在中轴线的水池里。'},
 {id:'opera',title:'悉尼歌剧院',place:'澳大利亚 · 悉尼',country:'海外',type:'人文',kind:'custom',spot:[130,111],note:'港湾中成组的白色帆壳，像向海风张开的贝壳。'},
 {id:'golden',title:'金门大桥',place:'美国 · 旧金山',country:'海外',type:'人文',kind:'custom',spot:[88,105],note:'橘红色悬索塔跨越海峡，雾气在桥身与水面间游动。'},
 {id:'london',title:'大本钟',place:'英国 · 伦敦',country:'海外',type:'人文',kind:'city',city:{name:'London',lat:51.51,lon:-.13},spot:[167,93],note:'哥特式塔身和钟面，镶嵌在泰晤士河畔。'},
 {id:'paris',title:'埃菲尔铁塔',place:'法国 · 巴黎',country:'海外',type:'人文',kind:'city',city:{name:'Paris',lat:48.85,lon:2.35},spot:[132,103],note:'钢铁交织的格构与拱形塔脚，在城市上方展开。'},
 {id:'newyork',title:'自由女神像',place:'美国 · 纽约',country:'海外',type:'人文',kind:'city',city:{name:'New York',lat:40.71,lon:-74.01},spot:[100,83],note:'举起火炬的雕像与港湾，遥望曼哈顿的天际线。'},
 {id:'tokyo',title:'东京塔',place:'日本 · 东京',country:'海外',type:'人文',kind:'city',city:{name:'東京 Tokyo',lat:35.68,lon:139.69},spot:[138,100],note:'红白相间的铁塔，是东京夜景中醒目的轮廓。'}
];
window.WORLD_CATALOG=catalog;
const toRGB=n=>[(n>>16)&255,(n>>8)&255,n&255],mix=(a,b,t)=>a.map((v,i)=>R(v+(b[i]-v)*clamp(t)));
function art(g,e,seed=31413){
 let s=seed>>>0;const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
 function tone(d,n,tw){const day=toRGB(d),night=toRGB(n),dusk=tw===undefined?mix(day,[232,146,100],.24):toRGB(tw);
  let color=mix(night,day,e.day);color=mix(color,dusk,e.dusk*.61);color=mix(color,mix([52,65,84],[132,147,153],e.day),(e.rain||0)*.22);return 'rgb('+color.join(',')+')'}
 function box(x,y,w,h,c){if(w<=0||h<=0)return;g.fillStyle=c;g.fillRect(R(x),R(y),Math.max(1,R(w)),Math.max(1,R(h)))}
 function line(x,y,u,v,c,w=1){const n=Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))||1;for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,c)}
 function poly(points,c){let lo=Math.max(0,F(Math.min(...points.map(p=>p[1])))),hi=Math.min(H-1,Math.ceil(Math.max(...points.map(p=>p[1]))));for(let y=lo;y<=hi;y++){
  let xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let a=points[i],b=points[j];if((a[1]>y)!=(b[1]>y))xs.push(R(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])))}
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)box(xs[i],y,xs[i+1]-xs[i]+1,1,c)}}
 function oval(x,y,rx,ry,c){for(let v=-R(ry);v<=R(ry);v++){let a=R(rx*Math.sqrt(Math.max(0,1-v*v/(ry*ry))));box(x-a,y+v,2*a+1,1,c)}}
 const ink=tone(0x3e5755,0x132b3c),leaf=tone(0x426d57,0x264444),sage=tone(0x70956e,0x364e54),moss=tone(0x98a878,0x4a5b5a);
 const pale=tone(0xe3d6b0,0x736d7f),stone=tone(0xac9f80,0x52566a),rock=tone(0x777f74,0x3c4c5f);
 const gold=tone(0xf3d69a,0xf3c87e),water=tone(0x69a3a3,0x263e59),foam=tone(0xc4d7ba,0x547392),deepWater=tone(0x46838b,0x21334c);
 function hill(base,amp,cols,shift=0){for(let j=0;j<cols.length;j++){let p=[[0,220]];for(let x=0;x<=240;x+=3)p.push([x,base+12*j+amp*Math.sin(x/(23+4*j)+shift+j)+amp*.35*Math.sin(x/9+j)]);p.push([240,220]);poly(p,cols[j])}}
 function pine(x,y,h){box(x-1,y-h*.5,2,h*.5,ink);for(let n=0;n<4;n++){let top=y-h+n*h*.17,w=h*(.12+n*.025);poly([[x,top],[x-w,top+h*.34],[x+w,top+h*.34]],n%2?leaf:sage);line(x-w,top+h*.34,x,top,ink)}}
 function shrub(x,y,h){box(x,y-h/2,1,h/2,tone(0x7a654e,0x3d3f50));for(let i=0;i<18;i++){let xx=x+(rand()-.5)*h*.8,yy=y-h*.7+(rand()-.5)*h*.38;box(xx,yy,1+rand()*3,1+rand()*2,i%3===0?moss:leaf)}}
 function river(y){box(0,y,W,H-y,water);box(0,y,W,2,deepWater);for(let i=0;i<360;i++){let yy=y+rand()*(H-y),xx=rand()*W;box(xx,yy,1+rand()*(3+(yy-y)*.11),1,i%3?foam:deepWater)}}
 function boat(x,y,scale=1){const a=12*scale;poly([[x-a,y],[x+a,y],[x+a*.7,y+3*scale],[x-a*.7,y+3*scale]],ink);box(x-a*.8,y-1,a*1.6,1,pale);box(x,y-7*scale,1,7*scale,ink);poly([[x,y-7*scale],[x-7*scale,y-1],[x,y-1]],pale)}
 function pines(y,count,minH,maxH){for(let i=0;i<count;i++)pine(rand()*240,y+rand()*9,minH+rand()*(maxH-minH))}
 return {rand,tone,box,line,poly,oval,hill,pine,shrub,river,boat,pines,ink,leaf,sage,moss,pale,stone,rock,gold,water,foam,deepWater}
}
window.worldArtHelpers=art;
function greatwall(g,e){
 const a=art(g,e,9442),{rand,tone,box,line,poly,hill,pine,ink,leaf,sage,pale,stone,rock,gold}=a;
 hill(104,14,[tone(0x91a4a1,0x48576e),tone(0x739185,0x384d5d),tone(0x587b69,0x2b454d)],.75);
 poly([[0,153],[24,135],[56,119],[95,110],[129,121],[167,94],[208,109],[239,106],[239,220],[0,220]],leaf);
 for(let i=0;i<75;i++){let x=rand()*240,y=144+rand()*76;pine(x,y,8+rand()*17)}
 function wall(points,w){for(let i=0;i<points.length-1;i++){let [x,y]=points[i],[u,v]=points[i+1];line(x,y+2,u,v+2,rock,w+2);line(x,y,u,v,pale,w);line(x,y+w-1,u,v+w-1,stone)}
  for(let i=0;i<points.length-1;i++){let[x,y]=points[i],[u,v]=points[i+1],n=Math.max(1,F(Math.hypot(u-x,v-y)/5));for(let j=0;j<n;j++){let q=j/n;box(x+(u-x)*q,y+(v-y)*q-3,w*.5+1,3,pale)}}}
 wall([[235,108],[207,103],[184,115],[164,107],[152,112],[126,133],[103,126],[79,147],[57,150],[42,176],[30,187],[12,216]],7);
 function tower(x,y,w,h){box(x-w/2,y-h,w,h,stone);box(x+w*.27,y-h,w*.2,h,rock);box(x-w/2-1,y-h,w+2,2,pale);for(let q=0;q<5;q++)box(x-w/2+q*w/5,y-h-3,3,3,pale);
  for(let i=0;i<5;i++)line(x-w/2+1,y-h+4+i*4,x+w/2-3,y-h+4+i*4,rock);
  for(let i=-1;i<=1;i++)box(x+i*w*.25-1,y-h+5,3,5,e.day<.35?gold:ink);
  box(x-2,y-8,4,8,ink)}
 tower(207,108,18,22);tower(152,119,24,32);tower(79,155,30,36);tower(30,194,34,47);
 for(let i=0;i<36;i++)box(rand()*240,185+rand()*35,1+rand()*2,1,sage)
}
function guilin(g,e){
 const {rand,tone,box,line,poly,hill,river,boat,pine,shrub,ink,leaf,sage,moss,foam}=art(g,e,6141);
 function karst(x,base,w,h,c,edge){
  const pts=[[x-w/2,base],[x-w*.42,base-h*.42],[x-w*.31,base-h*.75],[x-w*.13,base-h*.96],[x+2,base-h],[x+w*.2,base-h*.90],[x+w*.29,base-h*.58],[x+w*.42,base-h*.24],[x+w/2,base]];
  poly(pts,c);for(let j=0;j<90;j++){let xx=x-w*.35+rand()*w*.7,yy=base-h+rand()*h;if(yy>base-h+(Math.abs(xx-x)/w)*h*.8)box(xx,yy,1+rand()*2,1+rand()*2,edge)}}
 for(let i=0;i<13;i++)karst(i*21+5,137,30+rand()*13,37+rand()*51,tone(0x83a99e,0x3d5368),tone(0x779d91,0x465a6d));
 for(let i=0;i<9;i++)karst(i*32-2,154,36+rand()*19,44+rand()*46,sage,leaf);
 river(158);poly([[0,156],[19,150],[44,151],[61,158],[0,165]],leaf);poly([[175,152],[208,145],[239,148],[239,170],[214,161]],leaf);
 for(let i=0;i<18;i++){shrub(rand()*48,155,22+rand()*12);shrub(190+rand()*55,155,22+rand()*14)}
 boat(105,179,1.2);box(98,171,1,8,ink);box(96,170,5,2,tone(0xdcc693,0x726b57));box(94,180,23,1,foam)
}
function dunes(g,e,id){
 const {rand,tone,box,line,poly,oval,hill,shrub,ink,pale,stone,gold}=art(g,e,18577);
 const sand=tone(0xd7ab71,0x826e72),light=tone(0xf1ca8b,0xa18b84),dark=tone(0xb87d55,0x65546b);
 hill(140,11,[tone(0xe0b987,0x987f83),sand,light],.93);
 function pyramid(x,y,w,h){
  poly([[x,y-h],[x-w*.52,y],[x+w*.48,y]],light);
  poly([[x,y-h],[x+w*.48,y],[x+w*.66,y-4]],dark);
  for(let v=4;v<h;v+=4){let z=v/h;line(x-w*.52*z,y-h+v,x+w*.46*z,y-h+v,tone(0xd2a575,0x8c7b83))}
  line(x,y-h,x-w*.52,y,pale)
 }
 if(id==='giza'){pyramid(179,143,69,61);pyramid(102,154,98,92);pyramid(46,150,51,42)}
 if(id==='dunhuang'){
  oval(136,158,50,14,tone(0x639b8d,0x304c63));oval(130,152,43,10,light);
  for(let i=0;i<33;i++){let x=94+rand()*83,y=148+rand()*6;shrub(x,y,8+rand()*15)}
  const wood=tone(0x84543d,0x5b424b),roof=tone(0x676040,0x455060);
  box(143,130,22,19,wood);for(let j=0;j<3;j++){let y=132-j*8,w=29-j*5;poly([[154-w/2,y],[154-3,y-6],[154+3,y-6],[154+w/2,y]],roof);box(145+j*2,y,18-j*4,6,wood);if(e.day<.4)box(152,y+1,4,4,gold)}}
 for(let i=0;i<290;i++){let x=rand()*240,y=163+rand()*57;if(Math.sin(x/24+y*.22)>.08)box(x,y,1+rand()*3,1,i%3?light:dark)}
 for(let i=0;i<21;i++)box(rand()*240,201+rand()*15,1+rand()*2,1,dark)
}
function taj(g,e){
 const {rand,tone,box,line,poly,oval,shrub,hill,ink,leaf,sage,pale,stone,gold,water,foam}=art(g,e,10538);
 const white=tone(0xeee8d0,0x9995ad),grey=tone(0xb5b8ae,0x687287),shadow=tone(0x786c75,0x494660),warm=tone(0xdeceb6,0x90859a);
 hill(137,5,[tone(0xa9bdb1,0x485f70),sage],.7);
 box(0,149,240,71,leaf);poly([[101,157],[143,157],[200,220],[43,220]],stone);
 poly([[114,157],[130,157],[156,220],[84,220]],water);for(let i=0;i<80;i++){let y=164+rand()*56,x=122+(rand()-.5)*(y-148)*.64;box(x,y,1+rand()*3,1,foam)}
 for(let i=0;i<22;i++){let x=rand()*240,y=163+rand()*56;if(Math.abs(x-122)>25+(y-157)*.8)shrub(x,y,12+rand()*13)}
 box(48,144,146,10,stone);box(55,139,131,6,white);box(69,111,105,29,white);
 // A central onion dome and surrounding minarets, not reused asset/photograph.
 function dome(x,y,w,h){poly([[x-w/2,y],[x-w*.53,y-h*.31],[x-w*.44,y-h*.57],[x-w*.23,y-h*.78],[x-2,y-h],[x+2,y-h],[x+w*.23,y-h*.78],[x+w*.44,y-h*.57],[x+w*.53,y-h*.31],[x+w/2,y]],white);poly([[x+2,y-h],[x+w*.23,y-h*.78],[x+w*.44,y-h*.57],[x+w*.53,y-h*.31],[x+w/2,y],[x+w*.2,y]],grey);box(x-1,y-h-5,2,6,gold)}
 dome(122,111,54,45);dome(82,111,21,17);dome(162,111,21,17);
 function arch(x,y,w,h){poly([[x-w/2,y+h],[x-w/2,y+h*.36],[x-w*.28,y+h*.17],[x,y],[x+w*.28,y+h*.17],[x+w/2,y+h*.36],[x+w/2,y+h]],shadow);box(x-w/2+1,y+h-2,w-2,2,gold)}
 arch(122,112,24,27);arch(88,120,13,18);arch(155,120,13,18);box(75,140,91,2,warm);
 for(let x of [52,190,62,181]){box(x-3,91,7,50,white);box(x+2,91,2,50,grey);for(let y of [100,116,132])box(x-5,y,11,2,warm);dome(x,91,10,7)}
}
function opera(g,e){
 const {rand,tone,box,line,poly,hill,river,boat,stone,rock,pale,ink}=art(g,e,14321);
 const pearl=tone(0xf4e8cb,0xbdc1ce),shade=tone(0x95b1b2,0x63748e),gold=tone(0xf2d89f,0xf2c879);
 hill(126,6,[tone(0x9eb6ad,0x3d5268),tone(0x789f9b,0x2e4d5f)],1);
 for(let x=0;x<240;x+=7){let h=6+rand()*26;box(x,143-h,5+rand()*5,h,tone(0x7d989e,0x354b61))}
 river(159);poly([[27,151],[178,143],[220,151],[220,161],[27,162]],rock);box(41,145,165,11,stone);box(42,145,163,2,pale);
 function sail(x,y,w,h,right){
  const sign=right?1:-1;let p=[[x,y],[x+sign*w*.22,y-h*.47],[x+sign*w*.57,y-h*.83],[x+sign*w*.85,y-h],[x+sign*w*.97,y-h*.8],[x+sign*w*.77,y-h*.42],[x+sign*w,y]];
  if(sign<0)p=p.map(v=>v);poly(p,pearl);poly([[x+sign*w*.85,y-h],[x+sign*w*.97,y-h*.8],[x+sign*w*.77,y-h*.42],[x+sign*w,y],[x+sign*w*.73,y]],shade);
  for(let i=1;i<6;i++)line(x+sign*w*(.25+i*.10),y,x+sign*w*.85,y-h,tone(0xd3d4c0,0x91a3aa));
  line(x,y,x+sign*w,y,ink)
 }
 sail(109,143,65,60,0);sail(104,143,63,69,1);sail(135,143,52,47,1);sail(69,143,52,43,0);
 box(42,151,163,3,tone(0xb49c77,0x554c5e));for(let i=0;i<16;i++)box(51+i*9,148,4,3,e.day<.4?gold:rock);
 boat(28,185,.8);boat(212,192,1)
}
function bridgeScene(g,e){
 const {rand,tone,box,line,poly,hill,river,boat,rock,ink,leaf,sage,gold}=art(g,e,99193);
 const red=tone(0xc7583e,0xc56854),dark=tone(0x8d4436,0x7e4144),light=tone(0xe68d65,0xe59a70);
 hill(144,13,[tone(0x91aaa7,0x445a6d),tone(0x739286,0x334f5d)],.4);
 river(155);poly([[0,168],[38,159],[62,165],[87,185],[41,197],[0,202]],sage);poly([[198,156],[221,149],[239,150],[239,184],[215,170]],leaf);
 const x1=80,x2=169,y=133,top=62;
 box(20,y,201,6,dark);box(20,y-1,201,2,light);for(let i=0;i<52;i++)box(21+i*4,y+2,2,1,ink);
 for(let x of [x1,x2]){for(const t of [x-5,x+5]){box(t,top,4,91,red);box(t-1,top,1,91,dark)}for(let a of [top+3,top+15,top+34,top+52,top+70]){box(x-6,a,12,3,dark);box(x-5,a,11,1,light)}
  box(x-7,top-2,16,3,red);box(x-8,147,19,9,rock);if(e.day<.4)box(x,top-3,2,2,gold)}
 function cable(x){if(x<x1)return top+(y-top)*(x1-x)/(x1-15);if(x>x2)return top+(y-top)*(x-x2)/(224-x2);const v=(x-(x1+x2)/2)/((x2-x1)/2);return top+48*(1-v*v)}
 for(let x=15;x<224;x++){line(x,cable(x),x+1,cable(x+1),light,1);if(x%5===0)line(x,cable(x),x,y,red)}
 for(let i=0;i<4;i++){let x=41+rand()*168;box(x,129,6,3,i%2?gold:ink);box(x+1,128,4,1,light)}
 boat(129,188,1.1);boat(193,170,.7)
}
function homeLake(g,e){
 const {rand,tone,box,line,poly,oval,ink,leaf,sage,gold}=art(g,e,83777);
 const high=tone(0x91b7b7,0x445c81,0xcc8582),far=tone(0x779f9c,0x394f75,0x987487),
  mid=tone(0x518984,0x2a4462,0x746080),dark=tone(0x1f5352,0x122d42,0x383854),
  shade=tone(0x163e40,0x0d2237,0x302f47),lichen=tone(0xacc56e,0x42696a,0xb88550),
  needle=tone(0x33735b,0x204558,0x42514c),tip=tone(0x629358,0x346071,0x867543),
  sunny=tone(0xf6da8b,0x809da0,0xffb353),mist=tone(0xc2d4bc,0x647796,0xf0b37f),
  snow=tone(0xf6eee0,0x9bb4ca,0xffdbb8),white=e.snow>.3?snow:lichen;
 // A low eastern shoreline. The distant ridges recede progressively into lake haze.
 function ridge(points,base,color,scale){
  let path=[[0,base]];for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i];for(let z=x;z<u;z+=2)path.push([z,y+(v-y)*(z-x)/(u-x)+(rand()-.5)*scale])
  }path.push(points[points.length-1],[240,base]);poly(path,color)
 }
 ridge([[0,95],[21,90],[44,101],[73,88],[92,96],[128,76],[136,81],[145,79],[163,91],[177,90],[201,77],[217,89],[240,86]],147,high,2);
 for(const [x,y,w] of [[128,76,26],[201,77,21],[73,88,14]]){
  poly([[x,y],[x+w*.64,y+9],[x+5,y+7],[x+2,y+11],[x-4,y+6],[x-10,y+8]],e.snow>.3?snow:mist);
  poly([[x,y+2],[x-1,y+7],[x-10,y+17],[x-8,y+9],[x-w,y+18]],far)
 }
 ridge([[0,99],[19,87],[43,95],[65,101],[82,105],[100,99],[136,109],[166,97],[184,94],[192,97],[219,86],[240,89]],150,far,2);
 for(let i=0;i<33;i++)box(80+rand()*160,96+rand()*19,rand()*21+4,1,i%3?high:far);
 ridge([[0,107],[24,102],[49,110],[73,101],[95,110],[127,117],[150,112],[161,117],[198,107],[225,98],[240,102]],140,mid,3);
 for(let x=0;x<240;x+=2){
  const h=1+rand()*6+Math.pow(Math.abs(x-148)/120,2)*13,y=135+Math.sin(x*.058)*1.6;
  poly([[x-3,138],[x,y-h],[x+3,138]],x%4?dark:needle)
 }
 box(0,136,240,1,tip);box(0,137,240,1,mist);
 const water=[tone(0x82c4bf,0x405e83,0xc4817e),tone(0x62b4b0,0x324e74,0xa66a75),tone(0x459c9e,0x253f61,0x816279),tone(0x2d828d,0x1d3554,0x5f506b),tone(0x226679,0x182d48,0x414663)];
 for(let i=0;i<5;i++)box(0,[138,147,161,181,202][i],240,25,water[i]);
 for(let i=0;i<580;i++){
  const y=138+rand()*82,x=rand()*240,idx=y<147?0:y<161?1:y<181?2:y<202?3:4;
  box(x,y,1+rand()*(2+(y-130)*.13),1,water[Math.max(0,Math.min(4,idx+(i%3?-1:1)))])
 }
 const lineLake=[[0,151],[28,149],[72,154],[102,151],[122,156],[137,160],[119,165],[89,167],[54,170],[30,173],[0,181]];
 poly(lineLake,shade);
 poly([[0,130],[29,128],[73,149],[92,146],[123,155],[132,158],[72,163],[0,169]],needle);
 poly([[0,152],[29,139],[70,144],[93,145],[126,155],[100,154],[72,159],[45,156],[0,169]],tip);
 function fir(x,y,h,back){
  const a=back?dark:shade,b=back?needle:dark,c=back?tip:needle;
  box(x-1,y-h,2,h,a);for(let k=0;k<8;k++){
   const top=y-h+k*h*.092,w=h*(.035+k*.023),base=top+h*.24;
   poly([[x,top],[x+w*.7,base-4],[x+w+1,base],[x+2,base-1],[x-1,base+2],[x-w,base],[x-w*.52,base-4]],b);
   poly([[x,top+1],[x,base+1],[x-w-1,base],[x-w*.6,base-3]],a);
   for(let n=0;n<5;n++){
    const dx=rand()*w;box(x+dx,base-1-(1-dx/w)*rand()*h*.1,1+rand()*2,1,e.snow>.3?snow:c)
   }
  }
 }
 for(let x=-3;x<107;x+=3+rand()*5){const h=18+rand()*28+Math.max(0,(42-x)*.58);fir(x,149+rand()*6,h,true)}
 for(const [x,y,h] of [[14,154,81],[30,153,60],[39,151,49],[104,153,43],[115,155,31]])fir(x,y,h,false);
 // Timber lodge, brick chimney, separate gable and eaves, panes and deck.
 const wall=tone(0xcb864a,0x855247,0xc26939),beam=tone(0x784531,0x452d35,0x774033),
  roof=tone(0x994842,0x513849,0x974239),tile=tone(0xc96548,0x754455,0xcc6645),
  timber=tone(0xeaba72,0xb67848),glass=e.day<.56?'#ffdb84':tone(0x8ac1b2,0xe49249);
 box(48,129,48,22,beam);box(49,130,28,19,wall);box(79,131,16,18,wall);
 for(let i=131;i<150;i+=3){box(49,i,27,1,beam);box(80,i,15,1,beam);box(49,i+1,26,1,timber)}
 box(86,102,5,18,beam);box(87,103,3,14,wall);for(let i=103;i<115;i+=3)box(87,i,3,1,beam);
 box(85,101,7,2,shade);box(85,100,7,1,timber);
 poly([[42,130],[61,108],[86,108],[103,130]],beam);
 poly([[61,109],[86,109],[101,128],[77,128]],roof);
 for(let n=0;n<6;n++){let x=63+n*2.4,y=110+n*3;box(x,y,23,1,e.snow>.3?snow:tile);box(x+rand()*14,y+1,4,1,beam)}
 poly([[46,130],[61,111],[77,130]],wall);
 for(let i=117;i<131;i+=3){const w=(i-112)*.77;box(61-w,i,w*2,1,beam)}
 line(42,130,61,108,shade,2);line(61,108,78,130,shade,2);line(41,129,61,107,e.snow?snow:timber);line(61,107,79,129,e.snow?snow:timber);box(62,107,25,2,e.snow?snow:tile);
 box(77,129,26,3,beam);box(77,129,25,1,timber);
 function windowAt(x,y,w,h){box(x-1,y-1,w+2,h+3,beam);box(x,y,w,h,glass);box(x+1,y+1,w-2,1,e.day<.56?'#fff3ae':mist);box(x+Math.floor(w/2),y,1,h,beam);box(x,y+Math.floor(h/2),w,1,beam);box(x-2,y+h+1,w+4,1,timber)}
 windowAt(58,120,6,6);windowAt(51,135,8,8);windowAt(83,135,9,8);
 box(64,133,9,17,beam);box(66,135,5,14,wall);box(67,136,3,6,glass);box(69,144,1,1,gold);
 box(45,150,57,3,shade);box(45,149,57,1,timber);for(let i=0;i<4;i++){box(62-i,151+i*2,12+i*2,2,beam);box(62-i,151+i*2,12+i*2,1,timber)}
 for(let i=0;i<190;i++){
  let x=rand()*125,y=152+rand()*8;if(x>58&&x<86)continue;
  box(x,y,1+rand()*3,1,i%7===0?sunny:i%3?white:dark)
 }
 for(let i=0;i<72;i++){const x=rand()*121,y=161+(125-x)*.07+rand()*4;box(x,y,1+rand()*3,1,i%3?shade:mid)}
 for(let i=0;i<6;i++){let x=89+i*8;box(x,155+i*.48,2,10,beam);box(x,155+i*.48,2,2,timber)}
 box(88,158,47,2,beam);box(88,157,47,1,timber);
 for(let x=88;x<132;x+=4)box(x,159,3,1,wall);
 // Broken reflections of the treeline, roof and lamp windows.
 for(let i=0;i<430;i++){
  const x=rand()*134,y=164+rand()*43;
  if(y<171+(132-x)*.02+Math.sin(x/20)*3+rand()*10)box(x,y,2+rand()*9,1,i%3?dark:shade);
  if(x>47&&x<98&&y<196&&i%3===0)box(x,y,2+rand()*4,1,i%2?roof:beam)
 }
 if(e.day<.56)for(let i=0;i<58;i++){const y=168+rand()*34,x=[55,68,87][i%3]+(rand()-.5)*(y-157)*.34;box(x,y,1+rand()*4,1,i%5?wall:gold)}
 // A moored skiff, with its keel and a pair of oars.
 poly([[141,173],[171,173],[166,178],[146,178]],shade);box(142,173,28,1,timber);box(146,175,19,1,wall);
 line(156,170,165,180,beam);box(164,179,3,2,timber);box(143,179,25,1,water[3]);
 for(const [x,y,h] of [[-4,196,95],[14,205,75],[31,213,48],[234,208,63],[246,209,94]])fir(x,y,h,false);
 poly([[0,187],[33,199],[53,202],[83,213],[113,220],[0,220]],shade);
 poly([[240,180],[213,194],[200,208],[160,220],[240,220]],dark);
 for(let i=0;i<310;i++){let x=rand()*240,y=185+rand()*35;if(x>(y-183)*2.35&&x<241-(y-183)*1.72)continue;
  const h=rand()*6+1;line(x,y,x+(rand()-.5)*5,y-h,i%3?needle:tip);
  if(i%5===0)box(x,y-h,2,1,i%2?sunny:white)}
}
function lakeLight(g,e){
 const {box,tone,line}=art(g,e),t=e.t||0,moon=e.day<.18;
 const gleam=tone(0xe6efd3,0x8fbadb,0xffd080),lit=tone(0xfff5c1,0xffc16e,0xffd490);
 const sx=moon?176:e.sunX;
 for(let i=0;i<83;i++){
  const y=139+(i*37)%74,x=sx+Math.sin(i*12.4+t*.77)*(4+(y-139)*.36)+Math.cos(i*3)*5;
  if((x<132&&y<167)||(x<170&&x>141&&y>171&&y<180)||x<40||x>219)continue;
  g.globalAlpha=(.26+.25*Math.sin(t*1.45+i))*(e.rain?.42:1);box(x,y,2+(i%8),1,gleam)
 }
 if(e.day<.57){for(let i=0;i<23;i++){g.globalAlpha=.4+.35*Math.sin(i+t*1.3);
  box([53,67,86][i%3]+Math.sin(i*3+t*.7)*4,168+i*13%31,1+i%5,1,lit)}}
 for(let i=0;i<7;i++){const f=(t*.13+i/7)%1;g.globalAlpha=.5*(1-f);box(87+f*14+Math.sin(t*.8+f*8)*2,99-f*22,2+f*6,1+f*2,gleam)}
 g.globalAlpha=1;
 if(e.day>.3&&!e.rain)for(let i=0;i<3;i++){const x=(t*2.2+137+i*13)%276-10,y=85+Math.sin(t*.43+i)*4+i%2*4;const f=Math.sin(t*3+i)>0?2:0;line(x-3,y-f,x,y,'#3c5a60');line(x,y,x+3,y-f,'#3c5a60')}
}
function skyDetails(g,e){
 const {rand,tone,box,oval}=art(g,e,2459);
 for(let i=0;i<7;i++){let x=(i*71+9+(e.t||0)*(.37+i*.05))%285-25,y=122+i*11%75;
  const c=tone(0xdce2cf,0x495b76),shadow=tone(0xb6c6bf,0x2d435d);
  oval(x,y,11+i*2,3+i%2,shadow);oval(x-2,y-3,8+i,3,c);box(x-13,y+2,28+i*2,1,c);
 }
 if(e.day<.22)for(let i=0;i<10;i++){let x=F(rand()*240),y=100+rand()*100;box(x,y,1,1,tone(0xffe8a1,0xe0ddb7))}
}
let key='',frozen=null;
function village(g,e){const a=art(g,e,3891),{rand,tone,box,line,poly,hill,pine,shrub,ink,pale,stone,leaf,sage,moss,gold}=a;hill(113,9,[tone(0x8aa8a1,0x47576c),sage,leaf],1.6);const dirt=tone(0xbc9a73,0x57515b);box(0,147,240,73,sage);poly([[122,145],[151,145],[210,220],[114,220]],dirt);for(let i=0;i<110;i++){let x=rand()*240,y=143+rand()*77;if(x<117||x>180){box(x,y,1+rand()*5,1,i%4?moss:leaf)}}const brick=tone(0xc7ac85,0x6d6470),roof=tone(0x865e4d,0x433b50);function home(x,y,w){box(x,y-w*.42,w,w*.45,brick);poly([[x-3,y-w*.42],[x+w*.48,y-w*.83],[x+w+3,y-w*.42]],roof);line(x-4,y-w*.42,x+w+4,y-w*.42,ink,2);for(let i=0;i<2;i++)box(x+5+i*(w-12),y-w*.27,4,5,e.day<.38?gold:stone);box(x+w*.43,y-w*.24,w*.16,w*.24,ink);box(x+w-8,y-w*.76,3,6,roof)}home(25,154,39);home(71,164,46);home(173,158,38);for(let i=0;i<26;i++)shrub(rand()*240,153+rand()*64,6+rand()*14);for(let i=0;i<8;i++)pine(8+i*28,154,13+rand()*19);for(let i=0;i<21;i++){let x=128+(rand()-.45)*(12+i*4),y=155+i*3;box(x,y,2,1,stone)}}
function riverWalk(g,e){const a=art(g,e,4803),{rand,tone,box,line,poly,hill,shrub,pine,river,boat,ink,pale,stone,leaf,sage,moss,gold,water,foam}=a;hill(110,9,[tone(0x9bb5a6,0x47586f),sage,leaf],.2);river(142);poly([[0,141],[45,136],[102,143],[144,160],[112,182],[48,198],[0,207]],leaf);poly([[0,159],[63,153],[102,157],[107,167],[55,190],[0,191]],stone);for(let i=0;i<36;i++){let x=rand()*95,y=143+rand()*51;shrub(x,y,8+rand()*12)}boat(177,177,1.15);let wood=tone(0x89634c,0x4c4250);box(48,145,30,3,wood);for(let x of [51,63,75]){box(x,133,2,12,wood);if(e.day<.4)box(x-1,133,3,3,gold)}poly([[43,133],[53,125],[74,125],[84,133]],tone(0x925f48,0x4d4550));for(let i=0;i<47;i++)box(rand()*104,192+rand()*28,1+rand()*2,1,moss)}
window.drawRegional=function(g,e,kind){
 const k=[kind,R(e.day*20),R(e.dusk*20),R((e.rain||0)*10),R((e.snow||0)*10)].join(':');
 if(kind==='sky'){skyDetails(g,e);return}
 if(!frozen||k!==key){key=k;frozen=document.createElement('canvas');frozen.width=W;frozen.height=H;const p=frozen.getContext('2d');if(kind==='homeLake')homeLake(p,e);else if(kind==='homeRural')village(p,e);else if(kind==='homeRiver')riverWalk(p,e);else dunes(p,e,kind==='homeDesert'?'generic':'dunhuang')}
 g.drawImage(frozen,0,0);if(kind==='homeLake')lakeLight(g,e);
};
const artists={wall:greatwall,guilin:guilin,dunhuang:(g,e)=>dunes(g,e,'dunhuang'),giza:(g,e)=>dunes(g,e,'giza'),taj:taj,opera:opera,golden:bridgeScene};
let worldCacheKey='',worldCache=null;
window.drawWorldArtwork=function(g,item,e){
 if(item.kind==='city'){window.drawLandmarkCity(g,Object.assign({},e,{city:item.city}));return}
 const k=[item.id,R(e.day*20),R(e.dusk*20)].join(':');
 if(!worldCache||k!==worldCacheKey){worldCacheKey=k;worldCache=document.createElement('canvas');worldCache.width=W;worldCache.height=H;const fn=artists[item.id]||(window.EXTRA_WORLD_ARTISTS||{})[item.id];if(fn)fn(worldCache.getContext('2d'),e);else {worldCache=null;throw new Error('Missing scene artist '+item.id)}}
 g.drawImage(worldCache,0,0);if(window.drawPostcardMotion)drawPostcardMotion(g,item.id,e);
 if(['guilin','opera','golden','taj'].includes(item.id)){const p=art(g,e);g.save();g.globalAlpha=.35;for(let i=0;i<42;i++){const x=(i*79+(e.t||0)*1.7)%240,y=172+i*37%48;p.box(x,y,1+Math.max(1,Math.sin(i+(e.t||0)*.8)*3),1,p.foam)}g.restore()}
};
})();