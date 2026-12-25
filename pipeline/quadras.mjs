// Depois de montar quadras: refaz a versão de longe e a lista que o jogo lê antes de tudo.
//   node pipeline/quadras.mjs            todas
//   node pipeline/quadras.mjs NOME ...   só estas (a lista sai sempre inteira, a partir dos arquivos da pasta)
// A lista tem uma quadra por linha, em ordem alfabética. Deu conflito nela ao juntar? Rode de novo sem nomes.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { aperta, desaperta } from './aperta.mjs'; import { comum, lugar } from './gerador/js/comum.js';
const Q = new URL('../game/arv/q/', import.meta.url), MIN = .155, MINB = .08, so = process.argv.slice(2), nomes = readdirSync(Q).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)).sort(); mkdirSync(new URL('longe/', Q), { recursive: true });
for (const f of readdirSync(new URL('longe/', Q))) if (!nomes.includes(f.slice(0, -4))) rmSync(new URL('longe/' + f, Q));
const linhas = nomes.map(nome => {
  const arq = new URL(nome + '.bin', Q); let b = readFileSync(arq); if (b[0] === 31) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') b = desaperta(b); else writeFileSync(arq, aperta(b));
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), o = 4 + n, X = []; if (!so.length || so.includes(nome) || !existsSync(new URL('longe/' + nome + '.bin', Q))) longe(nome, b, o, J);
  const caixa = g => { if (!J.comum) return g; const p = new Uint16Array(b.buffer.slice(b.byteOffset + o + g.p, b.byteOffset + o + g.p + g.n * 6)), m = [], e = []; for (let k = 0; k < 3; k++) { let a = 65535, z = 0; for (let i = k * g.n; i < (k + 1) * g.n; i++) { if (p[i] < a) a = p[i]; if (p[i] > z) z = p[i]; } m[k] = g.m[k] + a / 65535 * g.e[k]; e[k] = (z - a) / 65535 * g.e[k]; } return { m, e }; }; // com peças divididas a escala é fixa: a caixa certa sai dos vértices
  comum(J); if (J.comum) for (const q of J.obras) fundo(q, b, o);
  for (const q of J.obras) { // até onde a obra vai, no mapa
    const [xl, zl] = q.a, L = Math.hypot(q.b[0] - xl, q.b[1] - zl), a = (q.b[0] - xl) / L, s = (q.b[1] - zl) / L;
    for (const h of q.malhas) for (const M of h.M || [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]) for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) { const g = caixa(h), x0 = g.m[0] + g.e[0] * i, y0 = g.m[1] + g.e[1] * j, z0 = g.m[2] + g.e[2] * k, x = M[0] * x0 + M[1] * y0 + M[2] * z0 + M[3], z = M[8] * x0 + M[9] * y0 + M[10] * z0 + M[11]; X.push([xl + a * x - s * z, zl + s * x + a * z]); }
  }
  const lim = k => X.reduce(([p, q], v) => [Math.min(p, v[k]), Math.max(q, v[k])], [1e9, -1e9]), [x0, x1] = lim(0), [z0, z1] = lim(1), c = [(x0 + x1) / 2, (z0 + z1) / 2].map(v => +v.toFixed(1));
  return JSON.stringify({ nome, c, r: Math.ceil(X.reduce((m, p) => Math.max(m, Math.hypot(p[0] - c[0], p[1] - c[1])), 0) + .1), cola: J.obras.some(q => q.cola) ? 1 : 0, ...(J.comum ? { bairro: 1 } : {}), tira: J.tira, obras: J.obras.map(({ a, b, D, cola, alt, plantas, solidos, luzes, fundo }) => ({ a, b, D, cola, alt, plantas, solidos, luzes, ...(fundo ? { fundo } : {}) })) });
});
writeFileSync(new URL('lista.json', Q), '[\n' + linhas.map(l => l + ',\n').join('') + '0]\n'); console.log(nomes.length, 'quadras na lista');
// com peças divididas, de longe bastam 2 cm, 12 cm de textura e 32 tons
// só os triângulos de .16 m² para cima, que é o que lote.js desenha a mais de 420 m; na quadra de bairro, que troca a 230 m, os de .08 para cima. Malha com l: só os l primeiros índices (o resto é face que de longe ninguém vê)
function longe(nome, b, o, J) {
  const bl = []; let t = 0; const ja = new Map(), fila = {}, sobra = x => { bl.push(x); t += x.length; const f = (4 - t % 4) % 4; if (f) { bl.push(Buffer.alloc(f)); t += f; } };
  const guarda = (a, q) => { const x = Buffer.from(a.buffer, a.byteOffset, a.byteLength); if (!J.comum) { const r = t; sobra(x); return r; } const h = q + x.toString('latin1'), f = fila[q] ||= { l: [], t: 0 }; if (!ja.has(h)) { ja.set(h, { q, em: f.t }); f.l.push(x); f.t += x.length; } return ja.get(h); } // com peças divididas, cada tipo de dado na sua fila, como em monta.py
  const assenta = L => { const ini = {}; for (const q of 'pNcuki') if (fila[q]) { ini[q] = t; sobra(Buffer.concat(fila[q].l)); } for (const g of L) for (const q in ini) if (g[q]?.q) g[q] = ini[q] + g[q].em; }; const le = (T, i, n) => new T(b.buffer.slice(b.byteOffset + o + i, b.byteOffset + o + i + n * T.BYTES_PER_ELEMENT));
  const corta = g => {
    const n = g.n, p = le(Uint16Array, g.p, n * 3), ix = le(n < 65536 ? Uint16Array : Uint32Array, g.i, g.t), P = i => [0, 1, 2].map(k => p[i + n * k] / 65535 * g.e[k]); let esc = 1; for (const m of g.M || []) { const M = lugar(m); esc = Math.max(esc, ...[0, 1, 2].map(k => Math.hypot(M[k], M[k + 4], M[k + 8]))); } const fica = [];
    for (let i = 0, fim = g.l ?? ix.length; i < fim; i += 3) { const [A, B, C] = [P(ix[i]), P(ix[i + 1]), P(ix[i + 2])], u = B.map((v, k) => v - A[k]), v = C.map((w, k) => w - A[k]); if (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2 * esc * esc >= (J.comum ? MINB : MIN)) fica.push(ix[i], ix[i + 1], ix[i + 2]); }
    if (!fica.length) return []; const de = [...new Set(fica)], novo = new Map(de.map((v, i) => [v, i])), m = de.length, grosso = J.comum ? { p: 20, u: 32, c: 8 } : {}, so = (T, i, k, q) => { const a = le(T, i, n * k), r = new T(m * k), G = grosso[q] || 1, M = q === 'c' ? 248 : 65520; for (let c = 0; c < k; c++) for (let j = 0; j < m; j++) { const v = a[de[j] + c * n]; r[j + c * m] = G > 1 ? Math.min(M, Math.round(v / G) * G) : v; } return guarda(r, q); };
    return [{ n: m, t: fica.length, m: g.m, e: g.e, T: g.T, p: so(Uint16Array, g.p, 3, 'p'), N: so(Int8Array, g.N, 3, 'N'), c: so(Uint8Array, g.c, 3, 'c'), u: so(Int16Array, g.u, 2, 'u'), k: so(Uint16Array, g.k, 1, 'k'), i: guarda((m < 65536 ? Uint16Array : Uint32Array).from(fica.map(v => novo.get(v))), 'i'), ...(g.M ? { M: g.M } : {}) }];
  };
  const usos = (J.comum || []).map((g, i) => ({ ...g, M: J.obras.flatMap(q => q.malhas).filter(u => u.de === i).flatMap(u => u.M) })), feitas = usos.map(corta), pos = []; let np = 0; feitas.forEach((f, i) => { pos[i] = f.length ? np++ : -1; });
  const comuns = feitas.flat().map(({ M, ...g }) => g), obras = J.obras.map(q => ({ a: q.a, b: q.b, cola: q.cola, malhas: q.malhas.flatMap(g => g.de === undefined ? corta(g) : pos[g.de] < 0 ? [] : [{ de: pos[g.de], M: g.M }]) })); if (J.comum) assenta([...comuns, ...obras.flatMap(q => q.malhas)]); const j = Buffer.from(JSON.stringify({ nome: J.nome, ...(J.comum ? { comum: comuns } : {}), obras })), f = Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32), h = Buffer.alloc(4); h.writeUInt32LE(j.length + f.length); const z = aperta(Buffer.concat([h, j, f, ...bl])); writeFileSync(new URL('longe/' + nome + '.bin', Q), z);
  const conta = (q, c) => q.reduce((s, o) => s + o.malhas.reduce((s, g) => s + (g.t ?? c[g.de].t) / 3 * (g.M?.length || 1), 0), 0); console.log(nome.padEnd(12), conta(J.obras, J.comum), 'triângulos, de longe', conta(obras, comuns), (z.length / 1024).toFixed(0), 'KB');
}
// Casa de bairro vista de muito longe é uma caixa com telhado (pipeline/gerador/js/fundo.js). O corpo já está nas paredes da obra (solidos); daqui sai o resto, uma linha por corpo:
// [nº do sólido, cor da parede, altura da cumeeira, cor do telhado, tipo do telhado, e se tem oitão: cor do oitão, 1 se a cumeeira corre na frente da casa ou 2 se vai para o fundo], tirados dos triângulos que cobrem aquele corpo
function fundo(q, b, o) {
  const corpos = q.solidos.map((s, i) => [s, i]).filter(([s]) => !q.cola && s[5] > 2.2 && (s[1] - s[0]) * (s[3] - s[2]) > 8); if (!corpos.length) return;
  const soma = corpos.map(() => [new Map(), new Map(), new Map()]), le = (T, i, n) => new T(b.buffer.slice(b.byteOffset + o + i, b.byteOffset + o + i + n * T.BYTES_PER_ELEMENT));
  for (const g of q.malhas) {
    const n = g.n, p = le(Uint16Array, g.p, n * 3), c = le(Uint8Array, g.c, n * 3), k = le(Uint16Array, g.k, n), ix = le(n < 65536 ? Uint16Array : Uint32Array, g.i, g.t);
    for (const M of g.M || [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]) { const P = i => { const v = [0, 1, 2].map(j => g.m[j] + p[i + n * j] / 65535 * g.e[j]); return [0, 4, 8].map(j => M[j] * v[0] + M[j + 1] * v[1] + M[j + 2] * v[2] + M[j + 3]); };
      for (let i = 0; i < ix.length; i += 3) { const [A, B, C] = [P(ix[i]), P(ix[i + 1]), P(ix[i + 2])], u = B.map((v, j) => v - A[j]), w = C.map((v, j) => v - A[j]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], S = Math.hypot(...N); if (S < .3) continue;
        const x = (A[0] + B[0] + C[0]) / 3, y = (A[1] + B[1] + C[1]) / 3, z = (A[2] + B[2] + C[2]) / 3, T = g.T[k[ix[i]]][0], teto = Math.abs(N[1]) / S > .25; if (teto ? N[1] < 0 : T > 8 || T === 2) continue;
        if (!teto) corpos.forEach(([s], j) => { if (x < s[0] - .6 || x > s[1] + .6 || z < s[2] - .6 || z > s[3] + .6 || y < s[5] + .2 || y > s[5] + 5) return; const m = soma[j][2], e = Math.abs(N[0]) > Math.abs(N[2]) ? 1 : 2, r = m.get(e) || m.set(e, [0, 0, 0, 0]).get(e); r[0] += S; for (let t = 0; t < 3; t++) r[t + 1] += (c[ix[i] + n * t] / 255) ** 2 * S; });
        corpos.forEach(([s], j) => { const f = teto ? .3 : .6; if (x < s[0] - f || x > s[1] + f || z < s[2] - f || z > s[3] + f || (teto ? y < s[5] - .5 || y > s[5] + 5 : y < 0 || y > s[5])) return; const m = soma[j][teto ? 1 : 0], r = m.get(T) || m.set(T, [0, 0, 0, 0, -9]).get(T); r[0] += S; for (let t = 0; t < 3; t++) r[t + 1] += (c[ix[i] + n * t] / 255) ** 2 * S; r[4] = Math.max(r[4], A[1], B[1], C[1]); }); } }
  }
  const maior = m => [...m].sort((a, b) => b[1][0] - a[1][0])[0], cor = r => [1, 2, 3].reduce((h, t) => h * 256 + Math.round(Math.sqrt(r[t] / r[0]) * 255), 0); // a cor é guardada pela raiz, como nas malhas
  q.fundo = corpos.map(([s, i], j) => { const a = maior(soma[j][0]), t = maior(soma[j][1]), e = maior(soma[j][2]); return [i, a ? cor(a[1]) : 0xe0ddd5, t ? +Math.max(s[5], t[1][4]).toFixed(1) : s[5], t ? cor(t[1]) : 0xa09a92, t ? t[0] : 12, ...(e && e[1][0] > 5 ? [cor(e[1]), e[0]] : [])]; });
}
