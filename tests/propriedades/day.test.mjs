import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, le } from './base.mjs';

const AWAY = [700, -600], USE = 17, FIRE = 11, PISTOL = 20, FLEEING = 3, TAKE = 200, COMING = 1, STANDING = 3, SHOP = { dalu: [41.6, -195.8], late: [-315.2, 116.2], kiosk: [-6.4, -77.7], corner: [-171.8, -74.9], becker: [-322, 160.2] };
const source = le('blood/jogo/doorsteps.blood').toString(), DOORS = [...source.matchAll(/kind: \.(\w+), name: "([^"]+)", hours: (\S+), steps: (\d+), long: (\d+), spots: (\d+), room: (\d+)/g)].map(m => ({ kind: m[1], name: m[2], steps: +m[4], long: +m[5], spots: +m[6], room: +m[7] })), STEPS = [...source.slice(source.indexOf('STEPS'), source.indexOf('WORKS')).matchAll(/\((-?[\d.]+), (-?[\d.]+), (-?[\d.]+)\)/g)].map(m => m.slice(1).map(Number));
const doorOf = d => STEPS[d.steps + d.long - 1];
function open(place, hour, { quality = 1, rain = 0 } = {}) {
  const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); g.vai(...AWAY, 0, hour); if (rain) { g.e.jogo_tempo(g.j, 1, -1); for (let i = 0; i < 400; i++) g.passo(.05); } g.e.jogo_qualidade(g.j, quality); g.vai(...place, 0, hour); return g;
}
const people = g => Array.from({ length: g.n(GAME.personCount) }, (_, i) => { const A = k => g.e.jogo_alguem(g.j, i, k); return { id: A(PERSON.id), x: A(PERSON.x), z: A(PERSON.z), speed: A(PERSON.speed), does: A(PERSON.activity), visit: A(PERSON.visit), door: DOORS[A(PERSON.visitDoor)] }; });
function run(g, seconds, look = () => { }) { for (let t = 0; t < seconds * 20; t++) { g.e.jogo_perdoa(g.j); g.passo(.05); if (t % 10 === 0) look(people(g), t / 20); } }
const beside = ([x, z]) => [x + 7, z - 7], near = ([x, z], [dx, dz], r) => Math.hypot(x - dx, z - dz) < r;
function crowd(place, hour, kind, options) { const g = open(beside(place), hour, options); let sum = 0, n = 0; run(g, 60, l => { n++; sum += l.filter(p => p.visit && p.door.kind === kind).length; }); return sum / n; }
const counter = g => (g.textos[12] || '').split('\n')[0].split('\t'), use = g => { g.e.jogo_tecla(g.j, USE, 1); g.e.jogo_tecla(g.j, USE, 0); run(g, .2); };

test('at 3 in the morning a closed restaurant says when it opens, serves nothing and names one that delivers', () => {
  const g = open(SHOP.dalu, 3); run(g, 1); assert.deepEqual([counter(g)[1], counter(g)[3]], ['Pizzaria Dalu', 'Fechado. Abre às 11h.']);
  use(g); assert.match(g.textos[10], /Fechado\. Abre às 11h\. Aberto agora: Lanchonete da SC-108/); const money = g.n(GAME.money);
  for (const code of [TAKE, 100, 101]) g.e.jogo_escolhe(g.j, code); run(g, .3); assert.equal(g.n(GAME.deliveryActive), 0); assert.equal(g.n(GAME.shopOpen), 0); assert.equal(g.n(GAME.money), money);
  g.vai(...SHOP.late, 0, 3); run(g, 1); use(g); g.e.jogo_escolhe(g.j, TAKE); run(g, .3); assert.equal(g.n(GAME.deliveryActive), 1, 'no way to earn at night');
});

test('a counter that is open shuts on time in front of the player, and opens again', () => {
  const g = open(SHOP.dalu, 23.49); run(g, .5); assert.equal(counter(g)[3], undefined); use(g); g.e.jogo_escolhe(g.j, TAKE); run(g, .3); assert.equal(g.n(GAME.deliveryActive), 1); use(g); assert.equal(g.n(GAME.shopOpen), 1);
  g.e.jogo_tempo(g.j, 0, 23.55); run(g, .5); assert.equal(counter(g)[3], 'Fechado. Abre às 11h.'); assert.equal(g.n(GAME.shopOpen), 0); g.e.jogo_tempo(g.j, 0, 11.01); run(g, .5); assert.equal(counter(g)[3], undefined);
});

