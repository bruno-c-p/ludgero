import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';

const TRAFFIC = 2, BIKES = 72, TRUCKS = 52, FUSCA = 2, DT = 1 / 30;
let g; const V = (i, k) => g.e.jogo_veiculo(g.j, i, k), driven = () => Array.from({ length: g.n(14) }, (_, i) => i).filter(i => V(i, 4) === TRAFFIC && V(i, 3) < BIKES);
const open = (x, z, data = 1.79e9) => { g = abreJogo({ data }); g.e.jogo_estado(g.j, 1); g.passo(); g.vai(x, z, 0, 15); };
const second = () => { for (let u = 0; u < 30; u++) { g.e.jogo_perdoa(g.j); g.passo(DT); } };
// Share of the time vehicles spent more than 60 s without leaving a 30 m radius, still or shuffling.
const stuckShare = (seconds, counts) => {
  const since = new Map(); let total = 0, stuck = 0;
  for (let s = 0; s < seconds; s++) {
    second(); const live = new Set();
    for (const i of driven()) { const n = V(i, 14), x = V(i, 0), z = V(i, 1), p = since.get(n); live.add(n); if (!p || Math.hypot(x - p.x, z - p.z) > 30) since.set(n, { x, z, s }); if (counts(i)) { total++; stuck += s - since.get(n).s > 60; } }
    for (const n of since.keys()) if (!live.has(n)) since.delete(n);
  }
  return { total, share: 100 * stuck / total };
};

// Places where a truck wedged itself in a turn. The clock picks the vehicle models.
for (const [x, z, k] of [[-494, 518.3, 9], [483.3, 18, 15], [859.6, 177.6, 16]]) test(`trucks get through the tight turns near (${x}, ${z})`, t => {
  open(x, z, 1.79e9 + k * 977); const { total, share } = stuckShare(330, i => V(i, 3) >= TRUCKS); t.diagnostic(`${share.toFixed(1)}% of ${total} truck-seconds`);
  assert.ok(total > 300, `only ${total} truck-seconds: the case proves nothing`); assert.ok(share < 10, `trucks spent ${share.toFixed(1)}% of the time more than 60 s without leaving 30 m`);
});

for (const [x, z, yaw, px, pz] of [[205.6, 89.5, 3.19, 200, -59], [-205.1, 642.6, .95, -141.1, 644], [-676.8, 539.8, -.71, -665.5, 537.3]]) test(`an abandoned car on the corner at (${x}, ${z}) does not wedge anyone against the posts beside it`, t => {
  open(px, pz); const y = yaw - Math.PI / 2; g.vai(x - Math.sin(y) * 6, z - Math.cos(y) * 6, y, 15);
  for (let i = 0; !g.e.jogo_surge(g.j, FUSCA); i++) { assert.ok(i < 40, 'the model did not arrive: the case proves nothing'); g.passo(.05); }
  g.vai(px, pz, 0, 15); const since = new Map(), passed = new Set(); let worst = 0;
  for (let s = 0; s < 180; s++) {
    second(); const near = new Set();
    for (const i of driven()) if (Math.hypot(V(i, 0) - x, V(i, 1) - z) < 15) { const n = V(i, 14); near.add(n); passed.add(n); if (!since.has(n)) since.set(n, s); worst = Math.max(worst, s - since.get(n)); }
    for (const n of since.keys()) if (!near.has(n)) since.delete(n);
  }
  t.diagnostic(`${passed.size} vehicles, the slowest took ${worst} s`);
  assert.ok(passed.size >= 8, `only ${passed.size} vehicles came: the case proves nothing`); assert.ok(worst < 90, `a vehicle spent ${worst} s within 15 m of the abandoned car`);
});

test('traffic goes round the roundabouts one way', () => {
  const RINGS = [[245.6, 183.6, 6.7], [222.6, 99.6, 9.3]], turned = [0, 0]; open(200, -59);
  const last = new Map();
  for (let s = 0; s < 240; s++) {
    second();
    for (const i of driven()) RINGS.forEach(([x, z, r], q) => {
      const dx = V(i, 0) - x, dz = V(i, 1) - z, d = Math.hypot(dx, dz), key = `${V(i, 14)} ${q}`, a = Math.atan2(dx, dz), p = last.get(key); if (d < r - 4 || d > r + 5) { last.delete(key); return; }
      if (p !== undefined && Math.abs(V(i, 29)) > 2) { const w = Math.atan2(Math.sin(a - p), Math.cos(a - p)); turned[w > 0 ? 0 : 1] += Math.abs(w); } last.set(key, a);
    });
  }
  const all = turned[0] + turned[1], wrong = 100 * Math.min(...turned) / all; assert.ok(all > 20, 'nobody went round: the case proves nothing'); assert.ok(wrong < 10, `${wrong.toFixed(0)}% of the turning was against the flow`);
});

test('a car that has to stop on a steep climb sets off again', t => {
  const UP = [-838, -822, 545.7], rolled = []; let tried = 0;
  for (let k = 0; k < 3; k++) {
    open(-790, 552, 1.79e9 + k * 977);
    for (let s = 0; s < 150 && tried < 2 * k + 2; s++) {
      second(); const i = driven().find(i => V(i, 3) < TRUCKS && V(i, 0) > UP[0] && V(i, 0) < UP[1] && Math.abs(V(i, 1) - UP[2]) < 3 && Math.sin(V(i, 2)) < -.9); if (i === undefined) continue;
      const n = V(i, 14), x = V(i, 0), model = V(i, 3); g.e.jogo_empurra(g.j, i, 0); tried++; let far = 0;
      for (let q = 0; q < 25 && far < 12; q++) { second(); const w = driven().find(w => V(w, 14) === n); if (w === undefined) break; far = x - V(w, 0); }
      if (far < 12) rolled.push(`model ${model} got ${far.toFixed(1)} m`);
    }
  }
  t.diagnostic(`${rolled.length} of ${tried} did not: ${rolled.join(', ')}`);
  assert.ok(tried >= 3, `only ${tried} cars climbed: the case proves nothing`); assert.ok(rolled.length <= tried * .2, `${rolled.length} of ${tried} did not get 12 m up the hill in 25 s: ${rolled.join(', ')}`);
});
