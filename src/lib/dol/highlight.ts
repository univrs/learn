const KEYWORDS = new Set(('gen gene trait rule constraint system evo evolves docs exegesis has is derives from requires uses emits ' +
  'matches never if else match for while loop break continue return in fun pub let val var const implies forall exists ' +
  'module mod use as state law sex adds deprecates removes because type enum this true false').split(' '))
const TYPES = /^(?:[iu](?:8|16|32|64|128)|f32|f64|bool|string|[A-Z]\w*)$/

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** DOL source as HTML, with the dol-* classes from repl.css. */
export function highlight(source: string): string {
  return source.replace(/(\/\/.*|--.*)|("(?:[^"\\\n]|\\.)*")|([A-Za-z_]\w*)|([\s\S])/g, (all, comment, text, word) => {
    const kind = comment ? 'comment' : text ? 'string' : word && KEYWORDS.has(word) ? 'keyword' : word && TYPES.test(word) ? 'type' : null
    return kind ? `<span class="dol-${kind}">${escape(all)}</span>` : escape(all)
  })
}
