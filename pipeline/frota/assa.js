// Assa os carros: calcula as superfícies, tira os triângulos que não mudam nada a olho nu e grava game/data/frota/<carro>.bin.
// npm i && npm run assa            todos; npm run assa -- gol   só um
import { writeFileSync, mkdirSync } from 'node:fs'; import { gzipSync } from 'node:zlib'; import { MeshoptSimplifier as MS } from 'meshoptimizer'; import { junta, espelha } from './geo.js'; await MS.ready;
const CARROS = ['fusca', 'gol', 'sandero', 'opala', 'xre', 'motorizada', 'eletrica', 'biz'], quais = process.argv.slice(2).filter(x => CARROS.includes(x));
// material: [cor sRGB, rugosidade, metal, verniz, tipo, opacidade]. Tipos: 0 comum, 1 pintura, 2 farol, 3 lanterna vermelha, 4 pisca, 5 mostrador, 6 roda, 7 placa, 8 lente, 9 ré, 11 painel digital, 12 farol de LED, 14 segunda cor, 15 decalque
const BASE = {
  pintura: [0xffffff, .42, 0, 1, 1], pinturaDentro: [0xffffff, .42, 0, 1, 1], dobra: [0xffffff, .42, 0, 1, 1], cromo: [0xe4e7ea, .07, 1, 0, 0], borracha: [0x2a2b2e, .62, 0, 0, 0], preto: [0x26272a, .55, 0, 0, 0], fundo: [0x0c0c0d, 1, 0, 0, 0], forro: [0x9b9382, .95, 0, 0, 0], painel: [0x25221d, .7, 0, 0, 0],
  banco: [0x33271f, .5, 0, 0, 0], esmalte: [0x0c5a33, .25, 0, 1, 0], espelho: [0xffffff, .02, 1, 0, 0], refletor: [0xe9ebed, .12, 1, 0, 2], lampada: [0xfff2d8, .3, 0, 0, 2], ambar: [0xe06a08, .16, 0, 1, 4], vermelho: [0xa30b0b, .16, 0, 1, 3], vermelhoG: [0x8c0909, .16, 0, 1, 3], placa: [0xffffff, .4, 0, 0, 7],
  pneu: [0x26282b, .92, 0, 0, 6], roda: [0xb9bdc0, .38, .35, .5, 6], vidro: [0x0f1a17, .02, 0, 1, 0, .28], lente: [0xffffff, .06, 0, 1, 8, .28],
  vidroG: [0x0c1110, .02, 0, 1, 0, .55], farolG: [0xa9aaa4, .22, .92, 0, 10], moldura: [0xb5a878, .40, .1, 0, 0], lenteG: [0xf2efe2, .06, 0, 1, 8, .10], vidroF: [0x16211d, .02, 0, 1, 0, .24], verniz: [0x08090a, .12, 0, 1, 0], plastico: [0x1d1e20, .68, 0, 0, 0], grade: [0x222427, .45, 0, .3, 0], re: [0xd9d6d0, .14, 0, 1, 9], ambarT: [0x9c3a08, .16, 0, 1, 4], escape: [0x6a6661, .45, .8, 0, 0], mostrador: [0xb9b6a8, .5, 0, 0, 5], liga: [0x55585d, .30, .80, .5, 6], rodaLiga: [0xc6c9cc, .27, .92, .35, 6], rodaEscura: [0x3d4044, .30, .80, .5, 6], discoI: [0x9ea1a3, .30, .9, 0, 0], disco: [0x77736e, .4, .8, 0, 0], cromoR: [0xc9ccd0, .2, 1, 0, 0],
  // da moto
  cravo: [0x1f2022, .95, 0, 0, 6], aroPreto: [0x17181a, .34, .3, .5, 6], raio: [0xcfd2d5, .24, 1, 0, 0], bengala: [0xb3b6b8, .36, .75, .2, 0], aluminio: [0xb9bbbd, .34, .85, 0, 0], cromoE: [0x9a9c9e, .26, .95, 0, 0], fosco: [0x1c1d1f, .58, .1, 0, 0], manopla: [0x141415, .85, 0, 0, 0], ouro: [0xa9822f, .36, .7, .2, 0], vermelhoP: [0xb01818, .4, 0, 0, 0], paraf: [0x55585b, .32, .9, 0, 0],
  adesivo: [0x0b0c0d, .24, 0, 1, 0], filete: [0xc3c6c8, .3, .3, 1, 0], tanque: [0x0a0b0d, .16, 0, 1, 0], grafite: [0x37352f, .62, .1, 0, 0], bico: [0x1b1c1e, .60, 0, 0, 0], fume: [0x0d0e10, .30, 0, .35, 0], bancoP: [0x161617, .74, 0, 0, 0], quadro: [0x17181a, .42, .2, .3, 0], motor: [0x8f9294, .44, .75, 0, 0], motorC: [0xb4b6b8, .32, .8, .1, 0], motorE: [0x5d6062, .5, .7, 0, 0], aleta: [0x9b9d9e, .42, .75, 0, 0],
  cano: [0x1a1a1b, .5, .4, 0, 0], escuro: [0x2a2622, .6, .6, 0, 0], mola: [0x1b1c1e, .4, .2, .3, 0], corrente: [0x4e4d49, .42, .85, 0, 0], vermelhoL: [0xa50c0c, .12, 0, 1, 3], piscaC: [0xd9d2c6, .12, .2, 1, 4], refletorX: [0x9fa4a8, .10, .95, 1, 2], farolX: [0xf2f4f5, .10, .7, 1, 2], lcd: [0x7d8b86, .22, 0, 1, 11] }, COM_UV = ['placa', 'lcd'], TRANSP = ['vidro', 'vidroF', 'vidroG', 'lente', 'lenteG'];
