// The room's limits (docs/room-limits.md): what a modified client claims is refused, and what the game does on the worst network never is.
// VEZES=20 plays longer sessions. VER=1 prints how close they got to each limit.
import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, le, Sorte } from './base.mjs';

const START = 1.79e12, { min, max, hypot, log, floor, ceil, PI } = Math, TIMES = +process.env.VEZES || 1, SEED = +process.env.SEMENTE || 1;
const person = (x, z, { car = 0, seat = 0, hand = 0, pose = car ? 'sit' : 'walk' } = {}) => [x, 1, z, 0, pose, 0, 0, hand, car, seat];
const car = (id, x, z, drives = 0, takes = 0, v = 0) => [id, 'gol', 1, drives, takes, x, 1, z, 0, 0, 0, v, 0, 0, ...Array(7).fill(0)];
const state = (p, c = [], more) => ({ t: 'e', ms: 1, p, c, ...more }), hit = (a, d = 55) => ({ t: 'h', a, d, x: 3, z: 0 });
async function room(...names) {
  const clock = { t: START }, { sala, entra } = await abreSala(() => clock.t), J = names.map(n => entra(n));
  return { clock, sala, J, entra, clear: () => J.forEach(j => { j.msgs.length = 0; }), got: (j, t) => j.msgs.splice(0).filter(m => m.t === t), at: j => j.ws.deserializeAttachment().p.slice(0, 3).filter((_, k) => k !== 1) };
}
const FAR = 4000;

