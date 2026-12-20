// Runs DOL in a worker, so a program that never ends can be stopped.
import type { RunResult } from './run'

export type RunOutcome = RunResult | { status: 'unavailable' } | { status: 'stopped' }

const LIMIT_MS = 5000

let worker: Worker | null = null
let isLoaded = false
let queue: Promise<unknown> = Promise.resolve()

/** One program runs at a time. The compiler loads on the first call. */
export function run(source: string, prelude?: string): Promise<RunOutcome> {
  const next = queue.then(() => runNow(source, prelude))
  queue = next
  return next
}

function runNow(source: string, prelude?: string): Promise<RunOutcome> {
  return new Promise((resolve) => {
    let timer: number | undefined
    const w = (worker ??= new Worker(new URL('./dol.worker.ts', import.meta.url), { type: 'module' }))

    const finish = (outcome: RunOutcome, discard = false) => {
      window.clearTimeout(timer)
      if (discard) {
        w.terminate()
        worker = null
        isLoaded = false
      }
      resolve(outcome)
    }
    // Loading time doesn't count towards the limit.
    const startTimer = () => { timer = window.setTimeout(() => finish({ status: 'stopped' }, true), LIMIT_MS) }

    w.onmessage = (e) => {
      if (e.data.type === 'loaded') { isLoaded = true; startTimer() }
      else if (e.data.type === 'unavailable') finish({ status: 'unavailable' }, true)
      else finish(e.data.result)
    }
    w.onerror = () => finish({ status: 'unavailable' }, true)
    if (isLoaded) startTimer()
    w.postMessage({ source, prelude })
  })
}
