import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala } from './base.mjs'; import { TO_PLAYERS, TO_SERVER, problem } from '../../pipeline/blood/protocol.mjs';
import { abre, DO_CENTRO } from './cidade.mjs';

const FUSCA = 2, FLEEING = 3, AMBULANCE = 1, PATROL = 2, TOW = 3, COMING = 0, AT_SCENE = 1, LEAVING = 2;
const all = (g, count) => Array.from({ length: g.n(count) }, (_, i) => i), cars = g => all(g, GAME.vehicleCount), people = g => all(g, GAME.personCount);
const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), A = (g, i, k) => g.e.jogo_alguem(g.j, i, k), find = (g, id) => cars(g).find(i => V(g, i, VEHICLE.id) === id) ?? -1;
const off = (g, i, [x, z]) => Math.hypot(V(g, i, VEHICLE.x) - x, V(g, i, VEHICLE.z) - z);

const AHEAD = 30, LANE = 1.7, ASKEW = .5, SIGNAL_CYCLE = 46, TOW_SENT_BY = 75, TOW_GIVES_UP = 120, NEXT_TOW = 45, LOADING = 30, CLEARED_BY = TOW_SENT_BY + TOW_GIVES_UP + NEXT_TOW + TOW_GIVES_UP + LOADING, DRAINS_IN = SIGNAL_CYCLE + 15, HORN_CHANCE = .25, BEHIND = 45, CAN_WATCH = [5, 26];
function lane([x, z]) {
  let best; for (const r of DO_CENTRO) for (let i = 0, from = 0; i + 3 < r.p.length; i += 2) {
    const [x0, z0, x1, z1] = r.p.slice(i, i + 4), long = Math.hypot(x1 - x0, z1 - z0), t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / (long * long || 1))), far = Math.hypot(x0 + (x1 - x0) * t - x, z0 + (z1 - z0) * t - z);
    if (!best || far < best.far) best = { far, r, d: from + long * t }; from += long;
  }
  let d = best.d + AHEAD; const p = best.r.p, whole = p.slice(2).reduce((sum, v, k) => k % 2 ? sum : sum + Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), 0); if (d > whole - 10) d = best.d - AHEAD; assert.ok(d > 10 && d < whole - 10, `no ${AHEAD} m of street at ${x}, ${z}: the case proves nothing`);
  for (let i = 0; i + 3 < p.length; i += 2) { const [x0, z0, x1, z1] = p.slice(i, i + 4), long = Math.hypot(x1 - x0, z1 - z0); if (d > long && i + 5 < p.length) { d -= long; continue; } const a = Math.atan2(x1 - x0, z1 - z0); return { x: x0 + (x1 - x0) * d / long - Math.cos(a) * LANE, z: z0 + (z1 - z0) * d / long + Math.sin(a) * LANE, a }; }
}
function wreck(g, place) {
  const { x, z, a } = lane(place), y = a + ASKEW - Math.PI / 2;
  g.e.jogo_vai(g.j, x - Math.sin(y) * 6, z - Math.cos(y) * 6, y, 15); for (let k = 0; !g.e.jogo_surge(g.j, FUSCA); k++) { assert.ok(k < 40, 'the model did not arrive'); g.passo(.05); }
  const id = V(g, g.n(GAME.vehicleCount) - 1, VEHICLE.id); g.e.jogo_vai(g.j, ...place, 0, 15); const w = find(g, id);
  for (let k = 0; k < 80 && V(g, w, VEHICLE.wear) < 1; k++) g.e.jogo_fura(g.j, w, V(g, w, VEHICLE.x), V(g, w, VEHICLE.y) + .6, V(g, w, VEHICLE.z), 1, 0, 0);
  assert.equal(V(g, w, VEHICLE.wear), 1, 'it is not wrecked: the case proves nothing'); return { id, at: [V(g, w, VEHICLE.x), V(g, w, VEHICLE.z)] };
}

