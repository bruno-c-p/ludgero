import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, anda, g, officers, V } from './cidade.mjs'; import { meu, monta } from './pista.mjs';

const THIN_WALLS = [[70.174, -171.377, -.715], [-29.891, -363.487, .851], [-85.353, -388.136, 2.422], [-65.376, -453.328, -.712], [-143.639, -417.072, -2.304], [-141.529, -109.579, .846], [313.142, -234.276, 2.446], [314.234, -348.045, 1.006]];
const FUSCA = 2, HALF = .78, DT = 1 / 30, step = seconds => { for (let t = 0; t < seconds; t += DT) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, DT); } };
const put = (x, z) => g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z), z), side = ([x, z, a], px, pz) => Math.sign((px - x) * Math.sin(a) + (pz - z) * Math.cos(a)), mine = w => side(w, g.n(GAME.x), g.n(GAME.z));
let car; const at = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i).find(i => V(i, VEHICLE.id) === car);
const drive = () => { if (!car) { monta(FUSCA); car = V(meu(), VEHICLE.id); } for (const s of [1, -1, 1]) { if (!g.n(GAME.onFoot)) return; const i = at(), h = V(i, VEHICLE.heading); put(V(i, VEHICLE.x) + 1.35 * s * Math.cos(h), V(i, VEHICLE.z) - 1.35 * s * Math.sin(h)); step(.1); g.e.jogo_carro(g.j); step(5); } assert.equal(g.n(GAME.onFoot), 0, 'did not get into the car: the case proves nothing'); };
const park = (w, s, gap, turned) => { const d = (HALF + gap) * s; g.e.jogo_poe(g.j, w[0] + Math.sin(w[2]) * d, w[1] + Math.cos(w[2]) * d, w[2] + Math.PI / 2 + (turned ? Math.PI : 0)); step(1); };

for (const speed of [0, 6]) test(`getting out beside a wall ${speed ? 'while rolling' : 'when parked'} never puts the driver behind it`, t => {
  let tried = 0; const crossed = [];
  for (const w of THIN_WALLS) for (const s of [1, -1]) for (const gap of [.15, .35, .55]) for (const turned of [false, true]) {
    drive(); park(w, s, gap, turned); const i = at(), x = V(i, VEHICLE.x), z = V(i, VEHICLE.z); if (side(w, x, z) !== s || V(i, VEHICLE.y) - g.e.jogo_altura(g.j, x, z) > .3) continue;
    if (speed) { g.e.jogo_empurra(g.j, at(), speed); step(DT); } g.e.jogo_carro(g.j); step(2.5); assert.equal(g.n(GAME.onFoot), 1, 'did not get out: the case proves nothing'); tried++; if (mine(w) !== s) crossed.push(`${w} side ${s}, ${gap} m from the wall, ${turned ? 'turned round' : 'forward'}`);
  }
  t.diagnostic(`${tried} exits`); assert.ok(tried > 40, `only ${tried} exits: the case proves nothing`); assert.deepEqual(crossed, []);
});

test('a car on the other side of a wall does not pull the player through it', () => {
  let tried = 0; const crossed = [];
  for (const w of THIN_WALLS.slice(0, 6)) {
    drive(); park(w, 1, 1, false); g.e.jogo_carro(g.j); step(3); if (!g.n(GAME.onFoot)) continue;
    put(w[0] - Math.sin(w[2]) * .8, w[1] - Math.cos(w[2]) * .8); step(.2); if (mine(w) !== -1) continue; g.e.jogo_carro(g.j); let through = false; for (let q = 0; q < 60; q++) { const was = mine(w); step(.1); const d = Math.abs((g.n(GAME.x) - w[0]) * Math.cos(w[2]) - (g.n(GAME.z) - w[1]) * Math.sin(w[2])); if (was === -1 && mine(w) === 1 && d < 1) through = true; if (!g.n(GAME.onFoot)) break; }
    tried++; if (through) crossed.push(`${w}`);
  }
  assert.ok(tried > 3, `only ${tried} tries: the case proves nothing`); assert.deepEqual(crossed, []);
});

