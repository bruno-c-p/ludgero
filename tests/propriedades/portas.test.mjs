// O recorte das portas (game/blood/portas) sobre a malha dos carros, visto por quem joga: o que vai com a porta, o que fica, e como fica fechada e aberta.
// Cada regra passa pelos carros do conserto e por um sorteio dos outros: todos juntos não cabem no tempo, e VEZES alarga o sorteio.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL } from 'node:url';
import { importa, le, paraTodo } from './base.mjs';
import { le as malha } from '../../pipeline/frota/arquivo.mjs'; import { arvore, acha } from '../../pipeline/frota/oclusao.mjs';

const { FROTA } = await importa('game/js/frota/catalogo.js'), CARROS = Object.keys(FROTA).filter(k => !FROTA[k].moto), FINS = ['.bin', '.perto.bin'];
// a malha passa por le() para que, com LUDGERO_REV, portas e carro sejam do mesmo commit
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'portas-')); process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
const carro = n => { const f = path.join(TMP, n); if (!fs.existsSync(f)) fs.writeFileSync(f, le('game/data/frota/' + n)); return malha(pathToFileURL(f).href); };

/** Cada peça recortada: os triângulos do carro (`saiu`: tirado pelo recorte; `porta`: vai com ela) e os que o recorte põe (`esp`: a espessura). */
let ultimo;
function abre(nome, fim) {
  if (ultimo?.chave === nome + fim) return ultimo;
  const b = zlib.gunzipSync(le(`game/blood/portas/${nome}${fim}`)), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), U = new Uint32Array(Uint8Array.from(b.subarray(4 + n)).buffer), m = carro(nome + fim), k = m.J.L / 32767, s16 = v => v << 16 >> 16, buf = Uint8Array.from(m.corpo).buffer, pecas = [];
  for (const [q, [ini, a, s, np, ni]] of Object.entries(J.pecas)) {
    const o = m.J.pecas.find(x => x.nome === q), P = new Int16Array(buf, o.p, o.n * 4), C = new Uint8Array(buf, o.c, o.n * 4), I = o.n < 65536 ? new Uint16Array(buf, o.i, o.ni) : new Uint32Array(buf, o.i, o.ni), N = ini + a * 2 + s * 2, Ix = N + 5 * np;
    const lado = new Uint8Array(o.n), saiu = new Uint8Array(o.ni / 3), pos = i => [P[i * 4] * k, P[i * 4 + 1] * k, P[i * 4 + 2] * k];
    for (let i = 0; i < a; i++) { const w = U[ini + i * 2], de = w & 0x3fffffff; lado.fill(w >>> 30, de, de + U[ini + i * 2 + 1]); }
    for (let i = 0; i < s; i++) { const de = U[ini + a * 2 + i * 2]; saiu.fill(1, de, de + U[ini + a * 2 + i * 2 + 1]); }
    const velhos = Array.from({ length: o.ni / 3 }, (_, t) => { const v = [I[t * 3], I[t * 3 + 1], I[t * 3 + 2]], c = v[0] * 4; return { p: v.map(pos), v, porta: lado[v[0]], saiu: !!saiu[t], cor: `${C[c]},${C[c + 1]},${C[c + 2]}` }; });
    const novo = i => { const c = U[N + 2 * np + i], w = U[N + 4 * np + i]; return { p: [s16(U[N + i] & 0xffff) * k, s16(U[N + i] >>> 16) * k, s16(U[N + np + i] & 0xffff) * k], porta: w >>> 24, cor: `${c & 255},${c >>> 8 & 255},${c >>> 16 & 255}`, esp: (w & 255) === 90 && U[N + 3 * np + i] >>> 24 === 1 }; };
    const novos = []; for (let t = 0; t < ni; t += 3) { const v = [0, 1, 2].map(e => novo(U[Ix + t + e])); novos.push({ p: v.map(x => x.p), porta: v[0].porta, cor: v[0].cor, esp: v[0].esp }); }
    pecas.push({ nome: q, vidro: q.startsWith('vidro'), inteiro: q.startsWith('inteiro'), n: o.n, I, pos, velhos, novos });
  }
  const solidas = pecas.filter(g => !g.vidro && !g.inteiro), vidro = pecas.filter(g => g.vidro).flatMap(g => g.velhos.filter(t => t.porta));
  return ultimo = { chave: nome + fim, J, pecas, solidas, vidro, fica: solidas.flatMap(g => [...g.velhos.filter(t => !t.saiu && !t.porta), ...g.novos.filter(t => !t.porta)]), peitoril: Math.min(J.vao[3], ...vidro.flatMap(t => t.p.map(p => p[1]))) };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], escalar = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], media = q => [0, 1, 2].map(e => (q[0][e] + q[1][e] + q[2][e]) / 3), diz = p => p.map(v => v.toFixed(2)).join(', ');
