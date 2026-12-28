// Portas da frente que abrem, para a versão em Blood: node pipeline/blood/portas.mjs [nome ...] grava game/blood/portas/<nome>.bin e <nome>.perto.bin, do que se vê da rua e do detalhe.
// As malhas dos carros não mudam. Este arquivo diz, de cada peça, que pontos são da porta, que triângulos saem (os que passavam por cima da junta)
// e que triângulos entram (os mesmos, partidos na junta, e a espessura da porta e do batente).
import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url';
import '../frota/tres.mjs'; import { le } from '../frota/arquivo.mjs'; import { arvore, acha } from '../frota/oclusao.mjs'; import { FROTA } from '../../game/js/frota/catalogo.js';
const FUNDO = .23; // até quantos metros para dentro da lataria vai a porta, com o forro e o descansa-braço
// contorno à mão (z, y) de quem tem a chapa da porta emendada na malha: o mesmo de pipeline/frota
const CONTORNO = { ecosport: [[-.345, 1.566], [-.121, 1.572], [.072, 1.568], [.265, 1.532], [.459, 1.434], [.624, 1.317], [.755, 1.194], [.796, 1.125], [.822, .971], [.830, .706], [.809, .567], [.778, .452], [.750, .412], [.720, .404], [.258, .408], [-.250, .413], [-.248, .661], [-.234, .729], [-.262, .795], [-.281, 1.093], [-.330, 1.317]],
  // nestes três a borda solta da chapa entra pela janela, e a moldura dela ficava parada no carro com a porta aberta: aqui vai só a volta de fora
  kombi: [[1.419, .773], [1.388, .786], [1.326, .794], [1.245, .797], [.815, .798], [.805, .804], [.801, .815], [.801, .824], [.803, 1.209], [.811, 1.712], [.813, 1.720], [.822, 1.727], [1.615, 1.721], [1.604, 1.685], [1.739, 1.345], [1.768, 1.321], [1.813, 1.313], [1.823, 1.297], [1.839, 1.279], [1.869, 1.254], [1.887, 1.235], [1.918, 1.195], [1.928, 1.177], [1.943, 1.144], [1.952, 1.114], [1.960, 1.078], [1.972, .992], [1.980, .851], [1.983, .700], [1.981, .629], [1.977, .590], [1.965, .522], [1.952, .462], [1.945, .452], [1.939, .449], [1.621, .452], [1.612, .453], [1.606, .457], [1.600, .466], [1.582, .505], [1.536, .634], [1.510, .689], [1.495, .711], [1.471, .737], [1.444, .759]],
  c3: [[-.218, .578], [-.223, .683], [-.235, .787], [-.266, .985], [-.268, .998], [-.266, 1.000], [-.325, 1.456], [-.322, 1.460], [-.167, 1.454], [-.089, 1.449], [.055, 1.430], [.139, 1.415], [.204, 1.400], [.286, 1.373], [.361, 1.344], [.443, 1.306], [.497, 1.277], [.560, 1.236], [.587, 1.217], [.641, 1.173], [.677, 1.139], [.705, 1.107], [.721, 1.084], [.753, 1.026], [.764, .998], [.778, .953], [.788, .904], [.794, .863], [.797, .792], [.796, .710], [.794, .649], [.788, .575], [.779, .505], [.770, .459], [.740, .331], [.730, .329], [.271, .340], [-.051, .350], [-.214, .357], [-.220, .360], [-.218, .415]],
  hb20: [[.740, .987], [.753, .921], [.761, .845], [.764, .741], [.762, .654], [.751, .540], [.733, .417], [.722, .357], [.715, .331], [.709, .317], [.699, .305], [.692, .302], [.660, .300], [.569, .299], [-.195, .312], [-.297, .314], [-.299, .317], [-.301, .354], [-.299, .501], [-.303, .621], [-.309, .701], [-.351, 1.110], [-.403, 1.425], [-.339, 1.444], [-.289, 1.449], [-.214, 1.453], [-.159, 1.452], [-.051, 1.443], [.009, 1.432], [.070, 1.417], [.131, 1.398], [.165, 1.385], [.273, 1.342], [.381, 1.294], [.439, 1.266], [.496, 1.235], [.606, 1.169], [.634, 1.148]] };
