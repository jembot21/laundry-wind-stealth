import { cpSync,mkdirSync,writeFileSync } from 'node:fs';
import { join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// A pure packaging step: no timestamps, random identifiers or environment in the dossier.
const source=fileURLToPath(new URL('.',import.meta.url));
const destination=resolve(process.env.MAKEFUN_OUTPUT_DIR??'/output');
if(destination===resolve(source))throw new Error('Output must differ from the entry directory.');
mkdirSync(destination,{recursive:true});
for(const name of ['game','screenshots'])cpSync(join(source,name),join(destination,name),{recursive:true});
const dossier=buildDossier(destination,{text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000});
writeFileSync(join(destination,'dossier.json'),dossier,{mode:0o644});
console.log('LAUNDRY WIND packaged: game/, four screenshots, dossier.json.');