test('"Ir pra lá" onto a building puts the player outside it', () => {
  abre(); const inside = [];
  for (const [x, z] of [[70, -240], [-60, -294], [105.3, -141.1], [40, -205], [-150, -430], [150, -300]]) {
    g.vai(0, -300, 0, 15); g.e.jogo_destino(g.j, x, z, 1); g.e.jogo_ir(g.j); g.passo(.05); g.pronto(); const p = [g.n(GAME.x), g.n(GAME.z)]; for (let k = 0; k < 4; k++) g.e.jogo_simula(g.j, .05);
    const d = Math.hypot(g.n(GAME.x) - p[0], g.n(GAME.z) - p[1]); if (d > .1) inside.push(`${x}, ${z}: a wall pushed the player ${d.toFixed(2)} m`);
  }
  assert.deepEqual(inside, []);
});

test('"Ir pra lá" to a shop arrives where the player can use it', t => {
  abre(); if (!g.textos[13]) anda(20); const bad = [], at = () => [g.n(GAME.x), g.n(GAME.y), g.n(GAME.z)], shops = g.textos[13].split('\n').filter(Boolean).map(l => l.split('\t')).map(([x, z, , name], i) => ({ i, x: +x, z: +z, name }));
  for (const s of shops) {
    g.e.jogo_destino(g.j, s.x, s.z, 1); g.e.jogo_ir(g.j); g.passo(.05); g.pronto(); const a = at(); anda(15); const pushed = Math.hypot(g.n(GAME.x) - a[0], g.n(GAME.z) - a[2]), near = g.n(GAME.nearShop);
    g.vai(s.x, s.z, 0, 15); anda(10); const b = at(), blocked = [.4, .8, 1.2, 1.6].filter(up => g.e.jogo_parede(g.j, a[0], a[1] + up, a[2], b[0], b[1] + up, b[2]) < 1);
    const why = [near !== s.i && `out of reach, near shop ${near}`, pushed > .1 && `a wall pushed the player ${pushed.toFixed(2)} m`, Math.hypot(b[0] - s.x, b[2] - s.z) > 1.2 && 'its point is inside something', Math.abs(a[1] - b[1]) > .9 && `${(a[1] - b[1]).toFixed(2)} m above its point`, blocked.length && `something stands between, ${blocked} m up`].filter(Boolean);
    if (why.length) bad.push(`${s.name} at ${s.x}, ${s.z}: ${why.join(', ')}`);
  }
  t.diagnostic(`${shops.length} shops`); assert.ok(shops.length >= 30, `only ${shops.length} shops: the case proves nothing`); assert.deepEqual(bad, []);
});

test('570c4930: no officer is let out of a patrol car through a wall', t => {
  abre(); let out = 0; const crossed = [], PATROL = 512 + FUSCA, AHEAD = 6;
  for (const w of THIN_WALLS) for (const s of [1, -1]) for (const gap of [.1, .3, .5]) {
    g.e.jogo_perdoa(g.j); g.e.jogo_rua_vazia(g.j); const n = [Math.sin(w[2]) * s, Math.cos(w[2]) * s], d = HALF + gap;
    g.vai(w[0] + n[0] * (d + AHEAD), w[1] + n[1] * (d + AHEAD), Math.atan2(-n[0], -n[1]), 15); g.e.jogo_encrenca(g.j);
    for (let k = 0; !g.e.jogo_surge(g.j, PATROL); k++) { assert.ok(k < 600, 'the model did not arrive'); g.passo(DT); }
    const i = g.n(GAME.vehicleCount) - 1, x = V(i, VEHICLE.x), z = V(i, VEHICLE.z), seen = new Set(officers().map(p => p.id));
    for (let q = 0; q < 90 && V(i, VEHICLE.officersInside); q++) { g.passo(DT); for (const p of officers()) if (!seen.has(p.id)) { seen.add(p.id); out++; if (g.e.jogo_walled(g.j, x, z, p.x, p.z)) crossed.push(`${w} side ${s}, ${gap} m from the wall`); } }
  }
  t.diagnostic(`${out} officers`); assert.ok(out > 60, `only ${out} officers: the case proves nothing`); assert.deepEqual(crossed, []);
});