let T = BASE;
// junta tudo num só conjunto de vértices, fundindo os iguais
function solda(ms) {
  const K = new Map(), P = [], N = [], C = [], I = [], X = []; for (const [nome, m] of ms) {
    const t = T[nome]; if (!t) throw Error('material ' + nome); const c = [t[0] >> 16 & 255, t[0] >> 8 & 255, t[0] & 255, Math.round((t[5] ?? 1) * 255)], a = [t[1] * 255, t[2] * 255, t[3] * 255, t[4]].map(Math.round);
    for (let i = 0; i < m.T.length; i += 3) {
      const tri = [m.V[m.T[i]], m.V[m.T[i + 1]], m.V[m.T[i + 2]]], A = [0, 1, 2].map(k => tri[1].p[k] - tri[0].p[k]), B = [0, 1, 2].map(k => tri[2].p[k] - tri[0].p[k]), g = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]; let d = 0; for (const q of tri) d += g[0] * q.n[0] + g[1] * q.n[1] + g[2] * q.n[2]; if (d < 0) tri.reverse(); // o lado da face segue a normal
      const id = tri.map(q => { const cc = COM_UV.includes(nome) ? [Math.round(q.u * 255), Math.round(q.v * 255), 0, 255] : c, k = nome + q.p.map(x => Math.round(x * 2e4)) + '|' + q.n.map(x => Math.round(x * 100)) + (COM_UV.includes(nome) ? cc : ''); let j = K.get(k); if (j === undefined) { j = P.length / 3; K.set(k, j); P.push(...q.p); N.push(...q.n); C.push(...cc, ...a); X.push(q.firme ? 2 : q.c && (nome === 'pintura' || nome.startsWith('roda')) ? 1 : 0); } return j; });
      if (id[0] !== id[1] && id[1] !== id[2] && id[0] !== id[2]) I.push(...id);
    }
  } return { P: new Float32Array(P), N: new Float32Array(N), C: new Uint8Array(C), I: new Uint32Array(I), X: new Uint8Array(X) };
}
// erro em metros; vértice `firme` (vinco da lataria) nunca sai; borda de recorte (folga de porta, fenda, furo) fica travada; a normal pesa junto, para o reflexo da lataria não quebrar
function alivia(m, erro, peso, trava = 1) {
  const e = MS.getScale(m.P, 3); const [I] = MS.simplifyWithAttributes(m.I, m.P, 3, m.N, 3, [peso, peso, peso], m.X.map(x => +(x > 1 || trava && x)), 0, erro / e, []); const M = new Map(), P = [], N = [], C = [], J = [];
  for (const i of I) { let j = M.get(i); if (j === undefined) { j = P.length / 3; M.set(i, j); P.push(...m.P.subarray(i * 3, i * 3 + 3)); N.push(...m.N.subarray(i * 3, i * 3 + 3)); C.push(...m.C.subarray(i * 8, i * 8 + 8)); } J.push(j); } return { P, N, C, I: J, antes: m.I.length / 3 };
}
let pecas = []; const gira = m => ({ V: m.V.map(q => ({ ...q, p: [-q.p[0], q.p[1], -q.p[2]], n: [-q.n[0], q.n[1], -q.n[2]] })), T: m.T }), anda = (m, x, y, z) => ({ V: m.V.map(q => ({ ...q, p: [q.p[0] + x, q.p[1] + y, q.p[2] + z] })), T: m.T });
// alívio à parte, porque chapa brilhante com vinco raso sai com o reflexo serrilhado se a normal não pesar mais:
//   ALIVIO.lisa = { material: peso }   só no nível de perto, com o erro comum
//   ALIVIO.partes = [[quais materiais, [erro, peso] de perto, [erro, peso] da rua], ...]   na carroceria; serve também para gastar menos no que ninguém vê (fundo de fresta)
let lisas = {}, partes = []; const soma = ms => { const r = { P: [], N: [], C: [], I: [], antes: 0 }; for (const m of ms) { const o = r.P.length / 3; for (const k of ['P', 'N', 'C']) for (const x of m[k]) r[k].push(x); for (const i of m.I) r.I.push(i + o); r.antes += m.antes; } return r; };
const poe = (nome, ms, erro, peso, trava) => {
  const n = +nome.at(-1), sep = [...(nome.startsWith('corpo') ? partes : []).filter(p => p[n + 1]).map(([q, ...ep]) => [k => q.test(k), ...ep[n]]), ...(n === 0 ? ms.filter(([k]) => lisas[k]).map(([x]) => [k => k === x, erro, lisas[x]]) : [])];
  let resto = ms; const g = []; for (const [q, e, p] of sep) { const x = resto.filter(y => q(y[0])); if (x.length) { g.push(alivia(solda(x), e, p, trava)); resto = resto.filter(y => !x.includes(y)); } }
  const r = alivia(solda(resto), erro, peso, trava), m = g.length ? soma([r, ...g]) : r; pecas.push([nome, m]); console.log(nome.padEnd(10), m.antes, '->', m.I.length / 3, 'triângulos,', m.P.length / 3, 'vértices'); };
