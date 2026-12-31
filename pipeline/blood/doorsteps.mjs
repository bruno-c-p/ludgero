import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GAME } from '../../game/js/readouts.js';
import { places } from '../detail/places.mjs';

const ROOT = new URL('../../', import.meta.url); process.env.LUDGERO_WASM ||= fileURLToPath(new URL('game/blood/jogo.wasm', ROOT));
const { abreJogo } = await import('../../tests/propriedades/base.mjs');
const CELL = .5, BLOCKED = -9000, APART = .95;
const read = f => fs.readFileSync(new URL(f, ROOT), 'utf8');
const shops = [...read('blood/jogo/comercio.blood').matchAll(/\(\.(\w+), "([^"]+)", (-?[\d.]+), (-?[\d.]+), ([\d.]+)\)/g)].map(m => ({ kind: { Bar: 'Bar', Loja: 'Shop', Restaurante: 'Restaurant' }[m[1]], name: m[2], x: +m[3], z: +m[4], trade: m[1] }));
const gyms = [...new Map([...read('blood/jogo/treino.blood').matchAll(/Estacao \{ x: (-?[\d.]+), z: (-?[\d.]+),.*?onde: "([^"]+)"/g)].filter(m => m[3] !== 'Academia da praça').map(m => [m[3], { kind: 'Gym', name: m[3], x: +m[1], z: +m[2], trade: 'Academia' }])).values()];
const SCHOOLS = /^(Colégio Evolução|Educandário|Centro de Educação Infantil|CEI |Colégio Estadual|Centro Educacional|EEB São Ludgero|APAE)/, WORKS = /^(nutricol|moldurarte|copobras|grupo copobras|recalplast|ibem)/i;
const named = places().filter(p => SCHOOLS.test(p.name) || WORKS.test(p.name)).map(p => ({ kind: SCHOOLS.test(p.name) ? 'School' : 'Works', name: p.name, x: p.x, z: p.z }));

const g = abreJogo({ traffic: false }); g.e.jogo_estado(g.j, 1); g.e.jogo_rua_vazia(g.j);
const all = JSON.parse(read('game/blood/mundo.json')).roads, ON_FOOT = ['footway', 'steps', 'path', 'pedestrian', 'track'], city = all.filter(r => r[3] && ![...ON_FOOT, 'service', 'unknown'].includes(r[0])), rural = all.filter(r => !ON_FOOT.includes(r[0]) && !r[4]);
const WET = 6, ASPHALT = s => s >= 1 && s <= 3;

function sidewalks(x, z, reach, roads = city) {
  const out = [];
  for (const [, width, , , bridge, , p] of roads) {
    let length = 0; for (let k = 2; k < p.length; k += 2) length += Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]);
    if (bridge || length < 9) continue;
    for (let k = 2, at = 0; k < p.length; k += 2) {
      const [ax, az, bx, bz] = p.slice(k - 2, k + 2), l = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / l, tz = (bz - az) / l;
      for (let d = .25; d < l; d += .5) for (const side of [1, -1]) {
        if (at + d < 3 || at + d > length - 3) continue;
        const o = (width / 2 + 1.15) * side, sx = ax + tx * d - tz * o, sz = az + tz * d + tx * o, far = Math.hypot(sx - x, sz - z);
        if (far < reach) out.push({ x: sx, z: sz, far });
      }
      at += l;
    }
  }
  return out.sort((a, b) => a.far - b.far);
}
const floor = (x, z) => { g.vai(x, z, 0, 15); return g.n(GAME.bodyY); };
const walk = (a, b) => { const y = g.e.jogo_walk(g.j, a.x, a.y, a.z, b.x, b.z); return y === BLOCKED ? null : { x: b.x, z: b.z, y }; };
function push(l, c) { l.push(c); for (let i = l.length - 1; i > 0;) { const p = i - 1 >> 1; if (l[p].cost <= l[i].cost) break; [l[p], l[i]] = [l[i], l[p]]; i = p; } }
function pop(l) { const top = l[0], last = l.pop(); if (l.length) { l[0] = last; for (let i = 0; ;) { let k = i * 2 + 1; if (k >= l.length) break; if (k + 1 < l.length && l[k + 1].cost < l[k].cost) k++; if (l[k].cost >= l[i].cost) break; [l[k], l[i]] = [l[i], l[k]]; i = k; } } return top; }
function spread(from, reach, done) {
  const seen = new Map([['0,0', { x: from.x, y: from.y, z: from.z, i: 0, k: 0, cost: 0, up: null }]]), open = [seen.get('0,0')];
  while (open.length) {
    const c = pop(open); if (c.closed) continue; c.closed = true; if (done(c)) return { end: c, seen };
    for (const [di, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const i = c.i + di, k = c.k + dk, id = `${i},${k}`, x = from.x + i * CELL, z = from.z + k * CELL, known = seen.get(id), surface = g.e.jogo_piso(g.j, x, z);
      if (known?.closed || Math.hypot(x - from.x, z - from.z) > reach || surface === WET) continue;
      const cost = c.cost + Math.hypot(di, dk) * CELL * (ASPHALT(surface) ? 6 : 1); if (known && known.cost <= cost) continue;
      const n = walk(c, { x, z }); if (!n || (c.up && !walk(n, c))) continue;
      const cell = { ...n, i, k, cost, up: c }; seen.set(id, cell); push(open, cell);
    }
  }
  return { end: null, seen };
}
const chain = c => { const l = []; for (; c; c = c.up) l.push(c); return l; };
function straighten(l) {
  const out = [l[0]];
  for (let at = 0; at < l.length - 1;) { let to = at + 1, y = l[at]; for (let k = l.length - 1; k > at + 1; k--) if (walk(l[at], l[k]) && walk(l[k], l[at])) { to = k; break; } out.push(l[to]); at = to; }
  return out;
}

const OUT = [.6963, -.7178], ACROSS = [.7178, .6963], before = (out, across) => ({ x: 15.83 + OUT[0] * out + ACROSS[0] * across, z: -5.4 + OUT[1] * out + ACROSS[1] * across });
const MEETINGS = [
  { kind: 'Steps', name: 'Escadaria da Igreja Matriz', ...before(9, 4), groups: [[5, 4], [5, -4], [6, 8], [6, -8], [9, 3.5], [9, -3.5], [10, 7.5], [10, -7.5], [13, 5], [13, -5]].map(g => before(...g)) },
  { kind: 'Forecourt', name: 'Pátio da Igreja Matriz', ...before(21, 4), groups: [[17, 5], [17, -6], [20, 10], [20, -10], [23, 5.5], [23, -4], [26, 11], [26, -8], [19, 1], [28, 7]].map(g => before(...g)) },
  { kind: 'Playground', name: 'Parquinho da praça', from: [[-9, -61], [-12, -70], [-20, -70], [-28, -64], [-34, -58], [-4, -55], [-3, -66], [-30, -48], [-24, -44], [-16, -48], [-8, -46]] },
];
const doors = [], left = [];
const ring = (from, c, n) => { const out = []; for (let k = 0; k < 3; k++) { const a = n * 1.7 + k * 2.094, to = walk(from, { x: c.x + Math.sin(a) * .72, z: c.z + Math.cos(a) * .72 }); if (to && walk(to, from)) out.push(to); } return out.length === 3 ? out : null; };
function openGround(x, z) { const from = { x, z, y: floor(x, z) }, groups = []; for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) { const c = { x: x + (a - 4) * 2, z: z + (b - 4) * 2 }; if (Math.hypot(c.x - x, c.z - z) > 7.5 || Math.hypot(c.x - x, c.z - z) < 1.5 || groups.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 2.6) || ASPHALT(g.e.jogo_piso(g.j, c.x, c.z))) continue; if (ring(from, c, groups.length)) groups.push(c); } return { x, z, groups: groups.slice(0, 6) }; }
for (const m of MEETINGS) {
  if (m.from) Object.assign(m, m.from.map(([x, z]) => openGround(x, z)).sort((a, b) => b.groups.length - a.groups.length)[0]);
  const from = { x: m.x, z: m.z, y: floor(m.x, m.z) }, near = sidewalks(m.x, m.z, 75); let goal = null; const { end } = spread(from, 75, c => { goal = near.find(s => Math.hypot(s.x - c.x, s.z - c.z) < .4 && walk(c, s) && walk({ ...s, y: c.y }, c)); return !!goal; });
  if (!end) { left.push(`${m.name}: no way from the street`); continue; } const line = straighten([{ x: goal.x, z: goal.z, y: g.e.jogo_altura(g.j, goal.x, goal.z) }, ...chain(end)]), spots = [];
  for (const [n, c] of m.groups.entries()) spots.push(...ring(from, c, n) ?? []);
  doors.push({ ...m, line, spots, far: false });
}
for (const p of [...shops, ...gyms, ...named]) {
  const inside = !p.trade; let from = { x: p.x, z: p.z, y: floor(p.x, p.z) }, path;
  const reach = 75; let near = sidewalks(p.x, p.z, reach); const far = !near.length && inside; if (far) near = sidewalks(p.x, p.z, 90, rural); if (!near.length) { left.push(`${p.name}: no street within ${reach} m`); continue; }
  if (inside) {
    const s = near[0]; from = { x: s.x, z: s.z, y: g.e.jogo_altura(g.j, s.x, s.z) }; const { seen } = spread(from, 12, () => false);
    const cells = [...seen.values()].filter(c => c.closed && ![1, 2, 3].includes(g.e.jogo_piso(g.j, c.x, c.z))), best = cells.sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) + a.cost * .3 - Math.hypot(b.x - p.x, b.z - p.z) - b.cost * .3)[0];
    if (!best) { left.push(`${p.name}: nowhere to stand by the street`); continue; } path = chain(best).reverse();
  } else {
    let goal = null; const { end } = spread(from, reach, c => { goal = near.find(s => Math.hypot(s.x - c.x, s.z - c.z) < .4 && walk(c, s) && walk({ ...s, y: c.y }, c)); return !!goal; });
    if (!end) { left.push(`${p.name}: no way from the street to the door`); continue; } path = [{ x: goal.x, z: goal.z, y: g.e.jogo_altura(g.j, goal.x, goal.z) }, ...chain(end)];
  }
  if (path.length > 2 && !walk(path.at(-2), path.at(-1))) path.pop();
  const line = straighten(path), door = line.at(-1);
  const inTheWay = c => { for (let k = 1; k < line.length; k++) { const a = line[k - 1], b = line[k], ux = b.x - a.x, uz = b.z - a.z, t = Math.max(0, Math.min(1, ((c.x - a.x) * ux + (c.z - a.z) * uz) / Math.max(1e-6, ux * ux + uz * uz))); if (Math.hypot(a.x + ux * t - c.x, a.z + uz * t - c.z) < .5) return true; } return false; };
  const LINE = p.kind === 'Shop' || p.kind === 'Restaurant', want = { School: 10, Works: 6, Bar: 7, Gym: 3 }[p.kind] ?? 5, spots = LINE ? [door] : [], apart = LINE ? .9 : APART, gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const free = [...spread(door, p.kind === 'School' ? 9 : 6.5, () => false).seen.values()].filter(c => c.closed && c.cost > .6 && ![1, 2, 3].includes(g.e.jogo_piso(g.j, c.x, c.z)) && !inTheWay(c)), fits = (from, c) => spots.every(s => gap(s, c) >= apart) && walk(from, c) && walk(c, from);
  if (LINE) for (let k = 1; k < want; k++) { const last = spots.at(-1), next = free.filter(c => gap(c, last) >= .9 && gap(c, last) <= 1.45 && fits(last, c)).sort((a, b) => gap(a, last) - gap(a, door) * .6 - gap(b, last) + gap(b, door) * .6)[0]; if (!next) break; spots.push(next); }
  else for (const c of free.sort((a, b) => Math.abs(a.cost - 1.8) - Math.abs(b.cost - 1.8))) if (spots.length < want && fits(door, c)) spots.push(c);
  doors.push({ ...p, line, spots, far });
}

