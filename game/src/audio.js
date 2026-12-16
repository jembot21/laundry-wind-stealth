// All sound is synthesized locally. Nothing is fetched, recorded or copyrighted.
export class TownAudio{
 constructor(){this.ctx=null;this.muted=false;this.nextAmbient=0;}
 start(){
  if(this.ctx){this.ctx.resume();return;}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  this.ctx=new A();this.master=this.ctx.createGain();this.master.gain.value=.22;this.master.connect(this.ctx.destination);
  const buffer=this.ctx.createBuffer(1,this.ctx.sampleRate*2,this.ctx.sampleRate),data=buffer.getChannelData(0);let seed=127;
  for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/2147483647*2-1)*.45;}
  const src=this.ctx.createBufferSource();src.buffer=buffer;src.loop=true;
  const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;
  this.wind=this.ctx.createGain();this.wind.gain.value=.04;src.connect(filter).connect(this.wind).connect(this.master);src.start();
 }
 toggle(){this.muted=!this.muted;if(this.master)this.master.gain.value=this.muted?0:.22;}
 tone(freq,duration,volume=.2,type='sine',pan=0,slide=1){
  if(!this.ctx)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner();
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,freq*slide),t+duration);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(volume,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+duration);
  p.pan.value=Math.max(-1,Math.min(1,pan));o.connect(g).connect(p).connect(this.master);o.start();o.stop(t+duration+.02);
 }
 play(name,v=1,pan=0){
  const t=(f,d,l=.2,w='sine',s=1)=>this.tone(f,d,l*v,w,pan,s);
  if(name==='bell'){t(783,.65,.25);t(1175,.8,.13);t(1568,.5,.07);}
  if(name==='foot'||name==='guard')t(name==='guard'?135:190,.06,.15,'triangle',.5);
  if(name==='land')t(83,.17,.26,'triangle',.6);
  if(name==='jump')t(240,.14,.12,'sine',1.6);
  if(name==='throw')t(580,.13,.1,'sine',.5);
  if(name==='suspicion')t(620+v*420,.055,.07,'sine');
  if(name==='alarm'){t(440,.5,.3,'triangle',1.8);t(660,.4,.18,'triangle');}
  if(name==='caught'){t(220,.6,.3,'triangle',.3);t(164,.6,.18,'sine',.5);}
  if(name==='success'){t(523,.5,.23);t(659,.7,.19);t(784,1,.14);}
  if(name==='whistle')t(1100,.45,.15,'sine',1.3);
  if(name==='smoke')t(100,.6,.2,'sawtooth',.3);
  if(name==='socks')t(480,.25,.12,'sine',1.5);
 }
 update(state){
  if(!this.ctx)return;this.wind.gain.setTargetAtTime(.035+state.wind.strength*.32,this.ctx.currentTime,.2);
  if(state.time>this.nextAmbient){this.nextAmbient=state.time+6;this.tone(160,.7,.028);if(state.wind.gusting)this.tone(76,.23,.12,'triangle');}
 }
}