const PLACES = [[[-5.7, -93], 1], [[-265.5, -570.5], 3]], watched = new Map();
function watch(place, day) {
  if (watched.has(place)) return watched.get(place);
  const g = abre({ data: 1.79e9 + day * 86413 }); g.vai(...place, 0, 15); for (let k = 0; k < 60; k++) g.passo(1 / 30);
  const { id, at } = wreck(g, place), seen = { waited: 0, horn: 0, knocked: 0, shoved: 0, cleared: 0, watching: 0, passersby: 0, queued: 0, held: [], stood: 0, arrived: {}, left: {}, sirens: 0 }, units = new Map(), stopped = new Map(), near = new Set(); let queue = new Map();
  const traffic = i => V(g, i, VEHICLE.driver) === 2 && !V(g, i, VEHICLE.duty) && V(g, i, VEHICLE.model) < 72;
  for (let s = 0; s < CLEARED_BY + DRAINS_IN && !(seen.cleared && s > seen.cleared + DRAINS_IN); s++) {
    for (let k = 0; k < 30; k++) {
      g.e.jogo_perdoa(g.j); g.passo(1 / 30); const w = find(g, id);
      if (w >= 0 && !V(g, w, VEHICLE.towedBy)) { const by = cars(g).some(i => V(g, i, VEHICLE.duty) && V(g, i, VEHICLE.speed) > .5 && off(g, i, [V(g, w, VEHICLE.x), V(g, w, VEHICLE.z)]) < 8) ? 'shoved' : 'knocked'; seen[by] = Math.max(seen[by], V(g, w, VEHICLE.speed)); }
      if (cars(g).some(i => V(g, i, VEHICLE.horn) > 0 && traffic(i) && off(g, i, at) < 50)) seen.horn++;
    }
    const w = find(g, id), waiting = new Map(cars(g).filter(i => traffic(i) && V(g, i, VEHICLE.speed) < .5 && off(g, i, at) < BEHIND).map(i => [V(g, i, VEHICLE.id), [V(g, i, VEHICLE.x), V(g, i, VEHICLE.z)]]));
    for (const n of stopped.keys()) if (!waiting.has(n)) stopped.delete(n); for (const n of waiting.keys()) stopped.set(n, (stopped.get(n) ?? 0) + 1);
    if (!seen.cleared) { seen.waited += [...stopped.values()].filter(t => t > 2).length; seen.watching = Math.max(seen.watching, people(g).filter(i => A(g, i, PERSON.watching)).length); for (const i of people(g)) { const far = Math.hypot(A(g, i, PERSON.x) - at[0], A(g, i, PERSON.z) - at[1]); if (!A(g, i, PERSON.activity) && far > CAN_WATCH[0] && far < CAN_WATCH[1]) near.add(A(g, i, PERSON.id)); } }
    if (!seen.cleared && (w < 0 || off(g, w, at) > 20)) { seen.cleared = s; queue = waiting; seen.queued = queue.size; }
    if (seen.cleared) { seen.stood = Math.max(seen.stood, ...stopped.values()); for (const [n, [x, z]] of queue) { const i = find(g, n); if (i < 0 || Math.hypot(V(g, i, VEHICLE.x) - x, V(g, i, VEHICLE.z) - z) > 15) queue.delete(n); } }
    for (const i of cars(g)) {
      const duty = V(g, i, VEHICLE.duty), now = V(g, i, VEHICLE.errand); if (!duty) continue;
      if (now === COMING && duty === AMBULANCE) seen.sirens += V(g, i, VEHICLE.siren); if (now === AT_SCENE && off(g, i, at) < 26 && V(g, i, VEHICLE.speed) < .3) { seen.arrived[duty] ??= s; units.set(V(g, i, VEHICLE.id), duty); } if (now === LEAVING && off(g, i, at) > 40 && units.has(V(g, i, VEHICLE.id))) seen.left[duty] ??= s;
    }
    for (const [n, duty] of units) if (find(g, n) < 0) seen.left[duty] ??= s;
  }
  seen.held = [...queue.keys()]; seen.passersby = near.size; watched.set(place, seen); return seen;
}

for (const [place, day] of PLACES) {
  test(`a wreck across a lane near ${place}: a tow truck clears the way, the second one at the latest, and whoever queued behind drives on within a signal cycle`, t => {
    const s = watch(place, day); t.diagnostic(JSON.stringify(s)); assert.ok(s.cleared > 30 && s.cleared <= CLEARED_BY, `cleared at ${s.cleared} s; a tow truck is sent by ${TOW_SENT_BY} s and gives up after ${TOW_GIVES_UP} s, the next comes ${NEXT_TOW} s later, and loading takes ${LOADING} s`);
    assert.deepEqual(s.held, [], `${s.held.length} of the ${s.queued} that queued had not moved 15 m on, ${DRAINS_IN} s after the way was clear`); assert.ok(s.stood <= DRAINS_IN, `after the way was clear a driver stood for ${s.stood} s`);
  });
  test(`no driver in traffic rams the wreck near ${place} at speed`, () => { const s = watch(place, day); assert.ok(s.knocked < 2, `it was knocked to ${s.knocked.toFixed(1)} m/s`); });
  test(`an ambulance with its siren on, a patrol car and a tow truck reach the wreck near ${place} and leave`, () => {
    const s = watch(place, day); assert.ok(s.sirens > 3, 'no siren on the way');
    for (const duty of [AMBULANCE, PATROL, TOW]) { assert.ok(s.arrived[duty] > 5, `duty ${duty} did not arrive`); assert.ok(s.left[duty] > s.arrived[duty] + 5, `duty ${duty} did not leave`); }
  });
}
test('drivers who wait behind the wreck sound the horn', t => {
  const seen = PLACES.map(p => watch(...p)), waited = seen.reduce((sum, s) => sum + s.waited, 0), horn = seen.reduce((sum, s) => sum + s.horn, 0), silent = Math.exp(-HORN_CHANCE * waited); t.diagnostic(`${waited} car-seconds of waiting, the horn in ${horn} steps`);
  if (silent < .001) assert.ok(horn > 0, `nobody sounded the horn in ${waited} car-seconds of waiting, which happens by chance once in ${(1 / silent).toFixed(0)}`);
});
test('people on the sidewalk stop to look at the wreck, only a few at a time', t => {
  const seen = PLACES.map(p => watch(...p)), most = seen.map(s => s.watching), near = seen.reduce((sum, s) => sum + s.passersby, 0), nobody = .3 ** near; t.diagnostic(`${near} people walked by, at most ${most} looked at once`);
  if (nobody < .001) assert.ok(Math.max(...most) >= 1, `none of the ${near} people who walked by looked`); assert.ok(Math.max(...most) <= 4, `${most} at once`);
});

