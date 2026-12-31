import { test } from 'node:test'; import assert from 'node:assert/strict'; import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { A, anda, g, toca, V } from './cidade.mjs'; import { importa } from './base.mjs';
import { card, choose, day, FIRST, fresh, glide, money, notice, openMenu, places, QUIT, sit, still, target, TRADE, vehicle, working } from './shift.mjs';
const { FROTA } = await importa('game/js/frota/catalogo.js'), SIZE = Object.values(FROTA).map(f => f.ficha), STANDING = 3;
fresh(); const gates = places().filter(p => /^Expedição/.test(p.name)), stand = places().find(p => /táxi/.test(p.name)), yard = places().find(p => /Guincho/.test(p.name)), SHOP = /Supermercado|Sacolão/;
const clock = h => { day.hour = h; g.e.jogo_tempo(g.j, 0, h); }, start = place => { const h = day.hour; if (working()) choose(working() === TRADE.taxi ? stand : working() === TRADE.tow ? yard : gates[0], QUIT); choose(place, FIRST); clock(h); };
const shut = place => { g.vai(place.x, place.z, 0, day.hour); anda(60); return (g.textos[12] || '').split('\t')[3] || ''; };
const until = (what, seconds) => { for (let k = 0; k < seconds * 30 && !what() && working(); k++) anda(1); return what(); };
const calls = () => /^(Passageiro|Carro)/.test(card()[0]);
const people = () => Array.from({ length: g.n(GAME.personCount) }, (_, i) => i), cars = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i);
const overlap = (a, b) => { const y = V(a, VEHICLE.heading), dx = V(b, VEHICLE.x) - V(a, VEHICLE.x), dz = V(b, VEHICLE.z) - V(a, VEHICLE.z), s = Math.sin(y), c = Math.cos(y), p = SIZE[V(a, VEHICLE.model)], q = SIZE[V(b, VEHICLE.model)]; return p && q && Math.abs(dx * s + dz * c) < (p.L + q.L) / 2 - .9 && Math.abs(dx * c - dz * s) < p.w + q.w - .3; };

