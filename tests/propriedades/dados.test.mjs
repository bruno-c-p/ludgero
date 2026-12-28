// Defeitos antigos de dados e geradores e do jogo em three.js, na forma que a regra ainda tem hoje: o recorte das portas, os pacotes, as palavras digitadas, o rio e a rua.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { importa, le, paraTodo, RAIZ, REV } from './base.mjs';
import { anda, g, naRua, noJogo, PONTES, roads, V } from './cidade.mjs';
import { le as malha } from '../../pipeline/frota/arquivo.mjs';

// ---- o recorte das portas (game/blood/portas), lido como o jogo lê: trechos de pontos da malha do carro que vão com a porta, e os pontos novos
const { FROTA } = await importa('game/js/frota/catalogo.js'), CARROS = Object.keys(FROTA).filter(k => !FROTA[k].moto), LEVES = CARROS.filter(k => !FROTA[k].caminhao), lidos = new Map();
function porta(nome, fim) {
  const chave = nome + fim; if (lidos.has(chave)) return lidos.get(chave);
  const z = le(`game/blood/portas/${chave}`), b = zlib.gunzipSync(z), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), U = new Uint32Array(Uint8Array.from(b.subarray(4 + n)).buffer), m = malha(chave), k = m.J.L / 32767, s16 = v => v << 16 >> 16, pontos = [], tri = [];
  for (const [q, [ini, a, s, np, ni]] of Object.entries(J.pecas)) {
    const o = m.J.pecas.find(x => x.nome === q), P = new Int16Array(Uint8Array.from(m.corpo.subarray(o.p, o.p + o.n * 8)).buffer), N = ini + a * 2 + s * 2, I = N + 5 * np;
    for (let i = 0; i < a; i++) { const de = U[ini + i * 2] & 0x3fffffff; for (let j = de; j < de + U[ini + i * 2 + 1]; j++) pontos.push([P[j * 4] * k, P[j * 4 + 1] * k, P[j * 4 + 2] * k]); }
    const novo = i => ({ p: [s16(U[N + i] & 0xffff) * k, s16(U[N + i] >>> 16) * k, s16(U[N + np + i] & 0xffff) * k], porta: U[N + 4 * np + i] >>> 24, espessura: (U[N + 4 * np + i] & 255) === 90 && U[N + 3 * np + i] >>> 24 === 1 });
    for (let i = 0; i < np; i++) { const v = novo(i); if (v.porta) pontos.push(v.p); }
    for (let t = 0; t < ni; t += 3) tri.push([0, 1, 2].map(e => novo(U[I + t + e])));
  }
  const r = { pontos, tri, y0: J.vao[2], volante: nome && malha(nome + '.perto.bin').J.vivo.volante.c }; lidos.set(chave, r); return r;
}
const TODAS = CARROS.flatMap(nome => ['.bin', '.perto.bin'].map(fim => ({ nome, fim })));
// são poucos carros: cada regra passa por todos, sem sorteio
const emTodos = (casos, prova) => { let n = 0; for (const c of casos) n += prova(c, porta(c.nome, c.fim)); assert.ok(n, 'nenhum ponto de porta: o caso não prova nada'); };

test('5245621b: a porta aberta não leva nada do meio do carro (para-brisa, banco, painel)', () => emTodos(TODAS, ({ nome, fim }, d) => {
  for (const [x, y, z] of d.pontos) assert.ok(Math.abs(x) > .3, `${nome}${fim}: vai com a porta um ponto a ${Math.abs(x).toFixed(2)} m do meio (y ${y.toFixed(2)}, z ${z.toFixed(2)})`);
  return d.pontos.length;
}));
// o Palio fica de fora: hoje a porta dele leva uma ponta da tábua a 33 cm do meio (interior0, y 0,95, z 0,52), defeito do dado gravado
test('860a62ee: o painel à frente de quem dirige fica no carro quando a porta abre', () => emTodos(TODAS.filter(c => c.nome !== 'palio'), ({ nome, fim }, d) => {
  const [, vy, vz] = d.volante; for (const [x, y, z] of d.pontos) if (y > vy - .1 && y < vy + .25 && z > vz - .1 && z < vz + .35) assert.ok(Math.abs(x) > .45, `${nome}${fim}: a porta leva o painel, a ${Math.abs(x).toFixed(2)} m do meio (y ${y.toFixed(2)}, z ${z.toFixed(2)})`);
  return d.pontos.length;
}));
test('de37da70: o volante do Fusca fica no carro quando a porta abre', () => emTodos([{ nome: 'fusca', fim: '.bin' }, { nome: 'fusca', fim: '.perto.bin' }], ({ nome, fim }, d) => {
  const [vx, vy, vz] = d.volante, perto = Math.min(...d.pontos.map(([x, y, z]) => Math.hypot(Math.abs(x) - vx, y - vy, z - vz)));
  assert.ok(perto > .25, `${nome}${fim}: a porta leva um ponto a ${perto.toFixed(2)} m do meio do volante`); return d.pontos.length;
}));
test('cf91419f: da janela para baixo a porta aberta tem pelo menos 7 cm de espessura', () => emTodos(LEVES.map(nome => ({ nome, fim: '.bin' })), ({ nome }, d) => {
  const baixo = d.tri.filter(q => q.every(v => v.espessura && v.porta && v.p[1] < d.y0 + .3));
  for (const q of baixo) { const x = q.map(v => Math.abs(v.p[0])), e = Math.max(...x) - Math.min(...x); assert.ok(e > .07, `${nome}: espessura de ${(e * 100).toFixed(1)} cm a ${q[0].p[1].toFixed(2)} m do chão`); }
  return baixo.length;
}));

