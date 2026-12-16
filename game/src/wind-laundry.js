export function windState(time,early=0){
 const phase=(time+early)%14;
 const strength=phase<6?Math.sin(Math.PI*phase/6)**.65:0;
 return {phase,strength,gusting:strength>.26,next:phase<6?0:14-phase,remaining:Math.max(0,6-phase)};
}
export function sheetRect(line,wind,time=0){
 const s=wind.strength;
 return {x:line.x+Math.sin(time*1.7+line.x)*9*s,y:line.y+10,w:s>.26?line.w*(.78+.22*s):12,h:line.len-10};
}
export function callWind(state){
 if(state.inventory.whistle<=0)return false;
 state.inventory.whistle--;state.windOffset+=14-((state.time+state.windOffset)%14)+1;
 state.notice='A borrowed breath. The sheets are lifting.';state.noticeTimer=3;
 return true;
}
