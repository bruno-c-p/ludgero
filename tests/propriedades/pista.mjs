import { GAME, VEHICLE } from '../../game/js/readouts.js';
import assert from 'node:assert/strict'; import { abre, anda, g, V } from './cidade.mjs';

export const FRENTE = 0, TRAS = 1, ESQUERDA = 2, DIREITA = 3, MAO = 5, DT = 1 / 60, RUA = [-274.155, -565.515, -2.299];
export const tecla = (k, sim) => g.e.jogo_tecla(g.j, k, +sim), solta = () => { for (const k of [FRENTE, TRAS, ESQUERDA, DIREITA, MAO]) tecla(k, 0); };
const lista = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), num = i => V(i, VEHICLE.id); export const meu = () => lista().find(i => V(i, VEHICLE.driver) === 1) ?? -1;
export function monta(t, [x, z, yaw] = RUA) {
  abre(); g.vai(x, z, yaw); anda(3); g.e.jogo_rua_vazia(g.j); const antes = new Set(lista().map(num));
  for (let k = 0; !g.e.jogo_surge(g.j, t); k++) { assert.ok(k < 600, `o modelo ${t} não chegou`); anda(1); }
  const i = lista().find(i => !antes.has(num(i)) && V(i, VEHICLE.model) === t), y = V(i, VEHICLE.heading), l = 1.9; g.vai(V(i, VEHICLE.x) + l * Math.cos(y), V(i, VEHICLE.z) - l * Math.sin(y), y); g.e.jogo_carro(g.j);
  for (let k = 0; g.n(GAME.onFoot) !== 0 && k < 900; k++) anda(1); anda(60); assert.ok(meu() >= 0, 'não sentou: o caso não prova nada');
}
// Uma pista plana sem fim: um passo da física, e o carro volta para o mesmo ponto do asfalto sem perder a velocidade.
export function comeca(v = 0, [x, z, yaw] = RUA) { solta(); g.e.jogo_poe(g.j, x, z, yaw); g.e.jogo_empurra(g.j, meu(), 0); for (let k = 0; k < 90; k++) { tecla(MAO, 1); passo(); } tecla(MAO, 0); g.e.jogo_poe(g.j, x, z, yaw); g.e.jogo_empurra(g.j, meu(), v); }
export function passo([x, z] = RUA) {
  g.e.jogo_perdoa(g.j); const a = meu(), x0 = V(a, VEHICLE.x), z0 = V(a, VEHICLE.z); g.e.jogo_simula(g.j, DT); const i = meu(), dx = V(i, VEHICLE.x) - x0, dz = V(i, VEHICLE.z) - z0; g.e.jogo_leva(g.j, x, z);
  const f = V(i, VEHICLE.forwardSpeed), l = V(i, VEHICLE.sideSpeed); return { dx, dz, v: Math.hypot(f, l), f, l, giro: V(i, VEHICLE.yawRate), rola: V(i, VEHICLE.bodyRoll) * 180 / Math.PI, mergulha: V(i, VEHICLE.bodyPitch) * 180 / Math.PI, sobe: V(i, VEHICLE.bodyHeave), volante: V(i, VEHICLE.steering), escorrega: f > 1 ? Math.atan2(l, f) * 180 / Math.PI : 0 };
}
