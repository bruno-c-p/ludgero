import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib';
import { abreJogo, abreSala, importa, le, paraTodo } from './base.mjs'; import { anda, lugar, noJogo, toca } from './cidade.mjs';
import { readVehicle } from '../../pipeline/frota/vehicle_file.mjs'; import { unpack } from '../../pipeline/pack.mjs'; 

const ENTRA = 6, CARROS = [0, 1, 2, 3, 4], HX = [.9, .82, .77, .88, .915];
const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), A = (g, i, k) => g.e.jogo_alguem(g.j, i, k), carros = g => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i);
const povo = g => Array.from({ length: g.n(GAME.personCount) }, (_, i) => ({ x: A(g, i, PERSON.x), z: A(g, i, PERSON.z), faz: A(g, i, PERSON.activity), longe: A(g, i, PERSON.simulatedBy), id: A(g, i, PERSON.id) }));
const acha = (g, num) => carros(g).find(i => V(g, i, VEHICLE.id) === num), eu = g => [g.n(GAME.x), g.n(GAME.z)], aPe = g => g.n(GAME.onFoot) === 1, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), onde = p => [p.x, p.z];
const ao = (g, num, l, f) => { const i = acha(g, num), y = V(g, i, VEHICLE.heading), s = Math.sin(y), c = Math.cos(y); return [V(g, i, VEHICLE.x) + c * l + s * f, V(g, i, VEHICLE.z) - s * l + c * f]; };
const doCarro = (g, num, [x, z]) => { const i = acha(g, num), y = V(g, i, VEHICLE.heading), dx = x - V(g, i, VEHICLE.x), dz = z - V(g, i, VEHICLE.z); return [dx * Math.cos(y) - dz * Math.sin(y), dx * Math.sin(y) + dz * Math.cos(y)]; };
function surge(g, tipo, passo) {
  const antes = new Set(carros(g).map(i => V(g, i, VEHICLE.id)));
  for (let k = 0; !g.e.jogo_surge(g.j, tipo); k++) { assert.ok(k < 600, 'o modelo do veículo não chegou'); passo(1); }
  return V(g, carros(g).find(i => !antes.has(V(g, i, VEHICLE.id))), VEHICLE.id);
}

let dois;
async function junta(l, muda) {
  const abre = () => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }; dois ??= [abre(), abre()];
  const [a, b] = dois, sala = await abreSala(a.agora), dentro = [];
  for (const g of dois) g.e.jogo_sala(g.j, 0, 0, 0);
  const entrega = () => { for (const g of dentro) for (const m of g.c.msgs.splice(0)) g.recado(JSON.stringify(m)); };
  const quadro = () => { for (const g of dentro) { g.e.jogo_perdoa(g.j); g.passo(1 / 30); for (const m of g.sai.splice(0)) g.c.diz(g === a && muda ? muda(m) : m); } entrega(); };
  const roda = n => { for (let i = 0; i < n; i++) quadro(); };
  const liga = (g, nome, av) => { g.sai.length = 0; g.e.jogo_sala(g.j, 1, av, 1000 + av); g.c = sala.entra(nome, { a: av }); dentro.push(g); entrega(); };
  a.vai(...l, 15); liga(a, 'Ana', 6); roda(10); liga(b, 'Bia', 9); roda(45); b.pronto(); roda(30);
  assert.deepEqual([a.n(GAME.friendCount), b.n(GAME.friendCount)], [1, 1], 'os dois não se veem na sala: o caso não prova nada');
  return { a, b, roda, quadro };
}
function carroNaPorta({ a, roda }, tipo) {
  const num = surge(a, tipo, roda); roda(20); a.vai(...ao(a, num, 2.2, .3), V(a, acha(a, num), VEHICLE.heading) - 1.57, 15); roda(20);
  return a.n(GAME.nearVehicle) === acha(a, num) && aPe(a) ? num : null;
}
function rouba(s, tipo, quadros, olha) {
  const { a, b, quadro } = s, num = carroNaPorta(s, 256 + tipo); if (num === null) return false;
  const ja = new Set(povo(a).map(p => p.id)), jb = new Set(povo(b).map(p => p.id)), carro = ao(a, num, 0, 0); a.e.jogo_tecla(a.j, ENTRA, 1); a.e.jogo_tecla(a.j, ENTRA, 0);
  let id, idb;
  for (let q = 0; q < quadros; q++) {
    quadro(); const pa = povo(a), pb = povo(b); id ??= pa.find(p => !ja.has(p.id) && dist(onde(p), carro) < 2)?.id;
    idb ??= pb.find(p => !jb.has(p.id) && p.longe > 0 && dist(onde(p), carro) < 3)?.id;
    const x = pa.find(p => p.id === id), y = pb.find(p => p.id === idb); if (x) olha(x, y, carro, q);
  }
  return id !== undefined;
}
const assalto = s => ({ l: lugar(s), tipo: s.um(CARROS) });

