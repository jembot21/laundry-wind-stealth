import { chromium } from 'playwright';
import { readFileSync,mkdirSync,statSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { testServer } from './test-server.mjs';
const stopServer=await testServer();
const root=fileURLToPath(new URL('.',import.meta.url));
const policy='/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt';
const args=['--no-sandbox'];
if(existsSync(policy))args.push('--hatch-webgl-allowed-domains-file='+policy,'--hatch-webgl-allowed-domains-sha256='+createHash('sha256').update(readFileSync(policy)).digest('hex'));
const localChrome=join(homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const browser=await chromium.launch({headless:true,...(existsSync(localChrome)?{executablePath:localChrome}:{executablePath:'/opt/meta-chromium/chrome'}),args});
const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
const failures=[];page.on('pageerror',e=>failures.push(String(e)));const shots=JSON.parse(readFileSync(new URL('./shots.json',import.meta.url),'utf8'));
const destination=process.argv[2]??root+'screenshots';mkdirSync(destination,{recursive:true});
for(const shot of shots){
 await page.goto('http://127.0.0.1:8080/'+shot.query);await page.waitForFunction(()=>window.laundry);await page.waitForTimeout(180);
 await page.screenshot({path:destination+'/'+shot.name,type:'jpeg',quality:88});
 const bytes=statSync(destination+'/'+shot.name).size;if(bytes>262144)throw new Error(shot.name+' exceeds 256 KiB');
 console.log(shot.name,bytes,await page.evaluate(()=>window.laundry.snapshot().phase));
}
for(const mode of ['start','map','caught','gameover','pause','win']){
 await page.goto('http://127.0.0.1:8080/?shot='+mode);await page.waitForTimeout(100);mkdirSync(root+'review',{recursive:true});await page.screenshot({path:root+'review/'+mode+'.jpg',quality:84});
}
await page.setViewportSize({width:768,height:432});await page.goto('http://127.0.0.1:8080/?shot=cover');await page.waitForTimeout(100);await page.screenshot({path:root+'review/cover-at-768.jpg',quality:88});
await browser.close();stopServer();if(failures.length)throw new Error(failures.join('\n'));
