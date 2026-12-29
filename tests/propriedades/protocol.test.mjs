import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, importa } from './base.mjs';
import { ROWS, TO_PLAYERS, TO_SERVER, VALUES, problem } from '../../pipeline/blood/protocol.mjs';
const { FROTA } = await importa('game/js/frota/catalogo.js'), MODELS = Object.keys(FROTA), HANDBRAKE = 5, RIGHT = 3, FORWARD = 0;
const named = (row, name) => Object.fromEntries(ROWS[name].fields.slice(0, row.length).map(([f], i) => [f, row[i]])), near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} in the message and ${b} in the game`), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

// Two real engines in the real room. Every message is checked on the way, in both directions.
async function together() {
  const games = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }), room = await abreSala(games[0].agora), sent = [], heard = [];
  for (const [i, g] of games.entries()) { g.vai(30 + i * 3, 20); g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = room.entra('J' + i, { a: i + 6 }); }
  const run = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(dt); for (const s of g.sai.splice(0)) { const m = JSON.parse(s); assert.equal(problem(m, TO_SERVER), null, s.slice(0, 300)); sent.push({ g, m }); g.c.diz(m); } } for (const g of games) for (const m of g.c.msgs.splice(0)) { const s = JSON.stringify(m); assert.equal(problem(m, TO_PLAYERS), null, s.slice(0, 300)); heard.push({ g, m }); g.recado(s); } } };
  return { games, run, sent, heard, last: g => sent.findLast(x => x.g === g && x.m.t === 'e').m };
}
const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), A = (g, i, k) => g.e.jogo_alguem(g.j, i, k), key = (g, k, down) => g.e.jogo_tecla(g.j, k, down), vehicles = g => Array.from({ length: g.n(14) }, (_, i) => i), people = g => Array.from({ length: g.n(18) }, (_, i) => i);
const number = id => { const [, p, n] = /^(?:([fvpc])|s\d+)-(\d+)$/.exec(id), s = +/^s(\d+)/.exec(id)?.[1]; return Number((BigInt(p ? { f: 1, v: 2, p: 3, c: 4 }[p] : s) << 32n | BigInt(n)) & 0xFFFFFFFFFFFFn); };

test('the engine puts each field where the declaration says, and reads it from there', async () => {
  const { games: [a, b], run, sent, heard, last } = await together(), friend = () => people(b).find(i => A(b, i, 9) > 0);
  a.vai(40, 26, .7); key(a, FORWARD, 1); run(25); const walking = named(last(a).p, 'PLAYER'); near(walking.speed, a.n(5), .8, 'speed'); assert.ok(walking.speed > .8, `walked at ${walking.speed}: the case proves nothing`); assert.ok(['walk', 'run'].includes(walking.pose), walking.pose); run(20); key(a, FORWARD, 0); run(40);
  const p = named(last(a).p, 'PLAYER'), i = friend(); near(p.x, a.n(3), .3, 'x'); near(p.y, a.n(6), .3, 'y'); near(p.z, a.n(4), .3, 'z'); near(turn(p.yaw - a.n(32)), 0, .1, 'yaw'); assert.equal(p.vehicle, 0);
  assert.ok(Math.abs(p.x - p.z) > 3 && Math.abs(p.y - p.x) > 3, 'x, y and z are too close: the case proves nothing'); near(p.x, A(b, i, 0), .4, 'x of the friend'); near(p.y, A(b, i, 2), .4, 'y of the friend'); near(p.z, A(b, i, 1), .4, 'z of the friend'); near(turn(p.yaw - A(b, i, 3)), 0, .2, 'yaw of the friend');

  // in a car of their own, with every workshop part and some damage
  a.vai(41, -28); run(5); while (!a.e.jogo_surge(a.j, 256 + 1)) run(1); const car = a.n(14) - 1; a.e.jogo_vai(a.j, V(a, car, 0) + Math.cos(V(a, car, 2)) * 1.9, V(a, car, 1) - Math.sin(V(a, car, 2)) * 1.9, V(a, car, 2), 15); run(5); a.e.jogo_carro(a.j);
  const mine = () => vehicles(a).find(i => V(a, i, 4) === 1); for (let n = 0; n < 300 && mine() === undefined; n++) run(1); assert.ok(mine() !== undefined, 'did not get in: the case proves nothing');
  const ka = 0x4a2b1c65 >>> 0, kb = 0x2b7c5a3f, damage = (0o12345670 | 1 << 26) >>> 0; run(60); assert.ok(![0, 99].includes(a.e.jogo_oficina(a.j, 1)), 'the workshop did not open: the case proves nothing'); a.e.jogo_kit(a.j, ka, kb, 0x123456); a.e.jogo_oficina(a.j, 0); a.e.jogo_lata(a.j, mine(), damage); run(10); a.e.jogo_empurra(a.j, mine(), 9); key(a, FORWARD, 1); key(a, RIGHT, 1); run(9); // turning, so that no speed is zero
  const m = mine(), c = named(last(a).c.find(c => named(c, 'CAR').driving), 'CAR'), l = last(a).p; const seat = named(l, 'PLAYER'); assert.equal(seat.vehicle, c.id); assert.equal(seat.seat, 0); assert.equal(seat.pose, 'sit');
  const speed = V(a, m, 5), tol = .6 + speed * .12; assert.ok(speed > 3, `only ${speed} m/s: the case proves nothing`); near(c.x, V(a, m, 0), tol, 'car x'); near(c.y, V(a, m, 11), .5, 'car y'); near(c.z, V(a, m, 1), tol, 'car z'); near(turn(c.yaw - V(a, m, 2)), 0, .25, 'car yaw');
  assert.equal(c.model, MODELS[V(a, m, 3)]); assert.equal(Math.floor(c.modelAndWear), V(a, m, 3)); near(c.modelAndWear % 1, V(a, m, 34), .02, 'wear'); assert.equal(c.color, 0x123456); assert.deepEqual([c.partsA >>> 0, c.partsB >>> 0, c.damage >>> 0], [ka, kb, V(a, m, 23) >>> 0]);
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw); near(c.vx * s + c.vz * k, V(a, m, 29), 1.2, 'vx and vz, forward'); near(c.vx * k - c.vz * s, V(a, m, 30), 1.2, 'vx and vz, to the side'); near(c.vy, 0, 1.5, 'vy'); near(c.steering, V(a, m, 32), .15, 'steering'); near(c.turn, V(a, m, 31), .5, 'turn'); assert.ok(c.rpm > 0 && c.rpm < 1.5, `rpm ${c.rpm}`); assert.ok(Math.abs(c.pitch) < .4 && Math.abs(c.roll) < .4);
  key(a, FORWARD, 0); key(a, HANDBRAKE, 1); run(4); const [bit] = VALUES.sharedCar.handbrake; assert.equal(named(last(a).c[0], 'CAR').marks >> bit & 1, 1, 'handbrake'); run(120); key(a, RIGHT, 0); key(a, HANDBRAKE, 0); run(60);
  const theirs = vehicles(b).find(i => V(b, i, 18) === number(c.id)), now = mine(); assert.ok(theirs !== undefined, 'the friend does not have the car'); near(V(b, theirs, 0), V(a, now, 0), .4, 'x of the car on the other side'); near(V(b, theirs, 1), V(a, now, 1), .4, 'z of the car on the other side'); near(turn(V(b, theirs, 2) - V(a, now, 2)), 0, .2, 'yaw of the car on the other side');
  assert.deepEqual([3, 20, 21, 22, 23].map(k => V(b, theirs, k) >>> 0), [3, 20, 21, 22, 23].map(k => V(a, now, k) >>> 0), 'model, parts, color and damage on the other side'); assert.equal(V(b, theirs, 4), 5, 'a friend drives it');

  // the city: whoever simulates it says where each one is, and the other side puts it there
  const live = [...sent, ...heard].filter(x => x.m.t === 'e').flatMap(x => x.m.v ?? []), first = sent.flatMap(({ m }) => m.v ?? []); assert.ok(live.some(v => v[1] === 'p') && live.some(v => MODELS.includes(v[1])), 'nobody on the street: the case proves nothing');
  const cars = [...new Map(first.filter(v => MODELS.includes(v[1])).map(v => [v[0], named(v, 'LIVE_CAR')])).values()]; for (const q of cars) assert.equal(MODELS[Math.floor(q.modelAndWear)], q.model);
  let parked = 0; for (const q of cars.filter(q => q.id.startsWith('v-'))) for (const g of [a, b]) for (const i of vehicles(g)) if (V(g, i, 18) === number(q.id) && V(g, i, 5) < .05 && Math.hypot(q.vx, q.vz) < .05 && Math.hypot(V(g, i, 0) - q.x, V(g, i, 1) - q.z) < 30) { parked++; near(q.x, V(g, i, 0), .5, `${q.id} x`); near(q.z, V(g, i, 1), .5, `${q.id} z`); near(q.y, V(g, i, 11), .5, `${q.id} y`); near(turn(q.yaw - V(g, i, 2)), 0, .1, `${q.id} yaw`); }
  assert.ok(parked > 3, `only ${parked} parked cars were compared`);
  run(20); const still = new Map(sent.slice(-400).flatMap(({ m }) => m.v ?? []).filter(v => v[1] === 'p').map(v => [v[0], named(v, 'LIVE_PERSON')])), close = [...still.values()].filter(q => q.speed === 0 && q.mode <= 1); let found = 0;
  for (const q of close) for (const g of [a, b]) for (const i of people(g)) if (Math.hypot(A(g, i, 0) - q.x, A(g, i, 1) - q.z) < .3 && Math.abs(A(g, i, 2) - q.y) < .5 && Math.abs(turn(A(g, i, 3) - q.yaw)) < .4) { found++; break; } assert.ok(!close.length || found > 0, `none of the ${close.length} people standing still is where the message says`);
});
