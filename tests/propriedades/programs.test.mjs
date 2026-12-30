import { test } from 'node:test'; import assert from 'node:assert/strict';
import { importa } from './base.mjs';

const { programQueue, LATER } = await importa('game/blood/programs.js');
/** A GPU with its own clock. Each program takes `cost`, one at a time, and `stuck` ones never report. */
function gpu({ wide = 1, cost = () => 10, stuck = () => false, calm = () => true, rested = 0 } = {}) {
  let t = 0, free = 0; const due = new Map(), linked = [], settled = [];
  const q = programQueue({ wide, calm, rested, now: () => t, rest: async ms => { t += Math.max(ms, .1); if (t > 1e7) await new Promise(() => { }); await null; }, link: n => { linked.push(n); free = Math.max(free, t) + cost(n); due.set(n, free); }, built: n => !stuck(n) && t >= due.get(n), settle: n => settled.push(n) });
  const spin = async n => { for (let i = 0; i < n; i++) await null; }; return { q, linked, settled, spin };
}

test('programs are built by turn, and the later ones wait for the game to open', async () => {
  const g = gpu(); for (const [n, turn] of [[1, 3], [2, 1], [3, 0], [4, 4], [5, 2], [6, 0]]) g.q.add(n, 'v', 'f', turn);
  assert.equal(g.q.left(0), 2); await g.q.until(0); assert.deepEqual(g.settled, [3, 6]); await g.q.until(2); await g.spin(2000);
  assert.deepEqual(g.linked, [3, 6, 2, 5], 'something that can wait was built before the game opened'); assert.equal(g.q.ready(1), false);
  g.q.opened(); await g.spin(4000); assert.deepEqual(g.settled, [3, 6, 2, 5, 1, 4]); assert.equal(g.q.size, 0);
});
test('after opening, only one program is built at a time, and the one the game asks to draw goes first', async () => {
  let together = 0, most = 0; const g = gpu({ wide: Infinity, cost: () => 50 }); for (let n = 1; n <= 6; n++) g.q.add(n, 'v', 'f', n < 6 ? LATER : LATER + 1);
  g.q.opened(); await g.spin(6); g.q.want(6); for (let i = 0; i < 8000 && g.q.size; i++) { together = g.linked.length - g.settled.length; most = Math.max(most, together); await null; }
  assert.equal(most, 1); assert.equal(g.linked[1], 6, `order ${g.linked}`); assert.equal(g.settled.length, 6);
});
test('a GPU that never reports does not hold the queue', async () => {
  const g = gpu({ stuck: () => true }); for (let n = 1; n <= 5; n++) g.q.add(n, 'v', 'f', 1); const { warn } = console; console.warn = () => { }; try { await g.q.until(1); } finally { console.warn = warn; } assert.equal(g.settled.length, 5);
});
test('while playing, only what is on screen is built, and the rest waits for a calm moment, with rest in between', async () => {
  let playing = true; const g = gpu({ calm: () => !playing, rested: 2, cost: () => 100 }); for (let n = 1; n <= 4; n++) g.q.add(n, 'v', 'f', LATER);
  g.q.opened(); await g.spin(4000); assert.deepEqual(g.linked, [], 'a program nobody asked for was built while playing');
  g.q.want(3); await g.spin(4000); assert.deepEqual(g.settled, [3]); playing = false; await g.spin(20000); assert.deepEqual(g.settled, [3, 1, 2, 4]);
});
