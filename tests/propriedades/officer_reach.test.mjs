import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { A, abre, hideFromOfficers } from './cidade.mjs';

const FPS = 30, OFFICER = 5, BODIES = .6;
const nearest = g => { let d = 99; for (let i = 0; i < g.n(GAME.personCount); i++) if (A(i, PERSON.activity) === OFFICER && Math.abs(A(i, PERSON.y) - g.n(GAME.y)) < 1.5) d = Math.min(d, Math.hypot(A(i, PERSON.x) - g.n(GAME.x), A(i, PERSON.z) - g.n(GAME.z))); return d; };

test('ef96d2c8: officers who arrest the player stop at arm\'s length, without walking into them', t => {
  const g = abre(), arrests = [];
  for (const [street, spot] of [[[43.4, -69.9], [58, -87]], [[54.9, 16.2], [72, 39]], [[73.4, -158.3], [54, -136]], [[73.4, -158.3], [76, -155]]]) {
    hideFromOfficers(street, spot); let closest = 99, held = 0;
    for (let q = 0; q < 70 * FPS && (g.n(GAME.wakeCountdown) <= 0 || held < FPS); q++) { if (!g.n(GAME.stars) && g.n(GAME.wakeCountdown) <= 0) g.e.jogo_encrenca(g.j); g.passo(1 / FPS); closest = Math.min(closest, nearest(g)); if (g.n(GAME.wakeCountdown) > 0) held++; }
    if (held && closest < 1.6) arrests.push(closest); for (let q = 0; q < 7 * FPS; q++) g.passo(1 / FPS);
  }
  t.diagnostic(`closest officer: ${arrests.map(d => d.toFixed(2)).join(', ')} m`); assert.ok(arrests.length > 2, `only ${arrests.length} arrests: the case proves nothing`);
  assert.deepEqual(arrests.filter(d => d < BODIES), []);
});