test('40 hits from 5.6 km in one message: none arrives', async () => {
  const { J: [cheat, victim], got } = await room('Cheat', 'Victim'); victim.diz(state(person(0, 0))); cheat.diz(state(person(-FAR, -FAR, { hand: 1 }))); victim.msgs.length = 0;
  cheat.diz(state(person(-FAR, -FAR, { hand: 1 }), [], { ev: Array(40).fill(hit(2, 60)) })); for (let k = 0; k < 300; k++) cheat.diz(hit(2, 60)); assert.deepEqual(got(victim, 'h'), []);
});
test('hits from nearby are held to two per message and to what a gun can fire', async () => {
  const { clock, J: [cheat, victim], got } = await room('Cheat', 'Victim'); victim.diz(state(person(0, 0))); const p = person(10, 0, { hand: 1 }); cheat.diz(state(p)); victim.msgs.length = 0;
  cheat.diz(state(p, [], { ev: Array(40).fill(hit(2, 60)) })); assert.equal(got(victim, 'h').length, 2);
  for (let k = 0; k < 300; k++) cheat.diz(hit(2, 60)); assert.ok(got(victim, 'h').length <= 6, 'more than one burst at the same instant');
  let n = 0; for (let k = 0; k < 600; k++) { clock.t += 50; cheat.diz(hit(2, 60)); n += got(victim, 'h').length; } assert.ok(n / 30 <= 5.01, `${n / 30} hits per second`);
});
test('a punch does not reach as far as a shot, and nobody hits before saying where they are', async () => {
  const { J: [cheat, victim], got } = await room('Cheat', 'Victim'); victim.diz(state(person(0, 0))); cheat.diz(hit(2)); assert.deepEqual(got(victim, 'h'), []);
  cheat.diz(state(person(100, 0))); victim.msgs.length = 0; cheat.diz(hit(2)); assert.deepEqual(got(victim, 'h'), []); cheat.diz(state(person(100, 0, { hand: 1 }), [], { ev: [hit(2)] })); assert.equal(got(victim, 'h').length, 1);
});
test('damage and pushes on a car from far away are refused, and from nearby they are held to what the game does', async () => {
  const { J: [cheat, victim], got } = await room('Cheat', 'Victim'); victim.diz(state(person(0, 0, { car: 'v-1' }), [car('v-1', 0, 0, 1, 1)])); cheat.diz(state(person(-FAR, 0))); victim.msgs.length = 0;
  const all = [{ t: 'd', id: 'v-1', d: .2 }, { t: 'bt', id: 'v-1', j: [9999, -9999, 0, 0, 60] }]; for (const m of all) cheat.diz(m); assert.deepEqual(victim.msgs, []);
  const near = (await room('Cheat', 'Victim')); near.J[1].diz(state(person(0, 0, { car: 'v-1' }), [car('v-1', 0, 0, 1, 1)])); near.J[0].diz(state(person(5, 0))); near.clear();
  near.J[0].diz(all[1]); assert.deepEqual(near.got(near.J[1], 'bt')[0].j, [130, -130, 0, 0, 60]); for (let k = 0; k < 300; k++) near.J[0].diz(all[0]); assert.ok(near.got(near.J[1], 'd').reduce((s, m) => s + m.d, 0) <= 2.001);
});
test('an 11 km teleport: the others keep seeing the last good place, and it ends when the player could have got there', async () => {
  const { clock, J: [cheat, other], got, at } = await room('Cheat', 'Other'); other.diz(state(person(FAR + 5, FAR))); cheat.diz(state(person(FAR, FAR))); other.msgs.length = 0;
  for (let k = 0; k < 40; k++) { clock.t += 250; cheat.diz(state(person(-FAR, -FAR))); } assert.deepEqual(got(other, 'e').map(m => [m.p[0], m.p[2]]), Array(40).fill([FAR, FAR])); assert.deepEqual(at(cheat), [FAR, FAR]);
  clock.t += 120e3; cheat.msgs.length = 0; cheat.diz(state(person(-FAR, -FAR))); assert.deepEqual(at(cheat), [-FAR, -FAR]); assert.equal(got(cheat, 'acordou').length, 1, 'the game was not asked to send again what the room ignored');
});
test('a car does not teleport either, and a refused place brings no cars with it', async () => {
  const { J: [cheat, other], sala, clear } = await room('Cheat', 'Other'); other.diz(state(person(5, 0))); cheat.diz(state(person(0, 0), [car('c-1', 1, 0, 0, 1)])); clear();
  cheat.diz(state(person(0, 0), [car('c-1', FAR, 0)])); assert.equal(sala.carros.get('c-1').c[5], 1); cheat.diz(state(person(FAR, 0), [car('c-2', FAR, 0, 0, 1)])); assert.equal(sala.carros.has('c-2'), false);
});
test('a jump the game declares is accepted, a few in a row, and no more', async () => {
  const { J: [a], at } = await room('A'); a.diz(state(person(0, 0))); let n = 0; for (let k = 1; k < 40; k++) { const x = k % 2 ? FAR : -FAR; a.diz(state(person(x, 0), [], { j: 1 })); if (at(a)[0] === x) n++; else break; } assert.equal(n, 6);
});
test('taking a parked car, or one from the street, from 5.6 km away: refused, and whoever asked learns where it is', async () => {
  const { J: [cheat, owner], sala, clear } = await room('Cheat', 'Owner'); owner.diz(state(person(5, 0), [car('o-1', 5, 0, 0, 1)], { v: [['s9-7', 'gol', 9, 1, 0, ...Array(13).fill(0), { c: 1, g: 1, d: 2 }]] })); cheat.diz(state(person(-FAR, -FAR))); clear();
  for (const id of ['o-1', 's9-7']) for (const [x, z] of [[-FAR, -FAR], [5, 0]]) for (const drives of [0, 1]) cheat.diz(state(person(-FAR, -FAR, { car: drives ? id : 0 }), [car(id, x, z, drives, 1)]));
  assert.equal(sala.carros.get('o-1').dono, owner.i); assert.equal(sala.vivos.get('s9-7').dono, owner.i); assert.equal(sala.carros.size, 1);
  const [no] = cheat.msgs.filter(m => m.t === 'n'); assert.deepEqual([no.c[5], no.c[21]], [5, owner.i]); assert.ok(cheat.msgs.some(m => m.t === 'vs' && m.vs[0][1][0] === 's9-7')); assert.ok(!owner.msgs.some(m => m.c?.length));
});
test('1000 messages per second: dropped, then disconnected; the others notice nothing', async () => {
  const { clock, J: [cheat, other], got } = await room('Cheat', 'Other'); cheat.diz(state(person(0, 0))); let code = 0; cheat.ws.close = c => { code = c; cheat.ws.readyState = 3; }; let n = 0; other.msgs.length = 0;
  for (; n < 5000 && !code; n++) { clock.t += 1; cheat.diz(state(person(0, 0))); } assert.equal(code, 4006); assert.ok(n < 700, `${n} messages`); assert.equal(got(other, 'tchau').length, 1);
  const { J: [, w] } = await room('A', 'B'); w.ws.serializeAttachment({ i: 0 }); let shut = 0; w.ws.close = () => { shut = 1; w.ws.readyState = 3; }; for (let k = 0; k < 700; k++) w.diz('{'); assert.ok(shut, 'whoever never joins can flood');
});

