import { C,box,txt,stroke,poly,circle,rand,bellIcon } from './drawing.js';
import { conePoints,obstacles,eye,VIEW } from './vision-cones.js';
import { KINDS } from './levels.js';
import { sheetRect } from './wind-laundry.js';
const skies=[['#3b4658','#b36b66','#f6b77f'],['#172b48','#47506e','#b17f87'],['#20394c','#597479','#c7a9a0'],['#ad706d','#edac7a','#fff0b0']];
let cached=null,cachedDistrict=-1;
function backdrop(c,state){
 const d=state.shot==='boss'?3:state.level.district,architecture=d===3?0:d;
 if(!cached||cachedDistrict!==d){
  cached=document.createElement('canvas');cached.width=1280;cached.height=720;const b=cached.getContext('2d'),r=rand(915+d*529);
  const g=b.createLinearGradient(0,160,0,620);g.addColorStop(0,skies[d][0]);g.addColorStop(.65,skies[d][1]);g.addColorStop(1,skies[d][2]);b.fillStyle=g;b.fillRect(0,0,1280,720);
  if(d===0||d===3){const glow=b.createRadialGradient(770,365,4,770,365,330);glow.addColorStop(0,d===3?'#fff0c9bb':'#ffd49a77');glow.addColorStop(1,d===3?'#ffb46e00':'#ffc77700');b.fillStyle=glow;b.fillRect(0,0,1280,720);circle(b,789,355,d===3?46:32,d===3?'#ffe7aa':'#f9ca99');}
  for(let i=0;i<65;i++){const x=r()*1280,y=180+r()*205;circle(b,x,y,r()*.9+.35,d===0?'#ead4bc44':'#e6e2d8aa');}
  for(let layer=0;layer<3;layer++){
   const col=[['#795c64','#634b56','#3b3f4d'],['#444764','#343c56','#263548'],['#65777b','#485d68','#314a58']][architecture][layer];
   let x=-30;
   while(x<1320){
    const w=38+r()*80,h=55+r()*115+layer*24,y=530+layer*29-h;
    box(b,x,y,w,290,col);poly(b,[[x-8,y],[x+w*.5,y-18-r()*35],[x+w+8,y]],col);
    box(b,x+8,y-26,10,28,col);if(r()>.6){stroke(b,[[x+w*.7,y-7],[x+w*.7,y-65]],col,2);stroke(b,[[x+w*.55,y-45],[x+w*.88,y-45]],col,2);}
    for(let yy=y+21;yy<620;yy+=27)for(let xx=x+12;xx<x+w-6;xx+=20){box(b,xx,yy,7,12,r()>.54?'#ffc77b55':'#162d3d55',1);}
    if(r()>.76){poly(b,[[x+w*.2,y-15],[x+w*.3,y-67],[x+w*.6,y-67],[x+w*.7,y-15]],col);box(b,x+w*.3,y-75,w*.3,8,col);}
    x+=w-2;
   }
  }
  b.globalAlpha=.055;for(let i=0;i<6000;i++){const x=r()*1280,y=r()*720;b.fillStyle=r()>.5?'#fff0c5':'#172b37';b.fillRect(x,y,1+r()*2,1);}b.globalAlpha=1;cachedDistrict=d;
 }
 c.save();c.globalAlpha=state.shot==='boss'?.92:.76;c.drawImage(cached,0,0);c.restore();
 // Narrow wisps, swallows and distant cooking smoke give the roofline scale.
 for(let i=0;i<7;i++){
  const x=(i*177+state.time*6)%1080-50,y=227+i%3*29;
  c.strokeStyle='#f3ceb325';c.lineWidth=8;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+50,y-14,x+75,y+17,x+130,y-1);c.stroke();
 }
 for(let i=0;i<6;i++){const x=120+i*142+Math.sin(state.time*.15+i)*13,y=250+(i%3)*18;stroke(c,[[x-6,y-3],[x,y],[x+6,y-4]],'#3a3e52',1.5);}
}
function building(c,r,i,d,time){
 const facade=c.createLinearGradient(0,r.y,0,700);facade.addColorStop(0,d===0?'#81574c':'#4b5260');facade.addColorStop(1,'#222e3a');
 box(c,r.x,r.y,r.w,300,facade);
 for(let x=r.x+23;x<r.x+r.w-12;x+=68){
  box(c,x,r.y+61,30,58,'#24323b',2,'#a37a6255');box(c,x+5,r.y+67,20,44,'#efba7177',1);
  stroke(c,[[x+15,r.y+66],[x+15,r.y+112]],'#564a44',3);stroke(c,[[x+4,r.y+88],[x+26,r.y+88]],'#564a44',3);
  box(c,x-5,r.y+118,39,5,'#b48665');stroke(c,[[x-1,r.y+57],[x-1,r.y+117]],'#bb9a75',3);
 }
 const roof=c.createLinearGradient(0,r.y-8,0,r.y+50);roof.addColorStop(0,d===0?'#d58b65':'#aa7d72');roof.addColorStop(1,d===0?'#864c42':'#535363');
 poly(c,[[r.x-8,r.y],[r.x+9,r.y-14],[r.x+r.w-12,r.y-14],[r.x+r.w+8,r.y],[r.x+r.w,r.y+40],[r.x,r.y+40]],roof,'#3d3439',2);
 c.save();c.beginPath();c.rect(r.x,r.y-12,r.w,53);c.clip();
 for(let row=0;row<3;row++)for(let x=r.x-22+(row%2)*13;x<r.x+r.w+22;x+=27){
  const y=r.y-6+row*15;stroke(c,[[x,y-2],[x+4,y+9],[x+15,y+10],[x+22,y+3]],'#663f3e88',2);
  stroke(c,[[x+2,y-2],[x+20,y-2]],'#ebaf7d88',1);
 }
 if(d===2){for(let x=r.x+18;x<r.x+r.w;x+=39)stroke(c,[[x,r.y+3],[x+22,r.y+3]],'#a7d3cb88',2);}
 c.restore();stroke(c,[[r.x-7,r.y-14],[r.x+r.w-9,r.y-14]],'#e8ad7f',3);box(c,r.x-2,r.y+39,r.w+4,7,'#292f3a');
 // Worn plaster, shutters, downpipes and climbing ivy below the action.
 stroke(c,[[r.x+7,r.y+48],[r.x+7,720]],'#b49b7a77',5);
 for(let j=0;j<6;j++){const x=r.x+((j*67+i*31)%r.w),y=r.y+70+(j%3)*37;box(c,x,y,22,3,'#bb856133');}
 if(i%2===0){stroke(c,[[r.x+40,r.y-15],[r.x+40,r.y-100]],'#263941',3);stroke(c,[[r.x+15,r.y-75],[r.x+66,r.y-75]],'#263941',2);stroke(c,[[r.x+26,r.y-93],[r.x+53,r.y-93]],'#263941',2);}
}
function cover(c,p,time){
 c.save();c.shadowColor='#101b2c77';c.shadowBlur=8;c.shadowOffsetX=-9;c.shadowOffsetY=4;
 if(p.kind==='chimney'){
  const g=c.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'#a57564');g.addColorStop(.6,'#bb8971');g.addColorStop(1,'#664c48');box(c,p.x,p.y,p.w,p.h,g,1,'#463e3c');
  box(c,p.x-7,p.y-8,p.w+14,13,'#b99b7f',1,'#5c4b44');box(c,p.x+5,p.y-13,p.w-10,6,'#3e3b3a');
  c.shadowBlur=0;for(let y=p.y+15;y<p.y+p.h-4;y+=18){stroke(c,[[p.x+1,y],[p.x+p.w-1,y]],'#705248',2);for(let x=p.x+(Math.floor(y/18)%2)*22;x<p.x+p.w;x+=29)stroke(c,[[x,y],[x,y+17]],'#76564c',1.5);}
  for(let i=0;i<5;i++){const t=(time*.28+i*.24)%1;c.globalAlpha=(1-t)*.18;circle(c,p.x+p.w/2+t*42,p.y-18-t*88,10+t*13,'#d4bba2');}c.globalAlpha=1;
 }else if(p.kind==='tank'){
  stroke(c,[[p.x+9,p.y+p.h],[p.x+15,p.y+p.h-28]],'#334049',6);stroke(c,[[p.x+p.w-9,p.y+p.h],[p.x+p.w-15,p.y+p.h-28]],'#334049',6);
  const g=c.createLinearGradient(p.x,0,p.x+p.w,0);g.addColorStop(0,'#506b70');g.addColorStop(.5,'#94aaa0');g.addColorStop(1,'#344f5c');box(c,p.x,p.y+9,p.w,p.h-33,g,9,'#273c42');
  poly(c,[[p.x-5,p.y+10],[p.x+12,p.y-3],[p.x+p.w-12,p.y-3],[p.x+p.w+5,p.y+10]],'#6d8281','#2c444a');
  for(let y=p.y+25;y<p.y+p.h-24;y+=22)stroke(c,[[p.x,y],[p.x+p.w,y]],'#314951',3);
  stroke(c,[[p.x+p.w-13,p.y+15],[p.x+p.w-13,p.y+p.h-33]],'#c5c9b28a',2);
 }else{
  box(c,p.x,p.y,p.w,p.h,'#9c7652',2,'#493f37');box(c,p.x+5,p.y+5,p.w-10,p.h-10,'#6e5a45',1,'#c09a6a');
  for(let x=p.x+11;x<p.x+p.w-4;x+=15)stroke(c,[[x,p.y+4],[x,p.y+p.h-4]],'#3a3e3b77',2);
  stroke(c,[[p.x+3,p.y+3],[p.x+p.w-3,p.y+p.h-3]],'#c4a06d',5);stroke(c,[[p.x+p.w-3,p.y+3],[p.x+3,p.y+p.h-3]],'#c4a06d',4);
  if(p.kind==='coop'){poly(c,[[p.x-5,p.y],[p.x+p.w/2,p.y-18],[p.x+p.w+5,p.y]],'#63564e','#2e3d3e');circle(c,p.x+19,p.y+20,7,'#c3b7a3');circle(c,p.x+25,p.y+16,4,'#c3b7a3');}
 }
 c.restore();
}
function sheet(c,l,state){
 const r=sheetRect(l,state.wind,state.time),s=state.wind.strength;
 stroke(c,[[l.x-28,l.y-5],[l.x+l.w+35,l.y-5]],'#3e4442',2);
 stroke(c,[[l.x-28,l.y-5],[l.x-28,l.y+l.len+12]],'#414648',3);
 if(!state.wind.gusting){
  const colors=['#d8cbbb','#c9b5a5','#d7ceb9','#bfcac4','#d4b5a4'];
  const top=l.y+8,base=l.y+l.len-12,span=l.w/5;
  c.save();c.globalAlpha=.91;
  for(let i=0;i<5;i++){
   const x=l.x+i*span+3,w=span-5;
   if(i===0||i===2){
    const hem=top+72;
    poly(c,[[x+w*.3,top],[x+w*.7,top],[x+w*.75,top+11],[x+w*.96,top+17],[x+w*.84,top+41],[x+w*.71,top+34],[x+w*.73,hem],[x+w*.27,hem],[x+w*.29,top+34],[x+w*.16,top+41],[x+w*.04,top+17],[x+w*.25,top+11]],colors[i],'#8b8178',1);
    stroke(c,[[x+w*.3,top+8],[x+w*.7,top+8],[x+w*.67,top+17],[x+w*.34,top+17],[x+w*.3,top+8]],'#f4e7d688',1.5);
    stroke(c,[[x+w*.34,hem-7],[x+w*.67,hem-7]],'#716c6877',1);
    if(i===2)box(c,x+w*.55,top+25,7,9,'#a75f59',1,'#754b45');
   }else if(i===1){
    const cuff=top+89;
    poly(c,[[x+w*.27,top],[x+w*.73,top],[x+w*.7,top+22],[x+w*.92,cuff],[x+w*.58,cuff],[x+w*.5,top+39],[x+w*.42,cuff],[x+w*.08,cuff],[x+w*.3,top+22]],colors[i],'#8b8178',1);
    stroke(c,[[x+w*.5,top+20],[x+w*.5,cuff-4]],'#f0e3d266',1.5);
   }else{
    const sockY=top+12+(i===3?18:0),sockH=Math.min(68,(base-sockY)*.55),sockX=x+w*.3;
    poly(c,[[sockX,sockY],[sockX+w*.33,sockY],[sockX+w*.33,sockY+sockH-10],[sockX+w*.65,sockY+sockH-5],[sockX+w*.65,sockY+sockH],[sockX,sockY+sockH]],colors[i],'#8b8178',1);
    stroke(c,[[sockX+2,sockY+8],[sockX+w*.31,sockY+8]],'#fff6dcaa',2);
   }
  }
  stroke(c,[[l.x,l.y+5],[l.x+l.w,l.y+5]],'#eee3d2',2);c.restore();
  txt(c,'LIMP · NO COVER',l.x-9,l.y-17,12,'#efe3ce');return;
 }
 const g=c.createLinearGradient(r.x,0,r.x+r.w,0);g.addColorStop(0,'#b3a89a');g.addColorStop(.3,l.color);g.addColorStop(.53,'#fff4d2');g.addColorStop(.76,l.color);g.addColorStop(1,'#776e69');
 c.save();c.globalAlpha=.63;c.shadowColor='#0b253844';c.shadowBlur=9;
 c.beginPath();c.moveTo(r.x,r.y);c.bezierCurveTo(r.x+r.w*.3,r.y+13,r.x+r.w*.7,r.y-10,r.x+r.w,r.y+4);c.bezierCurveTo(r.x+r.w-20*s,r.y+r.h*.4,r.x+r.w+17*s,r.y+r.h*.7,r.x+r.w-5,r.y+r.h);c.bezierCurveTo(r.x+r.w*.6,r.y+r.h-22*s,r.x+r.w*.3,r.y+r.h+9*s,r.x-3,r.y+r.h-2);c.bezierCurveTo(r.x+19*s,r.y+r.h*.6,r.x-12*s,r.y+r.h*.3,r.x,r.y);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#fff1d6';c.lineWidth=2;c.stroke();c.shadowBlur=0;
 for(let i=1;i<4;i++){
  const x=r.x+i*r.w/4;c.beginPath();c.moveTo(x,r.y+8);c.bezierCurveTo(x-17*s,r.y+r.h*.33,x+14*s,r.y+r.h*.7,x-3,r.y+r.h-12);c.strokeStyle=i%2?'#655e5824':'#fffef066';c.lineWidth=i%2?6:3;c.stroke();
 }
 // Laundry marks that remain legible through the lit folds.
 stroke(c,[[r.x+r.w*.08,r.y+26],[r.x+r.w*.29,r.y+26],[r.x+r.w*.32,r.y+44]],'#956c5b99',2);
 stroke(c,[[r.x+r.w*.68,r.y+33],[r.x+r.w*.9,r.y+33]],'#73898799',3);
 poly(c,[[r.x+r.w*.72,r.y+67],[r.x+r.w*.84,r.y+64],[r.x+r.w*.86,r.y+91],[r.x+r.w*.7,r.y+94]],'#bd6e6599','#76595188',1);
 for(let i=0;i<3;i++)stroke(c,[[r.x+5,r.y+112+i*17],[r.x+r.w-8,r.y+110+i*18]],i===1?'#b9776688':'#fff8e877',i===1?4:2);
 // The billowing cloth keeps a thin fabric field, with recognizable garments hanging on its line.
 const garments=[{x:.13,w:.2,h:78,k:0},{x:.42,w:.18,h:104,k:1},{x:.69,w:.19,h:90,k:2}];
 for(const a of garments){const x=r.x+r.w*a.x,w=r.w*a.w,y=r.y+18; c.save();c.globalAlpha=.8;
  if(a.k===0)poly(c,[[x+w*.28,y],[x+w*.72,y],[x+w*.76,y+11],[x+w,y+20],[x+w*.86,y+37],[x+w*.72,y+31],[x+w*.72,y+a.h],[x+w*.28,y+a.h],[x+w*.28,y+31],[x+w*.14,y+37],[x,y+20],[x+w*.24,y+11]],'#d4a279','#674f49',2);
  if(a.k===1)poly(c,[[x+w*.28,y],[x+w*.72,y],[x+w*.68,y+26],[x+w*.9,y+a.h],[x+w*.58,y+a.h],[x+w*.5,y+42],[x+w*.42,y+a.h],[x+w*.1,y+a.h],[x+w*.32,y+26]],'#b7c5be','#536267',2);
  if(a.k===2)poly(c,[[x,y],[x+w,y],[x+w*.88,y+a.h*.75],[x+w*.52,y+a.h*.75],[x+w*.5,y+a.h],[x+w*.12,y+a.h]],'#bd7770','#594649',2);
  c.restore();}
 stroke(c,[[r.x+8,r.y+12],[r.x+r.w-7,r.y+13]],'#fff8e6cc',2);
 stroke(c,[[r.x+4,r.y+r.h-12],[r.x+r.w-8,r.y+r.h-11]],'#927f7244',1);
 for(const x of [r.x+9,r.x+r.w-11])box(c,x,r.y-5,5,13,'#8e6544',1);
 c.restore();
}
function shadow(c,x,y,w){c.save();c.scale(1,.3);circle(c,x,y/.3,w,'#15293677');c.restore();}
function courier(c,p,t,hidden){
 c.save();c.translate(p.x,p.y);c.scale(1.24,1.24);const crouch=p.crouch,walk=Math.abs(p.vx)>0?Math.sin(t*12)*7:0;
 shadow(c,0,2,26);c.scale(p.dir*(crouch?1.12:1),crouch?1.12:1);
 if(crouch){
  poly(c,[[-18,-31],[-30,-9],[-18,-3],[2,-18],[18,-5],[30,-5],[27,-14],[8,-34]],'#203740','#0e2b32',2);
  box(c,-33,-7,23,8,'#151f29',3);box(c,15,-9,23,8,'#151f29',3);
  poly(c,[[-18,-49],[5,-53],[25,-27],[9,-15],[-24,-29]],'#208c89','#123f45',2);
  poly(c,[[-15,-46],[-36,-31],[-37,-20],[-13,-29]],'#126b72');
  circle(c,6,-51,17,'#176c75','#78c6b3');poly(c,[[5,-66],[21,-57],[24,-44],[10,-38],[-9,-46],[-9,-62]],'#269b9b','#154c56');
  poly(c,[[10,-56],[22,-54],[23,-48],[10,-47]],'#e5b18a');stroke(c,[[19,-52],[22,-52]],'#1b323b',2);
  box(c,-24,-38,16,22,'#ac7850',4,'#dfaa74');stroke(c,[[-14,-50],[8,-23]],'#d6bc8d',3);
  stroke(c,[[13,-31],[28,-17],[36,-18]],'#3c9c96',8);circle(c,37,-18,4,'#e6b58d');
 }else{
  poly(c,[[-14,-38],[-16,-9+walk],[-27,-4+walk],[-26,0],[-7,0],[-1,-32],[8,-9-walk],[7,-1-walk],[27,-1-walk],[26,-7-walk],[18,-11-walk],[13,-40]],'#203740','#102733',2);
  poly(c,[[-16,-63],[7,-67],[19,-38],[7,-29],[-21,-36]],'#229a99','#123f45',2);poly(c,[[-17,-59],[-28,-32],[-12,-37]],'#12717b');
  circle(c,1,-69,17,'#248e95','#73c5b8');poly(c,[[-9,-80],[7,-85],[18,-73],[20,-61],[7,-57],[-14,-62]],'#20898e','#124956');
  poly(c,[[9,-74],[20,-71],[21,-65],[10,-65]],'#efb78d');stroke(c,[[16,-69],[20,-69]],'#132e35',2);
  box(c,-25,-53,16,24,'#b58155',4,'#d7af79');stroke(c,[[-16,-67],[10,-34]],'#e0c496',3);stroke(c,[[9,-56],[23,-40-walk/2],[30,-39-walk/2]],'#349e9a',8);circle(c,31,-39-walk/2,4,'#e4b38a');
 }
 // Wind-pulled hood tie is an identifying silhouette rather than an icon.
 c.beginPath();c.moveTo(-8,crouch?-49:-65);c.quadraticCurveTo(-31,crouch?-57:-78,-47,crouch?-47:-72);c.lineTo(-25,crouch?-44:-63);c.fillStyle='#76c5b0';c.fill();c.restore();
 if(hidden){stroke(c,[[p.x-25,p.y+8],[p.x+25,p.y+8]],'#93efcc',3);}
}
function guardSprite(c,g,t){
 c.save();c.translate(g.x,g.y);c.scale(g.dir*1.27,1.27);shadow(c,0,3,25);
 if(g.kind==='hound'){
  const w=Math.sin(g.step*4)*5;
  stroke(c,[[-21,-17],[-22+w,-2]],'#302f38',7);stroke(c,[[17,-17],[21-w,-2]],'#302f38',7);
  c.beginPath();c.ellipse(-2,-24,31,15,.1,0,7);c.fillStyle='#ba8e69';c.fill();c.strokeStyle='#483a3b';c.lineWidth=2;c.stroke();
  poly(c,[[13,-34],[28,-39],[37,-30],[48,-27],[47,-20],[26,-18]],'#c49b72','#483a3b');poly(c,[[22,-36],[18,-51],[31,-40]],'#705445');circle(c,34,-31,2,'#ffda83');stroke(c,[[-29,-28],[-42,-43]],'#a47c59',7);stroke(c,[[19,-36],[18,-18]],'#d65847',5);
 }else{
  const captain=g.kind==='captain',color=captain?'#833f45':g.kind==='lantern'?'#735d58':'#826752',walk=Math.sin(g.step*3)*6;
  stroke(c,[[-10,-27],[-14+walk,-4],[-22+walk,-2]],'#26313e',10);stroke(c,[[9,-27],[13-walk,-4],[23-walk,-2]],'#26313e',10);
  poly(c,[[-18,-64],[10,-65],[21,-24],[-22,-24]],color,'#2b303b',2);poly(c,[[2,-62],[15,-59],[21,-24],[7,-24]],captain?'#b36b5b':'#a17f60');
  stroke(c,[[-21,-33],[20,-33]],'#382f36',5);box(c,-1,-37,7,8,'#d2ae64',1);
  circle(c,0,-73,13,'#d4a37f','#343544');
  if(g.kind==='sentry'){
   box(c,-17,-88,34,12,'#45555b',2,'#273941');box(c,-23,-79,46,5,'#c7ad78',2);box(c,-4,-87,8,8,'#d5bd83',1);
  }else if(g.kind==='watchman'){
   poly(c,[[-16,-77],[-12,-88],[7,-91],[14,-78]],'#51484c','#303240');box(c,-22,-79,45,5,'#9f8568',2);poly(c,[[5,-78],[24,-75],[14,-72]],'#b69568','#554742',1);
  }else if(g.kind==='lantern'){
   poly(c,[[-15,-78],[-11,-89],[11,-87],[16,-77]],'#735d58','#453a3c');box(c,-22,-79,44,5,'#d2ad6d',2);circle(c,0,-91,3,'#f9d88e');
  }else{
   poly(c,[[-14,-76],[-12,-88],[10,-89],[16,-76]],'#8a4446','#303240');box(c,-21,-78,42,5,'#d5ad6b',2);
  }
  if(captain){poly(c,[[-9,-90],[-9,-99],[-3,-94],[2,-102],[7,-93],[12,-98],[10,-89]],'#f2c879');stroke(c,[[-17,-60],[13,-60]],'#e6bb70',4);}
  circle(c,10,-74,2,'#211f2b');stroke(c,[[9,-66],[17,-67]],'#584044',3);
  stroke(c,[[10,-57],[26,-43],[35,-44]],color,9);circle(c,36,-44,4,'#e1ae82');
  if(g.kind==='lantern'){
   stroke(c,[[37,-44],[41,-32]],'#39303c',2);box(c,31,-32,22,28,'#f5c978',4,'#493b3a');box(c,36,-27,12,18,'#fff2b2',2);stroke(c,[[42,-31],[42,-5]],'#865b40',2);
  }else stroke(c,[[35,-47],[42,-21]],'#b09872',5);
 }
 c.restore();
 if(g.mode!=='patrol'||g.suspicion>.2){const col=g.suspicion>.7?C.red:C.gold;circle(c,g.x,g.y-(g.kind==='hound'?79:132),21,'#19323a',col);txt(c,g.mode==='chase'?'!':'?',g.x,g.y-(g.kind==='hound'?70:120),31,col,'bold','center');}
}
function exit(c,state){
 const [x,y]=state.level.exit,ready=state.loot.every(l=>l.taken);
 const glow=c.createRadialGradient(x,y-45,3,x,y-45,100);glow.addColorStop(0,'#a8f5c750');glow.addColorStop(1,'#86f4c500');c.fillStyle=glow;c.fillRect(x-100,y-145,200,200);
 box(c,x-33,y-92,66,94,'#385f59',5,'#e6d5a3');box(c,x-25,y-84,50,84,'#e7e0a8',3);box(c,x-20,y-79,40,74,'#326f65',2);
 stroke(c,[[x,y-77],[x,y-6]],'#d9d5a0',3);stroke(c,[[x-19,y-42],[x+19,y-42]],'#d9d5a0',3);circle(c,x+12,y-24,3,'#ffe8a2');
 const exitSize=state.shot==='boss'?28:19;
 box(c,x-39,y-124,78,29,'#20483fe8',3,'#a6dcb5');txt(c,'EXIT',x,y-102,exitSize,'#e5ffd4','bold','center');
 if(ready)txt(c,'E · OPEN',x,y+25,14,'#c9ffe1','bold','center');
}
function loot(c,state){
 for(const l of state.loot){if(l.taken)continue;
  const bob=Math.sin(state.time*2+l.x)*3;
  const g=c.createRadialGradient(l.x,l.y,1,l.x,l.y,35);g.addColorStop(0,'#ffd28144');g.addColorStop(1,'#ffd28100');c.fillStyle=g;c.fillRect(l.x-35,l.y-35,70,70);
  if(l.kind==='bell')bellIcon(c,l.x,l.y+bob,1.15);
  else{box(c,l.x-14,l.y-12+bob,28,25,'#d4ad79',3,'#ffe0a5');stroke(c,[[l.x,l.y-11+bob],[l.x,l.y+11+bob]],'#775644',3);stroke(c,[[l.x-13,l.y+bob],[l.x+13,l.y+bob]],'#775644',2);}
  box(c,l.x-34,l.y-45,68,23,'#243d38e8',3,'#e6c77c');txt(c,l.kind==='bell'?'BELL':'PARCEL',l.x,l.y-29,14,'#fff0c8','bold','center');
  if(Math.abs(state.player.x-l.x)<57&&Math.abs(state.player.y-l.y)<100)txt(c,'E · TAKE',l.x,l.y-54,14,'#ffe5ab','bold','center');
 }
}
function pebbleArc(c,p,alpha=1){
 c.save();c.globalAlpha=alpha;c.setLineDash([6,6]);c.beginPath();for(let i=0;i<=36;i++){const t=i/36,x=p.ox+(p.tx-p.ox)*t,y=p.oy+(p.ty-p.oy)*t-Math.sin(t*Math.PI)*140;i?c.lineTo(x,y):c.moveTo(x,y);}c.strokeStyle='#ffdfa6';c.lineWidth=2;c.stroke();c.setLineDash([]);circle(c,p.x,p.y,4,'#fff1d4');circle(c,p.tx,p.ty,10,'#ffc67722','#e8c287');c.restore();
}
export function renderTown(c,state){
 c.save();c.beginPath();c.rect(VIEW.x,VIEW.y,VIEW.w,VIEW.h);c.clip();backdrop(c,state);c.translate(-state.camera,0);if(state.shot==='cover'){c.translate(0,-110);c.scale(1.24,1.2);}
 state.level.roofs.forEach((r,i)=>building(c,r,i,state.level.district,state.time));
 for(const l of state.level.pipes){stroke(c,[[l.x,l.top-7],[l.x,l.bottom]],'#b1a183',7);stroke(c,[[l.x-2,l.top],[l.x-2,l.bottom]],'#5d6c6b',2);for(let y=l.top+13;y<l.bottom;y+=20)stroke(c,[[l.x-8,y],[l.x+8,y]],'#d7c49c',3);}
 const blocks=obstacles(state);
 for(const g of state.guards){
  const e=eye(g),points=conePoints(g,state,blocks),hot=g.suspicion>.65,range=KINDS[g.kind].range;
  const cone=points.map(p=>[p.x,p.y]);
  poly(c,cone,'#101d2baa',null,5);
  const fill=c.createRadialGradient(e.x,e.y,2,e.x,e.y,range);fill.addColorStop(0,hot?'#e7433f98':'#d18a2682');fill.addColorStop(.62,hot?'#df4d467c':'#c879266d');fill.addColorStop(1,hot?'#c93c3e62':'#b566285f');
  poly(c,cone,fill,null);
  poly(c,cone,'#00000000',hot?'#ff7564f2':'#ffd06af5',3);
  circle(c,e.x,e.y,6,hot?'#ff695d':'#ffe39a','#fff0bd');
  if(g.kind==='lantern'){
   const pool=c.createRadialGradient(g.x+g.dir*55,g.y-24,5,g.x+g.dir*55,g.y-24,112);pool.addColorStop(0,'#ffca7055');pool.addColorStop(1,'#ffca7000');c.fillStyle=pool;c.fillRect(g.x-130,g.y-160,260,190);
  }
 }
 // Strings of lamps hang behind the usable laundry and stay out of the platform lane.
 for(let i=0;i<state.level.roofs.length;i++){
  const r=state.level.roofs[i];stroke(c,[[r.x+18,r.y-177],[r.x+r.w/2,r.y-153],[r.x+r.w-10,r.y-175]],'#2f4040',1);
  for(let j=0;j<7;j++){const x=r.x+26+j*(r.w-48)/6,y=r.y-174+Math.sin(j/6*Math.PI)*19;circle(c,x,y,3,'#ffe6aa');circle(c,x,y,8,'#ffd77b0b');}
 }
 state.level.covers.forEach(p=>cover(c,p,state.time));state.level.lines.forEach(l=>sheet(c,l,state));
 if(state.shot==='cover'){
  box(c,18,475,82,24,'#183c3be8',3,'#d9c087');txt(c,'ENTRY',59,492,14,'#fff0c8','bold','center');
  for(const l of state.level.lines){
   const r=sheetRect(l,state.wind,state.time),blockers=state.guards.filter(g=>(g.x>r.x+r.w&&g.dir<0)||(g.x<r.x&&g.dir>0));
   if(!blockers.length)continue;
   const g=blockers.reduce((a,b)=>Math.abs(b.x-(r.x+r.w/2))<Math.abs(a.x-(r.x+r.w/2))?b:a,blockers[0]);
   const cx=g.x>r.x+r.w?r.x+r.w:r.x,cy=Math.max(r.y+18,Math.min(r.y+r.h-18,g.y-65));
   poly(c,[[cx,cy-12],[cx+(g.x>cx?34:-34),cy-28],[cx+(g.x>cx?44:-44),cy+28],[cx,cy+12]],'#09172488','#091724bb',2);
   circle(c,cx,cy,10,'#fff2c8','#ff6f39');poly(c,[[cx+(g.x>cx?-17:17),cy-5],[cx,cy],[cx+(g.x>cx?-17:17),cy+5]],'#ff6f39');
  }
  for(const l of state.level.lines){
   box(c,l.x-12,l.y+4,170,25,'#153f41ed',4);txt(c,'SHEET CUTS THE CONE',l.x-3,l.y+22,13,'#b7ffdf','bold');
  }
 }
 exit(c,state);loot(c,state);
 for(const g of state.guards)guardSprite(c,g,state.time);
 for(const s of state.smokes){
  c.save();c.globalAlpha=Math.min(.83,s.life/2);for(let i=0;i<13;i++){const a=i*2.4,r=s.radius*.55,x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;const g=c.createRadialGradient(x,y,3,x,y,s.radius*.65);g.addColorStop(0,'#d1e2decc');g.addColorStop(1,'#a3d0c000');c.fillStyle=g;c.fillRect(x-s.radius,y-s.radius,s.radius*2,s.radius*2);}c.restore();
  txt(c,'SMOKE · LOS BROKEN',s.x,s.y-s.radius-12,15,'#c6ffe0','bold','center');
 }
 courier(c,state.player,state.time,state.hidden);
 if(state.shot==='cover'||state.shot==='lure')for(const p of state.level.covers)if(p.kind==='chimney')cover(c,p,state.time);
 for(const p of state.pebbles)pebbleArc(c,p);if(state.lastLure&&state.lastLure.life>0)pebbleArc(c,state.lastLure,Math.min(1,state.lastLure.life));
 for(const n of state.noises){c.save();c.globalAlpha=n.life*.4;c.setLineDash([5,7]);c.beginPath();c.ellipse(n.x,n.y-12,n.radius*(1-n.life*.65),23,0,0,7);c.strokeStyle='#ffe5af';c.lineWidth=2;c.stroke();c.restore();}
 if(state.wind.strength>0){
  for(let i=0;i<22;i++){
   const x=state.camera+((i*107+state.time*140)%1080)-30,y=232+(i*47)%300+Math.sin(state.time*3+i)*11;
   c.save();c.translate(x,y);c.rotate(Math.sin(i+state.time)*.5);poly(c,[[-5,0],[0,-3],[8,0],[0,3]],i%3?'#e5bd79':'#a4bda2');c.restore();
  }
 }
 if(state.level.district===2&&state.shot!=='boss'){c.save();c.globalAlpha=.22;for(let i=0;i<95;i++){const x=state.camera+(i*83+state.time*27)%1000,y=180+(i*71+state.time*240)%430;stroke(c,[[x,y],[x-4,y+15]],'#d3e7e4',1);}c.restore();}
 if(state.shot!=='cover'&&state.camera>2)txt(c,'← ROOFTOPS BEHIND',state.camera+20,598,13,'#efd8b5');
 if(state.shot!=='cover'&&state.shot!=='boss'&&state.level.width-state.camera>985)txt(c,'ROUTE CONTINUES →',state.camera+963,598,13,'#efd8b5','bold','right');
 c.restore();
}
