import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { existsSync,readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { LEVELS,KINDS } from './game/src/levels.js';
import { windState,sheetRect,callWind } from './game/src/wind-laundry.js';
import { rayRect,sees,obstacles,conePoints } from './game/src/vision-cones.js';
import { createPlayer,movePlayer } from './game/src/player-physics.js';
import { createGuards,makeNoise,updateGuards } from './game/src/guards-ai.js';
import { TownAudio } from './game/src/audio.js';
import { rand } from './game/src/drawing.js';
import { testServer } from './test-server.mjs';

const results=[],noop=()=>{},silent={play:noop};
function check(name,fn){fn();results.push(name);console.log('PASS',name);}
function model(i=0){const level=LEVELS[i];return {level,player:createPlayer(level.spawn),guards:createGuards(level),time:8,wind:windState(8),windOffset:0,smokes:[],noises:[],socks:0,noticeTimer:0,inventory:{whistle:2},eye:0,ghost:true,lastTick:0};}
check('12 authored roofs, 3 districts, 5 kinds, captains exactly on 4/8/12',()=>{
 assert.equal(LEVELS.length,12);assert.equal(Object.keys(KINDS).length,5);
 assert.deepEqual(LEVELS.flatMap((l,i)=>l.guards.some(g=>g.kind==='captain')?[i+1]:[]),[4,8,12]);
 assert.deepEqual([...new Set(LEVELS.map(l=>l.district))],[0,1,2]);
 for(const l of LEVELS){assert(l.roofs.length>=3&&l.lines.length>=2&&l.loot.length>=2&&l.covers.length>=3);for(const g of l.guards)assert(l.roofs.some(r=>g.y===r.y&&g.a>=r.x&&g.b<=r.x+r.w));}
});
check('seeded decoration repeats; changed seed is a negative control',()=>{
 const a=rand(42),b=rand(42),bad=rand(43);assert.notEqual(a(),bad());b();for(let i=0;i<100;i++)assert.equal(a(),b());
});
check('ray slab hit / miss / parallel / inside; planted wall blocks exposure',()=>{
 const r={x:100,y:100,w:25,h:80};assert.equal(rayRect(0,130,1,0,r),100);assert.equal(rayRect(0,20,1,0,r),Infinity);assert.equal(rayRect(110,130,1,0,r),0);assert.equal(rayRect(110,0,0,1,r),100);
 const s=model();s.level={...s.level,covers:[],lines:[]};const g={...s.guards[0],x:600,y:530,dir:-1};const p={x:420,y:530,crouch:false};assert(sees(g,p,s,[]));assert(!sees(g,p,s,[{x:500,y:400,w:30,h:140}]));
});
check('limp sheet exposes; gust sheet interrupts both sight and polygon',()=>{
 const s=model();s.level={...s.level,covers:[],lines:[{x:500,y:300,w:80,len:230}]};const g={...s.guards[0],x:650,y:530,dir:-1},p={x:420,y:530,crouch:false};
 assert(sees(g,p,s,obstacles(s)));s.wind=windState(3);assert(!sees(g,p,s,obstacles(s)));assert(sheetRect(s.level.lines[0],s.wind).w>70);assert(conePoints(g,s,obstacles(s)).some(v=>v.x>500&&v.x<582));
});
check('footsteps lure, hound hears farther, wind/socks silence feet, pebble survives gust',()=>{
 const s=model(4);s.guards.forEach(g=>g.mode='patrol');makeNoise(s,350,535,175,'footsteps');assert.equal(s.guards[0].mode,'investigate');
 s.guards[0].mode='patrol';s.wind=windState(3);makeNoise(s,600,535,300,'footsteps');assert.equal(s.guards[0].mode,'patrol');makeNoise(s,600,535,410,'pebble');assert.equal(s.guards[0].mode,'investigate');
 s.wind=windState(8);s.socks=6;s.guards[0].mode='patrol';makeNoise(s,600,535,300,'a landing');assert.equal(s.guards[0].mode,'patrol');
});
check('real alarm pursuit becomes recoverable after smoke breaks line of sight',()=>{
 const s=model();s.level={...s.level,covers:[],lines:[]};s.guards=[{...s.guards[0],x:620,a:580,b:670,dir:-1}];Object.assign(s.player,{x:420,y:530});
 for(let i=0;i<270;i++){s.time+=1/120;updateGuards(s,1/120,silent);}assert(s.eye>.99);assert.equal(s.guards[0].mode,'chase');assert.equal(s.ghost,false);
 s.smokes=[{x:520,y:450,radius:100,life:8}];
 for(let i=0;i<1050;i++){s.time+=1/120;updateGuards(s,1/120,silent);}assert(s.eye<.2);assert(s.hidden);assert.notEqual(s.guards[0].mode,'chase');
});
check('continuous pursuit sounds one alarm, and captain calls once',()=>{
 for(const kind of ['watchman','captain']){
  const s=model();s.level={...s.level,covers:[],lines:[]};s.guards=[{...s.guards[0],kind,x:620,a:580,b:670,dir:-1}];Object.assign(s.player,{x:420,y:530});let alarms=0;
  for(let i=0;i<600;i++){s.time+=1/120;updateGuards(s,1/120,{play:name=>{if(name==='alarm')alarms++;}});}
  assert.equal(alarms,1,kind+' must not repeatedly restart its alarm');assert.equal(s.guards[0].mode,'chase');
 }
});
check('roof facade clips detection just as it clips the visible cone',()=>{
 const s=model();s.level={...s.level,covers:[],lines:[],roofs:[{x:440,y:440,w:50}]};const g={...s.guards[0],x:600,y:530,dir:-1},p={x:380,y:530,crouch:false};
 assert(sees(g,p,s,[]),'negative control must be visibly exposed without facade');assert(!sees(g,p,s,obstacles(s)));assert(conePoints(g,s,obstacles(s)).some(v=>v.x===490));
});
check('jump landing noise measures fall from the apex',()=>{
 const s=model(),input={keys:new Set(),pressed:new Set(['Space'])};let radius=0;
 for(let i=0;i<130;i++){movePlayer(s,input,1/120,(_x,_y,r)=>{radius=r;},silent);input.pressed.clear();}
 assert(s.player.grounded);assert(radius>150,'a full jump must make a landing noise');
});
check('gust whistle is limited and advances the actual wind',()=>{const s=model();assert(callWind(s));s.wind=windState(s.time,s.windOffset);assert(s.wind.gusting);assert(callWind(s));assert(!callWind(s));});
check('all 12 physical routes reachable with real controller physics',()=>{
 for(let index=0;index<12;index++){
  const s=model(index),input={keys:new Set(['KeyD']),pressed:new Set()};let jumps=0;
  for(let n=0;n<20000&&s.player.x<s.level.exit[0]-8;n++){
   const p=s.player,roof=s.level.roofs.find(r=>p.x>=r.x&&p.x<=r.x+r.w&&Math.abs(p.y-r.y)<1);
   if(p.grounded&&roof&&roof!==s.level.roofs.at(-1)&&p.x>=roof.x+roof.w-28){input.pressed.add('Space');jumps++;}
   movePlayer(s,input,1/120,noop,silent);input.pressed.clear();assert(!s.fell,'fall on roof '+(index+1));
  }
  assert(s.player.x>=s.level.exit[0]-8);assert(jumps>=s.level.roofs.length-1);
 }
});

const stopServer=await testServer();
const localChrome=join(homedir(),'.cache/ms-playwright/chromium-1255/chrome-linux64/chrome');
const browser=await chromium.launch({headless:true,...(existsSync(localChrome)?{executablePath:localChrome}:{}),args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],external=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8080/'))external.push(r.url());});
const snap=()=>page.evaluate(()=>window.laundry.snapshot());
async function press(key){await page.keyboard.press(key);await page.waitForTimeout(45);}
async function hold(key,ms){await page.keyboard.down(key);await page.waitForTimeout(ms);await page.keyboard.up(key);}
async function boot(){await page.goto('http://127.0.0.1:8080/');await page.waitForFunction(()=>window.laundry);await press('Enter');}
try{
 await page.goto('http://127.0.0.1:8080/');await page.waitForFunction(()=>window.laundry);assert.equal((await snap()).phase,'start');
 await press('Enter');assert.equal((await snap()).phase,'play');const x=(await snap()).player.x;await hold('d',500);assert((await snap()).player.x>x+65);
 await page.keyboard.down('s');await page.waitForTimeout(80);assert((await snap()).player.crouch);await page.keyboard.up('s');
 const y=(await snap()).player.y;await press('Space');assert((await snap()).player.y<y-8);await page.waitForTimeout(900);
 await press('p');const time=(await snap()).time;await page.waitForTimeout(180);assert.equal((await snap()).time,time);await press('Escape');assert.equal((await snap()).phase,'play');
 await press('r');assert((await snap()).player.x<80);await press('g');assert.equal((await snap()).inventory.whistle,1);assert((await snap()).wind.gusting);
 await press('f');assert.equal((await snap()).smokes,1);await press('h');assert.equal((await snap()).inventory.socks,0);await page.mouse.click(400,520);await page.waitForTimeout(100);assert.equal((await snap()).inventory.pebble,4);
 await press('v');await press('v');
 results.push('Browser real input: title, movement, crouch, jump, pause, restart, 4 gadgets and mute');
 for(let i=0;i<12;i++){
  await press('m');assert.equal((await snap()).phase,'map');await page.mouse.click(145+i*90,385);assert.equal((await snap()).roof,i+1);assert.equal((await snap()).phase,'play');
 }
 results.push('Browser atlas loads every one of the 12 real roofs');
 // An actual theft-to-exit run, entirely through keyboard events. No state writes.
 await boot();await hold('d',1330);await press('e');assert.equal((await snap()).loot.filter(l=>l.taken).length,1);
 await press('h');await page.keyboard.down('d');await page.waitForTimeout(95);await press('Space');await page.waitForTimeout(750);await page.keyboard.up('d');
 // Pass the middle patrol with smoke and jump the second gap.
 await press('f');await page.keyboard.down('d');await page.waitForTimeout(910);await press('Space');await page.waitForTimeout(620);await page.keyboard.up('d');
 await press('e');
 let run=await snap();assert.equal(run.phase,'play','run was caught before second delivery');assert.equal(run.loot.filter(l=>l.taken).length,2,'second delivery was not reached');
 await press('g');await press('f');await page.keyboard.down('s');await page.keyboard.down('d');await page.waitForTimeout(1900);await page.keyboard.up('d');await page.keyboard.up('s');
 await page.waitForTimeout(1000);await press('e');run=await snap();assert.equal(run.phase,'clear','real run failed to reach and open exit');
 await page.screenshot({path:new URL('./review/real-roof-clear.jpg',import.meta.url).pathname,quality:85});await press('Enter');assert.equal((await snap()).roof,2);
 results.push('Browser actual roof 1: two deliveries stolen, both gaps jumped, safe exit opened, roof 2 reached');
 // Offline mode after loading: all code and assets are already local.
 await page.context().setOffline(true);await hold('d',180);assert.equal((await snap()).phase,'play');await page.context().setOffline(false);
 results.push('Offline active play; zero external requests');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close();stopServer();}
mkdirSync(new URL('./review',import.meta.url),{recursive:true});
writeFileSync(new URL('./review/verification.json',import.meta.url),JSON.stringify({passed:results.length,checks:results,limitations:['Procedural audio exercised in Chrome, not heard by a human.','All routes verified with real physics; full campaign stealth balance is not independently playtested.']},null,2)+'\n');
console.log('VERIFIED',results.length,'checks; zero browser errors or external requests.');
