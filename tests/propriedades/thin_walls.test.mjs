import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, g, V } from './cidade.mjs'; import { meu, monta } from './pista.mjs';

// Walls 0.1 to 0.2 m thick with nothing around them: the middle and the direction that crosses them.
const WALLS = [[70.174, -171.377, -.715], [-29.891, -363.487, .851], [-85.353, -388.136, 2.422], [-65.376, -453.328, -.712], [-143.639, -417.072, -2.304], [-141.529, -109.579, .846], [313.142, -234.276, 2.446], [314.234, -348.045, 1.006], [-230.132, -379.635, 2.436]];
const FUSCA = 2, step = (seconds, dt) => { for (let t = 0; t < seconds; t += dt) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, dt); } };
const put = (x, z) => g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z), z), beyond = ([x, z, a]) => (g.n(GAME.x) - x) * Math.sin(a) + (g.n(GAME.z) - z) * Math.cos(a);

test('nobody runs through a thin wall, however long a frame takes', t => {
  abre(); let tried = 0; const crossed = [];
  for (const w of WALLS) for (const [a, side] of [[w[2], 1], [w[2] + Math.PI, -1]]) {
    g.vai(w[0] - Math.sin(a) * 3, w[1] - Math.cos(a) * 3, a, 15); g.e.jogo_rua_vazia(g.j);
    for (const fps of [60, 25, 15, 10]) for (const far of [2, 2.17, 2.35]) {
      put(w[0] - Math.sin(a) * far, w[1] - Math.cos(a) * far); g.e.jogo_anda(g.j, 0, 1); step(1.2, 1 / fps); g.e.jogo_anda(g.j, 0, 0); tried++;
      if (beyond(w) * side > .2) crossed.push(`${w} side ${side} at ${fps} fps from ${far} m`);
    }
  }
  t.diagnostic(`${tried} runs`); assert.deepEqual(crossed, []);
});

test('a car rolling into someone who stands against a wall does not push them through it', t => {
  monta(FUSCA); const car = V(meu(), VEHICLE.id), at = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i).find(i => V(i, VEHICLE.id) === car); let pinned = 0; const crossed = [];
  for (const w of WALLS.slice(0, 5)) for (const [speed, fps] of [[3, 30], [6, 30], [6, 12]]) {
    const s = Math.sin(w[2]), c = Math.cos(w[2]); if (g.n(GAME.onFoot)) { const i = at(), h = V(i, VEHICLE.heading); put(V(i, VEHICLE.x) + 1.9 * Math.cos(h), V(i, VEHICLE.z) - 1.9 * Math.sin(h)); g.e.jogo_carro(g.j); step(5, 1 / 30); }
    assert.equal(g.n(GAME.onFoot), 0, 'did not get into the car: the case proves nothing'); g.e.jogo_poe(g.j, w[0] - s * 5, w[1] - c * 5, w[2]); step(.3, 1 / 30); g.e.jogo_carro(g.j); step(3, 1 / 30); assert.equal(g.n(GAME.onFoot), 1, 'did not leave the car: the case proves nothing');
    put(w[0] - s * .5, w[1] - c * .5); g.e.jogo_empurra(g.j, at(), speed); step(1.5, 1 / fps); const i = at(), gap = (w[0] - V(i, VEHICLE.x)) * s + (w[1] - V(i, VEHICLE.z)) * c; if (gap < 2.6) pinned++; if (beyond(w) > .2) crossed.push(`${w} at ${speed} m/s and ${fps} fps`);
  }
  t.diagnostic(`${pinned} pinned`); assert.ok(pinned > 5, `only ${pinned} times the car got to them: the case proves nothing`); assert.deepEqual(crossed, []);
});
