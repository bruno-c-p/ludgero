const NUMBER = { u8: 1, i8: 1, u16: 1, i16: 1, u32: 1, i32: 1, f32: 1, f64: 1, usize: 1 };
const type = t => { if (t === 'u64' || t === 'i64') return 'bigint'; if (NUMBER[t]) return 'number'; throw new Error(`no JavaScript type for the Blood type ${t}`); };

const parameters = s => s.split(/,(?![^[]*\])/).map(p => p.trim()).filter(Boolean).flatMap(p => {
  const [name, t] = p.replace(/^mut /, '').split(/:\s*/); return t.startsWith('[') ? [`${name}_at: number`, `${name}_length: number`] : [`${name}: ${type(t)}`];
});

export function engineTypes(sources) {
  const exports = [], imports = [];
  for (const s of sources) {
    for (const [, name, args, result] of s.matchAll(/@export\("(\w+)"\)\s*pub fn \w+\(([^)]*)\)(?:\s*->\s*(\w+))?/g)) exports.push(`${name}(${parameters(args).join(', ')}): ${result ? type(result) : 'void'};`);
    for (const [, args, result, name] of s.matchAll(/^\s*fn \w+\(([^)]*)\)(?:\s*->\s*(\w+))?\s*=\s*"(\w+)";/gm)) imports.push(`${name}: (${parameters(args).join(', ')}) => ${result ? type(result) : 'unknown'};`);
  }
  if (!exports.length || !imports.length) throw new Error('found no engine calls in the Blood source: did the syntax of @export or extern service change?');
  return `interface EngineExports extends EngineRuntime {\n  ${exports.sort().join('\n  ')}\n}\ninterface EngineImports {\n  ${imports.sort().join('\n  ')}\n}\n`;
}
