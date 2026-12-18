import { LEVELS } from './levels.js';
import { createPlayer,movePlayer } from './player-physics.js';
import { createGuards,updateGuards,makeNoise } from './guards-ai.js';
import { windState } from './wind-laundry.js';
import { useGadgets,updateGadgets } from './gadgets.js';
import { TownAudio } from './audio.js';
import { renderTown } from './render-town.js';
import { drawHUD,mapHit } from './hud-panels.js';
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');
const audio=new TownAudio(),input={keys:new Set(),pressed:new Set(),click:false,aim:{x:650,y:520}};
let campaign={score:0,lives:3,cleared:Array(12).fill(false)},state;
try{const saved=JSON.parse(localStorage.getItem('laundry-wind-v1'));if(saved&&Array.isArray(saved.cleared)&&saved.cleared.length===12)campaign.cleared=saved.cleared;}catch{}
function save(){try{localStorage.setItem('laundry-wind-v1',JSON.stringify({cleared:campaign.cleared}));}catch{}}
function loadRoof(index,phase='play'){
 const level=LEVELS[index];
 state={index,level,phase,previous:'play',mapIndex:index,player:createPlayer(level.spawn),guards:createGuards(level),loot:level.loot.map(l=>({...l})),time:0,windOffset:8,wind:windState(0,8),eye:0,ghost:true,hidden:true,alarmed:false,roofScore:0,inventory:{pebble:5,smoke:2,whistle:2,socks:1},socks:0,smokes:[],pebbles:[],noises:[],lastLure:null,camera:0,why:'Hard cover is safe. Limp laundry is transparent.',notice:'E to take the brass bell. The exit needs every delivery.',noticeTimer:6,ledger:{time:0},lastTick:0,caught:false,fell:false,campaign,audio};
 input.keys.clear();input.pressed.clear();input.click=false;
}
function newCampaign(){campaign={score:0,lives:3,cleared:Array(12).fill(false)};loadRoof(0);}
function complete(){
 state.ledger.time=Math.max(0,Math.round((state.level.par-state.time)*12));
 campaign.score+=state.roofScore+state.ledger.time+(state.ghost?750:0);state.roofScore=0;campaign.cleared[state.index]=true;save();state.phase='clear';audio.play('success');
}
function noise(x,y,r,label){makeNoise(state,x,y,r,label);}
function interact(){
 const p=state.player;
 const item=state.loot.find(l=>!l.taken&&Math.abs(l.x-p.x)<59&&Math.abs(l.y-p.y)<101);
 if(item){item.taken=true;state.roofScore+=250;audio.play('bell');state.notice='One small chime. One more reason to stay unseen.';state.noticeTimer=2.5;return;}
 if(Math.abs(p.x-state.level.exit[0])<59&&Math.abs(p.y-state.level.exit[1])<59){
  if(!state.loot.every(l=>l.taken)){state.notice='The window waits. Collect every bell and parcel first.';state.noticeTimer=3;}
  else if(state.eye>.2||state.guards.some(g=>g.mode==='chase')){state.notice='Someone is watching. Break sight and let suspicion drain.';state.noticeTimer=3;}
  else complete();
 }
}
function mapToggle(){if(state.phase==='map'){state.phase=state.previous;return;}state.previous=state.phase;state.mapIndex=state.index;state.phase='map';}
function action(code){
 if(code==='KeyV'){audio.toggle();return;}
 if(code==='KeyM'){mapToggle();return;}
 if(state.phase==='map'){
  if(code==='ArrowLeft'||code==='KeyA')state.mapIndex=(state.mapIndex+11)%12;
  if(code==='ArrowRight'||code==='KeyD')state.mapIndex=(state.mapIndex+1)%12;
  if(code==='Enter')loadRoof(state.mapIndex);
  if(code==='Escape')state.phase=state.previous;return;
 }
 if(code==='KeyR'){loadRoof(state.index);return;}
 if(state.phase==='start'&&(code==='Enter'||code==='Space')){loadRoof(0);return;}
 if(state.phase==='clear'&&code==='Enter'){if(state.index===11)state.phase='win';else loadRoof(state.index+1);return;}
 if(state.phase==='win'&&code==='Enter'){newCampaign();return;}
 if(state.phase==='caught'&&code==='Enter'){if(campaign.lives>0)loadRoof(state.index);else newCampaign();return;}
 if(code==='KeyP'||code==='Escape'||state.phase==='pause'&&code==='Enter'){
  if(state.phase==='play'){state.phase='pause';input.keys.clear();}else if(state.phase==='pause')state.phase='play';return;
 }
}
window.addEventListener('keydown',e=>{
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();audio.start();
 if(!e.repeat){action(e.code);input.pressed.add(e.code);}input.keys.add(e.code);
});
window.addEventListener('keyup',e=>input.keys.delete(e.code));
window.addEventListener('blur',()=>{input.keys.clear();if(state.phase==='play'&&!state.shot)state.phase='pause';});
canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();input.aim={x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height};});
canvas.addEventListener('pointerdown',e=>{
 audio.start();canvas.focus();const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1280/r.width,y=(e.clientY-r.top)*720/r.height;input.aim={x,y};
 if(state.phase==='map'){const i=mapHit(x,y);if(i>=0)loadRoof(i);return;}
 if(state.phase==='start'&&y>510&&y<580){loadRoof(0);return;}
 if(state.phase==='clear'&&y>530){action('Enter');return;}
 if(state.phase==='caught'&&y>440){action('Enter');return;}
 if(state.phase==='pause'){state.phase='play';return;}
 if(state.phase==='win'){newCampaign();return;}
 if(state.phase==='play'&&x<982&&y>179&&y<618)input.click=true;
});
function tick(dt){
 if(state.phase!=='play')return;
 state.time+=dt;state.wind=windState(state.time,state.windOffset);state.noticeTimer=Math.max(0,state.noticeTimer-dt);
 movePlayer(state,input,dt,noise,audio);useGadgets(state,input,noise,audio);state.wind=windState(state.time,state.windOffset);updateGadgets(state,dt,noise);updateGuards(state,dt,audio);
 if(input.pressed.has('KeyE'))interact();
 if(state.caught||state.fell){campaign.lives=Math.max(0,campaign.lives-1);state.phase='caught';audio.play('caught');}
 const target=Math.max(0,Math.min(state.level.width-982,state.player.x-400));state.camera+=(target-state.camera)*Math.min(1,dt*6);
 audio.update(state);
}
// Explicit film modes stage the REAL simulation data; the renderer has no mock scenes.
// They freeze the clock for reproducible documentation and never run during ordinary play.
function stage(mode){
 const index={cover:0,lure:4,recovery:8,boss:11,ledger:11,start:0,caught:2,gameover:2,win:11,map:4,pause:0}[mode]??0;
 loadRoof(index);state.shot=mode;state.time=mode==='ledger'||mode==='boss'?61.8:mode==='recovery'?28.6:18.4;state.windOffset=mode==='recovery'?8:12.3;state.wind=windState(state.time,state.windOffset);state.noticeTimer=0;
 if(mode==='cover'){
  // A film-only arrangement of the same roofs, cover and patrol types.
  // The courier is crossing the near sheet while one left cone stays unobstructed.
  state.level={...state.level,covers:[{kind:'chimney',x:105,y:434,w:62,h:96},{kind:'crate',x:612,y:482,w:48,h:48},{kind:'crate',x:850,y:453,w:52,h:42}],
   lines:[{x:214,y:292,w:108,len:224,color:'#e5cfac'},{x:455,y:278,w:126,len:246,color:'#d8b6a4'}]};
  Object.assign(state.player,{x:520,y:530,crouch:true,dir:1});state.loot[0].taken=true;Object.assign(state.loot[1],{x:640,y:469});state.roofScore=250;
  Object.assign(state.guards[0],{x:338,y:530,dir:1,suspicion:.12,mode:'patrol'});
  Object.assign(state.guards[1],{x:748,y:530,dir:-1,suspicion:.08,mode:'patrol'});
  state.guards.push({...state.guards[0],kind:'lantern',x:850,y:530,dir:-1,a:805,b:900,suspicion:.1,mode:'patrol'});
  state.eye=.12;state.camera=0;state.why='Three patrol cones. The gust lifts the sheet into cover.';state.hidden=true;
 }
 if(mode==='lure'){
  state.loot[0].taken=true;state.roofScore=250;
  Object.assign(state.player,{x:295,y:535,sneak:true,dir:1,vx:55});state.guards[0].x=620;state.guards[0].mode='investigate';state.guards[0].target=680;state.guards[0].dir=1;
  state.guards[1].x=903;state.guards[1].mode='investigate';state.guards[1].target=681;state.guards[1].dir=-1;
  state.lastLure={ox:295,oy:483,tx:681,ty:520,x:618,y:424,t:.8,life:2};state.inventory.pebble=4;
  state.windOffset=6;state.wind=windState(state.time,state.windOffset);state.why='Pebble lure: lantern and hound turn away. Sneaking makes no noise.';
 }
 if(mode==='recovery'){
  state.loot[0].taken=true;state.roofScore=250;
  Object.assign(state.player,{x:425,y:510,crouch:false,dir:1});state.camera=210;
  Object.assign(state.guards[0],{kind:'lantern',x:795,y:555,dir:-1,suspicion:.93,mode:'chase'});
  Object.assign(state.guards[1],{x:1065,y:555,dir:-1,suspicion:.72,mode:'investigate'});state.guards[2].dir=-1;
  state.eye=.88;state.ghost=false;state.hidden=true;state.alarmed=true;state.smokes=[{x:575,y:451,radius:83,life:5}];state.inventory.smoke=1;state.why='Smoke breaks the captain’s line of sight; suspicion is falling.';
 }
 if(mode==='boss'){
  Object.assign(state.player,{x:260,y:540,crouch:false,dir:1});state.loot.forEach(l=>l.taken=true);state.roofScore=750;state.campaign.score=21340;state.campaign.cleared.fill(true);
  Object.assign(state.guards[0],{x:470,y:540,dir:-1,suspicion:.18,mode:'patrol'});
  Object.assign(state.guards[1],{x:965,y:500,dir:-1,suspicion:.12,mode:'patrol'});
  state.guards.push({...state.guards[0],kind:'lantern',x:635,y:540,dir:-1,a:600,b:690,suspicion:.16,mode:'patrol'});
  state.guards.push({...state.guards[0],kind:'hound',x:785,y:500,dir:-1,a:735,b:820,suspicion:.12,mode:'patrol'});
  state.eye=.08;state.ghost=true;state.windOffset=8;state.wind=windState(state.time,state.windOffset);state.why='The Bell-captain guards the last window at daybreak.';
 }
 if(mode==='ledger'){
  Object.assign(state.player,{x:918,y:500,crouch:false});state.loot.forEach(l=>l.taken=true);state.phase='play';state.ledger.time=338;state.roofScore=250;campaign.score=21840;campaign.cleared.fill(true);state.guards[1].x=817;state.guards[1].dir=-1;state.why='All twelve deliveries complete. Ghost bonus preserved.';state.ghost=true;
 }
 if(mode==='start')state.phase='start';if(mode==='caught'||mode==='gameover'){state.phase='caught';campaign.lives=mode==='caught'?2:0;}if(mode==='win'){state.phase='win';state.loot.forEach(l=>l.taken=true);campaign.cleared.fill(true);campaign.score=21840;}if(mode==='map'){state.previous='play';state.mapIndex=7;state.phase='map';}if(mode==='pause')state.phase='pause';
}
loadRoof(0,'start');const query=new URLSearchParams(location.search),film=query.get('shot');if(film)stage(film);
Object.defineProperty(window,'laundry',{value:Object.freeze({snapshot:()=>({phase:state.phase,roof:state.index+1,name:state.level.name,player:{...state.player},eye:state.eye,hidden:state.hidden,ghost:state.ghost,wind:{...state.wind},inventory:{...state.inventory},lives:campaign.lives,time:state.time,score:campaign.score+state.roofScore,loot:state.loot.map(l=>({...l})),guards:state.guards.map(g=>({kind:g.kind,x:g.x,y:g.y,dir:g.dir,suspicion:g.suspicion,mode:g.mode,visible:g.visible})),smokes:state.smokes.length,pebbles:state.pebbles.length,shot:state.shot??null})})});
let last=performance.now(),acc=0;
function frame(now){
 const elapsed=Math.min(.1,(now-last)/1000);last=now;
 if(!film){acc+=elapsed;while(acc>=1/120){tick(1/120);acc-=1/120;input.pressed.clear();input.click=false;}}
 ctx.clearRect(0,0,1280,720);renderTown(ctx,state);drawHUD(ctx,state);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
