import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala } from './base.mjs';

const BAG = 1, CUP = 2, FRIEND = 6, NEAR = 70;
const people = (g, [x, z]) => Array.from({ length: g.n(GAME.personCount) }, (_, i) => { const A = k => g.e.jogo_alguem(g.j, i, k); return { x: A(PERSON.x), z: A(PERSON.z), does: A(PERSON.activity), carries: A(PERSON.carries), mine: !A(PERSON.simulatedBy), speed: A(PERSON.speed) }; }).filter(p => p.does !== FRIEND && Math.hypot(p.x - x, p.z - z) < NEAR);
async function room(at, hour, yaw) {
  const games = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }), { entra } = await abreSala(games[0].agora);
  for (const [i, g] of games.entries()) { g.vai(at[0] + i * 6, at[1] - i * 5, yaw, hour); g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = entra('J' + i, { a: i + 6, h: g.n(GAME.hour) }); }
  const run = seconds => { for (let k = 0; k < seconds * 20; k++) { if (k % 200 === 0) games[0].e.jogo_tempo(games[0].j, 0, hour); for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(.05); for (const s of g.sai.splice(0)) g.c.diz(s); } for (const g of games) for (const m of g.c.msgs.splice(0)) g.recado(JSON.stringify(m)); } }; return { games, run };
}
const pairs = (a, b) => a.map(p => [p, b.reduce((best, q) => Math.hypot(q.x - p.x, q.z - p.z) < Math.hypot((best?.x ?? 1e9) - p.x, (best?.z ?? 1e9) - p.z) ? q : best, null)]);

for (const [name, at, hour, yaw, what] of [['a shopping bag', [48, -188], 12, -2.45, BAG], ['a drink', [-165, -82], 21, -.78, CUP]]) test(`in a room both players see the same people, and the same ones with ${name}`, async t => {
  const { games: [a, b], run } = await room(at, hour, yaw); run(30); let carried = 0, differ = 0, seen = 0, lost = 0, foreign = 0;
  for (let k = 0; k < 50; k++) { run(3); const mine = people(a, at), theirs = people(b, at); for (const [p, q] of pairs(mine, theirs)) { seen++; if (!q || Math.hypot(p.x - q.x, p.z - q.z) > 1.5) { lost++; continue; } if (p.carries === what || q.carries === what) { carried++; if (p.mine !== q.mine) foreign++; if (p.carries !== q.carries) differ++; } } }
  t.diagnostic(`${carried} sightings, ${differ} differ; ${lost} of ${seen} people not in the same place`); assert.ok(carried >= 15 && foreign >= 15, `only ${carried} carried something: the case proves nothing`); assert.ok(differ <= carried * .12, `${differ} of ${carried} differ`); assert.ok(lost <= seen * .04, `${lost} of ${seen} people are not in the same place`);
});
