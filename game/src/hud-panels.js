import { C,box,txt,stroke,circle,bellIcon,wrap,poly } from './drawing.js';
import { LEVELS,DISTRICTS,KINDS } from './levels.js';
export const mapHit=(x,y)=>y>=352&&y<=448&&x>=100&&x<1180?Math.min(11,Math.floor((x-100)/90)):-1;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function eyeIcon(c,x,y,color){c.beginPath();c.moveTo(x-15,y);c.quadraticCurveTo(x,y-15,x+15,y);c.quadraticCurveTo(x,y+15,x-15,y);c.strokeStyle=color;c.lineWidth=2;c.stroke();circle(c,x,y,5,color);}
function top(c,s){
 box(c,0,0,1280,179,C.deep);stroke(c,[[22,58],[1258,58]],'#56706a',1);
 bellIcon(c,34,28,.64);txt(c,'LAUNDRY WIND',58,43,35,C.cream,'serif');
 txt(c,'ROOF '+String(s.index+1).padStart(2,'0')+' / 12',478,28,16,C.teal,'bold');txt(c,s.level.name,478,49,19,C.cream,'serif');
 txt(c,DISTRICTS[s.level.district],1239,29,16,C.gold,'bold','right');txt(c,s.phase==='play'?'A COURIER’S FIELD NOTES':'TWELVE ROOFS. ONE QUIET WAY HOME.',1239,49,13,C.muted,'mono','right');
 box(c,22,68,1236,33,'#e4b37e',3);txt(c,'CROSS IN THE GUST, OR CROSS EXPOSED',640,92,23,'#29383a','bold','center');
 const stolen=s.loot.filter(l=>l.taken).length;
 txt(c,'BELLS + PARCELS',28,124,13,C.muted,'bold');bellIcon(c,38,146,.48);txt(c,stolen+' / '+s.loot.length,56,156,24,C.gold,'bold');
 txt(c,'PAR '+clock(s.level.par),190,124,13,C.muted,'bold');txt(c,clock(s.time),190,156,27,s.time>s.level.par?C.red:C.cream,'mono');
 txt(c,'SCORE',300,124,13,C.muted,'bold');txt(c,String(s.campaign.score+s.roofScore).padStart(5,'0'),300,155,23,C.cream,'mono');
 const color=s.eye>.65?C.red:s.eye>.23?C.gold:C.teal;
 eyeIcon(c,464,139,color);txt(c,'EYE',489,124,13,color,'bold');txt(c,Math.round(s.eye*100)+'%',733,125,18,color,'bold','right');
 box(c,488,136,245,17,'#07191f',8,'#3f595c');box(c,490,138,Math.max(2,241*s.eye),13,color,6);
 txt(c,s.eye>.8?'BREAK SIGHT NOW':s.hidden?'HIDDEN · EYE DRAINS':'EXPOSED · FIND COVER',488,170,12,color,'bold');
 txt(c,s.wind.gusting?'WIND · GUST ACTIVE':'WIND · NEXT GUST',785,125,14,C.teal,'bold');txt(c,s.wind.gusting?s.wind.remaining.toFixed(1)+'s':s.wind.next.toFixed(1)+'s',1055,126,22,C.cream,'mono','right');
 for(let i=0;i<28;i++){const h=4+Math.sin(i/28*Math.PI)**2*14;box(c,786+i*9.5,151-h,6,h,i/28<s.wind.strength?C.teal:'#3b5358',2);}
 txt(c,s.wind.gusting?'SHEETS SOLID · STEPS MASKED':'SHEETS LIMP · STEPS AUDIBLE',785,170,12,C.muted,'bold');
 txt(c,'LIVES',1120,125,13,C.muted,'bold');for(let i=0;i<3;i++){poly(c,[[1128+i*30,136],[1140+i*30,146],[1128+i*30,156],[1116+i*30,146]],i<s.campaign.lives?C.gold:'#32464d');}
 txt(c,s.ghost?'GHOST INTACT':'TRACE LEFT',1250,172,13,s.ghost?C.teal:C.red,'bold','right');
}
function dossier(c,s){
 box(c,982,179,298,439,'#162e37');stroke(c,[[982,179],[982,618]],'#9a8c6c',2);
 txt(c,'YOUR CALL',1004,211,23,C.cream,'serif');txt(c,'PATIENCE / PACE',1256,209,11,C.teal,'mono','right');
 box(c,1004,226,252,133,'#254742',6,'#587a66');txt(c,'WAIT FOR GUST',1018,253,18,C.teal,'bold');txt(c,'Sheets cut cones.',1018,276,17,C.cream);txt(c,'Par clock runs.',1018,297,17,C.cream);
 stroke(c,[[1018,309],[1240,309]],'#5b7362',1);txt(c,'DASH EXPOSED',1018,332,18,C.gold,'bold');txt(c,'Fast crossing. Eye fills.',1018,352,15,C.cream);
 txt(c,'GUARD INTENT',1005,388,14,C.gold,'bold');
 const guards=[...s.guards].sort((a,b)=>Math.abs(a.x-s.player.x)-Math.abs(b.x-s.player.x)).slice(0,3);
 guards.forEach((g,i)=>{
  const y=416+i*39,col=g.mode==='chase'?C.red:g.mode==='investigate'?C.gold:C.teal;
  box(c,1005,y-13,4,28,col,1);txt(c,KINDS[g.kind].name.toUpperCase(),1017,y,13,C.cream,'bold');
  const action=g.mode==='chase'?'ALARM · pursuing':g.mode==='investigate'?'? Investigating noise':g.kind==='sentry'?'Sweeps from this perch':g.wait>0?'Pauses · looks '+(g.dir>0?'right':'left'):'Patrols '+(g.dir>0?'right →':'← left');
  txt(c,action,1017,y+18,15,col);
 });
 stroke(c,[[1005,525],[1255,525]],'#426061',1);txt(c,'WHY SPOTTED / WHY SAFE',1005,546,13,C.gold,'bold');wrap(c,s.why,1005,569,249,15,C.cream,20);
}
function bottom(c,s){
 box(c,0,618,1280,102,C.deep);stroke(c,[[22,618],[1258,618]],'#637a6c',1);
 const items=[['J / CLICK','PEBBLE',s.inventory.pebble],['F','SMOKE',s.inventory.smoke],['G','GUST WHISTLE',s.inventory.whistle],['H','SOFT SOCKS',s.inventory.socks]];
 items.forEach((a,i)=>{const x=22+i*241;box(c,x,630,228,42,'#223c43',5,'#3d5a5b');box(c,x+6,636,a[0].length>3?76:28,28,'#cdb58e',3);txt(c,a[0],x+(a[0].length>3?44:20),655,a[0].length>3?11:17,'#19323b','bold','center');txt(c,a[1],x+(a[0].length>3?91:44),656,a[1].length>9?15:17,C.cream,'bold');txt(c,'×'+a[2],x+216,656,19,a[2]?C.teal:C.muted,'mono','right');});
 txt(c,'12 ROOFS',1252,646,18,C.gold,'bold','right');txt(c,'5 GUARDS · 4 GADGETS',1252,668,13,C.muted,'bold','right');
 txt(c,'A/D MOVE  ·  SPACE JUMP  ·  S CROUCH  ·  SHIFT SNEAK  ·  W CLIMB  ·  E TAKE / EXIT',26,696,16,C.cream);
 txt(c,'M MAP  ·  P PAUSE  ·  R RETRY  ·  V MUTE',1253,696,14,C.teal,'bold','right');
 txt(c,'HARD COVER ALWAYS BLOCKS SIGHT. BILLOWING LAUNDRY BLOCKS SIGHT AND SOUND.',26,715,11,C.muted,'mono');txt(c,'3 DISTRICTS  /  3 BELL-CAPTAINS  /  OFFLINE',1252,715,11,C.muted,'mono','right');
}
export function mapStrip(c,s,y=443,x=100,w=1080){
 const cell=w/12;
 for(let i=0;i<12;i++){
  const xx=x+i*cell,done=s.campaign.cleared[i],boss=(i+1)%4===0;
  box(c,xx+3,y,cell-7,69,i===s.index?'#35685f':done?'#244b46':'#273f49',5,i===s.index?'#b7e5bb':'#5f6c67');
  poly(c,[[xx+16,y+29],[xx+cell/2,y+13],[xx+cell-19,y+29]],['#cf9270','#a59bae','#a3b8b4'][Math.floor(i/4)]);box(c,xx+22,y+29,cell-46,14,'#907b69');
  txt(c,String(i+1).padStart(2,'0')+(boss?' *':''),xx+cell/2,y+61,17,done?C.teal:C.cream,'mono','center');
 }
}
function veil(c){box(c,0,179,1280,439,'#081b2c9c');}
function button(c,label,x,y,w=250){box(c,x,y,w,43,'#dbba87',4,'#f3dbab');txt(c,label,x+w/2,y+29,18,'#18333b','bold','center');}
function start(c,s){
 veil(c);box(c,87,199,1106,398,'#172e38f5',9,'#978f70');
 txt(c,'A SMALL THEFT. A WHOLE TOWN OF EYES.',119,233,16,C.gold,'bold');txt(c,'Borrow the wind.',119,289,55,C.cream,'serif');
 wrap(c,'Steal the brass bells. Vanish through the glowing window. Cross as the sheets billow, or risk a faster, exposed route.',121,325,670,21,C.cream,29);
 box(c,863,223,295,159,'#264941',5);txt(c,'THE QUIET WAY',884,252,20,C.teal,'bold');wrap(c,'Wait. Crouch. Watch the forecast. A chimney is always safe; a sheet is safe only in a gust.',884,283,252,18,C.cream,25);
 txt(c,'YOUR ROUTE · THREE DISTRICTS / TWELVE ROOFTOPS',120,421,15,C.gold,'bold');mapStrip(c,s,435,119,1040);
 button(c,'ENTER · START THE DELIVERY',120,526,350);txt(c,'M · choose any roof     V · sound '+(s.audio.muted?'off':'on'),503,553,18,C.teal);txt(c,'Learn the patrol. Leave no trace.',1152,582,15,C.muted,'serif','right');
}
function clear(c,s){
 if(s.index===11){finalLedger(c,s);return;}
 veil(c);box(c,86,199,1108,398,'#162f38f5',9,'#c2ae80');
 txt(c,s.index===11?'THE TOWN STILL SLEEPS.':'DELIVERY COMPLETE',117,234,16,C.teal,'bold');txt(c,s.index===11?'The bell before daybreak.':'A window. A clean getaway.',117,281,39,C.cream,'serif');
 txt(c,'ROOF '+String(s.index+1).padStart(2,'0')+' · '+s.level.name,118,312,18,C.gold);
 const rows=[['BELLS + PARCELS',s.loot.filter(l=>l.taken).length+' / '+s.loot.length,'+'+s.loot.length*250],['CROSSING TIME',clock(s.time)+' / PAR '+clock(s.level.par),'+'+s.ledger.time],['GHOST BONUS',s.ghost?'NEVER SUSPECTED':'TRACE LEFT',s.ghost?'+750':'+0']];
 rows.forEach((r,i)=>{const y=355+i*34;txt(c,r[0],120,y,16,C.muted,'bold');txt(c,r[1],406,y,18,i===2&&s.ghost?C.teal:C.cream,'mono');txt(c,r[2],802,y,20,C.gold,'mono','right');stroke(c,[[119,y+11],[804,y+11]],'#3e5a5b',1);});
 box(c,858,324,304,110,'#25483f',6);txt(c,s.index===11?'ALL TWELVE DELIVERED':'ROOF LEDGER',881,352,16,C.teal,'bold');txt(c,String(s.campaign.score).padStart(5,'0'),881,398,41,C.cream,'mono');txt(c,'POINTS',1138,423,13,C.muted,'bold','right');
 mapStrip(c,s,457,117,1048);button(c,s.index===11?'ENTER · CAMPAIGN LEDGER':'ENTER · NEXT ROOFTOP',118,544,332);txt(c,'M · ROUTE MAP     R · RUN IT AGAIN',1149,572,16,C.teal,'bold','right');
}
function finalLedger(c,s){
 // Compact ledger leaves the final captain, clipped cone, courier and exit in view.
 box(c,35,218,624,262,'#16343aef',8,'#b7b78d');txt(c,'DELIVERY COMPLETE · ROOF 12',58,249,15,C.teal,'bold');
 txt(c,'The bell before daybreak.',58,290,34,C.cream,'serif');
 const rows=[['BELLS + PARCELS','3 / 3','+750'],['TIME / PAR',clock(s.time)+' / '+clock(s.level.par),'+'+s.ledger.time],['GHOST BONUS','NEVER SUSPECTED','+750']];
 rows.forEach((r,i)=>{const y=324+i*31;txt(c,r[0],58,y,14,C.muted,'bold');txt(c,r[1],274,y,16,i===2?C.teal:C.cream,'mono');txt(c,r[2],630,y,18,C.gold,'mono','right');stroke(c,[[58,y+9],[630,y+9]],'#4a6761',1);});
 txt(c,'CAMPAIGN  '+s.campaign.score,58,436,22,C.gold,'mono');txt(c,'ENTER · FULL LEDGER',630,460,15,C.teal,'bold','right');
 box(c,22,534,939,78,'#16343af2',5,'#83947a');mapStrip(c,s,539,29,923);
}
function map(c,s){
 veil(c);box(c,74,206,1132,388,'#142f39f7',9,'#c4af80');txt(c,'THE ROOFLINE ATLAS',105,248,35,C.cream,'serif');txt(c,'Every roof is open for practice. Select one with the mouse, or use ← / → then ENTER.',106,284,20,C.muted);
 for(let i=0;i<3;i++)txt(c,DISTRICTS[i],111+i*360,327,15,C.gold,'bold');mapStrip(c,{...s,index:s.mapIndex},352,100,1080);
 txt(c,String(s.mapIndex+1).padStart(2,'0')+' · '+LEVELS[s.mapIndex].name,106,468,29,C.cream,'serif');wrap(c,LEVELS[s.mapIndex].hint,107,502,1000,19,C.teal,25);
 txt(c,'* BELL-CAPTAIN ROOF     M / ESC · CLOSE     ENTER · TRAVEL',106,565,17,C.gold,'bold');
}
function pause(c,s){veil(c);box(c,312,254,656,275,'#142e39f7',8,'#a2a484');txt(c,'Let the town breathe.',640,316,43,C.cream,'serif','center');txt(c,'PAUSED · THE WIND AND GUARDS ARE WAITING',640,356,17,C.teal,'bold','center');button(c,'P / ESC / ENTER · RESUME',444,386,392);txt(c,'M · roof map    R · restart roof    V · mute',640,478,18,C.muted,'sans','center');}
function caught(c,s){veil(c);box(c,287,226,706,345,'#292c38f8',9,'#d88a75');txt(c,s.campaign.lives?'A FOOTSTEP TOO MANY.':'THE ROOFS REMEMBER.',640,267,17,C.red,'bold','center');txt(c,s.campaign.lives?'Caught in the open.':'The delivery ends here.',640,327,43,C.cream,'serif','center');wrap(c,s.fell?'Mind the gap. Jump from the edge, or use a drainpipe.':'An alarm is recoverable. Break the cone with smoke, a sheet or a chimney before a guard reaches you.',337,372,610,21,C.cream,29);button(c,s.campaign.lives?'ENTER · RETRY THIS ROOF':'ENTER · NEW CAMPAIGN',435,459,410);txt(c,s.campaign.lives+' lives remaining · M to choose a different roof',640,539,18,C.muted,'sans','center');}
function win(c,s){veil(c);box(c,164,205,952,393,'#153d3bf7',10,'#c0c894');txt(c,'TWELVE ROOFTOPS. NOT A SINGLE NAME.',640,249,17,C.teal,'bold','center');txt(c,'LAUNDRY WIND',640,311,61,C.cream,'serif','center');txt(c,'The town wakes to a gentler kind of silence.',640,350,23,C.cream,'serif','center');txt(c,'CAMPAIGN SCORE  '+s.campaign.score,640,397,29,C.gold,'mono','center');mapStrip(c,s,420,201,878);button(c,'ENTER · START ANOTHER RUN',421,524,438);}
export function drawHUD(c,s){
 top(c,s);dossier(c,s);bottom(c,s);
 if(s.phase==='play'){
  box(c,18,191,Math.min(940,Math.max(390,s.level.hint.length*7.4)),29,'#1c343ad9',3);txt(c,s.level.hint,30,211,15,C.cream);
  const tag=s.socks>0?'SOFT SOCKS · '+s.socks.toFixed(1)+'s':s.hidden?'HIDDEN':s.eye>.7?'NEAR MISS · BREAK SIGHT':'EXPOSED';
  const x=Math.max(70,Math.min(917,s.player.x-s.camera));box(c,x-62,s.player.y+17,124,22,'#173a3ce8',4);txt(c,tag,x,s.player.y+33,tag.length>19?10:12,s.hidden?C.teal:s.eye>.7?C.red:C.gold,'bold','center');
  if(s.noticeTimer>0){box(c,22,578,936,28,'#172f39e8',3);txt(c,s.notice,490,598,17,C.cream,'sans','center');}
 }
 if(s.phase==='start')start(c,s);if(s.phase==='clear')clear(c,s);if(s.phase==='map')map(c,s);if(s.phase==='pause')pause(c,s);if(s.phase==='caught')caught(c,s);if(s.phase==='win')win(c,s);
}
