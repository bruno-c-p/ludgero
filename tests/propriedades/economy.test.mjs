import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
const { damageOf, openEconomy, priceOf, repairCost, resaleOf } = await importa('game/blood/economy.js'), { FROTA } = await importa('game/js/frota/catalogo.js'), KEY = 'gtasl_economia', CASH = 'gtasl_grana', CARS = 'gtasl_garagem';
const FUSCA = { tipo: 2, ka: 5, kb: 7, cor: 0x1f6fe0, fabrica: 0xffffff }, GOL = { tipo: 1, ka: 0, kb: 0, cor: 0x121316, fabrica: 0x121316 };
const look = cars => cars.map(({ tipo, ka, kb, cor, fabrica }) => ({ tipo, ka, kb, cor, fabrica })), WRECK = 1000, DOOR = 5 << 18 | 1 << 27;
function browser(saved = {}) {
  const kept = new Map(Object.entries(saved).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])), b = { kept, full: false };
  const storage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { if (b.full) throw new Error('full'); kept.set(k, v); } };
  b.open = () => { const economy = openEconomy(() => storage); let cash = economy.handOver(); return { economy, get cash() { return cash; }, earn(v) { economy.report(cash += v); }, sync(f = () => { }) { economy.report(cash); const r = f(); cash = economy.handOver(); return r; } }; };
  b.record = () => JSON.parse(kept.get(KEY)); return b;
}