test('the map marks deliveries only at restaurants that are open, and there is always one', () => {
  const g = open(SHOP.kiosk, 15), marked = hour => { g.e.jogo_tempo(g.j, 0, hour); run(g, .3); const l = g.relatos[5].slice(4), out = []; for (let i = 0; i < l.length; i += 3) if (l[i + 2] === 90) out.push([l[i], l[i + 1]]); return out; };
  for (let hour = .25; hour < 24; hour += .5) assert.ok(marked(hour).length >= 1, `nothing delivers at ${hour}`);
  assert.equal(marked(3).length, 1); assert.ok(near(marked(3)[0], SHOP.late, 1)); assert.ok(marked(12).length >= 10 && marked(16.5).length < 5);
});

test('every door can be walked to from the sidewalk and back, and people stand clear of walls and of each other', () => {
  const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.e.jogo_rua_vazia(g.j); const bad = [], walk = (a, b) => g.e.jogo_walk(g.j, a[0], a[2], a[1], b[0], b[1]) > -9000;
  for (const d of DOORS) {
    const [x, z] = doorOf(d); g.vai(x, z, 0, 15); for (let k = 1; k < d.long; k++) { const a = STEPS[d.steps + k - 1], b = STEPS[d.steps + k]; if (!walk(a, b) || !walk(b, a)) bad.push(`${d.name}: step ${k}`); }
    const spots = STEPS.slice(d.spots, d.spots + d.room); for (const [k, s] of spots.entries()) { if (!walk(doorOf(d), s) || !walk(s, doorOf(d))) bad.push(`${d.name}: spot ${k}`); for (const o of spots.slice(0, k)) if (Math.hypot(o[0] - s[0], o[1] - s[1]) < .9) bad.push(`${d.name}: two spots together`); }
  }
  assert.ok(DOORS.length > 30, 'the table was not read'); assert.deepEqual(bad, []);
});

test('lunch fills the restaurants, the evening fills the bars, and rain keeps people away', () => {
  const lunch = crowd(SHOP.dalu, 12, 'Restaurant'), afternoon = crowd(SHOP.dalu, 16.2, 'Restaurant'), night = crowd(SHOP.corner, 21, 'Bar'), morning = crowd(SHOP.corner, 10.5, 'Bar'), rain = crowd(SHOP.dalu, 12, 'Restaurant', { rain: 1 });
  assert.ok(lunch > 3 && lunch > afternoon * 2, `${lunch.toFixed(1)} at lunch, ${afternoon.toFixed(1)} in the afternoon`); assert.ok(night > 4 && night > morning * 2, `${night.toFixed(1)} at night, ${morning.toFixed(1)} in the morning`); assert.ok(rain < lunch * .7, `${rain.toFixed(1)} in the rain, ${lunch.toFixed(1)} dry`);
});

test('people on their way to a door get there', () => {
  const g = open(SHOP.dalu, 12), started = new Map(), arrived = new Set(); run(g, 150, (l, t) => { for (const p of l) { if (p.visit === COMING && !started.has(p.id) && t < 60) started.set(p.id, p.door); if (p.visit > COMING && started.has(p.id)) arrived.add(p.id); } });
  assert.ok(started.size >= 6, `only ${started.size} set out: the case proves nothing`); assert.ok(arrived.size >= started.size * .6, `${arrived.size} of ${started.size} arrived`);
});

test('the school gate is busy when classes start and end, and quiet in between', () => {
  const gate = doorOf(DOORS.find(d => d.name === 'CEI Menino Deus')), at = h => crowd(gate, h, 'School'); const [arrival, middle, end] = [at(7), at(9), at(17.2)];
  assert.ok(arrival > 2.5 && end > 2.5, `${arrival.toFixed(1)} at arrival, ${end.toFixed(1)} at the end`); assert.equal(middle, 0);
});

test('after midnight the square is nearly empty of people and cars', () => {
  const count = hour => { const g = open([40, -30], hour); run(g, 20); return [g.n(GAME.personCount), g.n(GAME.trafficCount)]; }, [late, day] = [count(3), count(12)];
  assert.ok(late[0] <= 4 && late[1] <= 4, `${late}`); assert.ok(day[0] > late[0] * 3 && day[1] > late[1] * 2, `${day} at noon, ${late} at 3`);
});

test('someone who stays at the corner sees the crowd go home when the night comes', () => {
  const g = open(beside(SHOP.corner), 21); run(g, 10); const evening = [g.n(GAME.personCount), g.n(GAME.trafficCount)]; g.e.jogo_tempo(g.j, 0, 3); run(g, 150); const night = [g.n(GAME.personCount), g.n(GAME.trafficCount)];
  assert.ok(night[0] <= evening[0] / 2 && night[1] <= evening[1], `${evening} at 21:00, ${night} at 3:00`); assert.equal(people(g).filter(p => p.visit).length, 0, 'someone is still at a closed bar');
});

