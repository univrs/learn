// Loads the copied browser compiler in Node.
import { readFileSync } from 'node:fs';

export async function loadDol() {
  const dir = new URL('../src/vendor/vudo/', import.meta.url);
  const dol = await import(new URL('dol_wasm.js', dir).href);
  await dol.default({ module_or_path: readFileSync(new URL('dol_wasm_bg.wasm', dir)) });
  return dol;
}
