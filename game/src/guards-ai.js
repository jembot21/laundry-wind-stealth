import { KINDS } from './levels.js';
import { obstacles,sees } from './vision-cones.js';
export function createGuards(level){return level.guards.map((g,i)=>({...g,suspicion:0,mode:'patrol',wait:i*.37,target:g.x,investigate:0,lastSeen:g.x,step:0,visible:false}));}
export function makeNoise(state,x,y,radius,label){
 if((state.wind.gusting||state.socks>0)&&label!=='pebble')return;
 state.noises.push({x,y,radius,life:1,label});
 for(const g of state.guards){
  const hearing=g.kind==='hound'?1.65:1;
  if(Math.hypot(g.x-x,g.y-y)<radius*hearing&&g.mode!=='chase'){
   g.target=Math.max(g.a,Math.min(g.b,x));g.investigate=4.3;g.mode='investigate';g.dir=x>g.x?1:-1;
   state.notice=label==='pebble'?'Pebble heard. Take the other way.':'Someone heard '+label+'.';state.noticeTimer=2;
  }
 }
}
export function updateGuards(state,dt,audio){
 const blocks=obstacles(state),p=state.player;let max=0,seen=false;
 for(const g of state.guards){
  const k=KINDS[g.kind];g.visible=sees(g,p,state,blocks);
  if(g.visible){
   seen=true;const near=1-Math.min(1,Math.abs(g.x-p.x)/k.range);
   g.suspicion=Math.min(1,g.suspicion+dt*k.rate*(p.crouch?.5:1)*(1+near*.8));g.lastSeen=p.x;
   if(g.suspicion>.23){state.ghost=false;if(g.mode!=='chase'){g.mode='investigate';g.investigate=3;g.target=p.x;}}
   state.why=(p.crouch?'Low profile, but still in ':'Upright in ')+k.name.toLowerCase()+"’s cone.";
   if(g.kind==='lantern')state.why='Lantern light + an exposed crossing.';
  }else{
   g.suspicion=Math.max(0,g.suspicion-dt*(g.mode==='chase'?.13:.22));
  }
  if(g.suspicion>=1&&g.mode!=='chase'){
   g.mode='chase';state.ghost=false;state.alarmed=true;audio.play('alarm');
   if(g.kind==='captain')for(const other of state.guards){other.mode='investigate';other.target=p.x;other.investigate=5;}
   g.mode='chase';
  }
  if(g.mode==='chase'){
   g.target=g.visible?p.x:g.lastSeen;
   if(!g.visible&&g.suspicion<.28){g.mode='investigate';g.investigate=2.5;}
  }
  let speed=k.speed;
  if(g.mode==='chase')speed=Math.max(70,speed*2.05);
  if(g.mode==='investigate'){
   g.investigate-=dt;
   if(g.investigate<=0&&g.suspicion<.15){g.mode='patrol';g.wait=.6;}
   else if(Math.abs(g.x-g.target)>9){g.dir=g.target>g.x?1:-1;speed=k.speed*1.2;}
   else{speed=0;g.wait-=dt;if(g.wait<=0){g.dir*=-1;g.wait=1.2;}}
  }
  if(g.mode==='patrol'){
   if(g.wait>0){g.wait-=dt;speed=0;}
   else if(g.x<=g.a||g.x>=g.b){g.dir=g.x<=g.a?1:-1;g.wait=1.15+(g.kind==='hound'?1:0);speed=0;}
  }
  if(g.kind==='sentry')speed=0;
  if(g.mode==='chase'&&Math.abs(g.target-g.x)>4)g.dir=g.target>g.x?1:-1;
  g.x=Math.max(g.a,Math.min(g.b,g.x+g.dir*speed*dt));g.step+=dt*speed/32;
  if(speed>0&&Math.floor(g.step)!==Math.floor(g.step-dt*speed/32))audio.play('guard',Math.max(0,1-Math.abs(g.x-p.x)/620)*.48,(g.x-p.x)/650);
  if(g.mode==='chase'&&g.visible&&Math.abs(g.x-p.x)<30&&Math.abs(g.y-p.y)<48)state.caught=true;
  max=Math.max(max,g.suspicion);
 }
 state.eye=max;state.hidden=!seen;
 if(!seen&&max>.05)state.why='Line of sight broken. Stay hidden; the eye is draining.';
 if(!seen&&max<=.05)state.why=state.wind.gusting?'Sheets are solid cover. The wind masks your steps.':'Hard cover is safe. Limp laundry is transparent.';
 const tick=Math.floor(state.time*(2+max*7));if(max>.25&&tick!==state.lastTick){audio.play('suspicion',max);state.lastTick=tick;}
}
