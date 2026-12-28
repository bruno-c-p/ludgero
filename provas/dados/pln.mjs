// Abre um arquivo como blood/jogo/aperto.blood (abre e planos) e game/js/aperto.js: gzip e, dentro, "PLN1" com cada tabela em colunas de diferenças.
// Porte linha a linha de `planos`, para qualquer largura de número; também devolve se uma tabela passa do fim (aí o Blood devolve vazio).
import { gunzipSync } from 'zlib';
export function abre(d) {
  if (d[0] === 31 && d[1] === 139) d = gunzipSync(d);
  if (d.length < 8 || d.toString('latin1', 0, 4) !== 'PLN1') return { d, cortado: false };
  const n = d.readUInt32LE(4); if (n > d.length - 8) return { d: Buffer.alloc(0), cortado: true };
  const L = JSON.parse(d.subarray(8, 8 + n)), s = d.subarray(8 + n), o = Buffer.from(s);
  for (const [ini, lin, c, w] of L) {
    const N = lin * c; if (ini > o.length || N * w > o.length - ini) return { d: Buffer.alloc(0), cortado: true };
    const t = s.subarray(ini), passo = c * w;
    for (let k = 0; k < c; k++) {
      let a = 0, em = ini + k * w; const i0 = k * lin, i1 = i0 + lin;
      if (w === 1) for (let i = i0; i < i1; i++, em += passo) { a = (a + t[i]) & 255; o[em] = a; }
      else if (w === 2) for (let i = i0; i < i1; i++, em += passo) { a = (a + (t[i] | t[i + N] << 8)) & 0xffff; o[em] = a & 255; o[em + 1] = a >> 8; }
      else if (w === 4) for (let i = i0; i < i1; i++, em += passo) { a = (a + ((t[i] | t[i + N] << 8 | t[i + 2 * N] << 16 | t[i + 3 * N] << 24) >>> 0)) >>> 0; o.writeUInt32LE(a, em); }
      else for (let i = i0; i < i1; i++, em += passo) { let x = 0; for (let b = 0; b < w; b++) x += t[i + b * N] * 2 ** (8 * b); a = (a + x) % 2 ** (8 * w); for (let b = 0; b < w; b++) o[em + b] = Math.floor(a / 2 ** (8 * b)) & 255; }
    }
  }
  return { d: o, cortado: false };
}
