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
test('where pixels do not matter, it goes back and retries less and less', () => forAll(s => ({ pixels: s.entre(0, .5), fixed: s.entre(30, 60), jitter: 0 }), ({ s, ...phone }) => { const r = run(phone, 600, s); assert.ok(r.below < .1 && r.changes <= 6 * STEPS.length, JSON.stringify(r)); }));
test('sharpness comes back when the scene gets lighter', () => forAll(s => ({ at: s.entre(20, 80), heavy: s.entre(32, 60), light: s.entre(3, 10) }), ({ s, at, heavy, light }) => assert.equal(run({ pixels: t => t < at ? heavy : light, fixed: 2 }, 300, s).k, 1)));
test('an alternating scene does not keep switching', () => forAll(s => ({ half: s.entre(8, 40), heavy: s.entre(32, 50) }), ({ s, half, heavy }) => { const r = run({ pixels: t => t % (2 * half) < half ? heavy : 9, fixed: 2 }, 1200, s); assert.ok(r.changes <= 60, JSON.stringify(r)); }));
test('an interrupted trial is undone, so what follows a pause does not count as a gain', () => forAll(s => ({ slow: s.entre(10, 38), after: s.inteiro(1, 7) }), ({ slow, after }) => {
  let k = 1; const adapt = adaptResolution(x => k = x); for (let i = 0; i < 40 && k === 1; i++) adapt(slow, .5); assert.equal(k, STEPS[1]);
  for (let i = 0; i < after; i++) adapt(slow, .5); adapt(null); assert.equal(k, 1); adapt(null); assert.equal(k, 1);
}));

const { COMPUTER_STEPS, PHONE_STEPS, WEAK_STEPS, rateOf60 } = await importa('game/blood/resolution.js');
/** Simulated computer with a frame limit, in ms per frame: `gpu` shrinks with the painted area and `mesh` with the weight. */
const computer = ({ gpu, mesh, fixed, limit }, seconds) => {
  let at = COMPUTER_STEPS[0], changes = 0; const adapt = adaptResolution(x => { at = x; changes++; }, COMPUTER_STEPS), fps = () => Math.min(limit || 60, 1000 / (gpu * at.scale ** 2 + mesh / at.weight + fixed));
  for (let t = 0; t < seconds; t += .5) adapt(rateOf60(fps(), limit, true), .5);
  return { at, changes, fps: fps() };
};
test('every ladder starts at the choice of the player, and no step gives back what an earlier one took', () => {
  for (const l of [COMPUTER_STEPS, PHONE_STEPS, WEAK_STEPS]) {
    assert.deepEqual(l[0], { scale: 1, weight: 1, off: 0, quality: 2 });
    l.slice(1).forEach((s, i) => { const b = l[i]; assert.ok(s.scale <= b.scale && s.weight >= b.weight && (s.off & b.off) === b.off && s.quality <= b.quality && JSON.stringify(s) !== JSON.stringify(b), JSON.stringify(s)); });
  }
});
test('a step that does not help does not block the ones after it: a computer slowed only by its pixels still gets there', () => forAll(s => ({ gpu: s.entre(37, 55), mesh: 0, fixed: s.entre(0, 3), limit: 30 }), ({ s, ...pc }) => assert.equal(computer(pc, 60).at, COMPUTER_STEPS.at(-1))));
test('a computer that holds its limit never loses anything', () => forAll(s => ({ gpu: s.entre(2, 14), mesh: s.entre(0, 5), fixed: s.entre(0, 5), limit: s.um([30, 0]) }), ({ s, ...pc }) => assert.equal(computer(pc, 300).changes, 0)));
test('a computer that misses a limit of 30 goes down, and gets there when the steps are enough', () => forAll(s => ({ gpu: s.entre(26, 40), mesh: s.entre(12, 20), fixed: s.entre(0, 3), limit: 30 }), ({ s, ...pc }) => {
  const lowest = COMPUTER_STEPS.at(-1), best = 1000 / (pc.gpu * lowest.scale ** 2 + pc.mesh / lowest.weight + pc.fixed), before = 1000 / (pc.gpu + pc.mesh + pc.fixed);
  const seen = []; let at = COMPUTER_STEPS[0]; const adapt = adaptResolution(x => at = x, COMPUTER_STEPS), fps = () => Math.min(30, 1000 / (pc.gpu * at.scale ** 2 + pc.mesh / at.weight + pc.fixed));
  for (let t = 0; t < 900; t += .5) { adapt(rateOf60(fps(), 30, true), .5); if (t > 600) seen.push(fps()); }
  const mean = seen.reduce((a, b) => a + b) / seen.length; assert.ok(mean > before * 1.1 && (best < 30 || mean > 28), JSON.stringify({ pc, before, mean, best }));
}));

