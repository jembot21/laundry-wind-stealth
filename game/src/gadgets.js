import { callWind } from './wind-laundry.js';
export function useGadgets(state,input,noise,audio){
 const p=state.player;
 if((input.pressed.has('KeyJ')||input.click)&&state.inventory.pebble>0){
  state.inventory.pebble--;const target=input.aim.x+state.camera;
  const tx=Math.max(p.x-440,Math.min(p.x+440,target));
  state.pebbles.push({x:p.x,y:p.y-50,ox:p.x,oy:p.y-50,tx,ty:input.aim.y,t:0});audio.play('throw');
 }
 if(input.pressed.has('KeyF')&&state.inventory.smoke>0){state.inventory.smoke--;state.smokes.push({x:p.x,y:p.y-49,radius:94,life:6});audio.play('smoke');state.notice='Smoke cuts every cone. Move, then hide.';state.noticeTimer=3;}
 if(input.pressed.has('KeyG')&&callWind(state))audio.play('whistle');
 if(input.pressed.has('KeyH')&&state.inventory.socks>0){state.inventory.socks--;state.socks=6;audio.play('socks');state.notice='Soft socks: six seconds of silence.';state.noticeTimer=3;}
}
export function updateGadgets(state,dt,noise){
 state.socks=Math.max(0,state.socks-dt);
 for(const s of state.smokes)s.life-=dt;state.smokes=state.smokes.filter(s=>s.life>0);
 for(const n of state.noises)n.life-=dt;state.noises=state.noises.filter(n=>n.life>0);
 for(const p of state.pebbles){p.t+=dt*1.6;const t=Math.min(1,p.t);p.x=p.ox+(p.tx-p.ox)*t;p.y=p.oy+(p.ty-p.oy)*t-Math.sin(t*Math.PI)*140;
  if(p.t>=1){noise(p.tx,p.ty,410,'pebble');state.lastLure={...p,life:2};}
 }
 state.pebbles=state.pebbles.filter(p=>p.t<1);if(state.lastLure)state.lastLure.life-=dt;
}
