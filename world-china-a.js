/* v2.6: sixteen original 240x220 China travel pixel paintings.
   Exterior silhouettes, stylized scenery and architectural facts; no imported textures. */
(function(){
'use strict';
const A=(g,e,n)=>window.worldArtHelpers(g,e,n);
const col=(a,d,n)=>a.tone(d,n);
function roof(a,x,y,w,h,colors) {
 const {poly,box,line}=a,{top,edge,shade}=colors;
 poly([[x-w/2,y],[x-w*.43,y-2],[x-w*.33,y-h*.36],[x-w*.22,y-h*.83],[x-3,y-h],[x+3,y-h],[x+w*.22,y-h*.83],[x+w*.33,y-h*.36],[x+w*.43,y-2],[x+w/2,y]],top);
 poly([[x-3,y-h],[x+3,y-h],[x+w*.22,y-h*.83],[x+w*.33,y-h*.36],[x+w*.43,y-2],[x+w/2,y],[x+4,y]],shade);
 for(let i=1;i<9;i++){let q=i/9;line(x-w*.21+w*.42*q,y-h*.79,x-w*.42+w*.84*q,y-2,edge)}
 box(x-w/2-2,y,w+4,2,edge);box(x-2,y-h-2,5,2,edge);
}
function cliff(a,p,front,back,detail){
 const {poly,line,box,rand}=a;
 poly(p,front);
 const minX=Math.min(...p.map(q=>q[0])),maxX=Math.max(...p.map(q=>q[0])),minY=Math.min(...p.map(q=>q[1])),maxY=Math.max(...p.map(q=>q[1]));
 function inside(x,y){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let u=p[i],v=p[j];if(((u[1]>y)!=(v[1]>y))&&x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0])hit=!hit}return hit}
 for(let i=0;i<190;i++){let x=minX+rand()*(maxX-minX),y=minY+rand()*(maxY-minY);if(inside(x,y))box(x,y,1+rand()*2,1+rand()*4,i%3?detail:back)}
 for(let i=1;i<p.length-1;i++){let q=p[i];if(i%2&&q[1]<maxY-10&&inside(q[0]+2,q[1]+8))line(q[0],q[1]+1,q[0]+3,q[1]+8,back)}
}
function courtyard(a,y,mid=120){
 const {poly,box,line,tone,rand}=a;
 box(0,y,240,220-y,tone(0xc3a991,0x475363));
 poly([[mid-28,y],[mid+28,y],[mid+93,220],[mid-93,220]],tone(0xe0c6a8,0x647079));
 for(let z=y;z<220;z+=Math.max(3,(z-y)/9+3))line(0,z,240,z,tone(0xaa9584,0x465365));
 for(let i=0;i<44;i++)box(rand()*240,y+rand()*(220-y),2+rand()*3,1,tone(0xd3b89e,0x55606d));
}
function stairs(a,x,y,w,h){
 const {tone,box,line,poly}=a;poly([[x-w*.38,y],[x+w*.38,y],[x+w/2,y+h],[x-w/2,y+h]],tone(0xdfd4ba,0x65727b));
 for(let i=0;i<h;i+=3){let k=.38+i/h*.12;line(x-w*k,y+i,x+w*k,y+i,tone(0x9c9d91,0x475464))}
}
function gate(a,x,y,w,h,cols,open=false){
 const {box,line,poly}=a;box(x-w/2,y-h,w,h,cols.red);box(x+w*.4,y-h,w*.1,h,cols.shade);
 const n=5;
 for(let i=0;i<n;i++){let q=x-w*.42+i*w*.21;box(q-2,y-h+1,w*.11,h-2,cols.dark);box(q,y-h+2,2,h-4,cols.glow)}
 if(open){box(x-9,y-h+5,18,h-5,cols.dark);box(x-7,y-h+6,14,h-6,cols.glow);box(x-1,y-h+6,2,h-6,cols.red)}
 box(x-w/2,y-1,w,2,cols.shade);
}
function windows(a,e,x,y,w,h,step=7,base=null){
 const {tone,box,rand}=a;
 for(let i=2;i<w-1;i+=step)for(let j=3;j<h-2;j+=6){
  const lit=e.day<.48&&rand()<.58;
  box(x+i,y+j,Math.min(3,step-2),2,lit?tone(0xffd48d,0xffb95b):(base||tone(0x99bdc1,0x486b84)))
 }
}
function towers(a,e,y,list){
 const {tone,box,poly,line}=a;
 for(let i=0;i<list.length;i++){
 let [x,w,h,kind]=list[i];const c=i%2?tone(0x77999f,0x33445d):tone(0xa2b8b1,0x425873);
 box(x,y-h,w,h,c);box(x+w*.75,y-h,w*.25,h,tone(0x647d89,0x283f58));
 if(kind===1)box(x+w*.4,y-h-7,2,7,tone(0x697f88,0x71849b));
 if(kind===2)poly([[x,y-h],[x+w*.6,y-h-10],[x+w,y-h]],c);
 windows(a,e,x,y-h,w,h,6)
 }
}
function forbidden(g,e){
 const a=A(g,e,260017),{tone,box,line,poly,hill,shrub}=a;
 const red=tone(0xb24739,0x874b4d),dark=tone(0x64382f,0x3e394f),shade=tone(0x893731,0x603e4a),glow=tone(0xe9bd78,0xf5bd75);
 const tiles={top:tone(0xf0b841,0xa87855),shade:tone(0xcf8030,0x86564b),edge:tone(0xe9a64d,0xf3bb79)};
 hill(117,7,[tone(0xadaca2,0x526275),tone(0x9b9f86,0x394f61)],.5);
 box(0,124,240,33,red);box(0,123,240,3,tiles.edge);for(let x=3;x<240;x+=11)box(x,131,5,2,dark);
 courtyard(a,154);const marble=tone(0xd5d1bc,0x76818d);
 for(let i=0;i<3;i++){let w=156-i*12,y=150-i*10;box(120-w/2,y,w,10,marble);line(120-w/2-3,y,120+w/2+3,y,glow,2);
  for(let x=120-w/2+3;x<120+w/2;x+=7){box(x,y+1,1,6,tone(0xa2a99d,0x4b586a));box(x,y-1,3,2,marble)}}
 stairs(a,120,135,52,40);gate(a,120,130,112,32,{red,dark,shade,glow},true);
 roof(a,120,99,143,18,tiles);gate(a,120,94,82,14,{red,dark,shade,glow},false);roof(a,120,82,110,20,tiles);
 box(68,101,104,3,tone(0x2e6a6b,0x365569));for(let x=75;x<169;x+=7)box(x,101,3,2,glow);
 for(let x of [30,210]){shrub(x,173,24);box(x-8,172,16,3,tone(0xa28a76,0x535765))}
 // stone balustrades and symmetrical imperial courtyard.
 for(let x of [15,225])line(x,157,x+(x<120?34:-34),220,dark,1)
}
function potala(g,e){
 const a=A(g,e,260018),{rand,tone,box,line,poly,hill,shrub}=a;
 const snow=tone(0xe1e5db,0x8998b0),shadow=tone(0xa5bcca,0x4f5f7a),land=tone(0xbba183,0x58596e),wall=tone(0xece0c8,0x88869e),brick=tone(0x9c3e35,0x7b494d),gold=tone(0xdfb356,0xf5c36f);
 poly([[0,115],[27,79],[46,103],[74,64],[101,109],[135,75],[162,105],[195,69],[239,118],[239,151],[0,151]],shadow);
 for(let [x,y] of [[27,79],[74,64],[135,75],[195,69]])poly([[x-11,y+17],[x,y],[x+13,y+16],[x+3,y+13],[x,y+9],[x-5,y+14]],snow);
 cliff(a,[[0,181],[14,166],[38,150],[69,143],[98,139],[122,146],[164,135],[207,153],[239,175],[239,220],[0,220]],land,tone(0x8c745f,0x414c61),tone(0x9b8b72,0x51536f));
 const slabs=[[25,146,52,22],[51,137,46,29],[79,126,37,40],[154,127,30,38],[175,139,41,27],[193,153,38,18]];
 for(let [x,y,w,h] of slabs){poly([[x-2,y+h],[x+3,y],[x+w-3,y],[x+w+2,y+h]],wall);box(x+3,y,w-6,4,tone(0x927458,0x65536d));windows(a,e,x+5,y+5,w-10,h-6,6,tone(0x504b44,0x39485d))}
 box(95,82,58,72,brick);box(92,85,63,5,tone(0x542e32,0x3c3b50));box(104,72,38,15,brick);box(111,65,24,8,gold);box(118,61,10,4,gold);
 for(let y=95;y<145;y+=8)for(let x=99;x<150;x+=9){box(x-1,y,6,5,tone(0xd2b493,0x8d685f));box(x,y+1,3,3,e.day<.4?gold:tone(0x4b3e36,0x344259))}
 box(97,102,54,3,wall);box(97,119,54,2,wall);
 for(let i=0;i<6;i++){let y=161+i*9,x=105+(i%2)*12;line(x,y,x+28,y-7,tone(0xe0d2b8,0x8e8c93),2)}
 for(let i=0;i<32;i++)shrub(rand()*240,178+rand()*36,4+rand()*7)
}
function huangshan(g,e){
 const a=A(g,e,260019),{rand,tone,box,line,poly,oval,pine}=a;
 const f=tone(0xc3d2ca,0x62748a),r=tone(0x839b99,0x455a72),s=tone(0x657e78,0x3e5364),bright=tone(0xb0b9a1,0x859397),d=tone(0x596a62,0x344559);
 cliff(a,[[0,145],[12,122],[24,121],[31,80],[43,69],[50,85],[58,116],[70,130],[74,174],[0,190]],f,s,r);
 cliff(a,[[55,170],[63,135],[81,117],[91,79],[101,61],[112,88],[118,112],[136,130],[147,172]],r,s,f);
 cliff(a,[[128,180],[145,149],[151,111],[163,98],[172,63],[181,81],[190,105],[205,126],[214,156],[239,180],[239,210]],r,s,f);
 for(let i=0;i<50;i++){let x=rand()*240,y=160+rand()*24;oval(x,y,10+rand()*27,3+rand()*4,tone(0xe0dfd0,0x64758b))}
 cliff(a,[[0,190],[23,165],[45,162],[62,143],[87,146],[110,162],[127,184],[160,196],[189,200],[239,196],[239,220],[0,220]],s,d,bright);
 // Welcome pine: twisted double trunk with a long spreading arm above the ridge.
 const bark=tone(0x77745a,0x645960),needle=tone(0x3f6958,0x2c4c49),light=tone(0x7a9170,0x50676a);
 line(61,167,65,144,bark,5);line(65,145,75,125,bark,4);line(75,125,71,111,bark,3);
 line(69,133,90,118,bark,3);line(87,120,113,109,bark,2);line(111,110,130,106,bark,2);
 line(68,137,47,123,bark,2);line(74,121,61,108,bark,2);
 for(let [x,y,w] of [[48,121,14],[61,105,15],[75,109,15],[91,115,18],[113,108,19],[128,104,16]]){
  oval(x,y,w,5,needle);for(let k=0;k<28;k++)box(x-w+rand()*w*2,y-5+rand()*5,1+rand()*2,1,light)
 }
 for(let x of [9,31,144,173,221])pine(x,186+rand()*18,11+rand()*10)
}
function terracotta(g,e){
 const a=A(g,e,260020),{rand,tone,box,line,poly,oval}=a;
 // An archaeological pit, the original arrangement suggested with receding ranks.
 const pit=tone(0xb98e66,0x67556b),earth=tone(0xa87550,0x63485c),beam=tone(0x7d5741,0x483a4b),clay=tone(0xb7a18a,0x797181),pale=tone(0xdac0a2,0x918491),dark=tone(0x776b60,0x4c475c);
 box(0,63,240,157,tone(0xc6b8a0,0x6e7384));
 poly([[8,92],[232,92],[240,220],[0,220]],pit);
 for(let i=0;i<11;i++){let x=i*25-5;line(x,89,120+(x-120)*1.45,220,earth,3)}
 for(let y=95;y<220;y+=12)line(0,y,240,y,earth);
 for(let i=0;i<9;i++)box(i*28,62,3,26,beam);
 line(0,88,240,88,beam,5);line(0,91,240,91,pale,2);
 function figure(x,y,h,kind){
  let u=h/42,w=15*u;
  oval(x+2,y+1,w*.8,2*u,dark);
  box(x-5*u,y-13*u,4*u,13*u,dark);box(x+1*u,y-13*u,4*u,13*u,clay);box(x-6*u,y-2*u,6*u,2*u,clay);box(x+1*u,y-2*u,6*u,2*u,pale);
  poly([[x-w*.52,y-12*u],[x-w*.55,y-29*u],[x-w*.38,y-33*u],[x+w*.34,y-32*u],[x+w*.54,y-29*u],[x+w*.44,y-12*u]],clay);
  box(x-5*u,y-19*u,10*u,2*u,dark);
  for(let j=0;j<4;j++)line(x-5*u,y-(21+j*2.5)*u,x+5*u,y-(21+j*2.5)*u,pale);
  oval(x,y-37*u,4*u,5*u,pale);box(x-3*u,y-40*u,6*u,2*u,dark);
  if(kind%2)box(x+1*u,y-43*u,3*u,4*u,dark);else box(x-3*u,y-43*u,6*u,3*u,dark);
  box(x-2*u,y-37*u,1,1,dark);box(x+1*u,y-37*u,1,1,dark);
  line(x-w*.56,y-27*u,x-w*.65,y-17*u,dark,Math.max(1,2*u));line(x+w*.45,y-29*u,x+w*.68,y-19*u,clay,Math.max(1,3*u));
 }
 for(let r=0;r<5;r++){let y=112+r*22,h=22+r*7,n=9-r%2,sp=23+r*3;for(let c=0;c<n;c++){let x=120+(c-(n-1)/2)*sp+rand()*4;figure(x,y+rand()*5,h,c+r)}}
 // Short excavated wall with stamped earthen layers.
 box(0,210,240,10,earth);for(let i=0;i<45;i++)box(rand()*240,212+rand()*7,2+rand()*5,1,pit)
}
function tulou(g,e){
 const a=A(g,e,260021),{rand,tone,box,line,poly,oval,hill,shrub}=a;
 const clay=tone(0xc29b70,0x826e75),shadow=tone(0x936e50,0x55465c),wall=tone(0xe1bd8c,0x96847c),tile=tone(0x58615d,0x3c485b),ridge=tone(0x90958a,0x6a7383),lit=tone(0xb88b64,0xffc177);
 hill(120,18,[tone(0xa0b7a2,0x4a6277),tone(0x7f9c81,0x3a5465),a.sage],.8);
 box(0,158,240,62,a.leaf);for(let i=0;i<50;i++)shrub(rand()*240,158+rand()*60,7+rand()*16);
 // Elliptical roof, visible central courtyard and interior ring, layered before front wall.
 oval(120,164,88,30,shadow);
 box(39,108,162,45,clay);oval(120,154,81,32,clay);
 oval(120,110,81,34,tile);oval(120,109,63,26,ridge);oval(120,111,50,18,shadow);
 oval(120,119,43,15,tone(0xb2a17d,0x657066));
 // Back of interior wooden colonnade; radial roof tiles.
 for(let j=0;j<25;j++){let t=Math.PI+j*Math.PI/24,x=120+52*Math.cos(t),y=110+20*Math.sin(t);box(x-1,y,3,12,shadow);box(x-1,y+2,2,3,lit)}
 for(let j=0;j<60;j++){let t=j*Math.PI*2/60;line(120+65*Math.cos(t),110+26*Math.sin(t),120+80*Math.cos(t),110+33*Math.sin(t),ridge)}
 // Projecting front roof edge.
 for(let j=0;j<50;j++){let t=j*Math.PI/49,x=120+80*Math.cos(t),y=110+34*Math.sin(t);box(x-2,y,5,4,tile)}
 // Visible front facade with tiny high defensive windows.
 for(let j=1;j<14;j++){let t=j*Math.PI/14,x=120+72*Math.cos(t),y=141+15*Math.sin(t);box(x-1,y,3,5,shadow)}
 for(let j=1;j<15;j++){let t=j*Math.PI/15,x=120+76*Math.cos(t),y=155+25*Math.sin(t);box(x-2,y,5,2,wall)}
 box(108,160,24,23,shadow);poly([[108,160],[110,155],[120,152],[130,155],[132,160]],shadow);box(112,162,15,21,lit);
 poly([[112,184],[127,184],[151,220],[88,220]],tone(0xd2b788,0x6f737d));
}
function leshan(g,e){
 const a=A(g,e,260022),{rand,tone,box,line,poly,oval,river,boat,shrub}=a;
 const sandstone=tone(0xb98c73,0x6f596e),shadow=tone(0x906750,0x4d475d),light=tone(0xd5b296,0x98838b),moss=tone(0x6d8868,0x4b615d),hair=tone(0x77735e,0x4c515b);
 cliff(a,[[0,94],[21,72],[44,78],[62,55],[95,63],[134,61],[164,77],[196,59],[220,76],[239,79],[239,173],[0,180]],sandstone,shadow,light);
 for(let i=0;i<54;i++){let x=rand()*240,y=70+rand()*84;if(x<69||x>168)shrub(x,y,6+rand()*16)}
 river(190);
 // Buddha seated in rock alcove; elongated ears, curls, draped robes, hands on knees.
 oval(119,111,39,55,shadow);poly([[71,178],[77,124],[96,108],[144,108],[162,123],[169,176],[145,194],[89,194]],shadow);
 poly([[76,175],[80,127],[97,113],[114,108],[137,112],[155,128],[167,176],[154,188],[135,184],[119,179],[102,188],[85,189]],sandstone);
 poly([[97,126],[114,132],[132,123],[144,153],[135,181],[102,181],[93,151]],light);
 oval(120,89,24,29,sandstone);oval(120,86,22,26,light);
 for(let y=61;y<79;y+=4)for(let x=101;x<141;x+=4)if(((x-120)/22)**2+((y-78)/20)**2<1)oval(x,y,2,2,hair);
 box(95,84,4,17,sandstone);box(141,84,4,17,shadow);line(98,100,101,108,light,2);line(141,100,139,108,shadow,2);
 box(108,88,7,2,shadow);box(128,88,7,2,shadow);line(120,90,118,99,sandstone,2);line(115,103,126,103,shadow);
 line(111,112,119,121,shadow);line(128,112,119,121,sandstone);
 // robe folds, carved hands and feet.
 for(let j=0;j<5;j++){line(88+j*2,133,100+j*2,169,shadow);line(151-j*2,133,140-j*2,169,shadow)}
 oval(87,168,11,15,light);oval(153,168,11,15,sandstone);for(let j=0;j<4;j++){line(82+j*3,170,82+j*3,177,shadow);line(148+j*3,170,148+j*3,177,shadow)}
 box(83,184,27,6,light);box(130,184,27,6,sandstone);
 for(let x of [12,19,215,224])for(let y=98;y<185;y+=7)box(x,y,4,1,moss);
 boat(40,203,.7);boat(198,214,1)
}
function suzhou(g,e){
 const a=A(g,e,260023),{rand,tone,box,line,poly,hill,river,shrub,oval}=a;
 const white=tone(0xeee4d0,0x92949d),gray=tone(0x657577,0x47576a),tile={top:tone(0x6c7770,0x4d5969),edge:tone(0x9ca292,0x83909d),shade:tone(0x4d635e,0x36465c)};
 hill(113,10,[tone(0xb4c8ab,0x53687e),tone(0x93aa8c,0x3e5967)],1.3);
 // White wall and dark tiles, latticed waterside corridor.
 box(0,107,93,44,white);box(0,104,98,5,gray);
 for(let x=8;x<91;x+=16){box(x,120,10,14,gray);box(x+2,122,6,10,a.sage);line(x+2,122,x+7,132,gray);line(x+7,122,x+2,132,gray)}
 river(157);poly([[0,151],[43,151],[56,161],[38,175],[0,180]],a.leaf);poly([[168,144],[214,151],[239,149],[239,183],[205,178],[177,161]],a.leaf);
 box(142,144,78,4,a.stone);box(151,116,58,29,white);
 for(let x=153;x<=205;x+=12){box(x,118,3,26,tone(0x855f42,0x654c54));box(x+3,121,8,18,e.day<.4?a.gold:gray)}
 roof(a,181,116,82,20,tile);roof(a,181,94,34,8,tile);
 // Low garden arch bridge, framed by Taihu rockery and willow.
 for(let y=144;y<169;y++){let k=(y-144)/25;let w=49*Math.sqrt(Math.max(0,1-(1-k)*(1-k)));box(101-w/2,y,w,1,a.pale)}
 for(let y=155;y<169;y++){let k=(y-155)/14;let w=31*Math.sqrt(Math.max(0,1-(1-k)*(1-k)));box(101-w/2,y,w,1,a.water)}
 line(75,160,84,145,gray);line(84,145,118,145,gray);line(118,145,126,160,gray);
 for(let i=0;i<7;i++)box(80+i*6,143,1,7,gray);
 const rock=tone(0x9ca69f,0x5c6778);
 cliff(a,[[2,176],[7,157],[16,153],[13,140],[22,136],[27,150],[34,146],[37,156],[33,163],[47,174]],rock,gray,a.pale);
 oval(21,154,3,5,a.leaf);oval(28,163,4,4,a.leaf);
 const bark=tone(0x705b43,0x514557);line(221,183,215,119,bark,4);line(216,126,197,109,bark,2);
 for(let i=0;i<27;i++){let x=182+rand()*55,y=94+rand()*17;oval(x,y,6+rand()*7,3+rand()*6,a.sage);line(x,y,x+(rand()-.5)*4,134+rand()*16,a.leaf)}
 for(let i=0;i<34;i++){let x=rand()*240,y=184+rand()*35;oval(x,y,3+rand()*3,1,a.moss);if(i%5===0)box(x,y-3,2,2,tone(0xdfb0ae,0xc594ad))}
}
function jiuzhai(g,e){
 const a=A(g,e,260024),{rand,tone,box,line,poly,hill,pine,shrub,oval}=a;
 const blue=tone(0x60bbb6,0x446d84),jade=tone(0x85cdb2,0x607f89),deep=tone(0x287e93,0x213b62),lime=tone(0xbed8a7,0x6a828c);
 hill(94,25,[tone(0xa6bcb2,0x52677e),tone(0x759d95,0x3d576a),a.sage],.4);
 poly([[0,119],[26,112],[43,126],[66,123],[102,135],[136,120],[167,118],[192,109],[239,121],[239,220],[0,220]],a.leaf);
 for(let i=0;i<125;i++){let x=rand()*240,y=107+rand()*45;pine(x,y,8+rand()*21)}
 // Shallow calcite shelves into vividly colored central lake; pine reflections.
 poly([[34,155],[54,141],[93,134],[121,141],[157,130],[195,142],[221,162],[239,190],[239,220],[0,220],[0,177]],lime);
 poly([[39,159],[56,148],[88,140],[122,150],[160,137],[190,146],[210,164],[238,194],[239,220],[0,220],[1,184]],jade);
 poly([[55,165],[83,155],[117,157],[160,148],[183,160],[202,178],[221,220],[24,220],[19,190]],blue);
 poly([[74,181],[97,170],[131,172],[157,164],[177,180],[185,220],[48,220]],deep);
 for(let i=0;i<330;i++){let x=rand()*240,y=144+rand()*76;if(y>150+Math.abs(x-120)*.28)box(x,y,2+rand()*8,1,i%3?blue:jade)}
 for(let i=0;i<19;i++){let x=26+i*11,y=145+Math.abs(x-120)*.06;poly([[x,y],[x-4,y+9],[x+5,y+15],[x+1,y+19]],tone(0x509f9d,0x406783))}
 // Fallen bleached branches beneath the clear water.
 for(let p of [[[38,191],[90,176]],[[89,176],[112,182]],[[173,214],[133,194]],[[160,206],[175,193]]])line(...p[0],...p[1],tone(0xacb39c,0x6c8491),2);
 for(let j=0;j<15;j++){let y=133+rand()*15;box(208+rand()*25,y,3,2,lime)}
 for(let x of [2,16,232,239])pine(x,179+rand()*23,22+rand()*18)
}
function zhangjiajie(g,e){
 const a=A(g,e,260025),{rand,tone,box,line,poly,oval,pine}=a;
 const far=tone(0xabbeb0,0x5e6e85),stone=tone(0x7d9483,0x435971),shadow=tone(0x516c68,0x354b64),bright=tone(0x9ea88c,0x71858c);
 function spire(x,y,w,h,farAway){
  const p=[[x-w*.48,y],[x-w*.28,y-h*.23],[x-w*.36,y-h*.54],[x-w*.30,y-h*.77],[x-w*.44,y-h*.86],[x-w*.28,y-h*.97],[x+w*.25,y-h],[x+w*.40,y-h*.91],[x+w*.23,y-h*.72],[x+w*.29,y-h*.45],[x+w*.20,y-h*.16],[x+w*.49,y]];
  cliff(a,p,farAway?far:stone,shadow,bright);if(!farAway){line(x-w*.05,y-h*.91,x+w*.05,y-15,shadow,2);for(let j=0;j<5;j++)pine(x-w*.24+rand()*w*.5,y-h+5,4+rand()*10)}
 }
 for(let i=0;i<11;i++)spire(i*25-7,177,28+rand()*18,58+rand()*51,true);
 for(let i=0;i<30;i++)oval(rand()*240,163+rand()*28,12+rand()*20,2+rand()*4,tone(0xc9d8ca,0x6c8092));
 spire(27,202,39,104,false);spire(67,220,33,141,false);spire(124,200,37,125,false);spire(177,219,47,161,false);spire(222,211,37,107,false);
 for(let i=0;i<36;i++)oval(rand()*240,183+rand()*35,10+rand()*22,2+rand()*4,tone(0xbed0bc,0x607487));
 for(let i=0;i<22;i++)pine(rand()*240,218+rand()*6,5+rand()*18)
}
function hongcun(g,e){
 const a=A(g,e,260026),{rand,tone,box,line,poly,oval,hill,shrub}=a;
 const wall=tone(0xf1e6cf,0x96969f),shade=tone(0xc0bdae,0x6d7984),roof=tone(0x566268,0x3e4a60),wood=tone(0x8d6a50,0x674d60),warm=tone(0x877857,0xf1be76);
 hill(116,16,[tone(0xa0b4a7,0x506479),tone(0x819d8e,0x40586c)],1.1);
 box(0,155,240,65,tone(0xc1b99d,0x687989));
 function house(x,y,w,h,side){
  box(x,y-h,w,h,wall);box(x+w*.78,y-h,w*.22,h,shade);
  // Stepped horse-head gable and tiled small awnings.
  for(let k=0;k<3;k++){box(x+w*.12+k*w*.18,y-h-6-k*4,w*.22,6+k*4,wall);box(x+w*.12+k*w*.18-2,y-h-7-k*4,w*.24+2,2,roof)}
  box(x-2,y-h,w+4,3,roof);
  for(let i=0;i<2;i++){let q=x+7+i*w*.39;box(q,y-h+9,5,8,wood);box(q+1,y-h+10,3,6,warm)}
  box(x+w*.38,y-17,9,17,wood);box(x+w*.38+2,y-15,5,13,warm);
  if(side)poly([[x+w,y-h],[x+w+13,y-h+7],[x+w+13,y],[x+w,y]],shade);
 }
 house(0,154,37,46,true);house(42,149,40,57,false);house(83,151,43,49,true);house(130,149,35,43,false);house(167,155,39,62,true);house(209,161,35,44,false);
 // Crescent pool with white wall reflections; paved ring and near bridge.
 oval(120,185,104,31,tone(0x9b9e94,0x586b77));oval(119,187,98,25,a.water);
 for(let i=0;i<95;i++){let x=24+rand()*190,y=167+rand()*40;if(((x-119)/97)**2+((y-187)/25)**2<1)box(x,y,2+rand()*7,1,i%3?a.foam:a.deepWater)}
 for(let i=0;i<7;i++){let x=28+i*29;box(x,164,3,11,shade);for(let j=0;j<3;j++)box(x+j*2,171+j*2,8,1,wall)}
 for(let x of [5,233]){shrub(x,188,25);box(x-3,192,6,5,wood)}
 for(let i=0;i<45;i++)box(rand()*240,210+rand()*10,3,1,shade)
}
function pingyao(g,e){
 const a=A(g,e,260027),{rand,tone,box,line,poly,hill}=a;
 const brick=tone(0xa69c86,0x64707e),dark=tone(0x716e67,0x465165),stone=tone(0xc3b49a,0x7c8792),red=tone(0x935741,0x77515a);
 hill(124,6,[tone(0xb8c0a6,0x596e7b),a.sage],.3);
 box(0,151,240,69,tone(0xbfad92,0x666a72));
 // Ancient city gate under gray tiled watchtower, rammed earth ramparts.
 poly([[0,125],[63,114],[63,164],[0,177]],dark);poly([[177,114],[239,125],[239,177],[177,164]],dark);
 const wtop=125;box(55,114,130,54,brick);box(53,113,134,5,stone);
 for(let x=0;x<240;x+=10){let y=x<55?125-11*x/55:x>185?114+(x-185)*11/55:114;box(x,y-5,6,7,brick)}
 for(let y=120;y<167;y+=5){line(55,y,185,y,stone);for(let x=55+(y%2)*5;x<184;x+=10)box(x,y,1,4,dark)}
 // Tall archway.
 box(103,140,34,29,dark);ovalFrom(a,120,141,17,15,dark);box(108,142,24,27,a.ink);ovalFrom(a,120,141,12,11,a.ink);
 box(112,149,16,20,e.day<.4?a.gold:dark);box(116,152,8,17,a.ink);
 gate(a,120,113,72,27,{red,dark,shade:dark,glow:a.gold},false);
 const tiles={top:tone(0x60676a,0x485568),shade:tone(0x414e53,0x35455a),edge:tone(0x969d91,0x7d8b9b)};
 roof(a,120,91,92,17,tiles);gate(a,120,86,55,15,{red,dark,shade:dark,glow:a.gold});roof(a,120,72,70,15,tiles);
 poly([[110,168],[130,168],[181,220],[59,220]],stone);
 for(let y=179;y<220;y+=7)line(82-(y-179)*.61,y,158+(y-179)*.61,y,brick);
 for(let x of [16,38,202,226]){let y=177+rand()*18;box(x,y-11,2,11,dark);box(x-3,y-13,7,6,red);box(x-1,y-12,3,4,a.gold)}
}
function ovalFrom(a,x,y,rx,ry,c){a.oval(x,y,rx,ry,c)}
function hongkong(g,e){
 const a=A(g,e,260028),{tone,box,line,poly,hill,river,boat}=a;
 hill(116,19,[tone(0x92aaa2,0x405c70),tone(0x77958b,0x354d65)],1.2);
 towers(a,e,150,[[0,14,37,1],[16,17,52,0],[35,16,43,2],[52,17,68,0],[70,15,48,0],[86,19,57,0],[110,20,45,1],[131,15,57,2],[148,20,70,0],[173,17,43,0],[193,20,55,1],[217,22,45,0]]);
 // Central district: distinctive Bank of China crossed trusses, IFC stepped crown.
 const glass=tone(0x83b2bf,0x416181),edge=tone(0xc9e1d5,0x89a2b4),shadow=tone(0x567f95,0x2f4a70);
 poly([[63,149],[63,86],[79,77],[79,63],[91,70],[91,149]],glass);poly([[79,77],[91,70],[91,149],[80,149]],shadow);
 for(let y=91;y<=130;y+=20){line(64,y,89,y+19,edge);line(89,y,64,y+19,edge)}
 box(79,51,2,17,edge);box(89,60,1,12,edge);
 poly([[139,150],[139,69],[143,61],[148,53],[158,53],[162,61],[165,70],[165,150]],glass);box(157,68,7,82,shadow);for(let y=61;y<151;y+=5)line(141,y,164,y,edge);
 box(149,48,7,7,glass);line(153,47,153,40,edge);
 box(0,149,240,8,tone(0x7b8d90,0x45536b));for(let x=0;x<240;x+=6)box(x,150,3,2,a.gold);
 river(159);
 // Star Ferry, distinctive green-and-white decks.
 const green=tone(0x427e69,0x3f685d),white=tone(0xe1e2c7,0xa0a9aa),red=tone(0xa85247,0x914853);
 poly([[38,194],[100,194],[92,202],[49,202]],green);box(44,184,49,11,white);box(50,178,36,7,white);box(48,180,41,2,green);
 for(let x=48;x<91;x+=6)box(x,186,4,5,e.day<.4?a.gold:a.ink);for(let x=54;x<84;x+=6)box(x,180,4,3,a.ink);
 box(68,171,6,8,red);box(66,170,10,2,green);line(99,199,133,204,a.foam);
 boat(198,186,.9)
}
function macau(g,e){
 const a=A(g,e,260029),{rand,tone,box,line,poly,oval,hill,shrub}=a;
 const stone=tone(0xd8ccaf,0x8d8a94),shadow=tone(0x9a958a,0x5b6273),pale=tone(0xece0c7,0xb4aeac),dark=tone(0x545a60,0x39475c);
 hill(129,5,[tone(0xc2c4a8,0x657382),a.sage],.8);
 box(0,160,240,60,tone(0xb1a791,0x68737d));for(let x=0;x<240;x+=14)box(x,160,10,42,tone(0xbfb39a,0x747f89));
 // Stone Baroque church facade above a very broad stair, real ruined silhouette.
 const floors=[[61,151,118,33],[71,118,98,23],[82,95,76,22],[98,73,44,15]];
 for(let [x,y,w,h] of floors){box(x,y-h,w,h,stone);box(x-3,y-2,w+6,4,pale);box(x+2,y-h+2,w-4,2,shadow);
  for(let q of [x+3,x+w-8]){box(q,y-h+4,4,h-6,shadow);box(q+1,y-h+4,2,h-6,pale)}}
 poly([[96,58],[105,45],[120,39],[135,45],[144,58]],stone);box(115,34,10,8,shadow);line(120,20,120,36,dark,2);line(115,26,125,26,dark,2);
 for(let [x,y] of [[120,60],[120,84],[96,111],[144,111],[86,139],[155,139]]){oval(x,y-6,5,7,shadow);box(x-3,y-5,6,11,dark);box(x-2,y-1,4,7,stone)}
 for(let x of [82,120,158]){box(x-9,130,18,23,dark);oval(x,130,9,9,dark);box(x-6,133,12,20,a.ink);box(x-5,133,10,6,shadow)}
 // ornamental scrolls, pediment relief, central arched door.
 for(let x of [84,156]){oval(x,90,5,4,shadow);oval(x,90,2,2,pale)}
 for(let y of [74,96,119])line(70+(y<90?24:8),y,170-(y<90?24:8),y,pale,2);
 stairs(a,120,156,165,64);for(let x of [28,214]){shrub(x,188,34);box(x-10,187,20,6,shadow)}
}
function canton(g,e){
 const a=A(g,e,260030),{tone,box,poly,line,hill,river,boat}=a;
 hill(126,7,[tone(0xa5bbad,0x52677c),tone(0x86a7a0,0x354f64)],.2);
 towers(a,e,159,[[0,17,31,0],[18,16,44,2],[34,17,28,1],[51,17,51,0],[69,16,32,0],[155,16,44,0],[172,12,61,2],[185,18,52,0],[204,16,38,1],[221,19,55,0]]);
 box(0,159,240,5,a.stone);river(164);
 // Narrow middle hyperboloid lattice; torsional curves traced from broad base to crown.
 const edge=tone(0x9ca7a8,0xc4bcec),steel=tone(0x648390,0x9f8ecc),blue=tone(0x7aa7bc,0x526cb8),core=tone(0xacc1bc,0x56657f);
 function half(t){return 5+12*(2*t-1)**2+3*t}
 function xx(t,phi){return 120+half(t)*Math.cos(phi)}
 const ya=59,yb=157,h=yb-ya;box(118,63,4,94,core);
 for(let j=0;j<10;j++){let phi=2*Math.PI*j/10;for(let i=0;i<36;i++){let t=i/36,u=(i+1)/36;line(xx(t,phi+t*1.5),ya+t*h,xx(u,phi+u*1.5),ya+u*h,j%3?blue:steel);line(xx(t,phi-t*1.5),ya+t*h,xx(u,phi-u*1.5),ya+u*h,j%2?edge:steel)}}
 for(let i=0;i<=12;i++){let t=i/12,y=ya+t*h;line(120-half(t),y,120+half(t),y,edge)}
 box(111,59,18,5,edge);box(116,51,8,8,steel);box(119,35,2,17,edge);box(119,32,2,3,a.gold);
 box(97,154,46,4,a.stone);
 for(let i=0;i<25;i++){let y=167+i*2;box(119+(i%4-2),y,2+(i%6),1,e.day<.4?steel:a.foam)}
 boat(44,195,1);boat(196,207,.8)
}
function shenzhen(g,e){
 const a=A(g,e,260031),{tone,box,line,poly,hill,shrub}=a;
 hill(135,5,[tone(0xa7bda8,0x4e687a),a.sage],1.4);
 towers(a,e,170,[[0,20,45,0],[21,13,59,2],[36,20,43,1],[57,17,78,0],[76,17,54,0],[150,14,78,1],[165,22,61,2],[188,18,50,1],[207,14,65,0],[225,15,50,0]]);
 const light=tone(0xb4c8c5,0x8ca4b4),glass=tone(0x719bab,0x3e6286),shade=tone(0x4b758d,0x294663),edge=tone(0xd5ddcb,0xa3b6c2);
 // Ping An Finance Centre: very slender rectangular shaft, pronounced faceted taper, flat summit.
 poly([[97,168],[97,75],[100,69],[104,53],[109,39],[119,30],[128,39],[133,53],[137,69],[140,77],[140,168]],glass);
 poly([[119,30],[128,39],[133,53],[137,69],[140,77],[140,168],[124,168],[124,60]],shade);
 for(let y=44;y<=167;y+=4){let hw=y<77?6+(y-31)*.35:21;line(119-hw,y,119+hw,y,light)}
 line(107,49,105,168,edge,2);line(131,49,132,168,edge,2);line(119,34,119,168,edge,2);line(98,80,98,168,light);line(139,80,139,168,light);
 for(let y=82;y<168;y+=13){box(110,y,4,3,e.day<.4?a.gold:glass);box(126,y+3,3,3,e.day<.4?a.gold:shade)}
 box(92,165,53,7,a.stone);box(0,173,240,47,tone(0x999e92,0x546373));
 poly([[100,173],[140,173],[204,220],[36,220]],tone(0xbdbea7,0x77808b));
 for(let y=177;y<220;y+=7)line(0,y,240,y,a.stone);
 for(let x of [5,29,46,194,214,236]){shrub(x,198,16);box(x-6,198,12,5,a.rock)}
}
function anshun(g,e){
 const a=A(g,e,260032),{tone,box,line,poly,oval,hill,river,boat,shrub}=a;
 hill(127,7,[tone(0xa9bba7,0x546779),tone(0x85a39c,0x40596c)],1);
 towers(a,e,151,[[0,15,28,0],[16,19,36,2],[37,16,23,1],[187,12,28,0],[201,20,37,0],[224,14,27,1]]);
 river(160);
 const stone=tone(0xbba994,0x72727e),brick=tone(0x958674,0x4f596b),red=tone(0xab6947,0x8d5759),dark=tone(0x6d4239,0x494356),gold=tone(0xe7b878,0xffc478);
 // Broad bridge has three arches with reflected arch footprints.
 box(15,145,210,24,stone);line(15,145,225,145,a.pale,2);
 for(let x of [53,120,187]){oval(x,167,22,15,brick);oval(x,168,18,11,a.deepWater);box(x-18,168,36,5,a.water)}
 for(let x=17;x<=225;x+=8)box(x,145,5,2,brick);
 box(28,113,184,31,red);box(28,142,184,2,a.pale);
 for(let x=29;x<210;x+=12){box(x,114,3,27,dark);box(x+3,119,7,15,dark);box(x+4,120,5,13,e.day<.48?gold:a.sage)}
 const tiles={top:tone(0x5e6f67,0x546075),shade:tone(0x435854,0x394a62),edge:tone(0xb28b55,0xf2ba73)};
 roof(a,120,113,199,15,tiles);
 gate(a,120,99,70,15,{red,dark,shade:dark,glow:gold});
 roof(a,120,84,94,18,tiles);
 for(let x of [49,190]){gate(a,x,99,28,11,{red,dark,shade:dark,glow:gold});roof(a,x,88,43,11,tiles)}
 for(let x=35;x<=205;x+=10){box(x,141,3,2,gold);if(e.day<.4){box(x-1,118,4,5,gold);line(x,172,x-1,186,tone(0xc3a98c,0x8f7a70))}}
 poly([[0,171],[18,163],[44,172],[0,191]],a.leaf);poly([[200,173],[224,162],[239,164],[239,189]],a.leaf);
 for(let x of [3,16,230,239])shrub(x,177,22);boat(127,203,.9)
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{},{
 forbidden,potala,huangshan,terracotta,tulou,leshan,suzhou,jiuzhai,zhangjiajie,hongcun,pingyao,hongkong,macau,canton,shenzhen,anshun
});
})();