test('money and a bought car survive reloads, and reopening pays nothing again', () => {
  const b = browser(), p = b.open(); p.earn(800); assert.equal(p.sync(() => p.economy.buy(FUSCA, 650)), 'bought'); assert.equal(p.cash, 350);
  for (let i = 0; i < 3; i++) { const next = b.open(); next.sync(); assert.deepEqual([next.cash, look(next.economy.cars())], [350, [FUSCA]]); }
});
test('opening and looking around writes nothing', () => { const b = browser(), p = b.open(); p.sync(); p.economy.cars(); assert.deepEqual([p.cash, b.kept.size], [200, 0]); });
test('a save from before this version keeps its money and every car in the garage', () => {
  const old = Array.from({ length: 24 }, (_, i) => ({ ...FUSCA, tipo: i })), b = browser({ [CASH]: 1234, [CARS]: old }), p = b.open(); assert.deepEqual([p.cash, look(p.economy.cars())], [1234, old]);
  assert.equal(p.sync(() => p.economy.buy({ ...GOL, tipo: 40 }, 1000)), 'bought'); const next = b.open(); assert.deepEqual([next.cash, next.economy.cars().length], [234, 25]);
});
test('a refused purchase changes nothing', () => {
  const b = browser({ [CASH]: 700, [CARS]: [FUSCA] }), p = b.open(), before = [...b.kept], buy = (car, price) => p.sync(() => p.economy.buy(car, price));
  assert.equal(buy(FUSCA, 650), 'owned'); assert.equal(buy(GOL, 701), 'poor'); b.full = true; assert.equal(buy(GOL, 650), 'unsaved'); assert.deepEqual([p.cash, [...b.kept], p.economy.owns(1)], [700, before, false]);
});
test('only a bought car keeps its changes, and going back to original does not lose it', () => {
  const p = browser({ [CARS]: [FUSCA] }).open(); assert.equal(p.economy.keep(GOL), false); assert.equal(p.economy.keep({ ...FUSCA, ka: 0, kb: 0, cor: 0xffffff }), true); assert.deepEqual(look(p.economy.cars()), [{ ...FUSCA, ka: 0, kb: 0, cor: 0xffffff }]);
});
test('room money never reaches the save, and the solo money never reaches the room', () => {
  const b = browser({ [CASH]: 5000 }), p = b.open(), enter = code => p.sync(() => p.economy.enterRoom(code)), leave = () => p.sync(p.economy.leaveRoom);
  p.earn(10); assert.equal(enter('fusca-4821'), true); assert.equal(p.cash, 200); p.earn(90); assert.equal(p.sync(() => p.economy.buy(GOL, 100)), 'room'); assert.equal(b.record().cash, 5010);
  leave(); assert.equal(p.cash, 5010); p.earn(5); assert.equal(enter('fusca-4821'), false, 'the connection came back'); assert.equal(p.cash, 290); assert.equal(enter('fusca-4821'), false); assert.equal(p.cash, 290);
  leave(); leave(); assert.equal(p.cash, 5015); assert.equal(enter('cuca-1000'), true); assert.equal(p.cash, 200); assert.equal(b.open().cash, 5015);
});
test('two tabs add up: neither gives back what the other spent', () => {
  const b = browser({ [CASH]: 1000 }), one = b.open(), two = b.open(); assert.equal(one.sync(() => one.economy.buy(FUSCA, 650)), 'bought'); two.earn(40); assert.equal(b.record().cash, 390); two.sync(); assert.equal(two.cash, 390);
  assert.equal(two.sync(() => two.economy.buy(FUSCA, 100)), 'owned'); one.sync(); assert.equal(one.cash, 390);
});
test('with storage full or denied the session still counts money, and saves when it can', () => {
  const b = browser({ [CASH]: 300 }), p = b.open(); b.full = true; p.earn(50); p.sync(); assert.equal(p.cash, 350); b.full = false; p.earn(1); assert.equal(b.open().cash, 351);
  const denied = openEconomy(() => { throw new Error('denied'); }); assert.equal(denied.handOver(), 200); denied.report(260); assert.equal(denied.handOver(), 260); assert.equal(denied.buy(FUSCA, 100), 'unsaved');
});
test('a record from a newer version is never overwritten', () => {
  const newer = JSON.stringify({ v: 3, wallet: {} }), b = browser({ [KEY]: newer, [CASH]: 900 }), p = b.open(); p.earn(10); assert.equal(p.sync(() => p.economy.buy(FUSCA, 100)), 'unsaved'); assert.deepEqual([p.cash, b.kept.get(KEY), b.kept.get(CASH)], [910, newer, '900']);
});
test('a truncated record loses nothing', () => paraTodo(60, s => s.sim(.5) ? s.inteiro(0, 40) : s.inteiro(0, 90), cut => {
  const b = browser(), p = b.open(); p.earn(800); p.sync(() => p.economy.buy(FUSCA, 650)); b.kept.set(KEY, b.kept.get(KEY).slice(0, cut)); const next = b.open(); assert.deepEqual([next.cash, look(next.economy.cars())], [350, [FUSCA]]);
}));
test('damaged fields never reach the engine', () => paraTodo(400, s => {
  const bad = [null, 'x', {}, [], -5, 1.5, 1e300, true, [null, 3, { tipo: -1 }, { tipo: 'a' }, { tipo: 4, ka: 'x', cor: null, paid: -1, dents: 'x', wear: 1e9 }]]; return { [s.um([KEY, CASH, CARS])]: s.um(bad), [KEY]: { v: 1, cash: s.um(bad), cars: s.um(bad) }, [CASH]: s.um(bad), [CARS]: s.um(bad) };
}, saved => {
  const p = browser(saved).open(); assert.ok(Number.isInteger(p.cash) && p.cash >= 0 && p.cash <= 9999999, String(p.cash));
  for (const c of p.economy.cars()) for (const [k, most] of [['tipo', 999], ['ka', 0xffffffff], ['kb', 0xffffffff], ['cor', 0xffffff], ['fabrica', 0xffffff], ['paid', 9999999], ['dents', 0xffffffff], ['wear', 1000]]) assert.ok(Number.isInteger(c[k]) && c[k] >= 0 && c[k] <= most, k);
}));
test('the cheapest vehicle costs more than the starting money and a first session reaches it; the best takes many', () => {
  const prices = Object.values(FROTA).map(priceOf), hour = 490; assert.ok(prices.every(v => Number.isInteger(v) && v % 50 === 0), prices.join());
  assert.ok(Math.min(...prices) > 200 && Math.min(...prices) - 200 <= hour / 2, String(Math.min(...prices))); assert.ok(Math.max(...prices) > hour * 15 && Math.max(...prices) < hour * 40, String(Math.max(...prices)));
});
const owner = (cash = 5000, price = 2000) => { const b = browser({ [CASH]: cash }), p = b.open(); assert.equal(p.sync(() => p.economy.buy(FUSCA, price)), 'bought'); return { b, p, car: () => p.economy.find(2), sell: (on = p) => { const c = on.economy.find(2); return on.sync(() => on.economy.sell(2, c ? resaleOf(c) : 1)); }, repair: () => p.sync(() => p.economy.repair(2, repairCost(p.economy.find(2)))) }; };
test('damage stays through a reload, only grows, and goes away when the repair is paid', () => {
  const { b, p, car, repair } = owner(); p.economy.damage(2, DOOR, 300); p.economy.damage(2, 2, 100); const next = b.open().economy.find(2); assert.deepEqual([next.dents, next.wear], [(DOOR | 2) >>> 0, 300]);
  const cost = repairCost(car()); assert.ok(cost > 0); assert.equal(repair(), 'repaired'); assert.deepEqual([p.cash, damageOf(car()), repairCost(car())], [3000 - cost, 0, 0]); assert.equal(damageOf(b.open().economy.find(2)), 0);
});
test('repair costs more and a sale pays less as the damage grows', () => {
  const at = wear => ({ paid: 2000, dents: 0, wear }), steps = [0, 100, 400, 700, WRECK].map(at); for (let i = 1; i < steps.length; i++) { assert.ok(repairCost(steps[i]) > repairCost(steps[i - 1])); assert.ok(resaleOf(steps[i]) < resaleOf(steps[i - 1])); }
  assert.equal(repairCost(at(0)), 0); assert.equal(repairCost(at(WRECK)), 300); assert.deepEqual([resaleOf(at(0)), resaleOf(at(WRECK))], [1200, 600]); assert.equal(damageOf({ paid: 2000, dents: 1 << 30, wear: 0 }), 1, 'a burnt car is a wreck');
});
test('no order of buying, crashing, repairing and selling makes money', () => paraTodo(300, s => s.lista(4, 30, s => [s.inteiro(0, 3), s.inteiro(0, WRECK), s.inteiro(0, 0xffffffff)]), steps => {
  const b = browser({ [CASH]: 20000 }), p = b.open(), price = priceOf(FROTA.fusca), worth = () => p.cash + p.economy.cars().reduce((a, c) => a + resaleOf(c), 0); let before = worth();
  for (const [what, wear, dents] of steps) {
    const c = p.economy.find(2); if (what === 0) p.sync(() => p.economy.buy(FUSCA, price)); else if (!c) continue; else if (what === 1) p.economy.damage(2, dents, wear); else if (what === 2) p.sync(() => p.economy.repair(2, repairCost(c))); else p.sync(() => p.economy.sell(2, resaleOf(c)));
    if (what === 2 && c) before += resaleOf(p.economy.find(2)) - resaleOf(c); assert.ok(p.cash >= 0 && worth() <= before, `${worth()} after ${before}`); before = worth(); assert.ok(p.economy.cars().length <= 1);
  }
  assert.ok(p.cash <= 20000);
}));
test('a car is sold once: not twice in one tab, in another tab, or after a reload', () => {
  const { b, p, sell } = owner(), other = b.open(); assert.equal(sell(), 'sold'); assert.equal(p.cash, 4200); assert.equal(p.sync(() => p.economy.sell(2, 1200)), 'gone'); other.sync(); assert.equal(other.sync(() => other.economy.sell(2, 1200)), 'gone');
  other.economy.damage(2, 7, 500); assert.equal(other.economy.keep(FUSCA), false); const next = b.open(); assert.deepEqual([next.cash, next.economy.cars()], [4200, []]);
});
test('the price on the button is the price charged: if the damage changed, nothing happens', () => {
  const { b, p, car } = owner(), was = resaleOf(car()); p.economy.damage(2, 0, 500); assert.equal(p.sync(() => p.economy.sell(2, was)), 'changed'); assert.equal(p.sync(() => p.economy.repair(2, 5)), 'changed'); assert.deepEqual([p.cash, p.economy.owns(2)], [3000, true]);
  b.full = true; assert.equal(p.sync(() => p.economy.sell(2, resaleOf(car()))), 'unsaved'); assert.equal(p.sync(() => p.economy.repair(2, repairCost(car()))), 'unsaved'); assert.deepEqual([p.cash, p.economy.owns(2)], [3000, true]);
});
test('a repair never leaves the player owing', () => { const { p, car, repair } = owner(2010); p.economy.damage(2, 0, WRECK); assert.equal(repair(), 'poor'); assert.deepEqual([p.cash, car().wear], [10, WRECK]); });
test('in a room nothing is sold, repaired or damaged in the save', () => {
  const { b, p } = owner(); p.economy.damage(2, 0, 200); const before = b.kept.get(KEY); p.sync(() => p.economy.enterRoom('fusca-4821')); p.economy.damage(2, 7, 900);
  assert.deepEqual([p.economy.sell(2, resaleOf(p.economy.find(2))), p.economy.repair(2, repairCost(p.economy.find(2)))], ['room', 'room']); assert.equal(b.kept.get(KEY), before);
});
test('a car from a save without its price is kept, and sells for little', () => { const b = browser({ [KEY]: { v: 1, cash: 40, cars: [FUSCA] } }), p = b.open(); assert.deepEqual([p.cash, look(p.economy.cars()), resaleOf(p.economy.find(2))], [40, [FUSCA], 60]); });
test('the previous version opens this save with its money and cars, and cannot spoil it', async t => {
  const { execFileSync } = await import('node:child_process'); let source; try { source = execFileSync('git', ['show', '694efbb9b:game/blood/economy.js'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return t.skip('the previous version is not in this clone'); }
  const { b, p } = owner(); p.economy.damage(2, DOOR, 300); const kept = b.kept.get(KEY), storage = { getItem: k => b.kept.get(k) ?? null, setItem: (k, v) => b.kept.set(k, v) }, old = (await import('data:text/javascript,' + encodeURIComponent(source))).openEconomy(() => storage);
  assert.deepEqual([old.handOver(), old.cars()], [3000, [FUSCA]]); old.report(3050); assert.equal(old.handOver(), 3050); assert.equal(old.buy(GOL, 100), 'unsaved'); assert.equal(b.kept.get(KEY), kept); assert.equal(b.open().economy.find(2).wear, 300);
});
