import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, anda, g, V } from './cidade.mjs';

const FRENTE = 0, DIREITA = 3, MAO = 5, DT = 1 / 60, RUA = [-274.155, -565.515, -2.299], VEICULOS = { fusca: 2, opala: 3, gol: 1, onix: 11 }, MOTOS = { xre: 5, cg160: 13, eletrica: 7 };
const tecla = (k, sim) => g.e.jogo_tecla(g.j, k, sim), num = i => V(i, VEHICLE.id), lista = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), meu = () => lista().find(i => V(i, VEHICLE.driver) === 1) ?? -1;
function monta(t, [x, z, yaw]) {
  abre(); g.vai(x, z, yaw); anda(3); g.e.jogo_rua_vazia(g.j); const antes = new Set(lista().map(num));
  for (let k = 0; !g.e.jogo_surge(g.j, t); k++) { assert.ok(k < 600, `o modelo ${t} não chegou`); anda(1); }
  const i = lista().find(i => !antes.has(num(i)) && V(i, VEHICLE.model) === t), y = V(i, VEHICLE.heading); g.vai(V(i, VEHICLE.x) + 1.9 * Math.cos(y), V(i, VEHICLE.z) - 1.9 * Math.sin(y), y); g.e.jogo_carro(g.j);
  for (let k = 0; g.n(GAME.onFoot) !== 0 && k < 900; k++) anda(1); anda(60); assert.ok(meu() >= 0, 'não sentou: o caso não prova nada');
}
function passo() {
  const i = meu(), x = V(i, VEHICLE.x), z = V(i, VEHICLE.z); g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, DT); const vx = (V(i, VEHICLE.x) - x) / DT, vz = (V(i, VEHICLE.z) - z) / DT, a = V(i, VEHICLE.heading), v = Math.hypot(vx, vz);
  g.e.jogo_leva(g.j, RUA[0], RUA[1]); // back to the same spot on the asphalt, as in pista.mjs: skidding sideways, a car left the street and hit a wall
  return { v: v * 3.6, graus: v > .5 ? Math.abs(Math.atan2(vx * Math.cos(a) - vz * Math.sin(a), vx * Math.sin(a) + vz * Math.cos(a))) * 180 / Math.PI : 0 };
}
function roteiro(seg, curva) { const l = []; let m; for (let i = 1; i <= Math.round(seg / DT); i++) { m = passo(); m.t = i * DT; l.push(m); if (i % 15 === 0) curva.push(`${m.v.toFixed(0)}/${m.graus.toFixed(0)}`); } return l; }
function embala(t) { monta(t, RUA); g.e.jogo_poe(g.j, ...RUA); passo(); g.e.jogo_empurra(g.j, meu(), 12.5); tecla(FRENTE, 1); passo(); tecla(MAO, 1); }
const conta = c => { const s = `km/h/graus a cada 0,25 s: ${c.join(' ')}`; if (process.env.VER) console.log(s); return s; };

for (const [nome, t] of Object.entries(VEICULOS)) {
  for (const [como, seg, curva, resto] of [['reto', 5, 0, 12], ['de lado', 2.5, 1, 20]]) test(`${nome}: ${como}, com o freio de mão e W presos, o carro perde velocidade`, () => {
    embala(t); tecla(DIREITA, curva); const l = [], v = roteiro(seg, l).at(-1).v, s = conta(l); assert.ok(v < resto, `ainda a ${v.toFixed(0)} km/h. ${s}`);
  });
  for (const [como, w] of [['com W preso', 1], ['sem W', 0]]) test(`${nome}: solta o freio de mão de lado, ${como}, e a aderência volta em menos de 0,7 s`, () => {
    embala(t); tecla(DIREITA, 1); const l = [], lado = roteiro(.9, l).at(-1); assert.ok(lado.graus > 20 && lado.v > 20, `não derrapou (${lado.graus.toFixed(0)} graus a ${lado.v.toFixed(0)} km/h): o caso não prova nada`);
    tecla(MAO, 0); tecla(DIREITA, 0); tecla(FRENTE, w); l.push('| solta'); const firme = roteiro(1.5, l).find(m => m.graus < 10), s = conta(l); assert.ok(firme && firme.t < .7, `levou ${firme ? firme.t.toFixed(2) + ' s' : 'mais de 1,5 s'}. ${s}`);
  });
}
for (const [nome, t] of Object.entries(MOTOS)) for (const [como, curva] of [['reto', 0], ['de lado', 1]]) test(`${nome}: ${como}, com o freio de mão e W presos, a moto para em 2,5 s`, () => {
  embala(t); tecla(DIREITA, curva); const l = [], v = roteiro(2.5, l).at(-1).v, s = conta(l); assert.ok(v < 3, `ainda a ${v.toFixed(0)} km/h. ${s}`);
});