// caminhão: a volta da porta sai da descrição do modelo
for (const k of Object.keys(FROTA)) if (FROTA[k].caminhao) CONTORNO[k] = (await import(`../frota/${k}.js`)).carro.contorno;
// sem coluna: a moldura das janelas fica no teto e só o vidro vai com a porta
const PE = ['corcel', 'delrey', 'escort', 'corolla'];
const SEM_MOLDURA = ['opala'];
// forro da coluna mais fundo no canto do retrovisor: cortado a 5 cm da chapa, deixava uma aba solta no carro
const CANTO = ['golq', 'parati', 'saveiro', 'voyage', 'palio', 's10'];
// até que z vai o canto do painel: daí para trás a malha dele tem pontas compridas que entram pela janela da porta, e elas são encurtadas; no Palio, que tem outra tábua por baixo, saem
const PAINEL = { golq: .42, parati: .42, saveiro: .42, voyage: .42, palio: .42 };
export function abrePeca(arq, nome) {
  const { J, corpo } = le(arq), q = J.pecas.find(q => q.nome === nome); if (!q) return null; const b = Uint8Array.from(corpo).buffer, k = J.L / 32767;
  const P = new Int16Array(b, q.p, q.n * 4), N = new Int16Array(b, q.q, q.n * 4), C = new Uint8Array(b, q.c, q.n * 4), A = new Uint8Array(b, q.a, q.n * 4), I = q.n < 65536 ? new Uint16Array(b, q.i, q.ni) : new Uint32Array(b, q.i, q.ni);
  const id = new Map(), w = new Int32Array(q.n); for (let i = 0; i < q.n; i++) { const c = (P[i * 4] + 32768) * 4294967296 + (P[i * 4 + 1] + 32768) * 65536 + P[i * 4 + 2] + 32768; let g = id.get(c); if (g === undefined) id.set(c, g = i); w[i] = g; }
  return { nome, P, N, C, A, I, k, w, n: q.n };
}
function grupos(n, I, w) {
  const pai = Int32Array.from({ length: n }, (_, i) => i), acha = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  if (w) for (let i = 0; i < n; i++) pai[acha(i)] = acha(w[i]);
  for (let t = 0; t < I.length; t += 3) { const a = acha(I[t]); pai[acha(I[t + 1])] = a; pai[acha(I[t + 2])] = a; }
  const de = new Int32Array(n), L = new Map(); for (let i = 0; i < n; i++) { const r = de[i] = acha(i); let c = L.get(r); if (!c) L.set(r, c = { v: [], t: [] }); c.v.push(i); } for (let t = 0; t < I.length; t += 3) L.get(de[I[t]]).t.push(t); return [...L.values()];
}
const caixa = (g, c) => { const a = [9, 9, 9], b = [-9, -9, -9]; for (const i of c.v) for (let e = 0; e < 3; e++) { const v = g.P[i * 4 + e] * g.k; a[e] = Math.min(a[e], v); b[e] = Math.max(b[e], v); } return [a, b]; };
// contornos abertos de um grupo, como listas de pontos soldados
function voltas(g, c) {
  const E = new Map(), M = 1e6; for (const t of c.t) for (let e = 0; e < 3; e++) { const a = g.w[g.I[t + e]], b = g.w[g.I[t + (e + 1) % 3]]; if (a === b) continue; if (E.get(b * M + a)) E.set(b * M + a, E.get(b * M + a) - 1); else E.set(a * M + b, (E.get(a * M + b) || 0) + 1); }
  const vai = new Map(); for (const [k, n] of E) if (n > 0) { const a = Math.floor(k / M); vai.set(a, [...(vai.get(a) || []), k % M]); }
  const R = []; for (const ini of vai.keys()) { let l = [ini], a = ini; for (;;) { const s = vai.get(a); if (!s?.length) break; a = s.pop(); if (a === ini) break; l.push(a); } if (l.length > 8) R.push(l); } return R;
}
const area = L => Math.abs(L.reduce((s, p, i) => { const q = L[(i + 1) % L.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
// distância com sinal até um polígono: negativa dentro
function longe(L, z, y) {
  let d = 1e9, dentro = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [ax, ay] = L[j], [bx, by] = L[i], ex = bx - ax, ey = by - ay, wx = z - ax, wy = y - ay, t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1))), qx = wx - ex * t, qy = wy - ey * t; d = Math.min(d, qx * qx + qy * qy); if (ay > y !== by > y && z < ex * (y - ay) / ey + ax) dentro = !dentro; } return (dentro ? -1 : 1) * Math.sqrt(d);
}
function enxuga(L, e = .0012) { // tira os pontos que não fazem falta
  const f = (a, b) => { let k = -1, m = e; const [ax, ay] = L[a], [bx, by] = L[b % L.length], l = Math.hypot(bx - ax, by - ay) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - ax) * (by - ay) - (L[i][1] - ay) * (bx - ax)) / l; if (d > m) { m = d; k = i; } } return k < 0 ? [L[a]] : [...f(a, k), ...f(k, b)]; }; const h = L.length >> 1; return [...f(0, h), ...f(h, L.length)];
}
export function desenha(nome) {
  const S = FROTA[nome].ficha, b = FROTA[nome].lugares[0], bz = b.em[2], c0 = abrePeca(nome + '.perto.bin', 'corpo0'), c1 = abrePeca(nome + '.bin', 'corpo1'), v0 = abrePeca(nome + '.perto.bin', 'vidro0');
  const chapa = g => grupos(g.n, g.I, g.w).map(c => ({ c, x: caixa(g, c) })).filter(({ c, x: [a, b] }) => a[0] > .25 && b[1] - a[1] > .35 && a[1] < .7 && b[2] - a[2] > .5 && b[2] - a[2] < 1.7 && a[2] < bz + .3 && b[2] > bz + .1 && c.v.filter(i => g.A[i * 4 + 3] === 1).length > c.v.length * .3).sort((p, q) => q.c.v.length - p.c.v.length)[0];
  let g = c0, m = chapa(c0); if (!m) { g = c1; m = chapa(c1); }
  let P = CONTORNO[nome], borda = null; if (!P) { const L = voltas(g, m.c).map(l => ({ l, p: l.map(i => [g.P[i * 4 + 2] * g.k, g.P[i * 4 + 1] * g.k]) })).sort((a, b) => area(b.p) - area(a.p))[0]; P = enxuga(L.p); }
  // porta que acaba na cintura: junta o vidro dela, com a moldura
  const topo = Math.max(...P.map(p => p[1])), z0 = Math.min(...P.map(p => p[0])), z1 = Math.max(...P.map(p => p[0])); let V = null;
  if (topo < 1.12) { const L = grupos(v0.n, v0.I, v0.w).map(c => ({ c, x: caixa(v0, c) })).filter(({ x: [a, b] }) => a[0] > .3 && b[1] > topo + .1 && (a[2] + b[2]) / 2 > z0 && (a[2] + b[2]) / 2 < z1 && b[2] - a[2] > .3).sort((p, q) => q.c.v.length - p.c.v.length)[0];
    if (L) { const K = L.c.v.map(i => [v0.P[i * 4 + 2] * v0.k, v0.P[i * 4 + 1] * v0.k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), meia = Q => { const h = []; for (const p of Q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; V = enxuga([...meia(K), ...meia(K.reverse())]); } else console.log('  sem vidro para a porta de', nome); }
  // entre a chapa e o vidro sobra uma faixa da cintura que também é da porta: por isso o vidro vale 5 cm mais para baixo
  const mold = .030, f = V ? (z, y) => Math.min(longe(P, z, y), Math.max(Math.min(longe(V, z, y), y < topo + .03 ? longe(V, z, y + .05) : 9) - mold, z0 - .02 - z)) : (z, y) => longe(P, z, y);
  const fv = (z, y) => Math.min(longe(P, z, y), longe(V, z, y) - .018); // para a borracha do para-brisa, que em alguns carros vem emendada na da janela
  return { nome, S, P, V, f, fv, topo, z0, z1, y0: Math.min(...P.map(p => p[1])), alto: Math.max(topo, ...(V || []).map(p => p[1] + mold)), c0, c1, v0 };
}
const norm = (P, N, i) => [N[i * 4] / 32767, N[i * 4 + 1] / 32767, N[i * 4 + 2] / 32767];
// parte uma peça: devolve o lado de cada ponto (0 fica, 1 porta da esquerda, 2 da direita), os triângulos que saem e a malha que entra
// inteiro: a malha inteiro1, que só se vê com a porta fechada; dela só sai a borracha que entra pela janela
export function parte(d, g, comPele, inteiro) {
  const f = SEM_MOLDURA.includes(d.nome) && !g.nome.startsWith('vidro') ? (z, y) => longe(d.P, z, y) : d.f, lado = new Uint8Array(g.n), sai = [], V = [], T = [], k = g.k, X = i => g.P[i * 4] * k, Y = i => g.P[i * 4 + 1] * k, Z = i => g.P[i * 4 + 2] * k;
  // de onde até onde vai a porta para dentro: a pele do lado, medida na peça da lataria
  const antigo = BORRACHA.includes(d.nome) || g.nome === 'interior0' && PAINEL[d.nome]; // nestes, o forro só é cortado a 5 cm da chapa
  const pele = d.pele, prof = (x, y, z) => Math.abs(x) < .2 ? 1 : d.chapa(y, z) - Math.abs(x), dentroDe = (x, y, z) => { const p = pele(y, z); return p - x < FUNDO; };
  const ponto = (i, s) => { const n = norm(g.P, g.N, i); return { p: [X(i), Y(i), Z(i)], n, c: [g.C[i * 4], g.C[i * 4 + 1], g.C[i * 4 + 2], g.C[i * 4 + 3]], a: [g.A[i * 4], g.A[i * 4 + 1], g.A[i * 4 + 2], g.A[i * 4 + 3]], f: f(Z(i), Y(i)) }; };
  const meio = (a, b, t) => ({ p: a.p.map((v, e) => v + (b.p[e] - v) * t), n: a.n.map((v, e) => v + (b.n[e] - v) * t), c: a.c.map((v, e) => v + (b.c[e] - v) * t), a: a.a });
  const mete = (v, s) => { v.i ??= {}; return v.i[s] ??= V.push({ ...v, s }) - 1; }, tri = (a, b, c, s) => T.push(mete(a, s), mete(b, s), mete(c, s));
  const corta = (A, B, C, s, F = f, n = 0) => { // parte na junta; triângulo grande se divide antes, porque a junta é curva
    const L = [A, B, C], q = [0, 1, 2].map(e => { const a = L[e], b = L[(e + 1) % 3]; return Math.hypot(a.p[1] - b.p[1], a.p[2] - b.p[2]); }), m = Math.max(...q), menor = Math.min(...L.map(v => Math.abs(v.f)));
    if (m > .06 && menor < m * .5 && n < 6) { const e = q.indexOf(m), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], h = meio(a, b, .5); h.f = F(h.p[2], h.p[1], h.p[0]); corta(a, h, c, s, F, n + 1); corta(h, b, c, s, F, n + 1); return; }
    const den = L.filter(v => v.f < 0).length; if (den === 3) return tri(A, B, C, s); if (den === 0) return tri(A, B, C, 0);
    const e = L.findIndex(v => v.f < 0 === (den === 1)), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], ab = meio(a, b, a.f / (a.f - b.f)), ac = meio(a, c, a.f / (a.f - c.f)), u = den === 1 ? s : 0, w = den === 1 ? 0 : s;
    tri(a, ab, ac, u); tri(ab, b, c, w); tri(ab, c, ac, w);
  };
  const miudas = [], agulha = new Set();
  if (!inteiro) for (const c of grupos(g.n, g.I, g.w)) for (const s of [1, 2]) {
    const sg = s === 1 ? 1 : -1, D = c.v.filter(i => X(i) * sg > .2 && f(Z(i), Y(i)) < .003 && dentroDe(X(i) * sg, Y(i), Z(i)));
    const r = D.length / c.v.length, [a, b] = caixa(g, c), fora = Math.max(a[0] * sg, b[0] * sg) > d.fora + .01 && Math.min(a[0] * sg, b[0] * sg) > d.fora - .16 && a[1] > d.alto - .75 && b[2] - a[2] < .5 && a[2] > d.z0; // retrovisor
    if (g.nome === 'interior0' && PAINEL[d.nome] && a[0] < -.2 && b[0] > .2) for (const t of c.t) {
      const q = [0, 1, 2].map(e => g.I[t + e]); if (q.every(i => X(i) * sg > .6 && Y(i) > d.peitoril + .1 && Y(i) < d.peitoril + .27) && q.some(i => Z(i) < PAINEL[d.nome])) { agulha.add(t); sai.push(t / 3); if (d.nome !== 'palio' && q.some(i => Z(i) > PAINEL[d.nome])) tri(...q.map(i => { const v = ponto(i); v.p[2] = Math.max(v.p[2], PAINEL[d.nome]); return v; }), 0); }
    }
    if (!D.length && !fora) continue;
    const cabe = b[2] < d.z1 + .04 && a[2] > d.z0 - .11 && b[1] < d.alto + .04 && a[1] > d.y0 - .12, curta = b[2] - a[2] < .4 && b[0] - a[0] < .4;
    const painel = cabe && r > .3 && b[2] - a[2] > .75 && b[1] - a[1] > .4 && Math.min(a[0] * sg, b[0] * sg) > .5; // o forro inteiro da porta: tem poucos pontos, e a conta deles engana
    if (painel && g.nome === 'interior0') { for (const i of c.v) lado[i] = s; continue; }
    if (g.nome === 'interior0') { // banco, cinto, quebra-sol e alça do teto ficam no carro, mesmo rentes à porta; a casca da cabine e o friso que atravessa duas portas ainda são partidos
      const casca = a[0] < -.2 && b[0] > .2 && a[2] < d.z0, friso = b[2] - a[2] > .8 && b[1] - a[1] < .3 && a[1] > d.y0 + .15 && Math.min(a[0] * sg, b[0] * sg) > .5;
      if (r < .4 && !casca && !friso || !casca && Math.min(a[0] * sg, b[0] * sg) < .4 && r < .97 || b[2] < d.z0 + .14 && !(b[2] - a[2] < .03 && b[1] - a[1] > .25) || a[1] > d.peitoril + .27) continue;
      if (Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .3 && c.v.some(i => pele(Y(i), Z(i)) - X(i) * sg > .10)) { miudas.push([c, s]); continue; }
    }
    const frente = a[0] < -.2 && b[0] > .2 && a[2] >= d.z0;
    if (frente && (g.nome === 'interior0' || g.nome === 'corpo1' && g.A[c.v[0] * 4 + 3] >= 16 && b[1] < d.peitoril + .35)) continue; // o painel atravessa o carro
    if (d.nome === 'kombi' && g.nome === 'interior0' && b[1] < d.y0 + .14 || r > .97 && b[1] < d.y0 + .14 && pele(b[1], (a[2] + b[2]) / 2) - Math.max(a[0] * sg, b[0] * sg) > .16) continue; // tapete e trilho do banco; a grade do alto-falante, no pé da porta, vai com ela
    if (r > .97 || fora && (r > .3 || (a[2] + b[2]) / 2 < d.z1 + .03)) { for (const i of c.v) lado[i] = s; continue; }
    if (r < .01) continue;
    // na malha da rua o interior vem junto com a lataria: banco e painel ficam no carro
    if (g.nome === 'corpo1' && g.A[c.v[0] * 4 + 3] === 17) continue; // tecido: é banco
    const largo = Math.min(a[0] * sg, b[0] * sg) < .35; if (g.nome === 'corpo1' && Math.max(a[0] * sg, b[0] * sg) < d.fora - .13 && b[1] < d.peitoril + .12 && b[2] - a[2] > .3) continue;
    if (g.nome === 'corpo1' && Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .3 && a[2] > d.z1 - .4 && a[1] > d.peitoril - .2 && pele((a[1] + b[1]) / 2, (a[2] + b[2]) / 2) - Math.max(a[0] * sg, b[0] * sg) > .12) continue; // saída de ar do painel
    // peça que cabe na porta, ou curta demais para atravessar a junta: vai inteira ou fica inteira, para não deixar lasca de um lado nem do outro
    // borracha que dá a volta pela janela e passa mais de 4 cm da junta, na coluna da frente: é partida, senão a ponta vai com a porta e sobra solta no vão. Só no Corolla: na Strada e no Fiesta a partida deixa ponta e fresta piores
    const passa = d.nome === 'corolla' && g.nome.startsWith('corpo') && b[2] - a[2] > .6 && b[1] > d.peitoril + .3 && borracha([g.C[c.v[0] * 4], g.C[c.v[0] * 4 + 1], g.C[c.v[0] * 4 + 2]], true) && c.v.some(i => Y(i) > d.peitoril + .15 && Z(i) < d.z1 + .02 && f(Z(i), Y(i)) > .04);
    if ((cabe || curta) && !largo && r >= .4 && !passa) { for (const i of c.v) lado[i] = s; continue; } if (curta) continue;
    // fita da fresta: acompanha a junta e fica na lataria, de batente. A moldura que contorna as janelas das duas portas também passa rente à junta, mas é partida
    const media = D.reduce((t, i) => t - f(Z(i), Y(i)), 0) / D.length; if (media < .012 && r < .9 && b[1] - a[1] > .35 && (r < .15 || media < .0005 || SEM_MOLDURA.includes(d.nome))) continue;
    // triângulo só de dentro passa a ser da porta sem mudar; o que cruza a junta é partido; o resto fica
    const den = [], cruza = [], usado = new Set(), fp = frente && d.V && f === d.f ? d.fv : f, forro = a[0] < -.2 && b[0] > .2 && !g.nome.startsWith('vidro'), pano = y => !comPele || !CANTO.includes(d.nome) ? .05 : .05 + .10 * Math.max(0, Math.min(1, (d.peitoril + .33 - y) / .06)), alem = (x, y, z) => { const p = prof(x, y, z); return !g.nome.startsWith('vidro') && z > d.z1 - .7 && !antigo ? Math.min(p - pano(y), Math.max(f(z, y) + .01, p - pano(y) - .16 * Math.max(0, Math.min(1, (d.alto - .03 - y) / .05)))) : p - pano(y); }, funda = (z, y, x) => Math.max(f(z, y), alem(x, y, z));
    for (const t of c.t) {
      if (agulha.has(t)) continue; const I = [g.I[t], g.I[t + 1], g.I[t + 2]], q = I.map(i => ponto(i)), fica = () => I.forEach(i => usado.add(i)); if (q.some(v => v.p[0] * sg < .2)) { fica(); continue; }
      if (fp !== f) for (const v of q) v.f = fp(v.p[2], v.p[1]);
      const m = [0, 1, 2].map(e => (q[0].p[e] + q[1].p[e] + q[2].p[e]) / 3);
      const u = [0, 1, 2].map(e => q[1].p[e] - q[0].p[e]), w = [0, 1, 2].map(e => q[2].p[e] - q[0].p[e]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const tampo = (g.nome === 'interior0' && q.every(v => v.f < 0) || Math.abs(n[1]) > .7 * Math.hypot(...n)) && m[1] > d.peitoril + .02 && m[1] < d.peitoril + .24 && m[2] < d.z1 - (g.nome === 'interior0' ? .15 : .3) && m[2] > d.z0&& pele(m[1], m[2]) - m[0] * sg < (g.nome === 'corpo1' ? .16 : .32); // na malha da rua o painel vem junto, e a capa dele ia com a porta; a parte de cima do forro da porta, deitada
      if (!tampo && !dentroDe(m[0] * sg, m[1], m[2])) { fica(); continue; }
      // a parte de cima é escolhida pelo meio do triângulo, e na tábua que atravessa o carro a ponta comprida dele ia junto: aí ele é partido onde a porta acaba para dentro
      const alemDaPorta = (z, y, x) => pele(y, z) - x * sg - FUNDO;
      if (tampo && forro && g.nome === 'interior0' && PAINEL[d.nome] && q.some(v => alemDaPorta(v.p[2], v.p[1], v.p[0]) > 0)) { q.forEach(v => v.f = Math.max(v.f, alemDaPorta(v.p[2], v.p[1], v.p[0]))); fica(); cruza.push([t, q, (z, y, x) => Math.max(fp(z, y), alemDaPorta(z, y, x))]); continue; }
      const lata = forro && g.A[I[0] * 4 + 3] === 1 && m[2] > d.z1 - .15; // no Fusca, o painel é de lata e chega mais perto da porta
      if (g.nome === 'corpo1' && (forro || [184, 133].includes(g.A[I[0] * 4])) && m[1] > d.peitoril + (lata ? -.03 : .05) && ![242, 217].includes(g.A[I[0] * 4]) && pele(m[1], m[2]) - m[0] * sg > (lata ? .09 : .14)) { fica(); continue; } // capa do painel e volante, que na malha da rua estão emendados no forro (242 e 217 são o tecido do teto e das colunas, 184 o plástico do painel e 133 o do volante do Fusca). No Onix, a borracha da janela também é funda, e é da porta
      // vidro da porta emendado no para-brisa: o que olha para o lado é da porta, inteiro, sem corte na coluna
      if (g.nome.startsWith('vidro') && a[0] < -.2 && b[0] > .2) { if (Math.abs(n[0]) > .8 * Math.hypot(...n) && f(m[2], m[1]) < .03 || Math.abs(n[0]) > .5 * Math.hypot(...n) && f(m[2], m[1]) < .012) den.push([t, I, q]); else fica(); continue; }
      const canto = m[2] > d.z1 - .4 && !antigo;
      if ((forro || !frente && !g.nome.startsWith('vidro') && canto) && m[1] > d.peitoril + (canto ? .12 : .15)) { // da janela para cima, o forro da porta acaba numa linha só, a 5 cm da chapa, e não de triângulo em triângulo. Na coluna da frente, tudo o que avança mais de 1 cm no vão vai com a porta: ali a linha dos 5 cm saía toda recortada. Nos carros de CANTO, a linha vai até 15 cm no canto do retrovisor
        const w = q.map(v => alem(...v.p)); if (Math.min(...w) >= 0 || q.every(v => v.f >= 0) && Math.min(...q.map(v => v.f)) > .06) { fica(); continue; }
        if (Math.max(...w) > -.002 || Math.max(...q.map(v => v.p[2])) > d.z1 - .7 && !antigo) { q.forEach((v, e) => v.f = Math.max(v.f, w[e])); fica(); cruza.push([t, q, funda]); continue; }
      }
      const rente = pele(m[1], m[2]) - m[0] * sg < .05;
      if (!rente && !tampo && (pele(m[1], m[2]) - m[0] * sg > .12 || Math.abs(n[0]) < .5 * Math.hypot(...n) || m[1] < d.y0 + .05)) { fica(); continue; }
      const maior = Math.max(...[0, 1, 2].map(e => Math.hypot(q[e].p[1] - q[(e + 1) % 3].p[1], q[e].p[2] - q[(e + 1) % 3].p[2]))), nd = q.filter(v => v.f < 0).length, perto = Math.min(...q.map(v => Math.abs(v.f))) < maior * .3 && maior > .06;
      if (nd === 3 && !perto) den.push([t, I, q]); else if (nd === 0 && !perto) fica(); else { fica(); cruza.push([t, q, fp]); }
    }
    for (const [t, I, q] of den) if (I.some(i => usado.has(i))) { sai.push(t / 3); tri(...q, s); } else for (const i of I) lado[i] = s;
    // ponto que ficou na porta mas também é de triângulo copiado não atrapalha: a cópia tem os pontos dela
    for (const [t, q, F] of cruza) { sai.push(t / 3); corta(...q, s, F); }
  }
  // lasca do forro que ficou no carro sem encostar em mais nada, no canto do retrovisor: vai com a porta
  if (!inteiro && !g.nome.startsWith('vidro')) {
    const S = new Set(sai), L = [], pai = new Map(), acha = c => { while (pai.get(c) !== c) c = pai.get(c); return c; }, chave = p => p.map(v => Math.round(v * 2000)).join();
    for (const c of grupos(g.n, g.I, g.w)) { const [a, b] = caixa(g, c); if (a[0] > -.2 || b[0] < .2) continue; for (const t of c.t) if (!S.has(t / 3) && !lado[g.I[t]]) L.push({ t, q: [0, 1, 2].map(e => ponto(g.I[t + e])) }); }
    for (let t = 0; t < T.length; t += 3) if (!V[T[t]].s) L.push({ novo: t, q: [V[T[t]], V[T[t + 1]], V[T[t + 2]]] });
    for (const o of L) { const k = o.q.map(v => chave(v.p)); o.k = k[0]; for (const c of k) if (!pai.has(c)) pai.set(c, c); pai.set(acha(k[1]), acha(k[0])); pai.set(acha(k[2]), acha(k[0])); }
    const I = new Map(); for (const o of L) { const r = acha(o.k); if (I.has(r)) I.get(r).push(o); else I.set(r, [o]); }
    for (const G of I.values()) { const p = G.length > 400 ? [] : G.flatMap(o => o.q.map(v => v.p)); if (!p.length) continue; const s = p[0][0] > 0 ? 1 : 2, vao = [0, 1, 2].map(e => Math.max(...p.map(v => v[e])) - Math.min(...p.map(v => v[e])));
      if (Math.max(...vao) > .2 || !p.every(v => Math.abs(v[0]) > .4 && v[1] > d.peitoril + .1 && v[1] < d.peitoril + .45 && v[2] > d.z1 - .5 && f(v[2], v[1]) < .003)) continue;
      for (const o of G) if (o.novo === undefined) { sai.push(o.t / 3); tri(...o.q, s); } else for (let e = 0; e < 3; e++) T[o.novo + e] = V.push({ ...o.q[e], s, i: undefined }) - 1; }
  }
  // retalho preto solto na janela, que não é de peça nenhuma: o 307 tem quatro
  if (comPele) for (const c of grupos(g.n, g.I, g.w)) if (c.t.length <= 4 && lado[c.v[0]] && borracha([g.C[c.v[0] * 4], g.C[c.v[0] * 4 + 1], g.C[c.v[0] * 4 + 2]])) { const [a, b] = caixa(g, c); if (a[1] > d.peitoril + .1 && b[2] - a[2] > .02 && f((a[2] + b[2]) / 2, (a[1] + b[1]) / 2) < -.03) { for (const t of c.t) sai.push(t / 3); if (process.env.VE) console.log('retalho', d.nome, a.map(v => v.toFixed(2)).join(), b.map(v => v.toFixed(2)).join()); } }
  // peça miúda longe da chapa: saída de ar e botão do painel ficam no carro, puxador e manivela vão com a porta. Vale a peça grande mais perto dela
  if (miudas.length) {
    const fixo = [], movel = []; for (const c of grupos(g.n, g.I, g.w)) { const [a, b] = caixa(g, c); if (Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .4) continue; for (const t of c.t) (lado[g.I[t]] ? movel : fixo).push(t); }
    const longeDe = (L, i) => { let m = .3; for (const t of L) m = Math.min(m, aoTriangulo([X(i), Y(i), Z(i)], [0, 1, 2].map(e => { const j = g.I[t + e]; return [X(j), Y(j), Z(j)]; }))); return m; };
    for (const [c, s] of miudas) { const K = c.v.filter((_, i) => i % Math.ceil(c.v.length / 12) === 0), [a, b] = caixa(g, c), perto = t => [X, Y, Z].every((q, e) => { const v = [q(g.I[t]), q(g.I[t + 1]), q(g.I[t + 2])]; return Math.min(...v) < b[e] + .1 && Math.max(...v) > a[e] - .1; }), m = L => { const V = L.filter(perto); return K.reduce((t, i) => t + longeDe(V, i), 0); }; if (m(movel) <= m(fixo)) for (const i of c.v) lado[i] = s; }
  }
  // borracha do para-brisa que saiu do lugar: no Santana e no Passat ela dá uma volta por dentro da janela da porta. Sai o que passa por dentro do vidro; o pé da coluna fica, porque ali não há outra chapa
  if (comPele && d.V) {
    const apara = (A, B, C, vale, R, F, n = 0) => { // R guarda o que sobra do triângulo, F o que sai
      const L = [A, B, C].map(v => ({ ...v, i: undefined, h: vale(v.p) })), q = [0, 1, 2].map(e => Math.hypot(...L[e].p.map((v, k) => v - L[(e + 1) % 3].p[k]))), m = Math.max(...q), fora = L.filter(v => v.h < 0).length;
      if (m > .03 && n < 6 && Math.min(...L.map(v => Math.abs(v.h))) < m) { const e = q.indexOf(m), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], x = meio(a, b, .5); apara(a, x, c, vale, R, F, n + 1); apara(x, b, c, vale, R, F, n + 1); return; }
      if (!fora) return R.push(L); if (fora === 3) return F.push(L);
      const e = L.findIndex(v => v.h < 0 === (fora === 1)), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], ab = meio(a, b, a.h / (a.h - b.h)), ac = meio(a, c, a.h / (a.h - c.h)), [so, par] = fora === 1 ? [F, R] : [R, F]; so.push([a, ab, ac]); par.push([ab, b, c], [ab, c, ac]);
    };
    const suspeita = q => borracha(q[0].c) && q.every(v => Math.abs(v.p[0]) > .35 && v.p[1] > d.peitoril + .08 && v.p[2] > d.z0 - .1);
    // até 2 cm do vidro, o que era do carro passa para a porta: com ela fechada continua a tapar a coluna, e com ela aberta não sobra no vão
    const l = p => longe(d.V, p[2], p[1]), novos = [], tenta = (q, s) => {
      if (!suspeita(q)) return false; const R = [], F = [], P = []; apara(...q, p => l(p) - (s || inteiro ? .003 : .022), R, F); if (!F.length) return false;
      for (const t of R) novos.push([t, s]); if (!s && !inteiro) { for (const t of F) apara(...t, p => l(p) - .001, P, []); for (const t of P) novos.push([t, t[0].p[0] > 0 ? 1 : 2]); } return true; };
    for (let t = T.length - 3; t >= 0; t -= 3) if (tenta([V[T[t]], V[T[t + 1]], V[T[t + 2]]], V[T[t]].s)) T.splice(t, 3);
    const S = new Set(sai); for (const c of grupos(g.n, g.I, g.w)) { const [a, b] = caixa(g, c); if (a[0] > -.2 || b[0] < .2 || a[2] < d.z0) continue; for (const t of c.t) if (!S.has(t / 3) && tenta([0, 1, 2].map(e => ponto(g.I[t + e])), lado[g.I[t]])) sai.push(t / 3); }
    for (const [t, s] of novos) tri(...t, s);
  }
  // pé da coluna: a pontinha do friso e da chapa que ficava no carro, abaixo do forro, vai com a porta
  if (comPele && !inteiro && d.nome === 'escort') { const S = new Set(sai); for (let t = 0; t < g.I.length; t += 3) { const I = [g.I[t], g.I[t + 1], g.I[t + 2]]; if (g.C[I[0] * 4] === 38 && !S.has(t / 3) && !lado[I[0]] && I.every(i => Math.abs(X(i)) > .7 && Y(i) > d.peitoril + .1 && Y(i) < d.peitoril + .16 && Z(i) > d.z1 - .1 && Z(i) < d.z1)) { sai.push(t / 3); tri(...I.map(i => ponto(i)), X(I[0]) > 0 ? 1 : 2); } } }
  if (comPele && !inteiro && PE.includes(d.nome)) for (let t = 0; t < T.length; t += 3) { const q = [V[T[t]], V[T[t + 1]], V[T[t + 2]]]; const esc = d.nome === 'escort'; if (q[0].s || q[0].c.slice(0, 3).map(Math.round).join() !== (esc ? '38,39,42' : '228,231,234') || !q.every(v => v.p[1] < d.peitoril + (esc ? .22 : .13) && v.p[2] > d.z1 - .4 && v.p[2] < d.z1 - (esc ? 0 : .1))) continue; const s = q[0].p[0] > 0 ? 1 : 2; for (let e = 0; e < 3; e++) T[t + e] = V.push({ ...q[e], s, i: undefined }) - 1; }
  // o vidro da porta do 307 vem com três rasgos numa linha inclinada, onde havia os retalhos: cada um é fechado com vidro
  if (d.nome === 'p307' && g.nome.startsWith('vidro')) for (const s of [1, 2]) {
    const S = new Set(sai), E = new Map(), k3 = p => p.map(v => Math.round(v * 1000)).join(), soma = q => { for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3], c = [k3(a.p), k3(b.p)].sort().join('|'), o = E.get(c); if (o) o.n++; else E.set(c, { n: 1, a, b }); } };
    for (let t = 0; t < g.I.length; t += 3) if (!S.has(t / 3) && lado[g.I[t]] === s) soma([0, 1, 2].map(e => ponto(g.I[t + e])));
    for (let t = 0; t < T.length; t += 3) if (V[T[t]].s === s) soma([V[T[t]], V[T[t + 1]], V[T[t + 2]]]);
    const P = new Map(); for (const o of E.values()) if (o.n === 1) for (const v of [o.a, o.b]) if (v.p[1] > .97 && v.p[1] < 1.22 && Math.abs(v.p[2] - .45 - (1.19 - v.p[1]) * .31) < .024) P.set(k3(v.p), v);
    for (const [de, ate] of [[1.15, 1.22], [1.005, 1.15], [.97, 1.005]]) {
      const L = [...P.values()].filter(v => v.p[1] >= de && v.p[1] < ate); if (L.length < 4) continue;
      // no eixo do rasgo, que é comprido e estreito: um lado subindo e o outro descendo
      const lado_ = v => v.p[2] - .45 - (1.19 - v.p[1]) * .31, A = L.filter(v => lado_(v) < 0).sort((a, b) => a.p[1] - b.p[1]), B = L.filter(v => lado_(v) >= 0).sort((a, b) => a.p[1] - b.p[1]);
      for (let i = 0, j = 0; i < A.length - 1 || j < B.length - 1;) { const sobe = j >= B.length - 1 || i < A.length - 1 && A[i + 1].p[1] < B[j + 1].p[1], q = sobe ? [A[i], A[++i], B[j]] : [A[i], B[j + 1], B[j++]]; T.push(...q.map(v => V.push({ ...v, s, i: undefined }) - 1)); }
    }
  }
  // a espessura do batente precisa de alguma chapa do carro a menos de 3 cm: quando a moldura toda vai com a porta, ela ficaria pendurada no ar
  const S = new Set(sai), doCarro = !comPele || inteiro ? [] : [...Array.from({ length: g.I.length / 3 }, (_, t) => t).filter(t => !S.has(t) && !lado[g.I[t * 3]]).map(t => [0, 1, 2].map(e => { const i = g.I[t * 3 + e]; return [X(i), Y(i), Z(i)]; })), ...Array.from({ length: T.length / 3 }, (_, t) => [0, 1, 2].map(e => V[T[t * 3 + e]])).filter(q => !q[0].s).map(q => q.map(v => v.p))].filter(q => Math.max(...q.map(p => p[1])) > d.peitoril && Math.max(...q.map(p => p[2])) > d.z1 - .8);
  const solta = p => !doCarro.some(q => p.every((v, e) => Math.min(q[0][e], q[1][e], q[2][e]) < v + .03 && Math.max(q[0][e], q[1][e], q[2][e]) > v - .03) && aoTriangulo(p, q) < .03);
  if (comPele && !inteiro) for (const s of [1, 2]) { // espessura: da borda da chapa para dentro, na porta e no batente
    const sg = s === 1 ? 1 : -1, L = d.P, cor = [255, 255, 255, 150], lata = [90, 0, 255, 1], pt = []; const n = L.length, cx = L.reduce((t, p) => t + p[0], 0) / n, giro = Math.sign(L.reduce((t, p, i) => t + p[0] * L[(i + 1) % n][1] - p[1] * L[(i + 1) % n][0], 0));
    // até onde a espessura vai para dentro sem furar o forro: da janela para cima, ela acaba antes do primeiro ponto que alguém sentado veria, medido em cinco lugares de cada pedaço. Dali para baixo é a soleira e a porta grossa, que se veem mesmo
    const vai = (a, b, fundo) => { const L = [0, .25, .5, .75, 1].map(u => { const p = a.map((v, e) => v + (b[e] - v) * u); for (let t = 0; t < fundo; t += .002) if (d.aVista(sg * (p[0] - t), p[1], p[2])) return Math.max(0, t - .004); return fundo; }); return [Math.min(L[0], L[1], L[2]), Math.min(L[2], L[3], L[4])]; };
    const F = []; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(1, Math.ceil(l / .06)); for (let e = 0; e < q; e++) F.push([a[0] + (b[0] - a[0]) * e / q, a[1] + (b[1] - a[1]) * e / q]); }
    for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length], mz = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (d.V && my > d.topo - .12 && f(mz, my + .03) < 0 || d.nome === 'kombi' && mz > 1.8 && my > d.peitoril || d.nome === 'santana' && mz > d.z1 - .3 && my > d.topo - .06) continue; // na Kombi, a junta sobe por cima do capô, e ali a espessura saía para fora da lata; no Santana, ela boiava no pé da coluna
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = giro * (b[1] - a[1]) / l, ny = -giro * (b[0] - a[0]) / l; // para fora da porta, no plano (z, y)
      const pe = PE.includes(d.nome) && my > d.peitoril + .04 && my < d.peitoril + .16 && mz > d.z1 - .4 && mz < d.z1 - (d.nome === 'escort' ? 0 : .1), ponta = d.nome === 'p307' && my > 1.2 && mz > -.3; // no pé da coluna a espessura sobrava embaixo do forro; no alto do 307 ela passava da borracha e acabava de repente, em ponta
      for (const [qual, o, fundo] of [[s, -.0025, my > d.topo - .4 && !d.V && d.topo > 1.12 && my > 1.0 ? .035 : .075], [0, .0025, .10]]) {
        if (!qual && (pe || ponta)) continue;
        const dir = qual ? 1 : -1, [A, B] = [a, b].map(p => [d.chapa(p[1], p[0]) - .004, p[1] + ny * o, p[0] + nz * o]), [ta, tb] = my < d.peitoril ? [fundo, fundo] : vai(A, B, fundo); if (!ta && !tb || !qual && my > d.peitoril + .1 && my < d.peitoril + .45 && mz > d.z1 - .5 && (Math.max(ta, tb) < .014 || !d.temChapa(my + ny * .012, mz + nz * .012, (A[0] + B[0]) / 2)) || !qual && my > d.peitoril + .1 && mz > d.z1 - .75 && my < d.topo - .015 && (d.nome === 'd20' || solta([sg * (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]))) continue; // fina demais, ou sem lata do lado de fora, a espessura do batente ficaria boiando
        const v = [[A, 0], [B, 0], [B, tb], [A, ta]].map(([p, t]) => ({ p: [sg * (p[0] - t), p[1], p[2]], n: [0, ny * dir, nz * dir], c: cor, a: lata }));
        const o3 = sg * giro * dir > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; const id = v.map(q => V.push({ ...q, s: qual }) - 1); T.push(...o3.map(q => id[q])); } }
  }
  return { lado, sai: [...new Set(sai)].sort((a, b) => a - b), V, T };
}
// as cores da borracha e do friso do para-brisa
const borracha = (c, preta) => (preta ? ['12,12,13', '8,9,10', '42,43,46', '38,39,42'] : ['8,9,10', '42,43,46', '228,231,234']).includes(c.slice(0, 3).map(Math.round).join());
// distância de um ponto a um triângulo
function aoTriangulo(p, [a, b, c]) {
  const m = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], d = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], u = d(b, a), v = d(c, a), w = d(p, a), uu = m(u, u), uv = m(u, v), vv = m(v, v), wu = m(w, u), wv = m(w, v), D = uu * vv - uv * uv, s = (vv * wu - uv * wv) / D, t = (uu * wv - uv * wu) / D;
  if (D > 1e-14 && s >= 0 && t >= 0 && s + t <= 1) return Math.hypot(w[0] - u[0] * s - v[0] * t, w[1] - u[1] * s - v[1] * t, w[2] - u[2] * s - v[2] * t);
  return Math.min(...[[a, b], [b, c], [c, a]].map(([i, j]) => { const e = d(j, i), o = d(p, i), h = Math.max(0, Math.min(1, m(o, e) / (m(e, e) || 1))); return Math.hypot(o[0] - e[0] * h, o[1] - e[1] * h, o[2] - e[2] * h); }));
}
// a lataria do lado esquerdo vista de lado: x da pele em cada (y, z), numa grade de 2 cm
export function pele(d) {
  const M = new Map(), h = .02, g = d.c0, c = (y, z) => Math.round(y / h) * 1000 + Math.round(z / h) + 500; let fora = 0;
  for (let t = 0; t < g.I.length; t += 3) { const q = [0, 1, 2].map(e => [0, 1, 2].map(k => g.P[g.I[t + e] * 4 + k] * g.k)); if (q[0][0] < .3 || ![1, 0, 5, 14].includes(g.A[g.I[t] * 4 + 3])) continue; const l = Math.max(...[0, 1, 2].map(e => Math.hypot(q[e][1] - q[(e + 1) % 3][1], q[e][2] - q[(e + 1) % 3][2]))), n = Math.max(1, Math.ceil(l / h * 1.5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, w = j / n, p = [0, 1, 2].map(k => q[0][k] * (1 - u - w) + q[1][k] * u + q[2][k] * w), e = c(p[1], p[2]); if (p[0] < d.S.hx + .02) M.set(e, Math.max(M.get(e) ?? 0, p[0])); } }
  // a maior largura da chapa, sem o retrovisor
  const X = d.P.map(p => M.get(c(p[1], p[0])) ?? 0); fora = Math.max(...X);
  return [(y, z) => { for (let r = 0; r < 5; r++) { let m = 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) m = Math.max(m, M.get(c(y + a * h, z + b * h)) ?? 0); if (m) return m; } return d.S.hx - .03; }, fora];
}
// o x da chapa medido por um raio de lado, sem as peças pequenas presas nela (retrovisor, maçaneta); onde não há chapa, vale o da grade
function chapa(d) {
  const g = d.c0, T = []; for (const q of grupos(g.n, g.I, g.w)) { const [a, b] = caixa(g, q); if (b[1] - a[1] < .4 && b[2] - a[2] < .5) continue; for (const t of q.t) for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) T.push(g.P[g.I[t + e] * 4 + k] * g.k); }
  const A = arvore(Float32Array.from(T)), raio = (y, z) => 1.5 - acha(A, 1.5, y, z, -1, 0, 0, 1.2); d.temChapa = (y, z, x) => Math.abs(raio(y, z) - x) < .018;
  return (y, z) => { const x = raio(y, z), p = d.pele(y, z); return Math.abs(x - p) < .06 ? x : p; };
}
// a altura de baixo do vidro da porta
function peitoril(d) {
  const g = d.v0, L = grupos(g.n, g.I, g.w).map(c => caixa(g, c)).filter(([a, b]) => a[0] > .3 && b[2] - a[2] > .3 && (a[2] + b[2]) / 2 > d.z0 && (a[2] + b[2]) / 2 < d.z1); return L.length ? Math.min(...L.map(([a]) => a[1])) : d.topo - .5;
}
// diz se um ponto aparece para quem está sentado, com as portas fechadas: solta raios até os olhos de cada banco da frente e de trás, com folga para a cabeça mexer
function vista(d) {
  const T = []; for (const g of [d.c0, abrePeca(d.nome + '.perto.bin', 'interior0')]) if (g) for (const i of g.I) T.push(g.P[i * 4] * g.k, g.P[i * 4 + 1] * g.k, g.P[i * 4 + 2] * g.k);
  const A = arvore(Float32Array.from(T)), [x, y, z] = le(d.nome + '.perto.bin').J.vivo.olho, L = FROTA[d.nome].lugares, olhos = [];
  for (const l of L) for (const [a, b, c] of [[0, 0, 0], [.08, 0, 0], [-.08, 0, 0], [0, .04, 0], [0, -.12, 0], [0, 0, .12], [0, 0, -.10]]) olhos.push([Math.sign(l.em[0]) * x + a, y + b, z + l.em[2] - L[0].em[2] + c]);
  return (px, py, pz) => olhos.some(o => { const u = [o[0] - px, o[1] - py, o[2] - pz], m = Math.hypot(...u); return acha(A, px, py, pz, u[0] / m, u[1] / m, u[2] / m, m) >= m; });
}
// a borracha do para-brisa destes entra pela janela da porta também na malha inteira, a do carro com as portas fechadas
const BORRACHA = ['santana', 'passat'];
const VARRE = { rua: ['.bin', ['corpo1', 'vidro1']], perto: ['.perto.bin', ['corpo0', 'interior0', 'vidro0']] };
export function porta(nome, qual) {
  const d = desenha(nome); [d.pele, d.fora] = pele(d); d.chapa = chapa(d); d.aVista = vista(d); d.peitoril = peitoril(d) - .12; const pecas = {}; const [f, L] = VARRE[qual]; for (const q of [...L, ...(qual === 'rua' && BORRACHA.includes(nome) ? ['inteiro1'] : [])]) { const g = abrePeca(nome + f, q), i = q.startsWith('inteiro'); if (g) pecas[q] = { g, ...parte(d, g, i || q.startsWith('corpo'), i) }; }
  const zd = d.z1 - .015; return { d, pecas, eixo: [d.pele(d.y0 + .35, zd) - .035, zd], meio: [d.z0, d.z1, d.y0, d.alto] };
}

