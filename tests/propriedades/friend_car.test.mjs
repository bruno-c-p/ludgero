import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';
const g = abreJogo(), V = (i, k) => g.e.jogo_veiculo(g.j, i, k), DT = 1 / 60; g.e.jogo_estado(g.j, 1); g.vai(5, -12); g.e.jogo_rua_vazia(g.j);
const SPEED = 20, person = z => [0, 48, z, 0, 'sit', 0, 0, 0, 's9-1', 0], row = z => ['s9-1', 'gol', 1, 1, 0, 0, 48, z, 0, 0, 0, 0, 0, SPEED, 0, 0, 1, ...Array(4).fill(0)];
// A friend drives straight at 20 m/s and says so every 250 ms, as the game does at least. `lost` updates in a row arrive together with the next one.
function follow(ping, lost = 0) {
  g.e.jogo_sala(g.j, 0, 0, 0); g.e.jogo_sala(g.j, 1, 7, 999); g.recado(JSON.stringify({ t: 'ola', i: 2, g: [{ i: 1, n: 'A', a: 3, p: null }], c: [], vs: [], h: 15, ch: 0, ha: 0 })); g.e.jogo_linha(g.j, ping);
  let last = null, before = null, jolt = 0, off = 0; const wait = []; for (let i = 0, t = 0; t < 12; t = ++i * DT) {
    if (i % 15 === 0) { const k = i / 15, late = lost && k % 12 < lost ? (lost - k % 12) * .25 : 0; wait.push([t + ping / 1000 + late, { t: 'e', i: 1, ms: 1000 + Math.round(t * 1000), p: person(t * SPEED), c: [row(t * SPEED)] }]); }
    while (wait.length && wait[0][0] <= t + 1e-9) g.recado(JSON.stringify(wait.shift()[1])); g.e.jogo_perdoa(g.j); g.passo(DT); let z = null; for (let q = 0; q < g.n(GAME.vehicleCount); q++) if (V(q, VEHICLE.simulatedBy) === 2) z = V(q, VEHICLE.z); if (z === null || t < 3) continue;
    off = Math.max(off, Math.abs(z - (t + DT) * SPEED)); if (last !== null) { const step = z - last; if (before !== null) jolt = Math.max(jolt, Math.abs(step - before)); before = step; } last = z;
  } assert.ok(last !== null, 'the friend did not show up: the case proves nothing'); return { jolt, off };
}
for (const [ping, lost] of [[50, 0], [150, 0], [300, 0], [400, 0], [50, 2], [150, 1], [300, 1]]) test(`a friend's car keeps moving between updates at ${ping} ms of ping${lost ? `, with ${lost} late` : ''}`, () => {
  const { jolt, off } = follow(ping, lost); assert.ok(jolt < .1, `it lurches ${jolt.toFixed(2)} m in one frame`); assert.ok(off < 1, `it shows up to ${off.toFixed(2)} m from where it is`);
});
