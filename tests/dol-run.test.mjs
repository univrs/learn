// runDol: what a reader sees when they press Run. Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDol } from './load-dol.mjs';
import { runDol } from '../src/lib/dol/run.ts';

const dol = await loadDol();
const ran = async (source, value, type, prelude) => {
  const r = await runDol(dol, source, prelude);
  assert.deepEqual(r, { status: 'ran', value, type, logs: [] });
};

test('main() result', () => ran('fun main() -> i64 { 6 * 7 }', '42', 'i64'));
test('integer expression', () => ran('10 + 20 * 2', '50', 'i64'));
test('float expression', () => ran('1.5 + 2.5', '4.0', 'f64'));
test('comparison', () => ran('3 > 2', 'true', 'bool'));
test('text, with non-ASCII characters', () => ran('"héllo"', 'héllo', 'string'));
test('expression followed by a comment', () => ran('1 + 1 // two', '2', 'i64'));
test('declarations, then a call underneath', () =>
  ran('pub fun double(x: i64) -> i64 { x * 2 }\n\n// use it\ndouble(21)', '42', 'i64'));
test('prelude functions are callable', () =>
  ran('square(7)', '49', 'i64', 'pub fun square(x: i64) -> i64 { x * x }'));
test('main() that returns nothing', () => ran('fun main() { let x = 1 }', null, null));

test('a declaration alone is checked, not run', async () => {
  assert.deepEqual(await runDol(dol, 'gen Point { has x: i64  has y: i64 }'),
    { status: 'checked', declarations: ['gen Point'] });
  assert.deepEqual(await runDol(dol, 'pub fun square(x: i64) -> i64 { x * x }'),
    { status: 'checked', declarations: ['fun square'] });
});

test('nothing to run', async () => {
  for (const s of ['', '  \n', '// just a note\n']) assert.deepEqual(await runDol(dol, s), { status: 'empty' });
});

test('a trap is an error', async () => {
  const r = await runDol(dol, '1 / 0');
  assert.equal(r.status, 'error');
  assert.equal(r.stage, 'run');
  assert.match(r.message, /divide by zero/);
});

test('a compiler "success" that is not a valid module is an error', async () => {
  // A stand-in for a compiler bug: success, but the bytes are not WebAssembly.
  const broken = { ...dol, compile_to_wasm: () => ({ success: true, bytecode: [0, 97, 115, 109, 9] }) };
  const r = await runDol(broken, 'fun main() -> i64 { 1 }');
  assert.equal(r.status, 'error');
  assert.equal(r.stage, 'compile');
});

test('an unknown function is named', async () => {
  const r = await runDol(dol, 'fun main() { print("hi") }');
  assert.equal(r.stage, 'compile');
  assert.match(r.message, /Unknown function: print/);
});

test('a syntax error has its line', async () => {
  const r = await runDol(dol, 'fun a() -> i64 { 1 }\nfun main() -> i64 {\n  1 +\n}\n');
  assert.equal(r.status, 'error');
  assert.equal(r.stage, 'parse');
  assert.equal(r.line, 4);
});
