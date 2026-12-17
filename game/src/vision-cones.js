import { KINDS } from './levels.js';
import { sheetRect } from './wind-laundry.js';
export const VIEW={x:0,y:112,w:1280,h:506};
export function obstacles(state){
 const a=state.level.covers.map(c=>({...c,type:'hard cover'}));
 for(const roof of state.level.roofs)a.push({x:roof.x,y:roof.y+5,w:roof.w,h:500,type:'roof facade'});
 if(state.wind.gusting)for(const l of state.level.lines)a.push({...sheetRect(l,state.wind,state.time),type:'billowing sheet'});
 for(const s of state.smokes)a.push({x:s.x-s.radius,y:s.y-s.radius,w:s.radius*2,h:s.radius*2,type:'smoke'});
 return a;
}
// Slab intersection: the visual polygon and detection share this exact test.
export function rayRect(ox,oy,dx,dy,r){
 let near=0,far=Infinity;
 for(const [o,d,min,max] of [[ox,dx,r.x,r.x+r.w],[oy,dy,r.y,r.y+r.h]]){
  if(Math.abs(d)<.000001){if(o<min||o>max)return Infinity;continue;}
  let a=(min-o)/d,b=(max-o)/d;if(a>b)[a,b]=[b,a];near=Math.max(near,a);far=Math.min(far,b);
  if(far<near)return Infinity;
 }
 return far>0?Math.max(0,near):Infinity;
}
export function eye(g){return {x:g.x+g.dir*10,y:g.y-KINDS[g.kind].eye};}
export function angle(g,time){
 const sweep=g.kind==='sentry'?Math.sin(time*.65+g.x)*.3:0;
 return (g.dir===1?0:Math.PI)+sweep+(g.dir===1?.12:-.12);
}
function difference(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
export function sees(g,player,state,blocks){
 const e=eye(g),k=KINDS[g.kind];
 const tx=player.x,ty=player.y-(player.crouch?34:54),dx=tx-e.x,dy=ty-e.y,dist=Math.hypot(dx,dy);
 if(dist>k.range||Math.abs(difference(Math.atan2(dy,dx),angle(g,state.time)))>k.spread)return false;
 return !blocks.some(r=>rayRect(e.x,e.y,dx/dist,dy/dist,r)<dist-8);
}
export function conePoints(g,state,blocks){
 const e=eye(g),k=KINDS[g.kind],a=angle(g,state.time),points=[e];
 // The lit warning cone gives players a little more lead time than the exact spotting test.
 const range=k.range*1.35,spread=k.spread*(g.kind==='sentry'?1.55:g.kind==='lantern'?1.2:1.25);
 for(let i=0;i<=92;i++){
  const t=a-spread+i/92*spread*2,dx=Math.cos(t),dy=Math.sin(t);
  let d=range;for(const r of blocks)d=Math.min(d,rayRect(e.x,e.y,dx,dy,r));
  points.push({x:e.x+dx*d,y:e.y+dy*d});
 }
 return points;
}
