import { createServer } from 'node:http';
import { readFileSync,statSync } from 'node:fs';
import { resolve,extname,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('./game/',import.meta.url));
const args=process.argv.slice(2),at=args.indexOf('--port');
const port=at>=0?Number(args[at+1]):8080;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg'};
createServer((req,res)=>{
 try{
  const name=decodeURIComponent(new URL(req.url??'/','http://localhost').pathname);
  const path=resolve(root,'.'+(name.endsWith('/')?name+'index.html':name));
  if(!path.startsWith(resolve(root)+sep)||!statSync(path).isFile()){res.writeHead(404).end('Not found');return;}
  res.writeHead(200,{'Content-Type':(mime[extname(path)]??'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-store'});res.end(readFileSync(path));
 }catch{res.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Play LAUNDRY WIND at http://localhost:'+port));
