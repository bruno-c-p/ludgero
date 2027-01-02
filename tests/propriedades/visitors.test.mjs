import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, le } from './base.mjs';

const BUSY = { Bar: 21, Shop: 18, Restaurant: 12, Gym: 18, School: 17.1, Works: 7, Steps: 18.8, Forecourt: 12, Playground: 17 }, ENTERING = 2, LEAVING = 4, SECONDS = 45, LIMIT = 40, AWAY = [3000, 3000];
const source = le('blood/jogo/doorsteps.blood').toString(), STEPS = [...source.slice(source.indexOf('STEPS'), source.indexOf('WORKS')).matchAll(/\((-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\)/g)].map(m => m.slice(1).map(Number));
const DOORS = [...source.matchAll(/kind: \.(\w+), name: "([^"]+)".*?steps: (\d+), long: (\d+)/g)].map(([, kind, name, first, long], k) => ({ k, kind, name, at: STEPS[+first + +long - 1], walk: Array.from({ length: +long - 1 }, (_, i) => Math.hypot(STEPS[+first + i + 1][0] - STEPS[+first + i][0], STEPS[+first + i + 1][1] - STEPS[+first + i][1])).reduce((a, b) => a + b, 0) }));

test('at every door people come and go at its busy hour, and none stays caught on a fence or a wall', () => {
  const g = abreJogo(), unused = [], caught = []; g.e.jogo_estado(g.j, 1);
  for (const { k, kind, name, at: [x, z], walk } of DOORS) {
    const hour = BUSY[kind], onPath = new Map(); for (let tries = 0; tries < 3 && !onPath.size; tries++) {
    g.vai(...AWAY, 0, hour); g.vai(x + 9, z + 9, 0, hour);
    for (let t = 0; t < SECONDS * 20; t++) {
      g.e.jogo_perdoa(g.j); if (t % 40 === 0) g.e.jogo_tempo(g.j, 0, hour); g.passo(.05); if (t % 10) continue;
      for (let i = 0; i < g.n(GAME.personCount); i++) { const A = n => g.e.jogo_alguem(g.j, i, n), visit = A(PERSON.visit); if (A(PERSON.visitDoor) === k && (visit === ENTERING || visit === LEAVING)) onPath.set(A(PERSON.id), (onPath.get(A(PERSON.id)) || 0) + .5); }
    } }
    if (!onPath.size) unused.push(name); for (const s of onPath.values()) if (s > LIMIT + walk * 2) caught.push(`${name}: ${s} s`);
  }
  assert.ok(DOORS.length > 40, 'the table was not read'); assert.deepEqual(unused, []); assert.deepEqual(caught, []);
});