function frozen(g, seconds) {
  const from = new Map(), stuck = new Set(); run(g, seconds, (l, t) => { for (const p of l) { const f = from.get(p.id), moves = p.visit && p.visit !== STANDING; if (!f || !moves || Math.hypot(p.x - f.x, p.z - f.z) > .5) from.set(p.id, { x: p.x, z: p.z, t }); else if (t - f.t > 25) stuck.add(p.id); } }); return [...stuck];
}
test('a fleeing crowd leaves the bar and nobody stays frozen, and later the bar has people again', () => {
  const g = open(beside(SHOP.corner), 21); run(g, 20); const before = people(g).filter(p => p.visit === STANDING && p.door.name === 'Bar da esquina'); assert.ok(before.length >= 3, `only ${before.length} at the bar: the case proves nothing`);
  let fled = 0; const press = k => { g.e.jogo_tecla(g.j, k, 1); g.passo(.05); g.passo(.05); g.e.jogo_tecla(g.j, k, 0); g.passo(.05); }; press(PISTOL); run(g, 1); for (let k = 0; k < 4; k++) { press(FIRE); run(g, .5, l => { fled = Math.max(fled, l.filter(p => p.does === FLEEING).length); }); } assert.ok(fled >= 2, `${fled} fled: the case proves nothing`);
  assert.deepEqual(frozen(g, 120), []); assert.ok(people(g).filter(p => p.visit === STANDING).length >= 2, 'the bar stayed empty');
});
test('closing time sends everyone home without leaving anyone frozen', () => {
  const g = open(beside(SHOP.corner), 23.5); run(g, 20); assert.ok(people(g).some(p => p.visit === STANDING), 'nobody at the bar: the case proves nothing'); g.e.jogo_tempo(g.j, 0, 2.05); assert.deepEqual(frozen(g, 60), []); assert.deepEqual(people(g).filter(p => p.visit), []);
});

test('the people at the kiosk tables go home at night instead of walking against the rail', () => {
  const DECK = [-4, -77], there = g => people(g).filter(p => near([p.x, p.z], DECK, 6)).map(p => [p.id, p.does, p.visit]); let seated = 0; const left = [];
  for (let night = 0; night < 6; night++) {
    const g = abreJogo({ data: 1.79e9 + night * 86413 }); g.e.jogo_estado(g.j, 1); g.vai(1.5, -84, -.87, 22.1); for (const hour of [22.1, 23.1, .1]) { g.e.jogo_tempo(g.j, 0, hour); run(g, 20); } seated += there(g).length;
    g.e.jogo_tempo(g.j, 0, 1); run(g, 60); const early = new Set(there(g).map(p => p[0])); run(g, 30); left.push(...there(g).filter(p => early.has(p[0])).map(p => [night, ...p]));
  }
  assert.ok(seated >= 12, `only ${seated} at the tables: the case proves nothing`); assert.deepEqual(left, []);
});

const crowdAt = (g, name) => people(g).filter(p => p.visit === STANDING && p.door.name === name && near([p.x, p.z], doorOf(p.door), 8));
test('the line at a counter moves: whoever is in front changes, and nobody waits there for long', () => {
  const g = open(beside(SHOP.dalu), 12), front = new Set(), arrived = new Map(), waited = []; run(g, 150, (l, t) => {
    const line = crowdAt(g, 'Pizzaria Dalu'), first = line.sort((a, b) => Math.hypot(a.x - SHOP.dalu[0], a.z - SHOP.dalu[1]) - Math.hypot(b.x - SHOP.dalu[0], b.z - SHOP.dalu[1]))[0]; if (first) front.add(first.id);
    for (const p of line) if (!arrived.has(p.id)) arrived.set(p.id, t); for (const [id, from] of arrived) if (!line.some(p => p.id === id)) { waited.push(t - from); arrived.delete(id); }
  });
  assert.ok(front.size >= 6, `only ${front.size} people were served in two and a half minutes`); assert.ok(Math.max(...waited) < 75, `someone waited ${Math.max(...waited)} s`);
});
test('the people on the benches and tables of the square change while the player watches', () => {
  const g = open([20, -45], 13), seats = new Map(); let was = new Map(); run(g, 420, l => { const settled = l.filter(p => p.does === 1 && was.get(p.id) === `${p.x},${p.z}`); was = new Map(l.map(p => [p.id, `${p.x},${p.z}`])); for (const p of settled) { const k = `${p.x.toFixed(1)},${p.z.toFixed(1)}`; if (!seats.has(k)) seats.set(k, new Set()); seats.get(k).add(p.id); } });
  const changed = [...seats.values()].filter(s => s.size > 1).length; assert.ok(seats.size >= 12, `only ${seats.size} posts`); assert.ok(changed >= seats.size / 2, `${changed} of ${seats.size} posts changed hands`);
});

test('the same start gives the same town', () => { const once = () => { const g = open(SHOP.dalu, 12); run(g, 30); return people(g); }, first = once(); assert.ok(first.filter(p => p.visit).length > 2); assert.deepEqual(once(), first); });