test('people run away from a car that blows up, and away from it, not from the player', () => {
  const g = abre(); g.vai(51.8, -39.8, 0, 15); for (let k = 0; k < 90; k++) g.passo(1 / 30); while (!g.e.jogo_surge(g.j, FUSCA)) g.passo(.05);
  const i = g.n(GAME.vehicleCount) - 1, id = V(g, i, VEHICLE.id), h = V(g, i, VEHICLE.heading); g.vai(V(g, i, VEHICLE.x) + 1.9 * Math.cos(h), V(g, i, VEHICLE.z) - 1.9 * Math.sin(h), h); g.e.jogo_carro(g.j);
  for (let k = 0; k < 900 && V(g, find(g, id), VEHICLE.driver) !== 1; k++) g.passo(1 / 30); assert.equal(V(g, find(g, id), VEHICLE.driver), 1, 'not seated: the case proves nothing');
  g.e.jogo_estraga(g.j, 1); for (let k = 0; k < 300 && V(g, find(g, id), VEHICLE.fire) !== 2; k++) g.passo(1 / 30); const at = [V(g, find(g, id), VEHICLE.x), V(g, find(g, id), VEHICLE.z)];
  const from = p => Math.hypot(A(g, p, PERSON.x) - at[0], A(g, p, PERSON.z) - at[1]), flee = new Map(people(g).filter(p => A(g, p, PERSON.activity) === FLEEING && from(p) > 6).map(p => [A(g, p, PERSON.id), from(p)])); assert.ok(flee.size, 'nobody fled');
  for (let k = 0; k < 90; k++) g.passo(1 / 30); const now = people(g).filter(p => flee.has(A(g, p, PERSON.id))).map(p => from(p) - flee.get(A(g, p, PERSON.id))); assert.ok(now.filter(d => d > 3).length >= now.length * .6, `they moved ${now.map(d => d.toFixed(0))} m away`);
});

test('in a room both players see the same ambulance, simulated by one of them', async () => {
  const start = [[-5.7, -93], [2, -88]], games = start.map(([x, z]) => { const g = abreJogo({ data: 1.79e9 + 86413 }); g.e.jogo_estado(g.j, 1); g.vai(x, z, 0, 15); return g; }), room = await abreSala(games[0].agora);
  games.forEach((g, i) => { g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = room.entra('J' + i, { a: i + 6, h: 15 }); });
  const step = () => { for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(.05); for (const s of g.sai.splice(0)) { const m = JSON.parse(s); assert.equal(problem(m, TO_SERVER), null, s.slice(0, 200)); g.c.diz(m); } } for (const g of games) for (const m of g.c.msgs.splice(0)) { assert.equal(problem(m, TO_PLAYERS), null, JSON.stringify(m).slice(0, 200)); g.recado(JSON.stringify(m)); } };
  for (let k = 0; k < 160; k++) step(); const { at } = wreck(games[0], start[0]), worked = new Set(); let both = 0, worst = 0;
  const sees = g => new Map(cars(g).filter(i => V(g, i, VEHICLE.siren) && V(g, i, VEHICLE.model) === 22 && V(g, i, VEHICLE.roomId)).map(i => [V(g, i, VEHICLE.roomId), i]));
  for (let k = 0; k < 20 * 70; k++) {
    step(); const [mine, theirs] = games.map(sees); let shared = 0;
    for (const i of mine.values()) if (V(games[0], i, VEHICLE.duty) === AMBULANCE && V(games[0], i, VEHICLE.errand) === AT_SCENE && off(games[0], i, at) < 26) worked.add(V(games[0], i, VEHICLE.id));
    for (const [name, i] of mine) {
      const o = theirs.get(name); if (o === undefined) continue; shared++;
      assert.equal([V(games[0], i, VEHICLE.simulatedBy), V(games[1], o, VEHICLE.simulatedBy)].filter(n => n === 0).length, 1, 'both or neither simulate it'); worst = Math.max(worst, off(games[1], o, [V(games[0], i, VEHICLE.x), V(games[0], i, VEHICLE.z)]));
    }
    both += shared > 0;
  }
  assert.ok(both > 100, `both saw it for ${both} steps`); assert.equal(worked.size, 1, `${worked.size} ambulances worked at the wreck`); assert.ok(worst < 6, `${worst.toFixed(1)} m apart`);
});
