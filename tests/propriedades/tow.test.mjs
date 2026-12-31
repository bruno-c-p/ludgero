import { test } from 'node:test'; import assert from 'node:assert/strict'; import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { anda, DO_CENTRO, g, V } from './cidade.mjs';
import { card, choose, FIRST, fresh, glide, joinRoom, leaveRoom, money, notice, places, QUIT, shake, sit, still, target, TRADE, vehicle, working } from './shift.mjs';
fresh(); const yard = places().find(p => /Guincho/.test(p.name)), FUSCA = 2, TOW = 3;
const LANE = (() => { let best = [1e9]; for (const { p, larg } of DO_CENTRO) for (let i = 0; larg > 8 && i + 3 < p.length; i += 2) { const [ax, az, bx, bz] = p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / l, tz = (bz - az) / l, x = (ax + bx) / 2 - tz * 2, z = (az + bz) / 2 + tx * 2, far = Math.hypot(x + 265, z + 570); if (l > 20 && far < best[0]) best = [far, x, z]; } return best.slice(1); })();
const cars = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), id = i => V(i, VEHICLE.id), find = n => cars().find(i => id(i) === n), carried = () => cars().find(i => V(i, VEHICLE.towedBy) > 0), called = () => /^Carro/.test(card()[0]);
const start = () => { if (working()) choose(yard, QUIT); choose(yard, FIRST); assert.equal(working(), TRADE.tow); sit(); };
const call = () => { for (let k = 0; k < 1800 && !called() && working(); k++) anda(1); assert.ok(called(), `no call: ${card()} ${notice()}`); };
const nearest = ([x, z]) => cars().filter(i => i !== vehicle()).sort((a, b) => Math.hypot(V(a, VEHICLE.x) - x, V(a, VEHICLE.z) - z) - Math.hypot(V(b, VEHICLE.x) - x, V(b, VEHICLE.z) - z))[0];
const inFront = w => { const y = V(w, VEHICLE.heading); g.e.jogo_poe(g.j, V(w, VEHICLE.x) + Math.sin(y) * 8, V(w, VEHICLE.z) + Math.cos(y) * 8, y); g.e.jogo_empurra(g.j, vehicle(), 0); };
const hook = () => { const at = target(); glide(...at, 16); anda(5); const w = nearest(target()); assert.ok(Math.hypot(V(w, VEHICLE.x) - at[0], V(w, VEHICLE.z) - at[1]) < 6, `no broken car there: ${card()} ${notice()}`); const n = id(w); inFront(w); still(1.6); assert.equal(V(find(n), VEHICLE.towedBy), id(vehicle()), `not hooked: ${card()}`); return n; };
const load = () => { call(); const n = hook(); still(8); assert.match(card()[1], /Mecânica/, `not loaded: ${card()}`); return n; };

