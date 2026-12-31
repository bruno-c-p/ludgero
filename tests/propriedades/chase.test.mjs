import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, hideFromOfficers, officers } from './cidade.mjs';

const FPS = 30, HIDDEN = [
  { street: [43.4, -69.9], spot: [58, -87], walk: 28 },
  { street: [54.9, 16.2], spot: [72, 39], walk: 66 },
  { street: [73.4, -158.3], spot: [54, -136], walk: 49 },
  { street: [245.1, -107.5], spot: [230, -90], walk: 55 },
];
function follow(g, seconds, look = () => { }) {
  const walked = new Map(), last = new Map(); let t = 0;
  for (; t < seconds * FPS && g.n(GAME.wakeCountdown) <= 0; t++) {
    g.passo(1 / FPS); const l = officers();
    for (const p of l) { const was = last.get(p.id); if (was) walked.set(p.id, (walked.get(p.id) ?? 0) + Math.hypot(p.x - was.x, p.z - was.z)); last.set(p.id, p); }
    look(l, t / FPS);
  }
  const [x, z] = [g.n(GAME.x), g.n(GAME.z)], [first] = [...last.values()].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
  return { seconds: t / FPS, walked: walked.get(first?.id) ?? 0 };
}

for (const { street, spot, walk } of HIDDEN) test(`an officer goes around the building to the player hidden at ${spot}`, () => {
  const g = abre(); hideFromOfficers(street, spot); const chase = follow(g, 40);
  assert.ok(g.n(GAME.wakeCountdown) > 0, `no arrest in ${chase.seconds.toFixed(0)} s`);
  assert.ok(chase.walked < walk * 1.5, `the officer walked ${chase.walked.toFixed(0)} m, and the way there is ${walk} m`);
});

test('officers who cannot reach the player give up instead of running about for good', () => {
  const g = abre(); hideFromOfficers([73.4, -158.3], [55, -145], 8); let ran = 0, seen = 0, fastest = 0;
  follow(g, 90, (l, t) => { for (const p of l) if (t < 15) ran = Math.max(ran, p.speed); else if (t > 65) { seen++; fastest = Math.max(fastest, p.speed); } });
  assert.equal(g.n(GAME.wakeCountdown), 0, 'the player on the roof was arrested: the case proves nothing'); assert.ok(ran > 5 && seen > FPS, 'no chase, or no officer left to give up: the case proves nothing');
  assert.ok(fastest < 3, `after more than a minute an officer still runs at ${fastest.toFixed(1)} m/s`);
});

test('the same start gives the same chase', () => {
  const run = () => { const g = abre(); hideFromOfficers(HIDDEN[0].street, HIDDEN[0].spot); follow(g, 5); return officers(); };
  const first = run(); assert.ok(first.length, 'no officer: the case proves nothing'); assert.deepEqual(run(), first);
});
