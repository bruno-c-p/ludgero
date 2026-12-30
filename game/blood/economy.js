const KEY = 'gtasl_economia', OLD_CASH = 'gtasl_grana', OLD_CARS = 'gtasl_garagem', VERSION = 1, MOST = 9999999;
export const STARTING_CASH = 200;

const money = v => Number.isFinite(v) ? Math.max(0, Math.min(MOST, Math.floor(v))) : null;
const carsFrom = list => {
  const cars = new Map();
  for (const c of Array.isArray(list) ? list : []) {
    if (!Number.isInteger(c?.tipo) || c.tipo < 0 || c.tipo > 999 || cars.has(c.tipo)) continue;
    const cor = c.cor & 0xFFFFFF; cars.set(c.tipo, { tipo: c.tipo, ka: c.ka >>> 0, kb: c.kb >>> 0, cor, fabrica: Number.isFinite(c.fabrica) ? c.fabrica & 0xFFFFFF : cor });
  }
  return [...cars.values()];
};

export const priceOf = vehicle => Math.max(100, Math.round(vehicle.ficha.v ** 2 * (vehicle.moto ? .25 : vehicle.caminhao ? 1.5 : .5) / 50) * 50);

export function openEconomy(storage) {
  let unsaved = null, room = '', roomCash = 0, inRoom = false, seen = 0;
  const parsed = k => { try { return JSON.parse(storage().getItem(k)); } catch { return null; } };
  const load = () => {
    if (unsaved) return unsaved;
    const r = parsed(KEY), known = r?.v === VERSION;
    return { cash: (known ? money(r.cash) : null) ?? money(parsed(OLD_CASH)) ?? STARTING_CASH, cars: carsFrom(known && Array.isArray(r.cars) ? r.cars : parsed(OLD_CARS)) };
  };
  const write = s => {
    try { if (parsed(KEY)?.v > VERSION) return false; storage().setItem(KEY, JSON.stringify({ v: VERSION, ...s })); } catch { return false; }
    unsaved = null;
    for (const [k, v] of [[OLD_CASH, s.cash], [OLD_CARS, s.cars]]) try { storage().setItem(k, JSON.stringify(v)); } catch { }
    return true;
  };
  const keepTrying = s => { if (!write(s)) unsaved = s; };
  const owns = tipo => load().cars.some(c => c.tipo === tipo);
  return {
    KEY, owns, cars: () => load().cars, inRoom: () => inRoom,
    report(now) {
      const change = now - seen; seen = now;
      if (inRoom) roomCash = now; else if (change) { const s = load(); keepTrying({ ...s, cash: money(s.cash + change) }); }
    },
    handOver: () => seen = inRoom ? roomCash : load().cash,
    enterRoom(code) { inRoom = true; if (code === room) return false; room = code; roomCash = STARTING_CASH; return true; },
    leaveRoom() { inRoom = false; },
    buy(car, price) {
      if (inRoom) return 'room'; const s = load(); if (owns(car.tipo)) return 'owned'; if (s.cash < price) return 'poor';
      return write({ cash: s.cash - price, cars: carsFrom([car, ...s.cars]) }) ? 'bought' : 'unsaved';
    },
    keep(car) { if (!owns(car.tipo)) return false; const s = load(); keepTrying({ ...s, cars: carsFrom([car, ...s.cars]) }); return true; },
  };
}
