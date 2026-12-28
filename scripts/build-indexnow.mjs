// Serves the IndexNow key file.
//
// IndexNow proves a site owns its key by serving it at a URL whose name IS the
// key: https://elguichet.com/<key>.txt, containing that same key. Nothing here
// is secret — the file is public by design — so the key lives in the repo
// rather than in an environment variable, and stays the same across builds.
// Rotating it means editing content/indexnow-key.txt; the old file is removed
// on the next build so a retired key stops answering.
import { readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = join(root, 'content', 'indexnow-key.txt');
const publicDir = join(root, 'public');

if (!existsSync(keyFile)) {
  console.log('indexnow: pas de clé dans content/indexnow-key.txt, rien à servir');
  process.exit(0);
}

const key = readFileSync(keyFile, 'utf8').trim();
// IndexNow accepts 8 to 128 characters, letters, digits and hyphens only.
if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  throw new Error(`indexnow: clé invalide dans content/indexnow-key.txt (${key.length} caractères)`);
}

// A key file is one whose content is exactly its own name: that is the whole
// IndexNow convention, and it is precise enough to not touch anything else in
// public/ — the Google verification file is .html and never matches.
for (const name of readdirSync(publicDir)) {
  if (!name.endsWith('.txt') || name === `${key}.txt`) continue;
  const path = join(publicDir, name);
  if (readFileSync(path, 'utf8').trim() === name.slice(0, -4)) {
    rmSync(path);
    console.log(`indexnow: ancienne clé ${name} retirée`);
  }
}

writeFileSync(join(publicDir, `${key}.txt`), `${key}\n`, 'utf8');
console.log(`indexnow: clé servie à /${key}.txt`);
