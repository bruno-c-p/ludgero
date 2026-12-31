import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { CASES, Session } from '../room_motion.mjs';
const LINE = { seed: 1, ping: 60, loss: 0, jitter: 5, laps: 1 };

test('whoever stands still or sits in a parked car says so less than once a second', async () => {
  const { parkedSends, standingSends } = await CASES.still({ ...LINE, seconds: 20 }); assert.ok(parkedSends < .6, `${parkedSends} a second from a parked car`); assert.ok(standingSends < 1, `${standingSends} a second standing`);
});
test('someone walking and running beside me stays within 25 cm of their path', async () => {
  const { sentPerSecond, p95M, maxM } = await CASES.foot({ ...LINE, seconds: 20 }); assert.ok(sentPerSecond < 4, `${sentPerSecond} messages a second`); assert.ok(p95M < .13 && maxM < .3, `${p95M} m off, and ${maxM} at most`);
});
test('a friend passing at 100 km/h is where I see them', async () => {
  const { topKmh, closeP95M, worstStepM, missing } = await CASES.pass({ ...LINE, seconds: 20 }); assert.ok(topKmh > 90, 'too slow: the case proves nothing'); assert.equal(missing, 0); assert.ok(closeP95M < .45, `${closeP95M} m off`); assert.ok(worstStepM < .12, `jumped ${worstStepM} m in a frame`);
});
test('a shot is heard at once, and a stolen car changes hands at once', async () => {
  const shots = await CASES.shots({ ...LINE, seconds: 10 }); assert.ok(shots.shots > 20, 'too few shots: the case proves nothing'); assert.ok(shots.shotDelayMostMs < 170, `${shots.shotDelayMostMs} ms`);
  const theft = await CASES.theft({ ...LINE, seconds: 10 }); assert.equal(theft.thefts, 6); assert.ok(theft.mostMs < 200, `${theft.mostMs} ms`);
});
test('two drivers against the same parked car do not take it from each other many times a second', async () => {
  const t = new Session(LINE), field = [-512, -593]; await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(...field, 0, 15); p.g.e.jogo_rua_vazia(p.g.j); } a.spawn(field[0], field[1], 0); a.join(); b.join(); t.play(1); const parked = a.V(a.mine, VEHICLE.id); a.g.e.jogo_carro(a.g.j); t.play(4);
  a.spawn(field[0], field[1] - 7, 0); b.spawn(field[0], field[1] + 7, Math.PI); assert.ok(a.cars.some(i => a.V(i, VEHICLE.id) === parked), 'the parked car is gone: the case proves nothing'); let claims = 0; const count = m => { if (m.includes('"t":"e"')) for (const c of JSON.parse(m).c) if (c[4] && !c[3]) claims++; };
  for (const p of t.players) { const push = p.g.sai.push; p.g.sai.push = m => { count(m); return push.call(p.g.sai, m); }; } t.play(8, () => { for (const p of t.players) p.key('FORWARD', p.g.n(GAME.speed) < 4); });
  assert.ok(claims > 0, 'nobody pushed it: the case proves nothing'); assert.ok(claims <= 16, `${claims} claims in 8 s`);
});
test('someone from the street who is knocked down near a friend is reported within half a second', async () => {
  const t = new Session(LINE), told = new Map(), delays = []; await t.open(2); const [a, b] = t.players, FALLEN = 4, WALKING = 0; a.g.vai(5, -12, 0); b.g.vai(12, -12, 0); a.join(); b.join(); b.onmessage = m => { for (const v of m.v ?? []) if (v[1] === 'p' && v[6] >= 3 && v[6] < 4 && !told.has(v[0])) told.set(v[0], [t.now, v[2], v[4]]); }; t.play(14);
  const mine = i => !a.A(i, PERSON.simulatedBy) && a.A(i, PERSON.friendNumber) === 0, at = i => [a.A(i, PERSON.x), a.A(i, PERSON.z)], fallen = () => new Map(a.people.filter(i => mine(i) && a.A(i, PERSON.activity) === FALLEN).map(i => [a.A(i, PERSON.id), at(i)]));
  for (let round = 0; round < 8 && delays.length < 3; round++) {
    const i = a.people.find(i => mine(i) && a.A(i, PERSON.activity) === WALKING); if (i === undefined) { t.play(2); continue; } const [x, z] = at(i); a.g.vai(x, z - 1, 0, 15); b.g.vai(x + 4, z, 0, 15); t.play(1); const had = fallen(), fresh = () => [...fallen()].find(([id]) => !had.has(id));
    for (let k = 0; k < 240 && !fresh(); k++) { const q = a.people.find(q => mine(q) && a.A(q, PERSON.activity) !== FALLEN && Math.hypot(at(q)[0] - a.at[0], at(q)[1] - a.at[1]) < 6); if (q !== undefined) { a.aim(...at(q).toSpliced(1, 0, a.A(q, PERSON.y) + 1.2)); a.key('FORWARD', 1); a.key('RUN', 1); a.key('FIRE', k % 24 < 6); } t.frame(); }
    a.release(); const down = fresh(); if (!down) continue; const began = t.now, heard = () => [...told.values()].find(([when, px, pz]) => when >= began && Math.hypot(px - down[1][0], pz - down[1][1]) < 4); for (let k = 0; k < 240 && !heard(); k++) t.frame(); delays.push((heard()?.[0] ?? Infinity) - began); t.play(1);
  }
  assert.ok(delays.length, 'nobody fell: the case proves nothing'); assert.ok(Math.max(...delays) < 500, `${delays.map(Math.round)} ms`);
});
