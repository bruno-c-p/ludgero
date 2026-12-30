import { test } from 'node:test'; import assert from 'node:assert/strict'; import { FROTA } from '../../game/js/frota/catalogo.js'; import { le } from './base.mjs'; import { anda, g, V } from './cidade.mjs'; import { comeca, DIREITA, DT, FRENTE, meu, monta, passo, RUA, solta, tecla, TRAS } from './pista.mjs';

// What each vehicle's spec promises on the road. All on flat asphalt, with the keys a player has.
const NAMES = JSON.parse(/const NOMES: \[str; \d+\] = (\[[^\]]+\])/.exec(String(le('blood/jogo/frota.blood')))[1]), id = name => NAMES.indexOf(name), DEG = 180 / Math.PI;
const FOUR_WHEELS = Object.entries(FROTA).filter(([, c]) => c && !c.moto), TRUCKS = FOUR_WHEELS.filter(([, c]) => c.caminhao).map(([k]) => k), drift = m => Math.atan2(m.l, m.f) * DEG;
// Trades the car for another in the same game: opening it again for each of the 59 would take minutes.
function swap(type) {
  solta(); comeca(); g.e.jogo_carro(g.j); for (let k = 0; g.n(7) !== 1; k++) { assert.ok(k < 600, 'did not get out'); anda(1); }
  g.e.jogo_rua_vazia(g.j); g.vai(...RUA); const all = () => Array.from({ length: g.n(14) }, (_, i) => i), before = new Set(all().map(i => V(i, 14))); for (let k = 0; !g.e.jogo_surge(g.j, type); k++) { assert.ok(k < 600, `model ${type} did not arrive`); anda(1); }
  const i = all().find(i => !before.has(V(i, 14)) && V(i, 3) === type), y = V(i, 2); g.vai(V(i, 0) + 1.9 * Math.cos(y), V(i, 1) - 1.9 * Math.sin(y), y); g.e.jogo_carro(g.j); for (let k = 0; g.n(7) !== 0 && k < 900; k++) anda(1); anda(30); assert.ok(meu() >= 0 && V(meu(), 3) === type, `did not sit in ${NAMES[type]}: the case proves nothing`);
}
function brake(kmh) { comeca(kmh / 3.6); tecla(TRAS, 1); let d = 0, m; do { m = passo(); d += Math.hypot(m.dx, m.dz); } while (m.f > .3 && d < 300); return d; }
function corner(kmh, seconds = 4) { comeca(kmh / 3.6); let m = { v: kmh / 3.6 }; tecla(DIREITA, 1); return Array.from({ length: seconds / DT }, () => { tecla(FRENTE, m.v < kmh / 3.6); return m = passo(); }); }
// From rest, throttle and full lock held for 10 s: turns and size of the circle in the last 6.
function donut() { comeca(); tecla(FRENTE, 1); tecla(DIREITA, 1); let x = 0, z = 0, turns = 0; const xs = [], zs = []; for (let i = 0; i < 600; i++) { const m = passo(); x += m.dx; z += m.dz; if (i >= 240) { turns += Math.abs(m.giro) * DT / 6.283; xs.push(x); zs.push(z); } } return { turns, size: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) }; }

test('no two vehicles share a spec', () => {
  const seen = new Map(); for (const [name, { ficha: S }] of Object.entries(FROTA).filter(([, c]) => c)) { const J = S.jeito || {}, key = [S.m + (S.load || 0), J.peso, J.cg, S.v, S.acc, S.grip, S.tw, J.mola, J.freio].join(); assert.ok(!seen.has(key), `${name} drives like ${seen.get(key)}`); seen.set(key, name); }
  for (const [name, { ficha: { dianteira, wb, zf, jeito: J } }] of FOUR_WHEELS) { const front = J.peso ?? 1 - zf / wb; assert.ok(J.cg > 0, `${name} has no height for its weight`); if (dianteira) assert.ok(front > .56, `${name} is front-wheel drive with ${(front * 100).toFixed(0)}% of the weight in front`); }
});
test('Fusca: full lock and full throttle spin it around itself, and front-wheel drive never does', () => {
  monta(id('fusca')); const f = donut(); assert.ok(f.turns > 1.1 && f.size < 9, `turned ${f.turns.toFixed(1)} times in 6 s inside ${f.size.toFixed(0)} m`);
  for (const name of ['onix', 'gol', 'uno']) { swap(id(name)); const o = donut(); assert.ok(o.size > 15, `${name} spun inside ${o.size.toFixed(0)} m`); }
});
test('Fusca: a tap on the steering while launching does not spin it', () => {
  monta(id('fusca')); comeca(); tecla(FRENTE, 1); let peak = 0; for (let i = 0; i < 180; i++) { tecla(DIREITA, i % 60 >= 20 && i % 60 < 28); const m = passo(); if (m.f > 2) peak = Math.max(peak, Math.abs(drift(m))); } assert.ok(peak < 12, `slid to ${peak.toFixed(0)} degrees`);
});
for (const name of ['onix', 'gol', 'uno', 'corolla']) test(`${name}: front-wheel drive runs wide, with the front sliding more than the rear`, () => {
  const { ficha: S } = FROTA[name], front = S.wb * (1 - (S.jeito.peso ?? 1 - S.zf / S.wb)), slip = (m, x, steer) => Math.abs(Math.atan2(m.l + x * m.giro, m.f) - steer) * DEG;
  monta(id(name)); const l = corner(60).slice(-60), mean = f => l.reduce((s, m) => s + f(m), 0) / l.length, ahead = mean(m => slip(m, front, m.volante)), behind = mean(m => slip(m, front - S.wb, 0)); assert.ok(ahead > behind + 4, `front slips ${ahead.toFixed(1)} degrees and rear ${behind.toFixed(1)}`);
});
test('a loaded truck needs more road to stop than an empty tractor, and both more than a small car', () => {
  const [car, tractor, loaded, old] = ['gol', 'actros', 'cargo', 'l1113'].map((name, k) => { if (k) swap(id(name)); else monta(id(name)); return brake(60); }), all = `Gol ${car.toFixed(0)} m, Actros ${tractor.toFixed(0)}, Cargo ${loaded.toFixed(0)}, L-1113 ${old.toFixed(0)}`;
  assert.ok(tractor > car * 1.2 && loaded > tractor * 1.15 && old > tractor * 1.15, all);
});
for (const [kind, names, kmh] of [['cars and pickups', FOUR_WHEELS.map(([k]) => k).filter(k => !TRUCKS.includes(k)), 60], ['trucks', TRUCKS, 40]]) test(`${kind}: none rolls over in a corner at ${kmh} km/h, and none spins`, () => {
  for (const [k, name] of names.entries()) { if (k) swap(id(name)); else monta(id(name)); const l = corner(kmh, 3), lean = Math.max(...l.map(m => Math.abs(m.rola))), slide = Math.max(...l.map(m => Math.abs(drift(m)))); assert.ok(lean < 14, `${name} leaned ${lean.toFixed(1)} degrees`); assert.ok(slide < 25, `${name} slid to ${slide.toFixed(0)} degrees`); assert.equal(V(meu(), 99), 0, `${name} rolled over`); }
});
