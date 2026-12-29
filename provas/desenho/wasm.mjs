import { readFileSync } from 'node:fs';

const TYPE = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x7b: 'v128', 0x70: 'funcref', 0x6f: 'externref' };

export function readWasm(file) {
  const b = readFileSync(file);
  let i = 8;
  const u = () => { let r = 0, s = 0, x; do { x = b[i++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  const name = () => { const n = u(); const t = b.subarray(i, i + n).toString('utf8'); i += n; return t; };
  const types = [], imports = [], exports = [], functions = [];
  while (i < b.length) {
    const id = b[i++], size = u(), end = i + size;
    if (id === 1) {
      for (let n = u(); n--;) { i++; const p = []; for (let k = u(); k--;) p.push(TYPE[b[i++]]); const r = []; for (let k = u(); k--;) r.push(TYPE[b[i++]]); types.push({ p, r }); }
    } else if (id === 2) {
      for (let n = u(); n--;) {
        const mod = name(), field = name(), k = b[i++];
        if (k === 0) imports.push({ mod, field, tipo: types[u()] });
        else if (k === 1) { i++; const f = u(); u(); if (f & 1) u(); imports.push({ mod, field, table: 1 }); }
        else if (k === 2) { const f = u(); u(); if (f & 1) u(); imports.push({ mod, field, memory: 1 }); }
        else if (k === 3) { i += 2; imports.push({ mod, field, global: 1 }); }
      }
    } else if (id === 3) {
      for (let n = u(); n--;) functions.push(types[u()]);
    } else if (id === 7) {
      const importCount = imports.filter(x => x.tipo).length;
      for (let n = u(); n--;) { const field = name(), k = b[i++], idx = u(); exports.push({ field, k, tipo: k === 0 ? (idx < importCount ? imports.filter(x => x.tipo)[idx].tipo : functions[idx - importCount]) : null }); }
    }
    i = end;
  }
  return { imports, exports };
}