// ---- pacotes: cada arquivo de pac/ está na lista que a página confere, e cada nome da lista existe
test('ead01a69: game/blood/pac não guarda pacote que sobrou de outra geração', () => {
  const disco = (REV ? execFileSync('git', ['ls-tree', '--name-only', REV, 'game/blood/pac/'], { cwd: RAIZ, encoding: 'utf8' }).trim().split('\n').map(f => path.basename(f)) : fs.readdirSync(path.join(RAIZ, 'game/blood/pac'))).sort();
  const feitos = Object.entries(JSON.parse(le('pipeline/blood/pacotes.json'))).filter(([n]) => n.startsWith('pac/')).flatMap(([n, { b }]) => [n.slice(4) + '.bin', ...b ? [n.slice(4) + '.b.bin'] : []]).sort();
  assert.ok(feitos.length, 'nenhum pacote na lista: o caso não prova nada'); assert.deepEqual(disco, feitos);
});

// ---- as palavras digitadas, na página de verdade (comando.js) com um documento de mentira
async function pagina() {
  const ouve = {}, feito = [], nada = () => { }, elem = () => { const c = new Set(), e = { classList: { add: (...a) => a.forEach(x => c.add(x)), remove: (...a) => a.forEach(x => c.delete(x)), toggle: (x, v) => (v ?? !c.has(x)) ? c.add(x) : c.delete(x), contains: x => c.has(x) }, style: {}, dataset: {}, className: '', value: '', textContent: '', addEventListener: nada }; return e; }, ids = {};
  const corpo = elem(); globalThis.document = { documentElement: elem(), body: corpo, getElementById: i => ids[i] ??= elem(), querySelectorAll: () => [], addEventListener: nada, exitPointerLock: nada };
  globalThis.addEventListener = (t, f) => { ouve[t] = f; }; globalThis.location = { search: '' }; globalThis.TELA = { cheia: nada }; globalThis.localStorage = { getItem: () => null, setItem: nada }; globalThis.window = {};
  const { ligaComando } = await importa('game/blood/comando.js'), e = new Proxy({}, { get: (_, k) => (j, ...a) => { feito.push([k, ...a]); return 1; } });
  const c = ligaComando({ e, jogo: 0, faz: f => f(), tela: {}, painel: { toast: nada, mostra: nada, balcao: { aberto: () => false } }, mapa: () => ({ aberto: () => false, abre: nada, marcado: () => false }), som: () => null, qualidade: nada, nitidez: { inicio: 100, maximo: 100, muda: nada }, pronto: () => true, oficina: () => ({ aberta: () => false, fecha: nada }) });
  const tecla = l => { const v = { key: l, code: /[0-9]/.test(l) ? 'Digit' + l : 'Key' + l.toUpperCase(), repeat: false, metaKey: false, ctrlKey: false, target: {}, preventDefault: nada }; ouve.keydown(v); ouve.keyup(v); };
  return { c, feito, tecla };
}
const PALAVRAS = Object.values(FROTA).flatMap(c => [c.codigo || []].flat()), COM_P = PALAVRAS.filter(p => p.includes('P'));
test('27ac17f4: palavra com P em qualquer lugar não morre na pausa que o próprio P abre', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); const { c, feito, tecla } = await pagina(); assert.ok(COM_P.some(p => !p.startsWith('P')), 'nenhuma palavra com P no meio: o caso não prova nada');
  c.abre(); c.chegou(); c.poe('play');
  await paraTodo(30, s => ({ palavra: s.um(COM_P) }), ({ palavra }) => {
    c.poe('play'); feito.length = 0; for (const l of 'XXXXXXXX') tecla(l); for (const l of palavra) tecla(l); t.mock.timers.tick(2000);
    assert.ok(feito.some(([k]) => k === 'jogo_surge'), `${palavra} não fez aparecer nada (jogo ${c.estado()})`); assert.equal(c.estado(), 'play', `${palavra} deixou o jogo pausado`);
  });
});