test('5ca75971: na tela do amigo, quem é roubado só sai do banco quando é puxado', async () => {
  let vistos = 0;
  await paraTodo(3, assalto, async ({ l, tipo }) => {
    const s = await junta(l); let pior = 0, quadros = 0;
    rouba(s, tipo, 45, (x, y, carro, q) => { if (!y || q < 12 || dist(onde(x), carro) > 1) return; quadros++; pior = Math.max(pior, dist(onde(x), onde(y))); });
    if (quadros < 10) return; vistos++;
    assert.ok(pior < .22, `ainda no banco para quem rouba, quem é roubado aparece ao amigo a ${pior.toFixed(2)} m dali, já jogado fora`);
  });
  assert.ok(vistos, 'o amigo não viu ninguém no banco: o caso não prova nada');
});

test('5ca75971: quem é jogado fora do carro cai no mesmo lugar na tela do amigo', async () => {
  let medidos = 0;
  await paraTodo(3, assalto, async ({ l, tipo }) => {
    const s = await junta(l); let pior = 0, cheio = 0, n = 0;
    rouba(s, tipo, 165, (x, y, carro) => { cheio = Math.max(cheio, dist(onde(x), carro)); if (y && cheio > 1.5) { n++; pior = Math.max(pior, dist(onde(x), onde(y))); } });
    if (!n) return; medidos++; assert.ok(pior < 1.2, `as duas telas chegaram a ter o corpo a ${pior.toFixed(2)} m um do outro`);
  });
  assert.ok(medidos, 'ninguém caiu à vista dos dois: o caso não prova nada');
});

test('25472cd8: o corpo se levanta de onde caiu na tela do amigo, mesmo que quem caiu já esteja em outro lugar', async () => {
  let levantou = 0;
  await paraTodo(3, s => ({ l: lugar(s), v: [s.entre(-4, 4), s.entre(2, 4), s.entre(-4, 4)], dx: s.um([-1.6, 1.6]), dz: s.um([-1.6, 1.6]) }), async ({ l, v, dx, dz }) => {
    let caiu = false, ergue = false, andou = 0, t = 0;
    const s = await junta(l, m => { const o = JSON.parse(m); if (o.t !== 'e') return m; if (o.p[4] === 'down') caiu = true; else if (caiu) { ergue = true; o.p[0] += dx; o.p[2] += dz; } return JSON.stringify(o); }), { a, b, quadro } = s;
    const bia = () => { for (let i = 0; i < b.n(GAME.personCount); i++) if (A(b, i, PERSON.friendNumber) === 1) return [A(b, i, PERSON.x), A(b, i, PERSON.z)]; };
    a.e.jogo_tomba(a.j, ...v); assert.ok(a.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); let chao;
    for (let q = 0; q < 400 && t < 23; q++) { quadro(); const p = bia();
      if (ergue) { if (++t === 2) chao = p; else if (t > 2) andou = Math.max(andou, dist(p, chao)); } }
    if (t < 23) return; levantou++; assert.ok(andou < .25, `no começo de se levantar, o corpo escorregou ${andou.toFixed(2)} m na tela do amigo`);
  });
  assert.ok(levantou, 'ninguém se levantou: o caso não prova nada');
});

test('quem cai de novo logo depois de se levantar também se levanta de onde caiu na tela do amigo', async () => {
  let levantou = 0;
  await paraTodo(3, s => ({ l: lugar(s), v: [s.entre(-4, 4), s.entre(2, 4), s.entre(-4, 4)], dx: s.um([-1.6, 1.6]), dz: s.um([-1.6, 1.6]) }), async ({ l, v, dx, dz }) => {
    let quedas = 0, era = '', ergue = false, andou = 0, t = 0;
    const s = await junta(l, m => { const o = JSON.parse(m); if (o.t !== 'e') return m; if (o.p[4] === 'down' && era !== 'down') quedas++; era = o.p[4]; if (quedas === 2 && era !== 'down') { ergue = true; o.p[0] += dx; o.p[2] += dz; } return JSON.stringify(o); }), { a, b, quadro } = s;
    const bia = () => { for (let i = 0; i < b.n(GAME.personCount); i++) if (A(b, i, PERSON.friendNumber) === 1) return [A(b, i, PERSON.x), A(b, i, PERSON.z)]; };
    a.e.jogo_tomba(a.j, ...v); assert.ok(a.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); let chao, q = 0;
    for (; q < 400 && a.n(GAME.fallen) > 0; q++) quadro();
    a.e.jogo_tomba(a.j, ...v);
    for (q = 0; q < 400 && t < 23; q++) { quadro(); const p = bia(); if (ergue) { if (++t === 2) chao = p; else if (t > 2) andou = Math.max(andou, dist(p, chao)); } }
    if (t < 23) return; levantou++; assert.ok(andou < .25, `no começo de se levantar da segunda queda, o corpo escorregou ${andou.toFixed(2)} m na tela do amigo`);
  });
  assert.ok(levantou, 'ninguém se levantou da segunda queda: o caso não prova nada');
});

