import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { A, abre, anda, hideFromOfficers, lugar, noJogo, toca, V } from './cidade.mjs';

let g; const com = f => noJogo((jogo, c) => { g = jogo; return f(c); });
const ENTRA = 6, FRENTE = 0, ESQUERDA = 2, DIREITA = 3, CORRE = 4;
const MOTOS = [5, 6, 7], CARROS = [0, 1, 2, 3, 4], HX = [.9, .82, .77, .88, .915];
const MAO_E = 10, MAO_D = 14, CORPO = [0, 6, MAO_E, MAO_D, 17, 21];
const acha = num => { for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.id) === num) return i; return -1; };
const surge = tipo => {
  const antes = new Set(Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => V(i, VEHICLE.id)));
  for (let k = 0; !g.e.jogo_surge(g.j, tipo); k++) { assert.ok(k < 600, 'o modelo do veículo não chegou'); anda(1); }
  return Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => V(i, VEHICLE.id)).find(n => !antes.has(n));
};
const ao = (num, l, f) => { const i = acha(num), y = V(i, VEHICLE.heading), s = Math.sin(y), c = Math.cos(y); return [V(i, VEHICLE.x) + c * l + s * f, V(i, VEHICLE.z) - s * l + c * f]; };
const doCarro = (num, [x, z]) => { const i = acha(num), y = V(i, VEHICLE.heading), s = Math.sin(y), c = Math.cos(y), dx = x - V(i, VEHICLE.x), dz = z - V(i, VEHICLE.z); return [dx * c - dz * s, dx * s + dz * c]; };
const eu = () => [g.n(GAME.x), g.n(GAME.z)], aPe = () => g.n(GAME.onFoot) === 1, dist = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
const chegaEm = (num, l, f = 0) => { g.vai(...ao(num, l, f), V(acha(num), VEHICLE.heading) - 1.57, 15); anda(10); };
const poe = (l, tipo, lado = 2.2) => { g.vai(...l, 15); assert.ok(aPe(), 'o caso anterior não desceu'); const num = surge(tipo); anda(15); chegaEm(num, lado, .3); return num; };
const noVeiculo = num => !aPe() && V(acha(num), VEHICLE.driver) === 1;
const desce = () => { if (aPe()) return; anda(100); toca(ENTRA); for (let k = 0; k < 600 && !aPe(); k++) anda(1); anda(90); };
const osso = b => [A(b, PERSON.playerBoneX), A(b, PERSON.playerBoneY), A(b, PERSON.playerBoneZ)];
function segue(quadros, num) {
  const r = { corpo: 0, camera: 0, bateram: false }; let a, c;
  for (let q = 0; q < quadros; q++) {
    anda(1, 1 / 60); r.bateram ||= V(acha(num), VEHICLE.speed) > .5; const o = CORPO.map(osso), cam = [g.n(GAME.cameraX), g.n(GAME.cameraY), g.n(GAME.cameraZ)];
    if (a) { o.forEach((v, k) => { r.corpo = Math.max(r.corpo, dist(v, a[k])); }); r.camera = Math.max(r.camera, dist(cam, c)); } a = o; c = cam;
  }
  return r;
}
const onde = s => ({ l: lugar(s), tipo: s.um(CARROS) });

let atras = 0;
test('a13a26ef: empurrado o carro que se rouba, o boneco vai andando atrás dele, sem pular até a porta', () => paraTodo(10, s => ({ ...onde(s), comeca: s.inteiro(20, 110), v: s.entre(3, 4.8) }), com(({ l, tipo, comeca, v }) => {
  const num = poe(l, 256 + tipo); g.e.jogo_empurra(g.j, acha(num), 0); toca(ENTRA);
  let antes = eu(), c0, andou = 0, pior = 0;
  for (let q = 0; q < 500 && aPe(); q++) {
    if (q >= comeca) { g.e.jogo_empurra(g.j, acha(num), v); c0 ??= ao(num, 0, 0); }
    anda(1, 1 / 60); if (!aPe()) break; const p = eu(); pior = Math.max(pior, dist(p, antes)); antes = p; if (c0) andou = Math.max(andou, dist(ao(num, 0, 0), c0));
  }
  atras += andou > 2; assert.ok(pior < .2, `pulou ${pior.toFixed(2)} m num quadro`); desce();
})).then(() => assert.ok(atras, 'o carro nunca andou durante o roubo: o caso não prova nada')));

