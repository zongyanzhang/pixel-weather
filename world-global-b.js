/* Independent, original 240×220 world pixel landscapes.
   Renders recognizable architecture and natural silhouettes from geographic facts.
   The shared sky is drawn by paintWorldScene; all colors follow local art phase. */
(function(){
'use strict';
const A=(g,e,s)=>window.worldArtHelpers(g,e,s);
function marina(g,e){
 const {tone,box,line,poly,river,boat,rand,water,foam,ink,leaf}=A(g,e,42401);
 const glass=tone(0x789ba7,0x34485d),glass2=tone(0x57828e,0x293848),white=tone(0xe4dcc0,0x9f9aa7),steel=tone(0x879a95,0x4f5c6e),win=tone(0xeada9e,0xe8be71);
 const far=tone(0x92aea5,0x3b5264);box(0,141,240,28,far);for(let i=0;i<21;i++){let x=i*12,hh=7+rand()*29;box(x,141-hh,8,hh,far);box(x+1,141-hh,1,hh,tone(0xa2b7af,0x526375))}
 river(165);box(0,160,240,5,leaf);
 // three slightly convex glass hotel towers, linked by boat-like SkyPark
 for(let i=0;i<3;i++){let x=63+i*43;poly([[x-5,161],[x,93],[x+24,86],[x+30,161]],glass);poly([[x+24,86],[x+30,93],[x+34,161],[x+30,161]],glass2);
  for(let y=96;y<158;y+=5){box(x+3,y,22,1,steel);if(e.day<.48)for(let j=0;j<4;j++)if(rand()>.5)box(x+4+j*5,y+1,3,2,win)}
  line(x+7,96,x+4,160,white);line(x+21,92,x+26,160,white)}
 poly([[44,84],[60,80],[177,79],[205,84],[191,94],[52,95],[43,90]],white);
 poly([[48,83],[73,76],[172,76],[196,81],[177,86],[59,88]],steel);box(57,87,125,2,glass2);box(67,76,99,2,leaf);box(172,79,24,2,white);
 // lotus-shaped ArtScience Museum beside towers
 const petal=tone(0xe5e0cb,0x95a1ad),shade=tone(0xb9c2b7,0x5b7184);
 for(let i=0;i<5;i++){let x=16+i*6;poly([[29,157],[x-9,145],[x-5,133],[x+4,135],[x+9,153]],i%2?shade:petal)}
 box(17,158,27,3,petal);box(17,161,31,3,ink);
 for(let i=0;i<55;i++){let x=43+rand()*159,y=166+rand()*40;box(x,y,2+rand()*4,1,i%2?foam:steel)}
 boat(29,196,.75);boat(213,183,.6)
}
function petronas(g,e){
 const {tone,box,line,poly,rand,shrub,ink,gold}=A(g,e,42402);
 const silver=tone(0xc6d3c8,0x818d9c),shade=tone(0x8dabae,0x4a627a),rib=tone(0xe4e4cc,0xb7b6be),dark=tone(0x496a78,0x1e3451),glow=e.day<.52?gold:rib;
 const bg=tone(0x9aafa7,0x49586b);box(0,151,240,33,bg);for(let i=0;i<22;i++){let hh=5+rand()*32;box(i*11,151-hh,8,hh,bg)}
 box(0,179,240,41,tone(0x718c76,0x304b4d));
 for(const x of [85,155]){
  for(let i=0;i<7;i++){const y=160-i*16,w=34-i*3;box(x-w/2,y-18,w,25,silver);box(x+w/2-7,y-18,7,25,shade);
   for(let j=-w/2+3;j<w/2;j+=5){box(x+j,y-17,2,23,dark);if(e.day<.5&&rand()>.32)box(x+j,y-13,1,10,glow)}
   box(x-w/2-2,y-1,w+4,2,rib);box(x-w/2-1,y-14,w+2,1,silver)}
  const top=48;poly([[x-9,top],[x-5,39],[x+5,39],[x+9,top]],silver);box(x-2,30,4,15,rib);line(x,23,x,39,glow);box(x,21,1,2,gold);
 }
 box(103,117,34,8,silver);box(105,119,30,4,dark);box(103,126,35,2,rib);line(99,140,107,126,silver,2);line(139,126,145,140,silver,2);
 box(57,168,127,9,dark);box(48,176,145,5,silver);
 for(let i=0;i<25;i++)shrub(5+i*10,199,13+rand()*10);
 line(0,214,239,214,tone(0xbbc9ac,0x657777),2);
}
function gyeongbok(g,e){
 const {tone,box,line,poly,hill,rand,shrub,ink,leaf,sage,gold}=A(g,e,42403);
 hill(114,13,[tone(0x839b8d,0x3d5165),tone(0x5c8272,0x314957),leaf],4);
 const granite=tone(0xb9b7a3,0x696e7d),floor=tone(0xc9c2a7,0x6c6877),roof=tone(0x596f6d,0x354b60),edge=tone(0x93a89a,0x677d8d),red=tone(0xa64c43,0x704252),green=tone(0x4d8370,0x39545d),yellow=tone(0xe1c18e,0xb49c87);
 box(0,175,240,45,floor);for(let j=0;j<7;j++)line(0,178+j*7,239,178+j*7,granite);
 // Gwanghwamun: long stone gate with three arches, double pavilion roof eaves
 box(20,129,201,45,granite);box(17,171,207,5,ink);box(22,125,197,6,edge);
 for(let x of [67,120,173]){box(x-17,147,34,27,ink);poly([[x-17,147],[x-11,138],[x+11,138],[x+17,147]],ink);box(x-13,151,26,23,tone(0x405357,0x2b3246));}
 for(let j=0;j<5;j++){line(21,133+j*8,220,133+j*8,tone(0x9e9e95,0x536674));for(let x=30+(j%2)*8;x<218;x+=17)box(x,133+j*8,1,6,edge)}
 box(53,104,134,21,red);for(let i=0;i<10;i++){let x=56+i*13;box(x,105,3,19,green);box(x+4,108,7,8,e.day<.45?gold:yellow)}box(52,103,135,3,green);
 function tiles(x,w,y,h){poly([[x-w/2,y+12],[x-w*.38,y+6],[x-w*.26,y-h],[x+w*.26,y-h],[x+w*.38,y+6],[x+w/2,y+12],[x+w/2-2,y+14],[x-w/2+2,y+14]],roof);line(x-w/2,y+12,x+w/2,y+12,edge,2);for(let i=-4;i<=4;i++)line(x+i*w*.05,y-h,x+i*w*.112,y+8,tone(0x71878a,0x46566a));line(x-w*.26,y-h,x+w*.26,y-h,ink,2);box(x-w/2,y+9,4,3,edge);box(x+w/2-4,y+9,4,3,edge)}
 tiles(120,171,96,15);box(71,72,98,14,red);for(let x=75;x<166;x+=12)box(x,75,3,11,green);tiles(120,125,67,10);
 for(let i=0;i<9;i++){shrub(rand()*26,184,10+rand()*13);shrub(214+rand()*28,184,10+rand()*13)}
 poly([[90,176],[151,176],[189,220],[54,220]],tone(0xd9cdb1,0x817285));line(120,178,120,220,granite);
}
function watarun(g,e){
 const {tone,box,line,poly,river,rand,shrub,boat,ink,leaf,gold,foam}=A(g,e,42404);
 const white=tone(0xe2d8c0,0x9a95a6),ivory=tone(0xc5c3a8,0x71768d),trim=tone(0x86a99b,0x526b80),tile=tone(0xb07862,0x75566b),dark=tone(0x7a8b80,0x4a5969);
 const far=tone(0x91a99d,0x3f5265);box(0,152,240,20,far);for(let i=0;i<17;i++)box(i*15,137+rand()*12,10,25,far);
 river(172);box(0,167,240,5,leaf);
 function prang(x,y,scale){
  let w=42*scale,h=112*scale;box(x-w*.62,y-13*scale,w*1.24,13*scale,white);
  for(let i=0;i<6;i++){let k=i/6,ww=w*(1-k*.66),yy=y-12*scale-k*h,hh=h/6+2;
   poly([[x-ww/2,yy],[x-ww*.38,yy-hh*.72],[x-ww*.21,yy-hh],[x+ww*.21,yy-hh],[x+ww*.38,yy-hh*.72],[x+ww/2,yy]],i%2?ivory:white);box(x-ww*.48,yy-2,ww*.96,2*scale,trim);
   for(let j=-3;j<=3;j++){let px=x+j*ww/8;box(px,yy-7*scale,2*scale,3*scale,j%2?tile:trim);box(px+1,yy-4*scale,2*scale,1,white)}
   box(x-2*scale,yy-10*scale,4*scale,6*scale,e.day<.35?gold:dark);
  }
  poly([[x-4*scale,y-h-12*scale],[x,y-h-24*scale],[x+4*scale,y-h-12*scale]],white);line(x,y-h-22*scale,x,y-h-27*scale,gold);
 }
 prang(62,165,.64);prang(185,165,.67);prang(93,166,.8);prang(164,166,.78);prang(128,167,1);
 box(103,165,50,7,ivory);for(let i=0;i<3;i++)box(107-i*3,165+i*2,42+i*6,2,dark);
 for(let i=0;i<13;i++){shrub(5+rand()*45,166,14+rand()*13);shrub(190+rand()*50,166,10+rand()*15)}
 boat(48,193,.8);boat(209,203,1.1);for(let i=0;i<60;i++){let x=80+rand()*100,y=174+rand()*44;box(x,y,2+rand()*5,1,i%2?foam:ivory)}
}
function hagia(g,e){
 const {tone,box,line,poly,oval,rand,river,shrub,boat,ink,leaf,gold}=A(g,e,42405);
 const terr=tone(0xcaa18a,0x8c687b),warm=tone(0xe0bd9b,0xb69188),stone=tone(0xbaa89a,0x737182),lead=tone(0x7e9295,0x4c6278),edge=tone(0xb2bbb0,0x6c7f90),dark=tone(0x615d61,0x343b50);
 box(0,148,240,23,tone(0x9ca997,0x405568));river(180);box(0,172,240,8,leaf);
 function minaret(x,y,h){box(x-3,y-h,6,h,stone);box(x+1,y-h,2,h,terr);box(x-5,y-h*.7,10,3,warm);box(x-7,y-h*.73,14,3,edge);poly([[x-4,y-h],[x,y-h-14],[x+4,y-h]],lead);line(x,y-h-15,x,y-h-18,gold)}
 minaret(37,171,101);minaret(207,171,115);minaret(56,174,90);minaret(191,174,94);
 box(56,130,139,42,terr);box(78,111,93,61,warm);box(80,102,89,12,stone);
 function dome(x,y,w,h){oval(x,y,w/2,h,lead);box(x-w/2,y,w,h+1,stone);for(let i=-3;i<=3;i++)line(x+i*w*.11,y-h+3,x+i*w*.15,y,edge);box(x-w/2,y,w,3,warm)}
 dome(125,99,70,30);line(125,66,125,71,gold);oval(125,64,1,2,gold);dome(83,128,42,21);dome(169,127,43,21);
 for(let x=76;x<180;x+=13){box(x,139,7,19,dark);oval(x+3,139,3,4,dark);if(e.day<.43)box(x+1,143,5,12,gold)}
 for(let x=99;x<153;x+=9){box(x,105,4,7,dark);if(e.day<.43)box(x+1,106,2,5,gold)}
 for(let i=0;i<14;i++)shrub(5+i*18,175,9+rand()*13);
 boat(27,198,.8);boat(213,200,.8)
}
function brandenburg(g,e){
 const {tone,box,line,poly,oval,rand,shrub,ink,gold}=A(g,e,42406);
 const stone=tone(0xdac7a4,0x93849a),sh=tone(0xb9ae97,0x6d6b87),edge=tone(0xe9d9b8,0xaa9dab),bronze=tone(0x4e8175,0x4b686e),dark=tone(0x79756e,0x454961);
 const bg=tone(0x91a699,0x425468);box(0,150,240,70,tone(0xa1ac94,0x485c64));for(let i=0;i<11;i++)shrub(i*23,153,32+rand()*12)
 box(0,177,240,43,tone(0xc9c4ae,0x737383));for(let j=0;j<7;j++){let y=178+j*j;line(0,y,239,y,sh)}
 // Doric gate: six broad columns, entablature and Quadriga at crown
 box(48,113,144,18,stone);box(43,109,154,5,edge);box(45,127,150,4,sh);box(52,103,136,6,stone);
 for(let i=0;i<6;i++){let x=57+i*25;box(x-7,132,14,4,edge);box(x-5,136,10,39,stone);box(x+2,136,3,39,sh);box(x-6,174,12,4,edge);line(x-2,138,x-2,172,edge)}
 box(45,177,150,4,sh);box(40,181,160,3,edge);
 for(let x=52;x<188;x+=11){box(x,117,8,5,sh);box(x+2,117,4,4,dark)}
 box(91,99,59,5,sh);box(96,96,47,3,bronze);box(101,89,16,8,bronze);oval(117,91,7,4,bronze);for(let i=0;i<4;i++){let x=105+i*10;oval(x,84+(i%2),6,4,bronze);line(x+2,83,x+5,77,bronze,2);box(x+4,76,4,3,bronze);line(x-2,87,x-5,95,bronze,2);line(x+3,87,x+5,93,bronze,2)}
 box(115,76,3,10,bronze);oval(117,73,2,2,bronze);line(117,76,126,69,bronze);box(125,66,2,5,bronze);
 for(let i=0;i<7;i++){line(120,184,15+i*35,220,sh)}
}
function kinderdijk(g,e){
 const {tone,box,line,poly,river,hill,rand,shrub,boat,ink,leaf,sage,moss,foam}=A(g,e,42407);
 const brown=tone(0x9f7659,0x66546a),brick=tone(0xb78b68,0x786177),roof=tone(0x4a6b65,0x354954),cream=tone(0xe1d3ab,0x90889b),dark=tone(0x4f655f,0x303c4e);
 hill(129,5,[tone(0x96b492,0x4d6569),sage,leaf],3);river(169);
 poly([[0,159],[69,157],[107,172],[138,194],[169,220],[0,220]],moss);poly([[240,158],[203,159],[180,175],[168,192],[199,220],[240,220]],sage);
 const wind=(x,y,s)=>{let w=29*s,h=51*s,cy=y-h+7*s;poly([[x-w/2,y],[x-w*.3,y-h],[x+w*.3,y-h],[x+w/2,y]],brick);poly([[x-w*.35,y-h],[x,y-h-13*s],[x+w*.35,y-h]],roof);
  for(let i=0;i<6;i++){let yy=y-i*7*s;line(x-w*.38,yy,x+w*.38,yy,brown)}
  box(x-3*s,y-14*s,6*s,14*s,dark);box(x-2*s,y-26*s,4*s,6*s,e.day<.4?cream:dark);
  // paired lattice sails are deliberately pegged at a diagonal.
  for(let i=0;i<4;i++){let ang=(.73+i*Math.PI/2),dx=Math.cos(ang),dy=Math.sin(ang),l=39*s;line(x,cy,x+l*dx,cy+l*dy,cream,1.4*s);poly([[x+dx*7*s,cy+dy*7*s],[x+dx*l,cy+dy*l],[x+dx*l-dy*5*s,cy+dy*l+dx*5*s],[x+dx*8*s-dy*5*s,cy+dy*8*s+dx*5*s]],dark);for(let j=12;j<38;j+=6){let z=j*s;line(x+dx*z,cy+dy*z,x+dx*z-dy*5*s,cy+dy*z+dx*5*s,cream)}}
  box(x-2*s,cy-2*s,4*s,4*s,cream);box(x-w*.55,y-2*s,w*1.1,2*s,brown)};
 wind(185,163,.57);wind(145,160,.45);wind(38,175,1.05);wind(104,173,.75);
 for(let i=0;i<70;i++){let x=rand()*240,y=175+rand()*45;if(x<78+(y-175)*1.3||x>195-(y-175)*.3)box(x,y,2+rand()*3,1,i%3?leaf:cream)}
 boat(155,207,.5);line(120,180,171,220,foam);
}
function neuschwan(g,e){
 const {tone,box,line,poly,hill,rand,pine,ink,leaf,sage,gold}=A(g,e,42408);
 const snow=tone(0xd9e0d7,0x9ca9bd),mount=tone(0x90a9a8,0x526379),shade=tone(0x7a9096,0x42546a),cream=tone(0xe1dbbf,0xaaa1ae),wall=tone(0xc9c7b5,0x797d92),roof=tone(0x75909b,0x465a77),dark=tone(0x546a74,0x34465e);
 const m=[[0,135],[35,77],[49,94],[79,53],[103,89],[118,76],[150,131],[174,83],[198,58],[240,127],[240,146],[0,146]];poly(m,mount);poly([[48,94],[79,53],[103,89],[91,80],[83,85],[77,71],[63,97]],snow);poly([[174,83],[198,58],[219,99],[204,86],[196,89],[193,75]],snow);
 hill(149,13,[shade,sage,leaf],4);poly([[0,180],[31,158],[61,151],[105,157],[149,147],[176,159],[208,180],[240,183],[240,220],[0,220]],leaf);
 function wing(x,y,w,h){box(x,y-h,w,h,wall);box(x+w*.72,y-h,w*.28,h,shade);poly([[x-3,y-h],[x+w/2,y-h-14],[x+w+3,y-h]],roof);for(let j=0;j<3;j++)for(let i=6;i<w-4;i+=10)box(x+i,y-h+9+j*13,4,8,e.day<.4?gold:dark);box(x-3,y-2,w+6,3,cream)}
 function tower(x,y,w,h,sp){box(x-w/2,y-h,w,h,cream);box(x+w*.24,y-h,w*.26,h,wall);poly([[x-w*.6,y-h],[x,y-h-sp],[x+w*.6,y-h]],roof);line(x,y-h-sp,x,y-h-sp-3,dark);for(let j=0;j<3;j++)box(x-2,y-h+7+j*12,4,7,e.day<.4?gold:dark);box(x-w*.6,y-h,w*1.2,2,cream)}
 wing(71,154,93,50);wing(92,152,40,72);wing(138,151,39,43);tower(68,154,15,54,25);tower(151,154,15,65,24);tower(175,158,12,44,22);tower(112,153,13,79,25);tower(91,157,12,45,21);
 for(let i=0;i<57;i++){let x=rand()*240,y=175+rand()*45;pine(x,y,13+rand()*26)}
}
function montmichel(g,e){
 const {tone,box,line,poly,river,rand,shrub,ink,leaf,foam,gold}=A(g,e,42409);
 const rock=tone(0x8e9487,0x536071),wall=tone(0xc6bba4,0x777587),roof=tone(0x718184,0x455a70),dark=tone(0x465f68,0x303c54),lit=tone(0xf0e1c1,0xc7af8e),sand=tone(0xc4bb9e,0x747785);
 river(153);poly([[0,172],[38,180],[85,170],[147,183],[240,174],[240,220],[0,220]],sand);
 poly([[42,177],[50,157],[72,143],[82,121],[107,105],[129,104],[143,120],[165,138],[187,149],[200,181],[185,189],[62,188]],rock);
 for(let i=0;i<70;i++){let y=146+rand()*42,x=50+(y-146)*.1+rand()*(140-(y-146)*.2);box(x,y,2+rand()*4,1,tone(0xa0a193,0x5d6a77))}
 function house(x,y,w,h){box(x,y-h,w,h,wall);poly([[x-2,y-h],[x+w/2,y-h-7],[x+w+2,y-h]],roof);box(x+3,y-h+4,3,5,e.day<.4?gold:dark);if(w>12)box(x+w-6,y-h+5,3,5,e.day<.4?gold:dark)}
 for(let i=0;i<14;i++){let x=60+i*9,y=177-Math.min(i,13-i)*5;house(x,y,13,17+(i%4)*3)}
 box(86,103,72,32,wall);box(95,93,53,18,lit);poly([[82,102],[121,82],[160,102]],roof);
 for(let i=0;i<4;i++){box(91+i*16,109,5,13,dark);line(86+i*18,104,86+i*18,133,lit,2)}
 box(116,62,15,42,wall);box(119,62,3,42,lit);poly([[112,62],[123,38],[135,62]],roof);line(123,37,123,31,lit);box(121,31,4,2,gold);box(121,75,5,13,dark);
 box(81,143,82,4,lit);box(57,174,123,5,wall);
 for(let i=0;i<60;i++){let x=rand()*240,y=191+rand()*29;box(x,y,3+rand()*13,1,i%3===0?foam:tone(0xb4af98,0x697888))}
 line(183,186,239,203,wall,3);
}
function sagrada(g,e){
 const {tone,box,line,poly,rand,shrub,oval,ink,gold}=A(g,e,42410);
 const honey=tone(0xd2b38a,0x968593),shade=tone(0xac997f,0x6a6d86),edge=tone(0xe2c9a0,0xb4a3ac),window=tone(0x546e6e,0x364d64),coral=tone(0xbd806c,0x9a647e);
 const bg=tone(0x9db0a2,0x44596c);box(0,154,240,33,bg);for(let i=0;i<17;i++)box(i*14,135+rand()*20,11,38,bg);
 box(0,178,240,42,tone(0xbab9a1,0x616e7b));
 // narrow, perforated spires with mosaic pinnacles, distinct from Gothic uniform towers
 function tower(x,y,w,h){poly([[x-w/2,y],[x-w*.38,y-h*.58],[x-w*.16,y-h],[x+w*.16,y-h],[x+w*.38,y-h*.58],[x+w/2,y]],honey);
  line(x-w/2,y,x-w*.16,y-h,edge);line(x+w*.27,y,x+w*.1,y-h,shade,2);
  for(let i=0;i<12;i++){let yy=y-8-i*h/14,ww=w*(.9-i*.045);for(let j=-1;j<=1;j++)box(x+j*ww*.24-1,yy,3,3+i%2,e.day<.4&&i%3===1?gold:window);box(x-ww*.43,yy+5,ww*.86,1,shade)}
  oval(x,y-h-3,w*.22,4,edge);box(x-2,y-h-10,4,7,coral);box(x-1,y-h-13,2,4,gold)}
 tower(57,164,25,87);tower(83,165,24,114);tower(157,165,24,114);tower(184,165,24,87);
 box(79,119,83,52,honey);poly([[80,119],[120,94],[161,119]],edge);tower(108,142,24,101);tower(134,142,24,110);
 // articulated facade portals
 for(let i=0;i<3;i++){let x=93+i*27;poly([[x-12,171],[x-11,147],[x,134],[x+11,147],[x+12,171]],shade);poly([[x-6,170],[x-6,148],[x,142],[x+6,148],[x+6,170]],e.day<.35?gold:window);line(x-11,148,x,137,edge);line(x,137,x+11,148,edge);for(let j=0;j<3;j++)box(x-10+j*9,154,2,13,edge)}
 for(let i=0;i<20;i++){shrub(rand()*52,194,11+rand()*12);shrub(193+rand()*47,194,9+rand()*15)}
 line(50,178,194,178,edge,2);
}
function cristo(g,e){
 const {tone,box,line,poly,hill,river,rand,shrub,ink,leaf,sage}=A(g,e,42411);
 const city=tone(0x9eaf9f,0x4c5870),cream=tone(0xe6ddca,0xb5afbb),shade=tone(0xb7beb6,0x79869b),rock=tone(0x73958b,0x445a6b),white=tone(0xf3e8d0,0xd1b8bb);
 hill(128,19,[tone(0x9bb4b0,0x536579),tone(0x6f9d99,0x465c71),rock],7);river(152);
 poly([[0,149],[45,147],[92,151],[116,157],[179,149],[240,153],[240,184],[0,184]],city);
 for(let i=0;i<65;i++){let x=rand()*240,y=150+rand()*25;box(x,y,2+rand()*4,2+rand()*7,e.day<.45&&i%5===0?white:rock)}
 poly([[0,220],[29,185],[62,178],[87,164],[99,155],[122,149],[151,158],[172,181],[212,200],[240,214],[240,220]],leaf);
 for(let i=0;i<32;i++){let x=rand()*240,y=185+rand()*35;shrub(x,y,8+rand()*9)}
 // Redeemer: stone drapery, broad outstretched arms, stepped plinth
 box(102,142,37,13,rock);box(109,126,23,17,shade);box(105,143,31,4,cream);
 poly([[114,73],[106,83],[105,99],[108,126],[133,126],[136,99],[135,82],[127,73]],cream);
 poly([[114,82],[101,86],[84,86],[65,82],[54,83],[54,91],[73,94],[95,98],[109,96]],cream);
 poly([[128,82],[139,86],[157,85],[178,81],[187,82],[187,90],[165,94],[146,98],[132,96]],cream);
 line(56,83,94,90,white,2);line(146,88,185,82,white,2);box(116,62,10,12,cream);ovalFace();
 function ovalFace(){poly([[116,62],[121,58],[126,62],[127,69],[124,74],[118,74],[115,69]],white);box(123,63,3,6,shade)}
 line(120,80,115,124,shade,2);line(127,87,132,123,shade,2);line(110,109,130,121,shade);
}
function niagara(g,e){
 const {tone,box,line,poly,oval,rand,hill,shrub,river,ink,leaf,sage,water,foam,deepWater}=A(g,e,42412);
 const cliff=tone(0x8f8c81,0x576171),ledge=tone(0xb1ad98,0x7c8491),white=tone(0xecede0,0xb6c3d2),mist=tone(0xbcd6cf,0x8597b3);
 hill(122,7,[tone(0x9aada2,0x4b6072),sage,leaf],3);river(165);
 // crescent horseshoe lip with descending sheet of turbulent water
 poly([[0,112],[54,106],[104,116],[145,105],[195,112],[239,104],[239,169],[192,171],[156,178],[109,174],[68,167],[0,163]],cliff);
 poly([[0,109],[55,103],[104,112],[147,101],[195,108],[239,100],[239,110],[194,118],[146,113],[104,123],[53,114],[0,120]],ledge);
 for(let i=0;i<185;i++){let x=rand()*240,y=124+rand()*45;box(x,y,3+rand()*4,1,ledge)}
 const ylip=x=>108+7*Math.cos((x-103)/39)+3*Math.sin(x/14);
 for(let x=2;x<239;x+=2){let y=ylip(x),h=58+4*Math.sin(x/18);box(x,y,2,h,iColor(x));function iColor(z){return z%11<4?white:z%7<3?mist:water;}if(x%8===2)line(x,y+9,x-2,y+h+3,white)}
 for(let i=0;i<70;i++){let x=rand()*240,y=162+rand()*17;oval(x,y,3+rand()*8,2+rand()*3,i%3===0?white:mist)}
 for(let i=0;i<240;i++){let x=rand()*240,y=177+rand()*43;box(x,y,2+rand()*7,1,i%3===0?white:foam)}
 // rocky viewpoint at left front
 poly([[0,186],[17,181],[39,187],[45,220],[0,220]],cliff);line(0,185,28,185,ledge,2);for(let i=0;i<10;i++)shrub(1+rand()*23,196+rand()*18,5+rand()*8)
}
function louise(g,e){
 const {tone,box,line,poly,rand,pine,river,ink,leaf,sage,foam}=A(g,e,42413);
 const mountain=tone(0x819da7,0x465b74),rock=tone(0x607e89,0x3c5269),snow=tone(0xe4e7db,0xadbad0),ice=tone(0xc1d5d1,0x8194b0),turq=tone(0x70b7af,0x375a71);
 poly([[0,148],[28,88],[53,106],[83,43],[103,78],[119,62],[148,100],[176,47],[191,75],[210,73],[240,134],[240,157],[0,157]],mountain);
 poly([[50,108],[83,43],[107,80],[95,76],[86,88],[80,70],[71,102]],snow);poly([[112,90],[119,62],[145,98],[131,92],[123,98]],snow);poly([[148,100],[176,47],[191,75],[210,73],[225,106],[211,94],[198,96],[192,86],[180,96],[176,72],[166,101]],snow);
 poly([[0,147],[25,121],[46,127],[84,106],[106,121],[130,115],[157,127],[186,108],[209,130],[240,119],[240,157],[0,157]],rock);
 poly([[92,122],[119,113],[139,127],[143,146],[101,146]],ice);line(112,116,108,142,snow,2);line(125,118,132,139,snow);
 box(0,151,240,69,turq);
 for(let i=0;i<250;i++){let x=rand()*240,y=153+rand()*67;box(x,y,2+rand()*(2+(y-153)*.08),1,i%4===0?ice:foam)}
 poly([[0,143],[32,147],[55,155],[71,178],[63,193],[40,220],[0,220]],leaf);poly([[240,145],[205,147],[190,155],[172,178],[189,197],[211,220],[240,220]],sage);
 for(let i=0;i<28;i++){let y=153+rand()*63;pine(rand()*(34+(y-153)*.5),y,14+rand()*45);pine(240-rand()*(33+(y-153)*.5),y,15+rand()*48)}
 // snow ridge reflected in calm turquoise water
 for(let i=0;i<45;i++){let y=153+i,x=106+Math.sin(i/4)*3;box(x-i*.3,y,28+i*.6,1,i%4===0?ice:turq)}
 poly([[116,204],[124,202],[136,204],[133,207],[120,207]],tone(0xaa765a,0x926879));box(125,200,2,4,ink);line(125,202,130,197,ice)
}
function grandcanyon(g,e){
 const {tone,box,line,poly,rand,river,ink,leaf}=A(g,e,42414);
 const reds=[tone(0xc78d78,0x8b697e),tone(0xb67866,0x745770),tone(0x995c52,0x614765),tone(0xd5a17f,0xa07c8c),tone(0x7b534d,0x504457),tone(0xb98a73,0x785f78),tone(0xdeaf88,0x967d91)];
 function mesa(points,base,pal){let p=points.concat([[points[points.length-1][0],base],[points[0][0],base]]);poly(p,pal[0]);for(let i=0;i<18;i++){let y=base-4-i*5,col=pal[1+i%Math.min(pal.length-1,6)],segs=[];
   for(let j=0;j<p.length;j++){let a=p[j],b=p[(j+1)%p.length];if((a[1]<y)!=(b[1]<y))segs.push(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]))}segs.sort((a,b)=>a-b);for(let k=0;k<segs.length-1;k+=2)box(segs[k],y,segs[k+1]-segs[k],1+(i%3),col)}}
 mesa([[0,105],[26,104],[32,95],[58,95],[67,106],[82,106],[100,96],[126,96],[138,110],[157,108],[167,91],[192,91],[201,104],[240,102]],163,reds);
 mesa([[0,125],[37,129],[49,120],[71,119],[86,135],[97,138],[106,167],[122,185],[138,170],[157,135],[176,134],[190,113],[216,113],[240,119]],204,[reds[2],reds[3],reds[4],reds[0],reds[1],reds[5]]);
 // serpentine turquoise Colorado River at the bottom of deep ravines
 poly([[111,152],[122,152],[119,165],[129,178],[116,191],[129,201],[153,220],[131,220],[104,202],[102,190],[115,177],[108,165]],tone(0x73988f,0x425568));line(116,155,111,165,tone(0xc9c8a2,0x8b9b9d));
 mesa([[0,151],[27,148],[51,155],[64,172],[72,193],[96,213],[106,220]],220,[reds[0],reds[3],reds[2],reds[5],reds[4]]);
 mesa([[160,220],[178,196],[188,173],[202,154],[224,155],[240,147]],220,[reds[3],reds[4],reds[1],reds[5],reds[2]]);
 for(let i=0;i<80;i++){let x=rand()*240,y=204+rand()*16;if(x<55||x>187)box(x,y,1+rand()*3,1,reds[i%reds.length])}
}
function tablemount(g,e){
 const {tone,box,line,poly,river,rand,shrub,ink,leaf,sage,foam}=A(g,e,42415);
 const mountain=tone(0x819a93,0x54657a),ridge=tone(0x617e77,0x3c536a),rock=tone(0x95aaa1,0x6b7b8d),city=tone(0xc0bfa6,0x67798e),light=tone(0xe5d1a5,0xf0c08a);
 // flat summit, distinctive plateau profile and Lion's Head
 poly([[0,151],[25,121],[38,116],[48,94],[57,83],[66,78],[72,82],[78,96],[87,94],[97,84],[105,70],[112,65],[182,65],[188,70],[204,95],[215,114],[240,145],[240,163],[0,163]],mountain);
 poly([[97,84],[105,70],[112,65],[182,65],[188,70],[185,78],[111,79],[108,95]],rock);
 for(let i=0;i<38;i++){let x=112+i*2,y=80+rand()*7;line(x,y,x-4,y+22+rand()*10,ridge)}
 poly([[0,153],[35,142],[56,117],[78,134],[105,122],[137,136],[165,113],[197,133],[240,144],[240,176],[0,176]],ridge);
 // persistent white cap cloud over summit
 if(e.day>.22){const fog=tone(0xcfd7cd,0x879bae);for(let i=0;i<15;i++){let x=111+i*6,y=63+Math.sin(i/3)*3;box(x,y,7+rand()*4,2+rand()*3,fog)}}
 box(0,161,240,19,city);for(let i=0;i<47;i++){let x=rand()*240,y=156+rand()*18,w=4+rand()*6,h=4+rand()*9;box(x,y-h,w,h,i%3===0?rock:city);if(e.day<.5)box(x+1,y-h+2,1,2,light)}
 river(180);for(let i=0;i<80;i++){let x=rand()*240,y=181+rand()*39;box(x,y,2+rand()*5,1,i%3===0?foam:rock)}
 poly([[0,198],[33,188],[48,194],[56,220],[0,220]],leaf);for(let i=0;i<10;i++)shrub(rand()*32,200+rand()*20,7+rand()*8)
}
function moai(g,e){
 const {tone,box,line,poly,hill,rand,shrub,river,ink,leaf,sage}=A(g,e,42416);
 const rock=tone(0x9a9b8a,0x656a7e),shade=tone(0x777f78,0x4b556a),light=tone(0xbec0aa,0x8e8da0),grass=tone(0x96a36b,0x55645e),brown=tone(0x9b8265,0x716077);
 river(126);poly([[0,142],[43,135],[69,140],[104,133],[139,141],[176,134],[240,143],[240,220],[0,220]],grass);
 poly([[18,156],[226,156],[221,174],[17,174]],shade);box(20,154,205,4,rock);for(let i=0;i<25;i++)box(18+i*8,161,7,1,light);
 // Row of elongated stone moai, different height/face planes, with optional pukao on one.
 function statue(x,y,s,hat,variant){let w=20*s,h=(55+variant)*s;
  poly([[x-w*.47,y],[x-w*.5,y-19*s],[x-w*.32,y-25*s],[x-w*.34,y-h+4*s],[x-w*.16,y-h],[x+w*.25,y-h],[x+w*.4,y-h+7*s],[x+w*.4,y-25*s],[x+w*.48,y-19*s],[x+w*.47,y]],rock);
  poly([[x+w*.06,y-h],[x+w*.25,y-h],[x+w*.4,y-h+7*s],[x+w*.4,y-25*s],[x+w*.47,y],[x+w*.18,y],[x+w*.08,y-19*s]],shade);
  box(x-w*.32,y-h+11*s,w*.61,3*s,shade);box(x-w*.28,y-h+14*s,w*.23,2*s,light);poly([[x-w*.02,y-h+12*s],[x+w*.16,y-h+12*s],[x+w*.22,y-h+26*s],[x-w*.04,y-h+26*s]],light);box(x-w*.18,y-h+29*s,w*.37,2*s,shade);box(x-w*.18,y-h+32*s,w*.24,2*s,light);
  line(x-w*.22,y-15*s,x-w*.12,y-4*s,light);line(x+w*.25,y-16*s,x+w*.12,y-4*s,shade);
  if(hat){box(x-w*.4,y-h-7*s,w*.8,7*s,brown);box(x-w*.32,y-h-9*s,w*.64,2*s,light)}}
 for(let i=0;i<7;i++)statue(35+i*29,157,1+(i%3)*.035,i===3,[1,8,4,12,3,5,0][i]);
 for(let i=0;i<120;i++){let x=rand()*240,y=178+rand()*42;box(x,y,2+rand()*3,1,i%3===0?light:leaf)}
 for(let i=0;i<7;i++){let x=rand()*240,y=199+rand()*21;shrub(x,y,4+rand()*5)}
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{}, {marina,petronas,gyeongbok,watarun,hagia,brandenburg,kinderdijk,neuschwan,montmichel,sagrada,cristo,niagara,louise,grandcanyon,tablemount,moai});
})();
