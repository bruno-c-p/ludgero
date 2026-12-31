import assert from 'node:assert/strict'; import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { abre, anda, g, toca, V } from './cidade.mjs';
export const TRADE = { none: 0, trucker: 1, taxi: 2, tow: 3 }, QUIT = 499, FIRST = 400;
export const working = () => g.n(GAME.workTrade), money = () => g.n(GAME.money), target = () => [g.n(GAME.workX), g.n(GAME.workZ)], vehicle = () => g.n(GAME.workVehicle), notice = () => g.textos[10] || '', card = () => (g.textos[15] || '').split('|');
export const places = () => { if (!g.textos[13]) anda(20); return g.textos[13].split('\n').map(l => l.split('\t')).filter(l => l[2] === '5').map(([x, z, , name]) => ({ x: +x, z: +z, name })); };
export const menu = () => (g.textos[12] || '').split('\n').slice(1).map(l => l.split('\t')).map(([code, name, price]) => ({ code: +code, name, price: +price }));
export const day = { hour: 15 };
export function fresh(options) { const game = abre(options); game.e.jogo_tempo(game.j, 0, 15); return game; }
export function openMenu(place) {
  g.vai(place.x, place.z, 0, day.hour); g.e.jogo_fecha_balcao(g.j); anda(3); for (let k = 0; k < 90; k++) { anda(5); if (g.n(GAME.nearShop) < 0) continue; g.textos[12] = ''; if (!g.n(GAME.shopOpen)) toca(17); anda(4); if (!working() && !g.n(GAME.shopOpen)) continue; if (menu().length) return menu(); } return [];
}
export function choose(place, code) { let offered; for (let k = 0; k < 60; k++) { if (k && code !== QUIT && working()) return offered; const idle = !working(), seen = openMenu(place); if (idle && working()) return seen[0]; offered = seen.find(o => o.code === code); assert.ok(offered, `${place.name} does not offer ${code}: ${JSON.stringify(seen)}`); g.e.jogo_escolhe(g.j, code); anda(3); if (code === QUIT ? !working() : working()) return seen.find(o => o.code === code); anda(30); } assert.fail(`${place.name}: ${notice()}`); }
export function sit() { const i = vehicle(), y = V(i, VEHICLE.heading), out = V(i, VEHICLE.model) >= 52 ? 2.4 : 1.4; if (V(i, VEHICLE.driver) === 1) return; g.e.jogo_enfia(g.j, V(i, VEHICLE.x) + out * Math.cos(y), V(i, VEHICLE.y), V(i, VEHICLE.z) - out * Math.sin(y)); anda(3); g.e.jogo_carro(g.j); for (let k = 0; k < 400 && g.n(GAME.onFoot); k++) anda(1); assert.equal(g.n(GAME.onFoot), 0, 'did not sit at the wheel: the case proves nothing'); assert.equal(V(vehicle(), VEHICLE.driver), 1, `sat in another vehicle, ${vehicle()} is a ${V(vehicle(), VEHICLE.model)} at ${V(vehicle(), VEHICLE.x).toFixed(1)}, ${V(vehicle(), VEHICLE.z).toFixed(1)}: the case proves nothing`); }
export function glide(x, z, stop = 6) {
  g.e.jogo_destino(g.j, x, z, 1); anda(4); const route = [...g.relatos[3] || [], x, z];
  for (let p = 0; p < route.length && working(); p += 2) for (let k = 0; k < 400 && working(); k++) { const i = vehicle(), dx = route[p] - V(i, VEHICLE.x), dz = route[p + 1] - V(i, VEHICLE.z), far = Math.hypot(dx, dz), last = p + 2 >= route.length ? stop : 1; if (far <= last) break; const s = Math.min(16, far - last + .5) / far; g.e.jogo_poe(g.j, V(i, VEHICLE.x) + dx * s, V(i, VEHICLE.z) + dz * s, Math.atan2(dx, dz)); g.e.jogo_empurra(g.j, i, 0); g.e.jogo_estraga(g.j, 0); anda(1); }
}
export const still = seconds => { for (let k = 0; k < seconds * 30; k++) { g.e.jogo_tecla(g.j, 5, 1); anda(1); } g.e.jogo_tecla(g.j, 5, 0); };
export const shake = times => { for (let k = 0; k < times && working(); k++) { const at = [V(vehicle(), VEHICLE.x), V(vehicle(), VEHICLE.z), V(vehicle(), VEHICLE.heading)]; for (let v = 12; v > 0 && working(); v -= .5) { g.e.jogo_poe(g.j, ...at); g.e.jogo_empurra(g.j, vehicle(), v); anda(1); } if (working()) { g.e.jogo_poe(g.j, ...at); g.e.jogo_empurra(g.j, vehicle(), 0); anda(1); } } };
export const joinRoom = () => { g.e.jogo_sala(g.j, 1, 7, 999); g.recado(JSON.stringify({ t: 'ola', i: 2, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 })); anda(5); }, leaveRoom = () => { g.e.jogo_sala(g.j, 0, 0, 0); anda(5); };