let pegos = 0, picapes = 0;
test('ea7e2c88: quem é pego pela lataria de um carro ou de uma picape sai em passo de gente, sem salto', () => paraTodo(8, s => ({ l: lugar(s), a: s.um(CARROS), b: s.um([0, 1, 2, 4]), dl: s.entre(-.4, .4), df: s.entre(-1.1, 1.1) }), com(({ l, a, b, dl, df }) => {
  g.vai(...l, 15); const na = surge(a), nb = surge(b); anda(15); chegaEm(na, 2 * HX[a] + .1 + dl, df);
  g.e.jogo_encosta(g.j, acha(na), acha(nb), 1); const [bl, bf] = doCarro(nb, eu()), dentro = Math.abs(bl) < HX[b] && Math.abs(bf) < 1.8;
  let antes = eu(), pior = 0; for (let q = 0; q < 60; q++) { anda(1, 1 / 60); const p = eu(); pior = Math.max(pior, dist(p, antes)); antes = p; }
  pegos += dentro; picapes += dentro && b === 4; assert.ok(pior < .2, `${b === 4 ? 'a picape' : 'o carro'} jogou ${pior.toFixed(2)} m num quadro`);
})).then(() => assert.ok(pegos > 1 && picapes, `só ${pegos} foram pegos, ${picapes} por picape: o caso não prova nada`)));

let colados = 0;
test('ea7e2c88: colado do lado da porta, entra sem dar a volta no carro', () => paraTodo(8, s => ({ ...onde(s), folga: s.entre(0, .1), f: s.entre(-.2, .8) }), com(({ l, tipo, folga, f }) => {
  const num = poe(l, tipo); g.e.jogo_vai(g.j, ...ao(num, HX[tipo] + folga, f), 0, 15);
  if (g.n(GAME.nearVehicle) !== acha(num) || V(acha(num), VEHICLE.openDoorSide) !== 1) return; toca(ENTRA); // 1: a porta do motorista está livre; com um carro do trânsito nela, dar a volta é o certo
  let antes = eu(), andou = 0; for (let q = 0; q < 600 && aPe(); q++) { anda(1, 1 / 60); if (!aPe()) break; const p = eu(); andou += dist(p, antes); antes = p; }
  if (!noVeiculo(num)) { assert.ok(andou < 4.5, `não entrou, e andou ${andou.toFixed(1)} m`); return; }
  colados++; assert.ok(andou < 4.5, `andou ${andou.toFixed(1)} m para entrar pela porta que estava do lado`); desce();
})).then(() => assert.ok(colados > 2, 'quase ninguém entrou: o caso não prova nada')));

let montou = 0;
const naMoto = olha => com(c => {
  const num = poe(c.l, c.tipo, 1.3); if (g.n(GAME.nearVehicle) !== acha(num)) return; toca(ENTRA); const sobe = segue(200, num); if (!noVeiculo(num)) return; montou++;
  anda(60); toca(ENTRA); const volta = segue(200, num); if (sobe.bateram || volta.bateram) return; assert.ok(aPe(), 'não desceu da moto'); olha(sobe, volta);
}), moto = s => ({ l: lugar(s), tipo: s.um(MOTOS) });
test('bf0da7c2: subindo e descendo da moto, o corpo não dá salto', () => paraTodo(5, moto, naMoto((sobe, volta) => {
  assert.ok(sobe.corpo < .15, `subindo, o corpo saltou ${sobe.corpo.toFixed(2)} m`); assert.ok(volta.corpo < .15, `descendo, o corpo saltou ${volta.corpo.toFixed(2)} m`);
})).then(() => assert.ok(montou, 'não montou em nenhuma: o caso não prova nada')));
test('bf0da7c2: quem sobe na moto não vê a câmera pular para trás dela', () => paraTodo(5, moto, naMoto(sobe => assert.ok(sobe.camera < 2.5, `a câmera pulou ${sobe.camera.toFixed(1)} m num quadro`)))
  .then(() => assert.ok(montou, 'não montou em nenhuma: o caso não prova nada')));

