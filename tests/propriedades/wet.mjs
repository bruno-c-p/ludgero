import { GAME, VEHICLE } from '../../game/js/readouts.js';
import assert from 'node:assert/strict'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { le } from './base.mjs'; import { anda, g, V } from './cidade.mjs'; import { DIREITA, DT, FRENTE, MAO, meu, monta, passo, RUA, solta, tecla, TRAS } from './pista.mjs';

export const NAMES = JSON.parse(/const NOMES: \[str; \d+\] = (\[[^\]]+\])/.exec(String(le('blood/jogo/frota.blood')))[1]), id = name => NAMES.indexOf(name), DIRT = [1127.5, 154.55, 2.971];
export const isMoto = name => !FROTA[name] || !!FROTA[name].moto;
export function rain(on, seconds, game = g) { for (let t = 0; t < seconds; t += .05) { game.e.jogo_tempo(game.j, +on, -1); game.e.jogo_perdoa(game.j); game.e.jogo_simula(game.j, .05); } }
export function weather(on) { while (g.n(GAME.wetness) !== +on) { rain(on, 4); g.e.jogo_rua_vazia(g.j); } g.e.jogo_tempo(g.j, +on, -1); }
export function ride(name, spot = RUA) {
  const type = id(name); assert.ok(type >= 0, `${name} is not a vehicle`); if (!g || meu() < 0) return monta(type, spot);
  goTo(spot); start(0, spot); g.e.jogo_carro(g.j); for (let k = 0; g.n(GAME.onFoot) !== 1; k++) { assert.ok(k < 600, 'did not get out'); anda(1); }
  g.e.jogo_rua_vazia(g.j); g.vai(...spot); const all = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), before = new Set(all().map(i => V(i, VEHICLE.id)));
  for (let k = 0; !g.e.jogo_surge(g.j, type); k++) { assert.ok(k < 600, `${name} did not arrive`); anda(1); }
  const i = all().find(i => !before.has(V(i, VEHICLE.id)) && V(i, VEHICLE.model) === type), y = V(i, VEHICLE.heading); g.vai(V(i, VEHICLE.x) + 1.9 * Math.cos(y), V(i, VEHICLE.z) - 1.9 * Math.sin(y), y); g.e.jogo_carro(g.j);
  for (let k = 0; g.n(GAME.onFoot) !== 0 && k < 900; k++) anda(1); anda(30); assert.ok(meu() >= 0 && V(meu(), VEHICLE.model) === type, `did not sit in ${name}: the case proves nothing`);
}
export function goTo(spot) { solta(); g.e.jogo_poe(g.j, ...spot); g.e.jogo_empurra(g.j, meu(), 0); for (let k = 0; k < 20 || g.n(GAME.placeReady) !== 1; k++) { assert.ok(k < 900, 'the place did not load'); g.e.jogo_poe(g.j, ...spot); g.e.jogo_empurra(g.j, meu(), 0); anda(1); } g.e.jogo_rua_vazia(g.j); assert.ok(meu() >= 0, 'lost the vehicle on the way'); }
export function start(v, spot) { solta(); tecla(MAO, 1); g.e.jogo_poe(g.j, ...spot); g.e.jogo_empurra(g.j, meu(), 0); for (let k = 0; k < 90; k++) passo(spot); tecla(MAO, 0); g.e.jogo_poe(g.j, ...spot); g.e.jogo_empurra(g.j, meu(), v); }
export function brake(kmh, spot = RUA) { start(kmh / 3.6, spot); tecla(TRAS, 1); let d = 0, m; do { m = passo(spot); d += Math.hypot(m.dx, m.dz); } while (m.f > .3 && d < 600); solta(); return d; }
export function corner(kmh, spot = RUA) {
  start(kmh / 3.6, spot); tecla(DIREITA, 1); let m = { v: kmh / 3.6 }, slide = 0; const last = [];
  for (let i = 0; i < 240; i++) { tecla(FRENTE, m.v < kmh / 3.6); m = passo(spot); slide = Math.max(slide, Math.abs(m.escorrega)); if (i >= 180) last.push(m); }
  solta(); return { g: last.reduce((s, m) => s + m.v * Math.abs(m.giro), 0) / last.length / 9.8, v: last.at(-1).v * 3.6, slide };
}
export function launch(seconds, spot = RUA) { start(0, spot); tecla(FRENTE, 1); let m; for (let i = 0; i < seconds / DT; i++) m = passo(spot); solta(); return m.v * 3.6; }