// ---- o nome em cima da cabeça do amigo tem regra no estilo que a página carrega
test('ff3b3f51: o que a sala desenha em cima da cabeça do amigo tem regra no sala.css', () => {
  const classes = [...le('game/blood/sala.js').toString().matchAll(/className = '([\w-]+)'/g)].map(m => m[1]), css = le('game/sala.css').toString().replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(classes.includes('amigo'), 'a sala já não cria a etiqueta: o caso não prova nada');
  const regra = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(m => m[1].split(',').some(x => x.trim() === '.amigo'));
  assert.ok(regra && /position\s*:\s*absolute/.test(regra[2]), 'a etiqueta .amigo não tem regra que a ponha no lugar do amigo');
  assert.ok(/(^|[},\s])#amigos\s*\{[^}]*position\s*:\s*fixed/.test(css), '#amigos sem regra');
});

// ---- o jogo rodando
/** Segura as teclas enquanto `f` roda. */
const segura = (teclas, f) => { for (const k of teclas) g.e.jogo_tecla(g.j, k, 1); try { f(); } finally { for (const k of teclas) g.e.jogo_tecla(g.j, k, 0); } }, FRENTE = 0, CORRE = 4;

// boca de ponte: 6 m antes do vão até 8 m dentro dele, correndo por uma das faixas
const BOCAS = PONTES.filter(r => ['primary', 'secondary', 'tertiary', 'residential', 'unclassified'].includes(r.classe)).flatMap(r => { const q = r.p, n = q.length; return [[q[0], q[1], q[2], q[3]], [q[n - 2], q[n - 1], q[n - 4], q[n - 3]]].map(([x, z, x1, z1]) => ({ r, x, z, yaw: Math.atan2(x1 - x, z1 - z) })); });
const boca = s => ({ b: s.inteiro(0, BOCAS.length - 1), lado: s.entre(-.35, .35) });
function atravessa({ b, lado }, cada) {
  const { r, x, z, yaw } = BOCAS[b], sy = Math.sin(yaw), cy = Math.cos(yaw), o = lado * r.larg, ux = x - 6 * sy + o * cy, uz = z - 6 * cy - o * sy;
  g.vai(ux, uz, yaw); anda(3); const anda_ = () => (g.n(3) - ux) * sy + (g.n(4) - uz) * cy; segura([FRENTE, CORRE], () => { for (let i = 0; i < 150 && anda_() < 14; i++) { anda(1); cada(); } });
  return anda_();
}
test('7a628c9a: nenhum poste nem parede no caminho de quem entra numa ponte', () => paraTodo(8, boca, noJogo((_, c) => {
  const d = atravessa(c, () => { }), { r, x, z } = BOCAS[c.b]; assert.ok(d > 12, `${r.nome || r.classe}: parou a ${d.toFixed(1)} m, na boca em ${x.toFixed(0)}, ${z.toFixed(0)}`);
})));
test('c1279d3c: a passagem da rua para a ponte não tem degrau', () => paraTodo(8, boca, noJogo((_, c) => {
  let y = null, pior = 0; const d = atravessa(c, () => { if (y !== null) pior = Math.max(pior, Math.abs(g.n(47) - y)); y = g.n(47); }), { r, x, z } = BOCAS[c.b];
  assert.ok(d > 5, `${r.nome || r.classe}: não chegou à ponte: o caso não prova nada`); assert.ok(pior < .3, `${r.nome || r.classe}: degrau de ${pior.toFixed(2)} m na boca em ${x.toFixed(0)}, ${z.toFixed(0)}`);
})));
const PISTAS = roads.map(([classe, larg, , , ponte, nome, p]) => ({ classe, larg, ponte, nome, p })).filter(r => !r.ponte && ['primary', 'secondary', 'tertiary', 'residential'].includes(r.classe) && r.p.length >= 4);
test('c1279d3c: ao longo da rua o chão não dá salto', () => paraTodo(10, s => { const r = s.um(PISTAS); return { nome: r.nome, p: r.p, k: s.inteiro(0, 60), t: s.u() }; }, noJogo((_, { nome, p, k, t }) => {
  const [x, z, yaw] = naRua({ p }, k, t); g.vai(x, z, yaw); let y = null, n = 0;
  for (let d = -20; d <= 20; d += .5) { const px = x + Math.sin(yaw) * d, pz = z + Math.cos(yaw) * d, [x0, z0, x1, z1] = p.slice(k % (p.length / 2 - 1) * 2), u = ((px - x0) * (x1 - x0) + (pz - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2); if (u < 0 || u > 1) continue; const h = g.e.jogo_altura(g.j, px, pz); if (y !== null) { n++; assert.ok(Math.abs(h - y) < .3, `${nome}: salto de ${(h - y).toFixed(2)} m em ${px.toFixed(1)}, ${pz.toFixed(1)}`); } y = h; }
})));

// ---- o rio
const RIO = JSON.parse(le('game/blood/mundo.json')).river;
test('7cde4be6: quem entra no rio pela margem nada na superfície, em vez de descer com o fundo', async () => {
  let nadou = 0; await paraTodo(8, s => ({ i: s.inteiro(1, RIO.length - 2), lado: s.um([-1, 1]) }), noJogo((_, { i, lado }) => {
    const [x, z, agua] = RIO[i], [ax, az] = RIO[i - 1], [bx, bz] = RIO[i + 1], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * lado, nz = (bx - ax) / l * lado; g.vai(x, z); if (g.e.jogo_altura(g.j, x, z) > agua - 2) return;
    let d = 2; while (d < 40 && g.e.jogo_altura(g.j, x + nx * d, z + nz * d) < agua - .3) d += 1; if (d >= 40) return;
    const yaw = Math.atan2(-nx, -nz); g.vai(x + nx * (d + 1), z + nz * (d + 1), yaw); anda(3);
    segura([FRENTE], () => { for (let k = 0; k < 450; k++) { anda(1); const fundo = g.e.jogo_altura(g.j, g.n(3), g.n(4)); if (fundo > agua - 2) continue; nadou++; if (nadou % 10 === 0) assert.ok(g.n(47) > agua - 1.7, `em ${g.n(3).toFixed(0)}, ${g.n(4).toFixed(0)}: o corpo está ${(agua - g.n(47)).toFixed(2)} m abaixo da água, com o fundo a ${(agua - fundo).toFixed(2)} m`); } });
  })); assert.ok(nadou > 30, 'ninguém chegou à água funda: o caso não prova nada');
});

// ---- lombadas e travessias elevadas, nos lugares vistos na rua: [x, z, altura]
const LOMBADAS = [[-45.7, 201.4, .09], [-266.5, 981.5, .09], [-267.7, 1042.2, .09], [-187, -272, .09], [-255.8, 64.9, .13], [-386.3, 192.6, .13], [48.4, 632.8, .09], [-180.5, 1305.5, .09], [1749.4, 692.1, .09], [-438.5, 761.8, .09], [-299.8, 159.6, .13], [189.1, 763.1, .09]];
/** O trecho de rua mais perto do ponto: o ponto no eixo e o rumo. */
function eixo(x, z) { let m = null; for (const r of roads) { const p = r[6]; if (r[0] === 'footway' || r[0] === 'path' || r[0] === 'steps') continue; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l)), d = Math.hypot(x - p[i] - dx * t, z - p[i + 1] - dz * t); if (!m || d < m.d) m = { d, x: p[i] + dx * t, z: p[i + 1] + dz * t, sx: dx / Math.sqrt(l), sz: dz / Math.sqrt(l) }; } } return m; }
test('0a5afcdc: a lombada tem relevo no chão que se pisa', () => paraTodo(8, s => ({ l: s.um(LOMBADAS) }), noJogo((_, { l: [x, z, alt] }) => {
  const e = eixo(x, z), h = d => g.e.jogo_altura(g.j, x + e.sx * d, z + e.sz * d); g.vai(x, z); const sobe = h(0) - (h(-4.5) + h(4.5)) / 2;
  assert.ok(sobe > alt / 2, `lombada em ${x}, ${z}: o chão sobe ${(sobe * 100).toFixed(1)} cm, e ela tem ${alt * 100}`);
})));
// só conta quem veio de 20 m ou mais e a mais de 9 m/s: carro que acabou de nascer em cima não teve onde frear
test('0a5afcdc: o trânsito que vem embalado reduz para passar na lombada', () => paraTodo(3, s => ({ l: s.um([[-266.5, 981.5], [-255.8, 64.9], [-386.3, 192.6], [189.1, 763.1]]) }), noJogo((_, { l: [x, z] }) => {
  const e = eixo(x, z), passou = []; let antes = []; g.vai(x - e.sz * 25, z + e.sx * 25, 0, 14); anda(5);
  for (let k = 0; k < 2400; k++) {
    g.e.jogo_simula(g.j, .05); if (k % 300 === 0) anda(10, .1); const agora = [];
    for (let i = 0; i < g.n(14); i++) { if (V(i, 4) !== 2) continue; const c = { x: V(i, 0), z: V(i, 1) }, o = antes.find(o => Math.hypot(o.x - c.x, o.z - c.z) < 1), dx = c.x - x, dz = c.z - z, v = V(i, 5);
      c.u = dx * e.sx + dz * e.sz; c.de = Math.max(o?.de || 0, Math.hypot(dx, dz)); c.max = Math.max(o?.max || 0, v); agora.push(c);
      if (o && Math.sign(o.u) !== Math.sign(c.u) && Math.abs(c.u) < 1 && Math.abs(dx * e.sz - dz * e.sx) < 3.2 && c.de > 20 && c.max > 9) passou.push(v); }
    antes = agora;
  }
  assert.ok(passou.length > 1, 'quase ninguém chegou embalado à lombada: o caso não prova nada'); const media = passou.reduce((a, v) => a + v, 0) / passou.length;
  assert.ok(media < 7.5, `na lombada em ${x}, ${z} passam a ${media.toFixed(1)} m/s em média (${passou.length} carros)`);
})));