const tombo = s => ({ l: lugar(s), v: [s.entre(-8, 8), s.entre(2, 5), s.entre(-8, 8)] });
function levanta({ l, v }, anda_) {
  g.vai(...l, 15); anda(20); g.e.jogo_tomba(g.j, ...v); assert.ok(g.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); if (anda_) g.e.jogo_tecla(g.j, FRENTE, 1);
  let antes = g.n(GAME.fallen), de, q = 0; try { for (; q < 900 && g.n(GAME.fallen) > 0; q++) { anda(1, 1 / 60); if (g.n(GAME.fallen) > antes + .05) de = q; antes = g.n(GAME.fallen); } } finally { g.e.jogo_tecla(g.j, FRENTE, 0); }
  return de === undefined || g.n(GAME.fallen) > 0 ? null : (q - de) / 60;
}
let levantou = 0;
const prazo = (anda_, max) => com(c => { const t = levanta(c, anda_); if (t === null) return; levantou++; assert.ok(t <= max, `levou ${t.toFixed(2)} s para se levantar`); });
test('bf0da7c2: quem joga fica de pé em menos de 1,85 s', () => paraTodo(8, tombo, prazo(false, 1.85)).then(() => assert.ok(levantou, 'ninguém se levantou: o caso não prova nada')));
test('bf0da7c2: quem já quer andar sai andando antes de terminar de se levantar', () => paraTodo(6, tombo, prazo(true, 1.45)).then(() => assert.ok(levantou, 'ninguém se levantou: o caso não prova nada')));

const PULA = 5;
function depoisDeParar({ l, v }, tecla) {
  g.vai(...l, 15); anda(20); g.e.jogo_tomba(g.j, ...v); assert.ok(g.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); if (tecla !== null) g.e.jogo_tecla(g.j, tecla, 1);
  let antes = g.n(GAME.fallen), rolou = 0, ergueu = null, salto = 0, o, q = 0;
  try {
    for (; q < 1200 && g.n(GAME.fallen) > 0; q++) {
      anda(1, 1 / 60); const p = CORPO.map(osso), d = o ? p.map((a, k) => dist(a, o[k])) : [0, 0]; o = p;
      if (ergueu !== null) salto = Math.max(salto, ...d); else if (Math.max(d[0], d[1]) * 60 > .5) rolou = q; if (g.n(GAME.fallen) > antes + .05) ergueu = q; antes = g.n(GAME.fallen);
    }
  } finally { if (tecla !== null) g.e.jogo_tecla(g.j, tecla, 0); }
  return ergueu === null || g.n(GAME.fallen) > 0 ? null : { t: (q - rolou) / 60, salto };
}
for (const [nome, tecla, max] of [['sem apertar nada, em até 1,6 s', null, 1.6], ['querendo andar, em até 1,1 s', FRENTE, 1.1], ['querendo pular, em até 1,1 s', PULA, 1.1]]) {
  let voltou = 0;
  test(`caído, quem joga volta a mandar no corpo depois que ele para: ${nome}, e sem salto de pose`, () => paraTodo(6, tombo, com(c => {
    const r = depoisDeParar(c, tecla); if (!r) return; voltou++;
    assert.ok(r.t <= max, `levou ${r.t.toFixed(2)} s depois de parar`); assert.ok(r.salto < .3, `um osso saltou ${r.salto.toFixed(2)} m num quadro`);
  })).then(() => assert.ok(voltou > 3, 'quase ninguém se levantou: o caso não prova nada')));
}

