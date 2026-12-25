/* 16 additional original world pixel paintings, 240 × 220; v2.7.
   Shared atmosphere helpers, architecture drawn from characteristic geometric forms.
   No imported imagery or raster assets. */
(function(){
'use strict';
const A=(g,e,s)=>window.worldArtHelpers(g,e,s);
function arch(a,x,y,w,h,c){
 const {poly}=a,r=w/2;
 poly([[x-r,y+h],[x-r,y+r],[x-r*.84,y+r*.46],[x-r*.48,y+r*.14],[x,y],[x+r*.48,y+r*.14],[x+r*.84,y+r*.46],[x+r,y+r],[x+r,y+h]],c);
}
function texture(a,y,primary,secondary,count=145){
 const {rand,box}=a;for(let i=0;i<count;i++)box(rand()*240,y+rand()*(220-y),1+rand()*4,1,i%3?primary:secondary);
}
function tileRoof(a,x,y,w,h,tile,shade,light){
 const {poly,line}=a;
 poly([[x-w*.61,y],[x-w*.48,y-3],[x-w*.31,y-h*.59],[x-w*.2,y-h],[x+w*.2,y-h],[x+w*.31,y-h*.59],[x+w*.48,y-3],[x+w*.61,y]],tile);
 poly([[x+w*.17,y-h],[x+w*.31,y-h*.59],[x+w*.48,y-3],[x+w*.61,y],[x+w*.25,y]],shade);
 for(let i=-3;i<=3;i++)line(x+i*w*.066,y-h+2,x+i*w*.15,y-1,shade);
 line(x-w*.61,y,x+w*.61,y,light);line(x-w*.2,y-h,x+w*.2,y-h,light);
}
function arc(g,e){
 const a=A(g,e,78593),{tone,box,line,poly,hill,rand,shrub,ink,gold}=a;
 const beige=tone(0xd8c5a2,0x9c9296),stone=tone(0xb5a58e,0x736d7a),shade=tone(0x8f8677,0x4d4c60),rim=tone(0xeee0bd,0xb4a89f),road=tone(0xa6a7a0,0x636978);
 hill(141,5,[tone(0xaebbb2,0x4a6374),tone(0x8ea398,0x40586a)],.7);
 for(let i=0;i<14;i++){let x=i*18,w=15+rand()*4,h=10+rand()*34;box(x,155-h,w,h,tone(0xb7b3a3,0x68747e));box(x,154-h,w,3,shade)}
 for(let x of [11,30,51,185,207,231])shrub(x,170,27+rand()*8);
 box(0,173,240,47,road);poly([[103,173],[137,173],[190,220],[50,220]],beige);
 // The Paris triumphal arch: broad rectangular attic, relief pilasters, a single great vault.
 box(54,74,132,104,beige);box(159,76,27,102,stone);
 box(50,71,140,4,rim);box(48,66,144,5,stone);box(47,61,145,4,rim);
 box(55,58,130,3,beige);box(52,83,136,4,shade);box(51,87,138,3,rim);
 for(let x=59;x<181;x+=9){box(x,65,5,5,beige);box(x+1,66,2,2,shade)}
 arch(a,120,96,51,82,shade);arch(a,120,102,39,76,ink);
 for(let i=0;i<8;i++){let t=Math.PI*i/7,x=120+26*Math.cos(t),y=122-26*Math.sin(t);line(x,y,x+2*Math.cos(t),y-3*Math.sin(t),rim,2)}
 for(let x of [65,154]){box(x,100,21,43,stone);box(x+1,102,19,39,beige);
  // sculpted relief silhouettes: figures, winged forms and folds on the piers.
  for(let j=0;j<3;j++){let xx=x+5+j*5,yy=111+j*5;box(xx,yy-3,3,3,shade);poly([[xx+1,yy],[xx-3,yy+10],[xx+5,yy+11]],stone);line(xx+1,yy+9,xx-1,yy+16,rim)}
  box(x-4,147,29,4,rim);box(x-7,174,35,4,shade)
 }
 box(49,178,142,4,rim);box(44,182,152,3,shade);
 for(let j=0;j<7;j++){let y=185+j*5,w=12+j*2;box(120-w/2,y,w,2,e.day<.5?gold:rim)}
 texture(a,184,stone,road,100)
}
function empire(g,e){
 const a=A(g,e,46891),{tone,box,line,poly,hill,rand,pale,ink,gold}=a;
 const gray=tone(0xa9b6b4,0x6a8193),blue=tone(0x7e9ba5,0x435d78),light=tone(0xd8dfcf,0xb3b9c8),dark=tone(0x657d8b,0x3f4b66);
 hill(141,4,[tone(0x9eb1ad,0x4b5d72),tone(0x8fa5a1,0x405b72)],.8);
 box(0,168,240,52,tone(0xa5a79b,0x596677));
 for(let x=0;x<240;x+=15){let w=12+rand()*8,h=12+rand()*63;box(x,177-h,w,h,dark);box(x+2,177-h,2,h,gray);for(let yy=181-h;yy<172;yy+=6)for(let xx=x+4;xx<x+w-2;xx+=5)if(rand()>.32)box(xx,yy,2,2,e.day<.48?gold:blue)}
 // Art Deco massing: limestone central shaft, progressively reduced setbacks and mast.
 box(78,124,84,64,gray);box(130,124,32,64,blue);box(86,102,68,30,gray);
 box(93,79,54,45,gray);box(99,52,42,64,gray);box(125,52,16,64,blue);
 box(105,42,30,18,light);box(111,34,18,12,gray);box(116,25,8,12,light);line(120,8,120,27,pale,1);box(118,23,4,7,pale);
 for(let y of [52,80,104,125,155])line(99-(y-50)*.2,y,141+(y-50)*.2,y,light,2);
 for(let x=83;x<159;x+=7){let top=x<95?124-(x-79)*2.8:x>145?94+(x-143)*2.5:54;line(x,top,x,181,light);for(let y=top+5;y<181;y+=6)if((x+y)%5!==0)box(x+2,y,2,2,e.day<.5?gold:dark)}
 box(73,185,95,5,light);
 if(e.day<.35){box(118,8,3,3,tone(0xffd4a7,0xff796d));line(110,36,130,36,tone(0xf1a68d,0xf1a68d),2)}
 texture(a,192,blue,gray,100)
}
function osaka(g,e){
 const a=A(g,e,91837),{tone,box,line,poly,hill,river,shrub,pine,rand,ink,gold,pale,stone}=a;
 hill(121,8,[tone(0xa7b8ad,0x4c6573),tone(0x829e87,0x3c5961),tone(0x658b72,0x334e5a)],1);
 river(160);
 const gray=tone(0xb6b7ad,0x717b89),shadow=tone(0x858f86,0x4b596b),white=tone(0xf2e7d3,0xb8b4c0),jade=tone(0x4b877b,0x3b6870),dark=tone(0x3b625a,0x2d4a58);
 poly([[38,176],[72,133],[169,133],[204,176]],gray);poly([[169,133],[204,176],[174,176],[145,133]],shadow);
 for(let y=141;y<176;y+=7){let w=47+(y-133)*.79;line(121-w,y,121+w,y,shadow);for(let x=121-w+6;x<121+w;x+=15)line(x,y-6,x+1,y,shadow)}
 for(let i=0;i<5;i++){let y=132-i*15,w=79-i*11;box(121-w*.5,y-8,w,11,white);box(121+w*.24,y-8,w*.26,12,gray);
  for(let j=-2;j<=2;j++)box(121+j*w*.15-1,y-5,3,5,e.day<.45?gold:ink);
  tileRoof(a,121,y-9,w,9,jade,dark,gold)
 }
 box(119,46,4,5,gold);poly([[107,48],[111,43],[115,49]],gold);poly([[127,49],[132,43],[135,48]],gold);
 for(let x of [9,25,209,230])pine(x,183,22+rand()*14);
 poly([[0,184],[39,184],[62,192],[32,220],[0,220]],tone(0x729276,0x39575c));
 for(let i=0;i<35;i++)shrub(rand()*49,193+rand()*18,5+rand()*8);
}
function kinkaku(g,e){
 const a=A(g,e,31986),{tone,box,line,poly,hill,river,shrub,pine,rand,ink,gold,foam}=a;
 hill(116,6,[tone(0x9bb4a2,0x4b6470),tone(0x648f75,0x365760),tone(0x527657,0x314852)],.95);
 const gilt=tone(0xdbb755,0xc19458),bright=tone(0xf3d179,0xe4b86d),wood=tone(0x97764b,0x6d584e),roof=tone(0x5e6750,0x3f4d58),shadow=tone(0x785d43,0x4d4850);
 for(let x=0;x<240;x+=18)pine(x,139,18+rand()*21);
 river(155);poly([[0,147],[80,145],[118,151],[159,142],[240,145],[240,165],[185,165],[158,159],[82,162],[0,169]],tone(0x698b62,0x405955));
 box(63,143,111,4,shadow);for(let x of [70,93,151,166])box(x,143,3,13,shadow);
 function floor(y,w,h,c){box(119-w/2,y-h,w,h,c);box(119+w*.31,y-h,w*.19,h,wood);for(let j=0;j<7;j++){let x=119-w*.43+j*w*.14;box(x,y-h+2,2,h-3,shadow);box(x+2,y-h+3,Math.max(2,w*.10),h-5,e.day<.45?gold:wood)}box(119-w*.54,y-2,w*1.08,3,bright);tileRoof(a,119,y-h,w,10,roof,shadow,bright)}
 floor(143,97,17,wood);floor(115,74,20,gilt);floor(82,50,16,gilt);line(119,53,119,58,gold);poly([[112,55],[119,49],[121,53],[125,51],[122,57]],bright);
 for(let i=0;i<50;i++){let y=164+rand()*45,x=67+rand()*103;box(x,y,2+rand()*9,1,i%3?bright:foam)}
 for(let i=0;i<10;i++)shrub(10+rand()*35,179+rand()*20,10+rand()*13);
 pine(12,190,50);pine(226,197,45);
}
function borobudur(g,e){
 const a=A(g,e,49867),{tone,box,line,poly,oval,hill,rand,pine,shrub,stone,pale,ink,gold}=a;
 hill(117,15,[tone(0x8ca9a1,0x4f6b7b),tone(0x769787,0x3b5562),tone(0x567d68,0x314f5a)],.4);
 const gray=tone(0x9e9d8d,0x6b707d),shadow=tone(0x72796e,0x4a525f),light=tone(0xc0baa4,0x989a9e);
 box(0,173,240,47,tone(0x849363,0x4b625e));
 for(let j=0;j<5;j++){let y=178-j*12,w=206-j*33;poly([[120-w/2,y],[120-w/2+6,y-10],[120+w/2-6,y-10],[120+w/2,y]],gray);line(120-w/2,y,120+w/2,y,shadow,2);line(120-w/2+6,y-10,120+w/2-6,y-10,light);
  for(let x=120-w/2+12;x<120+w/2-10;x+=12){box(x,y-7,6,5,shadow);box(x+1,y-6,4,3,light)}
 }
 function stupa(x,y,w,h){poly([[x-w*.5,y],[x-w*.45,y-h*.37],[x-w*.3,y-h*.6],[x-w*.14,y-h*.75],[x-2,y-h*.9],[x+2,y-h*.9],[x+w*.14,y-h*.75],[x+w*.3,y-h*.6],[x+w*.45,y-h*.37],[x+w*.5,y]],gray);
  poly([[x,y-h*.9],[x+w*.3,y-h*.6],[x+w*.45,y-h*.37],[x+w*.5,y],[x+w*.2,y]],shadow);
  box(x-1,y-h,2,h*.13,light);box(x-w*.56,y,w*1.12,2,light);for(let j=0;j<3;j++){let yy=y-3-j*h*.15,ww=w*(.75-j*.16);for(let xx=x-ww/2;xx<x+ww/2;xx+=4)box(xx,yy,2,2,ink)}}
 for(let i=0;i<5;i++)stupa(57+i*30,141,23,22);
 for(let i=0;i<4;i++)stupa(73+i*31,126,21,24);
 stupa(121,110,46,46);
 poly([[105,179],[135,179],[158,220],[82,220]],pale);for(let y=182;y<220;y+=5)line(120-(y-164)*.39,y,120+(y-164)*.39,y,shadow)
 for(let x of [8,25,209,231])shrub(x,210,16+rand()*18)
}
function halong(g,e){
 const a=A(g,e,62318),{tone,box,line,poly,river,rand,boat,shrub,leaf,sage,moss,foam,ink,pale}=a;
 function island(x,y,w,h,base,shade){poly([[x-w*.52,y],[x-w*.46,y-h*.38],[x-w*.32,y-h*.75],[x-w*.19,y-h*.93],[x+2,y-h],[x+w*.17,y-h*.87],[x+w*.26,y-h*.63],[x+w*.43,y-h*.27],[x+w*.51,y]],base);
  poly([[x+2,y-h],[x+w*.17,y-h*.87],[x+w*.26,y-h*.63],[x+w*.43,y-h*.27],[x+w*.51,y],[x+w*.22,y]],shade);
  for(let i=0;i<85;i++){let xx=x-w*.4+rand()*w*.8,yy=y-h+rand()*h;if(yy>y-h+Math.abs(xx-x)*h/w)box(xx,yy,1+rand()*2,1,shade)}
 }
 const mist=tone(0x92b8b3,0x425e72),far=tone(0x779e99,0x365667);
 for(let i=0;i<11;i++)island(i*25,137,24+rand()*18,29+rand()*39,mist,far);
 river(144);
 island(14,175,80,103,tone(0x729783,0x395968),tone(0x4d7566,0x2f4756));island(200,168,59,72,sage,leaf);island(233,166,53,97,tone(0x729a80,0x3d5c66),leaf);
 for(let i=0;i<32;i++){let y=180+rand()*37;box(rand()*240,y,3+rand()*7,1,foam)}
 // Traditional sailing junk: two rust-colored battened sails on a dark wooden hull.
 const red=tone(0xa45b46,0xb98263),rust=tone(0x783c3e,0x644756);
 poly([[96,188],[155,188],[144,196],[107,196]],ink);line(96,187,155,187,pale);
 line(112,152,112,189,ink,2);line(136,157,136,189,ink,2);
 poly([[112,153],[126,158],[127,180],[112,185]],red);poly([[136,157],[151,162],[150,181],[136,184]],red);
 for(let y=161;y<183;y+=5){line(112,y,126,y+3,rust);line(136,y+2,151,y+3,rust)}
 boat(70,160,.55)
}
function boudha(g,e){
 const a=A(g,e,12393),{tone,box,line,poly,oval,hill,rand,shrub,pale,ink,gold,stone}=a;
 hill(137,6,[tone(0xaebbb1,0x4e6473),tone(0x829c93,0x42596d)],1.2);
 const white=tone(0xf0e8cf,0xbdb6bc),gray=tone(0xc4c3b5,0x8f93a1),shadow=tone(0x9fa39e,0x696f83),gilt=tone(0xd5b357,0xc29c60),dark=tone(0x68615d,0x494b60);
 box(0,175,240,45,tone(0xc5b8a2,0x6a6e7d));texture(a,180,white,shadow,175);
 box(33,168,174,10,shadow);box(42,157,156,12,white);box(53,147,134,11,gray);
 // Giant white semi-spherical dome with dark base and gilded square harmika.
 for(let y=103;y<=148;y++){let f=(148-y)/45,r=Math.sqrt(Math.max(0,1-f*f))*61;box(120-r,y,2*r+1,1,white);box(120+r*.52,y,r*.48+1,1,gray)}
 box(89,83,62,23,gilt);box(125,83,26,23,shadow);box(86,82,68,4,white);
 for(let x of [102,121,138]){oval(x,92,7,3,white);oval(x,92,3,2,ink);line(x-5,87,x+5,88,ink)}
 line(120,95,116,101,ink,2);line(116,101,121,101,ink,2);
 for(let j=0;j<12;j++){let y=82-j*3,w=53-j*4.18;box(120-w/2,y,w,3,gilt);box(120+w*.23,y,w*.27,3,shadow);line(120-w/2,y,120+w/2,y,white)}
 box(119,43,2,5,gold);oval(120,43,3,2,gold);
 const colors=[tone(0xb85d4c,0xab625e),tone(0x6e9cb0,0x5b84a1),tone(0xdabf60,0xc0a66b),tone(0x79a777,0x577f74),white];
 for(let [xx,yy] of [[8,147],[54,137],[189,137],[235,150]]){line(120,48,xx,yy,dark);for(let i=1;i<13;i++){let t=i/13,x=120+(xx-120)*t,y=48+(yy-48)*t;poly([[x,y],[x-3,y+5],[x+3,y+4]],colors[i%5])}}
 for(let x of [8,226])shrub(x,193,22)
}
function tigersnest(g,e){
 const a=A(g,e,66732),{tone,box,line,poly,hill,rand,pine,shrub,leaf,sage,ink,pale,gold}=a;
 const rock=tone(0x8d9283,0x535e70),shade=tone(0x68776c,0x3d4b5d),light=tone(0xb1b2a1,0x7c8591),mist=tone(0xa8beb8,0x697c90);
 poly([[0,135],[23,91],[43,119],[64,67],[100,109],[134,83],[172,121],[207,66],[240,107],[240,220],[0,220]],mist);
 hill(148,12,[tone(0x789485,0x4a6270),tone(0x5b8272,0x365462)],1.4);
 poly([[0,63],[27,47],[61,58],[84,75],[115,64],[151,91],[170,138],[168,168],[145,202],[165,220],[0,220]],rock);
 poly([[0,83],[35,73],[49,118],[88,136],[96,170],[83,220],[0,220]],shade);
 for(let i=0;i<120;i++){let x=rand()*145,y=70+rand()*148;if(x<145-(Math.max(0,y-155))*.55)line(x,y,x+3+rand()*9,y-6-rand()*11,i%3?light:shade,1)}
 // Taktsang white monastery tucked into a cliff, tiered red-and-gold cornices.
 const white=tone(0xe1d9bd,0xa4a4ae),wall=tone(0xb59376,0x776979),wood=tone(0x9a543f,0x8b524b),roof=tone(0x615841,0x424854);
 function building(x,y,w,h){box(x-w/2,y-h,w,h,white);box(x+w*.29,y-h,w*.21,h,wall);box(x-w*.51,y-h,w*1.02,4,wood);
  for(let j=0;j<4;j++){let xx=x-w*.4+j*w*.24;box(xx,y-h+7,4,6,ink);if(e.day<.42)box(xx+1,y-h+9,2,3,gold)}
  box(x-w/2,y-2,w,3,wood);tileRoof(a,x,y-h,w,7,roof,wood,gold);
 }
 poly([[79,157],[101,151],[146,159],[152,164],[92,172]],shade);
 building(95,156,38,28);building(131,161,43,34);building(119,132,34,23);building(77,132,27,19);
 box(74,151,10,4,wood);box(143,160,7,4,white);
 for(let i=0;i<30;i++){let x=rand()*240,y=178+rand()*42;if(x<65||x>164)pine(x,y,10+rand()*31)}
}
function sigiriya(g,e){
 const a=A(g,e,77813),{tone,box,line,poly,hill,rand,pine,shrub,leaf,sage,moss,stone,pale,ink}=a;
 hill(132,12,[tone(0x91b3a0,0x526c79),tone(0x719780,0x3e615f),tone(0x557f61,0x39585b)],1.2);
 const rock=tone(0xb58f72,0x776575),shadow=tone(0x886956,0x51495b),light=tone(0xd1ae8c,0x99838b),terrace=tone(0xb47e59,0x775863);
 // Distinct flat-topped isolated gneiss monolith, summit ruins and water gardens.
 poly([[60,166],[70,143],[75,117],[81,76],[91,62],[146,59],[160,69],[165,99],[175,143],[183,166]],rock);
 poly([[146,59],[160,69],[165,99],[175,143],[183,166],[146,166],[139,125]],shadow);
 for(let i=0;i<75;i++){let x=78+rand()*91,y=73+rand()*91;if(y>75+Math.abs(x-122)*.35)line(x,y,x-1+rand()*3,y+4+rand()*12,i%3?shadow:light)}
 box(90,59,55,5,terrace);box(105,54,30,6,light);box(114,50,11,5,terrace);for(let i=0;i<8;i++)box(93+i*6,57,3,3,shadow);
 // Snaking stairway at the Lion Gate.
 line(161,103,146,119,light,2);line(146,119,162,126,light,2);line(162,126,144,146,light,2);line(144,146,158,153,light,3);
 poly([[99,170],[142,170],[172,220],[68,220]],stone);for(let y=176;y<220;y+=6)line(121-(y-144)*.63,y,121+(y-144)*.63,y,pale)
 for(let i=0;i<25;i++){let x=i%2?rand()*70:170+rand()*70,y=168+rand()*38;shrub(x,y,8+rand()*18)}
}
function alula(g,e){
 const a=A(g,e,567829),{tone,box,line,poly,hill,rand,stone,pale,ink}=a;
 const sand=tone(0xd8ad7d,0x88747b),light=tone(0xeacaa0,0xa78d8f),rock=tone(0xb98066,0x7b5e70),shadow=tone(0x925f53,0x62475b),cream=tone(0xe4b28d,0xa4878c);
 hill(137,9,[tone(0xdebc92,0x967b84),sand,light],1);
 for(let i=0;i<4;i++){let x=i*63+5,h=20+rand()*25;poly([[x-23,155],[x-13,155-h*.7],[x,155-h],[x+14,155-h*.6],[x+20,155]],rock)}
 // Hegra's isolated monumental Qasr al-Farid: a rectilinear tomb façade
 // cut into a towering freestanding sandstone boulder, open desert, stepped crown.
 poly([[51,177],[46,146],[53,95],[69,68],[85,63],[124,60],[151,68],[176,91],[185,128],[185,176]],rock);
 poly([[135,65],[151,68],[176,91],[185,128],[185,176],[159,174],[153,118]],shadow);
 for(let i=0;i<75;i++){let x=55+rand()*123,y=79+rand()*91;if(x<75||x>161)line(x,y,x+2+rand()*5,y+7,cream,1)}
 box(75,111,86,62,cream);box(72,107,92,5,light);box(70,100,96,6,shadow);
 poly([[72,100],[72,95],[88,95],[88,89],[98,89],[98,83],[110,83],[110,77],[126,77],[126,83],[138,83],[138,89],[150,89],[150,95],[166,95],[166,100]],light);
 for(let x of [81,99,130,148]){box(x,114,7,55,light);box(x+5,114,2,55,shadow);box(x-2,112,11,3,cream);box(x-2,169,11,3,shadow)}
 poly([[105,172],[105,134],[117,122],[132,134],[132,172]],shadow);box(112,137,13,35,ink);
 poly([[96,133],[118,118],[141,133]],light);poly([[102,132],[118,122],[135,132]],shadow);box(69,174,101,4,shadow);
 texture(a,183,shadow,light,190)
}
function charles(g,e){
 const a=A(g,e,37510),{tone,box,line,poly,hill,river,boat,rand,ink,gold,stone,pale,rock}=a;
 hill(117,9,[tone(0xa3b3ac,0x4e6576),tone(0x839b83,0x405968)],.8);
 const gray=tone(0x9e998c,0x68717d),shadow=tone(0x727471,0x4b5366),rim=tone(0xd2c4a7,0x9b9da2),red=tone(0xa15d4f,0x8b5b61),roof=tone(0x537073,0x43566b);
 for(let i=0;i<11;i++){let x=i*23+4,h=12+rand()*24;box(x,141-h,17,h,rim);poly([[x-3,141-h],[x+8,130-h],[x+20,141-h]],red);for(let j=0;j<3;j++)box(x+3+j*5,145-h,2,7,e.day<.5?gold:shadow)}
 river(157);box(0,143,240,34,gray);
 for(let i=0;i<5;i++){let x=23+i*48;arch(a,x,152,39,26,shadow);arch(a,x,155,30,23,tone(0x69a3a3,0x263e59));for(let j=0;j<7;j++){let t=Math.PI*j/6,xx=x+20*Math.cos(t),yy=171-20*Math.sin(t);line(xx,yy,xx+3*Math.cos(t),yy-2*Math.sin(t),rim,1)}}
 box(0,140,240,5,rim);box(0,137,240,3,gray);
 // Prague Old Town Bridge Tower with steep Gothic roof, buttresses and pinnacles.
 box(38,83,35,58,gray);box(64,83,11,58,shadow);arch(a,55,113,17,28,shadow);
 box(36,82,40,4,rim);poly([[33,82],[45,48],[66,48],[79,82]],roof);box(43,48,3,34,shadow);box(65,47,3,34,shadow);
 for(let x of [36,75]){poly([[x-4,81],[x,61],[x+4,81]],roof);box(x,58,1,4,gold)}
 box(49,92,11,10,rim);for(let x of [51,55,59])box(x,94,2,7,ink);
 // Baroque statues stationed along the stone parapet.
 for(let x of [12,88,109,139,165,191,220]){box(x-3,134,6,4,shadow);box(x-1,126,3,2,rim);poly([[x,128],[x-3,134],[x+3,134]],shadow)}
 boat(188,197,1);boat(90,190,.7)
}
function rialto(g,e){
 const a=A(g,e,60389),{tone,box,line,poly,river,rand,boat,pale,ink,gold,foam,stone}=a;
 const white=tone(0xe5d9bf,0xa8a7b3),shade=tone(0xb6ae9e,0x747b8c),brick=tone(0xc58a70,0x8a6170),roof=tone(0x9d6154,0x6d505f);
 function palazzo(x,y,w,h,c){box(x,y-h,w,h,c);box(x-2,y-h,w+4,3,roof);for(let yy=y-h+10;yy<y-8;yy+=13){for(let xx=x+5;xx<x+w-3;xx+=10)arch(a,xx,yy,5,8,e.day<.45?gold:ink);line(x,yy+10,x+w,yy+10,shade)}}
 for(let i=0;i<4;i++){palazzo(i*23-5,152,22,65+rand()*20,i%2?brick:white);palazzo(154+i*23,151,25,54+rand()*36,i%2?white:brick)}
 river(154);
 // Venice's Rialto: one broad stone arch, triangular sloping roof of the bridge shops.
 poly([[13,164],[13,148],[48,126],[93,104],[147,104],[193,126],[227,148],[227,164]],white);
 arch(a,120,128,122,36,shade);arch(a,120,132,108,32,tone(0x69a3a3,0x263e59));
 for(let j=0;j<20;j++){let t=Math.PI*j/19,x=120+61*Math.cos(t),y=164-36*Math.sin(t);line(x,y,x+3*Math.cos(t),y-2*Math.sin(t),shade)}
 poly([[44,128],[96,92],[144,92],[196,128],[182,128],[143,106],[96,106],[59,128]],shade);
 box(93,99,54,22,white);for(let x of [100,114,128,142])arch(a,x,104,7,16,e.day<.45?gold:ink);
 for(let j=0;j<6;j++){let x=60+j*6,y=123-j*3;box(x,y,5,10,white);box(180-(x-60),y,5,10,white)}
 line(15,147,96,102,stone);line(145,102,226,147,stone);
 // Venetian gondola with upturned ends.
 poly([[131,194],[160,196],[188,191],[182,199],[146,201]],ink);line(130,194,127,187,ink,2);line(187,192,191,186,ink,2);box(167,186,3,10,ink);line(168,191,179,182,pale);
 for(let i=0;i<34;i++)box(rand()*240,174+rand()*43,2+rand()*6,1,foam)
}
function nyhavn(g,e){
 const a=A(g,e,86301),{tone,box,line,poly,river,rand,boat,ink,gold,foam,pale}=a;
 const colors=[tone(0xb96754,0x86565f),tone(0xddb773,0xad8966),tone(0x718c91,0x536f85),tone(0xc78b79,0x896477),tone(0xe3d7b2,0xaca398),tone(0x7f9b80,0x526c70)];
 const trim=tone(0xe7e1cb,0x9f9daa),dark=tone(0x625b5d,0x41485c),brick=tone(0x9b6655,0x775768);
 // Copenhagen's Nyhavn: continuous narrow, assorted brightly painted gabled townhouses.
 for(let i=0;i<11;i++){let x=4+i*22,w=20,h=48+rand()*33,y=153,top=y-h,c=colors[i%6];box(x,top,w,h,c);box(x+w*.8,top,w*.2,h,dark);
  if(i%3===0)poly([[x-2,top],[x+w*.5,top-14],[x+w+2,top]],brick);
  else if(i%3===1)poly([[x,top],[x,top-4],[x+4,top-4],[x+4,top-8],[x+8,top-8],[x+8,top-13],[x+12,top-13],[x+12,top-8],[x+16,top-8],[x+16,top-4],[x+w,top-4],[x+w,top]],c);
  else {box(x-1,top-3,w+2,4,brick);box(x+9,top-13,4,10,brick)}
  for(let y2=top+9;y2<145;y2+=12){for(let xx=x+4;xx<x+w-2;xx+=8){box(xx-1,y2-1,5,7,trim);box(xx,y2,3,5,e.day<.45?gold:dark)}}
  box(x+7,141,6,12,dark);box(x-1,top+3,w+2,2,trim);box(x,153,w,2,trim)
 }
 box(0,153,240,9,tone(0xc3ba9e,0x777985));
 river(163);for(let x=14;x<240;x+=24){box(x,158,2,7,dark);box(x-2,157,5,2,trim)}
 for(let i=0;i<4;i++){let x=31+i*52,y=185+(i%2)*12;poly([[x-16,y],[x+16,y],[x+11,y+6],[x-10,y+6]],i%2?brick:dark);
  line(x,y-30,x,y,trim,1);line(x,y-25,x+11,y,trim,1);box(x-7,y-4,14,4,colors[i%6]);line(x-15,y,x+15,y,trim)}
 for(let i=0;i<42;i++){let y=177+rand()*42,x=rand()*240;box(x,y,3+rand()*5,1,colors[(x/23|0)%6])}
}
function kilimanjaro(g,e){
 const a=A(g,e,35964),{tone,box,line,poly,hill,rand,shrub,leaf,sage,moss,ink,pale}=a;
 const rock=tone(0x91a99f,0x4f657c),shade=tone(0x6c8693,0x394f68),snow=tone(0xecebe0,0xb7c3d0),ice=tone(0xb9cbd0,0x849bb0),grass=tone(0xb3a572,0x697064);
 // Broad flat summit and snow-capped shoulders of Africa's highest massif.
 poly([[0,137],[40,126],[70,102],[93,70],[113,57],[144,58],[165,66],[188,95],[240,134]],rock);
 poly([[144,58],[165,66],[188,95],[240,134],[178,132],[159,103]],shade);
 poly([[88,79],[113,57],[144,58],[165,66],[178,83],[159,76],[150,85],[141,74],[126,81],[115,74],[104,83]],snow);
 poly([[144,58],[165,66],[178,83],[160,76],[151,85],[143,74]],ice);
 hill(139,6,[tone(0x8d9d79,0x4d6265),grass],.8);
 box(0,158,240,62,grass);
 for(let i=0;i<250;i++){let x=rand()*240,y=158+rand()*62;box(x,y,1+rand()*4,1,i%3?moss:sage)}
 // Umbrella thorn acacia, the characteristic savannah silhouette.
 const bark=tone(0x736354,0x463f50);
 function acacia(x,y,h){line(x,y,x+3,y-h,bark,3);line(x+2,y-h*.65,x-13,y-h*.9,bark,2);line(x+2,y-h*.65,x+20,y-h*.92,bark,2);
  poly([[x-29,y-h],[x-16,y-h-9],[x+4,y-h-12],[x+26,y-h-7],[x+34,y-h],[x+20,y-h+4],[x-18,y-h+4]],leaf);for(let i=0;i<14;i++)box(x-22+rand()*49,y-h-8+rand()*8,3+rand()*4,2,sage)}
 acacia(37,204,56);acacia(205,180,28);
 // Tiny distant giraffe pair, not used as generic landmark motif.
 for(let [x,y,s] of [[147,180,1],[162,184,.7]]){box(x,y-9*s,10*s,5*s,bark);line(x+3*s,y-4*s,x+3*s,y+2*s,bark,1);line(x+8*s,y-5*s,x+8*s,y+2*s,bark,1);line(x+9*s,y-9*s,x+12*s,y-20*s,bark,2);box(x+11*s,y-21*s,4*s,2*s,bark)}
}
function victoria(g,e){
 const a=A(g,e,71981),{tone,box,line,poly,oval,hill,river,rand,shrub,pine,leaf,sage,foam,water,deepWater}=a;
 hill(118,6,[tone(0xa2b8aa,0x516e7e),tone(0x7d9d85,0x3f615f),tone(0x527b68,0x34585e)],1);
 const rock=tone(0x746c64,0x465064),shadow=tone(0x4e594e,0x2f414e),white=tone(0xdde9d9,0xadc6d2),mist=tone(0xb8d3ce,0x789aae);
 river(132);poly([[0,151],[62,143],[119,145],[188,142],[240,147],[240,220],[0,220]],rock);
 poly([[7,153],[51,148],[86,153],[113,147],[149,150],[190,145],[235,147],[228,201],[180,208],[132,204],[84,211],[38,207],[3,201]],shadow);
 // Long continuous falling curtain across the cliff, separated by rock outcrops.
 for(let i=0;i<11;i++){let x=9+i*21,w=14+rand()*8,h=31+rand()*15;
  poly([[x,145],[x+w,144],[x+w-2,145+h],[x-4,148+h]],white);
  for(let j=0;j<7;j++){let xx=x+j*w/8;line(xx,147,xx-2,146+h,mist,1)}
  if(i%3===1)box(x+w-1,148,2,h-5,water)
 }
 for(let i=0;i<36;i++){let x=rand()*240,y=182+rand()*18,w=5+rand()*14;oval(x,y,w,2+rand()*4,mist)}
 if(e.day>.48){const colors=[tone(0xe3a498,0x9c8299),tone(0xe6c99d,0x9b8c98),tone(0xbcc99e,0x829ca3),tone(0x91c2b9,0x789cac)];for(let k=0;k<4;k++)for(let x=28;x<212;x++){let v=(x-120)/91;if(Math.abs(v)<1){let y=198-37*Math.sqrt(1-v*v)+k*2;box(x,y,1,1,colors[k])}}}
 poly([[0,180],[46,174],[67,194],[89,220],[0,220]],sage);poly([[240,174],[203,169],[184,193],[167,220],[240,220]],leaf);
 for(let i=0;i<25;i++){let x=i%2?rand()*54:184+rand()*56;shrub(x,203+rand()*16,10+rand()*19)}
}
function iceland(g,e){
 const a=A(g,e,99513),{tone,box,line,poly,oval,river,rand,pale,foam,ink}=a;
 const ridge=tone(0x7d94a2,0x3b5069),shade=tone(0x526d84,0x26394f),snow=tone(0xdeebdf,0xa3b8cf),ice=tone(0xa8c7c8,0x7297b5),black=tone(0x647673,0x2f4556);
 if(e.day<.4){
  // Pixel aurora curtains, layered color and softened vertical rays (night only).
  const aur=[tone(0xa5d4b7,0x275b65),tone(0x9de3ac,0x367e75),tone(0xb6ecc0,0x58ac8a),tone(0xcce6c8,0x8fd5a2)];
  g.save();for(let x=0;x<240;x++){let y=50+Math.sin(x/33)*15+Math.sin(x/13)*5,hh=14+Math.sin(x/15)*7+Math.cos(x/8)*5;g.globalAlpha=.6;box(x,y,1,hh+17,aur[0]);g.globalAlpha=.68;box(x,y+1,1,hh+5,aur[1]);g.globalAlpha=.85;box(x,y+hh*.36,1,hh*.42,aur[2]);box(x,y+hh*.8,1,2,aur[3]);if(x%5===0){g.globalAlpha=.32;box(x,y-16,1,22,aur[1])}}g.restore();
 } else {for(let i=0;i<18;i++){let x=i*19, yy=62+Math.sin(x/36)*8;box(x,yy,12+rand()*9,1+rand()*2,tone(0xd0ded7,0x8296aa))}}
 // Icelandic glacial valley: broken snow ridges and blue glacial ice leading to lagoon.
 poly([[0,122],[25,78],[44,100],[70,60],[81,65],[110,113],[143,81],[168,57],[197,86],[219,72],[240,103],[240,162],[0,162]],ridge);
 poly([[25,78],[44,100],[70,60],[81,65],[95,90],[81,82],[74,102],[66,84],[54,106],[44,99]],snow);
 poly([[143,81],[168,57],[197,86],[219,72],[240,103],[219,94],[213,87],[197,103],[184,83],[170,73],[160,92]],snow);
 poly([[0,147],[36,133],[69,139],[106,121],[130,123],[163,144],[202,125],[240,136],[240,164],[0,166]],shade);
 poly([[85,147],[104,120],[116,119],[128,123],[154,147],[168,163],[66,163]],ice);
 for(let i=0;i<60;i++){let x=75+rand()*85,y=137+rand()*25;if(y>125+Math.abs(x-119)*.37)line(x,y,x+3,y+3,snow)}
 river(167);
 poly([[0,158],[37,152],[57,168],[83,187],[46,220],[0,220]],black);poly([[240,155],[208,151],[184,169],[165,193],[184,220],[240,220]],black);
 for(let i=0;i<24;i++){let x=80+rand()*83,y=171+rand()*47,w=4+rand()*9;poly([[x-w/2,y],[x-2,y-4],[x+3,y-3],[x+w/2,y],[x+2,y+2]],ice);line(x-w/2,y,x+w/2,y,foam)}
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{},
{arc,empire,osaka,kinkaku,borobudur,halong,boudha,tigersnest,sigiriya,alula,charles,rialto,nyhavn,kilimanjaro,victoria,iceland});
})();