function aoTriangulo(p, [a, b, c]) {
  const u = sub(b, a), v = sub(c, a), w = sub(p, a), uu = escalar(u, u), uv = escalar(u, v), vv = escalar(v, v), wu = escalar(w, u), wv = escalar(w, v), D = uu * vv - uv * uv, s = (vv * wu - uv * wv) / D, t = (uu * wv - uv * wu) / D;
  if (D > 1e-14 && s >= 0 && t >= 0 && s + t <= 1) return Math.hypot(w[0] - u[0] * s - v[0] * t, w[1] - u[1] * s - v[1] * t, w[2] - u[2] * s - v[2] * t);
  return Math.min(...[[a, b], [b, c], [c, a]].map(([i, j]) => { const e = sub(j, i), o = sub(p, i), h = Math.max(0, Math.min(1, escalar(o, e) / (escalar(e, e) || 1))); return Math.hypot(o[0] - e[0] * h, o[1] - e[1] * h, o[2] - e[2] * h); }));
}
/** Só os triângulos cuja caixa chega a `f` metros do ponto, sem olhar os eixos fora de `eixos`. */
const perto = (tris, f, eixos = [0, 1, 2]) => { const C = tris.map(t => ({ t, a: [0, 1, 2].map(e => Math.min(t.p[0][e], t.p[1][e], t.p[2][e]) - f), b: [0, 1, 2].map(e => Math.max(t.p[0][e], t.p[1][e], t.p[2][e]) + f) })); return p => C.filter(c => eixos.every(e => p[e] >= c.a[e] && p[e] <= c.b[e])).map(c => c.t); };
/** Pontos espalhados por um triângulo, a cada centímetro. */
function* dentroDele([a, b, c]) { const n = Math.min(30, Math.max(1, Math.ceil(Math.max(Math.hypot(...sub(b, a)), Math.hypot(...sub(c, a))) / .01))); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) yield [0, 1, 2].map(e => a[e] + (b[e] - a[e]) * i / n + (c[e] - a[e]) * j / n); }
/** O contorno do vidro da porta visto de lado, e quanto um ponto (z, y) está para dentro dele (negativo: fora). */
function janela(d) {
  const K = d.vidro.filter(t => t.p[0][0] > 0).flatMap(t => t.p.map(p => [p[2], p[1]])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const meia = Q => { const h = []; for (const p of Q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }, H = [...meia(K), ...meia([...K].reverse())];
  return (z, y) => Math.min(...H.map(([az, ay], i) => { const [bz, by] = H[(i + 1) % H.length]; return ((bz - az) * (y - ay) - (by - ay) * (z - az)) / Math.hypot(bz - az, by - ay); }));
}
/** `prova` nos carros `certos` e em `quantos` sorteados dos `outros`, nos arquivos `fins`; ela devolve quanto do caso apareceu. */
async function nosCarros(certos, quantos, prova, { fins = FINS, outros = CARROS } = {}) {
  let n = 0; const feitos = new Set(), passa = nome => { if (!feitos.has(nome)) { feitos.add(nome); for (const fim of fins) n += prova(abre(nome, fim), nome + fim, nome); } };
  for (const nome of certos) passa(nome); if (quantos) await paraTodo(quantos, s => ({ nome: s.um(outros) }), ({ nome }) => passa(nome));
  assert.ok(n, 'nada do que a regra olha apareceu: o caso não prova nada');
}

test('206033f5: peça curta do carro vai inteira com a porta ou fica inteira nele, sem lasca de um lado nem do outro', () => nosCarros(['gol', 'opala', 'p307', 'sandero', 'kombi', 'c3', 'hb20'], 6, (d, onde) => {
  let daPorta = 0;
  for (const g of d.solidas) {
    const pai = Int32Array.from({ length: g.n }, (_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, lugar = new Map(), pecas = new Map();
    for (let i = 0; i < g.n; i++) { const c = g.pos(i).join(); if (lugar.has(c)) pai[raiz(i)] = raiz(lugar.get(c)); else lugar.set(c, i); }
    for (let t = 0; t < g.I.length; t += 3) { pai[raiz(g.I[t + 1])] = raiz(g.I[t]); pai[raiz(g.I[t + 2])] = raiz(g.I[t]); }
    for (const t of g.velhos) { const r = raiz(t.v[0]); (pecas.get(r) ?? pecas.set(r, []).get(r)).push(t); }
    for (const c of pecas.values()) {
      const x = c.flatMap(t => t.p), vao = e => x.reduce((m, p) => Math.max(m, p[e]), -99) - x.reduce((m, p) => Math.min(m, p[e]), 99); if (vao(0) >= .4 || vao(2) >= .4) continue;
      const vai = c.filter(t => t.porta && !t.saiu).length, cortado = c.filter(t => t.saiu).length; daPorta += vai;
      assert.ok((!vai || vai === c.length) && (!cortado || cortado === c.length), `${onde}: ${g.nome} parte uma peça curta em ${diz(x[0])}: ${vai} triângulos vão com a porta e ${cortado} são cortados, de ${c.length}`);
    }
  }
  return daPorta;
}));

test('2c65f7d7: o painel à frente de quem dirige fica no carro quando a porta abre, no Palio também', () => nosCarros(['p307', 'sandero', 'onix', 'passat', 'fusca', 'palio'], 8, (d, onde, nome) => {
  const [, vy, vz] = carro(nome + '.perto.bin').J.vivo.volante.c; let n = 0;
  for (const g of d.pecas) for (const t of [...g.velhos.filter(t => t.porta && !t.saiu), ...g.novos.filter(t => t.porta)]) for (const [x, y, z] of t.p) { n++; if (y > vy - .1 && y < vy + .25 && z > vz - .1 && z < vz + .35) assert.ok(Math.abs(x) > .45, `${onde}: a porta leva o painel, a ${Math.abs(x).toFixed(2)} m do meio do carro (y ${y.toFixed(2)}, z ${z.toFixed(2)})`); }
  return n;
}));

test('8ad3cb65: com a porta fechada, a borracha da coluna junto do vidro não tem fresta no Passat nem no Santana', () => nosCarros(['passat', 'santana'], 0, (d, onde) => {
  const ali = perto(d.vidro, .001, [1, 2]), noVidro = (z, y) => ali([0, y, z]).some(t => { const s = [0, 1, 2].map(e => { const a = t.p[e], b = t.p[(e + 1) % 3]; return (b[2] - a[2]) * (y - a[1]) - (b[1] - a[1]) * (z - a[2]); }); return s.every(v => v >= 0) || s.every(v => v <= 0); });
  const voltas = r => [[r, 0], [-r, 0], [0, r], [0, -r], [r * .7, r * .7], [-r * .7, r * .7], [r * .7, -r * .7], [-r * .7, -r * .7]]; let tot = 0, sem = 0, ex;
  for (const g of d.pecas) { if (g.vidro) continue; const postos = perto(g.novos.filter(t => !t.esp), .006);
    for (const t of g.velhos) if (t.saiu && ['8,9,10', '42,43,46', '12,12,13', '38,39,42'].includes(t.cor)) for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4 - i; j++) {
      const p = [0, 1, 2].map(e => t.p[0][e] + (t.p[1][e] - t.p[0][e]) * i / 4 + (t.p[2][e] - t.p[0][e]) * j / 4), [x, y, z] = p;
      // a até 2 cm do vidro e pelo menos 8 mm fora dele: é a que tapa a coluna
      if (Math.abs(x) < .35 || noVidro(z, y) || voltas(.008).some(([a, b]) => noVidro(z + a, y + b)) || !voltas(.02).some(([a, b]) => noVidro(z + a, y + b))) continue;
      tot++; if (!postos(p).some(o => aoTriangulo(p, o.p) < .006)) { sem++; ex ||= `${g.nome} em ${diz(p)}`; }
    } }
  assert.ok(!sem, `${onde}: ${sem} de ${tot} pontos da borracha ao lado do vidro sumiram e nada os cobre, o primeiro na ${ex}`); return tot;
}));

/** Cada tira de espessura do batente acima da cintura e abaixo do teto, com o meio da borda de fora a menos de 4,2 cm de alguma chapa que fica. */
function semTiraSolta(d, onde) {
  const [, z1, , alto] = d.J.vao, chapa = d.fica.filter(t => !t.esp && t.p.some(p => p[1] > d.peitoril && p[2] > z1 - .9 && Math.abs(p[0]) > .35)); let n = 0;
  for (const g of d.pecas) for (const t of g.novos) {
    if (!t.esp) continue; const m = media(t.p); if (!(m[1] > d.peitoril + .1 && m[1] < alto - .06 && m[2] > z1 - .75)) continue; n++; if (t.porta) continue; // a que vai com a porta não fica no ar; conta só para saber que ali há espessura
    const [a, b] = [...t.p].sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])), e = a.map((v, k) => (v + b[k]) / 2); let perto = 9;
    for (const l of chapa) if (perto > .042 && [0, 1, 2].every(k => Math.min(l.p[0][k], l.p[1][k], l.p[2][k]) < e[k] + .2 && Math.max(l.p[0][k], l.p[1][k], l.p[2][k]) > e[k] - .2)) perto = Math.min(perto, aoTriangulo(e, l.p));
    assert.ok(perto <= .042, `${onde}: tira do batente solta no ar em ${diz(e)}, a ${perto > 1 ? 'mais de 20' : (perto * 100).toFixed(1)} cm de qualquer chapa`);
  }
  return n;
}
test('145d18c1: ao pé da coluna do para-brisa não sobra tira solta do batente', () => nosCarros(['gol', 'hilux', 'chevette', 'strada'], 8, semTiraSolta));
test('067cc997: no Monza e no Omega, em que a moldura vai com a porta, a espessura do batente não fica pendurada', () => nosCarros(['monza', 'omega'], 0, semTiraSolta));

