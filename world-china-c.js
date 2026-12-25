/* v2.7 - sixteen new China scenery originals. All pixel shapes hand-authored. */
(function(){
'use strict';
const A=(g,e,n)=>window.worldArtHelpers(g,e,n);
const R=Math.round;
function roof(a,x,y,w,h,p){
 const {poly,box,line}=a;
 poly([[x-w*.50,y],[x-w*.42,y-1],[x-w*.32,y-h*.4],[x-w*.23,y-h*.85],[x-2,y-h],[x+2,y-h],[x+w*.23,y-h*.85],[x+w*.32,y-h*.4],[x+w*.42,y-1],[x+w*.50,y]],p.top);
 poly([[x,y-h],[x+w*.23,y-h*.85],[x+w*.32,y-h*.4],[x+w*.42,y-1],[x+w*.50,y],[x,y]],p.shade);
 for(let i=1;i<9;i++){let q=i/9;line(x+w*(q-.5)*.43,y-h*.79,x+w*(q-.5)*.85,y-2,p.ridge)}
 box(x-w/2-2,y,w+4,2,p.ridge);
}
function wall(a,x,y,w,h,lit=false){
 const {tone,box,line}=a;
 const pale=tone(0xece2cf,0xa09daa),dark=tone(0x5e675f,0x596477),wood=tone(0x88654a,0x785767);
 box(x,y-h,w,h,pale);box(x+w*.8,y-h,w*.2,h,tone(0xbfc0b4,0x68798a));
 box(x-2,y-h-2,w+4,3,dark);
 for(let i=0;i<3;i++){let q=x+w*(.12+i*.21);box(q,y-h-6-i*4,w*.26,6+i*4,pale);box(q-1,y-h-7-i*4,w*.29,2,dark)}
 box(x+w*.4,y-17,9,17,wood);box(x+w*.4+2,y-14,5,14,lit?a.gold:dark);
}
function roofPalette(a,style){
 const t=a.tone;
 return style==='gold'?{top:t(0xddad43,0xb48c5f),shade:t(0xb89635,0x805946),ridge:t(0x568367,0x84a393)}:style==='blue'?{top:t(0x627e81,0x4d5e7a),shade:t(0x3f626c,0x354763),ridge:t(0xbdc1ab,0xa1a7b3)}:{top:t(0x6d7167,0x4b5d71),shade:t(0x4c5554,0x354761),ridge:t(0xb4a47e,0xb59c85)};
}
function pavilion(a,e,x,y,w,h,style='gray',upper=false){
 const {tone,box,line}=a;
 const red=tone(0xa65e42,0x915b5a),brown=tone(0x623e36,0x4a4251),light=tone(0xd6bd83,0xf5bd73);
 const p=roofPalette(a,style);
 box(x-w*.44,y-h,w*.88,h,red);
 for(let i=0;i<5;i++){let q=x-w*.4+i*w*.2;box(q,y-h+1,Math.max(3,w*.13),h-1,brown);box(q+1,y-h+3,Math.max(1,w*.1-1),h-5,e.day<.42?light:tone(0x75958a,0x526b79));box(q-1,y-h,2,h,red)}
 box(x-w*.45,y-2,w*.9,3,a.stone);roof(a,x,y-h,w,h*.53+4,p);
 if(upper){box(x-w*.20,y-h*1.5,w*.40,5,red);roof(a,x,y-h*1.5,w*.51,h*.27+3,p)}
}
function towers(a,e,y,rows){
 const {tone,box,poly,rand}=a;
 for(let [x,w,h,k] of rows){
 const c=tone(0x8ca8a8,0x3a536d),side=tone(0x657f89,0x2d445d);
 box(x,y-h,w,h,c);box(x+w*.72,y-h,w*.28,h,side);
 if(k===1)box(x+w*.46,y-h-7,2,7,side);if(k===2)poly([[x,y-h],[x+w*.4,y-h-9],[x+w,y-h]],c);
 for(let xx=x+3;xx<x+w-2;xx+=5)for(let yy=y-h+5;yy<y-3;yy+=6)box(xx,yy,2,2,e.day<.46&&rand()<.54?a.gold:tone(0xb1c6b8,0x597e92))
 }
}
function ground(a,y,c){a.box(0,y,240,220-y,c);for(let i=0;i<100;i++)a.box(a.rand()*240,y+a.rand()*(220-y),1+a.rand()*4,1,a.moss)}
function path(a,x,y,w,c){a.poly([[x-w*.18,y],[x+w*.18,y],[x+w/2,220],[x-w/2,220]],c);for(let yy=y+4;yy<220;yy+=Math.max(4,(yy-y)*.12))a.line(x-w*(yy-y)/(220-y)*.46,yy,x+w*(yy-y)/(220-y)*.46,yy,a.stone)}
function arc(a,x,y,rx,ry,color,w=1){
 for(let i=0;i<90;i++){let t=Math.PI+i*Math.PI/90,u=Math.PI+(i+1)*Math.PI/90;a.line(x+rx*Math.cos(t),y+ry*Math.sin(t),x+rx*Math.cos(u),y+ry*Math.sin(u),color,w)}
}
function rock(a,p,main,shadow,edge){
 let {box,poly,line,rand}=a;poly(p,main);
 let X=Math.min(...p.map(q=>q[0])),Y=Math.min(...p.map(q=>q[1])),x2=Math.max(...p.map(q=>q[0])),y2=Math.max(...p.map(q=>q[1]));
 function inside(x,y){let b=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let u=p[i],v=p[j];if((u[1]>y)!=(v[1]>y)&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])b=!b}return b}
 for(let i=0;i<160;i++){let x=X+rand()*(x2-X),y=Y+rand()*(y2-Y);if(inside(x,y))box(x,y,1+rand()*2,1+rand()*4,i%4?edge:shadow)}
}
function tiles(a,r,y,h){
 const {tone,box,line}=a;
 for(let yy=y;yy<y+h;yy+=5){line(r[0],yy,r[1],yy,tone(0xbdb19a,0x6d7886));for(let x=r[0]+(yy%2)*4;x<r[1];x+=8)box(x,yy,1,4,tone(0x8d887d,0x46576a))}
}
function taipei101(g,e){
 const a=A(g,e,270001),{tone,box,line,poly,hill,shrub}=a;
 hill(126,16,[tone(0x9ab2ac,0x466276),tone(0x74978c,0x36546a)],.8);
 towers(a,e,168,[[0,21,33,0],[22,14,48,1],[38,17,40,0],[56,19,59,2],[76,15,42,0],[150,12,50,0],[163,20,70,1],[186,17,45,0],[205,16,56,0],[223,17,45,2]]);
 const glass=tone(0x77a79e,0x46718a),dark=tone(0x3d7777,0x274c68),trim=tone(0xa8d0bf,0x83b5b0),gold=tone(0xb5c596,0xf3cf91);
 // Eight distinct stacked bamboo-like sections, flared at the upper lip.
 box(101,139,38,29,glass);box(131,139,8,29,dark);
 for(let i=0;i<8;i++){let y=136-i*11,w=39-i*1.5;
  poly([[120-w*.37,y],[120-w*.48,y-9],[120+w*.48,y-9],[120+w*.37,y]],glass);
  poly([[124,y],[125,y-9],[120+w*.48,y-9],[120+w*.37,y]],dark);
  line(120-w*.49,y-10,120+w*.49,y-10,trim);
  for(let q=-2;q<=2;q++)box(120+q*w*.16,y-7,1,6,q%2?trim:gold);
  for(let x=120-w*.32;x<120+w*.33;x+=5)box(x,y-6,2,2,e.day<.4&&((x+i)%3<1)?gold:glass)
 }
 box(110,40,20,11,dark);box(114,28,12,12,glass);box(118,14,4,15,trim);box(119,10,2,8,a.gold);
 line(120,30,120,167,trim);box(94,166,52,5,a.stone);
 ground(a,173,tone(0x91a795,0x546778));path(a,120,174,156,tone(0xc0c4ac,0x7f8b99));
 for(let x of [12,42,75,170,205,232])shrub(x,199,17)
}
function gulangyu(g,e){
 const a=A(g,e,270002),{tone,rand,box,line,poly,oval,hill,river,boat,shrub}=a;
 hill(129,8,[tone(0xaac2ba,0x52768b),tone(0x86aaa2,0x3e6075)],1);
 river(144);const land=tone(0x809a6e,0x4a6569),stone=tone(0xc0b9a8,0x7b8392),dark=tone(0x898e85,0x576879);
 poly([[0,153],[16,143],[38,138],[61,100],[87,83],[111,60],[136,85],[168,119],[209,134],[239,147],[239,181],[210,185],[167,178],[126,192],[63,164],[24,173],[0,171]],land);
 rock(a,[[67,125],[80,90],[104,67],[116,62],[139,79],[152,115],[132,135],[101,137]],stone,dark,a.pale);
 box(100,65,18,3,a.stone);line(101,66,99,74,a.ink);line(117,65,119,74,a.ink);line(100,71,118,71,a.ink);
 for(let i=0;i<48;i++){let x=rand()*238,y=120+rand()*40;if(Math.abs(x-115)>30)shrub(x,y,8+rand()*12)}
 // Colonial red tile villas atop greenery, with verandas and arched windows.
 const red=tone(0xb66755,0x9b625c),shadow=tone(0x864b43,0x5d495c),pale=tone(0xe9d4bc,0xa39da8);
 function villa(x,y,w,h){box(x,y-h,w,h,pale);box(x+w*.78,y-h,w*.22,h,a.stone);poly([[x-4,y-h],[x+w*.45,y-h-13],[x+w+4,y-h]],red);line(x+w*.45,y-h-13,x+w+4,y-h,shadow,2);
 for(let xx=x+4;xx<x+w-3;xx+=9){box(xx,y-h+5,5,h-9,e.day<.42?a.gold:a.ink);oval(xx+2,y-h+5,3,3,shadow);box(xx-1,y-h+4,1,h-7,pale)}
 line(x-2,y-8,x+w+2,y-8,pale,2)}
 villa(16,150,36,21);villa(63,148,35,23);villa(147,144,40,30);villa(194,160,36,25);villa(114,165,35,22);
 for(let i=0;i<20;i++){let x=rand()*240,y=185+rand()*30;box(x,y,3+rand()*5,1,a.foam)}
 boat(35,195,1);boat(193,207,.85)
}
function fuzhou(g,e){
 const a=A(g,e,270003),{tone,box,line,poly,hill,shrub}=a;
 const white=tone(0xe2dfd0,0x8d95a4),shadow=tone(0xabb2a8,0x617385),roofc=tone(0x506260,0x42566b),wood=tone(0x7f5c48,0x715261);
 hill(114,8,[tone(0xb7c7b5,0x5b7885),a.sage],.8);
 // Deep lane perspective between decorated walls and horse-saddle roofline.
 ground(a,140,tone(0xb4b5a7,0x646f80));path(a,121,140,190,tone(0xd6d1bb,0x84909b));
 for(let side of [-1,1]){
  let start=side<0?0:240;
  for(let j=3;j>=0;j--){let x=side<0?31*j:240-31*j,y=145+j*2,w=45-j*4,h=78-j*14;
   let a0=x+(side<0?0:-w),a1=a0+w;
   poly([[a0,y-h],[a1,y-h+8],[a1,y],[a0,y+21]],white);
   poly([[a0,y-h],[a0+(side<0?6:w-6),y-h+3],[a0+(side<0?6:w-6),y+8],[a0,y+21]],shadow);
   poly([[a0-2,y-h],[a0+8,y-h-13],[a0+w*.49,y-h-8],[a1-5,y-h-14],[a1+2,y-h+8]],roofc);
   for(let k=0;k<3;k++)line(a0+2,y-h+k,a1-3,y-h+8+k,white);
   box(a0+w*.32,y-25,w*.31,28,wood);box(a0+w*.34,y-23,w*.27,25,e.day<.42?a.gold:a.ink);
   box(a0+w*.25,y-26,w*.44,3,roofc);box(a0+w*.46,y-32,4,5,tone(0xb94e36,0xc85f55));
  }
 }
 // distant alley moon door and red lanterns.
 box(108,122,24,30,shadow);arc(a,120,128,12,10,roofc,3);box(112,128,16,24,a.ink);
 for(let [x,y] of [[53,124],[186,122],[91,137],[154,138]]){box(x,y,1,8,roofc);a.oval(x,y+11,5,5,tone(0xcb654f,0xe47c53));box(x-1,y+15,2,3,a.gold)}
 for(let yy=160;yy<220;yy+=6){line(101-(yy-160)*.7,yy,139+(yy-160)*.7,yy,shadow);line(120+yy%3,yy,120+yy%3,yy+5,shadow)}
 shrub(25,217,21);shrub(214,214,17)
}
function tianxin(g,e){
 const a=A(g,e,270004),{tone,box,line,poly,hill,pine,shrub}=a;
 const brick=tone(0xa99983,0x647384),shade=tone(0x776f68,0x4d5969),light=tone(0xc3b39b,0x84919b);
 hill(135,11,[tone(0x98b2a1,0x4b6b7d),tone(0x749288,0x3a586b)],.5);
 ground(a,156,a.leaf);poly([[0,142],[54,134],[186,134],[239,142],[239,181],[0,181]],brick);tiles(a,[0,240],145,36);
 box(0,137,240,6,light);for(let x=1;x<240;x+=13)box(x,132,8,7,brick);
 // Changsha's Tianxin pavilion on the ancient city wall, three tiers.
 box(56,128,128,9,light);pavilion(a,e,120,128,113,26,'gray');pavilion(a,e,120,99,83,22,'gray');pavilion(a,e,120,74,56,19,'gray',true);
 for(let x of [36,202]){pavilion(a,e,x,135,32,14,'gray');pine(x,147,17)}
 const steps=tone(0xd7cbb4,0x8b98a3);poly([[98,177],[143,177],[176,220],[64,220]],steps);for(let y=178;y<220;y+=4)line(97-(y-178)*.74,y,144+(y-178)*.74,y,shade);
 for(let x of [11,31,53,189,211,232])shrub(x,199,18)
}
function erqi(g,e){
 const a=A(g,e,270005),{tone,box,line,poly,oval,hill,shrub}=a;
 hill(126,5,[tone(0xaabdb6,0x586b81),a.sage],1.3);
 towers(a,e,158,[[0,20,40,1],[22,18,50,0],[42,15,35,0],[185,17,52,0],[204,19,37,2],[225,16,40,0]]);
 const cream=tone(0xf0d8bf,0xadabae),red=tone(0xb35643,0x945c64),dark=tone(0x854d46,0x5d5366),roofc=tone(0x668079,0x506678);
 box(68,148,104,13,cream);box(76,137,88,13,red);box(83,87,74,51,red);
 // Connected base under two red-brick square memorial clock towers.
 for(let x of [100,140]){
  box(x-17,58,34,84,cream);box(x-12,63,23,77,red);box(x+12,61,5,80,dark);
  for(let yy=90;yy<138;yy+=8){box(x-7,yy,5,5,e.day<.44?a.gold:dark);box(x+3,yy,5,5,e.day<.44?a.gold:dark);line(x-16,yy-2,x+16,yy-2,cream)}
  box(x-19,57,38,4,cream);poly([[x-21,56],[x-13,48],[x-8,41],[x+8,41],[x+13,48],[x+21,56]],roofc);
  box(x-2,29,4,13,dark);box(x-5,29,10,3,cream);oval(x,25,5,4,a.gold);
  oval(x,76,11,11,cream);oval(x,76,9,9,a.pale);line(x,76,x,70,dark);line(x,76,x+6,77,dark);for(let j=0;j<12;j++)box(x+Math.cos(j*Math.PI/6)*8,76+Math.sin(j*Math.PI/6)*8,1,1,dark)
 }
 box(113,114,14,29,dark);box(116,116,8,24,e.day<.44?a.gold:a.ink);
 ground(a,161,tone(0xb3ae9a,0x677582));path(a,120,161,182,tone(0xcec6ae,0x84919b));for(let x of [10,32,56,184,207,230])shrub(x,198,15)
}
function tengwang(g,e){
 const a=A(g,e,270006),{tone,box,line,poly,hill,river,boat,shrub}=a;
 hill(128,7,[tone(0xa0beb0,0x4e6a7c),tone(0x83a399,0x3a586b)],.6);
 towers(a,e,149,[[0,16,30,0],[18,14,34,0],[34,14,23,1],[195,17,36,0],[214,10,27,1],[226,14,25,0]]);
 river(175);poly([[0,158],[54,154],[183,154],[239,158],[239,174],[0,176]],a.leaf);
 const stone=tone(0xd4c4a7,0x8a929f);box(47,157,144,17,stone);tiles(a,[50,190],159,13);
 // Layered Ganjiang river pavilion, sweeping gray eaves, red pillars and symmetrical balconies.
 for(let i=0;i<5;i++){let y=154-i*20,w=118-i*15;pavilion(a,e,120,y,w,19,'gray');box(120-w*.41,y-3,w*.82,4,a.pale);for(let q=0;q<7;q++)box(120-w*.39+q*w*.13,y-7,1,5,a.stone)}
 const p=roofPalette(a,'gray');roof(a,120,50,50,12,p);box(118,32,4,8,a.gold);
 for(let x of [23,218]){pavilion(a,e,x,159,33,14,'gray');shrub(x,172,17)}
 boat(38,195,1.1);boat(192,204,.8)
}
function shenyang(g,e){
 const a=A(g,e,270007),{tone,box,line,poly,hill}=a;
 hill(122,8,[tone(0xb3c0ad,0x596e80),a.sage],.8);
 ground(a,148,tone(0xb4a88b,0x64737f));path(a,120,149,170,tone(0xd5c8ae,0x89949d));
 const red=tone(0xb76144,0x91595b),dark=tone(0x70443c,0x534151),cream=tone(0xdbc7a7,0x8b98a3),green=tone(0x4e8a65,0x76a390),gold=tone(0xe2b349,0xb89161);
 // Low octagonal platform with corner diagonal facets and sweeping roof.
 poly([[64,151],[75,144],[165,144],[177,151],[177,159],[64,159]],cream);box(82,92,76,51,red);
 poly([[64,141],[81,128],[81,94],[62,105]],dark);poly([[158,94],[178,105],[176,141],[158,128]],dark);
 for(let x of [84,101,119,137,154]){box(x,95,4,47,cream);box(x+4,100,8,37,e.day<.42?a.gold:dark)}
 box(64,140,113,4,cream);
 const p=[[50,95],[64,88],[80,65],[98,49],[120,37],[142,49],[160,65],[176,88],[190,95]];
 poly([...p,[180,100],[60,100]],gold);
 poly([[120,37],[142,49],[160,65],[176,88],[190,95],[120,100]],tone(0xc79938,0x896752));
 for(let x=58;x<183;x+=8)line(120,39,x,94,green);
 box(51,95,138,4,green);box(114,29,12,9,gold);box(118,21,4,9,a.gold);
 // side pavilions suggest palace court, balanced from main ceremonial Da Zheng hall.
 for(let x of [25,215]){pavilion(a,e,x,151,32,17,'gold');box(x-11,151,22,4,cream)}
 for(let i=0;i<5;i++)line(93-i*2,160+i*3,147+i*2,160+i*3,a.stone)
}
function baotu(g,e){
 const a=A(g,e,270008),{tone,rand,box,line,poly,oval,hill,shrub}=a;
 hill(115,7,[tone(0xafc6b1,0x536e7c),a.sage],.4);
 const water=tone(0x68ac91,0x416879),deep=tone(0x368c84,0x2b4c68),foam=tone(0xe6eed3,0xa4bcc6),white=tone(0xe1d7bc,0xa4a4a4);
 ground(a,140,a.leaf);pavilion(a,e,173,145,95,29,'gray',true);
 box(0,144,98,11,white);for(let x=7;x<90;x+=9)box(x,142,2,8,a.stone);
 poly([[5,160],[25,146],[88,147],[129,150],[182,146],[233,159],[235,207],[198,220],[28,220],[5,205]],white);
 poly([[11,162],[27,152],[90,152],[130,155],[180,152],[227,163],[231,205],[196,219],[29,219],[11,203]],water);
 for(let i=0;i<190;i++){let x=rand()*215+12,y=157+rand()*59;box(x,y,2+rand()*5,1,i%3?deep:foam)}
 // Three real spring mouths, bubbling upward with overlapping white rings.
 for(let [x,y] of [[77,184],[122,173],[164,188]]){
  oval(x,y,15,5,deep);oval(x,y-1,12,3,foam);oval(x,y-1,8,3,water);
  for(let j=0;j<7;j++){let u=x+(rand()-.5)*8,v=y-4-rand()*10;box(u,v,1+rand()*2,1,foam)}
  box(x-1,y-11,3,10,foam);box(x+3,y-8,2,6,foam);box(x-5,y-6,2,4,foam)
 }
 for(let x of [4,20,220,238])shrub(x,160,25)
}
function jinci(g,e){
 const a=A(g,e,270009),{tone,box,line,poly,oval,hill,shrub,rand}=a;
 const leaf=tone(0x507758,0x315557),bark=tone(0x77674b,0x69545a),pale=tone(0xd2c5aa,0x81909b),shadow=tone(0x988c79,0x536679);
 hill(111,11,[tone(0x9cb29b,0x4d6579),a.sage],.8);ground(a,145,a.leaf);
 // Holy Mother Hall: broad roof, two eaves, narrow verandah and white platform.
 box(64,142,112,8,pale);pavilion(a,e,120,142,120,32,'gray');pavilion(a,e,120,107,98,20,'gray');
 box(79,110,82,3,tone(0x497c6e,0x5a8990));
 for(let x of [83,98,113,128,143,158]){box(x,113,2,28,pale);line(x,118,x+3,137,a.stone)}
 // Fish Pond Flying Bridge: cross plan on turquoise pool.
 a.oval(121,181,80,37,a.water);poly([[33,178],[204,178],[204,187],[33,187]],pale);poly([[111,149],[131,149],[150,220],[91,220]],pale);
 for(let x=36;x<203;x+=9){box(x,177,2,9,shadow);box(x,176,4,2,pale)}
 for(let i=0;i<7;i++){let y=150+i*10,w=10+i*3;line(121-w,y,121+w,y,shadow);box(121-w,y,2,5,shadow);box(121+w,y,2,5,shadow)}
 // Ancient gnarled cypress flanking the temple.
 for(let [x,y] of [[42,169],[201,173]]){line(x,y,x-5,y-56,bark,6);line(x-5,y-48,x-18,y-72,bark,3);line(x-4,y-43,x+17,y-65,bark,4);
  for(let i=0;i<70;i++){let xx=x-22+rand()*45,yy=y-88+rand()*35;oval(xx,yy,3+rand()*6,2+rand()*3,i%3?leaf:a.sage)}}
 for(let x of [15,228])shrub(x,203,18)
}
function grassland(g,e){
 const a=A(g,e,270010),{tone,box,line,poly,oval,hill,rand}=a;
 hill(124,12,[tone(0xacc9a2,0x4d6879),tone(0x8cac75,0x3e6269),tone(0x77985c,0x34585c)],.6);
 ground(a,157,tone(0x89a869,0x476961));poly([[0,187],[87,169],[145,169],[239,191],[239,220],[0,220]],tone(0x658c55,0x325959));
 // White ger tents on a wide open Inner Mongolia grassland.
 function ger(x,y,w,h){
 const canvas=tone(0xf1ead6,0xc1b5b2),shade=tone(0xbac6b1,0x8591a0),blue=tone(0x488b9c,0x598ba6);
 oval(x,y+1,w*.61,4,a.ink);box(x-w/2,y-h*.42,w,h*.42,canvas);poly([[x-w/2,y-h*.42],[x-w*.39,y-h*.8],[x-w*.09,y-h],[x+w*.09,y-h],[x+w*.39,y-h*.8],[x+w/2,y-h*.42]],canvas);
 poly([[x,y-h],[x+w*.39,y-h*.8],[x+w/2,y-h*.42],[x+w*.5,y],[x+w*.17,y]],shade);
 box(x-w/2,y-h*.42,w,2,blue);box(x-w/2,y-2,w,2,blue);box(x-4,y-h*.33,8,h*.33,e.day<.43?a.gold:blue);
 oval(x,y-h+1,5,2,blue);box(x-1,y-h-6,2,6,a.stone);
 for(let q=-2;q<=2;q++)line(x+q*w*.12,y-h*.42,x+q*w*.16,y-3,shade)
 }
 ger(24,158,28,20);ger(209,169,32,24);ger(165,187,43,32);ger(69,203,55,38);ger(122,171,36,24);
 // Sheep, grass tufts, tiny horses in open meadow.
 const wool=tone(0xf0e5ca,0xa6a6ad);
 for(let i=0;i<27;i++){let x=rand()*240,y=180+rand()*27;if(x<43||x>185||y>206){oval(x,y,3,2,wool);box(x+3,y,2,2,a.ink);box(x-1,y+2,1,2,a.ink);box(x+1,y+2,1,2,a.ink)}}
 for(let i=0;i<70;i++){let x=rand()*240,y=174+rand()*46;line(x,y,x+1,y-3,a.moss)}
}
function bazaar(g,e){
 const a=A(g,e,270011),{tone,box,line,poly,oval,hill}=a;
 const sand=tone(0xcba77d,0x856e79),brick=tone(0xa87555,0x785569),dark=tone(0x6e5241,0x504756),pale=tone(0xe5c59a,0xb2a1a0),green=tone(0x598b83,0x6594a6);
 hill(119,8,[tone(0xc1b29f,0x807a87),tone(0xb6a08a,0x706c79)],.4);ground(a,151,tone(0xc0a582,0x74677a));
 function dome(x,y,w,h){poly([[x-w/2,y],[x-w*.45,y-h*.42],[x-w*.27,y-h*.76],[x,y-h],[x+w*.27,y-h*.76],[x+w*.45,y-h*.42],[x+w/2,y]],green);line(x,y-h,x,y-h-6,a.gold,2)}
 function archDoor(x,y,w,h){box(x-w/2,y-h*.68,w,h*.68,dark);poly([[x-w/2,y-h*.65],[x-w*.28,y-h*.83],[x,y-h],[x+w*.28,y-h*.83],[x+w/2,y-h*.65]],dark);box(x-w*.31,y-h*.43,w*.62,h*.43,e.day<.4?a.gold:brick)}
 box(32,115,178,38,sand);tiles(a,[32,210],116,36);dome(78,115,53,29);dome(163,115,60,33);
 archDoor(78,152,28,29);archDoor(163,152,30,29);
 // Grand Bazaar observation tower inspired by the brick minaret: decorative bands and taper.
 poly([[106,154],[111,55],[129,55],[134,154]],brick);poly([[123,57],[129,55],[134,154],[126,154]],dark);
 for(let y=64;y<151;y+=16){box(109,y,23,3,pale);for(let x=111;x<131;x+=5){box(x,y-7,3,4,green);box(x+1,y-5,1,1,pale)}}
 box(106,52,28,4,pale);box(111,45,18,8,sand);dome(120,45,22,17);
 // Side bazaars and stylized rug awnings.
 for(let x of [4,217]){box(x,131,22,23,sand);dome(x+11,131,23,14);archDoor(x+11,154,12,17)}
 for(let x=24;x<221;x+=19){box(x,167,14,2,dark);box(x,159,14,8,x%2?green:brick);line(x,165,x+14,165,pale)}
 path(a,120,156,178,pale)
}
function lijiang(g,e){
 const a=A(g,e,270012),{tone,box,line,poly,oval,hill,shrub,rand}=a;
 const snow=tone(0xe6e7d9,0x9cacc0),rockc=tone(0x99aeba,0x4e687f),white=tone(0xe1cebb,0x909aa6),wood=tone(0x875b44,0x70505b),dark=tone(0x4c645f,0x42576c);
 // Snow mountain above Naxi village roofscape.
 poly([[0,117],[38,89],[66,62],[93,89],[130,53],[160,83],[189,67],[239,116],[239,151],[0,151]],rockc);
 for(let [x,y] of [[66,62],[130,53],[189,67]])poly([[x-16,y+19],[x,y],[x+17,y+18],[x+6,y+15],[x,y+10],[x-4,y+14]],snow);
 hill(130,9,[tone(0x819a7d,0x435a6d)],1.4);
 ground(a,147,tone(0x8fa68f,0x546e79));poly([[103,146],[139,146],[173,191],[195,220],[40,220],[66,190]],a.water);
 for(let i=0;i<100;i++){let y=151+rand()*67,x=120+(rand()-.5)*(34+(y-151)*1.6);box(x,y,2+rand()*5,1,a.foam)}
 function house(x,y,w,h){box(x,y-h,w,h,white);box(x+w*.72,y-h,w*.28,h,a.stone);for(let xx=x+4;xx<x+w-4;xx+=9){box(xx,y-h+8,5,9,wood);box(xx+1,y-h+10,3,5,e.day<.4?a.gold:dark)}roof(a,x+w/2,y-h,w+9,10,roofPalette(a,'gray'));box(x+w*.4,y-13,10,13,wood);line(x,y-1,x+w,y-1,dark)}
 house(0,172,42,48);house(40,160,35,39);house(74,151,29,30);house(140,151,30,34);house(169,161,35,44);house(202,177,38,50);
 // Single stone arch across a narrow stream; overlaid side rims.
 arc(a,120,189,32,26,a.stone,8);arc(a,120,190,34,29,a.pale,2);line(82,179,100,162,a.stone,3);line(140,162,158,179,a.stone,3);
 for(let x of [25,52,185,215])shrub(x,194,17)
}
function stoneforest(g,e){
 const a=A(g,e,270013),{tone,box,line,poly,oval,hill,rand,shrub}=a;
 const stone=tone(0xc2c7ba,0x8b99a8),shadow=tone(0x7b8982,0x4b5c70),edge=tone(0x9ca99f,0x6c8490);
 hill(129,10,[tone(0x9fb7a7,0x566c7d),a.sage],.5);ground(a,151,a.leaf);
 // Tightly clustered, blade-like limestone peaks differing from sandstone column forests.
 function spear(x,y,w,h){const p=[[x-w*.55,y],[x-w*.24,y-h*.48],[x-w*.35,y-h*.63],[x-w*.15,y-h*.82],[x,y-h],[x+w*.11,y-h*.75],[x+w*.27,y-h*.68],[x+w*.16,y-h*.5],[x+w*.47,y]];
 rock(a,p,stone,shadow,edge);poly([[x,y-h],[x+w*.13,y-h*.74],[x+w*.25,y-h*.68],[x+w*.15,y-h*.5],[x+w*.47,y],[x+.04*w,y]],shadow);
 for(let i=0;i<4;i++)line(x-w*.13+i*w*.08,y-h*.65,x-w*.19+i*w*.1,y-5,edge);
 }
 for(let i=0;i<14;i++)spear(i*18-3,161,15+rand()*11,47+rand()*46);
 spear(32,207,42,119);spear(69,191,28,99);spear(91,202,38,150);spear(158,200,41,112);spear(191,208,31,143);spear(228,214,33,88);
 poly([[109,176],[132,175],[151,220],[79,220]],tone(0xc5ba96,0x82898f));
 for(let x of [12,46,103,145,205,234])shrub(x,215,12);
 // Distinctive sparse cypress silhouettes rooted between the sharp karst blades.
 for(let [x,y] of [[69,178],[149,185],[211,201]]){line(x,y,x-4,y-17,a.ink,2);oval(x-3,y-18,8,3,a.sage)}
}
function wulong(g,e){
 const a=A(g,e,270014),{tone,box,line,poly,oval,hill,rand,pine,shrub}=a;
 hill(126,15,[tone(0xa8bcb0,0x557185),tone(0x7b9a8a,0x3d5c70)],.6);ground(a,168,a.leaf);
 const rockc=tone(0x7e8c76,0x4a6170),shadow=tone(0x516760,0x354b61),edge=tone(0xb0b7a0,0x71858a);
 // One massive natural stone arch frames a deep valley. Keep the void open by drawing outline polygons.
 const archShape=[[0,67],[30,60],[73,65],[114,48],[149,59],[197,55],[239,68],[239,209],[209,207],[186,187],[177,151],[163,125],[145,107],[120,101],[96,108],[78,129],[65,156],[60,185],[27,208],[0,218]];
 rock(a,archShape,rockc,shadow,edge);
 poly([[0,102],[35,86],[74,94],[114,77],[147,89],[187,88],[239,99],[239,118],[187,110],[161,104],[119,94],[94,101],[76,113],[58,164],[32,185],[0,194]],shadow);
 for(let i=0;i<70;i++){let x=rand()*240,y=68+rand()*27;pine(x,y,4+rand()*11)}
 // Inner valley seen below the stone bridge, a small historic courtyard and narrow river.
 poly([[79,170],[97,152],[120,147],[145,153],[169,177],[176,190],[65,190]],a.sage);
 poly([[116,159],[136,159],[154,220],[93,220]],a.water);
 for(let i=0;i<27;i++){let y=166+rand()*53,x=126+(rand()-.5)*(9+(y-160)*1.1);box(x,y,3,1,a.foam)}
 pavilion(a,e,97,181,32,13,'gray');pavilion(a,e,149,178,26,10,'gray');
 for(let x of [14,40,62,181,206,232])shrub(x,214,13+rand()*9)
}
function wildgoose(g,e){
 const a=A(g,e,270015),{tone,box,line,poly,hill,shrub}=a;
 hill(129,6,[tone(0xb0bd9d,0x586d7f),a.sage],.6);ground(a,153,tone(0xa7a889,0x62747d));path(a,120,153,170,tone(0xcabea5,0x87939a));
 const brick=tone(0xc5a077,0x947b7a),dark=tone(0x8e715d,0x5d5564),bright=tone(0xe0bd91,0xa69a99),shadow=tone(0x9e805f,0x756572);
 box(65,150,110,10,bright);tiles(a,[65,175],151,8);
 // Seven brick floors taper upward, each with a single arched opening and lintel.
 for(let i=0;i<7;i++){let y=150-i*16,w=82-i*7,h=15;
  box(120-w/2,y-h,w,h,brick);box(120+w*.3,y-h,w*.2,h,shadow);
  for(let yy=y-h+4;yy<y;yy+=4)line(120-w/2,yy,120+w/2,yy,dark);
  box(114,y-10,12,10,e.day<.42?a.gold:dark);a.oval(120,y-10,6,4,e.day<.42?a.gold:dark);
  box(120-w/2-2,y-h-2,w+4,3,bright);box(120-w/2-4,y-h,w+8,2,dark);
 }
 poly([[96,36],[105,28],[120,24],[135,28],[144,36]],dark);box(117,18,6,8,bright);box(119,14,2,5,a.gold);
 for(let x of [12,35,58,183,207,231])shrub(x,191,18)
}
function quanzhou(g,e){
 const a=A(g,e,270016),{tone,box,line,poly,hill,shrub}=a;
 hill(125,8,[tone(0xa7b9a4,0x536a7d),a.sage],.3);
 ground(a,158,tone(0xa9ad94,0x64767e));path(a,120,159,181,tone(0xd5ccb3,0x85929c));
 const stone=tone(0xb2b0a0,0x7d8897),dark=tone(0x747c78,0x4d6074),pale=tone(0xcfcab5,0xa2a7ad);
 // Twin five storey stone octagonal pagodas, taller east tower and slightly smaller west.
 function pagoda(x,y,h,w){
  box(x-w*.6,y-4,w*1.2,6,pale);box(x-w*.51,y-8,w*1.02,5,stone);
  for(let j=0;j<5;j++){let w1=w*(1-j*.09),z=y-8-j*h/5,l=h/5-4;
   box(x-w1*.34,z-l,w1*.68,l,stone);box(x+w1*.19,z-l,w1*.15,l,dark);
   box(x-3,z-l+3,6,l-3,e.day<.4?a.gold:dark);
   for(let q=-2;q<=2;q++)box(x+q*w1*.14,z-l+2,1,l-3,dark);
   poly([[x-w1*.52,z-l],[x-w1*.34,z-l-3],[x-w1*.18,z-l-7],[x+w1*.18,z-l-7],[x+w1*.34,z-l-3],[x+w1*.52,z-l]],dark);
   box(x-w1*.53,z-l,w1*1.06,2,pale)
  }
  box(x-2,y-8-h-6,4,7,dark);box(x-3,y-8-h-8,6,2,pale)
 }
 pavilion(a,e,120,157,88,27,'gray',true);pagoda(53,158,103,37);pagoda(189,158,112,42);
 for(let x of [12,28,213,236])shrub(x,182,15);
 for(let x of [86,155]){box(x,170,5,8,a.stone);a.oval(x+2,169,3,3,pale)}
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{},{
 taipei101,gulangyu,fuzhou,tianxin,erqi,tengwang,shenyang,baotu,jinci,grassland,bazaar,lijiang,stoneforest,wulong,wildgoose,quanzhou
});
})();
