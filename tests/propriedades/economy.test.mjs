import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, paraTodo } from './base.mjs';
const { openEconomy, priceOf } = await importa('game/blood/economy.js'), KEY = 'gtasl_economia', CASH = 'gtasl_grana', CARS = 'gtasl_garagem';
const FUSCA = { tipo: 2, ka: 5, kb: 7, cor: 0x1f6fe0, fabrica: 0xffffff }, GOL = { tipo: 1, ka: 0, kb: 0, cor: 0x121316, fabrica: 0x121316 };
function browser(saved = {}) {
  const kept = new Map(Object.entries(saved).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])), b = { kept, full: false };
  const storage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { if (b.full) throw new Error('full'); kept.set(k, v); } };
  b.open = () => { const economy = openEconomy(() => storage); let cash = economy.handOver(); return { economy, get cash() { return cash; }, earn(v) { economy.report(cash += v); }, sync(f = () => { }) { economy.report(cash); const r = f(); cash = economy.handOver(); return r; } }; };
  b.record = () => JSON.parse(kept.get(KEY)); return b;
}

test('money and a bought car survive reloads, and reopening pays nothing again', () => {
  const b = browser(), p = b.open(); p.earn(800); assert.equal(p.sync(() => p.economy.buy(FUSCA, 650)), 'bought'); assert.equal(p.cash, 350);
  for (let i = 0; i < 3; i++) { const next = b.open(); next.sync(); assert.deepEqual([next.cash, next.economy.cars()], [350, [FUSCA]]); }
});
test('opening and looking around writes nothing', () => { const b = browser(), p = b.open(); p.sync(); p.economy.cars(); assert.deepEqual([p.cash, b.kept.size], [200, 0]); });
test('a save from before this version keeps its money and every car in the garage', () => {
  const old = Array.from({ length: 24 }, (_, i) => ({ ...FUSCA, tipo: i })), b = browser({ [CASH]: 1234, [CARS]: old }), p = b.open(); assert.deepEqual([p.cash, p.economy.cars()], [1234, old]);
  assert.equal(p.sync(() => p.economy.buy({ ...GOL, tipo: 40 }, 1000)), 'bought'); const next = b.open(); assert.deepEqual([next.cash, next.economy.cars().length], [234, 25]);
});
test('a refused purchase changes nothing', () => {
  const b = browser({ [CASH]: 700, [CARS]: [FUSCA] }), p = b.open(), before = [...b.kept], buy = (car, price) => p.sync(() => p.economy.buy(car, price));
  assert.equal(buy(FUSCA, 650), 'owned'); assert.equal(buy(GOL, 701), 'poor'); b.full = true; assert.equal(buy(GOL, 650), 'unsaved'); assert.deepEqual([p.cash, [...b.kept], p.economy.owns(1)], [700, before, false]);
});
test('only a bought car keeps its changes, and going back to original does not lose it', () => {
  const p = browser({ [CARS]: [FUSCA] }).open(); assert.equal(p.economy.keep(GOL), false); assert.equal(p.economy.keep({ ...FUSCA, ka: 0, kb: 0, cor: 0xffffff }), true); assert.deepEqual(p.economy.cars(), [{ ...FUSCA, ka: 0, kb: 0, cor: 0xffffff }]);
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
  const newer = JSON.stringify({ v: 2, wallet: {} }), b = browser({ [KEY]: newer, [CASH]: 900 }), p = b.open(); p.earn(10); assert.equal(p.sync(() => p.economy.buy(FUSCA, 100)), 'unsaved'); assert.deepEqual([p.cash, b.kept.get(KEY), b.kept.get(CASH)], [910, newer, '900']);
});
test('a truncated record loses nothing', () => paraTodo(60, s => s.sim(.5) ? s.inteiro(0, 40) : s.inteiro(0, 90), cut => {
  const b = browser(), p = b.open(); p.earn(800); p.sync(() => p.economy.buy(FUSCA, 650)); b.kept.set(KEY, b.kept.get(KEY).slice(0, cut)); const next = b.open(); assert.deepEqual([next.cash, next.economy.cars()], [350, [FUSCA]]);
}));
test('damaged fields never reach the engine', () => paraTodo(400, s => {
  const bad = [null, 'x', {}, [], -5, 1.5, 1e300, true, [null, 3, { tipo: -1 }, { tipo: 'a' }, { tipo: 4, ka: 'x', cor: null }]]; return { [s.um([KEY, CASH, CARS])]: s.um(bad), [KEY]: { v: 1, cash: s.um(bad), cars: s.um(bad) }, [CASH]: s.um(bad), [CARS]: s.um(bad) };
}, saved => {
  const p = browser(saved).open(); assert.ok(Number.isInteger(p.cash) && p.cash >= 0 && p.cash <= 9999999, String(p.cash));
  for (const c of p.economy.cars()) for (const [k, most] of [['tipo', 999], ['ka', 0xffffffff], ['kb', 0xffffffff], ['cor', 0xffffff], ['fabrica', 0xffffff]]) assert.ok(Number.isInteger(c[k]) && c[k] >= 0 && c[k] <= most, k);
}));
test('every vehicle has a price, and the starting money buys one of them', async () => {
  const { FROTA } = await importa('game/js/frota/catalogo.js'), prices = Object.values(FROTA).map(priceOf); assert.ok(prices.every(v => Number.isInteger(v) && v >= 100 && v % 50 === 0), prices.join()); assert.ok(Math.min(...prices) <= 200); assert.equal(priceOf(FROTA.fusca), 650);
});