test('f3c68cbb: a espessura da porta e do batente para no forro e não aparece para quem está sentado', () => nosCarros(['santana', 'onix', 'gol', 'kombi'], 6, (d, onde, nome) => {
  const perto = carro(nome + '.perto.bin'), T = [];
  for (const q of perto.J.pecas.filter(q => q.nome === 'corpo0' || q.nome === 'interior0')) { const buf = Uint8Array.from(perto.corpo).buffer, P = new Int16Array(buf, q.p, q.n * 4), I = q.n < 65536 ? new Uint16Array(buf, q.i, q.ni) : new Uint32Array(buf, q.i, q.ni), k = perto.J.L / 32767; for (const i of I) T.push(P[i * 4] * k, P[i * 4 + 1] * k, P[i * 4 + 2] * k); }
  const A = arvore(Float32Array.from(T)), [x, y, z] = perto.J.vivo.olho, L = FROTA[nome].lugares, olhos = L.map(l => [Math.sign(l.em[0]) * x, y, z + l.em[2] - L[0].em[2]]);
  const ve = p => olhos.some(o => { const u = sub(o, p), m = Math.hypot(...u); return acha(A, p[0], p[1], p[2], u[0] / m, u[1] / m, u[2] / m, m) >= m; });
  // a ponta de dentro de cada tira é a que está mais de 8 mm para dentro da de fora, no mesmo (y, z)
  const E = d.pecas.flatMap(g => g.novos.filter(t => t.esp).flatMap(t => t.p)), lugar = p => `${p[0] > 0},${Math.round(p[1] * 100)},${Math.round(p[2] * 100)}`, fora = new Map();
  for (const p of E) fora.set(lugar(p), Math.max(fora.get(lugar(p)) || 0, Math.abs(p[0])));
  const fundas = E.filter(p => fora.get(lugar(p)) - Math.abs(p[0]) > .008 && p[1] > d.peitoril); if (fundas.length < 20) return 0; // quase sem espessura acima da cintura
  const vistas = fundas.filter(ve);
  assert.ok(vistas.length <= fundas.length * .15, `${onde}: de ${fundas.length} pontas de dentro da espessura, ${vistas.length} aparecem dos bancos, como em ${vistas[0] && diz(vistas[0])}`); return fundas.length;
}, { fins: ['.bin'] }));

