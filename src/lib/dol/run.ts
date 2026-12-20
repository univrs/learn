// Compile and run one DOL program. The page calls this in a worker and the
// tests call it in Node, so both see the same results.
import { createVudoHost, VUDO_MODULE } from '../../vendor/vudo/vudo-host.ts'

interface AstNode { type: string; name: string; params?: unknown[]; return_type?: string }

export interface DolCompiler {
  compile_dol(source: string): {
    success: boolean
    ast: AstNode[]
    errors: { message: string; line: number }[]
  }
  compile_to_wasm(source: string): { success: boolean; bytecode?: ArrayLike<number>; error?: string }
}

export type RunResult =
  | { status: 'ran'; value: string | null; type: string | null; logs: string[] }
  | { status: 'checked'; declarations: string[] }
  | { status: 'empty' }
  | { status: 'error'; stage: 'parse' | 'compile' | 'run'; message: string; line: number | null }

const KIND: Record<string, string> = { Gene: 'gen', Function: 'fun', Constraint: 'rule', Evolution: 'evo' }
const text = (e: unknown) => (e instanceof Error ? e.message : String(e))

const failed = (stage: 'parse' | 'compile' | 'run', message: string, line: number | null = null): RunResult =>
  ({ status: 'error', stage, message, line })

/** `prelude` goes after the source, so line numbers stay those the reader sees. */
export async function runDol(dol: DolCompiler, source: string, prelude = ''): Promise<RunResult> {
  const parsed = dol.compile_dol(source)
  if (parsed.success) {
    if (parsed.ast.length === 0) return { status: 'empty' }
    return execute(dol, `${source}\n${prelude}`, parsed.ast)
  }

  const first = parsed.errors[0]
  const original = failed('parse', first?.message ?? 'The compiler gave no reason.', first?.line ?? null)
  if (!first?.message.startsWith('invalid declaration type')) return original

  // From the line the compiler stopped at, try the rest as the body of main().
  // Lines keep their numbers. The compiler doesn't infer main's type, so use
  // the first type that gives a valid module.
  const lines = source.split('\n')
  const before = lines.slice(0, first.line - 1).map((l) => `${l}\n`).join('')
  const body = lines.slice(first.line - 1).join('\n')
  const types = body.trim().startsWith('"') ? ['string'] : ['i64', 'f64', 'bool']
  let result = original
  for (const type of types) {
    const program = `${before}fun main() -> ${type} { ${body}\n}\n${prelude}`
    const wrapped = dol.compile_dol(program)
    if (!wrapped.success) return original
    result = await execute(dol, program, wrapped.ast)
    if (result.status !== 'error' || result.stage === 'run') return result
  }
  return result
}

async function execute(dol: DolCompiler, program: string, ast: AstNode[]): Promise<RunResult> {
  const checked: RunResult = {
    status: 'checked',
    declarations: ast.map((n) => `${KIND[n.type] ?? n.type.toLowerCase()} ${n.name}`),
  }
  if (!ast.some((n) => n.type === 'Function')) return checked

  const wasm = dol.compile_to_wasm(program)
  if (!wasm.success || !wasm.bytecode) {
    return failed('compile', (wasm.error ?? 'The compiler gave no reason.').replace(/^WASM compilation error: (WASM error: )?/, ''))
  }
  let module: WebAssembly.Module
  try {
    module = await WebAssembly.compile(new Uint8Array(wasm.bytecode))
  } catch (e) {
    return failed('compile', `The compiler produced an invalid WebAssembly module. ${text(e)}`)
  }

  const main = ast.find((n) => n.type === 'Function' && n.name === 'main' && !n.params?.length)
  if (!main) return checked
  const type = main.return_type?.match(/^Named\("(\w+)"\)$/)?.[1] ?? null

  const host = createVudoHost()
  try {
    const instance = await WebAssembly.instantiate(module, { [VUDO_MODULE]: host.imports })
    host.bind(instance)
    const raw = (instance.exports.main as () => number | bigint | undefined)()
    return { status: 'ran', value: show(raw, type, instance), type, logs: host.logs.map((l) => l.message) }
  } catch (e) {
    return failed('run', text(e))
  }
}

function show(raw: number | bigint | undefined, type: string | null, instance: WebAssembly.Instance): string | null {
  if (raw === undefined) return null
  if (type === 'bool') return raw ? 'true' : 'false'
  if (type === 'u64') return BigInt.asUintN(64, BigInt(raw)).toString()
  if ((type === 'f64' || type === 'f32') && Number.isInteger(raw)) return Number(raw).toFixed(1)
  if (type === 'string') {
    // A pointer to a little-endian u32 length, then UTF-8 bytes.
    const { buffer } = instance.exports.memory as WebAssembly.Memory
    const at = Number(raw)
    const length = new DataView(buffer).getUint32(at, true)
    return new TextDecoder().decode(new Uint8Array(buffer, at + 4, length))
  }
  return String(raw)
}
