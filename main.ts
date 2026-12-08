// Quote the Launch — make.fun entrypoint.
//
// The entry is the X post itself (see POST.json). All this program does is
// carry that file from the bot directory into the output directory, where
// the bounty gate reads it. It uses only the Node standard library.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

function envDir(name, fallback) {
  const value = process.env[name];
  return value !== undefined && value !== '' ? value : fallback;
}

const sourceDir = envDir('MAKEFUN_BOT_DIR', '/bot');
const targetDir = envDir('MAKEFUN_OUTPUT_DIR', '/output');

const sourcePath = resolve(sourceDir, 'POST.json');
const targetPath = resolve(targetDir, 'POST.json');

mkdirSync(targetDir, { recursive: true });

const payload = readFileSync(sourcePath);

// The gate only accepts a real post address, so refuse to hand over a
// placeholder or malformed file instead of copying it silently.
let post;
try {
  post = JSON.parse(payload.toString('utf8'));
} catch {
  console.error(`POST.json in ${sourceDir} is not valid JSON`);
  process.exit(1);
}
if (typeof post !== 'object' || post === null || typeof post.url !== 'string' || !post.url.startsWith('https://x.com/')) {
  console.error(`POST.json in ${sourceDir} does not name an X post URL`);
  process.exit(1);
}

writeFileSync(targetPath, payload);
console.log(`Wrote ${targetPath} for ${post.url}`);
