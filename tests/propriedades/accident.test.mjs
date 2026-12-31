import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala } from './base.mjs'; import { TO_PLAYERS, TO_SERVER, problem } from '../../pipeline/blood/protocol.mjs';
import { abre } from './cidade.mjs';

const FUSCA = 2, FLEEING = 3, AMBULANCE = 1, PATROL = 2, TOW = 3, COMING = 0, AT_SCENE = 1, LEAVING = 2;
const all = (g, count) => Array.from({ length: g.n(count) }, (_, i) => i), cars = g => all(g, GAME.vehicleCount), people = g => all(g, GAME.personCount);
const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), A = (g, i, k) => g.e.jogo_alguem(g.j, i, k), find = (g, id) => cars(g).find(i => V(g, i, VEHICLE.id) === id) ?? -1;
const off = (g, i, [x, z]) => Math.hypot(V(g, i, VEHICLE.x) - x, V(g, i, VEHICLE.z) - z);

function wreck(g, [x, z]) {
  let i; for (let k = 0; i === undefined; k++) { assert.ok(k < 900, 'no car came by: the case proves nothing'); g.passo(1 / 10); i = cars(g).find(i => V(g, i, VEHICLE.driver) === 2 && V(g, i, VEHICLE.model) < 72 && V(g, i, VEHICLE.speed) > 6 && off(g, i, [x, z]) < 60); }
  const a = V(g, i, VEHICLE.heading), px = V(g, i, VEHICLE.x) + Math.sin(a) * 30, pz = V(g, i, VEHICLE.z) + Math.cos(a) * 30, y = a + .5 - Math.PI / 2;
  g.e.jogo_vai(g.j, px - Math.sin(y) * 6, pz - Math.cos(y) * 6, y, 15); for (let k = 0; !g.e.jogo_surge(g.j, FUSCA); k++) { assert.ok(k < 40, 'the model did not arrive'); g.passo(.05); }
  const id = V(g, g.n(GAME.vehicleCount) - 1, VEHICLE.id); g.e.jogo_vai(g.j, x, z, 0, 15); const w = find(g, id);
  for (let k = 0; k < 80 && V(g, w, VEHICLE.wear) < 1; k++) g.e.jogo_fura(g.j, w, V(g, w, VEHICLE.x), V(g, w, VEHICLE.y) + .6, V(g, w, VEHICLE.z), 1, 0, 0);
  assert.equal(V(g, w, VEHICLE.wear), 1, 'it is not wrecked: the case proves nothing'); return { id, at: [V(g, w, VEHICLE.x), V(g, w, VEHICLE.z)] };
}

const PLACES = [[[-5.7, -93], 2], [[-265.5, -570.5], 3]], watched = new Map();
function watch(place, day) {
  if (watched.has(place)) return watched.get(place);
  const g = abre({ data: 1.79e9 + day * 86413 }); g.vai(...place, 0, 15); for (let k = 0; k < 60; k++) g.passo(1 / 30);
  const { id, at } = wreck(g, place), seen = { queue: 0, horn: 0, knocked: 0, cleared: 0, watching: 0, after: [], arrived: {}, left: {}, sirens: 0 }, units = new Map();
  for (let s = 0; s < 200; s++) {
    for (let k = 0; k < 30; k++) {
      g.e.jogo_perdoa(g.j); g.passo(1 / 30); const w = find(g, id);
      if (w >= 0 && !V(g, w, VEHICLE.towedBy)) seen.knocked = Math.max(seen.knocked, V(g, w, VEHICLE.speed));
      if (cars(g).some(i => V(g, i, VEHICLE.horn) > 0 && V(g, i, VEHICLE.driver) === 2 && !V(g, i, VEHICLE.duty) && off(g, i, at) < 50)) seen.horn++;
    }
    const w = find(g, id), waiting = cars(g).filter(i => V(g, i, VEHICLE.driver) === 2 && !V(g, i, VEHICLE.duty) && V(g, i, VEHICLE.speed) < .5 && off(g, i, at) < 45).length;
    seen.queue = Math.max(seen.queue, waiting); seen.watching = Math.max(seen.watching, people(g).filter(i => A(g, i, PERSON.watching)).length);
    if (!seen.cleared && (w < 0 || off(g, w, at) > 20)) seen.cleared = s; if (seen.cleared && s > seen.cleared + 15) seen.after.push(waiting);
    for (const i of cars(g)) {
      const duty = V(g, i, VEHICLE.duty), now = V(g, i, VEHICLE.errand); if (!duty) continue;
      if (now === COMING && duty === AMBULANCE) seen.sirens += V(g, i, VEHICLE.siren); if (now === AT_SCENE && off(g, i, at) < 26 && V(g, i, VEHICLE.speed) < .3) seen.arrived[duty] ??= s; if (now === LEAVING && off(g, i, at) > 40) seen.left[duty] ??= s; if (seen.arrived[duty]) units.set(V(g, i, VEHICLE.id), duty);
    }
    for (const [n, duty] of units) if (find(g, n) < 0) seen.left[duty] ??= s;
  }
  watched.set(place, seen); return seen;
}