let trocas = 0;
test('3e563762: o comando de entrar no carro das medições vale toda vez, e não só na primeira', () => paraTodo(4, s => ({ ...onde(s), vezes: s.inteiro(3, 5) }), com(({ l, tipo, vezes }) => {
  const num = poe(l, tipo); if (g.n(GAME.nearVehicle) !== acha(num)) return;
  for (let k = 0; k < vezes; k++) { const antes = aPe(); g.e.jogo_carro(g.j); for (let q = 0; q < 500 && aPe() === antes; q++) anda(1); if (!k && aPe()) return; assert.notEqual(aPe(), antes, `no comando ${k + 1} continuou ${antes ? 'a pé' : 'no carro'}`); trocas++; anda(90); }
  if (!aPe()) desce();
})).then(() => assert.ok(trocas > 3, 'o caso não prova nada')));

let empinou = 0;
test('3e563762: a rabeta só raspa no asfalto com a moto bem empinada', () => paraTodo(4, moto, com(({ l, tipo }) => {
  const num = poe(l, tipo, 1.3); toca(ENTRA); anda(200); if (!noVeiculo(num)) return;
  g.e.jogo_tecla(g.j, FRENTE, 1); g.e.jogo_tecla(g.j, CORRE, 1);
  try {
    for (let q = 0; q < 180 && !aPe(); q++) {
      anda(1, 1 / 60); const i = acha(num), r = g.relatos[0], emp = V(i, VEHICLE.wheelie); if (V(i, VEHICLE.lean) || V(i, VEHICLE.tumble) || emp >= 1.08 || V(i, VEHICLE.speed) < 1.6) continue;
      const p = r.findIndex((v, n) => v === num && r[n + 1] === tipo && Math.abs(r[n + 2] - V(i, VEHICLE.x)) < .01); assert.ok(p >= 0, 'a moto sumiu do relato'); empinou += emp > .95;
      assert.equal(r[p + 13], 0, `raspa empinada a ${(emp * 57.3).toFixed(0)} graus`);
    }
  } finally { g.e.jogo_tecla(g.j, FRENTE, 0); g.e.jogo_tecla(g.j, CORRE, 0); }
  desce();
})).then(() => assert.ok(empinou, 'nenhuma passou dos 55 graus: o caso não prova nada')));

let guiando = 0;
test('8b512244: dirigindo qualquer carro e virando para qualquer lado, as duas mãos ficam no aro do volante', () => paraTodo(8, s => ({ l: lugar(s), tipo: s.um([...CARROS, 9, 10, 11, 21, 25, 31, 40, 50, 60, 70]), lado: s.um([null, ESQUERDA, DIREITA]) }), com(({ l, tipo, lado }) => {
  const num = poe(l, tipo, 2.4); toca(ENTRA); anda(300); if (!noVeiculo(num)) return; guiando++;
  if (lado !== null) g.e.jogo_tecla(g.j, lado, 1);
  try { anda(40, 1 / 60); for (const [mao, nome] of [[MAO_E, 'esquerda'], [MAO_D, 'direita']]) assert.ok(A(mao, PERSON.playerBoneToRim) < .09, `no carro ${tipo}, a mão ${nome} está a ${(A(mao, PERSON.playerBoneToRim) * 100).toFixed(0)} cm do aro`); } finally { if (lado !== null) g.e.jogo_tecla(g.j, lado, 0); }
  desce();
})).then(() => assert.ok(guiando > 2, 'quase não dirigiu: o caso não prova nada')));