test('factory gates open for the shift, and a closed shop is never a destination', () => {
  for (const h of [6.2, 7.2, 12, 18.2]) { clock(h); for (const gate of gates) { const l = openMenu(gate); assert.ok(l.length >= 1 && l.length <= 3, `${gate.name} at ${h}: ${JSON.stringify(l)}`); if (h < 7) assert.ok(!l.some(o => SHOP.test(o.name)), `${h}: ${l.map(o => o.name)}`); if (h > 7 && h < 8) assert.ok(!l.some(o => /Supermercado/.test(o.name)), `${h}: ${l.map(o => o.name)}`); } }
  for (const h of [3, 20]) { clock(h); for (const gate of gates) assert.match(shut(gate), /Fechado. Abre às 6h/, `${gate.name} at ${h}`); }
});
test('at 3:00 there is a delivery and a taxi, and a tow shift only for whoever is already on one', () => {
  clock(3); assert.match(shut(yard), /Abre às 7h/); start(stand); assert.equal(working(), TRADE.taxi); sit(); assert.ok(until(calls, 90), `no fare at 3:00: ${card()}`); choose(stand, QUIT);
  const snack = g.textos[13].split('\n').map(l => l.split('\t')).find(l => l[3] === 'Lanchonete da SC-108'); g.vai(+snack[0], +snack[1], 0, 3); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 200); anda(4); assert.ok(g.n(GAME.deliveryActive), notice()); g.vai(+snack[0], +snack[1], 0, 3); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 201); anda(3);
  clock(21); start(yard); sit(); clock(3); assert.ok(until(calls, 90), `no call at 3:00: ${card()} ${notice()}`); assert.equal(working(), TRADE.tow); choose(yard, QUIT); assert.equal(working(), TRADE.none, 'could not end the shift at a closed workshop');
});
test('late fares come from the bars, and morning fares go to school and work', () => {
  const from = [], to = []; for (const [h, l] of [[23.2, from], [7.2, to]]) for (let k = 0; k < 14; k++) { clock(h); start(stand); sit(); clock(h); assert.ok(until(calls, 60), `no fare at ${h}`); if (h > 20) l.push(card()[1]); else { glide(...target(), 5.5); still(14); if (/^Corrida/.test(card()[0])) l.push(card()[0]); } }
  assert.ok(from.filter(s => !/^(Rua|Avenida|Praça|Rodovia)/.test(s)).length >= from.length / 2, from.join()); assert.ok(to.length >= 7, `${to.length} rides`); assert.ok(to.filter(s => /Colégio|Educa|CEI|APAE|EEB|Copobras|Recalplast/.test(s)).length >= to.length * .4, to.join());
});
test('a passenger never stands inside someone waiting at a door', () => {
  let waited = 0, doors = 0; for (let k = 0; k < 48 && (waited < 13 || !doors); k++) { const h = [21.5, 12.2, 23, 17.3][k % 4]; clock(h); start(stand); sit(); clock(h); if (!until(calls, 60)) continue; glide(...target(), 30); anda(/^(Rua|Avenida|Praça|Rodovia)/.test(card()[1]) ? 40 : 700); const who = people().find(i => A(i, PERSON.activity) === 8); if (who === undefined) continue; waited++; doors += people().some(i => A(i, PERSON.visit) === STANDING && Math.hypot(A(i, PERSON.x) - A(who, PERSON.x), A(i, PERSON.z) - A(who, PERSON.z)) < 15);
    for (const i of people()) if (i !== who) assert.ok(Math.hypot(A(i, PERSON.x) - A(who, PERSON.x), A(i, PERSON.z) - A(who, PERSON.z)) > .35, `${h}: two people in one spot at ${card()}`); }
  assert.ok(waited > 12, `only ${waited} passengers showed up`); assert.ok(doors > 0, 'no visitor was near a passenger: the case proves nothing');
});
test('at 18:00 the lent vehicle never appears inside another one', () => {
  for (const place of [...gates, stand, yard]) for (let k = 0; k < 2; k++) { clock(18); start(place); clock(18); const i = vehicle(); for (const q of cars()) if (q !== i) assert.ok(!overlap(i, q), `${place.name}: model ${V(i, VEHICLE.model)} inside model ${V(q, VEHICLE.model)}`); }
});
test('the flatbed loads and unloads in the traffic of 18:00, with cars stopped behind it', () => {
  clock(18); start(yard); sit(); clock(18); assert.ok(until(calls, 60)); glide(...target(), 16); anda(5); const [x, z] = target(), w = cars().filter(i => i !== vehicle()).sort((a, b) => Math.hypot(V(a, VEHICLE.x) - x, V(a, VEHICLE.z) - z) - Math.hypot(V(b, VEHICLE.x) - x, V(b, VEHICLE.z) - z))[0], n = V(w, VEHICLE.id), y = V(w, VEHICLE.heading);
  g.e.jogo_poe(g.j, V(w, VEHICLE.x) + Math.sin(y) * 8, V(w, VEHICLE.z) + Math.cos(y) * 8, y); g.e.jogo_empurra(g.j, vehicle(), 0); still(20); assert.match(card()[1], /Mecânica/, `not loaded: ${card()}`);
  const before = money(); glide(...target()); assert.equal(money(), before); const tail = () => { const c = vehicle(), h = V(c, VEHICLE.heading); return cars().filter(q => { const dx = V(q, VEHICLE.x) - V(c, VEHICLE.x), dz = V(q, VEHICLE.z) - V(c, VEHICLE.z), back = -(dx * Math.sin(h) + dz * Math.cos(h)); return q !== c && V(q, VEHICLE.id) !== n && back > 4 && back < 9 && Math.abs(dx * Math.cos(h) - dz * Math.sin(h)) < 1.5; }).length; };
  for (let turn = 0; turn < 16 && !tail(); turn++) { g.e.jogo_olha(g.j, Math.PI / 8, 0); if (turn >= 0) { const count = g.n(GAME.vehicleCount); g.e.jogo_surge(g.j, 2); if (tail()) break; const q = cars().at(-1); if (g.n(GAME.vehicleCount) > count) g.e.jogo_encosta(g.j, vehicle(), q, 12); } } assert.ok(tail(), 'no car behind the truck: the case proves nothing'); const h = V(vehicle(), VEHICLE.heading); still(1.5); assert.match(card()[1], /Espera liberar|Descendo/); still(20); assert.ok(money() > before, `never unloaded: ${card()} ${notice()}`); const down = cars().find(i => V(i, VEHICLE.id) === n); if (down !== undefined) for (const q of cars()) if (q !== down) assert.ok(!overlap(down, q), `put down on model ${V(q, VEHICLE.model)}, heading ${h}`);
});
test('one press at the stand or the workshop only opens the menu, and saying no starts nothing', () => {
  clock(15); for (const place of [stand, yard]) { if (working()) choose(place, QUIT); g.e.jogo_perdoa(g.j); assert.deepEqual(openMenu(place).map(o => o.code), [FIRST, 498], place.name); assert.equal(working(), TRADE.none); g.e.jogo_escolhe(g.j, 498); anda(5); assert.equal(working(), TRADE.none); assert.equal(g.n(GAME.shopOpen), 0); }
});
