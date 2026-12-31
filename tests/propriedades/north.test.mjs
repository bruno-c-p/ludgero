import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, le } from './base.mjs'; import { abre, g, V } from './cidade.mjs'; import { ESQUERDA, DIREITA, FRENTE, TRAS, meu, monta, solta, tecla } from './pista.mjs';

const TOWN_EDGE = -3196, WORLD_EDGE = -5244, FUSCA = 2, DT = 1 / 30, json = f => JSON.parse(le('game/blood/' + f)), town = json('mundo.json'), north = json('north/world.json'), roads = [...town.roads, ...north.roads];
const TOWN = [2514, -3036], AVENUE = [1335, -5202], isNorth = u => /north\/|^chao\/-/.test(u);

function route(from, to) {
  const nodes = [], id = ([x, z]) => { let k = nodes.findIndex(n => Math.hypot(n.x - x, n.z - z) < 1.5); if (k < 0) { k = nodes.length; nodes.push({ x, z, out: [] }); } return nodes[k]; };
  for (const r of roads) { if (!/primary|secondary|tertiary|residential/.test(r[0]) || Math.min(r[6][1], r[6].at(-1)) > -2400) continue; const p = []; for (let i = 0; i < r[6].length; i += 2) p.push([r[6][i], r[6][i + 1]]); const len = p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), a = id(p[0]), b = id(p.at(-1)), cost = len * (/primary|secondary/.test(r[0]) ? 1 : 4); a.out.push([b, cost, p]); b.out.push([a, cost, p.toReversed()]); }
  const near = ([x, z]) => nodes.filter(n => n.out.length).reduce((a, n) => Math.hypot(n.x - x, n.z - z) < Math.hypot(a.x - x, a.z - z) ? n : a), start = near(from), end = near(to), best = new Map([[start, 0]]), came = new Map(), open = new Set([start]);
  while (open.size) { const n = [...open].reduce((a, b) => best.get(a) < best.get(b) ? a : b); if (n === end) break; open.delete(n); for (const [m, cost, p] of n.out) { const c = best.get(n) + cost; if (c < (best.get(m) ?? Infinity)) { best.set(m, c); came.set(m, [n, p]); open.add(m); } } }
  const l = []; for (let n = end; n !== start; n = came.get(n)[0]) { assert.ok(came.has(n), 'no road joins the two ends'); l.unshift(...came.get(n)[1]); } return l;
}

function drive(way) {
  const [a, b] = way; monta(FUSCA); solta(); g.e.jogo_poe(g.j, a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1])); let k = 1, still = 0, worst = 0, seconds = 0, y0 = null; const seen = { off: 0, min: Infinity, max: -Infinity, frames: 0 };
  for (; k < way.length && seconds < 420; seconds += DT) {
    g.e.jogo_perdoa(g.j); g.passo(DT); const i = meu(); assert.ok(i >= 0, 'the driver left the car'); const x = V(i, VEHICLE.x), z = V(i, VEHICLE.z), y = V(i, VEHICLE.y), yaw = V(i, VEHICLE.heading), v = V(i, VEHICLE.forwardSpeed);
    while (k < way.length && Math.hypot(way[k][0] - x, way[k][1] - z) < 9) k++; if (k === way.length) break;
    let t = 0; const [p, q] = [way[k - 1], way[k]], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, along = Math.max(0, Math.min(L, ((x - p[0]) * (q[0] - p[0]) + (z - p[1]) * (q[1] - p[1])) / L)), ahead = 7 + Math.abs(v) * .55; t = Math.min(1, (along + ahead) / L);
    const aim = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], turn = Math.atan2(Math.sin(Math.atan2(aim[0] - x, aim[1] - z) - yaw), Math.cos(Math.atan2(aim[0] - x, aim[1] - z) - yaw)), top = Math.abs(turn) > .3 ? 6 : 17;
    tecla(ESQUERDA, turn > .035); tecla(DIREITA, turn < -.035); tecla(FRENTE, v < top); tecla(TRAS, v > top + 4);
    if (y0 !== null) worst = Math.max(worst, Math.abs(y - y0)); y0 = y; still = Math.abs(v) < .4 ? still + DT : 0; assert.ok(still < 25, `stopped at (${x.toFixed(0)}, ${z.toFixed(0)}), point ${k} of ${way.length}`);
    seen.frames++; seen.min = Math.min(seen.min, z); seen.max = Math.max(seen.max, z); seen.off = Math.max(seen.off, Math.abs((x - p[0]) * (q[1] - p[1]) - (z - p[1]) * (q[0] - p[0])) / L);
  }
  solta(); assert.equal(k, way.length, `only got to point ${k} of ${way.length}`); return { ...seen, worst, seconds };
}