const { firstStep, profileKey } = await importa('game/blood/resolution.js'), DAY = 864e5;
test('a saved step is used only for the same device and options, while it is recent and still exists; anything else opens one step down', () => forAll(s => ({ now: s.entre(1e12, 2e12), step: s.inteiro(0, 2), age: s.entre(0, 29.9) }), ({ now, step, age }) => {
  const key = profileKey(['GPU', 1, 100]), saved = { key, step, at: now - age * DAY }, first = x => firstStep(x, key, WEAK_STEPS, now); assert.deepEqual(first(saved), { step, known: true });
  for (const bad of [null, undefined, 3, 'x', [], {}, { ...saved, key: profileKey(['GPU', 2, 100]) }, { ...saved, step: 3 }, { ...saved, step: -1 }, { ...saved, step: .5 }, { ...saved, step: '1' }, { ...saved, at: now - 31 * DAY }, { ...saved, at: now + DAY }, { ...saved, at: null }]) assert.deepEqual(first(bad), { step: 1, known: false }, JSON.stringify(bad));
}));
/** Frame rate by step; opens at `start` and says what was saved. */
const device = (rates, start, seconds, cap = 60) => { let at = start; const saved = [], adapt = adaptResolution(x => { at = WEAK_STEPS.indexOf(x); }, WEAK_STEPS, { start, raiseAfter: 6, stable: k => saved.push(k) }); for (let t = 0; t < seconds; t += .5) adapt(Math.min(cap, rates[at]), .5); return { at, saved }; };
test('a strong device leaves the careful first step within 15 seconds and keeps the full picture', () => forAll(s => ({ fps: s.entre(58, 240) }), ({ fps }) => { assert.equal(device([fps, fps, fps], 1, 15).at, 0); assert.deepEqual(device([fps, fps, fps], 1, 60).saved, [0]); }));
test('what is saved is a step that held, never one still on trial, and opening there again changes nothing', () => forAll(s => ({ slow: s.entre(20, 33) }), ({ slow }) => { const rates = [slow, slow * 1.2, 50], r = device(rates, 1, 60); assert.equal(r.at, 2); assert.equal(r.saved.at(-1), 2); assert.equal(device(rates, 2, 300).at, 2); }));
test('a pause in the middle of a climb or a trial saves nothing', () => { const saved = [], adapt = adaptResolution(() => { }, WEAK_STEPS, { start: 1, stable: k => saved.push(k) }); for (let i = 0; i < 400; i++) adapt(i % 8 ? 30 : null, .5); assert.deepEqual(saved, []); });
// It used to be a rule for Android only, which also changed the choice of the player.
test('c6feb716: any device that stays under 22 frames per second ends with the cars and people of Leve, if the steps help it at all', () => forAll(s => ({ slow: s.entre(5, 21), gain: s.entre(1.08, 1.3), start: s.inteiro(0, 1), ladder: s.um([0, 1, 2]) }), ({ slow, gain, start, ladder }) => {
  const l = [COMPUTER_STEPS, PHONE_STEPS, WEAK_STEPS][ladder]; let at = start; const adapt = adaptResolution(x => { at = l.indexOf(x); }, l, { start }); for (let t = 0; t < 60; t += .5) adapt(slow * gain ** at, .5); assert.equal(l[at].quality, 0);
}));
