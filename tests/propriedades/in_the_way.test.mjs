import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';

const BIKES = 72, DRIVEN = 2, STANDS_BY = 3, DT = .05, SEATED = 1;
function stand(x, z, hour, day, seconds, look) {
  const g = abreJogo({ data: 1.79e9 + day * 86413 }); g.e.jogo_estado(g.j, 1); g.vai(x, z, 0, hour);
  for (let t = 0; t < seconds / DT; t++) { g.e.jogo_perdoa(g.j); if (t % 200 === 0) g.e.jogo_tempo(g.j, 0, hour); g.passo(DT); if (t % 10 === 0) look(g, t * DT); } return g;
}
const vehicles = g => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => { const V = k => g.e.jogo_veiculo(g.j, i, k); return { id: V(VEHICLE.id), model: V(VEHICLE.model), driver: V(VEHICLE.driver), x: V(VEHICLE.x), z: V(VEHICLE.z) }; }).filter(v => v.driver >= DRIVEN);

test('nobody stays beside a player who stands still for five minutes, on foot, on a bike or in a car', () => {
  const stayed = []; let passed = 0;
  for (const [x, z, hour, day, limit] of [[23, -60, 15, 1, 12], [-25, -70, 17, 1, 12], [1.5, -84, 12, 0, 12], [20, -28, 9, 1, 12], [138.1, -196.5, 12, 4, 25], [83.4, -293.8, 12, 1, 25], [59.7, -409.9, 8, 0, 25], [36.6, 277.6, 17.5, 11, 25]]) {
    const since = new Map(); stand(x, z, hour, day, 300, (g, t) => {
      const px = g.n(GAME.x), pz = g.n(GAME.z), here = new Set(), add = (id, X, Z) => { if (Math.hypot(X - px, Z - pz) < STANDS_BY) here.add(id); };
      for (const v of vehicles(g)) add('vehicle ' + v.id, v.x, v.z);
      for (let i = 0; i < g.n(GAME.personCount); i++) if (g.e.jogo_alguem(g.j, i, PERSON.activity) !== SEATED) add('person ' + g.e.jogo_alguem(g.j, i, PERSON.id), g.e.jogo_alguem(g.j, i, PERSON.x), g.e.jogo_alguem(g.j, i, PERSON.z));
      for (const id of here) { if (!since.has(id)) { since.set(id, t); passed++; } if (t - since.get(id) > limit) stayed.push(`${id} beside ${x}, ${z} for ${limit} s`); } for (const id of since.keys()) if (!here.has(id)) since.delete(id);
    });
  }
  assert.ok(passed > 40, `only ${passed} came near: the case proves nothing`); assert.deepEqual([...new Set(stayed)], []);
});

test('cyclists in the square keep moving, also far from the player', () => {
  const stopped = []; let seen = 0;
  for (const [x, z, hour, day] of [[36, -28, 6.1, 2], [1.5, -84, 6.1, 24], [23, -60, 6.1, 4], [36, -28, 12, 14], [-30, -60, 12, 17], [-8, -21, 12, 39]]) {
    const last = new Map(); stand(x, z, hour, day, 150, (g, t) => { for (const v of vehicles(g)) if (v.model >= BIKES) { const o = last.get(v.id); if (!o) seen++; if (!o || Math.hypot(o.x - v.x, o.z - v.z) > 1) last.set(v.id, { x: v.x, z: v.z, t }); else if (t - o.t > 30) stopped.push(`bike ${v.id} at ${v.x.toFixed(0)}, ${v.z.toFixed(0)}, day ${day}`); } });
  }
  assert.ok(seen >= 18, `only ${seen} bikes: the case proves nothing`); assert.deepEqual([...new Set(stopped)], []);
});

test('a bicycle crossing the square does not push the player who stands in its way', () => {
  const pushed = []; let close = 0;
  for (const [x, z, hour] of [[38, -26.5, 18], [40, -25, 17.15], [42.5, -27.2, 17.15], [44, -28.5, 18]]) {
    let px = null, pz = null, sum = 0; stand(x, z, hour, 0, 240, g => {
      const X = g.n(GAME.x), Z = g.n(GAME.z); if (px !== null) sum += Math.hypot(X - px, Z - pz); px = X; pz = Z;
      if (vehicles(g).some(v => v.model >= BIKES && Math.hypot(v.x - X, v.z - Z) < 2)) close++;
    });
    if (sum > 1) pushed.push(`${sum.toFixed(1)} m from ${x}, ${z}`);
  }
  assert.ok(close > 10, `a bicycle came close in only ${close} looks: the case proves nothing`); assert.deepEqual(pushed, []);
});