const ERRO0 = process.env.ERRO ? process.env.ERRO.split(',').map(Number) : [.0004, .0015, .008], PESO0 = process.env.PESO ? process.env.PESO.split(',').map(Number) : [.005, .005, .008];
for (const nomeC of quais.length ? quais : CARROS) {
const { carro, moto, pezinho, ALIVIO = {}, MATERIAIS } = await import(`./${nomeC}.js`), solta = ALIVIO.solta, ERRO = ALIVIO.erro || ERRO0, PESO = ALIVIO.peso || PESO0; pecas = []; lisas = ALIVIO.lisa || {}; partes = ALIVIO.partes || []; T = { ...BASE, ...MATERIAIS }; console.log('---', nomeC); // MATERIAIS: acabamentos que só este modelo usa
if (moto) for (const n of [0, 1, 2]) { // moto: perto são quatro peças que se mexem; dali para longe, uma só
  const c = moto(n), X = c.eixo, P = { corpo: c.corpo, garfo: c.garfo, roda: c.roda, rodat: c.rodat }; if (!n) { for (const k in P) poe(k === 'rodat' ? 'roda0t' : k + 0, Object.entries(P[k]), ERRO[0], PESO[0], 1); poe('pezinho', Object.entries(pezinho()), ERRO[1], PESO[1], 0); for (const k in c.extra) poe(k, Object.entries(c.extra[k]), ERRO[0], PESO[0], 1); }
  else poe('inteiro' + n, Object.entries(P).flatMap(([k, m]) => Object.entries(m).map(([a, b]) => [a, k === 'roda' ? anda(b, 0, X.rf, X.zf) : k === 'rodat' ? anda(b, 0, X.rt, X.zt) : b])), ERRO[n], PESO[n], 0);
} else for (const n of [0, 1, 2]) {
  const c = carro(n), e = Object.entries(c.corpo), r = Object.entries(c.roda), vaza = x => TRANSP.includes(x[0]) || T[x[0]]?.[5] < 1, op = e.filter(x => !vaza(x)), tr = e.filter(vaza), X = c.eixo;
  if (n < 2) { poe('corpo' + n, op, ERRO[n], PESO[n], solta ? 0 : 1); poe('roda' + n, r, (ALIVIO.roda || ERRO)[n], PESO[n]); }
  if (n) poe('inteiro' + n, [...op, ...r.flatMap(([k, m]) => [[X.xd, X.zd], [X.xt, X.zt]].flatMap(([x, z]) => [[k, anda(m, x, X.r, z)], [k, anda(gira(m), -x, X.r, z)]]))], ERRO[n] * (n < 2 ? 2.4 : 1), PESO[n], 0);
  poe('vidro' + n, tr, ERRO[n], PESO[n]);
}
// arquivo: tamanho do cabeçalho, cabeçalho JSON, e para cada peça posição int16x4, normal int16x4, cor u8x4, propriedades u8x4, índice
const L = Math.max(2.3, Math.ceil(Math.max(...pecas.map(([, m]) => m.P.reduce((a, x) => Math.max(a, Math.abs(x)), 0))) * 100) / 100), h = [], bl = []; let o = 0; const guarda = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), r = o; bl.push(b); o += b.length; const s = (4 - o % 4) % 4; if (s) { bl.push(Buffer.alloc(s)); o += s; } return r; };
for (const [nome, m] of pecas) { const n = m.P.length / 3, p = new Int16Array(n * 4), q = new Int16Array(n * 4), c = new Uint8Array(n * 4), a = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { p[i * 4 + k] = Math.round(m.P[i * 3 + k] / L * 32767); q[i * 4 + k] = Math.round(m.N[i * 3 + k] * 32767); } for (let k = 0; k < 4; k++) { c[i * 4 + k] = m.C[i * 8 + k]; a[i * 4 + k] = m.C[i * 8 + 4 + k]; } } h.push({ nome, n, ni: m.I.length, p: guarda(p), q: guarda(q), c: guarda(c), a: guarda(a), i: guarda(n < 65536 ? new Uint16Array(m.I) : new Uint32Array(m.I)) }); }
const j = Buffer.from(JSON.stringify({ L, eixo: (moto || carro)(2).eixo, pecas: h })), f = Buffer.alloc((4 - (j.length + 4) % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); const dir = new URL('../../game/data/frota/', import.meta.url); mkdirSync(dir, { recursive: true }); const tudo = Buffer.concat([t, j, f, ...bl]); const gz = gzipSync(tudo, { level: 9 }); writeFileSync(new URL(nomeC + '.bin', dir), tudo); console.log((tudo.length / 1e6).toFixed(2), 'MB na memória,', (gz.length / 1e6).toFixed(2), 'MB no arquivo');
}
