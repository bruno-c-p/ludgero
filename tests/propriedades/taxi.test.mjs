import { test } from 'node:test'; import assert from 'node:assert/strict'; import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { A, anda, g, V } from './cidade.mjs';
import { card, choose, FIRST, fresh, glide, joinRoom, leaveRoom, money, notice, places, QUIT, shake, sit, still, target, TRADE, vehicle, working } from './shift.mjs';
fresh(); const stand = places().find(p => /táxi/.test(p.name)), WAITING = 8, FALLEN = 4;
const start = () => { if (working()) choose(stand, QUIT); choose(stand, FIRST); assert.equal(working(), TRADE.taxi); sit(); };
const people = () => Array.from({ length: g.n(GAME.personCount) }, (_, i) => i), riding = () => /^Corrida p/.test(card()[0]), hailing = () => /^Passageiro/.test(card()[0]);
const call = () => { for (let k = 0; k < 2400 && !hailing() && working(); k++) anda(1); assert.ok(hailing(), `nobody called: ${card()} ${notice()}`); };
const load = () => { call(); for (let k = 0; k < 6 && !riding() && working(); k++) { if (!hailing()) call(); glide(...target(), 5.5); still(14); } assert.ok(riding(), `nobody got in: ${card()} ${notice()}`); };
const near = () => people().filter(i => Math.hypot(A(i, PERSON.x) - V(vehicle(), VEHICLE.x), A(i, PERSON.z) - V(vehicle(), VEHICLE.z)) < 1.6);

test('a fare is paid once, at the end, and the passenger gets out on foot', () => {
  start(); load(); const before = money(), fare = g.n(GAME.workPay), who = near(); assert.equal(who.length, 1, 'nobody sits in the taxi'); const id = A(who[0], PERSON.id); still(3); assert.equal(money(), before, 'paid before arriving');
  glide(...target()); still(3); const paid = money() - before; assert.ok(paid >= fare * .6 && paid <= fare + 22, `R$ ${paid} for a fare of R$ ${fare}: ${notice()}`); still(2); const out = people().find(i => A(i, PERSON.id) === id); assert.ok(out !== undefined, 'the passenger vanished'); assert.notEqual(A(out, PERSON.activity), FALLEN, 'the passenger fell'); const paidOnce = money(); still(3); assert.equal(money(), paidOnce, 'paid twice');
});
test('the fare depends on where the passenger wants to go, not on how far the taxi went', () => {
  start(); load(); const fare = g.n(GAME.workPay), [x, z] = target(), home = [V(vehicle(), VEHICLE.x), V(vehicle(), VEHICLE.z)], before = money(); for (let k = 0; k < 3; k++) { glide(stand.x, stand.z); glide(...home); } assert.ok(riding(), notice()); assert.equal(g.n(GAME.workPay), fare); assert.equal(money(), before); assert.deepEqual(target(), [x, z]);
});
test('a shaken passenger complains and pays less', () => {
  start(); load(); const before = money(), fare = g.n(GAME.workPay); shake(12); assert.ok(g.n(GAME.workCare) < .45, String(g.n(GAME.workCare))); glide(...target()); still(3); assert.match(notice(), /reclamar/); assert.equal(money() - before, Math.floor(fare * 6 / 10));
});
test('a wrecked taxi, an arrest or the end of the shift lets the passenger go without pay', () => {
  for (const [name, end] of [['wreck', () => g.e.jogo_estraga(g.j, 1)], ['room', joinRoom], ['arrest', () => { for (let k = 0; k < 5400 && working(); k++) { if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); g.passo(1 / 30); } }]]) {
    start(); load(); const before = money(), id = A(near()[0], PERSON.id); end(); anda(20); assert.equal(working(), TRADE.none, name); assert.equal(money(), before, name); assert.equal(card()[0], '', name);
    const p = people().find(i => A(i, PERSON.id) === id); if (name !== 'arrest' && p !== undefined) { const at = [A(p, PERSON.x), A(p, PERSON.z)]; anda(60); const q = people().find(i => A(i, PERSON.id) === id); if (q !== undefined && name !== 'room') assert.ok(Math.hypot(A(q, PERSON.x) - at[0], A(q, PERSON.z) - at[1]) > 1, `${name}: stands inside the taxi`); }
    if (name === 'room') leaveRoom(); g.e.jogo_perdoa(g.j); anda(400);
  }
});
test('the driver who leaves the taxi with someone inside earns nothing', () => {
  start(); load(); const before = money(), [x, z] = target(); g.vai(x, z, 0, 15); for (let k = 0; k < 60 && working(); k++) anda(30); assert.equal(working(), TRADE.none); assert.equal(money(), before);
});
test('a taxi that jumps to the destination is not paid', () => {
  start(); load(); const before = money(), [x, z] = target(); g.e.jogo_poe(g.j, x, z, 0); still(3); assert.equal(working(), TRADE.none); assert.equal(money(), before);
});
test('ending and starting shifts makes no money, and nobody keeps waiting for a taxi off duty', () => {
  start(); const before = money(); for (let k = 0; k < 3; k++) { call(); choose(stand, QUIT); assert.equal(people().filter(i => A(i, PERSON.activity) === WAITING).length, 0, 'someone still waits for a taxi'); start(); } assert.equal(money(), before); choose(stand, QUIT);
});
