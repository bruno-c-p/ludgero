import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';

const STROLL = 2, DOOR = [13.6, -3.1], SQUARE = [40, -30], AISLE = [4.5, 6.2], AWAY = [700, -600];
const depth = p => (p.x - DOOR[0]) * -.6963 + (p.z - DOOR[1]) * .7178, side = p => (p.x - DOOR[0]) * .7178 + (p.z - DOOR[1]) * .6963;

function open(place, hour, quality = 1) {
  const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); g.vai(...AWAY, 0, hour); for (let i = 0; i < 20; i++) g.passo(.05);
  g.e.jogo_qualidade(g.j, quality); g.vai(...place, 0, hour); return g;
}
const people = g => Array.from({ length: g.n(GAME.personCount) }, (_, i) => { const A = k => g.e.jogo_alguem(g.j, i, k); return { id: A(PERSON.id), x: A(PERSON.x), y: A(PERSON.y), z: A(PERSON.z), speed: A(PERSON.speed), does: A(PERSON.activity) }; });
function watch(g, seconds, look = () => { }) {
  const last = new Map(), entered = new Set(), left = new Set();
  for (let t = 0; t < seconds * 20; t++) {
    g.e.jogo_perdoa(g.j); g.passo(.05); if (t % 4) continue;
    const strolling = people(g).filter(p => p.does === STROLL); look(strolling);
    for (const p of strolling) {
      const d = depth(p), was = last.get(p.id); last.set(p.id, d); if (was === undefined || Math.abs(side(p)) > 3 || d > 30) continue;
      if (was < 2 && d >= 2) entered.add(p.id); if (was >= 2 && d < 2) left.add(p.id);
    }
  }
  return { entered: entered.size, left: left.size };
}

test('before Mass people stream into the church, and in the afternoon only a few do', () => {
  const mass = watch(open(SQUARE, 18.35), 120), afternoon = watch(open(SQUARE, 15), 120);
  assert.ok(mass.entered >= 8, `only ${mass.entered} went in before Mass`); assert.equal(mass.left, 0, 'someone left as Mass was about to start');
  assert.ok(mass.entered >= afternoon.entered * 2, `${mass.entered} before Mass, ${afternoon.entered} in the afternoon`);
});

test('nobody crosses the door during Mass, and people come out when it ends', () => {
  const during = watch(open(SQUARE, 19.6), 100), after = watch(open(SQUARE, 19.95), 150);
  assert.deepEqual(during, { entered: 0, left: 0 }); assert.ok(after.left >= 6, `only ${after.left} came out`); assert.equal(after.entered, 0, 'someone went in after Mass');
});

test('people inside stand apart in the aisle, on the floor and clear of the pews, and walk out when Mass ends', () => {
  const g = open(AISLE, 18.35); let most = 0;
  watch(g, 100, l => {
    const inside = l.filter(p => depth(p) > 10 && depth(p) < 28 && Math.abs(side(p)) < 9); most = Math.max(most, inside.length);
    for (const p of inside) { assert.ok(Math.abs(side(p)) < 1.4, `someone is in the pews, ${side(p).toFixed(2)} m from the middle of the aisle`); assert.ok(Math.abs(p.y - g.n(GAME.y)) < .3, `someone is ${(p.y - g.n(GAME.y)).toFixed(2)} m off the floor`); }
    const still = inside.filter(p => p.speed < .1);
    still.forEach((a, i) => still.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .5, 'two people stand in the same place')));
  });
  assert.ok(most >= 5, `only ${most} people inside: the case proves nothing`);
  const seated = people(g).filter(p => p.does === STROLL && depth(p) > 10 && Math.abs(side(p)) < 2).map(p => p.id); assert.ok(seated.length >= 5, 'nobody inside to leave');
  g.e.jogo_tempo(g.j, 0, 20.01); watch(g, 60); const stuck = people(g).filter(p => seated.includes(p.id) && depth(p) > 2 && Math.abs(side(p)) < 2);
  assert.equal(stuck.length, 0, `${stuck.length} of ${seated.length} never left`);
});

test('Mass keeps to the number of strollers each quality has by day', () => {
  for (const [quality, limit] of [[0, 4], [2, 12]]) {
    let most = 0; watch(open(SQUARE, 18.35, quality), 60, l => { most = Math.max(most, l.length); });
    assert.ok(most >= limit && most <= limit + 1, `quality ${quality}: ${most} strollers, the limit is ${limit} plus one companion`);
  }
});

test('the same start gives the same crowd', () => {
  const run = () => { const g = open(SQUARE, 18.35); watch(g, 30); return people(g); };
  const first = run(); assert.ok(first.length > 5, 'almost nobody: the case proves nothing'); assert.deepEqual(run(), first);
});