test('nothing of the north is asked for by someone who stays in town, and all of it is on the way to the old edge', () => {
  const asked = []; const game = abreJogo({ troca: (u, d) => { asked.push(u); return d; } }); game.e.jogo_estado(game.j, 1); for (let i = 0; i < 60; i++) game.passo(1 / 30);
  assert.deepEqual(asked.filter(isNorth), []); assert.ok(!game.photos.some(isNorth)); for (const z of [-900, -1100]) { game.vai(2204, z, 0); for (let i = 0; i < 30; i++) game.passo(1 / 30); } assert.deepEqual(asked.filter(isNorth), []);
  game.vai(2620, -2580, 0); for (let i = 0; i < 90; i++) game.passo(1 / 30); for (const f of ['north/world.json', 'north/coarse.bin', 'north/curbs.bin', 'north/pavement.bin']) assert.equal(asked.filter(u => u === f).length, 1, f);
  assert.ok(asked.some(u => /^chao\/-/.test(u)), 'the ground of the north did not come'); assert.equal(asked.filter(u => u === 'north/world.json').length, 1);
});

test('a jump in the north of the town does not wait for the whole woods mask, which only draws, and the strip opens without it', () => {
  const game = abreJogo({ hold: u => /data\/mask\.webp/.test(u) }); game.e.jogo_estado(game.j, 1); for (const z of [-2580, -3900]) { game.vai(z < -3000 ? 2310 : 2620, z, 0); assert.equal(game.n(GAME.placeReady), 1); }
  assert.equal(game.n(GAME.wholeMask), 0, 'the mask was not held: this case proves nothing'); game.holdFiles(null); for (let i = 0; i < 10 && !game.n(GAME.wholeMask); i++) game.passo(); assert.equal(game.n(GAME.wholeMask), 1); for (let i = 0; i < 5; i++) game.passo();
});

test('the roads of the north go on from the ones of the town, without a new number for any of them', () => {
  const ends = l => l.flatMap(r => [r[6].slice(0, 2), r[6].slice(-2)]), cut = ends(town.roads).filter(p => Math.abs(p[1] - TOWN_EDGE - 20) < .5); assert.ok(cut.length >= 13);
  for (const p of cut) assert.ok(ends(north.roads).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5), `the road that ends at ${p} stops there`);
  for (const r of north.roads) assert.ok(Math.max(...r[6].filter((_, i) => i % 2)) <= TOWN_EDGE + 20.5);
});

for (const [name, from, to] of [['out to Avenida Felipe Schmidt', TOWN, AVENUE], ['back to São Ludgero', AVENUE, TOWN]]) test(`a car drives the corridor ${name}`, t => {
  const r = drive(route(from, to)); t.diagnostic(`${r.seconds.toFixed(0)} s, z from ${r.max.toFixed(0)} to ${r.min.toFixed(0)}, at most ${r.off.toFixed(1)} m from the line, ${r.worst.toFixed(2)} m of height in one frame`);
  assert.ok(r.max > -3060 && r.min < -5150, 'did not cover the corridor'); assert.ok(r.worst < 1.2, `the car dropped or jumped ${r.worst.toFixed(1)} m in one frame`); assert.ok(r.off < 25, `strayed ${r.off.toFixed(0)} m from the road`);
});

test('a car whose axle leaves the road over a crest at full speed keeps a place and a speed', () => {
  monta(FUSCA); for (const off of [0, .5, 1, 1.5]) for (const v of [36, 37, 40]) {
    g.e.jogo_poe(g.j, 2307.44 + off, -3890, -2.9073); g.e.jogo_empurra(g.j, meu(), v); solta(); tecla(FRENTE, 1);
    for (let i = 0; i < 150; i++) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, 1 / 120); const at = [VEHICLE.x, VEHICLE.y, VEHICLE.z, VEHICLE.heading, VEHICLE.forwardSpeed].map(k => V(meu(), k)); assert.ok(at.every(Number.isFinite), `at ${v} m/s, step ${i}: ${at}`); }
  }
  solta();
});

test('nobody falls out at the new edge', () => {
  monta(FUSCA); g.e.jogo_poe(g.j, 1290, WORLD_EDGE + 60, Math.PI); solta(); tecla(FRENTE, 1); for (let i = 0; i < 300; i++) { g.e.jogo_perdoa(g.j); g.passo(DT); } solta();
  const z = V(meu(), VEHICLE.z), y = V(meu(), VEHICLE.y); assert.ok(z >= WORLD_EDGE + 39 && y > 20 && y < 300, `(z ${z}, y ${y})`);
});