let desceu = 0, desceuAndando = 0;
test('89f25a7a: descendo da moto, o primeiro quadro a pé não adianta a pose de quem estava montado', () => paraTodo(5, s => ({ ...moto(s), v: s.um([0, 4]) }), com(({ l, tipo, v }) => {
  const num = poe(l, tipo, 1.3); if (g.n(GAME.nearVehicle) !== acha(num)) return; toca(ENTRA); anda(200); if (!noVeiculo(num)) return; anda(60); if (!noVeiculo(num)) return;
  if (v) g.e.jogo_empurra(g.j, acha(num), v);
  // Andando, a tecla já põe o corpo ao lado da moto, com a pose ainda do quadro anterior: a mão que vale é a do último quadro desenhado, lida antes da tecla.
  const maos = () => [MAO_E, MAO_D].map(osso); let antes = maos(), salto; toca(ENTRA);
  for (let q = 0; q < 200 && salto === undefined; q++) { anda(1, 1 / 60); const agora = maos(); if (aPe()) salto = Math.max(...agora.map((o, k) => dist(o, antes[k]))); antes = agora; }
  if (g.n(GAME.fallen) > 0) return; // um carro o derrubou da moto antes de ele descer
  assert.ok(aPe(), 'não desceu da moto'); if (v) desceuAndando++; else desceu++; assert.ok(salto < .05, `no primeiro quadro a pé a mão saltou ${(salto * 100).toFixed(0)} cm`);
})).then(() => assert.ok(desceu && desceuAndando, `desceu de ${desceu} paradas e de ${desceuAndando} andando: o caso não prova nada`)));

const ARRESTS = [{ street: [43.4, -69.9], hidden: [58, -87] }, { street: [45.5, -68.1], hidden: [60, -85] }, { street: [54.9, 16.2], hidden: [72, 39] }, { street: [73.4, -158.3], hidden: [54, -136] }];
let acordou = 0;
test('f6033157: quem é preso acorda em chão firme, sem nada em volta segurando os passos', () => paraTodo(ARRESTS.length, s => ARRESTS[Math.floor(s.s / 7919) % ARRESTS.length], com(({ street, hidden }) => {
  g = abre(); hideFromOfficers(street, hidden);
  for (let q = 0; q < 1500 && g.n(GAME.wakeCountdown) <= 0; q++) g.passo(1 / 30); assert.ok(g.n(GAME.wakeCountdown) > 0 && g.n(GAME.health) > 0, `nobody was arrested at ${hidden} in 50 s`);
  for (let q = 0; g.n(GAME.wakeCountdown) > 0 && q < 600; q++) g.passo(1 / 30); g.pronto(); anda(30); acordou++;
  const [x, z] = eu(); assert.ok(Math.abs(g.n(GAME.bodyY) - g.e.jogo_altura(g.j, x, z)) < .5, 'acordou fora do chão');
  const andou = [0, 1, 2, 3].map(() => { const de = eu(); g.e.jogo_tecla(g.j, FRENTE, 1); anda(40); g.e.jogo_tecla(g.j, FRENTE, 0); anda(20); const d = dist(eu(), de); g.e.jogo_olha(g.j, Math.PI / 2, 0); return d; });
  assert.ok(Math.min(...andou) > 1, `acordou em ${x.toFixed(0)}, ${z.toFixed(0)} e andou só ${andou.map(d => d.toFixed(1))} m`);
})).then(() => assert.ok(process.env.SEMENTE || acordou >= ARRESTS.length, `only ${acordou} arrests`)));

