import init, * as dol from '../../vendor/vudo/dol_wasm.js'
import wasmUrl from '../../vendor/vudo/dol_wasm_bg.wasm?url'
import { runDol, type DolCompiler } from './run'

const loaded = init({ module_or_path: wasmUrl }).then(
  () => { self.postMessage({ type: 'loaded' }); return true },
  () => { self.postMessage({ type: 'unavailable' }); return false },
)

self.onmessage = async (e: MessageEvent<{ source: string; prelude?: string }>) => {
  if (!(await loaded)) return
  const result = await runDol(dol as DolCompiler, e.data.source, e.data.prelude)
  self.postMessage({ type: 'result', result })
}
