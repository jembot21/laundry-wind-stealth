import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const payload = ['game', 'screenshots'];
const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

function packageEntry() {
  if (outputRoot === resolve(entryRoot)) {
    throw new Error('Output must differ from the entry directory.');
  }

  mkdirSync(outputRoot, { recursive: true });
  for (const directory of payload) {
    cpSync(join(entryRoot, directory), join(outputRoot, directory), { recursive: true });
  }

  const dossier = buildDossier(outputRoot, limits);
  writeFileSync(join(outputRoot, 'dossier.json'), dossier, { mode: 0o644 });
}

packageEntry();
console.log('LAUNDRY WIND packaged: game/, four screenshots, dossier.json.');
