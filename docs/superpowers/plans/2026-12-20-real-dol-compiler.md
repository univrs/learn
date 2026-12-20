# Real DOL Compiler on learn: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The playground and REPL pages compile and run DOL with the released compiler instead of imitating it.

**Architecture:** A script copies the browser compiler and VUDO host from a pinned vudo.univrs.io commit into `src/vendor/vudo/`. One function, `runDol`, compiles and runs a program; the page calls it in a Web Worker and the tests call it in Node.

**Tech Stack:** Vite 5, React 18, TypeScript, `node --test` (Node 22), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-20-one-learning-site-design.md` (delivery step 1, plus the pull request checks from step 2).

## Global Constraints

- Compiler source: univrs/vudo.univrs.io at a pinned commit, checksums recorded. Never loaded live.
- The compiler loads on the first Run, not with the page.
- If it fails to load, the code stays readable and Run explains the problem. No fallback guessing.
- A run is stopped after 5 seconds.
- Current palette, fonts and light/dark modes stay.
- No AI attribution in commits or pull requests.

**Change from the spec:** vudo's worker is not copied. It invents sample arguments and falls back to a pattern-matching check, which this work removes. learn has its own small worker around `runDol`.

## Review Focus

1. An endless loop: stopped after 5 seconds, and the next Run works (Task 3).
2. The compiler file can't be fetched: a clear message, and the code stays (Task 3).
3. A program that compiles but traps, such as `1 / 0`: an error, not a blank result (Task 2).
4. Source that is empty or only comments: "Nothing to run yet", not success (Task 2).
5. Text containing non-ASCII characters returned from `main()`: shown correctly (Task 2).

---

### Task 1: Copy the compiler

**Files:** Create `scripts/sync-dol-compiler.mjs`, `src/vendor/vudo/*` (generated), `tests/dol-compiler.test.mjs`. Modify `package.json`.

**Produces:** `src/vendor/vudo/{dol_wasm.js,dol_wasm.d.ts,dol_wasm_bg.wasm,build-info.json,vudo-host.ts,lock.json}`. `lock.json` is `{ repo, commit, files: { [name]: sha256 } }`.

- [ ] Test: every file matches its checksum in `lock.json`; `dol_version()` equals `build-info.json`'s `dol_version`. Run `node --test tests/dol-compiler.test.mjs`; it fails because the files are missing.
- [ ] Script: `--from <checkout> --commit <ref>` reads the files with `git show`, never from the working tree; `--check` verifies the lock. Add npm scripts `dol:sync`, `dol:check` and `test:unit`.
- [ ] Run the sync at vudo.univrs.io `origin/main`. The test passes. Commit.

### Task 2: `runDol`

**Files:** Create `src/lib/dol/run.ts`, `tests/dol-run.test.mjs`.

**Produces:**
```ts
export type RunResult =
  | { status: 'ran'; value: string | null; type: string | null; logs: string[] }
  | { status: 'checked'; declarations: string[] }   // compiled, nothing to call
  | { status: 'empty' }
  | { status: 'error'; stage: 'parse' | 'compile' | 'run'; message: string; line: number | null }
export async function runDol(dol: DolCompiler, source: string, prelude?: string): Promise<RunResult>
```

- `prelude` goes after `source`, so line numbers stay right.
- A source that is not a declaration is tried as the body of `main()`, with return types `i64`, `f64`, then `bool` (`string` first if it starts with a quote). The first valid module wins.
- A module that fails validation is a `compile` error, even though the compiler reported success.
- Returned text is a pointer to a little-endian u32 length and then UTF-8 bytes.

- [ ] Tests, with exact results: `fun main() -> i64 { 6 * 7 }` gives `42`; `10 + 20 * 2` gives `50`; `1.5 + 2.5` gives `4.0` as `f64`; `3 > 2` gives `true`; `"héllo"` gives `héllo`; `square(7)` with a prelude gives `49`; a gen gives `checked` with `gen Point`; `1 / 0` gives a `run` error; an empty or comment-only source gives `empty`; `return` in both branches gives a `compile` error; a missing `}` gives a `parse` error with its line.
- [ ] See them fail, implement, see them pass, commit.

### Task 3: Run it in the browser

**Files:** Create `src/lib/dol/dol.worker.ts`, `src/lib/dol/client.ts`, `src/lib/dol/version.ts`, `src/content/samples/cells.ts`, `tests/dol-cells.test.mjs`, `tests/e2e/playground.spec.ts`. Modify `src/components/DOLRepl.tsx`, `src/pages/dol/Playground.tsx`, `src/pages/dol/repl/*.tsx`, `src/pages/dol/index.tsx`.

**Produces:**
```ts
// client.ts
export function run(source: string, prelude?: string): Promise<RunResult | { status: 'unavailable' } | { status: 'stopped' }>
// version.ts
export const DOL_VERSION: string
// cells.ts
export interface Cell { source: string; prelude?: string; expect: string | 'checked' | 'empty' }
```

- `DOLRepl` gains `prelude?: string`. Everything from `evaluateDOL` up, including the pre-loaded functions, is deleted.
- Cells that call a function defined in an earlier cell get it through `prelude`, and show it.

- [ ] Cell test: every cell gives its `expect` through `runDol`. No page under `src/pages/dol/{Playground.tsx,repl}` passes inline code to `DOLRepl`. No file in `src` contains "Mock evaluator".
- [ ] Browser tests: Run shows the value; no `.wasm` request before the first Run; a blocked `.wasm` shows the message and keeps the code; an endless loop stops and the next Run works.
- [ ] See them fail, implement, see them pass, commit.

### Task 4: Pull request checks

**Files:** Create `.github/workflows/check.yml`.

- [ ] On `pull_request` and on pushes to `main`: Node 22, `npm ci`, `npm run build`, `npm run test:unit`, then the playground browser tests against `vite preview`.
- [ ] Open the pull request. All checks green, then merge, and check the live playground.
