export const C={ink:'#132c34',deep:'#101f2a',cream:'#f4e7c6',muted:'#b9c2b7',teal:'#75d6c5',gold:'#ffc777',red:'#ff786a'};
export function box(c,x,y,w,h,fill,r=0,stroke=null){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}}
export function txt(c,s,x,y,size=18,color=C.cream,font='sans',align='left'){
 c.font=(font==='serif'?'':font==='bold'?'bold ':'')+size+'px '+(font==='serif'?'Georgia,serif':font==='mono'?'"Courier New",monospace':'"Trebuchet MS",Arial,sans-serif');c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y);c.textAlign='left';
}
export function stroke(c,points,color,width=2){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke();}
export function poly(c,points,fill,outline=null,width=2){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke();}}
export function circle(c,x,y,r,fill,outline=null){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=2;c.stroke();}}
export function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};}
export function bellIcon(c,x,y,s=1,color=C.gold){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=color;c.strokeStyle='#5a4032';c.lineWidth=2;c.beginPath();c.moveTo(-12,8);c.quadraticCurveTo(-7,1,-7,-8);c.quadraticCurveTo(0,-18,7,-8);c.quadraticCurveTo(7,1,12,8);c.closePath();c.fill();c.stroke();stroke(c,[[-13,9],[13,9]],color,4);circle(c,0,14,3,color);circle(c,0,-16,3,color);c.restore();}
export function wrap(c,s,x,y,width,size=17,color=C.cream,line=23){c.font=size+'px "Trebuchet MS",Arial,sans-serif';let row='';for(const word of s.split(' ')){const next=row?row+' '+word:word;if(c.measureText(next).width>width&&row){txt(c,row,x,y,size,color);y+=line;row=word;}else row=next;}txt(c,row,x,y,size,color);return y+line;}
