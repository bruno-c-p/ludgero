import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, g } from './cidade.mjs';

const X = 0, Z = 1, HEADING = 2, RUNS = 5, DT = 1 / 30, PASTURES = [[-600, 1800], [900, -900]];
const cow = (i, k) => g.e.jogo_vaca(g.j, i, k), step = (n, dt = DT) => { for (let i = 0; i < n; i++) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, dt); } };
const pasture = ([x, z]) => { g.vai(x, z, 0, 15); g.e.jogo_rua_vazia(g.j); step(200, .05); return Array.from({ length: g.n(GAME.cowCount) }, (_, i) => i).filter(i => !cow(i, RUNS) && Math.hypot(cow(i, X) - x, cow(i, Z) - z) < 250); };
const depth = (i, x, z) => { const dx = x - cow(i, X), dz = z - cow(i, Z), s = Math.sin(cow(i, HEADING)), c = Math.cos(cow(i, HEADING)); return Math.min(1 - Math.abs(dx * s + dz * c - .1), .25 - Math.abs(dx * c - dz * s)); };

test('c4f370c7: nobody on foot walks or runs through a cow, from any side', t => {
  abre(); let tried = 0; const through = [];
  for (const where of PASTURES) for (const i of pasture(where).slice(0, 6)) for (const [a, dt] of [[0, 1 / 60], [1.6, 1 / 30], [3.2, 1 / 25], [4.8, 1 / 12]]) {
    const x = cow(i, X) - Math.sin(a) * 3, z = cow(i, Z) - Math.cos(a) * 3; g.vai(x, z, a, 15); g.e.jogo_rua_vazia(g.j); if (cow(i, RUNS)) continue;
    let inside = -9; g.e.jogo_anda(g.j, 0, 1); for (let q = 0; q < 1 / dt; q++) { step(1, dt); inside = Math.max(inside, depth(i, g.n(GAME.x), g.n(GAME.z))); } g.e.jogo_anda(g.j, 0, 0);
    tried++; if (inside > 0) through.push(`${where} cow ${i} from ${a} at ${Math.round(1 / dt)} fps: ${inside.toFixed(2)} m inside`);
  }
  t.diagnostic(`${tried} runs`); assert.ok(tried > 20, `only ${tried} runs: the case proves nothing`); assert.deepEqual(through, []);
});

test('a cow in the way steps aside, and nobody stays stuck against it', () => {
  abre(); let tried = 0;
  for (const where of PASTURES) for (const i of pasture(where).slice(0, 4)) {
    const x = cow(i, X), z = cow(i, Z); g.vai(x - 1.4, z, Math.PI / 2, 15); g.e.jogo_rua_vazia(g.j); if (cow(i, RUNS)) continue;
    const from = g.n(GAME.x); g.e.jogo_anda(g.j, 0, .5); step(300); g.e.jogo_anda(g.j, 0, 0); tried++; assert.ok(g.n(GAME.x) - from > 3, `at ${where} the player only got ${(g.n(GAME.x) - from).toFixed(1)} m in 10 s behind cow ${i}`);
  }
  assert.ok(tried > 3, `only ${tried} cows: the case proves nothing`);
});
