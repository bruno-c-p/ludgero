const KEY = 'gtasl_economia', OLD_CASH = 'gtasl_grana', OLD_CARS = 'gtasl_garagem', VERSION = 2, MOST = 9999999, UNKNOWN_PRICE = 100;
const RESALE = .6, LOST_TO_DAMAGE = .5, FULL_REPAIR = .15, BURNT = 1 << 30, PANELS = 0xFFFFFF, PARTS = [24, 25, 26, 27, 28, 29, 31];
const WRECKED = 1000;
export const STARTING_CASH = 200;

const money = v => Number.isFinite(v) ? Math.max(0, Math.min(MOST, Math.floor(v))) : null;
const carsFrom = list => {
  const cars = new Map();
  for (const c of Array.isArray(list) ? list : []) {
    if (!Number.isInteger(c?.tipo) || c.tipo < 0 || c.tipo > 999 || cars.has(c.tipo)) continue;
    const cor = c.cor & 0xFFFFFF;
    cars.set(c.tipo, { tipo: c.tipo, ka: c.ka >>> 0, kb: c.kb >>> 0, cor, fabrica: Number.isFinite(c.fabrica) ? c.fabrica & 0xFFFFFF : cor, paid: money(c.paid) || UNKNOWN_PRICE, dents: c.dents >>> 0, wear: Math.min(WRECKED, money(c.wear) ?? 0) });
  }
  return [...cars.values()];
};
const panels = dents => Array.from({ length: 8 }, (_, i) => dents >>> i * 3 & 7);
const worstDents = (a, b) => (panels(a).reduce((all, v, i) => all | Math.max(v, panels(b)[i]) << i * 3, 0) | (a | b) & ~PANELS) >>> 0;

export const priceOf = vehicle => Math.max(350, Math.round(vehicle.ficha.v ** 3 * (vehicle.moto ? .03 : vehicle.caminhao ? .25 : .045) / 50) * 50);
export const isWrecked = car => car.wear >= WRECKED || (car.dents & BURNT) !== 0;
export const damageOf = car => isWrecked(car) ? 1 : Math.min(.95, Math.max(car.wear / WRECKED, panels(car.dents).reduce((a, v) => a + v, 0) / 30 + PARTS.filter(b => car.dents >>> b & 1).length * .03));
export const repairCost = car => { const d = damageOf(car); return d ? Math.max(5, Math.ceil(car.paid * FULL_REPAIR * d / 5) * 5) : 0; };
export const resaleOf = car => Math.floor(car.paid * RESALE * (1 - LOST_TO_DAMAGE * damageOf(car)));

export function openEconomy(storage) {
  let unsaved = null, room = '', roomCash = 0, inRoom = false, seen = 0;
  const parsed = k => { try { return JSON.parse(storage().getItem(k)); } catch { return null; } };
  const load = () => {
    if (unsaved) return unsaved;
    const r = parsed(KEY), known = r?.v >= 1 && r.v <= VERSION;
    return { cash: (known ? money(r.cash) : null) ?? money(parsed(OLD_CASH)) ?? STARTING_CASH, cars: carsFrom(known && Array.isArray(r.cars) ? r.cars : parsed(OLD_CARS)) };
  };
  const write = s => {
    try { if (parsed(KEY)?.v > VERSION) return false; storage().setItem(KEY, JSON.stringify({ v: VERSION, ...s })); } catch { return false; }
    unsaved = null;
    for (const [k, v] of [[OLD_CASH, s.cash], [OLD_CARS, s.cars]]) try { storage().setItem(k, JSON.stringify(v)); } catch { }
    return true;
  };
  const keepTrying = s => { if (!write(s)) unsaved = s; };
  const find = tipo => load().cars.find(c => c.tipo === tipo), owns = tipo => !!find(tipo);
  const replace = (cars, car) => cars.map(c => c.tipo === car.tipo ? car : c);
  return {
    KEY, owns, find, cars: () => load().cars, inRoom: () => inRoom,
    report(now) {
      const change = now - seen; seen = now;
      if (inRoom) roomCash = now; else if (change) { const s = load(); keepTrying({ ...s, cash: money(s.cash + change) }); }
    },
    handOver: () => seen = inRoom ? roomCash : load().cash,
    enterRoom(code) { inRoom = true; if (code === room) return false; room = code; roomCash = STARTING_CASH; return true; },
    leaveRoom() { inRoom = false; },
    buy(car, price) {
      if (inRoom) return 'room'; const s = load(); if (owns(car.tipo)) return 'owned'; if (s.cash < price) return 'poor';
      return write({ cash: s.cash - price, cars: carsFrom([{ ...car, paid: price, dents: 0, wear: 0 }, ...s.cars]) }) ? 'bought' : 'unsaved';
    },
    keep({ tipo, ka, kb, cor, fabrica }) { const s = load(), old = find(tipo); if (!old) return false; keepTrying({ ...s, cars: carsFrom([{ ...old, ka, kb, cor, fabrica }, ...s.cars]) }); return true; },
    damage(tipo, dents, wear) {
      const s = load(), old = find(tipo); if (inRoom || !old) return;
      const car = { ...old, dents: worstDents(old.dents, dents), wear: Math.max(old.wear, wear) };
      if (car.dents !== old.dents || car.wear !== old.wear) keepTrying({ ...s, cars: replace(s.cars, car) });
    },
    repair(tipo, price) {
      if (inRoom) return 'room'; const s = load(), old = find(tipo); if (!old) return 'gone'; const cost = repairCost(old);
      if (cost !== price) return 'changed'; if (s.cash < cost) return 'poor';
      return write({ cash: s.cash - cost, cars: replace(s.cars, { ...old, dents: 0, wear: 0 }) }) ? 'repaired' : 'unsaved';
    },
    sell(tipo, price) {
      if (inRoom) return 'room'; const s = load(), old = find(tipo); if (!old) return 'gone'; if (resaleOf(old) !== price) return 'changed';
      return write({ cash: money(s.cash + price), cars: s.cars.filter(c => c !== old && c.tipo !== tipo) }) ? 'sold' : 'unsaved';
    },
  };
}