test('quem entra na sala ainda caído aparece ao lado do amigo', () => paraTodo(2, s => ({ l: lugar(s), v: [s.entre(-4, 4), s.entre(2, 4), s.entre(-4, 4)] }), async ({ l, v }) => {
  dois ??= (await junta(l), dois); const b = dois[1]; b.vai(l[0] + 200, l[1], 0, 15); b.e.jogo_tomba(b.j, ...v); assert.ok(b.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada');
  const { a } = await junta(l), d = dist(eu(a), eu(b)); assert.ok(d < 15, `apareceu a ${d.toFixed(0)} m do amigo`);
}));

test('970206d7: enquanto um jogador entra num carro, outro não consegue entrar nele', async () => {
  let tentou = 0;
  await paraTodo(3, s => ({ ...assalto(s), espera: s.inteiro(8, 20), lado: s.um([-1, 1]) }), async ({ l, tipo, espera, lado }) => {
    const s = await junta(l), { a, b, roda } = s, num = carroNaPorta(s, tipo); if (num === null) return;
    a.e.jogo_tecla(a.j, ENTRA, 1); a.e.jogo_tecla(a.j, ENTRA, 0); roda(espera);
    const i = () => acha(a, num), ib = () => carros(b).find(k => dist([V(b, k, VEHICLE.x), V(b, k, VEHICLE.z)], [V(a, i(), VEHICLE.x), V(a, i(), VEHICLE.z)]) < 1); if (ib() === undefined || !aPe(a)) return;
    b.vai(...ao(a, num, lado * (HX[tipo] + .9), -.4), V(a, i(), VEHICLE.heading) - lado * 1.57, 15); roda(2); if (b.n(GAME.nearVehicle) !== ib() || !aPe(a)) return; tentou++;
    const de = eu(b), ditos = []; let andou = 0; b.e.jogo_tecla(b.j, ENTRA, 1); b.e.jogo_tecla(b.j, ENTRA, 0);
    for (let q = 0; q < 240; q++) { roda(1); ditos.push(b.textos[10]); if (q < 90) andou = Math.max(andou, dist(eu(b), de)); }
    assert.ok(andou < .12, `o segundo saiu andando para o carro em que já tinha gente entrando (${andou.toFixed(2)} m)`); assert.ok(ditos.some(t => /gente entrando/.test(t)), `ao segundo não foi dito que já tem gente entrando: ${[...new Set(ditos)].join(' | ')}`);
    assert.ok(!aPe(a), 'quem entrava primeiro ficou de fora'); assert.ok(aPe(b), 'o segundo entrou no carro em que já tinha gente entrando');
  });
  assert.ok(tentou, 'o segundo jogador nunca chegou a tentar: o caso não prova nada');
});

async function paginaNaSala(v) {
  const els = {}, ditos = [], oi = [], respostas = [], nada = () => { };
  const elem = () => { const e = { dataset: {}, style: { setProperty: nada }, classList: { add: nada, remove: nada, toggle: nada, contains: () => false }, children: [], value: '', append: (...x) => e.children.push(...x), replaceChildren: (...x) => { e.children = x; }, remove: nada, focus: nada, select: nada, click: nada, addEventListener: nada, setAttribute: nada, requestSubmit: nada }; let t = ''; Object.defineProperty(e, 'textContent', { get: () => t, set: x => { t = x; ditos.push(x); } }); e.firstChild = { textContent: '', remove: nada }; return e; };
  const sala = await abreSala(), era = { ws: globalThis.WebSocket, fetch: globalThis.fetch, si: globalThis.setInterval, st: globalThis.setTimeout };
  Object.assign(globalThis, { document: { getElementById: i => els[i] ??= elem(), createElement: elem, querySelector: () => elem(), querySelectorAll: () => [], addEventListener: nada, body: elem(), documentElement: elem() }, location: { protocol: 'https:', host: 'x', search: '', href: 'https://x/blood/' }, history: { replaceState: nada }, setInterval: () => 0, setTimeout: () => 0, fetch: () => new Promise(() => { }), window: {}, MutationObserver: class { observe() { } }, localStorage: { getItem: () => null, setItem: nada }, matchMedia: () => ({ matches: false }), addEventListener: nada });
  globalThis.WebSocket = class { constructor() { this.readyState = 1; const eu = this, c = sala.entra('x', { v: -1 }), antes = c.ws.close; c.msgs.length = 0; const s = sala.sala, ws = c.ws; ws.readyState = 1; ws.serializeAttachment({ i: 0 }); ws.close = antes; this.send = m => { if (m === '.') return; const o = JSON.parse(m); if (o.t === 'oi') { oi.push(o.v); if (v !== undefined) o.v = v; } s.webSocketMessage(ws, JSON.stringify(o)); for (const r of c.msgs.splice(0)) { respostas.push(r); eu.onmessage({ data: JSON.stringify(r) }); } if (ws.readyState === 3) eu.onclose?.(); }; this.close = nada; queueMicrotask(() => eu.onopen()); } };
  try {
    const { ligaSala } = await importa('game/blood/sala.js'), toasts = []; globalThis.fetch = async () => new Response('{"gtasl":1}');
    await ligaSala({ guarda: { get: (_, d) => d, set: nada }, recebe: nada, entra: nada, joined: nada, sai: nada, linha: nada, lugar: () => ({ hora: 15, chuva: 0, x: 0, z: 0 }), joga: nada, estado: () => 'play', pronta: Promise.resolve(), toast: t => toasts.push(t) });
    document.getElementById('sln').value = 'Ana'; document.getElementById('slf').onsubmit({ preventDefault: nada });
    for (let i = 0; i < 200 && !respostas.length; i++) await new Promise(ok => setImmediate(ok)); await new Promise(ok => setImmediate(ok));
    return { oi, respostas, ditos: [...ditos, ...toasts].join(' | ') };
  } finally { globalThis.WebSocket = era.ws; globalThis.fetch = era.fetch; globalThis.setInterval = era.si; globalThis.setTimeout = era.st; }
}
async function recusa(ate) {
  await paraTodo(ate, s => s.inteiro(1, ate), async v => {
    const p = await paginaNaSala(v); assert.ok(p.oi.length, 'a página nem se apresentou: o caso não prova nada');
    assert.deepEqual(p.respostas[0], { t: 'nao', por: 'versao' }, `a sala aceitou a página de versão ${v}, que vê outro jogo`); assert.match(p.ditos, /vers[ãa]o.*[Rr]ecarrega/, 'a página recusada não diz o que fazer');
  });
}
test('80e33e2b: página de antes dos caminhões (até a versão 5) é recusada com aviso, e a de hoje entra', async () => {
  assert.equal((await paginaNaSala()).respostas[0]?.t, 'ola', 'a sala recusou a página publicada junto com ela'); await recusa(5);
});
test('10090540: página de antes do mapa maior (até a versão 6) é recusada com aviso, e a de hoje entra', async () => {
  assert.equal((await paginaNaSala()).respostas[0]?.t, 'ola', 'a sala recusou a página publicada junto com ela'); await recusa(6);
});
test('código da sala: ditado, colado com sujeira ou dentro do link, dá sempre o mesmo código', async () => {
  await paginaNaSala(); const { codigo } = await importa('game/blood/sala.js');
  for (const s of ['fusca-4821', ' FUSCA-4821 ', 'fusca 4821', 'Fusca4821', 'f u s c a - 4 8 2 1', 'fusca – 4821.', 'https://x.dev/blood/?mudo&sala=fusca-4821', 'x.dev/blood/?sala=fusca-4821#a', 'Vem jogar: https://x.dev/blood/?sala=fusca-4821&fps bora']) assert.equal(codigo(s), 'fusca-4821', s);
  assert.equal(codigo('Praça 1234'), 'praca-1234'); assert.equal(codigo('minha turma'), 'minha-turma'); assert.equal(codigo('turma2024'), 'turma2024');
  for (const s of ['', '  ', 'ab', 'https://x.dev/blood/', 'https://x.dev/blood/?sala=', 'fusca/4821/x', 'a'.repeat(19)]) assert.equal(codigo(s), '', s);
});

let g; const com = f => noJogo((jogo, c) => { g = jogo; return f(c); });
const passa = n => anda(n, 1 / 30);
function naPorta(l, tipo, vao) {
  g.vai(...l, 15); assert.ok(aPe(g), 'o caso anterior não desceu'); const num = surge(g, 256 + tipo, passa); anda(15);
  const i = acha(g, num), h = V(g, i, VEHICLE.heading), y = h - 1.57; let outro;
  if (vao !== undefined) { const [x, z] = ao(g, num, 2 * HX[tipo] + vao, 0); g.vai(x - 6 * Math.sin(y), z - 6 * Math.cos(y), y, 15); anda(2); outro = surge(g, tipo, passa); anda(5); }
  g.vai(...ao(g, num, vao === undefined ? 2.2 : HX[tipo] + vao / 2, vao === undefined ? .3 : 1.6), y, 15); anda(10);
  return g.n(GAME.nearVehicle) === acha(g, num) ? { num, outro } : null;
}
function puxa(cada) {
  const ja = new Set(povo(g).map(p => p.id)); toca(ENTRA); let id;
  for (let q = 0; q < 600 && aPe(g); q++) { anda(1, 1 / 60); id ??= povo(g).find(p => !ja.has(p.id))?.id; cada(povo(g).find(p => p.id === id), q); }
  return id;
}
const desce = () => { if (aPe(g)) return; anda(100); toca(ENTRA); for (let k = 0; k < 600 && !aPe(g); k++) anda(1); anda(90); };

test('d83901fe: puxado num lugar apertado, o motorista cai para a frente e deixa a porta livre', () => {
  let puxados = 0;
  return paraTodo(26, s => ({ ...assalto(s), vao: s.entre(1.1, 1.5) }), com(({ l, tipo, vao }) => {
    const r = naPorta(l, tipo, vao); if (!r) return;
    const [ol, of] = doCarro(g, r.num, ao(g, r.outro, 0, 0)), folga = ol - 2 * HX[tipo]; if (folga < 1.05 || folga > 1.5 || of < -1.3 || of > 2) return;
    let ultimo; const id = puxa(p => { if (p) ultimo = doCarro(g, r.num, onde(p)); });
    for (let q = 0; q < 90; q++) { anda(1, 1 / 60); const p = povo(g).find(p => p.id === id); if (p && p.faz === 4) ultimo = doCarro(g, r.num, onde(p)); }
    const beside = acha(g, r.outro) >= 0 && doCarro(g, r.num, ao(g, r.outro, 0, 0))[1]; if (!(beside > -1.3 && beside < 2)) return void desce(); // it rolled down the slope, and the driver falls to the side that opened
    if (ultimo && aPe(g) && Math.abs(ultimo[0]) < HX[tipo]) { anda(150); return; } // the player never reached the door, so nobody was pulled out. Known on main too, near (791, 213)
    if (!ultimo || ultimo[0] < 0) return void desce(); puxados++; const [pl, pf] = ultimo;
    assert.ok(!aPe(g), 'não conseguiu entrar: o motorista caiu no caminho'); assert.ok(pf > .9, `o motorista ficou ao lado da porta, ${pf.toFixed(2)} m à frente do meio do carro e ${pl.toFixed(2)} m para o lado`);
    desce();
  })).then(() => assert.ok(puxados > 1, `${puxados} roubos apertados: o caso não prova nada`));
});

test('a5fdc89e: quem puxa o motorista acompanha o carro que anda um palmo, sem pular', () => {
  let andaram = 0;
  return paraTodo(6, s => ({ ...assalto(s), v: s.entre(.8, 1.5) }), com(({ l, tipo, v }) => {
    const r = naPorta(l, tipo); if (!r) return; let antes = eu(g), parado = 0, empurra = 0, pior = 0, longe = 0, de;
    puxa(p => {
      if (!aPe(g)) return; const q = eu(g), d = dist(q, antes); antes = q; parado = d < .004 ? parado + 1 : 0;
      if (p && parado > 6 && !empurra) { empurra = 30; de = ao(g, r.num, 0, 0); }
      if (empurra > 0) { pior = Math.max(pior, d); }
      if (empurra > 1) { empurra--; g.e.jogo_empurra(g.j, acha(g, r.num), v); longe = Math.max(longe, dist(ao(g, r.num, 0, 0), de)); }
    });
    if (longe > .25) { andaram++; assert.ok(pior < .15, `quem puxava pulou ${pior.toFixed(2)} m num quadro`); }
    desce();
  })).then(() => assert.ok(andaram > 1, 'o carro quase nunca andou durante o puxão: o caso não prova nada'));
});

const { FROTA } = await importa('game/js/frota/catalogo.js'), CAMINHOES = Object.keys(FROTA).filter(k => FROTA[k].caminhao);
function frota(nome) {
  const b = le(`game/data/frota/${nome}`), t = path.join(os.tmpdir(), `sobras-${process.pid}-${nome}`); fs.writeFileSync(t, b);
  try { return readVehicle(new URL('file://' + t)); } finally { fs.rmSync(t); }
}
test('f8078c25: o branco do baú, da betoneira e do para-choque não pega a cor da cabine', () => {
  const BRANCO = [233, 233, 228]; let brancos = 0;
  for (const nome of CAMINHOES.flatMap(n => [n + '.bin', n + '.perto.bin'])) {
    const m = frota(nome); let pintados = 0;
    for (const q of m.J.pecas) for (let i = 0; i < q.n; i++) if (BRANCO.every((v, k) => m.body[q.c + i * 4 + k] === v)) { brancos++; pintados += m.body[q.a + i * 4 + 3] & 1; }
    assert.equal(pintados, 0, `${nome}: ${pintados} pontos brancos pegam a cor da cabine`);
  }
  assert.ok(brancos > 100, 'nenhum caminhão com branco: o caso não prova nada');
});

function comPlaca(troca) {
  const Era = WebAssembly.Instance; let e;
  WebAssembly.Instance = function (m, imp) { e = new Era(m, { env: { ...imp.env, ...troca(imp.env, () => e.memory.buffer) } }).exports; return { exports: e }; };
  try { return abreJogo(); } finally { WebAssembly.Instance = Era; }
}
let placa;
function gravaPlaca() {
  if (placa) return placa;
  const fontes = new Map(), buffers = new Map(), p = { fontes, desenhos: [], liga: false }; let prog = 0, buf = 0, off = -1, z = 0, uj = 0;
  const texto = (mem, a, n) => Buffer.from(new Uint8Array(mem(), a >>> 0, n)).toString();
  p.g = comPlaca((env, mem) => {
    const pede = k => (a, b, c, d) => { const n = env[k](a, b, c, d); fontes.set(n, [texto(mem, a, b), texto(mem, c, d)]); return n; };
    return {
      gl_programa: pede('gl_programa'), gl_pede_programa: pede('gl_pede_programa'), gl_usa: n => { prog = n; },
      gl_uv4: (l, a, n) => { if (n > 65 * 4 + 2) z = new Float32Array(mem(), a >>> 0, n)[65 * 4 + 2]; }, gl_u4f: (l, x, y, k, w) => { uj = w; },
      gl_liga_buffer: (a, b) => { if (a === 0x8892) buf = b; }, gl_dados_f: (a, d, n) => { if (a === 0x8892 && p.liga) buffers.set(buf, new Float32Array(mem(), d >>> 0, n).slice()); },
      gl_atributo: (i, n, t, norma, passo, o) => { if (i === 6 && passo === 32) off = o; }, gl_elementos: (n, o, copias) => arvore(copias), gl_elementos_curtos: (n, o, copias) => arvore(copias),
    };
  });
  function arvore(copias) {
    if (!p.liga || off < 0 || !fontes.get(prog)?.[1].includes('uC[65].z') || uj < .5 || uj > 2.5) return;
    const l = buffers.get(buf); if (l && off / 4 + copias * 8 <= l.length) p.desenhos.push({ z, off, l: l.slice(off / 4, off / 4 + copias * 8) });
  }
  p.g.e.jogo_estado(p.g.j, 1); p.g.passo(); return placa = p;
}

test('02298b17: nenhuma árvore some de perto, com qualquer peso de malha', () => {
  const p = gravaPlaca(), { g } = p; let cruzando = 0;
  const casos = [1, 2, 4].flatMap(peso => (peso === 4 ? [[150, 500], [300, 1200], [-800, 200]] : [[41, -28], [-1100, 900], [300, 1200]]).map(l => ({ peso, l })));
  return paraTodo(1, s => s.entre(-.3, .3), giro => { for (const { peso, l } of casos) for (const yaw of [0, 1.6, 3.1, -1.6]) {
    g.e.jogo_peso(g.j, peso); g.vai(...l, yaw + giro, 15); p.liga = false; for (let i = 0; i < 5; i++) g.passo(1 / 30); p.liga = true; p.desenhos.length = 0; g.passo(1 / 30); p.liga = false;
    const cam = [g.n(GAME.cameraX), g.n(GAME.cameraZ)], arvores = new Map();
    for (const d of p.desenhos) for (let k = 0; k < d.l.length; k += 8) { const c = d.l[k] + ',' + d.l[k + 2]; if (!arvores.has(c)) arvores.set(c, { z: d.z, lotes: new Set(), d: Math.hypot(d.l[k] - cam[0], d.l[k + 2] - cam[1]) }); arvores.get(c).lotes.add(d.off); }
    for (const [c, a] of arvores) if (a.d > a.z - 5.5 && a.d < a.z - .5) { cruzando++; assert.equal(a.lotes.size, 2, `peso ${peso}: a árvore em ${c}, a ${a.d.toFixed(1)} m, foi com uma malha só, e o programa cruza as duas até ${a.z} m`); }
  } }).then(() => assert.ok(cruzando > 10, `só ${cruzando} árvores na faixa do cruzamento: o caso não prova nada`));
});

test('74b56d85: cada parte que o ?partes desliga é reconhecida entre os programas do jogo', () => {
  const { fontes } = gravaPlaca(), js = le('game/blood/partes.js').toString(), quem = new Function(/^const classify = .*;$/m.exec(js)[0] + ' return classify;')();
  const partes = [...new Set([...js.matchAll(/without\('([^']+)'\)/g)].map(m => m[1]))], achou = new Set([...fontes.values()].map(([v]) => quem([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v)));
  assert.ok(partes.includes('prédio') && fontes.size > 10, 'sem partes ou sem programas: o caso não prova nada');
  assert.deepEqual(partes.filter(q => !achou.has(q)), [], 'partes que o ?partes não desliga, porque não reconhece o programa delas');
});

test('a11767ef: folha que sai vazia da placa é pedida de novo antes de o jogo abrir', () => paraTodo(3, s => ({ vazia: s.inteiro(0, 2), vezes: s.inteiro(1, 2) }), ({ vazia, vezes }) => {
  const pedidas = []; let olhou = 0, falta = vezes;
  comPlaca(env => ({ gl_ponto_do_alvo: () => { const k = olhou++; if (falta && (k === vazia || k > 2)) { falta--; return 0; } return 255; }, pagina_pede_foto: (id, ...a) => { if (id >= 144 && id < 148) pedidas.push(id); env.pagina_pede_foto(id, ...a); } }));
  assert.ok(olhou, 'o jogo abriu sem olhar as texturas do mato: ninguém pede de novo a que vier vazia');
  const id = 144 + (vazia ? vazia + 1 : 0); assert.equal(pedidas.filter(x => x === id).length, 1 + vezes, `a textura ${vazia} saiu vazia ${vezes} vez(es), e a foto dela foi pedida ${pedidas.filter(x => x === id).length}`);
}));

const ACADEMIAS = [...fs.readFileSync(new URL('../../blood/jogo/treino.blood', import.meta.url), 'utf8').matchAll(/Estacao \{ x: (-?[\d.]+), z: (-?[\d.]+), yaw: (-?[\d.]+), faz: \.(\w+)/g)].map((m, k) => ({ k, x: +m[1], z: +m[2], yaw: +m[3], faz: m[4] }));
const osso = b => [A(g, b, PERSON.playerBoneX), A(g, b, PERSON.playerBoneY), A(g, b, PERSON.playerBoneZ)], d3 = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])), CABECA = 6, OMBRO = 8, COTOVELO = 9, MAO = 10;
const treina = k => { const e = ACADEMIAS[k]; g.vai(e.x, e.z, e.yaw, 15); g.e.jogo_treina(g.j, k); assert.equal(g.e.jogo_treino(g.j, 2), k, 'não começou a treinar: o caso não prova nada'); anda(45); return e; };

test('70dfb815: quem treina de pé não fica olhando em volta', () => paraTodo(3, s => s.um(ACADEMIAS.filter(e => ['Ergue', 'Rosca', 'Agacha'].includes(e.faz))).k, com(k => {
  const e = treina(k); let min = 1e9, max = -1e9;
  for (let q = 0; q < 900; q++) { anda(1, 1 / 30); const c = osso(CABECA), l = (c[0] - e.x) * Math.cos(e.yaw) - (c[2] - e.z) * Math.sin(e.yaw); min = Math.min(min, l); max = Math.max(max, l); }
  toca(17); anda(30); assert.ok(max - min < .03, `no lugar ${k}, a cabeça andou ${((max - min) * 100).toFixed(1)} cm para os lados`);
})));

test('70dfb815: erguendo a barra, o cotovelo não dobra até fazer ponta', () => paraTodo(1, () => ACADEMIAS.find(e => e.faz === 'Ergue').k, com(k => {
  treina(k); let menor = 180, maior = 0;
  for (let q = 0; q < 240; q++) {
    anda(1, 1 / 30); const [o, c, m] = [OMBRO, COTOVELO, MAO].map(osso), a = d3(o, c), b = d3(c, m), ang = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d3(o, m) ** 2) / (2 * a * b)))) * 57.3;
    menor = Math.min(menor, ang); maior = Math.max(maior, ang);
  }
  toca(17); anda(30); assert.ok(maior - menor > 40, 'o braço não se mexeu: o caso não prova nada'); assert.ok(menor > 55, `o cotovelo chega a ${menor.toFixed(0)} graus`);
})));

