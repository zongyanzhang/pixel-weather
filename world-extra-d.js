/* Sixteen small, hand-composed postcards. Only raw pixel primitives, no raster or photo layers.
   The shared painter caches the terrain. Water, mist and lanterns are a separate live pass. */
(function(){
'use strict';
const {sin,cos,PI,sqrt,round:R}=Math;
function studio(g,e,seed){
 const a=worldArtHelpers(g,e,seed);
 const {rand,tone,box,line,poly,oval,leaf,sage,ink,moss,pale,stone,rock,gold,water,foam,deepWater}=a;
 const ivory=tone(0xffefd2,0x9cacbd,0xffdab0),chalk=tone(0xf7f2dc,0xabbed0,0xffecce),
  wood=tone(0x754732,0x482e3b,0x803d32),cedar=tone(0xb37345,0x835042,0xb46232),
  red=tone(0xb44c33,0x813539,0xcf4631),rust=tone(0xc5673b,0x844046,0xe07838),
  slate=tone(0x384d50,0x152039,0x46414c),tile=tone(0x5d7371,0x2d4057,0x706470),
  blue=tone(0x88afad,0x40567a,0xbb8592),sky=tone(0xb7c9bd,0x576b87,0xe3ae8d),
  teal=tone(0x2a6659,0x163d49,0x405048),fir=tone(0x184941,0x102c3b,0x342e3c),
  lime=tone(0xacc163,0x4a6f66,0xc98440),sun=tone(0xf5c463,0xffb449,0xffac48),
  glow=e.day<.56?'#ffe18a':tone(0x8eaea3,0xffc768),light=e.day<.56?'#ffba55':ivory;
 function dots(x,y,w,h,n,colors,span=3){
  for(let i=0;i<n;i++)box(x+rand()*w,y+rand()*h,1+rand()*span,1,colors[i%colors.length])
 }
 function foliage(x,y,r,colors=[fir,teal,leaf,sage,lime]){
  oval(x,y,r,r*.63,colors[0]);
  for(let i=0;i<r*r*.46;i++){
   let dx=(rand()*2-1)*r,dy=(rand()*2-1)*r*.75;
   if(dx*dx+dy*dy*1.35>r*r)continue;
   let n=R((.46-dy/(r*1.7)+(rand()-.5)*.62)*(colors.length-1));
   box(x+dx,y+dy,1+rand()*r*.28,1+rand()*1.6,colors[Math.max(0,Math.min(colors.length-1,n))])
  }
 }
 function mountains(y,amplitude,offset=0){
  for(let i=0;i<3;i++){
   let path=[[0,220]],c=[sky,blue,tile][i];
   for(let x=0;x<=242;x+=2){
    const h=y+12*i+amplitude*(sin(x/29+offset+i*.9)+.36*sin(x/12+offset+i))+(rand()-.5)*3;
    path.push([x,h])
   }
   path.push([240,220]);poly(path,c)
  }
 }
 function lake(y,colors=[water,deepWater,foam]){
  box(0,y,240,220-y,colors[0]);
  for(let n=0;n<440;n++){
   const z=y+rand()*(220-y),x=rand()*240;
   box(x,z,1+rand()*(3+(z-y)*.14),1,colors[n%5===0?2:n%3===0?1:0])
  }
 }
 function reflect(y,height,spread=2){
  g.save();g.globalAlpha=.49;
  for(let j=1;j<height;j++){
   const dx=R((rand()-.5)*spread*(1+j/10)),src=y-R(j*.85);
   g.drawImage(g.canvas,0,src,240,1,dx,y+j,240,1)
  }g.restore()
 }
 function pane(x,y,w,h,frame=wood,c=glow){
  box(x-1,y-1,w+2,h+2,frame);box(x,y,w,h,c);
  if(w>=5)box(x+Math.floor(w/2),y,1,h,frame);
  if(h>=6)box(x,y+2,w,1,frame);
  box(x-1,y+h+1,w+2,1,stone)
 }
 function roof(x,y,w,h,c=tile,b=slate){
  const r=w/2;
  poly([[x-r,y-3],[x-r*.82,y-2],[x-r*.45,y-h*.71],[x-r*.26,y-h],[x+r*.32,y-h],[x+r*.52,y-h*.61],[x+r*.8,y-2],[x+r,y-3],[x+r-4,y+1],[x-r+4,y+1]],c);
  for(let k=-3;k<=3;k++)line(x+k*r*.093,y-h+1,x+k*r*.245,y-1,b);
  line(x-r+3,y,x+r-3,y,b,2);box(x-r*.33,y-h-1,r*.72,1,pale);
  for(const side of [-1,1]){line(x+side*(r-6),y,x+side*r,y-4,c);box(x+side*r,y-5,1,2,b)}
 }
 function lodge(x,y,w,h,wall=cedar,roofColor=tile){
  box(x-w/2,y-h,w,h,wall);box(x+w*.24,y-h,w*.26,h,wood);
  for(let u=x-w/2+3;u<x+w*.28;u+=6){box(u-2,y-h,1,h,wood);pane(u,y-h+3,3,Math.min(6,h-5),wood,e.day<.5&&rand()>.35?gold:slate)}
  box(x-w/2-1,y-2,w+2,2,wood);roof(x,y-h,w+9,Math.max(4,w*.24),roofColor)
 }
 function cascade(x,y,w,h){
  const mist=tone(0xf1f6de,0xacc5d0,0xffebd0),fall=tone(0xb5ded1,0x729cba,0xdbc8b5);
  poly([[x,y],[x+w,y],[x+w+4,y+h],[x-5,y+h]],fall);
  for(let i=0;i<w*2;i++){
   let dx=rand()*w,s=rand()*h*.5;
   line(x+dx,y+s,x+dx+(dx/w-.5)*5,y+h*(.65+rand()*.35),[foam,ivory,fall,mist][i%4])
  }
  for(let i=0;i<w*2;i++)oval(x-4+rand()*(w+8),y+h-1-rand()*3,rand()*3+1,1+rand()*2,i%2?mist:fall)
 }
 return {...a,ivory,chalk,wood,cedar,red,rust,slate,tile,blue,sky,teal,fir,lime,sun,glow,light,dots,foliage,mountains,lake,reflect,pane,roof,lodge,cascade}
}
// Water winds between the raised timber houses, then tumbles over two ledges.
function furong(g,e){
 const a=studio(g,e,23019),{box,line,poly,rand,mountains,lake,reflect,cascade,lodge,foliage,rock,ink,teal,leaf,slate,wood,cedar,stone,pale,red,sun}=a;
 mountains(86,10,1.8);
 for(let i=0;i<56;i++)foliage(rand()*240,119+rand()*29,5+rand()*10);
 poly([[0,130],[55,116],[89,129],[123,122],[167,112],[240,128],[240,194],[0,194]],ink);
 for(let i=0;i<110;i++){let x=rand()*240,y=128+rand()*51;box(x,y,rand()*9+1,rand()*6+2,[rock,slate,teal,stone][i%4])}
 lake(178);reflect(178,35,3);
 cascade(92,126,44,22);box(79,148,77,6,rock);cascade(80,151,62,29);cascade(146,146,10,31);
 for(const [x,y,w,h] of [[28,113,33,14],[64,123,29,13],[158,116,26,17],[193,109,32,16],[223,119,26,16],[40,141,42,21],[69,143,24,15],[183,139,39,19],[222,148,34,23]]){
  for(let u=x-w/2+2;u<x+w/2;u+=7){box(u,y,2,15,wood);line(u,y+1,u+5,y+11,cedar)}
  lodge(x,y,w,h,cedar);box(x-w/2-2,y,w+4,1,pale);
  for(let j=-1;j<2;j+=2){box(x+j*w*.42,y-h+2,3,5,red);box(x+j*w*.42+1,y-h+4,1,3,sun)}
 }
 for(const [x,y,r] of [[12,153,21],[40,167,15],[59,172,9],[198,169,15],[232,169,22],[175,157,8],[4,199,20],[225,208,21]])foliage(x,y,r);
 a.boat(159,198,1.25);line(40,130,93,121,wood);for(let x=42;x<93;x+=6)box(x,130-(x-40)*.17,2,3,sun)
}
function xuankong(g,e){
 const a=studio(g,e,89094),{box,line,poly,rand,mountains,foliage,lodge,tone,stone,wood,slate,rock,pale,red,cedar,ink}=a;
 mountains(114,17,.7);
 const ochre=tone(0xbe936a,0x775568),face=tone(0xe2b37c,0x966e73),shade=tone(0x895f50,0x4d3a50);
 poly([[0,35],[52,47],[64,56],[97,61],[107,73],[146,79],[150,95],[171,107],[165,145],[179,176],[165,220],[0,220]],ochre);
 for(let x=-4;x<163;x+=3+rand()*7){
  const y=39+x*.36+rand()*7,w=4+rand()*13;
  poly([[x,y],[x+w,y+2],[x+w-4,y+42],[x+w+6,y+68],[x+w-4,209],[x-3,210],[x+4,y+68],[x-3,y+40]],[face,ochre,shade,stone][Math.floor(rand()*4)])
 }
 for(let i=0;i<210;i++){let x=rand()*160,y=54+x*.34+rand()*134;box(x,y,1+rand()*12,1,i%3?shade:face)}
 poly([[0,194],[28,183],[48,191],[102,190],[163,164],[192,176],[240,167],[240,220],[0,220]],rock);
 for(let i=0;i<36;i++)foliage(rand()*240,181+rand()*35,6+rand()*11);
 for(const [x,y,w,h] of [[50,131,35,15],[89,137,34,14],[137,123,34,14],[53,112,33,12],[132,104,28,12],[135,91,20,8]]){
  for(let u=x-w/2+2;u<x+w/2;u+=8){box(u,y,2,Math.max(0,169-y+rand()*9),wood);line(u,y,u-5,y+15,slate)}
  lodge(x,y,w,h,pale,slate);box(x-w/2,y-3,w,2,red);box(x-w/2-2,y,w+4,2,wood)
 }
 for(const [x,y,u,v] of [[6,161,38,132],[64,130,76,137],[101,137,124,122],[151,122,164,133]]){
  line(x,y,u,v,wood,2);line(x,y-5,u,v-5,red);
  for(let j=x;j<u;j+=4)box(j,y-4+(v-y)*(j-x)/(u-x),1,5,cedar)
 }
 for(let i=0;i<12;i++)foliage(rand()*60,193+rand()*32,12+rand()*11)
}
function fanjing(g,e){
 const a=studio(g,e,7332),{box,line,poly,rand,mountains,foliage,lodge,tone,leaf,lime,moss,teal,rock,stone,sky,ink,slate,pale}=a;
 mountains(125,21,.4);
 const wall=tone(0x76847a,0x384a62),edge=tone(0xb6ac8a,0x73809a);
 for(const [x,y,r] of [[107,86,20],[145,79,17]]){
  poly([[x-r-13,192],[x-r,141],[x-r+3,y+14],[x-r+9,y],[x+r-4,y+1],[x+r,y+18],[x+r-4,132],[x+r+6,183]],wall);
  for(let k=0;k<24;k++){let dx=x-r+4+rand()*(r*2-7),top=y+6+rand()*23;
   line(dx,top,dx+(rand()-.5)*14,164+rand()*10,[rock,edge,ink,teal][k%4],1+rand()*3)}
  for(let i=0;i<37;i++){let yy=y+rand()*78,xx=x-r+rand()*r*2;box(xx,yy,1+rand()*7,1,i%3?slate:stone)}
  for(let i=0;i<9;i++)foliage(x-r+rand()*r*2,y+5+rand()*6,4+rand()*4);
  lodge(x,y+5,19,9,pale,slate)
 }
 line(119,94,136,87,stone,3);line(119,92,136,85,pale);for(let i=0;i<6;i++)box(120+i*3,89-i*1.2,1,4,pale);
 for(let j=0;j<6;j++)for(let i=0;i<24;i++)foliage(31+rand()*179,158+j*10+rand()*12,9+rand()*13);
 for(let k=0;k<69;k++){let y=116+k*1.54,x=104+sin(k/8)*9-(k>35?(k-35)*1.53:0);box(x,y,5+k*.08,1,k%3?edge:pale);box(x-1,y,1,2,ink)}
 for(let n=0;n<90;n++){const x=rand()*240,y=140+rand()*39;if(x>68&&x<189)continue;g.globalAlpha=.56;a.oval(x,y,5+rand()*17,2+rand()*3,sky)}g.globalAlpha=1
}
function danxia(g,e){
 const {rand,tone,box,line,poly,mountains,slate,stone,wood,pale,red,ink}=studio(g,e,1756);
 mountains(85,9,2);
 const band=[[0xbb5039,0x793f51],[0xd4773f,0x8a4f5d],[0xefaf66,0x98786d],[0xe9c487,0x958889],[0x8e8d73,0x505f71],[0xe1965e,0x8a5d6a],[0xb85c47,0x66384a],[0x97463f,0x4b3147],[0xe58a50,0x90555e]].map(p=>tone(...p));
 for(let k=0;k<5;k++){
  for(let x=0;x<240;x++){
   let ridge=94+k*22+(k%2?1:-1)*sin(x/38+k*2)*(15+k*3)+6*sin(x/15+k*3.2)+sin(x/5.1)*1.5;
   let y=ridge;
   for(let j=0;j<12;j++){
    let h=(1.5+3.2*(1+sin(j*5.2+x/34+k))*.5)*(.85+k*.15);
    box(x,y,1,h+1,band[(j+k*4)%9]);y+=h;
    if(rand()<.13)box(x,y,1,1,band[(j+2+k)%9])
   }
   if(y<220)box(x,y,1,221-y,band[(k*4+2)%9]);
   if(sin(x*.18+k)+sin(x*.11+2*k)>.57){g.globalAlpha=.12+rand()*.13;box(x,ridge,1,220-ridge,slate);g.globalAlpha=1}
  }
 }
 for(let n=0;n<130;n++)box(rand()*240,191+rand()*30,1+rand()*2,1,n%2?stone:red);
 for(let i=0;i<3;i++){const path=[[-4,204],[52,193],[78,198],[119,184]];const [x,y]=path[i],[u,v]=path[i+1];line(x,y,u,v,wood,3);line(x,y,u,v,pale);line(x,y-5,u,v-5,ink);
  for(let j=x;j<u;j+=8)box(j,y-5+(v-y)*(j-x)/(u-x),1,8,wood)}
 box(111,177,2,5,red);box(111,175,2,2,slate)
}


function huangguoshu(g,e){
 const a=studio(g,e,2901),{box,line,poly,oval,rand,mountains,lake,foliage,cascade,tone,teal,leaf,sage,rock,slate,ink,wood,stone,foam}=a;
 mountains(97,12,2.4);
 for(let i=0;i<78;i++)foliage(rand()*240,106+rand()*25,5+rand()*12);
 poly([[0,103],[39,111],[75,116],[148,113],[202,106],[240,113],[240,191],[0,190]],slate);
 for(let n=0;n<185;n++)box(rand()*240,117+rand()*64,3+rand()*9,1+rand()*5,[rock,ink,teal,stone][n%4]);
 lake(177,[tone(0x469c8c,0x234661),tone(0x27786c,0x153c51),foam]);
 oval(114,183,79,10,tone(0x8bc4b1,0x476a87));
 for(let i=0;i<90;i++){let x=45+rand()*144,y=177+rand()*15;box(x,y,1+rand()*10,1,foam)}
 for(let i=0;i<8;i++){
  const x=49+i*17,y=117-7*sin(i/7*PI);box(x-2,y-2,20,3,foam);
  cascade(x,y,[11,15,20,15,12,17,13,8][i],178-y+rand()*4)
 }
 for(let i=0;i<24;i++){let y=121+rand()*51;foliage(i%2?rand()*45:189+rand()*53,y,8+rand()*16)}
 for(let i=0;i<26;i++){let x=rand()*240;if(x>48&&x<202)continue;foliage(x,207+rand()*19,8+rand()*16)}
 for(let i=0;i<37;i++)foliage(rand()*240,103+rand()*6,4+rand()*6);
 for(let i=0;i<10;i++){const x=5+i*7,y=179+i*2;line(x,y,x+7,y+2,wood,2);line(x,y-4,x+7,y-2,stone);box(x,y-4,1,9,wood)}
}
function huangling(g,e){
 const a=studio(g,e,2251),{box,line,poly,oval,rand,mountains,foliage,roof,pane,wood,slate,tile,cedar,red,rust,sun,ivory,pale,stone,teal,lime,gold}=a;
 mountains(93,15,.9);
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=i*34+(j%2)*16-12,y=131+j*22+sin(i/2)*10-x*.09,w=28+rand()*10,h=20+rand()*10;
  if((i+j)%3===0)foliage(x-9,y-23,14,[wood,red,rust,cedar,sun]);
  box(x-w/2,y-h,w,h,ivory);box(x+w*.21,y-h,w*.3,h,stone);box(x-w*.5,y-3,w,3,slate);
  roof(x,y-h,w+8,9,slate,tile);box(x-w/2-1,y-h-5,3,9,pale);
  for(let k=0;k<3;k++)pane(x-w/2+3+7*k,y-h+5,4,7)
 }
 poly([[0,167],[150,151],[240,178],[240,220],[0,220]],wood);
 for(let i=0;i<22;i++){let x=i*13-14;line(x,165-x*.07,x+22,219,cedar,3);line(x,166-x*.07,x+18,219,stone)}
 for(let j=0;j<3;j++)for(let i=0;i<6;i++){
  let x=7+i*43+j*6,y=166+22*j+4*cos(i*.7),r=15+j*2;
  oval(x,y+2,r+1,r*.46,wood);oval(x,y,r+1,r*.45,gold);oval(x,y,r-1,r*.4,[red,sun,rust,red][(j+i)%4]);
  for(let n=0;n<28;n++){const u=rand()*PI*2,d=rand()*.76;box(x+cos(u)*r*d,y+sin(u)*r*.42*d,1+rand()*2,1,n%3?((i+j)%4===1?ivory:rust):wood)}
 }
 foliage(4,135,22,[wood,red,rust,cedar,sun]);foliage(226,136,18,[teal,red,rust,cedar,sun])
}
function jiaxiu(g,e){
 const a=studio(g,e,1244),{box,line,poly,oval,rand,mountains,foliage,lake,reflect,roof,pane,wood,red,stone,rock,ivory,pale,sun,teal,tile,slate,glow,blue}=a;
 mountains(103,12,1.5);
 for(let n=0;n<29;n++){let x=n*9,h=10+rand()*41;box(x,146-h,7+rand()*8,h,n%2?blue:tile);for(let j=0;j<h-4;j+=5)box(x+1,145-h+j,4,1,j%3?rock:glow)}
 for(let i=0;i<40;i++)foliage(rand()*240,144,5+rand()*10);
 lake(153);
 box(0,144,240,14,stone);box(0,143,240,3,ivory);
 for(let x=6;x<243;x+=27){oval(x,158,10,10,slate);oval(x,159,8,9,a.deepWater);box(x-11,141,2,7,pale)}
 poly([[76,150],[149,150],[157,163],[68,163]],rock);box(74,147,77,7,pale);
 for(let k=0;k<3;k++){
  const x=111,y=148-k*20,w=51-8*k;
  box(x-w/2,y-18,w,18,ivory);box(x+w*.16,y-18,w*.35,18,stone);
  for(let j=-2;j<=2;j++){let u=x+j*w/5;box(u-1,y-18,2,17,red);pane(u+2,y-14,4,7,wood,glow)}
  box(x-w*.55,y-3,w*1.1,2,red);box(x-w*.6,y-1,w*1.2,2,wood);
  roof(x,y-18,w+26,k===2?18:9,tile,slate);
  for(let side of [-1,1]){let z=x+side*w*.55;box(z,y-16,3,6,red);box(z+1,y-14,1,3,sun)}
 }
 line(111,72,111,63,wood);oval(111,65,2,2,sun);box(101,108,22,7,wood);
 for(let j=0;j<3;j++)box(104+j*6,110,3,3,sun);
 reflect(164,50,4);for(let i=0;i<17;i++){let x=i%2?rand()*28:211+rand()*29;foliage(x,158+rand()*43,5+rand()*15)}
 a.boat(176,184,1.15)
}
function zhujiajiao(g,e){
 const a=studio(g,e,472),{box,line,poly,oval,rand,mountains,foliage,lake,reflect,roof,pane,slate,tile,stone,rock,wood,pale,red,ivory,deepWater,teal,leaf}=a;
 mountains(125,4,1.3);
 for(let x=0;x<240;x+=11+rand()*15){let y=132+rand()*10;box(x,y-23,24,29,ivory);roof(x+12,y-23,33,6,slate,tile);pane(x+5,y-17,6,8);box(x+19,y-23,2,22,wood);box(x+17,y-18,3,5,red)}
 lake(144);
 // Fangsheng Bridge and its five progressively larger stone spans.
 for(let x=0;x<240;x++){let y=139-25*sin(x/240*PI);box(x,y,1,153-y,stone);box(x,y,1,3,ivory);if(x%7===1)box(x,y-5,2,6,pale);box(x,y-4,1,1,rock)}
 for(const [x,r] of [[27,14],[66,19],[120,28],[174,19],[213,14]]){
  oval(x,152,r+2,r*.89+2,pale);oval(x,152,r,r*.88,slate);oval(x+1,153,r-2,r*.82,deepWater)
 }
 box(0,153,240,6,a.water);reflect(153,43,3);
 for(let i=0;i<10;i++){let x=18+rand()*216;box(x,157+rand()*33,11,1,a.foam)}
 for(let i=0;i<4;i++)line(0,205,13+i*6,81+i*3,wood,4);
 for(let i=0;i<13;i++)foliage(6+rand()*47,78+rand()*19,8+rand()*13);
 for(let i=0;i<26;i++){let x=rand()*60,y=92+rand()*8;for(let j=0;j<10+rand()*35;j++){box(x+3*sin(j*.17+i),y+j,1,2,j%4===0?a.lime:leaf)}}
 poly([[0,177],[26,182],[48,210],[49,220],[0,220]],teal);poly([[240,152],[210,168],[191,220],[240,220]],rock);
 for(let n=0;n<26;n++)box(207+rand()*34,169+rand()*50,rand()*9+1,2,n%3?stone:slate);
 a.boat(107,186,1.65);poly([[96,183],[100,177],[111,177],[117,183]],wood);line(123,172,129,192,wood)
}

function shirakawa(g,e){
 const a=studio(g,e,239),{box,line,poly,oval,rand,tone,mountains,pane,wood,slate,cedar,blue,ivory,glow,teal,sky}=a;
 const snow=tone(0xf6f6eb,0x9eb8ce,0xffddcc),drift=tone(0xd0e2e3,0x6c859e,0xc9b5c4),
  cold=tone(0x8fb2bf,0x455f7b,0xb18599),warm=e.day<.56?'#ffd876':'#ffcd7b';
 mountains(86,16,.6);
 for(let n=0;n<83;n++){
  let x=rand()*245,y=140+rand()*13,h=19+rand()*36;a.pine(x,y,h);
  for(let k=0;k<4;k++){const z=y-h+k*h*.17;poly([[x,z],[x+h*.08,z+h*.21],[x,z+h*.16],[x-h*.11,z+h*.25]],drift)}
 }
 box(0,142,240,80,snow);for(let n=0;n<44;n++)oval(rand()*240,146+rand()*77,3+rand()*20,1+rand()*4,n%3?snow:drift);
 function house(x,y,w){
  let apex=y-w*1.46,base=y-w*.32;
  poly([[x-w*.55,y],[x+w*.89,y-1],[x+w*1.22,y+6],[x-w*.35,y+7]],cold);
  box(x-w/2,base,w*1.32,y-base,wood);
  poly([[x-w*.6,base],[x,apex],[x+w*.61,base]],cedar);
  poly([[x,apex],[x+w*.45,apex+1],[x+w*.99,base],[x+w*.55,base]],drift);
  for(let j=0;j<8;j++)line(x+w*.05*j,apex+1,x+w*(.56+j*.05),base-1,j%2?snow:drift);
  for(let j=-2;j<=2;j++){let xx=x+j*w*.16;box(xx,base,2,y-base,cedar);pane(xx+2,base+2,w*.1,Math.max(4,w*.15),slate,warm)}
  for(let j=0;j<3;j++){let z=base-j*w*.19;box(x-w*(.48-j*.083),z,w*(.96-j*.166),2,wood)}
  for(let j of [-1,1]){line(x,apex,x+j*w*.57,base,slate,3);line(x,apex-1,x+j*w*.6,base-1,snow,2);pane(x+j*w*.16-2,base-w*.32,4,5,wood,glow)}
  pane(x-2,base-w*.59,4,4,slate,warm);box(x+w*.55,base-2,w*.47,3,snow);
  box(x-w*.53,y-2,w*1.34,2,slate);oval(x-w*.43,y,9,3,drift)
 }
 house(47,150,24);house(203,150,19);house(131,153,31);house(169,179,43);house(75,186,54);
 poly([[93,220],[110,203],[154,181],[164,181],[136,201],[149,220]],drift);
 for(let n=0;n<45;n++){let x=rand()*240,y=191+rand()*28;box(x,y,1+rand()*5,1,n%4===0?cold:drift)}
 for(let i=0;i<8;i++){let x=4+13*i;box(x,191+i,2,10,wood);box(x-1,190+i,4,2,snow)}
 line(1,195,95,202,cedar);line(1,198,95,205,wood);
 for(let x of [3,219,235]){a.pine(x,204,62);for(let y=148;y<193;y+=11)poly([[x,y],[x+9,y+15],[x,y+12],[x-9,y+14]],drift)}
}
function santorini(g,e){
 const a=studio(g,e,521),{box,line,poly,oval,rand,lake,pane,tone,ivory,chalk,slate,stone,blue,sky,glow}=a;
 const sea=tone(0x2679a2,0x193451,0x806089),azure=tone(0x206bb0,0x214377,0x485c94),lightBlue=tone(0x58a2d0,0x496796,0xb291af),
  shade=tone(0xa8c5d0,0x556581,0xc59798),white=tone(0xfff9e1,0xb3b8c6,0xffe2bf);
 lake(101,[sea,tone(0x16638e,0x112c4a),lightBlue]);
 poly([[0,109],[0,90],[32,87],[58,99],[83,101],[98,109]],blue);
 poly([[140,112],[159,102],[171,103],[181,99],[211,96],[240,99],[240,112]],slate);
 a.boat(71,123,.85);
 function stucco(x,y,w,h){
  box(x,y-h,w,h,white);box(x+w*.7,y-h,w*.3,h,shade);box(x-1,y-h-2,w+2,3,chalk);
  box(x+4,y-h+4,4,5,e.day<.5?glow:azure);box(x+w*.4,y-8,5,8,azure)
 }
 for(let j=0;j<4;j++)for(let i=0;i<8;i++){const x=88+i*22-j*20,y=134+j*16+rand()*13;stucco(x,y,17+rand()*13,8+rand()*14)}
 function dome(x,y,r){
  box(x-r,y,r*2,2*r,white);box(x+r*.45,y,r*.55,r*2,shade);
  oval(x,y,r+1,r,azure);oval(x-r*.23,y-r*.24,r*.67,r*.68,lightBlue);
  box(x-r-2,y,r*2+5,3,white);box(x-1,y-r-9,2,10,chalk);box(x-5,y-r-6,10,2,chalk);
  for(let j=-1;j<=1;j++){const left=x+j*r*.56-2;oval(left+2,y+8,2,3,slate);box(left,y+8,5,8,slate)}
 }
 dome(192,113,14);stucco(96,191,69,37);dome(131,141,24);
 box(60,128,19,48,white);oval(69,129,9,10,white);box(68,111,2,9,white);box(65,113,8,2,white);
 for(let i=0;i<2;i++){oval(69,129+i*13,5,5,sea);box(64,129+i*13,11,6,sea);box(68,127+i*13,3,6,a.sun);box(66,132+i*13,7,1,a.cedar)}
 stucco(9,213,70,42);stucco(152,216,91,39);stucco(35,224,69,36);
 for(let i=0;i<11;i++){let x=97+i*3,y=213-i*2;box(x,y,41-i*2,2,i%2?shade:white)}
 for(let n=0;n<29;n++){const x=4+rand()*45,y=158+rand()*31;a.foliage(x,y,4+rand()*7,[a.teal,a.leaf,tone(0xb82a71,0x842b6a),tone(0xe75390,0xb45488),tone(0xff95af,0xd79aa3)])}
}
function colmar(g,e){
 const a=studio(g,e,295),{box,line,poly,oval,rand,tone,lake,reflect,pane,foliage,slate,wood,stone,sky,red,cedar,teal,gold}=a;
 const walls=[tone(0xeeaf70,0x8e6060),tone(0xd17864,0x874655),tone(0xe9ca92,0x98847d),tone(0x9dbbb6,0x537484),tone(0xe4a5a1,0x90647d)];
 a.mountains(126,6,1.5);
 for(let x=0;x<240;x+=10){let y=128+rand()*10;box(x,y-16,13,27,walls[x%4]);poly([[x,y-16],[x+5,y-24],[x+12,y-16]],wood)}
 function frameHouse(x,y,w,h,n){
  const u=x+w/2,top=y-h,apex=top-w*.78;
  box(x,top,w,h,walls[n]);poly([[x,top],[u,apex],[x+w,top]],walls[n]);
  for(let j=0;j<3;j++){
   let z=top+j*h/3;box(x,z,w,2,wood);box(x,z,2,h/3,wood);box(x+w-2,z,2,h/3,wood);
   for(let k=0;k<2;k++){
    let l=x+k*w/2;line(l+1,z+1,l+w/2-1,z+h/3-1,wood);line(l+w/2-1,z+1,l+1,z+h/3-1,wood);
    pane(l+w*.21-2,z+3,6,h/3-7,wood);box(l+w*.21-4,z+h/3-3,10,2,teal);box(l+w*.21-2,z+h/3-4,5,1,red)
   }
  }
  box(u-1,apex,2,h+w*.78,wood);line(x-3,top,u,apex,slate,3);line(u,apex,x+w+2,top,slate,3);
  line(x-4,top-1,u,apex-2,cedar);line(u,apex-2,x+w+3,top-1,cedar);pane(u-3,top-12,7,8);
  box(x-1,y-2,w+3,3,wood)
 }
 for(const [x,y,w,h,n] of [[-5,155,42,62,3],[39,155,39,56,1],[80,154,31,45,2],[112,153,27,36,4],[148,154,32,50,0],[181,154,31,55,3],[214,155,34,67,2]])frameHouse(x,y,w,h,n);
 lake(158);reflect(157,60,4);
 poly([[0,163],[57,156],[97,156],[19,186],[0,189]],stone);poly([[240,157],[181,157],[240,182]],stone);
 for(let j=0;j<17;j++)foliage(j*5-6,157+rand()*10,5+rand()*6,[slate,teal,a.leaf,a.rust,red]);
 for(let j=0;j<10;j++)foliage(221+rand()*24,124+rand()*50,9+rand()*9);
 poly([[66,190],[118,187],[107,193],[77,196]],slate);line(67,189,118,186,cedar,2);for(let i=0;i<3;i++){box(80+i*10,182,5,7,i%2?teal:red);oval(82+i*10,181,2,2,gold)}
 line(114,170,105,200,wood)
}
function pamukkale(g,e){
 const a=studio(g,e,803),{box,line,poly,oval,rand,tone,mountains,stone,teal,rock,slate}=a;
 mountains(91,10,1.7);
 const chalk=tone(0xfbf2d8,0xa5acbd,0xffd5ad),lip=tone(0xfffff1,0xd3d6dc,0xffedd3),cool=tone(0xc1d4d1,0x7589a1,0xd6ad9e),
  mineral=tone(0x6dc6cd,0x365c7a,0x729faa),pool=tone(0x3babb9,0x274667,0x687b99),clear=tone(0xa3e4db,0x517b93,0xc5bbb7);
 for(let i=0;i<18;i++)a.foliage(rand()*240,104+rand()*8,4+rand()*6);
 box(0,110,240,110,cool);
 function terrace(x,y,w,r){
  const border=[];for(let k=0;k<=35;k++){let v=k/35*PI*2;
   border.push([x+cos(v)*w*(1+.07*sin(v*5)),y+sin(v)*r*(1+.19*cos(v*4))])}
  for(let j=R(r*.7);j>0;j--)poly(border.map(([u,v])=>[u,v+j]),j<r*.3?chalk:cool);
  for(let j=0;j<w*.8;j++){const dx=(rand()*2-1)*w,yy=y+r*sqrt(1-dx*dx/w/w);box(x+dx,yy,1+rand()*2,rand()*r*.69+1,j%3?chalk:lip)}
  poly(border,lip);poly(border.map(([u,v])=>[x+(u-x)*.92,y+(v-y)*.74]),mineral);
  poly(border.map(([u,v])=>[x+(u-x)*.79,y+(v-y)*.57]),pool);
  for(let i=0;i<w*.28;i++)box(x+(rand()-.5)*w*1.3,y+(rand()-.5)*r*.7,rand()*6+1,1,i%3?mineral:clear)
 }
 for(const p of [[10,110,40,6],[86,109,43,6],[157,112,42,6],[230,113,48,7],[37,122,53,9],[120,125,54,8],[209,128,52,9],[6,144,50,12],[89,146,51,13],[191,149,64,12],[32,177,66,16],[151,176,70,16],[246,173,44,15],[103,213,98,22],[238,208,54,23]])terrace(...p);
 for(let i=0;i<6;i++){let x=140+i*7,y=103;box(x,y-8,3,10,stone);box(x-1,y-9,5,2,chalk);box(x-1,y,6,2,rock)}
}

function uyuni(g,e){
 const a=studio(g,e,761),{box,poly,oval,rand,tone,slate,blue,sky,ivory,wood,red,sun,stone,glow}=a;
 const salt=tone(0xf2f2df,0x98afc2,0xffd1a0),edge=tone(0xa5c4c9,0x4b6c89,0xad8e9f);
 // A nearly flat salt pan reflecting the peaks and a band of cumulus.
 for(const [x,y,w] of [[50,85,14],[14,91,12],[160,80,18],[183,88,16],[192,81,10],[216,92,15]]){
  oval(x,y,w*1.9,4,sky);oval(x-w*.4,y-3,w,w*.51,salt);oval(x+w*.53,y-1,w*.72,w*.41,ivory);box(x-w*2,y+2,w*3.8,2,sky)
 }
 poly([[0,111],[7,106],[21,107],[45,99],[52,100],[78,109],[96,110],[117,108],[134,110],[150,107],[165,108],[190,98],[197,98],[210,104],[223,101],[240,108],[240,116],[0,116]],blue);
 poly([[0,111],[40,107],[52,109],[98,112],[121,111],[142,113],[168,109],[190,105],[217,110],[240,108],[240,116],[0,116]],a.tile);
 box(0,115,240,105,sky);box(0,114,240,1,salt);
 for(let k=0;k<104;k++){
  g.globalAlpha=.83-k*.002;g.drawImage(g.canvas,0,114-k,240,1,0,116+k,240,1)
 }g.globalAlpha=1;
 for(let i=0;i<200;i++){let x=rand()*240,y=116+rand()*103;g.globalAlpha=.27;box(x,y,1+rand()*9,1,i%3?edge:salt)}g.globalAlpha=1;
 const top=[[68,137],[73,131],[86,131],[91,138],[94,140],[94,144],[63,144],[63,138]];
 poly(top,slate);box(65,139,28,4,red);box(73,132,12,5,ivory);box(79,132,1,6,wood);box(71,129,15,2,wood);box(74,127,8,2,sun);
 for(let x of [68,86]){oval(x,144,3,3,slate);oval(x,144,1,1,stone)}
 for(let x of [121,127]){box(x,132,3,7,x===121?red:a.teal);box(x,129,3,3,slate);box(x,139,1,6,slate);box(x+2,139,1,6,slate)}
 g.globalAlpha=.52;for(let i=0;i<19;i++)g.drawImage(g.canvas,62,145-i,75,1,62,148+i,75,1);g.globalAlpha=1;
 for(let n=0;n<28;n++)box(35+rand()*130,146+rand()*5,2+rand()*8,1,edge);
 for(let n=0;n<5;n++){let x=n*55-10,y=210+sin(n*2)*6;for(let k=0;k<6;k++){
  let u=k*PI/3,v=(k+1)*PI/3;a.line(x+cos(u)*32,y+sin(u)*14,x+cos(v)*32,y+sin(v)*14,salt)}}
}
function maldives(g,e){
 const a=studio(g,e,443),{box,line,poly,oval,rand,tone,lake,foliage,pane,wood,cedar,stone,teal,leaf,lime,ivory,sun,glow}=a;
 const sea=tone(0x247fa0,0x1c4468,0x745c80),lagoon=tone(0x3cc1be,0x23647a,0xa58082),shoal=tone(0x7adaca,0x3d7c86,0xd9a085),
  sand=tone(0xffe7b4,0xa49295,0xffce89),palm=tone(0x257358,0x153c4c,0x51403d);
 lake(105,[sea,a.deepWater,lagoon]);
 poly([[0,119],[33,118],[56,124],[120,123],[190,114],[240,118],[240,220],[0,220]],lagoon);
 poly([[0,160],[90,171],[157,160],[207,147],[240,145],[240,220],[0,220]],shoal);
 for(let i=0;i<490;i++)box(rand()*240,115+rand()*95,1+rand()*7,1,i%7===0?ivory:i%3?lagoon:shoal);
 oval(59,112,46,3,sand);for(let i=0;i<27;i++)foliage(24+rand()*68,109,2+rand()*5);
 for(let i=0;i<6;i++){
  let x=102+i*26,y=130+i*4,w=16+R(i*1.7),h=9+R(i*.9);
  line(x,y,x+27,y+4,wood,2);for(let u=x-w/2;u<=x+w/2;u+=6)box(u,y,1,h*.75,wood);
  box(x-w*.5,y-h,w,h,cedar);pane(x-w*.25,y-h+2,w*.4,h-4,wood,glow);box(x-w*.6,y,w*1.22,2,wood);
  poly([[x-w*.72,y-h+1],[x-2,y-h-w*.48],[x+w*.27,y-h-w*.47],[x+w*.72,y-h+1]],stone);
  for(let j=-4;j<=4;j++)line(x+j*w*.048,y-h-w*.44,x+j*w*.17,y-h,wood);
  box(x-w*.7,y-h,w*1.4,1,sand);
  for(let j=0;j<18;j++)box(x+(rand()-.5)*w,y+3+rand()*h*1.48,rand()*4+1,1,j%4?sea:sun)
 }
 poly([[0,154],[27,163],[59,181],[103,202],[146,209],[240,219],[240,220],[0,220]],ivory);
 poly([[0,161],[36,174],[58,186],[104,209],[150,220],[0,220]],sand);
 function coconut(x,y,h,d){
  let u=x,v=y;for(let j=0;j<h;j++){u=x+d*(j/h)**2;v=y-j;box(u,v,4,2,j%4===0?wood:cedar)}
  for(let k=0;k<10;k++){let theta=k/10*PI*2,l=16+rand()*20;
   for(let j=0;j<l;j++){let dx=cos(theta)*j,dy=sin(theta)*j*.58-j*.36+j*j/l*.52;
    box(u+dx,v+dy,2,2,k%2?teal:palm);if(j%3===0)line(u+dx,v+dy,u+dx-3+sin(theta)*4,v+dy+3+5*(1-j/l),k%3?leaf:lime)}
  }
  for(let j=0;j<3;j++)oval(u+(j-1)*3,v+4+j%2,2,2,wood)
 }
 coconut(5,180,84,35);coconut(12,195,65,49);for(let i=0;i<15;i++)foliage(rand()*42,193+rand()*28,8+rand()*7);
 a.boat(136,174,1.1)
}
function cappadocia(g,e){
 const a=studio(g,e,813),{box,line,poly,oval,rand,tone,mountains,wood,stone,rock,slate,ivory,red,sun,teal,glow}=a;
 const face=tone(0xe6b57c,0x946f77,0xf0ae77),shade=tone(0xbc8057,0x6e5268,0xbf684b),
  sand=tone(0xf5d197,0xaf8a88,0xffc47e);
 mountains(112,7,1);
 box(0,138,240,82,shade);
 for(let j=0;j<4;j++)for(let i=0;i<20;i++){
  let x=rand()*244,y=145+j*20+rand()*20,w=5+rand()*9+j*2,h=12+rand()*20+j*5;
  poly([[x-w,y],[x-w*.45,y-h*.54],[x-2,y-h],[x+2,y-h],[x+w*.58,y-h*.47],[x+w,y]],face);
  poly([[x,y-h+1],[x+w*.57,y-h*.47],[x+w,y],[x+w*.14,y-2]],shade);
  poly([[x-w*.42,y-h+3],[x-1,y-h-4],[x+w*.47,y-h+2]],wood);
  if(i%3===0){box(x-3,y-h*.56,3,4,e.day<.55?glow:slate);box(x-5,y-h*.32,2,3,wood)}
  for(let k=0;k<5;k++)box(x-rand()*w*.47,y-rand()*h*.45,2,1,sand)
 }
 function balloon(x,y,r,c,b){
  const h=R(r*1.22);
  for(let j=-h;j<=h;j++){
   const q=j/h,w=R(r*sqrt(Math.max(0,1-q*q))*(1-q*.29));
   box(x-w,y+j,w*2+1,1,c);
   for(let k=-2;k<=2;k++)box(x+k*w*.4-w*.09,y+j,Math.max(1,w*.18),1,Math.abs(q)<.18?sand:b);
   if(j===R(h*.3)||j===R(h*.5))box(x-w,y+j,w*2+1,1,ivory)
  }
  line(x-r*.28,y+h-1,x-2,y+h+6,wood);line(x+r*.28,y+h-1,x+2,y+h+6,wood);
  box(x-2,y+h,5,2,sun);box(x-2,y+h+5,5,4,wood);box(x-1,y+h+5,3,1,face)
 }
 balloon(49,97,9,teal,ivory);balloon(198,101,7,red,sand);balloon(88,70,6,slate,sun);balloon(151,78,20,red,sun);balloon(215,54,5,teal,sun)
}
function hallstatt(g,e){
 const a=studio(g,e,6077),{box,line,poly,oval,rand,tone,lake,reflect,foliage,pane,wood,slate,teal,rock,blue,sky,ivory,red,cedar,stone,glow,leaf,pale}=a;
 const ice=tone(0xf7f3db,0xa1b7d1,0xffe4be),crag=tone(0x688293,0x3c536d,0xa57584);
 poly([[0,94],[64,79],[96,105],[134,65],[151,82],[165,77],[193,103],[222,72],[240,88],[240,161],[0,161]],blue);
 for(let [x,y] of [[134,65],[165,77],[222,72]]){
  poly([[x,y],[x-28,y+33],[x-12,y+25],[x+5,y+44],[x+15,y+25]],crag);
  poly([[x,y],[x-16,y+18],[x-5,y+13],[x-5,y+21],[x+1,y+12],[x+10,y+20],[x+8,y+10]],ice)
 }
 poly([[0,44],[24,60],[45,84],[92,113],[148,132],[208,141],[240,122],[240,155],[0,155]],teal);
 for(let j=0;j<168;j++){const x=rand()*146,y=62+x*.52+rand()*42;a.pine(x,y,7+rand()*12)}
 lake(145,[tone(0x4f9fa9,0x264362,0x8c697c),a.deepWater,a.foam]);
 poly([[0,119],[63,123],[115,145],[152,151],[64,176],[0,189]],rock);
 for(let j=0;j<3;j++)for(let k=0;k<6;k++){
  let x=k*23-11+j*4,y=113+j*22+k*4,w=22+rand()*8,h=12+rand()*9;
  box(x,y-h,w,h,[pale,cedar,stone,ivory][(j+k)%4]);
  poly([[x-2,y-h],[x+w*.4,y-h-11],[x+w*.75,y-h-10],[x+w+2,y-h]],k%3?wood:red);
  box(x,y-2,w,3,wood);for(let i=0;i<3;i++)pane(x+3+7*i,y-h+3,4,6,wood,e.day<.55&&k%2?glow:slate)
 }
 box(90,109,19,48,ivory);box(104,109,5,48,stone);
 poly([[86,110],[99,57],[113,110]],slate);poly([[99,61],[99,110],[109,110]],crag);box(98,54,2,10,wood);
 oval(99,118,5,5,wood);oval(99,118,4,4,ice);line(99,115,99,118,slate);line(99,118,102,119,slate);pane(97,130,4,9);
 box(68,145,25,16,pale);poly([[65,145],[77,128],[91,128],[94,145]],slate);
 for(let n=0;n<28;n++){let x=rand()*127;foliage(x,183-x*.15+rand()*6,5+rand()*7)}
 for(let j=0;j<48;j++){
  let x=R(154-j*1.39);g.globalAlpha=.43;g.drawImage(g.canvas,0,153-j,x,1,R((rand()-.5)*4),160+j,x,1)
 }g.globalAlpha=1;
 a.boat(188,178,1.28);for(let j=0;j<23;j++)foliage(rand()*51,200+rand()*26,9+rand()*11)
}
Object.assign(window.EXTRA_WORLD_ARTISTS=window.EXTRA_WORLD_ARTISTS||{},
 {furong,xuankong,fanjing,danxia,huangguoshu,huangling,jiaxiu,zhujiajiao,
  shirakawa,santorini,colmar,pamukkale,uyuni,maldives,cappadocia,hallstatt});
const waterlines={furong:181,huangguoshu:184,jiaxiu:165,zhujiajiao:157,colmar:163,maldives:152,hallstatt:162,uyuni:157};
window.drawPostcardMotion=function(g,id,e){
 const t=e.t||0,start=waterlines[id];g.save();
 if(start){
  for(let i=0;i<54;i++){
   const x=(i*71+t*1.9)%244-3,y=start+((i*19)%(213-start));
   if((id==='hallstatt'&&x<147)||(id==='maldives'&&x<107)||(id==='colmar'&&(x<46||x>190))||(id==='huangguoshu'&&(x<50||x>177)))continue;
   g.globalAlpha=.24*(1+sin(t*1.8+i));g.fillStyle=e.day<.5?'#89bdd6':'#fff7d0';g.fillRect(R(x),y,1+i%5,1)
  }
 }
 if(id==='furong'||id==='huangguoshu'){
  const wide=id==='huangguoshu';g.fillStyle='#f5ffff';
  for(let i=0;i<55;i++){const len=wide?55:23;g.globalAlpha=.63-.38*e.dusk;
   g.fillRect((wide?54:83)+i*31%(wide?118:56),R((wide?119:152)+(i*37+t*41)%len),1,2+i%3)}
 }
 if(id==='shirakawa'){
  g.fillStyle='#fffbec';for(let i=0;i<78;i++){g.globalAlpha=.44+i%4*.13;g.fillRect(R((i*97+t*2+sin(i+t)*2)%240),R((i*61+t*(7+i%4))%220),i%7?1:2,1)}
 }
 g.restore()
};
})();
