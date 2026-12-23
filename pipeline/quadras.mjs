// Depois de montar quadras: refaz a versão de longe e a lista que o jogo lê antes de tudo.
//   node pipeline/quadras.mjs            todas
//   node pipeline/quadras.mjs NOME ...   só estas (a lista sai sempre inteira, a partir dos arquivos da pasta)
// A lista tem uma quadra por linha, em ordem alfabética. Deu conflito nela ao juntar? Rode de novo sem nomes.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { aperta, desaperta } from './aperta.mjs'; import { comum, lugar } from '../game/js/comum.js';
const Q = new URL('../game/arv/q/', import.meta.url), MIN = .155, MINB = .08, so = process.argv.slice(2), nomes = readdirSync(Q).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)).sort(); mkdirSync(new URL('longe/', Q), { recursive: true });
for (const f of readdirSync(new URL('longe/', Q))) if (!nomes.includes(f.slice(0, -4))) rmSync(new URL('longe/' + f, Q));
const linhas = nomes.map(nome => {
  const arq = new URL(nome + '.bin', Q); let b = readFileSync(arq); if (b[0] === 31) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') b = desaperta(b); else writeFileSync(arq, aperta(b));
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), o = 4 + n, X = []; if (!so.length || so.includes(nome) || !existsSync(new URL('longe/' + nome + '.bin', Q))) longe(nome, b, o, J);
  comum(J);
  for (const q of J.obras) { // até onde a obra vai, no mapa
    const [xl, zl] = q.a, L = Math.hypot(q.b[0] - xl, q.b[1] - zl), a = (q.b[0] - xl) / L, s = (q.b[1] - zl) / L;
    for (const g of q.malhas) for (const M of g.M || [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]) for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const x0 = g.m[0] + g.e[0] * i, y0 = g.m[1] + g.e[1] * j, z0 = g.m[2] + g.e[2] * k, x = M[0] * x0 + M[1] * y0 + M[2] * z0 + M[3], z = M[8] * x0 + M[9] * y0 + M[10] * z0 + M[11]; X.push([xl + a * x - s * z, zl + s * x + a * z]); }
  }
  const lim = k => X.reduce(([p, q], v) => [Math.min(p, v[k]), Math.max(q, v[k])], [1e9, -1e9]), [x0, x1] = lim(0), [z0, z1] = lim(1), c = [(x0 + x1) / 2, (z0 + z1) / 2].map(v => +v.toFixed(1));
  return JSON.stringify({ nome, c, r: Math.ceil(X.reduce((m, p) => Math.max(m, Math.hypot(p[0] - c[0], p[1] - c[1])), 0) + .1), cola: J.obras.some(q => q.cola) ? 1 : 0, ...(J.comum ? { bairro: 1 } : {}), tira: J.tira, obras: J.obras.map(({ a, b, D, cola, alt, plantas, solidos, luzes }) => ({ a, b, D, cola, alt, plantas, solidos, luzes })) });
});
writeFileSync(new URL('lista.json', Q), '[\n' + linhas.map(l => l + ',\n').join('') + '0]\n'); console.log(nomes.length, 'quadras na lista');
// só os triângulos de .16 m² para cima, que é o que lote.js desenha a mais de 420 m. Na quadra de bairro, que troca a 230 m, os de .08 para cima
function longe(nome, b, o, J) {
  const bl = []; let t = 0; const ja = new Map(); const guarda = a => { const r = t, x = Buffer.from(a.buffer, a.byteOffset, a.byteLength), h = J.comum && x.toString('latin1'); if (J.comum) { if (ja.has(h)) return ja.get(h); ja.set(h, r); } bl.push(x); t += x.length; const f = (4 - t % 4) % 4; if (f) { bl.push(Buffer.alloc(f)); t += f; } return r; }, le = (T, i, n) => new T(b.buffer.slice(b.byteOffset + o + i, b.byteOffset + o + i + n * T.BYTES_PER_ELEMENT));
  const corta = g => {
    const n = g.n, p = le(Uint16Array, g.p, n * 3), ix = le(n < 65536 ? Uint16Array : Uint32Array, g.i, g.t), P = i => [0, 1, 2].map(k => p[i + n * k] / 65535 * g.e[k]); let esc = 1; for (const m of g.M || []) { const M = lugar(m); esc = Math.max(esc, ...[0, 1, 2].map(k => Math.hypot(M[k], M[k + 4], M[k + 8]))); } const fica = [];
    for (let i = 0; i < ix.length; i += 3) { const [A, B, C] = [P(ix[i]), P(ix[i + 1]), P(ix[i + 2])], u = B.map((v, k) => v - A[k]), v = C.map((w, k) => w - A[k]); if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2 * esc * esc >= (J.comum ? MINB : MIN)) fica.push(ix[i], ix[i + 1], ix[i + 2]); }
    if (!fica.length) return []; const de = [...new Set(fica)], novo = new Map(de.map((v, i) => [v, i])), m = de.length, so = (T, i, k) => { const a = le(T, i, n * k), r = new T(m * k); for (let c = 0; c < k; c++) for (let j = 0; j < m; j++) r[j + c * m] = a[de[j] + c * n]; return guarda(r); };
    return [{ n: m, t: fica.length, m: g.m, e: g.e, T: g.T, p: so(Uint16Array, g.p, 3), N: so(Int8Array, g.N, 3), c: so(Uint8Array, g.c, 3), u: so(Int16Array, g.u, 2), k: so(Uint16Array, g.k, 1), i: guarda((m < 65536 ? Uint16Array : Uint32Array).from(fica.map(v => novo.get(v)))), ...(g.M ? { M: g.M } : {}) }];
  };
  const usos = (J.comum || []).map((g, i) => ({ ...g, M: J.obras.flatMap(q => q.malhas).filter(u => u.de === i).flatMap(u => u.M) })), feitas = usos.map(corta), pos = []; let np = 0; feitas.forEach((f, i) => { pos[i] = f.length ? np++ : -1; });
  const comuns = feitas.flat().map(({ M, ...g }) => g), obras = J.obras.map(q => ({ a: q.a, b: q.b, cola: q.cola, malhas: q.malhas.flatMap(g => g.de === undefined ? corta(g) : pos[g.de] < 0 ? [] : [{ de: pos[g.de], M: g.M }]) })), j = Buffer.from(JSON.stringify({ nome: J.nome, ...(J.comum ? { comum: comuns } : {}), obras })), f = Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32), h = Buffer.alloc(4); h.writeUInt32LE(j.length + f.length); const z = aperta(Buffer.concat([h, j, f, ...bl])); writeFileSync(new URL('longe/' + nome + '.bin', Q), z);
  const conta = (q, c) => q.reduce((s, o) => s + o.malhas.reduce((s, g) => s + (g.t ?? c[g.de].t) / 3 * (g.M?.length || 1), 0), 0); console.log(nome.padEnd(12), conta(J.obras, J.comum), 'triângulos, de longe', conta(obras, comuns), (z.length / 1024).toFixed(0), 'KB');
}