const CAMINHOES = [52, 55, 58], MEIO = { 5: [.3, .9], 6: [.3, .9], 7: [.3, .9], 52: [1.22, 3.85], 55: [1.24, 4.95], 58: [1.25, 3.55] }, meio = t => MEIO[t] || [HX[t], 1.8];
const deLonge = (tipos, carona) => s => {
  const tipo = s.um(tipos), [hx, hz] = meio(tipo); let l, f; do { l = s.entre(-3.8, 3.8); f = s.entre(-3.8, 3.8); } while (Math.hypot(l, f) > 3.8 || Math.hypot(l, f) < 2.4 || Math.abs(l) < hx + .4 && Math.abs(f) < hz + .4);
  return { l: lugar(s), tipo, de: [carona ? -Math.abs(l) - .8 : l, f], olha: s.entre(-3.1, 3.1), carona };
};
function pede({ l, tipo, de, olha, carona }) {
  g.vai(...l, 15); assert.ok(aPe(), 'o caso anterior não desceu'); const num = surge(tipo), outro = carona && surge(2); anda(20);
  if (carona) g.e.jogo_encosta(g.j, acha(num), acha(outro), 1); g.vai(...ao(num, ...de), olha, 15); anda(20); if (g.n(GAME.nearVehicle) !== acha(num)) return 0; toca(ENTRA); return num;
}
let foram = 0;
const vaiAte = com(c => {
  const num = pede(c), [hx, hz] = meio(c.tipo); if (!num) return; let p = eu(), pes = [17, 21].map(osso), v0 = 0, andou = 0, arrasta = 0, torto = 0, tranco = 0, dentro = 9;
  for (let q = 0; q < 600 && aPe(); q++) {
    anda(1, 1 / 60); if (!aPe() || q > 2 && g.n(GAME.speed) === 0) break;
    for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.id) !== num && V(i, VEHICLE.speed) > .5 && dist(eu(), [V(i, VEHICLE.x), V(i, VEHICLE.z)]) < 5.5) return;
    const n = eu(), agora = [17, 21].map(osso), v = dist(n, p) * 60, a = osso(15), b = osso(19), e = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (v > 1 && ((n[0] - p[0]) * (b[2] - a[2]) + (n[1] - p[1]) * (a[0] - b[0])) * 60 / v / e < .5) torto += v / 60;
    for (const k of [0, 1]) if (Math.max(agora[k][1], pes[k][1]) - g.n(GAME.y) < .125) arrasta += Math.hypot(agora[k][0] - pes[k][0], agora[k][2] - pes[k][2]);
    const [x, z] = doCarro(num, n); dentro = Math.min(dentro, Math.max(Math.abs(x) - hx, Math.abs(z) - hz)); tranco = Math.max(tranco, v - v0); andou += v / 60; v0 = v; p = n; pes = agora;
  }
  foram += andou > 1;
  assert.ok(tranco < 1, `ganhou ${tranco.toFixed(1)} m/s num quadro só, sem as pernas acompanharem`); assert.ok(torto < .1, `andou ${torto.toFixed(2)} m de lado ou de costas`);
  assert.ok(arrasta < .3 + andou * .1, `arrastou os pés ${arrasta.toFixed(2)} m em ${andou.toFixed(1)} m`); assert.ok(dentro > .1, `passou por dentro do veículo, a ${dentro.toFixed(2)} m da lataria`);
  for (let k = 0; k < 400 && aPe(); k++) anda(1, 1 / 60); desce();
});
for (const [nome, tipos, carona] of [['no carro', CARROS], ['no carro, pela porta do carona', CARROS, 1], ['na moto', MOTOS], ['no caminhão', CAMINHOES]])
  test(`pedindo de longe para entrar ${nome}, vai a pé até lá, virado para onde anda, sem deslizar nem atravessar`, () => { foram = 0; return paraTodo(7, deLonge(tipos, carona), vaiAte).then(() => assert.ok(foram > 2, `só ${foram} foram andando: o caso não prova nada`)); });

