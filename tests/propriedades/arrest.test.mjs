import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { A, abre, hideFromOfficers, officers, V } from './cidade.mjs';

const FPS = 30, POLICE = 3, cars = g => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i);
const wanted = g => { if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); };

const FALLEN = 4;
test('a patrol car whose officers got out stays where it stopped, and does not knock them down', () => {
  for (const [street, spot] of [[[43.4, -69.9], [58, -87]], [[245.1, -107.5], [230, -90]]]) {
    const g = abre(), stood = new Map(); hideFromOfficers(street, spot); const crew = new Set(officers().map(p => p.id)); let empty = 0, down = 0;
    for (let t = 0; t < 30 * FPS && g.n(GAME.wakeCountdown) <= 0; t++) {
      g.passo(1 / FPS);
      for (const i of cars(g)) {
        const id = V(i, VEHICLE.id), at = [V(i, VEHICLE.x), V(i, VEHICLE.z)]; if (V(i, VEHICLE.driver) !== POLICE || V(i, VEHICLE.officersInside) > 0 || V(i, VEHICLE.speed) > .5 && !stood.has(id)) continue;
        if (!stood.has(id)) stood.set(id, at); const [x, z] = stood.get(id); empty++; assert.ok(Math.hypot(at[0] - x, at[1] - z) < .6, `the empty car went ${Math.hypot(at[0] - x, at[1] - z).toFixed(1)} m`);
      }
      for (let p = 0; p < g.n(GAME.personCount); p++) down += crew.has(A(p, PERSON.id)) && A(p, PERSON.activity) === FALLEN;
    }
    assert.ok(empty > FPS, 'no empty patrol car: the case proves nothing'); assert.equal(down, 0, 'an officer was knocked down');
  }
});

test('when the chase ends the officers go back to the patrol car, and it drives away with them', () => {
  const g = abre(); hideFromOfficers([43.4, -69.9], [58, -87], 0, 0, false); for (let t = 0; t < 2 * FPS; t++) g.passo(1 / FPS); const had = officers().length; g.e.jogo_perdoa(g.j); let boarded = false, left = false;
  for (let t = 0; t < 60 * FPS && !left; t++) { g.e.jogo_perdoa(g.j); g.passo(1 / FPS); boarded ||= officers().length < had; left = boarded && !officers().length && cars(g).every(i => V(i, VEHICLE.driver) !== POLICE); }
  assert.ok(had && boarded, 'nobody went back to the car'); assert.ok(left, 'the car stayed behind');
});

const WALL = [[25.26, -94.26], [26.04, -95.04]];
const across = p => WALL.toSorted((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z))[0], above = p => [p.x, p.z];
for (const [what, up, place] of [['through a wall', 0, across], ['from a floor below', 3.2, above]]) test(`an officer does not arrest ${what}`, () => {
  const g = abre(); hideFromOfficers([43.4, -69.9], WALL[0]); assert.equal(g.e.jogo_walled(g.j, ...WALL[0], ...WALL[1]), 1, 'no wall there any more: the case proves nothing'); let close = 0;
  for (let t = 0; t < 40 * FPS && close < 12 * FPS; t++) {
    wanted(g); const x = g.n(GAME.x), z = g.n(GAME.z), [p] = officers().sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
    if (p) { const [tx, tz] = place(p); if (Math.hypot(tx - p.x, tz - p.z) < 1.4) close++; g.e.jogo_enfia(g.j, tx, g.e.jogo_altura(g.j, tx, tz) + .05 + up, tz); }
    g.passo(1 / FPS); if (g.n(GAME.wakeCountdown) <= 0) continue;
    const me = [g.n(GAME.x), g.n(GAME.z)], beside = p => Math.hypot(p.x - me[0], p.z - me[1]) < 1.8 && !g.e.jogo_walled(g.j, p.x, p.z, ...me);
    assert.ok(!up && officers().some(beside), `arrested ${what} after ${(close / FPS).toFixed(1)} s close by`); break;
  }
  assert.ok(close > 2 * FPS, `only ${close} steps close by: the case proves nothing`);
});

test('officers get out of the car and walk in to a player deep inside a block', () => {
  const g = abre(); g.vai(30, -10, 0, 15); let out = 0, nearest = 99;
  for (let t = 0; t < 75 * FPS && g.n(GAME.wakeCountdown) <= 0; t++) { wanted(g); g.passo(1 / FPS); for (const p of officers()) { out++; nearest = Math.min(nearest, Math.hypot(p.x - g.n(GAME.x), p.z - g.n(GAME.z))); } }
  assert.ok(out, 'nobody got out'); assert.ok(nearest < 2, `the nearest came to ${nearest.toFixed(1)} m`);
});
