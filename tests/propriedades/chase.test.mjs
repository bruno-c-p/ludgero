import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { abre, hideFromOfficers, officers, shortestWalk, walksStraight } from './cidade.mjs';

const FPS = 30, STEPS_OUT = 3, BRISK_WALK = 2.5, DETOUR = 1.5, CELL_SLACK = 2, HIDDEN = [
  { street: [43.4, -69.9], spot: [58, -87] },
  { street: [54.9, 16.2], spot: [72, 39] },
  { street: [73.4, -158.3], spot: [54, -136] },
  { street: [245.1, -107.5], spot: [230, -90] },
];
function follow(g, seconds, look = () => { }) {
  const walked = new Map(), last = new Map(); let t = 0;
  for (; t < seconds * FPS && g.n(GAME.wakeCountdown) <= 0; t++) {
    g.passo(1 / FPS); const l = officers();
    for (const p of l) { const was = last.get(p.id); if (was) walked.set(p.id, (walked.get(p.id) ?? 0) + Math.hypot(p.x - was.x, p.z - was.z)); last.set(p.id, p); }
    look(l, t / FPS);
  }
  const [x, z] = [g.n(GAME.x), g.n(GAME.z)], [first] = [...last.values()].sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z));
  return { seconds: t / FPS, id: first?.id, walked: walked.get(first?.id) ?? 0 };
}

for (const { street, spot } of HIDDEN) test(`an officer goes around the building to the player hidden at ${spot}, by a way at most half again as long as the shortest`, () => paraTodo(2, s => ({ yaw: s.entre(-Math.PI, Math.PI) }), ({ yaw }) => {
  const g = abre(); hideFromOfficers(street, spot, 0, yaw); const from = officers(), ways = new Map(from.map(p => [p.id, shortestWalk([p.x, p.z], spot)])), longest = Math.max(...ways.values());
  assert.ok(longest < Infinity, 'no way to the player on foot: the case proves nothing'); for (const p of from) assert.ok(!walksStraight([p.x, p.z], spot), 'nothing stands between an officer and the player: the case proves nothing');
  const allowed = STEPS_OUT + longest / BRISK_WALK, chase = follow(g, allowed), way = ways.get(chase.id);
  assert.ok(g.n(GAME.wakeCountdown) > 0, `no arrest in ${allowed.toFixed(0)} s, the time to walk the ${longest.toFixed(0)} m there briskly`);
  assert.ok(chase.walked < way * DETOUR + CELL_SLACK, `the officer walked ${chase.walked.toFixed(0)} m, and the shortest way there is ${way.toFixed(0)} m`);
}));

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
