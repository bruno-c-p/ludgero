// Lê as seções de tipos, importações e exportações de um .wasm, sem depender de ferramenta de fora.
import { readFileSync } from 'node:fs';

const TIPO = { 0x7f: 'i32', 0x7e: 'i64', 0x7d: 'f32', 0x7c: 'f64', 0x7b: 'v128', 0x70: 'funcref', 0x6f: 'externref' };

export function leWasm(caminho) {
  const b = readFileSync(caminho);
  let i = 8;
  const u = () => { let r = 0, s = 0, x; do { x = b[i++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  const nome = () => { const n = u(); const t = b.subarray(i, i + n).toString('utf8'); i += n; return t; };
  const tipos = [], importa = [], exporta = [], funcoes = [];
  while (i < b.length) {
    const id = b[i++], tam = u(), fim = i + tam;
    if (id === 1) {
      for (let n = u(); n--;) { i++; const p = []; for (let k = u(); k--;) p.push(TIPO[b[i++]]); const r = []; for (let k = u(); k--;) r.push(TIPO[b[i++]]); tipos.push({ p, r }); }
    } else if (id === 2) {
      for (let n = u(); n--;) {
        const mod = nome(), campo = nome(), k = b[i++];
        if (k === 0) importa.push({ mod, campo, tipo: tipos[u()] });
        else if (k === 1) { i++; const f = u(); u(); if (f & 1) u(); importa.push({ mod, campo, tabela: 1 }); }
        else if (k === 2) { const f = u(); u(); if (f & 1) u(); importa.push({ mod, campo, memoria: 1 }); }
        else if (k === 3) { i += 2; importa.push({ mod, campo, global: 1 }); }
      }
    } else if (id === 3) {
      for (let n = u(); n--;) funcoes.push(tipos[u()]);
    } else if (id === 7) {
      const nImp = importa.filter(x => x.tipo).length;
      for (let n = u(); n--;) { const campo = nome(), k = b[i++], idx = u(); exporta.push({ campo, k, tipo: k === 0 ? (idx < nImp ? importa.filter(x => x.tipo)[idx].tipo : funcoes[idx - nImp]) : null }); }
    }
    i = fim;
  }
  return { importa, exporta };
}
