import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, anda, g, V } from './cidade.mjs';

const FRENTE = 0, TRAS = 1, MAO = 5, DT = 1 / 60, VEICULOS = { fusca: 2, gol: 1, xre: 5, eletrica: 7, cg160: 13, bicicleta: 72 };
const PLANA = [-274.155, -565.515, -2.299], LADEIRA = [-117.9, 1006.9, .0348];
const tecla = (k, sim) => g.e.jogo_tecla(g.j, k, sim), num = i => V(i, VEHICLE.id), lista = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), meu = () => lista().find(i => V(i, VEHICLE.driver) === 1) ?? -1;
function monta(t, [x, z, yaw]) {
  abre(); g.vai(x, z, yaw); anda(3); const antes = new Set(lista().map(num));
  for (let k = 0; !g.e.jogo_surge(g.j, t); k++) { assert.ok(k < 600, `o modelo ${t} não chegou`); anda(1); }
  const i = lista().find(i => !antes.has(num(i)) && V(i, VEHICLE.model) === t), y = V(i, VEHICLE.heading); g.vai(V(i, VEHICLE.x) + 1.9 * Math.cos(y), V(i, VEHICLE.z) - 1.9 * Math.sin(y), y); g.e.jogo_carro(g.j);
  for (let k = 0; g.n(GAME.onFoot) !== 0 && k < 900; k++) anda(1); anda(60); assert.ok(meu() >= 0, 'não sentou: o caso não prova nada');
}
function passo() { const i = meu(), x = V(i, VEHICLE.x), z = V(i, VEHICLE.z), a = V(i, VEHICLE.heading); g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, DT); return ((V(i, VEHICLE.x) - x) * Math.sin(a) + (V(i, VEHICLE.z) - z) * Math.cos(a)) / DT; }
function inverte(onde, de, para, s) {
  for (const k of [FRENTE, TRAS]) tecla(k, 0); g.e.jogo_poe(g.j, ...onde); tecla(MAO, 1); anda(10, .05); tecla(MAO, 0); g.e.jogo_poe(g.j, ...onde);
  tecla(de, 1); let v = 0; for (let i = 0; i < 300 && s * v > -2.1; i++) v = passo(); assert.ok(s * v <= -2.1, `só chegou a ${(v * 3.6).toFixed(1)} km/h: o caso não prova nada`);
  tecla(de, 0); tecla(para, 1); const v0 = v, curva = []; let virou = 0;
  for (let i = 1; i <= 90; i++) { v = passo(); if (i % 15 === 0) curva.push((v * 3.6).toFixed(1)); if (!virou && s * v > .1) virou = i * DT; }
  tecla(para, 0); const conta = `saiu de ${(v0 * 3.6).toFixed(1)} km/h; a cada 0,25 s: ${curva.join(' ')}`; if (process.env.VER) console.log(conta);
  assert.ok(virou && virou < 1, `levou ${virou ? virou.toFixed(2) + ' s' : 'mais de 1,5 s'} para inverter. ${conta}`); assert.ok(s * v > 1, `não seguiu para o outro lado. ${conta}`);
}

for (const [nome, t] of Object.entries(VEICULOS)) test(`${nome}: de ré, W freia e sai para a frente sem soltar a tecla, e S faz o mesmo ao contrário`, async c => {
  monta(t, PLANA);
  for (const [chao, onde] of [['na rua plana', PLANA], ['na ladeira leve', LADEIRA]]) {
    await c.test(`de ré, W, ${chao}`, () => inverte(onde, TRAS, FRENTE, 1)); await c.test(`para a frente, S, ${chao}`, () => inverte(onde, FRENTE, TRAS, -1));
  }
});
