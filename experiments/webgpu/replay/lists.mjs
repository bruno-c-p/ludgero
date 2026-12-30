// The gl_* functions take lists as a pointer and a length inside the wasm memory.
const F = Float32Array, I = Int32Array, U8 = Uint8Array, U16 = Uint16Array, U32 = Uint32Array;
/** Arguments that are a pointer and a length: index of the pointer, how to read it, and bytes per unit when it is not the reader's own. */
export const LISTS = { gl_programa: [[0, 'text'], [2, 'text']], gl_pede_programa: [[0, 'text'], [2, 'text']], gl_uniforme: [[1, 'text']], gl_um4: [[1, F]], gl_uv4: [[1, F]], gl_dados: [[1, U32]], gl_dados_f: [[1, F]], gl_dados_em: [[2, U32]], gl_sobe_tex: [[6, U8]], gl_sobe_tex_f: [[6, F]], gl_sobe_tex_pares: [[6, U8, 2]], gl_sobe_tex_u: [[6, U16]], gl_sobe_camada: [[6, U8]], gl_sobe_nivel: [[8, U8]], gl_varios: [[0, I]], gl_varios_curtos: [[0, I]] };
const decoder = new TextDecoder();
/** Replaces each pointer and length with the list they point to. */
export function readLists(args, lists, memory) {
  if (!lists) return args; const out = []; let k = 0;
  for (const [at, Type, unit] of lists) { out.push(...args.slice(k, at)); const p = args[at] >>> 0, n = (args[at + 1] >>> 0) * (unit || 1); out.push(Type === 'text' ? decoder.decode(new U8(memory, p, n)) : new Type(memory, p, n)); k = at + 2; }
  return [...out, ...args.slice(k)];
}