// One direction of a TCP connection: in order, and a lost message holds everything behind it until the resend gets through.
const line = (s, { ping, loss, jitter }) => { let last = 0; return t => { let sent = t, wait = ping + 200; while (s.sim(loss)) { sent += wait; wait *= 2; } return last = max(last, sent + ping / 2 - log(1 - s.u()) * jitter); }; };
const WORST = { ping: 300, loss: .05, jitter: 30 };
const lowest = (seen, sala, ws) => { const b = sala.budgets.get(ws); if (!b) return; for (const k of ['messages', 'travel', 'jump']) if (b[k]) seen[k] = min(seen[k] ?? Infinity, b[k].n); for (const [k, q] of b.hits) { const n = typeof k === 'number' ? 'hit' : 'carDamage'; seen[n] = min(seen[n] ?? Infinity, q.n); } };

// The driver crosses at the fastest speed and the gunner, on foot, fires at whoever shows within 140 m on their screen, which is where the room last had the car plus the prediction, as fast as the gun goes. Both send as often as the game can.
// A hit may only be refused when it would land on someone already dead: 100 of life, and 4.2 s on the ground, when the game ignores hits. For a car, once it is wrecked.
test('hours of the fastest car and a gun that never stops, on the worst network: nothing that counts is refused', async () => {
  const seen = {}, V = 62, GAP = 59, SPAN = 1200, HOURS = .25 * TIMES, s = new Sorte(SEED); let sent = 0, shots = 0, spare = 0, worst = 0, widest = 0, lost = 0;
  const place = t => { const k = (t / 1000 * V) % (4 * SPAN); return k < 2 * SPAN ? k - SPAN : 3 * SPAN - k; }, run = t => { const k = (t / 1000 * 7.5) % 80; return k < 40 ? k : 80 - k; };
  for (let hour = 0; hour < HOURS; hour += .25) {
    const { clock, J: [gun, driver], sala } = await room('Gun', 'Driver'), wires = [line(s, WORST), line(s, WORST)], q = [], cars = []; let next = 0, shown = 0, took = [], wear = [];
    const deliver = (t, j, m, at) => {
      clock.t = START + t; worst = max(worst, t - at); driver.msgs.length = gun.msgs.length = 0; j.diz(m); assert.equal(j.ws.deserializeAttachment().p[0], m.p[0], `refused a place ${(at / 1000).toFixed(0)} s into the session`); lowest(seen, sala, j.ws);
      assert.equal(gun.msgs.concat(driver.msgs).filter(m => m.t === 'n' || m.t === 'acordou').length, 0); if (!m.ev) return;
      const [h, d] = m.ev, there = driver.ws.deserializeAttachment().p; widest = max(widest, hypot(m.p[0] - there[0], m.p[2] - there[2])); took = took.filter(k => t - k[0] < 4200); wear = wear.filter(k => t - k[0] < 45e3);
      for (const [f, past, life] of [[h, took, 100], [d, wear, 1]]) if (driver.msgs.some(m => m.t === f.t)) past.push([t, f.d]); else { spare++; if (past.reduce((n, k) => n + k[1], 0) < life) { lost++; if (process.env.VER) console.log(`lost ${f.t} sent at ${(at / 1000).toFixed(1)} s, ${((t - at) / 1000).toFixed(1)} s late, ${hypot(m.p[0] - there[0], m.p[2] - there[2]).toFixed(0)} m away`); } }
    };
    for (let t = 0; t < 900e3; t += GAP) { const x = place(t); cars.push([wires[1](t), driver, state(person(x, 0, { car: 'd-1' }), [car('d-1', x, 0, 1, +!t, V)]), t]); }
    for (let t = 0; t < 900e3; t += GAP) {
      const g = run(t), ev = []; while (cars[shown + 1]?.[0] <= t - WORST.ping / 2) shown++; const from = cars[shown][3]; if (t >= next && hypot(place(from + min(700, t - from)) - g, 20) < 140) { next = t + 260; ev.push(hit(2, 30), { t: 'd', id: 'd-1', d: .09 }); shots++; }
      q.push([wires[0](t), gun, state(person(g, 20, { hand: 1 }), [], ev.length ? { ev } : {}), t]); sent += 2;
    }
    q.push(...cars); q.sort((m, n) => m[0] - n[0]); deliver(q[0][0], driver, state(person(-SPAN, 0)), q[0][0]); for (const m of q) deliver(...m);
  }
  if (process.env.VER) console.log(`replay ${HOURS} h: ${sent} messages, ${shots} shots, longest delay ${(worst / 1000).toFixed(1)} s, widest shot as the room sees it ${widest.toFixed(0)} m, refused on the dead ${spare - lost}, lost ${lost}, lowest budgets ${JSON.stringify(seen)}`);
  assert.ok(shots > 100 * HOURS, 'too few shots: the case proves nothing'); assert.equal(lost, 0);
});

