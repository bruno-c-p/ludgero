import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
const { adaptResolution, STEPS, LOWEST } = await importa('game/blood/resolution.js');
/** Simulated phone, in ms per frame: `pixels` grows with the painted area and `fixed` does not. */
const run = ({ pixels, fixed, jitter = .1 }, seconds, s) => {
  let k = 1, changes = 0, lowest = 1, below = 0; const adapt = adaptResolution(x => { k = x; changes++; lowest = Math.min(lowest, x); });
  for (let t = 0; t < seconds; t += .5) { const ms = (typeof pixels === 'function' ? pixels(t) : pixels) * k * k + fixed; adapt(Math.min(60, 1000 / ms) * (1 + (s.u() - .5) * jitter), .5); if (k < 1) below++; }
  return { k, changes, lowest, below: below / (seconds * 2) };
};
const forAll = (make, check) => paraTodo(200, s => ({ ...make(s), s }), check);

test('a phone above 43 frames per second never loses sharpness', () => forAll(s => ({ pixels: s.entre(5, 20), fixed: s.entre(0, 3) }), ({ s, ...phone }) => assert.equal(run(phone, 300, s).changes, 0)));
test('a phone slowed by pixels goes down and stays there, never past the lowest step', () => forAll(s => ({ pixels: s.entre(32, 90), fixed: s.entre(1, 5) }), ({ s, ...phone }) => {
  const r = run(phone, 300, s); assert.ok(r.below > .85, JSON.stringify(r)); assert.ok(r.lowest >= LOWEST && STEPS.includes(r.k));
}));
test('where pixels do not matter, it goes back and retries less and less', () => forAll(s => ({ pixels: s.entre(0, .5), fixed: s.entre(30, 60), jitter: 0 }), ({ s, ...phone }) => { const r = run(phone, 600, s); assert.ok(r.below < .1 && r.changes <= 12, JSON.stringify(r)); }));
test('sharpness comes back when the scene gets lighter', () => forAll(s => ({ at: s.entre(20, 80), heavy: s.entre(32, 60), light: s.entre(3, 10) }), ({ s, at, heavy, light }) => assert.equal(run({ pixels: t => t < at ? heavy : light, fixed: 2 }, 300, s).k, 1)));
test('an alternating scene does not keep switching', () => forAll(s => ({ half: s.entre(8, 40), heavy: s.entre(32, 50) }), ({ s, half, heavy }) => { const r = run({ pixels: t => t % (2 * half) < half ? heavy : 9, fixed: 2 }, 1200, s); assert.ok(r.changes <= 60, JSON.stringify(r)); }));
test('an interrupted trial is undone, so what follows a pause does not count as a gain', () => forAll(s => ({ slow: s.entre(10, 38), after: s.inteiro(1, 7) }), ({ slow, after }) => {
  let k = 1; const adapt = adaptResolution(x => k = x); for (let i = 0; i < 40 && k === 1; i++) adapt(slow, .5); assert.equal(k, STEPS[1]);
  for (let i = 0; i < after; i++) adapt(slow, .5); adapt(null); assert.equal(k, 1); adapt(null); assert.equal(k, 1);
}));
