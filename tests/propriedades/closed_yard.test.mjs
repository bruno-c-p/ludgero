import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { abre, hideFromOfficers, officers } from './cidade.mjs';

const WATCHED = 120, SETTLED = 90, YARDS = [[[-54.3, -508.4], [-67.75, -520.25]], [[236, -115.3], [212.25, -87.75]], [[447.1, 314], [445.25, 324.75]], [[-268.6, 446.8], [-254.25, 457.25]]];

for (const FPS of [30, 10]) for (const [street, yard] of YARDS) test(`officers do not get into the closed yard at ${yard} at ${FPS} frames a second, and do not pace outside it for good`, () => paraTodo(1, s => ({ turn: s.entre(-1, 1) }), ({ turn }) => {
  const g = abre(); hideFromOfficers(street, yard, 0, Math.atan2(street[0] - yard[0], street[1] - yard[1]) + turn); const walked = new Map(); let inside = 0;
  for (let t = 0; t < WATCHED * FPS; t++) {
    if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); g.passo(1 / FPS); assert.ok(g.n(GAME.wakeCountdown) <= 0, `arrested after ${(t / FPS).toFixed(0)} s in a closed yard`);
    for (const p of officers()) { inside += Math.hypot(p.x - yard[0], p.z - yard[1]) < 1.2; if (t < SETTLED * FPS) continue; const o = walked.get(p.id) ?? { x: p.x, z: p.z, way: 0 }; walked.set(p.id, { x: p.x, z: p.z, way: o.way + Math.hypot(p.x - o.x, p.z - o.z) }); }
  }
  assert.ok(walked.size, 'no officer left to watch: this case proves nothing'); assert.equal(inside, 0, 'an officer came through'); for (const { x, z, way } of walked.values()) assert.ok(way < 12, `an officer near (${x.toFixed(0)}, ${z.toFixed(0)}) walked ${way.toFixed(0)} m in the last ${WATCHED - SETTLED} s`);
}));
