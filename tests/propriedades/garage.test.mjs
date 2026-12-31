import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa } from './base.mjs';
import { abre, anda, g, V } from './cidade.mjs';
const { openEconomy, priceOf, repairCost, resaleOf } = await importa('game/blood/economy.js'), { openGarage } = await importa('game/blood/garage.js'), { FROTA } = await importa('game/js/frota/catalogo.js');
const FUSCA = 2, MOPED = 7, SQUARE = [-2, -60], AWAY = [900, 900], HOOD = 5 << 3 | 1 << 26;

const cars = tipo => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i).filter(i => V(i, VEHICLE.model) === tipo), mine = tipo => cars(tipo).filter(i => g.e.jogo_owned(g.j, i));
function open(cash = 50000) {
  abre(); const kept = new Map([['gtasl_grana', JSON.stringify(cash)]]), economy = openEconomy(() => ({ getItem: k => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) })), garage = openGarage({ e: g.e, jogo: g.j, economy }); economy.handOver();
  return { economy, garage, bring(tipo) { garage.track(); const c = economy.find(tipo); for (let k = 0; !g.e.jogo_traz(g.j, tipo, c.ka, c.kb, c.cor, c.dents, c.wear); k++) { assert.ok(k < 600, 'the model did not arrive'); anda(1); } anda(2); } };
}
function sit(i) {
  const id = V(i, VEHICLE.id), at = () => cars(V(i, VEHICLE.model)).find(k => V(k, VEHICLE.id) === id);
  for (const side of [1.9, -1.9]) { const y = V(at(), VEHICLE.heading); g.vai(V(at(), VEHICLE.x) + side * Math.cos(y), V(at(), VEHICLE.z) - side * Math.sin(y), y); g.e.jogo_carro(g.j); for (let k = 0; g.n(GAME.onFoot) !== 0 && k < 300; k++) anda(1); if (g.n(GAME.onFoot) === 0) break; }
  assert.equal(g.n(GAME.onFoot), 0, 'nobody sat down, so this proves nothing'); anda(40);
}
const appear = tipo => { const before = new Set(cars(tipo).map(i => V(i, VEHICLE.id))); for (let k = 0; !g.e.jogo_surge(g.j, tipo); k++) { assert.ok(k < 600); anda(1); } anda(2); return cars(tipo).find(i => !before.has(V(i, VEHICLE.id))); };
const buyDriven = (game, tipo) => { assert.equal(game.economy.buy({ tipo, ka: 0, kb: 0, cor: 0x123456, fabrica: 0x123456 }, priceOf(Object.values(FROTA)[tipo])), 'bought'); g.e.jogo_adopt(g.j); };