let desistiu = 0;
test('a caminho da porta, apertar para andar desiste de entrar, e a tecla que já vinha apertada não', () => paraTodo(8, s => ({ ...deLonge([...CARROS, ...MOTOS, ...CAMINHOES])(s), tecla: s.inteiro(0, 3), segura: s.sim() }), com(c => {
  const { segura, tecla } = c; g.vai(...c.l, 15); const num = surge(c.tipo); anda(20); g.vai(...ao(num, ...c.de), c.olha, 15); anda(20); if (g.n(GAME.nearVehicle) !== acha(num)) return;
  try { if (segura) g.e.jogo_tecla(g.j, tecla, 1); toca(ENTRA); anda(8, 1 / 60); if (!segura) g.e.jogo_tecla(g.j, tecla, 1); anda(12, 1 / 60); g.e.jogo_tecla(g.j, tecla, 0); for (let k = 0; k < 500 && aPe(); k++) anda(1, 1 / 60); } finally { g.e.jogo_tecla(g.j, tecla, 0); }
  desistiu += !segura; assert.equal(noVeiculo(num), segura, segura ? 'a tecla que já vinha apertada fez desistir' : 'entrou mesmo depois de apertar para andar'); desce();
})).then(() => assert.ok(desistiu, 'ninguém desistiu: o caso não prova nada')));

const PES = [[17, 18], [21, 22]], PE_DEITADO = 36;
let pousos = 0, a_toda = 0;
test('andando ou correndo, o pé pousa inteiro e a ponta não entra no chão', () => paraTodo(10, s => ({ l: lugar(s), corre: s.sim(.7) }), com(({ l, corre }) => {
  g.vai(...l, 15); anda(20);
  const chao = (x, z) => g.e.jogo_altura(g.j, x, z), piso = (x, z) => g.e.jogo_piso(g.j, x, z), eu = () => [g.n(GAME.x), g.n(GAME.z)], rua = piso(...eu()), alto = () => g.n(GAME.y) - chao(...eu()), alto0 = alto();
  // Tudo é medido do chão debaixo de cada osso: o de quem joga mais o que o terreno sobe até ali. Fora do piso da rua em que começou (calçada, barranco, teto de carro) ou caído, a conta não vale.
  const sobre = p => p[1] - g.n(GAME.y) - chao(p[0], p[2]) + chao(...eu());
  const pes = () => PES.map(([t, p]) => { const a = osso(t), b = osso(p); return { h: sobre(b), ang: Math.atan2(sobre(a) - sobre(b), Math.hypot(a[0] - b[0], a[2] - b[2])) * 57.3, fora: piso(b[0], b[2]) !== rua || piso(...eu()) !== rua }; });
  const no_ar = [false, false]; let espera = 0; g.e.jogo_tecla(g.j, FRENTE, 1); g.e.jogo_tecla(g.j, CORRE, +corre);
  try {
    for (let q = 0; q < 300; q++) {
      anda(1, 1 / 60); const agora = pes(); if (agora.some(p => p.fora) || Math.abs(alto() - alto0) > .04 || g.n(GAME.fallen) > 0 || g.n(GAME.speed) < (corre ? 7 : 2.9)) espera = 30; if (espera-- > 0) { no_ar.fill(false); continue; }
      agora.forEach((p, k) => {
        const pe = `${corre ? 'correndo' : 'andando'}, o pé ${k ? 'direito' : 'esquerdo'}`; assert.ok(p.h > -.02, `${pe} entrou ${(-p.h * 100).toFixed(0)} cm no chão`);
        if (p.h < .035 && no_ar[k]) { pousos++; a_toda += corre; assert.ok(p.ang < PE_DEITADO + 15, `${pe} pousou na ponta, a ${p.ang.toFixed(0)} graus do chão: deitado fica a ${PE_DEITADO}`); }
        if (p.h < .035) no_ar[k] = false; else if (p.h > .085) no_ar[k] = true;
      });
    }
  } finally { g.e.jogo_tecla(g.j, FRENTE, 0); g.e.jogo_tecla(g.j, CORRE, 0); }
})).then(() => process.env.SEMENTE || assert.ok(a_toda > 20 && pousos > a_toda + 5, `só ${pousos} passadas, ${a_toda} delas a toda: o caso não prova nada`)));