test('a towed car pays once, at the yard, and is gone from the street later', () => {
  start(); const n = load(), before = money(), pay = g.n(GAME.workPay); assert.ok(pay > 25); glide(...target()); assert.equal(money(), before, 'paid before unloading'); still(9); assert.ok(money() - before >= pay * .5 && money() - before <= pay, `R$ ${money() - before} of ${pay}: ${notice()}`);
  const paid = money(); still(4); assert.equal(money(), paid, 'paid twice'); const w = find(n); if (w !== undefined) assert.equal(V(w, VEHICLE.towedBy), 0); call(); glide(...target(), 20); anda(200); assert.equal(find(n), undefined, 'the yard fills up with cars');
});
test('driving off while the car goes up drops it, and it can be hooked again', () => { start(); call(); const n = hook(), y = V(vehicle(), VEHICLE.heading); for (let k = 0; k < 20; k++) { g.e.jogo_empurra(g.j, vehicle(), 5); anda(1); } assert.equal(V(find(n), VEHICLE.towedBy), 0, `still hooked, heading ${y}`); assert.match(notice(), /cabo/); assert.ok(g.n(GAME.workCare) < .7); });
test('a rough haul pays less', () => { start(); load(); const before = money(), pay = g.n(GAME.workPay); shake(12); const care = g.n(GAME.workCare); assert.ok(care < .75, String(care)); glide(...target()); still(9); assert.ok(money() - before < pay && money() > before, notice()); });
test('the car on the flatbed cannot be cashed in from afar, nor by a wrecked or abandoned truck', () => {
  for (const end of [() => g.e.jogo_poe(g.j, ...target(), 0), () => g.e.jogo_estraga(g.j, 1), () => { g.vai(...target(), 0, 15); for (let k = 0; k < 60 && working(); k++) anda(30); }]) { start(); load(); const before = money(); end(); still(9); assert.equal(working(), TRADE.none, notice()); assert.equal(money(), before); assert.equal(carried(), undefined, 'a car is still hooked'); g.vai(0, 60, 0, 15); anda(200); }
});
test('only the car of the call counts: the player cannot tow their own around for money', () => {
  start(); for (let k = 0; !g.e.jogo_traz(g.j, FUSCA, 0, 0, 0x123456, 0, 0); k++) { assert.ok(k < 600); anda(1); } const mine = cars().find(i => V(i, VEHICLE.color) === 0x123456), n = id(mine), before = money(); inFront(mine); still(5); assert.equal(V(cars().find(i => V(i, VEHICLE.color) === 0x123456), VEHICLE.towedBy), 0, `towed the own car ${n}`); assert.equal(money(), before); g.e.jogo_put_away(g.j, FUSCA);
});
test('giving up and starting again makes no money, and joining a room ends the shift', () => { start(); const before = money(); for (let k = 0; k < 3; k++) { call(); choose(yard, QUIT); start(); } assert.equal(money(), before); load(); joinRoom(); assert.equal(working(), TRADE.none); assert.equal(carried(), undefined); leaveRoom(); assert.equal(money(), before); });

function wreckInLane() {
  glide(...LANE, 1); const y = V(vehicle(), VEHICLE.heading); glide(LANE[0] + 45 * Math.sin(y), LANE[1] + 45 * Math.cos(y), 6);
  g.vai(LANE[0], LANE[1] - 6, 0, 15); while (!g.e.jogo_surge(g.j, FUSCA)) anda(1); const n = id(g.n(GAME.vehicleCount) - 1); sit();
  for (let k = 0; k < 80 && V(find(n), VEHICLE.wear) < 1; k++) { const w = find(n); g.e.jogo_fura(g.j, w, V(w, VEHICLE.x), V(w, VEHICLE.y) + .6, V(w, VEHICLE.z), 1, 0, 0); } assert.equal(V(find(n), VEHICLE.wear), 1, 'not wrecked: the case proves nothing'); return n;
}
const towers = () => cars().filter(i => V(i, VEHICLE.duty) === TOW && i !== vehicle());
test('on shift the city leaves a wreck to the player, who tows it: the two never take the same one', () => {
  start(); const n = wreckInLane(); let mine = false, sent = 0; for (let k = 0; k < 130 * 30 && !mine; k++) { anda(1); sent += towers().length; const w = find(n); mine = w !== undefined && Math.hypot(target()[0] - V(w, VEHICLE.x), target()[1] - V(w, VEHICLE.z)) < 5; }
  assert.ok(mine, `the wreck was not offered: ${card()} ${notice()}`); for (let k = 0; k < 100 * 30; k++) { anda(1); sent += towers().length; } assert.equal(sent, 0, 'a tow truck came for the wreck of the player'); glide(...target(), 16); inFront(find(n)); still(10); assert.equal(working(), TRADE.tow, notice()); assert.equal(V(find(n), VEHICLE.towedBy), id(vehicle())); anda(300); assert.equal(towers().length, 0); choose(yard, QUIT);
});
test('off shift, the city tows the wreck itself', () => {
  start(); const n = wreckInLane(); g.e.jogo_carro(g.j); anda(90); g.vai(LANE[0] + 60, LANE[1] + 60, 0, 15); for (let k = 0; k < 60 && working(); k++) anda(30); assert.equal(working(), TRADE.none); let came = false; for (let k = 0; k < 170 * 30 && !came; k++) { anda(1); came = towers().length > 0; } assert.ok(came, `nobody came for ${n}`);
});
