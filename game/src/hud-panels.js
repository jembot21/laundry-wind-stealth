import { C,box,txt,stroke,circle,bellIcon,wrap,poly } from './drawing.js';
import { LEVELS,DISTRICTS } from './levels.js';
export const mapHit=(x,y)=>y>=352&&y<=448&&x>=100&&x<1180?Math.min(11,Math.floor((x-100)/90)):-1;
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function eyeIcon(c,x,y,color,scale=1){const w=15*scale,h=15*scale;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y-h,x+w,y);c.quadraticCurveTo(x,y+h,x-w,y);c.strokeStyle=color;c.lineWidth=2.5;c.stroke();circle(c,x,y,5.5*scale,color);}
function top(c,s){
 box(c,0,0,1280,112,C.deep);bellIcon(c,27,24,.48);txt(c,'LAUNDRY WIND',48,34,23,C.cream,'serif');
 txt(c,'ROOF '+String(s.index+1).padStart(2,'0')+' / 12',293,23,15,C.teal,'bold');txt(c,s.level.name,293,42,16,C.cream,'serif');
 txt(c,'BELLS '+s.loot.filter(l=>l.taken).length+'/'+s.loot.length,480,28,16,C.gold,'bold');txt(c,'SCORE '+String(s.campaign.score+s.roofScore).padStart(5,'0'),610,28,16,C.cream,'mono');
 const color=s.eye>.65?C.red:s.eye>.23?C.gold:C.teal;eyeIcon(c,818,24,color,1.3);box(c,844,13,174,21,'#07191f',9,'#3f595c');box(c,847,16,168*Math.max(.02,s.eye),15,color,7);txt(c,Math.round(s.eye*100)+'%',1027,31,20,color,'bold');
 txt(c,(s.wind.gusting?'GUST ':'CALM ')+(s.wind.gusting?s.wind.remaining.toFixed(1):s.wind.next.toFixed(1))+'s',1082,29,17,C.teal,'bold');txt(c,'LIVES '+s.campaign.lives,1180,29,15,C.gold,'bold');txt(c,s.shot==='ledger'?'GHOST +750':s.ghost?'GHOST INTACT':'TRACE LEFT',1255,48,13,s.ghost?C.teal:C.red,'bold','right');
 box(c,18,53,1244,34,'#e4b37e',3);txt(c,'CROSS IN THE GUST, OR CROSS EXPOSED',640,77,22,'#29383a','bold','center');
 const stolen=s.loot.filter(l=>l.taken).length;
 txt(c,s.eye>.8&&s.hidden?'LOS BROKEN — METER FALLING':s.wind.gusting?'GUST: SHEETS BLOCK SIGHT':s.eye>.23?'NOISE: GUARD INVESTIGATING':'CALM: SHEETS LIMP — EXPOSED',640,105,15,s.eye>.65?C.red:C.teal,'bold','center');
 // The in-world state line at y=105 replaces the old advice and guard panel.
}
function bottom(c,s){
 box(c,0,618,1280,82,C.deep);stroke(c,[[22,618],[1258,618]],'#637a6c',1);
 const items=[['J','PEBBLE',s.inventory.pebble],['F','SMOKE',s.inventory.smoke],['G','WHISTLE',s.inventory.whistle],['H','SOCKS',s.inventory.socks]];
 items.forEach((a,i)=>{const x=20+i*138;txt(c,a[0],x,648,16,C.gold,'bold');txt(c,a[1]+' ×'+a[2],x+23,648,14,C.cream,'bold');});
 txt(c,'A/D MOVE · SPACE JUMP · S CROUCH · SHIFT SNEAK · W CLIMB · E TAKE / EXIT · M MAP · P PAUSE · R RETRY · V MUTE',640,683,14,C.teal,'bold','center');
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
function stagedPanels(c,s){
 if(!['cover','boss','lure','recovery'].includes(s.shot))return;
 const active=s.shot==='cover'?'SHEETS':s.shot==='recovery'?'EXIT':'BELL';
 box(c,22,116,470,34,'#081b28e6',5,'#5e8a80');
 const nodes=[['ENTRY',36],['SHEETS',145],['BELL',270],['EXIT',371]];
 for(const [label,x] of nodes){if(label===active)box(c,x-7,121,label==='SHEETS'?92:label==='ENTRY'?75:label==='BELL'?63:58,24,'#1b756fdd',4);txt(c,label,x,139,19,label===active?C.cream:C.teal,'bold');}
 txt(c,'→',115,139,19,C.gold,'bold');txt(c,'→',242,139,19,C.gold,'bold');txt(c,'→',344,139,19,C.gold,'bold');
 box(c,22,154,470,50,'#081b28e6',5,'#486b6d');txt(c,'WAIT GUST = HIDDEN',39,176,18,C.cream,'bold');txt(c,'DASH EXPOSED = METER RISES',39,197,18,C.gold,'bold');
 box(c,930,116,330,50,'#081b28e6',5,'#486b6d');txt(c,'PATROLS REPEAT · WAIT FOR THE GAP',946,147,16,C.cream,'bold');
}
function ledgerGrid(c){
 const x=24,y=148,cell=205,tileH=82;
 box(c,24,116,1232,28,'#102f38f0',4,'#a4b799');txt(c,'12 ROOFTOPS · 5 GUARD KINDS · 4 GADGETS',640,137,20,C.gold,'bold','center');
 for(let i=0;i<12;i++){
  const col=i%6,row=Math.floor(i/6),xx=x+col*cell,yy=y+row*88,boss=(i+1)%4===0;
  box(c,xx+2,yy,cell-7,tileH,i===11?'#35685f':'#244b46',6,i===11?'#b7e5bb':'#5f6c67');
  poly(c,[[xx+22,yy+39],[xx+cell/2,yy+14],[xx+cell-28,yy+39]],['#cf9270','#a59bae','#a3b8b4'][Math.floor(i/4)],'#d9d0b1',1);box(c,xx+31,yy+39,cell-69,16,'#907b69');
  txt(c,String(i+1).padStart(2,'0')+(boss?' *':''),xx+cell/2,yy+72,24,i===11?C.cream:C.teal,'mono','center');
 }
}
export function drawHUD(c,s){
 top(c,s);bottom(c,s);
 if(s.shot==='cover'||s.shot==='boss'||s.shot==='lure'||s.shot==='recovery')stagedPanels(c,s);
 if(s.phase==='play'){
  if(s.noticeTimer>0){box(c,22,578,936,28,'#172f39e8',3);txt(c,s.notice,490,598,17,C.cream,'sans','center');}
 }
 if(s.shot==='ledger'){
  box(c,42,350,428,103,'#122d36f2',7,'#a4b799');
  txt(c,'CAMPAIGN LEDGER · ALL ROOFS CLEAR',64,378,17,C.teal,'bold');
  txt(c,'GHOST +750',64,417,34,C.cream,'bold');
  txt(c,'SCORE  '+(s.campaign.score+s.roofScore),64,444,22,C.gold,'mono');
  ledgerGrid(c);
 }
 if(s.shot==='recovery'){
  box(c,520,154,424,102,'#122d36f2',7,'#e39b81');
  txt(c,'88%',542,207,45,C.red,'bold');
  txt(c,'EYE · RECOVERING',660,193,20,C.cream,'bold');
  txt(c,'LOS BROKEN — METER FALLING',542,238,20,C.teal,'bold');
 }
 if(s.phase==='start')start(c,s);if(s.phase==='clear')clear(c,s);if(s.phase==='map')map(c,s);if(s.phase==='pause')pause(c,s);if(s.phase==='caught')caught(c,s);if(s.phase==='win')win(c,s);
}
