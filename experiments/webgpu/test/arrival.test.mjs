import assert from 'node:assert/strict';
import test from 'node:test';
import { Arrival } from '../replay/arrival.mjs';

/** Plays an arrival at `ms` a frame. `pending(f)` is what the game says at frame f, and `ready` the frame at which it is done. */
const play = (ms, ready, pending, frames = 2000) => { const a = new Arrival('the square', 0); for (let f = 0; f < frames; f++) if (a.see({ frame: f, now: f * ms, ready: f >= ready, pending: pending(f), phase: 3 })) return f; return -1; };
test('a slow machine arrives, however long it takes', () => { for (const ms of [16, 1500, 8000]) assert.equal(play(ms, 45, f => 150 - 3 * f), 45); });
test('one slow file does not count as stuck', () => assert.equal(play(16, 700, f => f < 100 ? 9 : 1), 700));
test('a game that draws and does not advance is stuck, and says where', () => assert.throws(() => play(1500, Infinity, f => f < 10 ? 20 - f : 4), /the square: stuck, nothing changed in the last 4\d frames.*4 files pending, phase 3/));
test('a game that draws nothing is reported', () => { const a = new Arrival('the square', 0); assert.throws(() => { for (let t = 0; t < 200000; t += 50) a.see({ frame: 7, now: t, ready: false, pending: 3, phase: 3 }); }, /drew no frame in 90 s/); });
test('a count that goes up and down forever ends too', () => assert.throws(() => play(16, Infinity, f => f % 7), /still not ready/));
