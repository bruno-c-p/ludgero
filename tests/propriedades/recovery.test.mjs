import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
const { openRecovery } = await importa('game/blood/recovery.js'), KEY = 'ludgero_recovery', MINUTE = 60e3;
const PLACE = { x: 20, y: 48.6, z: -45, yaw: 1, hour: 15, rain: 0, standing: true };
function tab() {
  const kept = new Map(), t = { now: 1.79e12, kept, storage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v); }, removeItem: k => { kept.delete(k); } } };
  t.open = (reloaded = true) => openRecovery(() => t.storage, reloaded, () => t.now); return t;
}

test('a failure carries place and room to the next page, once', () => {
  const t = tab(); assert.equal(t.open(false).fail({ place: PLACE, room: 'fusca-4821' }), true);
  const next = t.open(); assert.deepEqual([next.place, next.room], [PLACE, 'fusca-4821']); next.arrived();
  const later = t.open(); assert.deepEqual([later.place, later.room], [null, '']);
});
test('a normal opening writes nothing', () => { for (const reloaded of [true, false]) { const t = tab(); t.open(reloaded).arrived(); assert.equal(t.kept.size, 0); } });
test('a failure while opening keeps what the last one saved, with its age', () => {
  const t = tab(); t.open(false).fail({ place: PLACE, room: 'fusca-4821' }); t.now += 9 * MINUTE; t.open().fail(); t.now += 2 * MINUTE;
  const next = t.open(); assert.deepEqual(next.place, PLACE); assert.equal(next.room, '', 'the room expired by its first date');
});
test('two automatic reloads in ten minutes, then only by hand, even when each one opened well', () => {
  const t = tab(), crash = () => { const r = t.open(); r.arrived(); t.now += 5000; return r.fail({ place: PLACE, room: '' }); };
  assert.deepEqual([crash(), crash(), crash(), crash()], [true, true, false, false]); assert.deepEqual(t.open().place, PLACE, 'by hand it still returns to the place'); t.now += 10 * MINUTE; assert.equal(crash(), true);
});
test('a link, a new tab or the back button starts clean and erases the record', () => {
  const t = tab(); t.open(false).fail({ place: PLACE, room: 'fusca-4821' }); const next = t.open(false); assert.deepEqual([next.place, next.room, t.kept.size], [null, '', 0]);
});
test('the room lasts ten minutes and the place one hour, and a clock that went back counts as expired', () => {
  for (const [minutes, place, room] of [[9.9, PLACE, 'fusca-4821'], [10, PLACE, ''], [59.9, PLACE, ''], [60, null, ''], [-1, null, '']]) {
    const t = tab(); t.open(false).fail({ place: PLACE, room: 'fusca-4821' }); t.now += minutes * MINUTE; const next = t.open(); assert.deepEqual([next.place, next.room], [place, room], minutes + ' min');
  }
});
test('without storage it never reloads by itself, because nothing could count the attempts', () => {
  const full = tab(); full.storage.setItem = () => { throw new Error('full'); }; assert.equal(full.open().fail({ place: PLACE, room: '' }), false);
  const denied = openRecovery(() => { throw new Error('denied'); }, true); denied.arrived(); assert.equal(denied.place, null); assert.equal(denied.fail(), false);
});
test('a damaged record never reaches the engine', () => paraTodo(400, s => {
  const bad = [null, undefined, 'x', {}, [], '1', 1e9, -1e9, true], r = { v: 1, at: 1.79e12, failures: [], place: { ...PLACE }, room: 'fusca-4821' };
  const field = s.um(['v', 'failures', 'place', 'room', ...Object.keys(PLACE)]); (field in PLACE ? r.place : r)[field] = s.um(bad); const text = JSON.stringify(r); return s.sim(.2) ? text.slice(0, s.inteiro(0, text.length)) : text;
}, text => {
  const t = tab(); t.kept.set(KEY, text); const next = t.open(); assert.match(next.room, /^([a-z0-9-]{3,18})?$/);
  if (next.place) { assert.deepEqual(Object.keys(next.place).sort(), Object.keys(PLACE).sort()); for (const [k, v] of Object.entries(next.place)) assert.ok(k === 'standing' ? typeof v === 'boolean' : Number.isFinite(v), k); assert.ok(Math.abs(next.place.x) < 5000 && Math.abs(next.place.z) < 8000); }
  assert.equal(typeof next.fail(), 'boolean');
}));
