import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
const { costs, histogram } = await importa('game/blood/bottleneck.js');
const sum = c => c.game + c.calls + c.triangles + c.pixels;
test('the four costs are never negative and add up to the whole frame, whatever the noise', () => paraTodo(300, s => ({ all: s.entre(1, 200), noPixels: s.entre(0, 220), noTriangles: s.entre(0, 220), noDraws: s.entre(0, 220) }), t => {
  const c = costs(t); assert.ok(Object.values(c).every(v => v >= 0), JSON.stringify(c)); assert.ok(Math.abs(sum(c) - t.all) < 1e-9);
}));
test('without noise, each cost is what was put in it', () => paraTodo(300, s => ({ game: s.entre(1, 50), calls: s.entre(0, 50), triangles: s.entre(0, 50), pixels: s.entre(0, 50) }), w => {
  const c = costs({ all: sum(w), noPixels: w.game + w.calls + w.triangles, noTriangles: w.game + w.calls, noDraws: w.game }); for (const k of Object.keys(w)) assert.ok(Math.abs(c[k] - w[k]) < 1e-9, k);
}));
test('the histogram is in order, ends in the worst frame and says how much of the time was under 30 fps', () => paraTodo(300, s => s.lista(1, 400, s => ({ ms: s.entre(5, 200) })), l => {
  const h = histogram(l); assert.ok(h.p50 <= h.p95 && h.p95 <= h.p99 && h.p99 <= h.worst); assert.equal(h.worst, Math.max(...l.map(f => f.ms))); assert.ok(h.late >= 0 && h.late <= 1); assert.equal(h.late === 0, l.every(f => f.ms <= 34));
}));