test('714a5f40: no Corcel, no Del Rey, no Escort e no Corolla o forro da coluna não fica no vão da janela com a porta aberta', () => nosCarros(['corcel', 'delrey', 'escort', 'corolla'], 0, (d, onde) => {
  const na = janela(d), vidro = d.vidro.flatMap(t => t.p), lado = (z, y) => { let m = 9, x = 0; for (const p of vidro) { const h = (p[2] - z) ** 2 + (p[1] - y) ** 2; if (h < m) { m = h; x = Math.abs(p[0]); } } return x; }; let n = 0;
  for (const t of d.fica) { if (t.esp || t.p.every(p => Math.abs(p[0]) < .5) || t.p.every(p => na(p[2], p[1]) < -.05)) continue;
    for (const p of dentroDele(t.p)) { if (Math.abs(p[0]) < .5) continue; const f = na(p[2], p[1]); if (f > -.05) n++; assert.ok(f < .005 || Math.abs(p[0]) < lado(p[2], p[1]) - .05, `${onde}: fica no carro, dentro da janela, um ponto de cor ${t.cor} em ${diz(p)}`); } }
  return n;
}));
test('714a5f40: no Onix a borracha funda da janela vai com a porta, e a do carro fica a mais de 1,5 cm do vidro', () => nosCarros(['onix'], 0, (d, onde) => {
  const na = janela(d); let n = 0;
  for (const t of d.fica) if (!t.esp && t.cor === '8,9,10') for (const [x, y, z] of dentroDele(t.p)) { if (Math.abs(x) < .6 || y < .98 || y > 1.09 || z < .3 || z > .7) continue; n++; assert.ok(na(z, y) < -.015, `${onde}: a borracha fica no carro a ${(-na(z, y) * 100).toFixed(1)} cm do vidro da porta (y ${y.toFixed(2)}, z ${z.toFixed(2)})`); }
  return n;
}, { fins: ['.bin'] }));
test('714a5f40: a janela da porta aberta não leva retalho preto solto', () => nosCarros(['p307'], 3, (d, onde) => {
  const na = janela(d); let n = 0;
  for (const g of d.solidas) {
    const pai = new Map(), raiz = c => { while (pai.get(c) !== c) c = pai.get(c); return c; }, lugar = p => p.map(v => Math.round(v * 2000)).join(), T = g.velhos.filter(t => !t.saiu), pecas = new Map();
    for (const t of T) { const K = t.p.map(lugar); for (const c of K) if (!pai.has(c)) pai.set(c, c); pai.set(raiz(K[1]), raiz(K[0])); pai.set(raiz(K[2]), raiz(K[0])); }
    for (const t of T) { const r = raiz(lugar(t.p[0])); (pecas.get(r) ?? pecas.set(r, []).get(r)).push(t); if (t.porta) n++; }
    for (const c of pecas.values()) if (c.length <= 4 && c.every(t => t.porta && ['8,9,10', '12,12,13', '42,43,46', '38,39,42'].includes(t.cor))) { const m = media(c[0].p), f = na(m[2], m[1]); assert.ok(f <= .008, `${onde}: retalho preto de ${c.length} triângulos solto na janela da porta, ${(f * 100).toFixed(1)} cm para dentro do vidro, em ${diz(m)}`); }
  }
  return n;
}));