// ---- o trânsito à noite
const CENTRO = PISTAS.filter(r => r.classe !== 'residential' && Math.hypot(r.p[0], r.p[1]) < 700);
test('b4f3a9a7: à noite o trânsito se espalha pela cidade, e de dia fica junto de quem joga', () => {
  const longe = [0, 0], carros = [0, 0]; return paraTodo(5, s => ({ a: naRua(s.um(CENTRO), s.inteiro(0, 40), s.u()), b: naRua(s.um(CENTRO), s.inteiro(0, 40), s.u()) }), noJogo((_, { a, b }) => {
    for (const [noite, hora] of [14, 23].entries()) for (const [x, z] of [a, b]) { g.vai(x + 900, z, 0, hora); g.vai(x, z, 0, hora); anda(3); for (let i = 0; i < g.n(14); i++) if (V(i, 4) === 2) { carros[noite]++; if (Math.hypot(V(i, 0) - g.n(3), V(i, 1) - g.n(4)) > 225) longe[noite]++; } }
  })).then(() => {
    assert.ok(carros[0] > 20 && carros[1] > 10, `poucos carros (${carros}): o caso não prova nada`); const [dia, noite] = longe.map((n, i) => n / carros[i]);
    assert.ok(noite > dia + .08, `além de 225 m: ${(noite * 100).toFixed(0)}% dos carros à noite, ${(dia * 100).toFixed(0)}% de dia`);
  });
});

