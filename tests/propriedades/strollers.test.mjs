import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';

const STROLL = 2, MOVED = .5, PINNED = 40, SECONDS = 420, STARTS = [8, 23].map(k => 1.79e9 + k * 977);

test('90361eb4: on the way to Mass nobody walks on the spot against the stage in the square', async t => { for (const data of STARTS) await t.test(`clock ${data}`, t => {
  const g = abreJogo({ data }), A = (i, k) => g.e.jogo_alguem(g.j, i, k), last = new Map(), people = new Set(), pinned = new Map(); g.e.jogo_estado(g.j, 1); g.passo(); g.vai(5, -12, 0, 18.35);
  for (let s = 0; s < SECONDS; s++) {
    for (let k = 0; k < 10; k++) { g.e.jogo_perdoa(g.j); g.passo(.1); }
    for (let i = 0; i < g.n(GAME.personCount); i++) {
      if (A(i, PERSON.activity) !== STROLL) continue; const id = A(i, PERSON.id), x = A(i, PERSON.x), z = A(i, PERSON.z), was = last.get(id); people.add(id);
      if (!was || Math.hypot(was.x - x, was.z - z) > MOVED) { last.set(id, { x, z, walked: 0 }); continue; }
      was.walked += +(A(i, PERSON.speed) > .5); if (was.walked > PINNED) pinned.set(id, `(${x.toFixed(1)}, ${z.toFixed(1)}): ${was.walked} s of walking without leaving`);
    }
  }
  t.diagnostic(`${people.size} people`); assert.ok(people.size > 25, `only ${people.size} people: the case proves nothing`); assert.deepEqual([...pinned.values()], []);
}); });
