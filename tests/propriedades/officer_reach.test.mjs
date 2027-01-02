import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { A, abre, hideFromOfficers } from './cidade.mjs';

const FPS = 30, OFFICER = 5, BODIES = .6;
const nearest = g => { let d = 99; for (let i = 0; i < g.n(GAME.personCount); i++) if (A(i, PERSON.activity) === OFFICER && Math.abs(A(i, PERSON.y) - g.n(GAME.y)) < 1.5) d = Math.min(d, Math.hypot(A(i, PERSON.x) - g.n(GAME.x), A(i, PERSON.z) - g.n(GAME.z))); return d; };

const HIDDEN = [[[43.4, -69.9], [58, -87]], [[54.9, 16.2], [72, 39]], [[73.4, -158.3], [54, -136]], [[73.4, -158.3], [76, -155]]];
test('ef96d2c8: officers who arrest the player stop at arm\'s length, without walking into them', t => {
  const arrests = [];
  return paraTodo(HIDDEN.length, s => ({ place: Math.floor(s.s / 7919) % HIDDEN.length, turn: s.entre(-1, 1) }), ({ place, turn }) => {
    const g = abre(), [street, spot] = HIDDEN[place]; hideFromOfficers(street, spot, 0, Math.atan2(street[0] - spot[0], street[1] - spot[1]) + turn); let closest = 99, held = 0;
    for (let q = 0; q < 70 * FPS && held < FPS; q++) { if (!g.n(GAME.stars) && g.n(GAME.wakeCountdown) <= 0) g.e.jogo_encrenca(g.j); g.passo(1 / FPS); closest = Math.min(closest, nearest(g)); if (g.n(GAME.wakeCountdown) > 0) held++; }
    assert.ok(held && closest < 1.6, `no arrest at ${HIDDEN[place][1]}: the case proves nothing`); arrests.push(closest); assert.ok(closest >= BODIES, `an officer came to ${closest.toFixed(2)} m of the player`);
  }).finally(() => t.diagnostic(`closest officer: ${arrests.map(d => d.toFixed(2)).join(', ')} m`));
});