const n = v => { const s = (Math.round(v * 100) / 100).toString(); return s.includes('.') ? s : s + '.0'; }, points = [], entries = [];
for (const d of doors) {
  const steps = points.length; points.push(...d.line); const spots = points.length; points.push(...d.spots);
  entries.push(`    Door { kind: .${d.kind}, name: "${d.name}", hours: ${d.trade ? `.Some(.${d.trade})` : '.None'}, steps: ${steps}, long: ${d.line.length}, spots: ${spots}, room: ${d.spots.length}, rural: ${d.far} },`);
}
const works = named.filter(p => p.kind === 'Works'), rows = []; for (let k = 0; k < points.length; k += 5) rows.push('    ' + points.slice(k, k + 5).map(p => `(${n(p.x)}, ${n(p.z)}, ${n(p.y)})`).join(', ') + ',');
fs.writeFileSync(new URL('blood/jogo/doorsteps.blood', ROOT), `namespace jogo\n\npub const DOORS: [Door; ${doors.length}] = [\n${entries.join('\n')}\n]\n\npub const STEPS: [(f32, f32, f32); ${points.length}] = [\n${rows.join('\n')}\n]\n\npub const WORKS: [(f32, f32); ${works.length}] = [${works.map(p => `(${n(p.x)}, ${n(p.z)})`).join(', ')}]\n`);
for (const d of doors) console.log(d.kind.padEnd(11), d.name.padEnd(30), `${d.line.length} points, ${Math.hypot(d.line[0].x - d.line.at(-1).x, d.line[0].z - d.line.at(-1).z).toFixed(1)} m from the street, room for ${d.spots.length}`);
for (const l of left) console.log('left out:', l);
