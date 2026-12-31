import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { le } from './base.mjs'; import { abre, g } from './cidade.mjs';

const step = (seconds, dt = 1 / 30) => { for (let t = 0; t < seconds; t += dt) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, dt); } };
const SHAPES_RESERVED = 108000, OTHER_SHAPES = 35000;
const DRAWN = [
  ['nicolau', 201.04, -130.52, .857], ['b_joinville3', -20.61, 399.35, -2.324], ['b_jacohenriquebuss1', 345.17, -25.33, 1.378], ['b_sitio2', -126.45, 274.33, -.731], ['backs', 296.54, 32.42, 1.376],
  ['b_walterbuss2', 345.26, 70.08, -.168], ['b_padreroher1', 243.04, -498.19, -.749], ['b_walterbuss1', 327.53, 267.5, 1.404], ['12junho', 30.68, -206.97, 2.427], ['b_antoniowarmeling1', 308.67, -236.88, .875],
  ['b_josejorgeschlickmann5', 176.1, -363.01, 2.415], ['b_teofanafim1', -3.25, 357.44, .831], ['antoniop1', -42.26, -349.27, .851], ['wessler', -475.35, 250.88, -1.457], ['b_turibioschmidt', -248.97, -151.69, 2.459],
];

test('a wall, fence or gate that is drawn also stops the player, from both sides', t => {
  abre(); let tried = 0; const crossed = [];
  for (const [what, x, z, a] of DRAWN) {
    g.vai(x, z, a, 15); g.e.jogo_rua_vazia(g.j); step(.1);
    for (const side of [1, -1]) {
      const dx = Math.sin(a) * side, dz = Math.cos(a) * side, x0 = x - dx, z0 = z - dz; g.e.jogo_enfia(g.j, x0, g.e.jogo_altura(g.j, x0, z0), z0); step(.1); const free = Math.hypot(g.n(GAME.x) - x0, g.n(GAME.z) - z0) < .15;
      if (side < 0) g.e.jogo_olha(g.j, Math.PI, 0); g.e.jogo_anda(g.j, 0, 1); step(1.1); g.e.jogo_anda(g.j, 0, 0); if (!free) continue; tried++; const past = (g.n(GAME.x) - x) * dx + (g.n(GAME.z) - z) * dz; if (past > .35) crossed.push(`${what} at (${x}, ${z}), side ${side}: ${past.toFixed(1)} m past it`);
    }
  }
  t.diagnostic(`${tried} runs`); assert.ok(tried >= DRAWN.length, `only ${tried} runs: the case proves nothing`); assert.deepEqual(crossed, []);
});

const FLOORS = [
  ['junhonw', -19.67, 48.45, -256.52], ['12junho', 12, 48.77, -197], ['phillippio', -175.61, 48.61, -153.6], ['phillippi', -15.13, 51.37, -303.01], ['roher', -15.63, 48.53, -174.94], ['junhonw2', -118.33, 49.53, -345.62], ['trombo', -218.35, 47.74, -271.83],
  ['b_conegobernardofuchter1', -288.48, 50.73, 374.15], ['b_sitio7', -358.53, 50.46, 286.77], ['b_augustowerncke7', -220.41, 66.22, 496.15], ['b_duquedecaxias1', -269.25, 54.66, 458.08], ['b_humbertorohdem2', -233.83, 61.47, 516.55],
  ['b_lucianobianco2', -212.01, 50.27, 311.75], ['b_danielbrunning1', -249.72, 54.22, 400.71], ['b_lucianobianco1', -172.9, 53.46, 347.29],
];

test('a raised floor or a stair that is drawn holds whoever stands on it', () => {
  abre(); const sunk = [];
  for (const [what, x, y, z] of FLOORS) { g.vai(x, z, 0, 15); g.e.jogo_rua_vazia(g.j); g.e.jogo_enfia(g.j, x, y + .25, z); step(.6); const off = g.n(GAME.y) - y; if (Math.abs(off) > .06) sunk.push(`${what} at (${x}, ${z}): the feet are ${off.toFixed(2)} m from the floor`); }
  assert.deepEqual(sunk, []);
});

test('the engine reserves room for every shape of the city blocks', () => {
  let shapes = 0; for (const q of JSON.parse(le('game/blood/quadras.json'))) for (const o of q.obras) for (const v of o.solidos ?? []) shapes += Math.max(1, v.length - 7);
  assert.ok(shapes + OTHER_SHAPES < SHAPES_RESERVED, `${shapes} shapes in the blocks: raise the reserve of paredes.l in Cidade.lista, or the list doubles in memory at startup`);
});
