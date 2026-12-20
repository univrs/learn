#!/usr/bin/env node
// Copy the browser DOL compiler and VUDO host from a pinned vudo.univrs.io
// commit into src/vendor/vudo/, with checksums.
//
//   npm run dol:sync -- --from ../vudo.univrs.io --commit origin/main
//   npm run dol:check
//
// Files come from the committed tree, never from the checkout's working files.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = new URL('../src/vendor/vudo/', import.meta.url);
const LOCK = new URL('lock.json', OUT);
const FILES = {
  'dol_wasm.js': 'public/wasm/dol_wasm.js',
  'dol_wasm.d.ts': 'public/wasm/dol_wasm.d.ts',
  'dol_wasm_bg.wasm': 'public/wasm/dol_wasm_bg.wasm',
  'build-info.json': 'public/wasm/build-info.json',
  'vudo-host.ts': 'src/lib/vudo-host.ts',
};
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : process.argv[i + 1]; };

if (process.argv.includes('--check')) {
  const lock = JSON.parse(readFileSync(LOCK, 'utf8'));
  const bad = Object.keys(FILES).filter((f) => sha256(readFileSync(new URL(f, OUT))) !== lock.files[f]);
  if (bad.length) { console.error(`changed since the sync: ${bad.join(', ')}`); process.exit(1); }
  console.log(`src/vendor/vudo matches ${lock.commit}`);
} else {
  const from = arg('--from'), ref = arg('--commit');
  if (!from || !ref) { console.error('usage: --from <vudo.univrs.io checkout> --commit <ref> | --check'); process.exit(1); }
  const git = (...a) => execFileSync('git', ['-C', from, ...a], { maxBuffer: 64 * 1024 * 1024 });
  const commit = git('rev-parse', '--verify', `${ref}^{commit}`).toString().trim();
  mkdirSync(OUT, { recursive: true });
  const files = {};
  for (const [name, path] of Object.entries(FILES)) {
    const bytes = git('show', `${commit}:${path}`);
    writeFileSync(new URL(name, OUT), bytes);
    files[name] = sha256(bytes);
  }
  writeFileSync(LOCK, JSON.stringify({ repo: 'https://github.com/univrs/vudo.univrs.io', commit, files }, null, 2) + '\n');
  console.log(`copied ${Object.keys(files).length} files at ${commit} to ${fileURLToPath(OUT)}`);
}
