import assert from 'node:assert/strict';
import test from 'node:test';
import { PACE, Pace } from '../play/pace.mjs';

/** Plays a match of 30 s at `ms` a frame, drawing nothing after frame `last`. Looks every 50 ms, as the page does. */
const play = (ms, last = Infinity) => { const p = new Pace(30, 100, 0); for (let now = 50; now < 1e6; now += 50) { const frames = Math.min(last, Math.floor(now / ms)), end = p.see(100 + frames, now); if (end) return { end, frames, seconds: now / 1000 }; } return null; };
test('a fast machine plays exactly its seconds', () => { for (const ms of [16, 700, 1200]) { const r = play(ms); assert.equal(r.end, 'done'); assert.equal(r.seconds, 30); assert.ok(r.frames >= PACE.frames); } });
test('a slow machine goes on until it drew the frames, and no longer', () => { for (const ms of [1800, 2600, 4900]) { const r = play(ms); assert.equal(r.end, 'done'); assert.equal(r.frames, PACE.frames); assert.ok(r.seconds > 30 && r.seconds <= 120); } });
test('a game too slow for the limit ends and fails', () => { const r = play(7000); assert.equal(r.end, 'slow'); assert.equal(r.seconds, 120); });
test('a game that stops drawing is stalled, even with its frames done before the seconds', () => { for (const last of [0, 5]) assert.equal(play(500, last).end, 'stalled'); assert.equal(play(500, 40).end, 'done'); });
