import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// Start a local static server directly, without a shell or interpolated commands.
// Tests own their child so capture/verification also work without a manual server.
export async function testServer(){
 try{const response=await fetch('http://127.0.0.1:8080/');if(response.ok&&(await response.text()).includes('LAUNDRY WIND'))return ()=>{};}catch{}
 const child=spawn(process.execPath,[fileURLToPath(new URL('./serve.ts',import.meta.url))],{stdio:['ignore','pipe','pipe']});
 const stop=()=>child.kill();process.once('exit',stop);
 await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{stop();reject(new Error('Local game server did not start.'));},5000);
  child.stdout.once('data',()=>{clearTimeout(timer);resolve();});
  child.once('error',error=>{clearTimeout(timer);reject(error);});
  child.once('exit',code=>{if(code){clearTimeout(timer);reject(new Error('Server exited '+code));}});
 });
 return stop;
}