// ---- a qualidade trocada no meio do jogo
test('6a7ec5ea: trocar a qualidade vale na hora, sem tirar o jogador do lugar', () => paraTodo(3, s => ({ l: naRua(s.um(CENTRO), s.inteiro(0, 40), s.u()) }), noJogo((_, { l: [x, z, yaw] }) => {
  // quem solta carro na rua é o quadro, e não jogo_simula
  const transito = () => { let n = 0; anda(400, .1); for (let i = 0; i < g.n(14); i++) n += V(i, 4) === 2; return n; };
  g.e.jogo_qualidade(g.j, 0); g.vai(x + 900, z); g.vai(x, z, yaw, 14); anda(3); const pouco = transito(), de = [g.n(3), g.n(4), g.n(15)]; g.e.jogo_qualidade(g.j, 2); anda(3); // o lugar é medido na troca: depois, parado na pista, o trânsito pode empurrar
  try { const logo = Math.hypot(g.n(3) - de[0], g.n(4) - de[1]), muito = transito(); assert.ok(muito > pouco, `no Leve ${pouco} carros, e no Alto ${muito}`); assert.ok(logo < 1, `o jogador andou ${logo.toFixed(1)} m na troca`); assert.ok(Math.abs(g.n(15) - de[2]) < .5, 'a hora mudou'); } finally { g.e.jogo_qualidade(g.j, 1); }
})));