// O arquivo: gzip de [u32 com o tamanho do JSON, JSON, números de 32 bits]. JSON = { eixo: [x, z], vao: [z0, z1, y0, y1], pecas: { peça: [início, trechos de porta, trechos que saem, pontos, índices] } }.
// Trecho de porta: primeiro ponto | lado << 30, quantos. Trecho que sai: primeiro triângulo, quantos. Ponto: os 20 bytes de Lendo.anda. Índice: conta dos pontos que entram.
function trechos(n, vale) { const R = []; for (let i = 0; i < n; i++) { const v = vale(i); if (v) if (R.length && R.at(-1)[2] === v && R.at(-1)[0] + R.at(-1)[1] === i) R.at(-1)[1]++; else R.push([i, 1, v]); } return R; }
export function empacota(nome, qual) {
    const U = [], p = porta(nome, qual), J = { eixo: p.eixo.map(v => +v.toFixed(4)), vao: p.meio.map(v => +v.toFixed(3)), pecas: {} };
    for (const [q, { g, lado, sai, V, T }] of Object.entries(p.pecas)) {
      const ini = U.length, a = trechos(g.n, i => lado[i]), S = new Set(sai), b = trechos(g.I.length / 3, i => S.has(i) ? 1 : 0), w = Math.floor(1 / g.k + .5) & 65535, s16 = v => Math.max(-32767, Math.min(32767, Math.round(v))) & 65535;
      for (const [i, n, l] of a) U.push((i | l << 30) >>> 0, n); for (const [i, n] of b) U.push(i, n);
      const unico = new Map(), novo = [], P = [], u8 = v => Math.max(0, Math.min(255, Math.round(v))); // pontos iguais se juntam
      for (const v of V) { const l = Math.hypot(...v.n) || 1, n = v.n.map(x => Math.round(x / l * 127) & 255), t = [(s16(v.p[0] / g.k) | s16(v.p[1] / g.k) << 16) >>> 0, (s16(v.p[2] / g.k) | w << 16) >>> 0, (u8(v.c[0]) | u8(v.c[1]) << 8 | u8(v.c[2]) << 16 | u8(v.c[3]) << 24) >>> 0, (n[0] | n[1] << 8 | n[2] << 16 | v.a[3] << 24) >>> 0, (v.a[0] | v.a[1] << 8 | v.a[2] << 16 | v.s << 24) >>> 0], c = t.join(); let i = unico.get(c); if (i === undefined) { unico.set(c, i = P.length); P.push(t); } novo.push(i); }
      const I = []; for (let t = 0; t < T.length; t += 3) { const [x, y, z] = [novo[T[t]], novo[T[t + 1]], novo[T[t + 2]]]; if (x !== y && y !== z && x !== z) I.push(x, y, z); }
      for (let c = 0; c < 5; c++) for (const t of P) U.push(t[c]); U.push(...I); J.pecas[q] = [ini, a.length, b.length, P.length, I.length];
    }
    console.log(nome, Object.entries(J.pecas).map(([q, v]) => `${q} ${v[3]}/${v[4] / 3}`).join(' '));
  const j = Buffer.from(JSON.stringify(J)), f = Buffer.alloc((4 - j.length % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); return Buffer.concat([t, j, f, Buffer.from(Uint32Array.from(U).buffer)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pasta = new URL('../../game/blood/portas/', import.meta.url); fs.mkdirSync(pasta, { recursive: true }); let t = 0;
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROTA).filter(k => !FROTA[k].moto)) for (const [q, fim] of [['rua', '.bin'], ['perto', '.perto.bin']]) { const z = gzipSync(empacota(k, q), { level: 9 }); fs.writeFileSync(new URL(k + fim, pasta), z); t += z.length; } console.log((t / 1e6).toFixed(2), 'MB no disco');
}