// x, z, uphill heading and slope of open spots where the slope is even for 6 m around
const SLOPES = [[-878.0, -850.1, 0, 0], [-246.5, 742.4, -1.81, 0.05], [41.0, 777.8, -0.17, 0.1], [797.9, 1021.9, -0.95, 0.09], [-249.5, 543.3, 1.75, 0.14], [-733.0, -248.8, -1.96, 0.15], [1015.5, -124.1, -0.06, 0.14], [142.8, 1270.9, -1.85, 0.18], [137.9, 1072.7, 0.68, 0.19], [-119.2, 901.2, 0.02, 0.19]];
let steps = 0;
test('on any slope, up, down or across, the planted foot rests on the ground: it neither sinks, floats, slides nor stays level', () => paraTodo(12, s => ({ spot: s.um(SLOPES), turn: s.um([0, Math.PI, Math.PI / 2, -Math.PI / 2]), runs: s.sim() }), com(({ spot: [x, z, uphill, slope], turn, runs }) => {
  const yaw = uphill + turn, back = runs ? 8 : 4; g.vai(x - Math.sin(yaw) * back, z - Math.cos(yaw) * back, yaw, 15); anda(10);
  const ground = (x, z) => g.e.jogo_altura(g.j, x, z), pavement = g.e.jogo_piso(g.j, x, z), height = () => g.n(GAME.y) - ground(...eu()), start = height(), above = p => p[1] - ground(p[0], p[2]) - g.n(GAME.y) + ground(...eu()), flat = [null, null], swung = [false, false], name = `${runs ? 'running' : 'walking'} on ${(slope * 100).toFixed(0)}%, heading ${(turn * 57.3).toFixed(0)} degrees from uphill`;
  const finish = k => { const f = flat[k]; flat[k] = null; if (!f || f.n < 3) return; steps++; assert.ok(f.low < .025, `${name}, the foot floated ${(f.low * 100).toFixed(1)} cm`); assert.ok(f.slid < .04, `${name}, the foot slid ${(f.slid * 100).toFixed(1)} cm`); assert.ok(f.ankle > .075, `${name}, the heel sank: the ankle was ${(f.ankle * 100).toFixed(1)} cm above the ground`); };
  let before, settled = 0; g.e.jogo_tecla(g.j, FRENTE, 1); g.e.jogo_tecla(g.j, CORRE, +runs);
  try {
    for (let q = 0; q < 150; q++) {
      anda(1, 1 / 60); const feet = PES.map(([a, t]) => [osso(a), osso(t)]), steady = g.n(GAME.speed) > (runs ? 6.5 : 2.5) && dist(eu(), [x, z]) < 6 && g.e.jogo_piso(g.j, ...eu()) === pavement && Math.abs(height() - start) < .04 && !g.n(GAME.fallen);
      settled = steady ? settled + 1 : 0; // the first steps out of standing still blend two poses
      if (before) feet.forEach(([ankle, toe], k) => {
        const last = before[k][1]; if (settled < 30 || g.e.jogo_piso(g.j, toe[0], toe[2]) !== pavement) { flat[k] = null; swung[k] = false; return; }
        assert.ok(above(toe) > -.02, `${name}, the toe sank ${(-above(toe) * 100).toFixed(1)} cm`);
        if (Math.hypot(toe[0] - last[0], toe[2] - last[2]) * 60 > .6) { finish(k); swung[k] = true; return; }
        if (!swung[k]) return; // the window opened in the middle of a step, maybe with the heel already up
        const f = flat[k] ??= { n: 0, low: 9, ankle: 9, slid: 0, from: toe }; f.n++; f.low = Math.min(f.low, above(toe)); f.ankle = Math.min(f.ankle, above(ankle)); f.slid = Math.max(f.slid, Math.hypot(toe[0] - f.from[0], toe[2] - f.from[2]));
      });
      before = feet;
    }
  } finally { g.e.jogo_tecla(g.j, FRENTE, 0); g.e.jogo_tecla(g.j, CORRE, 0); }
})).then(() => process.env.SEMENTE || assert.ok(steps > 20, `only ${steps} steps: the case proves nothing`)));