// Only a hit on someone who left while it was on its way, by jumping across the map or by waking up elsewhere, may be refused.
// Two real engines in the real room, each message late on its own line. They run, drive, shoot, punch, take each other's cars, die and use the map's "Ir pra lá".
const KEY = { FORWARD: 0, BACK: 1, LEFT: 2, RIGHT: 3, RUN: 4, FIRE: 11, AIM: 12, FREE_HANDS: 19, GUN: 20 }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ROAD = JSON.parse(le('game/blood/mundo.json')).roads.find(r => r[5] === 'Estrada Geral Três Divisas')[6], POINTS = Array.from({ length: floor(ROAD.length / 2) }, (_, i) => ROAD.slice(2 * i, 2 * i + 2));
test('a scripted session of two real engines on the worst network: the room refuses nothing', async () => {
  const DT = 1 / 30, s = new Sorte(SEED), games = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }), { sala, entra } = await abreSala(games[0].agora), count = {}, seen = {}, extreme = {}; let now = 0;
  const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), A = (g, i, k) => g.e.jogo_alguem(g.j, i, k), key = (g, k, on) => g.e.jogo_tecla(g.j, KEY[k], +on), press = (g, k) => { key(g, k, 1); key(g, k, 0); }, add = (k, n = 1) => { count[k] = (count[k] || 0) + n; }, top = (k, v) => { extreme[k] = max(extreme[k] ?? 0, v); };
  const cars = g => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), mine = g => cars(g).find(i => V(g, i, VEHICLE.driver) === 1) ?? -1, friend = g => { for (let i = 0; i < g.n(GAME.personCount); i++) if (A(g, i, PERSON.friendNumber) > 0) return i; return -1; }, release = g => { for (const k in KEY) if (KEY[k] < 13) key(g, k, 0); };
  for (const [i, g] of games.entries()) {
    g.vai(...POINTS[3], 0); g.e.jogo_rua_vazia(g.j); g.up = line(s, WORST); g.down = line(s, WORST); g.out = []; g.in = []; g.sai.length = 0; g.e.jogo_sala(g.j, 1, i, 1000 + i); g.c = entra('J' + i, { a: i });
    for (const m of g.c.msgs.splice(0)) g.recado(JSON.stringify(m)); g.e.jogo_linha(g.j, WORST.ping);
  }
  const arrive = (g, raw, sent) => {
    const m = JSON.parse(raw), him = games[1 - games.indexOf(g)], p = him.c.ws.deserializeAttachment().p, me = g.c.ws.deserializeAttachment().p, shots = (m.ev || []).filter(f => f.t === 'h'), taken = (m.c || []).filter(c => c[4]), was = taken.map(c => sala.carros.get(c[0])?.c); add('messages');
    if (m.j) { add('declared jumps'); g.jumped = now; } if (me) top(m.j ? 'jump' : 'step without a jump', hypot(m.p[0] - me[0], m.p[2] - me[2])); taken.forEach((c, k) => { add('cars taken'); top('to the car taken', hypot(m.p[0] - c[5], m.p[2] - c[7])); if (was[k] && was[k][0]) top('to where the room had it', hypot(m.p[0] - was[k][5], m.p[2] - was[k][7])); });
    add('shots', (m.ev || []).filter(f => f.t === 's').length); top('hits in a message', shots.length); if (shots.length) top((me[7] | m.p[7]) & 1 ? 'shot range' : 'punch range', hypot(me[0] - p[0], me[2] - p[2]));
    const had = him.c.msgs.length, own = g.c.msgs.length; g.c.diz(raw); const landed = him.c.msgs.slice(had).filter(q => q.t === 'h').length; add('hits', shots.length); add('hits delivered', landed); if (landed < shots.length) { assert.ok(him.jumped >= sent, 'a hit was refused'); add('hits on someone who had left', shots.length - landed); } add('takes confirmed', g.c.msgs.slice(own).filter(q => q.t === 'teu').length); lowest(seen, sala, g.c.ws);
    assert.deepEqual(g.c.ws.deserializeAttachment().p.slice(0, 3), m.p.slice(0, 3), `the room refused a place, coming from ${me}`); assert.equal(g.c.msgs.slice(own).filter(q => q.t === 'acordou' || q.t === 'x').length, 0, 'the room refused something');
  };
  const frame = act => {
    now += DT * 1000; act?.(); for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(DT); for (const m of g.sai.splice(0)) g.out.push([g.up(now), m, now]); }
    for (const g of games) while (g.out.length && g.out[0][0] <= now) { const [, m, sent] = g.out.shift(); arrive(g, m, sent); }
    for (const g of games) { for (const m of g.c.msgs.splice(0)) g.in.push([g.down(now), JSON.stringify(m)]); while (g.in.length && g.in[0][0] <= now) g.recado(g.in.shift()[1]); }
  };
  const play = (seconds, act) => { for (let t = 0; t < seconds; t += DT) frame(() => act?.(t)); };
  const aim = (g, x, y, z) => { const d = g.relatos[0], v = [x - d[0], y - d[1], z - d[2]]; g.e.jogo_olha(g.j, -wrap(Math.atan2(v[0], v[2]) - Math.atan2(d[3], d[5])), -(Math.atan2(v[1], hypot(v[0], v[2])) - Math.asin(d[4]))); };
  const face = g => { const i = friend(g); if (i < 0) return; const c = cars(g).find(k => V(g, k, VEHICLE.driver) === 5); if (c !== undefined) g.e.jogo_mira(g.j, c, 0, -1, 0); else aim(g, A(g, i, PERSON.x), A(g, i, PERSON.y) + 1.1, A(g, i, PERSON.z)); };
  const wander = (g, t) => { if (floor(t / 2) !== floor((t - DT) / 2)) g.e.jogo_olha(g.j, s.entre(-2, 2), 0); key(g, 'FORWARD', t % 4 < 2.5); key(g, 'RUN', 1); };
  const drive = (g, st, speed) => { const i = mine(g); if (i < 0) return; const x = V(g, i, VEHICLE.x), z = V(g, i, VEHICLE.z), v = V(g, i, VEHICLE.speed); top('speed', v); for (let n = 0; n < 30 && hypot(POINTS[st.k][0] - x, POINTS[st.k][1] - z) < 8 + v * .6; n++) { if (st.k + st.d < 1 || st.k + st.d >= POINTS.length) st.d *= -1; st.k += st.d; } const e = wrap(Math.atan2(POINTS[st.k][0] - x, POINTS[st.k][1] - z) - V(g, i, VEHICLE.heading)), want = max(6, speed * (1 - min(.8, Math.abs(e) * 1.6))); key(g, 'FORWARD', v < want); key(g, 'BACK', v > want + 3); key(g, 'LEFT', e > .05); key(g, 'RIGHT', e < -.05); };
  const board = (g, i) => { release(g); const y = V(g, i, VEHICLE.heading); g.e.jogo_vai(g.j, V(g, i, VEHICLE.x) + 1.9 * Math.cos(y), V(g, i, VEHICLE.z) - 1.9 * Math.sin(y), y, 15); play(.5); g.e.jogo_carro(g.j); for (let k = 0; k < 400 && g.n(GAME.onFoot) !== 0; k++) frame(); return g.n(GAME.onFoot) === 0; };
  const travel = (g, x, z) => { release(g); g.e.jogo_destino(g.j, x, z, 1); g.e.jogo_ir(g.j); play(3); assert.ok(hypot(g.n(GAME.x) - x, g.n(GAME.z) - z) < 60, 'did not go: the case proves nothing'); };
  play(6); for (let round = 0; round < TIMES; round++) {
    const [a, b] = round % 2 ? [games[1], games[0]] : games, at = s.inteiro(6, POINTS.length - 8);
    travel(a, ...POINTS[at]); travel(b, POINTS[at][0] + 4, POINTS[at][1] + 4); play(3);
    press(a, 'GUN'); key(a, 'AIM', 1); const h = count.hits || 0; play(14, t => { wander(b, t); face(a); key(a, 'FIRE', t > 1 && t % .3 < .15); }); release(a); release(b); if (count.hits === h) add('rounds without a hit');
    press(a, 'FREE_HANDS'); play(6); travel(b, POINTS[at][0] + 2, POINTS[at][1] + 2); travel(a, POINTS[at][0], POINTS[at][1]); play(6, t => { const i = friend(a); if (i < 0) return; aim(a, A(a, i, PERSON.x), A(a, i, PERSON.y) + 1.2, A(a, i, PERSON.z)); key(a, 'FORWARD', hypot(A(a, i, PERSON.x) - a.n(GAME.x), A(a, i, PERSON.z) - a.n(GAME.z)) > 1.1); key(a, 'FIRE', t % .5 < .1); }); release(a);
    play(5); let n = 0; const had = new Set(cars(a).map(i => V(a, i, VEHICLE.id))); while (!a.e.jogo_surge(a.j, 37) && n++ < 300) frame(); const num = cars(a).map(i => V(a, i, VEHICLE.id)).find(q => !had.has(q)), i = cars(a).find(i => V(a, i, VEHICLE.id) === num);
    if (i !== undefined && board(a, i)) {
      const st = { k: at, d: 1 }; play(20, () => drive(a, st, 45)); release(a); key(a, 'BACK', 1); play(5); release(a); a.e.jogo_carro(a.j); play(5); const nid = V(a, cars(a).find(i => V(a, i, VEHICLE.id) === num) ?? 0, VEHICLE.roomId), twin = cars(b).find(k => nid && V(b, k, VEHICLE.roomId) === nid); if (twin !== undefined && board(b, twin)) { add('took the friend\'s car'); play(8, () => drive(b, st, 45)); release(b); key(b, 'BACK', 1); play(4); release(b); b.e.jogo_carro(b.j); play(3); }
    }
  }
  play(20); if (process.env.VER) console.log(`engines ${(now / 60000).toFixed(1)} min`, JSON.stringify(count), JSON.stringify(extreme), 'lowest budgets', JSON.stringify(seen));
  assert.ok(count['declared jumps'] > 2 && count['cars taken'] && count.hits, `the session proves nothing: ${JSON.stringify(count)}`); assert.ok(count['takes confirmed'] >= 1);
});
