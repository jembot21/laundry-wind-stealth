export function createPlayer(spawn){return {x:spawn[0],y:spawn[1],vx:0,vy:0,grounded:true,crouch:false,sneak:false,dir:1,step:0,fallStart:spawn[1],climbing:false};}
export function movePlayer(state,input,dt,noise,audio){
 const p=state.player,keys=input.keys;
 p.crouch=keys.has('KeyS')||keys.has('ArrowDown');p.sneak=keys.has('ShiftLeft')||keys.has('ShiftRight');
 const dir=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 const speed=p.crouch?80:p.sneak?94:190;p.vx=dir*speed;if(dir)p.dir=dir;
 const up=keys.has('KeyW')||keys.has('ArrowUp');
 const pipe=state.level.pipes.find(l=>Math.abs(l.x-p.x)<27&&p.y>=l.top-4&&p.y<=l.bottom+10);
 p.climbing=!!pipe&&up;
 if(p.climbing){p.x=pipe.x;p.vy=0;p.y=Math.max(pipe.top,p.y-122*dt);p.grounded=p.y===pipe.top;}
 else {
  if((input.pressed.has('Space')||input.pressed.has('KeyW')||input.pressed.has('ArrowUp'))&&p.grounded&&!p.crouch){p.vy=-505;p.grounded=false;p.fallStart=p.y;audio.play('jump');}
  const previous=p.y;p.x+=p.vx*dt;p.vy+=1260*dt;p.y+=p.vy*dt;p.grounded=false;p.fallStart=Math.min(p.fallStart,p.y);
  if(p.vy>=0)for(const r of state.level.roofs){
   if(p.x>r.x-4&&p.x<r.x+r.w+4&&previous<=r.y+1&&p.y>=r.y){
    p.y=r.y;p.vy=0;p.grounded=true;
    const drop=Math.max(0,r.y-p.fallStart);if(drop>23){noise(p.x,p.y,100+drop*.7,'a landing');audio.play('land');}
    p.fallStart=p.y;break;
   }
  }
 }
 p.x=Math.max(18,Math.min(state.level.width-18,p.x));
 if(p.grounded&&dir){p.step+=dt*(p.sneak||p.crouch?1.7:3.3);if(p.step>=1){p.step%=1;audio.play('foot',.45);if(!p.sneak&&!p.crouch)noise(p.x,p.y,105,'footsteps');}}
 if(p.y>760)state.fell=true;
}