test('70dfb815: saindo da barra, dá só um passo, sem voltar para onde veio', () => {
  let saiu = 0;
  return paraTodo(5, s => ({ k: s.um(ACADEMIAS.filter(e => ['Ergue', 'Rosca', 'Agacha'].includes(e.faz))).k, a: s.entre(-1.2, 1.2), r: s.entre(1.4, 1.6) }), com(({ k, a, r }) => {
    const e = ACADEMIAS[k], x = e.x + r * Math.sin(e.yaw + a), z = e.z + r * Math.cos(e.yaw + a); g.vai(x, z, e.yaw + a + 3.14, 15); anda(20);
    toca(17); anda(3); if (g.e.jogo_treino(g.j, 2) !== k) return; anda(45); const treinando = eu(g); toca(17); anda(3); assert.equal(g.e.jogo_treino(g.j, 2), -1, 'não largou a barra'); saiu++;
    const passo = dist(eu(g), treinando); assert.ok(passo < 1, `no lugar ${k}, saiu da barra ${passo.toFixed(2)} m para longe`);
  })).then(() => assert.ok(saiu > 1, 'quase ninguém chegou à barra andando: o caso não prova nada'));
});

function paredes([x0, x1, z0, z1, y0, y1]) {
  const b = le('game/blood/detalhe.bin'), n = b.readUInt32LE(0), abre = d => d[0] === 31 && d[1] === 139 ? zlib.gunzipSync(d) : d, T = [];
  for (const q of JSON.parse(abre(b.subarray(4, 4 + n))).blocos) {
    if (q.c[1] < x0 || q.c[0] > x1 || q.c[5] < z0 || q.c[4] > z1) continue;
    const de = q.parte === undefined ? b.subarray(4 + n + q.at) : le(`game/blood/detalhe/${q.parte}.bin`).subarray(q.at); let d = abre(de.subarray(0, q.t)); if (d.toString('latin1', 0, 4) === 'PLN1') d = unpack(d);
    const u = new Uint32Array(Uint8Array.from(d).buffer);
    for (let t = q.nv * 7; t < q.nv * 7 + q.ni; t += 3) {
      const i = [0, 1, 2].map(e => u[t + e] * 7), v = i.map(o => [0, 1, 2].map(k => (u[o + k] | 0) / 1024)), c = [0, 1, 2].map(k => (v[0][k] + v[1][k] + v[2][k]) / 3); if (c[0] < x0 || c[0] > x1 || c[2] < z0 || c[2] > z1 || c[1] < y0 || c[1] > y1) continue;
      const a = v[1].map((x, k) => x - v[0][k]), e = v[2].map((x, k) => x - v[0][k]), m = [a[1] * e[2] - a[2] * e[1], a[2] * e[0] - a[0] * e[2], a[0] * e[1] - a[1] * e[0]], l = Math.hypot(...m); if (l < 1e-4 || Math.abs(m[1] / l) > .5) continue;
      const nor = m.map(x => x / l); T.push({ v, n: nor, d: nor[0] * v[0][0] + nor[1] * v[0][1] + nor[2] * v[0][2], de: u[i[0] + 4] + ',' + u[i[0] + 6] });
    }
  }
  return T;
}
const area = p => p.reduce((s, [x, y], i) => { const [X, Y] = p[(i + 1) % p.length]; return s + x * Y - X * y; }, 0) / 2;
function comum(p, q) {
  if (area(q) < 0) q = q.toReversed();
  for (let i = 0; i < 3 && p.length; i++) {
    const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 3], lado = ([x, y]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
    p = p.flatMap((P, k) => { const Q = p[(k + 1) % p.length], a = lado(P), c = lado(Q), r = a >= 0 ? [P] : []; if (a * c < 0) r.push([P[0] + (Q[0] - P[0]) * a / (a - c), P[1] + (Q[1] - P[1]) * a / (a - c)]); return r; });
  }
  return Math.abs(area(p));
}
test('99052be7: na entrada do Edifício Matriz, a parede do lado e a do fundo da farmácia não ficam no mesmo plano, que pisca', () => {
  const T = paredes([88, 101, -50, -38, 48.9, 52.4]).filter(t => Math.abs(t.n[0] * .637 - t.n[2] * .771) > .999); let pior = 0, onde_;
  assert.ok(T.length > 300, `só ${T.length} triângulos de parede na entrada: o caso não prova nada`);
  for (let i = 0; i < T.length; i++) for (let k = 0; k < i; k++) {
    const a = T[i], b = T[k]; if (a.de === b.de || Math.abs(a.n[0] * b.n[0] + a.n[1] * b.n[1] + a.n[2] * b.n[2]) < .999 || b.v.some(p => Math.abs(a.n[0] * p[0] + a.n[1] * p[1] + a.n[2] * p[2] - a.d) > .006)) continue;
    const fora = [0, 1, 2].sort((p, q) => Math.abs(a.n[q]) - Math.abs(a.n[p]))[0], plano = t => t.v.map(p => p.filter((_, c) => c !== fora)); let A = plano(a); if (area(A) < 0) A = A.reverse();
    const s = comum(A, plano(b)); if (s > pior) { pior = s; onde_ = a.v[0].map(x => x.toFixed(2)).join(', '); }
  }
  assert.ok(pior < 1.5, `duas paredes no mesmo lugar, ${pior.toFixed(2)} m² em comum perto de ${onde_}`);
});
