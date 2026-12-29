import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { gunzipSync } from 'node:zlib'; import { le } from './base.mjs'; import { abre, noJogo, toca, V } from './cidade.mjs';

let g; const com = f => noJogo(jogo => { g = jogo; return f(); });
const ENTRA = 6, FRENTE = 0, CG = 13, BICI = 72, FUSCA = 2, HILUX = 4, METADE = { [CG]: 1.015, [BICI]: .9, [FUSCA]: 2, [HILUX]: 2.6275 };
const PELE = le('game/blood/pele.bin'), indice = PELE.subarray(4, 4 + PELE.readUInt32LE(0)), { postes } = JSON.parse(indice[0] === 31 ? gunzipSync(indice) : indice), POSTE = [postes[0], postes[2]];
const acha = num => { for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.id) === num) return i; return -1; }, caiu = () => g.n(GAME.onFoot) === 1;
const simula = n => { for (let k = 0; k < n; k++) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, 1 / 60); } };

function monta(tipo, [x, z]) {
  g.vai(x + 6, z + 6, 0); const antes = new Set(Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => V(i, VEHICLE.id)));
  for (let k = 0; !g.e.jogo_surge(g.j, tipo); k++) { assert.ok(k < 600, 'o modelo do veículo não chegou'); g.passo(1 / 30); }
  const num = Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => V(i, VEHICLE.id)).find(n => !antes.has(n)); simula(20);
  for (const lado of [1.3, 2.2, -1.3, -2.2]) {
    const i = acha(num), y = V(i, VEHICLE.heading); g.vai(V(i, VEHICLE.x) + Math.cos(y) * lado, V(i, VEHICLE.z) - Math.sin(y) * lado, y - 1.57); toca(ENTRA);
    for (let k = 0; k < 250 && caiu(); k++) g.passo(1 / 30); if (!caiu() && V(acha(num), VEHICLE.driver) === 1) return num;
  }
  assert.fail('não subiu no veículo: o caso não prova nada');
}

// Bate de frente em `alvo` a `kmh` e diz se quem dirige caiu e quanto o veículo perdeu no pior quadro.
function bate(tipo, alvo, kmh, { yaw = .7, gas = false, lado = 0 } = {}) {
  const num = monta(tipo, alvo), r = METADE[tipo] + .6, x = alvo[0] - Math.sin(yaw) * r + Math.cos(yaw) * lado, z = alvo[1] - Math.cos(yaw) * r - Math.sin(yaw) * lado;
  for (let k = 0; k < 8; k++) { g.e.jogo_poe(g.j, x, z, yaw); g.e.jogo_empurra(g.j, acha(num), 0); simula(8); }
  assert.ok(!caiu(), 'caiu parado, antes de bater: o caso não prova nada'); g.e.jogo_poe(g.j, x, z, yaw); g.e.jogo_empurra(g.j, acha(num), kmh / 3.6); if (gas) g.e.jogo_tecla(g.j, FRENTE, 1);
  let antes = kmh, perdeu = 0; for (let k = 0; k < 150 && !caiu(); k++) { simula(1); const v = V(acha(num), VEHICLE.speed) * 3.6; perdeu = Math.max(perdeu, antes - v); antes = v; }
  g.e.jogo_tecla(g.j, FRENTE, 0); return { caiu: caiu(), perdeu };
}
// O muro da igreja e a direção de quem bate nele de frente. jogo_parede só olha de 2 em 2 m, então cada sonda é um passo curto com o ponto no meio.
function parede() {
  g.vai(0, -30); const y = g.n(GAME.y) + 1, dentro = (x, z) => g.e.jogo_parede(g.j, x, y, z - 1.9, x, y, z + 1.9) < 1;
  const ate = x => { for (let z = -30; z < 20; z += .02) if (dentro(x, z)) return [x, z]; assert.fail('nenhuma parede adiante: o caso não prova nada'); };
  const [a, b, c] = [ate(-.4), ate(0), ate(.4)]; return { alvo: b, yaw: -Math.atan2(c[1] - a[1], c[0] - a[0]) };
}
// As placas, lixeiras e cestos que se soltam, da mais perto da praça para a mais longe.
function placas() { const l = new Map(); g.vai(0, -60); for (let k = 0; k < 300; k++) { g.e.jogo_perdoa(g.j); g.passo(1e-4); const a = [g.n(GAME.lightPartX), g.n(GAME.lightPartZ)]; l.set(a.join(), a); } return [...l.values()].sort((a, b) => Math.hypot(a[0], a[1] + 60) - Math.hypot(b[0], b[1] + 60)); }

const DUAS_RODAS = [[CG, 'moto', [1, 10, 26], [45, 80]], [BICI, 'bicicleta', [1, 8, 17], [30, 34]]];
for (const [tipo, nome, fraca, forte] of DUAS_RODAS) {
  test(`${nome}: poste devagar não derruba, e batida forte derruba`, com(() => {
    for (const kmh of fraca) { const r = bate(tipo, POSTE, kmh, { gas: kmh === 1 }); assert.ok(!r.caiu, `caiu a ${kmh} km/h`); assert.ok(r.perdeu > kmh * .5, `a ${kmh} km/h não encostou no poste: o caso não prova nada`); }
    for (const kmh of forte) assert.ok(bate(tipo, POSTE, kmh).caiu, `não caiu a ${kmh} km/h`);
  }));
  test(`${nome}: muro segue a mesma regra do poste`, com(() => {
    const { alvo, yaw } = parede(), r = bate(tipo, alvo, fraca[2], { yaw }); assert.ok(!r.caiu, `caiu a ${fraca[2]} km/h`); assert.ok(r.perdeu > 3, 'não encostou no muro: o caso não prova nada');
    assert.ok(bate(tipo, alvo, forte[0], { yaw }).caiu, `não caiu a ${forte[0]} km/h`);
  }));
}
test('moto: placa de rua que se solta quase não freia, e não derruba', com(() => {
  let soltas = 0; for (const alvo of placas().slice(0, 12)) { const antes = g.n(GAME.looseLightPartCount), r = bate(CG, alvo, 34); if (g.n(GAME.looseLightPartCount) > antes && r.perdeu < 8) { assert.ok(!r.caiu, `caiu perdendo ${r.perdeu.toFixed(1)} km/h`); if (++soltas === 2) break; } }
  assert.ok(soltas, 'nenhuma placa se soltou: o caso não prova nada');
}));

for (const [tipo, nome] of [[FUSCA, 'Fusca'], [HILUX, 'Hilux']]) test(`${nome}: só voa quem perde mais de 100 km/h na batida`, com(() => {
  for (const kmh of [1, 60, 95]) { const r = bate(tipo, POSTE, kmh); assert.ok(!r.caiu, `voou a ${kmh} km/h`); assert.ok(r.perdeu > kmh * .5, `a ${kmh} km/h não encostou no poste: o caso não prova nada`); }
  for (const kmh of [105, 110, 115, 120, 125]) assert.ok(bate(tipo, POSTE, kmh).caiu, `não voou a ${kmh} km/h`);
}));
test('carro: raspar no poste a 125 km/h não joga ninguém', com(() => {
  const r = bate(FUSCA, POSTE, 125, { lado: -.88 }); assert.ok(!r.caiu, `voou perdendo ${r.perdeu.toFixed(1)} km/h`); assert.ok(r.perdeu > 1, 'não encostou no poste: o caso não prova nada');
}));
