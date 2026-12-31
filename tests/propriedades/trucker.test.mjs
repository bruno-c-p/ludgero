import { test } from 'node:test'; import assert from 'node:assert/strict'; import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { abreJogo, importa } from './base.mjs'; import { anda, g, toca, V } from './cidade.mjs';
import { card, choose, FIRST, fresh, glide, joinRoom, leaveRoom, money, notice, openMenu, places, QUIT, shake, sit, still, target, TRADE, vehicle, working } from './shift.mjs';
const { openEconomy } = await importa('game/blood/economy.js'), TRUCK = 57;
fresh(); const gates = places().filter(p => /^Expedição/.test(p.name)), near = gates[0];
const start = (gate = near, code = FIRST) => { if (working()) choose(gate, QUIT); const offer = choose(gate, code); assert.equal(working(), TRADE.trucker); return offer; };
const finish = () => { for (let k = 0; k < 4 && working(); k++) { glide(...target()); still(4); } };

test('every gate offers three loads, each paid by its distance, and a new player with R$ 200 can take one', () => {
  assert.equal(gates.length, 6); assert.equal(money(), 200);
  for (const gate of gates) {
    const seen = openMenu(gate).filter(o => o.code !== QUIT); assert.equal(seen.length, 3, `${gate.name}: ${JSON.stringify(seen)}`); assert.equal(new Set(seen.map(o => o.name)).size, 3, 'the same load twice');
    for (const o of seen) { const [, n, unit] = /, ([\d,]+) (km|m)$/.exec(o.name), meters = +n.replace(',', '.') * (unit === 'km' ? 1000 : 1); assert.ok(meters > 600, `${o.name}: too close to the gate`); const fee = (o.price - 12) / meters * 100; assert.ok(fee > 1.2 && fee < 2.6, `${o.name}: R$ ${o.price} is ${fee.toFixed(2)} per 100 m`); }
  }
  const offer = start(); assert.equal(money(), 200, 'taking a load cost money'); assert.ok(g.n(GAME.workPay) === offer.price); assert.ok(V(vehicle(), VEHICLE.model) >= 52);
});
test('a load pays once, and only to whoever is at the wheel at the dock', () => {
  start(); const before = money(); sit(); glide(...target()); assert.equal(money(), before, 'paid on the way'); assert.ok(working(), notice()); still(4); assert.equal(working(), TRADE.none); const paid = money() - before; assert.ok(paid > 20, notice()); still(8); assert.equal(money(), before + paid, 'paid again');
});
test('a shaken load pays less, and a ruined one pays nothing', () => {
  const pay = times => { start(); sit(); const before = money(), full = g.n(GAME.workPay); shake(times); glide(...target()); const care = g.n(GAME.workCare); finish(); return { share: (money() - before) / full, care }; };
  const calm = pay(0), rough = pay(3), ruined = pay(40); assert.ok(calm.care > .8 && calm.share > .85, JSON.stringify(calm)); assert.ok(rough.care < calm.care && rough.share < calm.share, JSON.stringify(rough)); assert.deepEqual([ruined.care < .25, ruined.share], [true, 0], JSON.stringify(ruined));
});
test('moving the truck other than by the road ends the job without pay', () => {
  for (const jump of [() => { const [x, z] = target(); g.e.jogo_poe(g.j, x + 3, z, 0); }, () => { const [x, z] = target(); g.e.jogo_destino(g.j, x, z, 1); g.e.jogo_ir(g.j); }]) { start(); sit(); const before = money(), [x, z] = target(); jump(); anda(5); still(5); assert.equal(money(), before); assert.ok(!working() || Math.hypot(g.n(GAME.x) - x, g.n(GAME.z) - z) > 100, 'arrived without driving'); }
});
test('bringing the own truck from the garage does not carry the load along', () => {
  if (working()) choose(near, QUIT); openMenu(near); for (let k = 0; !g.e.jogo_traz(g.j, TRUCK, 0, 0, 0xffffff, 0, 0); k++) { assert.ok(k < 600); anda(1); } anda(5); const offer = choose(near, FIRST); assert.equal(V(vehicle(), VEHICLE.model), TRUCK, 'did not use the own truck'); assert.ok(g.n(GAME.workPay) > offer.price, 'the own truck pays no more');
  const before = money(), [x, z] = target(); g.vai(x, z, 0, 15); for (let k = 0; !g.e.jogo_traz(g.j, TRUCK, 0, 0, 0xffffff, 0, 0); k++) anda(1); anda(5); still(5); assert.equal(working(), TRADE.none); assert.equal(money(), before); g.e.jogo_put_away(g.j, TRUCK);
});
test('taking and giving up loads makes no money, and neither does leaving the truck behind', () => {
  const before = money(); for (let k = 0; k < 4; k++) { start(near, FIRST + k % 3); choose(near, QUIT); } assert.equal(money(), before);
  start(); g.vai(near.x + 300, near.z, 0, 15); for (let k = 0; k < 40 && working(); k++) anda(30); assert.equal(working(), TRADE.none, 'the job never ended'); assert.equal(money(), before);
});
test('a wrecked truck or an arrest ends the job without pay', () => {
  start(); sit(); const before = money(); g.e.jogo_estraga(g.j, 1); anda(10); assert.equal(working(), TRADE.none); assert.match(notice(), /já era/); assert.equal(money(), before);
  start(); g.e.jogo_encrenca(g.j); for (let k = 0; k < 3600 && working(); k++) { if (!g.n(GAME.stars)) g.e.jogo_encrenca(g.j); g.passo(1 / 30); } assert.equal(working(), TRADE.none, 'the police never came: the case proves nothing'); assert.equal(money(), before); g.e.jogo_perdoa(g.j); anda(300);
});
test('a delivery and a freight never run together', () => {
  if (working()) choose(near, QUIT); const shop = g.textos[13].split('\n').map(l => l.split('\t')).find(l => l[2] === '2'), at = { x: +shop[0], z: +shop[1], name: shop[3] }; choose(near, FIRST); assert.ok(!openMenu(at).some(o => o.code === 200), 'offers a delivery during a freight'); choose(near, QUIT);
  g.vai(at.x, at.z, 0, 15); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 200); anda(4); assert.ok(g.n(GAME.deliveryActive)); g.vai(near.x, near.z, 0, 15); anda(60); assert.equal(g.n(GAME.nearShop), -1, 'offers a freight during a delivery'); g.vai(at.x, at.z, 0, 15); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 201); anda(3);
});
test('a reload in the middle of a job keeps the money and nothing else, and two tabs only add what each one earned', () => {
  const kept = new Map(), storage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v); } }, one = openEconomy(() => storage), two = openEconomy(() => storage); one.handOver(); two.handOver(); g.e.jogo_grana(g.j, 200); start(); sit(); one.report(money()); two.report(200);
  const other = abreJogo(); other.e.jogo_estado(other.j, 1); other.passo(); assert.equal(other.n(GAME.workTrade), 0); assert.equal(openEconomy(() => storage).handOver(), 200); finish(); const paid = money() - 200; assert.ok(paid > 0, notice()); one.report(money()); two.report(200); assert.equal(openEconomy(() => storage).handOver(), 200 + paid); assert.equal(card()[0], '');
});
test('whoever is on a job has to choose to give it up: one press at the gate only asks', () => {
  start(); assert.deepEqual(openMenu(near).map(o => o.code), [498, QUIT]); assert.equal(working(), TRADE.trucker); g.e.jogo_escolhe(g.j, 498); anda(4); assert.equal(working(), TRADE.trucker); choose(near, QUIT); assert.equal(working(), TRADE.none);
});
test('in a room there is no freight, and joining one ends the freight without pay', () => {
  start(); const before = money(); joinRoom(); assert.equal(working(), TRADE.none, notice()); assert.equal(money(), before, 'money'); g.vai(near.x, near.z, 0, 15); anda(60); assert.equal(g.n(GAME.nearShop), -1); leaveRoom();
});