test('buying makes that one vehicle yours, repaired, and another of the same model stays a stranger', () => {
  const game = open(); g.vai(...AWAY); const other = V(appear(FUSCA), VEHICLE.id); g.vai(AWAY[0] + 40, AWAY[1]); const i = appear(FUSCA); g.e.jogo_lata(g.j, i, HOOD); sit(i); buyDriven(game, FUSCA);
  assert.equal(mine(FUSCA).length, 1); const [m] = mine(FUSCA); assert.deepEqual([V(m, VEHICLE.driver), V(m, VEHICLE.damage), V(m, VEHICLE.wear)], [1, 0, 0]); assert.notEqual(V(m, VEHICLE.id), other); assert.deepEqual(game.garage.out().map(c => [c.tipo, c.driving]), [[FUSCA, true]]);
});
test('a vehicle left far away stays where it was', () => {
  const game = open(); g.vai(...AWAY); sit(appear(MOPED)); buyDriven(game, MOPED); g.vai(AWAY[0] + 3, AWAY[1]); const [i] = mine(MOPED), at = [V(i, VEHICLE.x), V(i, VEHICLE.z)]; g.vai(...SQUARE); anda(300); g.vai(...AWAY); anda(30);
  const [k] = mine(MOPED); assert.ok(k !== undefined, 'it vanished'); assert.ok(Math.hypot(V(k, VEHICLE.x) - at[0], V(k, VEHICLE.z) - at[1]) < 1.5);
});
test('taking it out again moves it, with its damage, instead of making another', () => {
  const game = open(); g.vai(...AWAY); sit(appear(FUSCA)); buyDriven(game, FUSCA); const [i] = mine(FUSCA); g.e.jogo_lata(g.j, i, HOOD); g.e.jogo_estraga(g.j, .4); g.vai(AWAY[0] + 60, AWAY[1]); const total = cars(FUSCA).length;
  for (let n = 0; n < 3; n++) { game.bring(FUSCA); assert.equal(mine(FUSCA).length, 1); assert.equal(cars(FUSCA).length, total); }
  const [k] = mine(FUSCA); assert.equal(V(k, VEHICLE.damage), HOOD); assert.ok(Math.abs(V(k, VEHICLE.wear) - .4) < .002); assert.ok(Math.hypot(V(k, VEHICLE.x) - g.n(GAME.x), V(k, VEHICLE.z) - g.n(GAME.z)) < 20);
});
test('damage reaches the save, and a repair paid there clears the vehicle', () => {
  const game = open(); g.vai(...AWAY); sit(appear(FUSCA)); buyDriven(game, FUSCA); g.e.jogo_lata(g.j, mine(FUSCA)[0], HOOD); g.e.jogo_estraga(g.j, .3); game.garage.track(); const car = game.economy.find(FUSCA); assert.equal(car.dents, HOOD); assert.ok(car.wear >= 299);
  assert.equal(game.economy.repair(FUSCA, repairCost(car)), 'repaired'); game.garage.restore(); const [k] = mine(FUSCA); assert.deepEqual([V(k, VEHICLE.damage), V(k, VEHICLE.wear), V(k, VEHICLE.driver)], [0, 0, 1]);
});
test('selling the one the player sits in puts them on foot and takes it away', () => {
  const game = open(); g.vai(...AWAY); sit(appear(FUSCA)); const total = cars(FUSCA).length; buyDriven(game, FUSCA); assert.equal(game.economy.sell(FUSCA, resaleOf(game.economy.find(FUSCA))), 'sold'); g.e.jogo_put_away(g.j, FUSCA); anda(60);
  assert.deepEqual([g.n(GAME.onFoot), mine(FUSCA).length, cars(FUSCA).length], [1, 0, total - 1]); g.e.jogo_put_away(g.j, FUSCA); anda(5); assert.equal(cars(FUSCA).length, total - 1);
});
test('the Fusca of the square can be bought and sold, and a fresh one takes its place', () => {
  const game = open(), at = [g.n(GAME.ownCarX), g.n(GAME.ownCarZ)]; g.vai(...at); const i = cars(FUSCA).sort((a, b) => Math.hypot(V(a, VEHICLE.x) - at[0], V(a, VEHICLE.z) - at[1]) - Math.hypot(V(b, VEHICLE.x) - at[0], V(b, VEHICLE.z) - at[1]))[0]; sit(i); g.e.jogo_poe(g.j, ...AWAY, 0); anda(5); buyDriven(game, FUSCA); g.e.jogo_put_away(g.j, FUSCA); anda(60);
  assert.deepEqual([g.n(GAME.onFoot), mine(FUSCA).length], [1, 0]); assert.ok(Math.hypot(g.n(GAME.ownCarX) - at[0], g.n(GAME.ownCarZ) - at[1]) < 2, 'the square lost its Fusca');
});
test('a wreck repaired or sold in another tab leaves this one', () => {
  const game = open(); g.vai(...AWAY); sit(appear(FUSCA)); buyDriven(game, FUSCA); g.vai(AWAY[0] + 30, AWAY[1]); g.e.jogo_set_damage(g.j, FUSCA, HOOD, 1000); game.garage.track(); game.garage.restore(); assert.equal(mine(FUSCA).length, 1, 'the wreck stays on the street');
  assert.equal(game.economy.repair(FUSCA, repairCost(game.economy.find(FUSCA))), 'repaired'); game.garage.restore(); assert.equal(mine(FUSCA).length, 0); game.bring(FUSCA); assert.equal(V(mine(FUSCA)[0], VEHICLE.wear), 0);
  assert.equal(game.economy.sell(FUSCA, resaleOf(game.economy.find(FUSCA))), 'sold'); game.garage.restore(); assert.equal(mine(FUSCA).length, 0);
});
test('damage taken in a room does not follow the vehicle home', () => {
  const game = open(); g.vai(...AWAY); sit(appear(FUSCA)); buyDriven(game, FUSCA); game.economy.enterRoom('fusca-4821'); g.e.jogo_lata(g.j, mine(FUSCA)[0], HOOD); g.e.jogo_estraga(g.j, .5); game.garage.track(); assert.equal(game.economy.find(FUSCA).wear, 0); game.economy.leaveRoom(); game.garage.restore(); game.garage.track();
  assert.deepEqual([V(mine(FUSCA)[0], VEHICLE.wear), game.economy.find(FUSCA).wear], [0, 0]);
});