for (const [place, day] of PLACES) {
  test(`a wreck across a lane at ${place}: the tow truck clears the way, and nobody is left waiting`, t => {
    const s = watch(place, day); t.diagnostic(JSON.stringify(s)); assert.ok(s.cleared > 30 && s.cleared < 185, `cleared at ${s.cleared} s`); assert.ok(s.after.length && s.after.filter(n => n > 1).length <= s.after.length / 4, `still waiting afterwards: ${s.after}`);
  });
  test(`nobody rams the wreck at ${place} at speed`, () => { const s = watch(place, day); assert.ok(s.knocked < 2, `it was knocked to ${s.knocked.toFixed(1)} m/s`); });
  test(`an ambulance with its siren on, a patrol car and a tow truck reach the wreck at ${place} and leave`, () => {
    const s = watch(place, day); assert.ok(s.sirens > 3, 'no siren on the way');
    for (const duty of [AMBULANCE, PATROL, TOW]) { assert.ok(s.arrived[duty] > 5, `duty ${duty} did not arrive`); assert.ok(s.left[duty] > s.arrived[duty] + 5, `duty ${duty} did not leave`); }
  });
}
test('drivers behind the wreck queue up, and someone sounds the horn', () => { const seen = PLACES.map(p => watch(...p)); assert.ok(seen.some(s => s.queue >= 2), `at most ${seen.map(s => s.queue)} waited`); assert.ok(seen.some(s => s.horn > 0), 'nobody sounded the horn'); });
test('people on the sidewalk stop to look at the wreck, only a few at a time', () => { const most = PLACES.map(p => watch(...p).watching); assert.ok(Math.max(...most) >= 1, 'nobody looked'); assert.ok(Math.max(...most) <= 4, `${most} at once`); });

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
  for (let k = 0; k < 160; k++) step(); wreck(games[0], start[0]); const sees = g => cars(g).filter(i => V(g, i, VEHICLE.siren) && V(g, i, VEHICLE.model) === 22); let both = 0, twice = 0, worst = 0;
  for (let k = 0; k < 20 * 70; k++) {
    step(); const [mine, theirs] = games.map(sees); if (mine.length > 1 || theirs.length > 1) twice++; if (!mine.length || !theirs.length) continue;
    both++; assert.equal([V(games[0], mine[0], VEHICLE.simulatedBy), V(games[1], theirs[0], VEHICLE.simulatedBy)].filter(n => n === 0).length, 1, 'both or neither simulate it'); worst = Math.max(worst, off(games[1], theirs[0], [V(games[0], mine[0], VEHICLE.x), V(games[0], mine[0], VEHICLE.z)]));
  }
  assert.ok(both > 100, `both saw it for ${both} steps`); assert.equal(twice, 0, 'two ambulances came'); assert.ok(worst < 6, `${worst.toFixed(1)} m apart`);
});
