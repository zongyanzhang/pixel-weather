/* 16 original 240x220 landmark paintings. Art direction: terraced palettes,
   stepped pixel silhouettes, sparse hand-placed details; no imported imagery.
   Geographical/architectural reference list: v2.6-开发景观清单.md. */
(function(){
'use strict';
const A=(g,e,s)=>window.worldArtHelpers(g,e,s);
function pavilion(a,x,y,w,h,palette,levels=1){
 const {box,line,poly}=a,[wall,shade,tile,trim,light]=palette;
 const half=w/2;
 for(let i=0;i<levels;i++){
  const z=1-i*.18, ww=w*z, yy=y-i*(h+9),x0=x-ww/2;
  box(x0,yy-h,ww,h,wall);box(x+ww*.25,yy-h,ww*.25,h,shade);
  for(let j=0;j<6;j++){let xx=x0+3+j*(ww-7)/5;box(xx,yy-h+3,2,h-4,trim);if(j<5)box(xx+3,yy-h+5,Math.max(2,(ww-7)/5-4),h-8,light)}
  const ry=yy-h;
  poly([[x-ww*.67,ry],[x-ww*.48,ry-2],[x-ww*.29,ry-8],[x-ww*.16,ry-12],[x+ww*.18,ry-12],[x+ww*.32,ry-8],[x+ww*.48,ry-2],[x+ww*.67,ry]],tile);
  line(x-ww*.67,ry,x+ww*.67,ry,trim);line(x-ww*.13,ry-12,x+ww*.18,ry-12,trim);
  for(let j=-3;j<=3;j++)line(x+j*ww*.052,ry-11,x+j*ww*.17,ry-1,shade);
 }
}
function cobble(a,y,c,d){
 const {rand,box}=a;for(let i=0;i<170;i++)box(rand()*240,y+rand()*(220-y),1+rand()*4,1,i%3?c:d)
}
function arch(a,x,y,w,h,c){
 const {poly,box}=a;
 const r=w/2;poly([[x-r,y+h],[x-r,y+r],[x-r*.78,y+r*.38],[x-r*.4,y+1],[x+r*.4,y+1],[x+r*.78,y+r*.38],[x+r,y+r],[x+r,y+h]],c);
}
function reed(a,x,y,h){const {line,leaf,moss}=a;line(x,y,x-2,y-h,leaf);line(x,y,x+3,y-h*.8,moss)}
function hongya(g,e){
 const a=A(g,e,783221),{tone,box,line,poly,hill,river,boat,rand,shrub,ink,gold,rock,stone}=a;
 hill(114,10,[tone(0xa7b8b1,0x44596b),tone(0x809685,0x33495a),tone(0x657e71,0x2b3d49)],1.1);
 const cliff=tone(0x7e6556,0x4c4550),dark=tone(0x614c43,0x362f3e),wood=tone(0x995948,0x67504d),tile=tone(0x4e554c,0x343d49),trim=tone(0xc88852,0xd79055),lit=e.day<.48?gold:tone(0x56675f,0x464c5c);
 poly([[0,104],[59,95],[109,110],[174,108],[240,120],[240,190],[0,190]],cliff);
 for(let x=0;x<240;x+=8){let y=123+rand()*22;line(x,y,x+rand()*7,y+33,dark,2)}
 river(169);box(0,162,240,9,rock);
 /* Chongqing's stacked cliffside stilt houses; rows stagger down the hillside. */
 for(let t=0;t<4;t++){let y=159-t*22, x0=10+t*23,n=6-t;
  for(let i=0;i<n;i++){let x=x0+i*(34+t*1.5),w=31+rand()*3;box(x-w/2,y+2,w,4,dark);
   for(let j=0;j<3;j++)line(x-w*.37+j*w*.37,y-1,x-w*.37+j*w*.37,y+11,ink,2);
   pavilion(a,x,y,w,13,[wood,dark,tile,trim,lit],1);
   for(let j=0;j<5;j++)if(e.day<.5)box(x-10+j*5,y-11,2,2,gold);
  }
 }
 box(0,160,240,4,dark);line(0,159,239,159,trim);for(let i=0;i<22;i++){let x=i*11;box(x,155,1,6,ink);if(i%3===0)box(x,154,2,2,lit)}
 for(let i=0;i<34;i++){let x=12+rand()*213,y=175+rand()*33;if(e.day<.5)box(x,y,2+rand()*6,1,tone(0xdca976,0xb5795c))}
 boat(191,198,1.15)
}
function yellowcrane(g,e){
 const a=A(g,e,21181),{tone,box,line,poly,hill,river,pine,shrub,rand,stone,pale,ink,gold}=a;
 hill(120,13,[tone(0xa7b8b0,0x4b5d71),tone(0x75988d,0x365365),tone(0x567c6c,0x2e4b54)],.7);
 river(158);poly([[0,154],[36,142],[76,126],[155,119],[207,139],[240,153],[240,220],[0,220]],tone(0x84956c,0x48565b));
 const base=tone(0xb2a48c,0x646679),white=tone(0xe5d9b9,0x8a8a94),wall=tone(0xf0cf9c,0xb38667),shade=tone(0xc58150,0x75495a),tile=tone(0x9c773e,0x93815b),red=tone(0xa85e4b,0xa65d4b),light=e.day<.45?gold:tone(0x58675e,0x494c58);
 poly([[103,174],[151,174],[194,220],[52,220]],base);
 for(let y=177;y<220;y+=6){let w=25+(y-177)*1.06;line(127-w,y,127+w,y,stone)}
 box(81,155,94,12,base);box(74,151,106,5,white);box(82,148,90,4,stone);
 pavilion(a,126,148,72,12,[wall,shade,tile,red,light],5);
 box(125,47,2,6,gold);poly([[122,48],[126,43],[130,48]],gold);
 for(let i=0;i<20;i++){let x=i%2?rand()*73:179+rand()*61,y=165+rand()*40;shrub(x,y,8+rand()*20)}
 for(let x of [14,39,213,236])pine(x,202,34+rand()*18)
}
function nanjing(g,e){
 const a=A(g,e,61932),{tone,box,line,poly,hill,rand,shrub,ink,pale,gold,leaf}=a;
 hill(117,12,[tone(0xa6b7a0,0x4b5f66),tone(0x6b8f76,0x35565a)],.84);
 const brick=tone(0x9c9690,0x5d6370),shadow=tone(0x676c6c,0x343c4c),light=tone(0xd3c8ae,0x92939d),path=tone(0xb2aa91,0x636875);
 box(0,169,240,51,path);cobble(a,176,light,shadow);
 /* Medieval Zhonghua gate: massive brick ramparts, central deep gate passage,
    successive inner barbican gates seen receding above it. */
 function wall(y,x,w,h){box(x,y-h,w,h,brick);for(let yy=y-h+4;yy<y;yy+=5){line(x,yy,x+w,yy,shadow);for(let xx=x+((yy/5|0)%2)*5;xx<x+w;xx+=11)line(xx,yy-4,xx,yy,shadow)}
  box(x-1,y-h-3,w+2,4,light);
  for(let xx=x+1;xx<x+w-3;xx+=11){box(xx,y-h-10,6,8,brick);box(xx,y-h-10,6,1,light)}
 }
 wall(123,71,110,21);arch(a,126,102,17,21,shadow);
 wall(147,43,165,29);arch(a,126,119,22,28,shadow);
 wall(177,8,224,41);arch(a,125,134,32,43,shadow);arch(a,125,140,22,37,ink);
 for(let i=0;i<29;i++){let x=8+rand()*222,y=138+rand()*37;if(Math.abs(x-125)>18)box(x,y,2+rand()*3,1,light)}
 poly([[111,177],[139,177],[187,220],[63,220]],tone(0xc8c2ae,0x83818c));for(let i=0;i<9;i++){let y=184+i*4,w=15+(y-177);line(125-w,y,125+w,y,shadow)}
 for(let x of [4,34,215,239])shrub(x,200,23+rand()*14);
 if(e.day<.48){box(107,162,3,5,gold);box(140,162,3,5,gold)}
}
function bellxian(g,e){
 const a=A(g,e,45383),{tone,box,line,poly,hill,rand,shrub,stone,gold,ink}=a;
 const brick=tone(0x85868a,0x4f5668),edge=tone(0xc4c5b8,0x89909e),road=tone(0x888886,0x46535f),green=tone(0x45665e,0x527974),red=tone(0x9a4d42,0xac6a55),shade=tone(0x683d42,0x5d4052),warm=e.day<.5?gold:tone(0xc6cbb5,0x7a8790);
 hill(130,4,[tone(0xa3bcc0,0x4a6070),tone(0x849e9d,0x456170)],.7);
 for(let i=0;i<15;i++){let x=i*17,h=10+rand()*38;box(x,150-h,14,h,tone(0x9ba6a2,0x445a69))}
 box(0,160,240,60,road);poly([[108,161],[138,161],[239,203],[239,220],[0,220],[0,204]],tone(0xc4bca9,0x68747e));
 box(57,128,129,47,brick);box(56,126,132,5,edge);for(let y=136;y<175;y+=6){line(59,y,183,y,stone);for(let x=60+(y%2)*8;x<183;x+=15)line(x,y-5,x,y,stone)}
 arch(a,122,143,24,32,ink);arch(a,161,143,16,23,ink);
 box(67,122,110,5,edge);box(78,115,89,9,brick);
 pavilion(a,122,122,78,15,[red,shade,green,edge,warm],2);
 poly([[117,68],[122,62],[127,68]],gold);box(121,59,2,6,gold);
 for(let i=0;i<20;i++){let x=rand()*240,y=183+rand()*33;if(Math.abs(x-122)>35)box(x,y,2+rand()*5,1,edge)}
 for(let x of [16,38,209,232])shrub(x,177,16+rand()*13)
}
function harbin(g,e){
 const a=A(g,e,95783),{tone,box,line,poly,oval,rand,shrub,hill,gold,ink}=a;
 const red=tone(0xa25b47,0x82525c),brick=tone(0x774638,0x573d50),cream=tone(0xe0cfb0,0x8c8291),jade=tone(0x53857a,0x486f75),green=tone(0x32695f,0x2c515a),shadow=tone(0x583a48,0x342e46),light=e.day<.52?gold:tone(0x6d8695,0x596374);
 hill(138,5,[tone(0xb8bdb5,0x525b70),tone(0x94aaa5,0x455469)],1.5);box(0,154,240,66,tone(0xc9c6bb,0x626875));cobble(a,157,cream,brick);
 function dome(x,y,w,h){poly([[x-w*.48,y],[x-w*.57,y-h*.27],[x-w*.47,y-h*.53],[x-w*.29,y-h*.72],[x-4,y-h*.93],[x,y-h],[x+4,y-h*.93],[x+w*.29,y-h*.72],[x+w*.47,y-h*.53],[x+w*.57,y-h*.27],[x+w*.48,y]],jade);
  poly([[x,y-h],[x+w*.28,y-h*.72],[x+w*.47,y-h*.53],[x+w*.57,y-h*.27],[x+w*.48,y],[x+4,y]],green);
  line(x,y-h-8,x,y-h,gold);line(x-3,y-h-5,x+3,y-h-5,gold)}
 box(48,112,145,58,red);box(66,95,111,72,red);box(91,85,61,31,red);
 for(let yy=119;yy<169;yy+=5)line(51,yy,190,yy,brick);for(let x=58;x<190;x+=12)box(x,117,2,47,cream);
 for(let x of [66,86,157,177]){arch(a,x,127,10,27,cream);arch(a,x,130,6,21,light)}
 arch(a,122,119,31,51,cream);arch(a,122,123,24,47,shadow);oval(122,113,10,10,cream);oval(122,113,7,7,light);line(115,113,129,113,brick);line(122,106,122,120,brick);
 for(let x of [62,179]){box(x-10,100,20,15,red);dome(x,101,22,25)}
 box(93,83,59,10,cream);dome(122,85,66,47);
 for(let i=0;i<16;i++){let x=rand()*240,y=173+rand()*45;box(x,y,2+rand()*5,1,cream)}
 for(let x of [20,221])shrub(x,193,21)
}
function qingdao(g,e){
 const a=A(g,e,66831),{tone,box,line,poly,hill,river,boat,rand,ink,gold,stone,foam,pale}=a;
 hill(128,8,[tone(0xa2b8bb,0x466273),tone(0x7d9697,0x36566b)],.6);
 const red=tone(0xaa6d52,0x89505a),blue=tone(0x446d70,0x385d72),white=tone(0xe1d9c3,0x939cab),wall=tone(0x9f826c,0x655c70),light=e.day<.48?gold:tone(0x607d7d,0x4c5f72);
 for(let i=0;i<15;i++){let x=i*17,h=7+rand()*15;box(x,142-h,11,h,wall);poly([[x-2,142-h],[x+5,136-h],[x+13,142-h]],red)}
 river(146);
 /* Long Zhanqiao pier reaches the two-tier octagonal Huilan pavilion. */
 poly([[0,211],[23,220],[132,165],[114,158]],stone);line(5,212,114,155,pale,2);line(22,219,132,165,pale,2);
 for(let i=0;i<20;i++){let t=i/20,x=7+109*t,y=211-56*t;box(x,y-4,1,6,white);box(x+16*(1-t),y+8*(1-t)-4,1,6,white)}
 poly([[99,163],[105,151],[132,149],[147,159],[140,170],[112,174]],white);
 box(107,145,29,15,red);for(let i=0;i<5;i++)box(109+i*6,148,3,10,light);
 poly([[97,146],[106,141],[111,132],[127,132],[137,141],[146,146]],blue);line(97,146,146,146,gold);
 box(113,127,16,7,red);poly([[105,128],[114,120],[121,114],[127,120],[137,128]],blue);line(105,128,137,128,pale);box(120,112,2,4,gold);
 boat(184,179,1.0);boat(35,168,.6);for(let i=0;i<20;i++)box(rand()*240,180+rand()*34,2+rand()*5,1,foam)
}
function dali(g,e){
 const a=A(g,e,58302),{tone,box,line,poly,hill,river,rand,shrub,pine,ink,leaf,sage,pale,stone,gold}=a;
 const mist=tone(0xc3cdd1,0x72839b),mount=tone(0x789ca0,0x456477),green=tone(0x648876,0x36535b);
 poly([[0,120],[0,94],[25,59],[48,83],[72,48],[90,75],[119,44],[154,92],[182,62],[219,92],[240,78],[240,157],[0,157]],mount);
 for(let x=0;x<230;x+=11)line(x,88+Math.sin(x/9)*12,x+9,120, mist);
 hill(131,7,[green,sage],1.2);river(153);poly([[22,150],[207,150],[240,174],[214,220],[0,220],[0,178]],leaf);
 const white=tone(0xe2d9b0,0x9a99a3),shadow=tone(0xa59b81,0x666875);
 function pagoda(x,y,h,n,w){let rise=h/n;box(x-w*.7,y,w*1.4,4,stone);
  for(let i=0;i<n;i++){let z=1-i*.055,yy=y-i*rise, ww=w*z;box(x-ww/2,yy-rise+1,ww,rise,white);box(x+ww*.24,yy-rise+1,ww*.26,rise,shadow);
   box(x-ww*.66,yy-rise+1,ww*1.32,2,shadow);box(x-ww*.69,yy-rise,ww*1.38,1,pale);box(x-1,yy-rise+3,2,Math.max(2,rise-4),e.day<.43?gold:ink)}
  poly([[x-4,y-h],[x,y-h-4],[x+4,y-h]],shadow);box(x,y-h-7,1,4,gold)}
 pagoda(67,158,66,10,18);pagoda(180,158,65,10,18);pagoda(123,162,109,16,25);
 poly([[103,169],[143,169],[191,220],[52,220]],stone);for(let y=174;y<220;y+=6)line(124-(y-145)*.59,y,124+(y-145)*.59,y,pale);
 for(let i=0;i<20;i++){let x=i%2?rand()*65:181+rand()*59,y=175+rand()*37;shrub(x,y,15+rand()*15)}
 pine(14,210,34);pine(229,210,35)
}
function sanya(g,e){
 const a=A(g,e,59103),{tone,box,line,poly,hill,river,rand,shrub,leaf,sage,rock,stone,pale,ink,foam}=a;
 const sand=tone(0xe7cda2,0x8c8181),wet=tone(0xc3b28d,0x73727b),ocean=tone(0x55a8ad,0x315d75);
 hill(108,5,[tone(0xa5bcb0,0x426677),tone(0x79a493,0x365a68)],1.3);river(126);
 poly([[0,179],[39,173],[86,183],[130,166],[170,171],[240,149],[240,220],[0,220]],sand);
 line(0,177,39,171,foam,2);line(39,171,86,181,foam,2);line(86,181,130,164,foam,2);line(130,164,170,169,foam,2);line(170,169,239,147,foam,2);
 /* Tianya Haijiao granite boulders: broad paired monoliths with red engraved marks. */
 const shade=tone(0x777879,0x4f5969),light=tone(0xb9b5a2,0x838897),red=tone(0xa95b49,0xb16e65);
 poly([[72,178],[60,154],[64,129],[79,111],[102,105],[118,122],[123,148],[117,178]],stone);poly([[102,105],[118,122],[123,148],[117,178],[102,172]],shade);
 poly([[123,181],[117,157],[124,133],[145,122],[167,135],[173,156],[164,181]],light);
 poly([[145,122],[167,135],[173,156],[164,181],[150,175]],shade);
 for(let i=0;i<40;i++){let x=65+rand()*105,y=135+rand()*40;if(x<117||x>124)box(x,y,1+rand()*2,1,i%2?light:shade)}
 // Abstract block strokes evoke the famous carved inscriptions without raster text.
 for(let y of [136,148]){box(88,y,11,2,red);box(93,y-4,2,11,red);line(93,y+1,87,y+7,red,2);line(93,y+1,99,y+7,red,2)}
 for(let y of [146,157]){box(144,y,8,2,red);box(146,y-3,2,10,red);line(147,y+4,152,y+7,red)}
 function palm(x,y,h){line(x,y,x+8,y-h,shade,3);let xx=x+8,yy=y-h;for(let q of [-1,1]){poly([[xx,yy],[xx+q*12,yy-7],[xx+q*22,yy-5],[xx+q*12,yy-2],[xx+q*5,yy]],leaf);poly([[xx,yy],[xx+q*19,yy+2],[xx+q*23,yy+10],[xx+q*9,yy+5]],sage);line(xx,yy,xx+q*10,yy-12,leaf,2)}}
 palm(18,201,63);palm(218,210,49);for(let i=0;i<100;i++)box(rand()*240,188+rand()*32,1+rand()*2,1,wet)
}
function fuji(g,e){
 const a=A(g,e,36182),{tone,box,line,poly,hill,river,rand,pine,shrub,leaf,sage,moss,foam,pale,ink}=a;
 const mountain=tone(0x7f9caa,0x526581),shade=tone(0x627c99,0x334662),snow=tone(0xf2ead7,0xb7c0d1),shadow=tone(0xc6d2ca,0x8493aa);
 /* Fuji's solitary broad, symmetrical stratovolcano and sharp snow cap. */
 poly([[12,142],[52,124],[80,89],[109,51],[131,50],[153,81],[184,119],[228,143]],mountain);
 poly([[131,50],[153,81],[184,119],[228,143],[155,136],[129,96]],shade);
 poly([[81,89],[109,51],[131,50],[153,81],[163,101],[148,93],[140,105],[132,88],[119,96],[110,86],[104,99],[96,87]],snow);
 poly([[131,50],[153,81],[163,101],[149,93],[141,105],[132,91],[130,72]],shadow);
 for(let i=0;i<22;i++){let y=98+rand()*40,x=95+rand()*60;line(x,y,x+(x-120)*.17,y+6,shade)}
 hill(139,4,[tone(0x8faca4,0x476b75),tone(0x648b78,0x395761)],1.4);river(158);
 poly([[0,165],[42,156],[67,159],[71,163],[52,170],[0,180]],leaf);
 for(let i=0;i<13;i++)pine(rand()*53,164+rand()*4,7+rand()*17);
 for(let i=0;i<25;i++){let y=165+rand()*41;box(73+rand()*97,y,3+rand()*12,1,shadow)}
 const bark=tone(0x745c59,0x463b51),pink=tone(0xdca2a6,0x996d92),petal=tone(0xf2c6be,0xc79ab8);
 line(236,219,220,169,bark,4);line(220,169,198,140,bark,3);line(220,169,240,136,bark,3);
 for(let i=0;i<53;i++){let x=204+rand()*37,y=132+rand()*31;box(x,y,2+rand()*4,2+rand()*2,i%3?pink:petal)}
}
function colosseum(g,e){
 const a=A(g,e,24399),{tone,box,line,poly,hill,rand,shrub,stone,pale,ink,gold}=a;
 const marble=tone(0xd3b48f,0x957e7e),ochre=tone(0xb58b6f,0x725b66),rim=tone(0xebd4ad,0xb7a18f),dark=tone(0x80695b,0x443e54);
 hill(134,6,[tone(0xa8b8a5,0x516575),tone(0x849873,0x365057)],.5);
 box(0,165,240,55,tone(0xb4b094,0x626779));cobble(a,174,pale,stone);
 /* Oval amphitheatre, interrupted high ring and surviving arcaded tiers. */
 poly([[22,170],[22,83],[45,70],[95,63],[143,66],[169,79],[169,100],[207,110],[222,129],[222,168]],marble);
 poly([[150,69],[169,79],[169,100],[207,110],[222,129],[222,168],[177,173],[172,99]],ochre);
 for(let level=0;level<4;level++){
  let yy=84+level*23, xmax=level===0?151:level===1?173:219;line(22,yy-3,xmax,yy-3,rim,2);
  for(let x=34;x<xmax-5;x+=16){if(level===0){box(x-3,yy+3,7,9,dark);box(x-4,yy+2,9,2,rim)}
   else{arch(a,x,yy+1,11,19,dark);arch(a,x,yy+3,7,16,e.day<.42&&x%3===0?gold:ink);box(x-7,yy+3,2,19,rim);box(x+6,yy+3,2,19,ochre)}}
 }
 box(19,166,206,6,stone);line(19,166,225,166,rim);for(let i=0;i<30;i++){let x=25+rand()*184,y=77+rand()*85;if(i%4===0)box(x,y,2,1,ochre)}
 for(let x of [4,234])shrub(x,181,23)
}
function acropolis(g,e){
 const a=A(g,e,28733),{tone,box,line,poly,hill,rand,shrub,rock,stone,pale,ink,gold}=a;
 hill(132,10,[tone(0xa8b7bb,0x52677c),tone(0x9aa89d,0x445967)],1.3);
 const cliff=tone(0xb3a58e,0x6a6c7a),dark=tone(0x827e72,0x4b5265),white=tone(0xf0dfb8,0xb5a8a3),shade=tone(0xc7b293,0x857f89);
 poly([[0,161],[21,138],[53,105],[98,108],[132,109],[188,112],[214,150],[240,163],[240,220],[0,220]],cliff);
 for(let i=0;i<130;i++){let x=rand()*240,y=143+rand()*73;line(x,y,x+2+rand()*9,y+Math.sin(x)*3,i%3?dark:pale)}
 box(48,109,144,7,shade);box(43,115,154,4,white);box(39,119,163,5,shade);
 // Parthenon: frontal Doric peristyle, frieze, pediment and side perspective.
 box(59,80,122,30,dark);poly([[181,80],[194,87],[194,110],[181,110]],shade);
 for(let i=0;i<8;i++){let x=61+i*17;box(x,82,8,27,white);box(x+5,82,2,27,shade);box(x-1,81,10,3,pale);box(x-1,107,10,3,pale)}
 box(55,76,130,7,white);for(let x=58;x<184;x+=8)box(x,77,3,5,shade);
 poly([[51,76],[120,54],[188,76]],white);poly([[62,74],[120,58],[178,74]],shade);poly([[84,73],[120,61],[155,73]],pale);
 for(let x=0;x<235;x+=12){let y=178+rand()*36;if(rand()>.5)shrub(x,y,7+rand()*12)}
}
function petra(g,e){
 const a=A(g,e,98714),{tone,box,line,poly,rand,gold,ink}=a;
 const sandstone=tone(0xc38b71,0x875f6f),rose=tone(0xe3b099,0xb27b81),shade=tone(0xa16d5f,0x62485a),dark=tone(0x81524e,0x4d3b52),light=tone(0xf1c4a3,0xc2928d);
 // Sandstone canyon walls frame the rose-colored Treasury facade.
 poly([[0,61],[32,66],[52,91],[59,134],[46,172],[67,220],[0,220]],shade);
 poly([[240,53],[214,70],[192,95],[199,139],[184,174],[199,220],[240,220]],dark);
 box(54,83,144,101,sandstone);
 for(let i=0;i<60;i++){let x=rand()*240;if(x>64&&x<180)continue;let y=75+rand()*137;line(x,y,x+3+rand()*10,y-7,rose,2)}
 box(69,174,113,9,shade);box(74,139,103,35,rose);box(72,135,108,6,light);
 for(let x of [80,98,150,167]){box(x,142,7,31,light);box(x+5,142,2,31,shade);box(x-2,141,11,3,rose);box(x-2,171,11,3,rose)}
 arch(a,126,141,22,33,dark);box(123,160,5,12,e.day<.42?gold:ink);
 poly([[72,135],[126,113],[180,135]],light);poly([[83,133],[126,118],[169,133]],shade);
 box(76,99,34,35,rose);box(142,99,34,35,rose);for(let x of [80,101,146,167])box(x,104,5,29,light);
 poly([[70,102],[94,88],[118,102]],light);poly([[134,102],[158,88],[182,102]],light);
 box(114,105,23,29,rose);poly([[109,104],[112,97],[125,85],[139,97],[142,104]],light);box(123,79,5,9,light);box(118,83,15,3,rose);
 for(let i=0;i<7;i++){let y=184+i*4,w=53+i*4;line(125-w,y,125+w,y,i%2?light:shade)}
 poly([[48,183],[196,183],[224,220],[12,220]],sandstone);for(let i=0;i<100;i++)box(rand()*240,191+rand()*29,1+rand()*2,1,shade);
}
function angkor(g,e){
 const a=A(g,e,68731),{tone,box,line,poly,hill,river,rand,shrub,pine,leaf,sage,stone,pale,ink,gold,foam}=a;
 const sandstone=tone(0xa49b82,0x756d7a),shadow=tone(0x74786e,0x504e62),light=tone(0xcac5a2,0x9a978f);
 hill(131,7,[tone(0x9cb2a4,0x4b6274),tone(0x6d917b,0x365760)],1.3);
 function palm(x,y,h){line(x,y,x+3,y-h,shadow,2);for(let v of [-1,1]){poly([[x+3,y-h],[x+v*12,y-h-4],[x+v*18,y-h+3],[x+v*4,y-h+1]],leaf);line(x+3,y-h,x+v*13,y-h+9,sage,2)}}
 for(let x of [17,33,205,224])palm(x,148,24+rand()*17);
 box(35,132,172,21,sandstone);box(27,151,189,7,shadow);
 for(let x=38;x<206;x+=12){arch(a,x+4,137,7,16,shadow);box(x,137,2,14,light)}
 // Five Khmer sanctuary towers with stepped lotus-bud silhouettes.
 function tower(x,y,w,h){const top=y-h;poly([[x-w*.5,y],[x-w*.42,y-h*.39],[x-w*.3,y-h*.63],[x-w*.24,y-h*.78],[x-w*.12,y-h*.91],[x,top],[x+w*.12,y-h*.91],[x+w*.24,y-h*.78],[x+w*.3,y-h*.63],[x+w*.42,y-h*.39],[x+w*.5,y]],sandstone);
  for(let i=1;i<7;i++){let yy=y-i*h/7,ww=w*(1-i*.105);box(x-ww/2,yy,ww,2,shadow);box(x-ww*.44,yy-1,ww*.87,1,light)}
  arch(a,x,y-14,Math.max(5,w*.22),14,ink);if(e.day<.45)box(x,y-8,2,5,gold)}
 tower(78,133,28,49);tower(166,133,28,49);tower(49,147,32,49);tower(195,147,32,49);tower(124,137,43,75);
 river(161);for(let i=0;i<35;i++){let y=168+rand()*45,x=60+rand()*120;box(x,y,3+rand()*7,1,i%3?light:foam)}
 poly([[108,158],[137,158],[158,220],[87,220]],stone);for(let y=166;y<220;y+=7)line(124-(y-145)*.49,y,124+(y-145)*.45,y,pale)
}
function machu(g,e){
 const a=A(g,e,13378),{tone,box,line,poly,hill,rand,shrub,leaf,sage,moss,pale,stone,rock,ink}=a;
 const mist=tone(0xb9c5b9,0x617389),far=tone(0x73969a,0x465f72),near=tone(0x547d70,0x334e5b),green=tone(0x79996e,0x4d6160);
 poly([[0,130],[26,82],[49,107],[86,64],[109,84],[147,51],[169,66],[207,119],[240,87],[240,168],[0,168]],far);
 poly([[0,151],[49,108],[82,99],[114,67],[131,55],[143,75],[160,110],[192,136],[240,126],[240,220],[0,220]],near);
 for(let i=0;i<70;i++){let x=rand()*240,y=111+rand()*47;line(x,y,x+4,y+3,i%3?green:mist)}
 // Inca terraces slope diagonally across the steep ridge.
 for(let j=0;j<6;j++){let y=140+j*12,x=10+j*6,w=222-j*6;poly([[x,y],[x+w,y-13],[x+w,y+2],[x,y+15]],green);line(x,y+15,x+w,y+2,stone,3);for(let i=0;i<24;i++){let z=i/24;box(x+w*z,y+12-13*z,2,2,rock)}}
 function ruin(x,y,w,h){box(x,y-h,w,h,stone);box(x+w*.73,y-h,w*.27,h,rock);poly([[x,y-h],[x+w/2,y-h-7],[x+w,y-h]],pale);box(x+w*.4,y-6,w*.2,6,ink);for(let i=0;i<4;i++)box(x+i*w/4,y-h+2,1,2,rock)}
 for(let i=0;i<8;i++){let x=48+i*17,y=144-i*2;ruin(x,y,13+rand()*5,9+rand()*9)}
 for(let i=0;i<5;i++){let x=30+i*19;ruin(x,162-i*2,16,11)}
 for(let i=0;i<80;i++){let x=rand()*240,y=158+rand()*60;box(x,y,1+rand()*2,1,i%3?leaf:moss)}
}
function chichen(g,e){
 const a=A(g,e,28715),{tone,box,line,poly,hill,rand,shrub,pine,leaf,sage,stone,pale,ink,gold}=a;
 hill(129,5,[tone(0xa4b7a3,0x526c77),tone(0x6d967a,0x3e5c65),sage],1.1);
 for(let i=0;i<27;i++)shrub(rand()*240,142+rand()*4,12+rand()*17);
 box(0,156,240,64,tone(0x9fa47b,0x596964));
 const limestone=tone(0xc9c0a5,0x9a9699),shade=tone(0x9e9685,0x696e7a),rim=tone(0xe6d8b8,0xb8b0ad);
 // El Castillo's square, nine-level stepped pyramid with broad frontal stairs.
 const x=119,y=178;
 for(let j=0;j<9;j++){let yy=y-j*10,w=181-j*17;
  poly([[x-w/2,yy],[x-w/2+7,yy-9],[x+w/2-7,yy-9],[x+w/2,yy]],limestone);
  poly([[x+w*.18,yy-9],[x+w/2-7,yy-9],[x+w/2,yy],[x+w*.19,yy]],shade);
  line(x-w/2,yy,x+w/2,yy,shade);line(x-w/2+7,yy-9,x+w/2-7,yy-9,rim)
 }
 poly([[90,178],[148,178],[131,88],[107,88]],rim);poly([[99,178],[139,178],[127,89],[111,89]],shade);
 for(let j=0;j<28;j++){let yy=178-j*3.15,w=40-j*.85;line(119-w/2,yy,119+w/2,yy,rim)}
 box(102,72,36,17,limestone);box(100,72,40,3,rim);box(106,75,28,2,shade);box(115,78,9,11,ink);
 if(e.day<.4)box(118,81,2,5,gold);
 for(let i=0;i<125;i++)box(rand()*240,186+rand()*34,1+rand()*2,1,i%3?leaf:sage);
}
function burj(g,e){
 const a=A(g,e,19521),{tone,box,line,poly,hill,river,rand,shrub,stone,pale,ink,gold,foam}=a;
 const glass=tone(0x99b6b8,0x617c98),blue=tone(0x68949f,0x42657e),shine=tone(0xd5e5d5,0x99b3c7),dark=tone(0x617783,0x3e536d),sand=tone(0xd1be98,0x736c78);
 hill(142,4,[tone(0xafbba8,0x475e72),tone(0x9eb1ab,0x455c72)],1.2);
 box(0,154,240,66,sand);
 for(let x of [2,22,41,62,174,193,215,230]){let w=12+rand()*8,h=20+rand()*54;box(x,165-h,w,h,dark);box(x+2,165-h,w*.22,h,glass);for(let yy=170-h;yy<160;yy+=6)for(let xx=x+4;xx<x+w-1;xx+=5)if(rand()>.31)box(xx,yy,2,2,e.day<.46?gold:shine)}
 // Burj Khalifa: tapering asymmetric setbacks, continuous silver ribs and spire.
 const x=123;
 poly([[92,171],[92,138],[99,138],[99,119],[105,119],[105,100],[112,100],[112,80],[117,80],[117,62],[121,62],[121,40],[124,40],[124,60],[128,60],[128,74],[134,74],[134,92],[141,92],[141,114],[148,114],[148,144],[155,144],[155,171]],glass);
 poly([[123,40],[124,40],[124,60],[128,60],[128,74],[134,74],[134,92],[141,92],[141,114],[148,114],[148,144],[155,144],[155,171],[134,171],[131,89]],blue);
 line(x,24,x,42,shine,1);box(121,41,5,22,shine);
 for(let k=0;k<9;k++){let xx=96+k*6,top=xx<123?136-(xx-96)*3:75+(xx-123)*2.7;line(xx,Math.max(58,top),xx,168,shine)}
 for(let y=89;y<170;y+=4){let w=10+Math.max(0,y-90)*.55;line(123-w*.5,y,123+w*.5,y,dark);if(e.day<.45){for(let j=-2;j<3;j++)box(123+j*3,y,1,1,gold)}}
 river(188);box(0,182,240,3,stone);for(let i=0;i<75;i++){let y=190+rand()*29,x=85+rand()*76;box(x,y,2+rand()*8,1,e.day<.5?gold:foam)}
 for(let x of [20,45,195,223])shrub(x,182,15)
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{},
 {hongya,yellowcrane,nanjing,bellxian,harbin,qingdao,dali,sanya,fuji,colosseum,acropolis,petra,angkor,machu,chichen,burj});
})();
