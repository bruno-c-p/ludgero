import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { pack, unpack } from './pack.mjs'; import { heightAt, floorAt, X0, Z0 } from './ground.mjs'; import { readWalls } from './blood/drawn_solids.mjs'; import { triangles as drawnIn, withoutDetail } from './detail/block_file.mjs';

const Q = new URL('../game/arv/q/', import.meta.url), surface = gunzipSync(readFileSync(new URL('../game/data/surf.bin', import.meta.url)));
const wet = (x, z) => surface[Math.floor(z - Z0) * 8192 + Math.floor(x - X0)] === 6;
const PLINTH = 1, STOREY = 2, LEDGE = .16, OUT = .04, GRID = 50, STEP = 1, SINK = .4, SHED = 30;
const PLASTER = 4, BLOCK = 5, BRICK = 6, CONCRETE = 12, WOOD = 13, SHUTTER = 17, PLAIN = 24, STONE = 30, GLASS = 34;
const FACING = [[STONE, 0x8f8679], [PLASTER, 0], [BRICK, 0xa87a62], [BLOCK, 0xa9a59b], [PLASTER, 0], [STONE, 0x7f7a70]], UNDERFLOOR = [[BLOCK, 0x9a968c], [BRICK, 0x9b6f59], [STONE, 0x7f786c]];
const DARK = 120, TALLEST_SKIRT = .45, WINDOWS = [[1.1, .9], [.9, .6]], TERRACE = 1.5, STAIR = 1.1, RISER = .18, TREAD = .28, RAIL = .95, GARAGE = [2.6, 2.1], DOOR = [.9, 2.05];
const DOORS = [0x5b3a28, 0x3f5e4a, 0x35506e, 0x7a4a38], SHUTTERS = [0x5c4c3c, 0x8b8f91, 0xb9b3a4, 0x4f5f52];

const linear = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const stored = (hex, shade = 1) => [16, 8, 0].map(s => Math.round(255 * Math.sqrt(linear((hex >> s & 255) / 255) * shade)));
const hash = (x, z, k) => { let h = Math.imul(Math.round(x * 10), 374761393) ^ Math.imul(Math.round(z * 10), 668265263) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return (h ^ h >>> 16) >>> 0; };

class Mesh {
  constructor() { this.P = []; this.N = []; this.U = []; this.C = []; this.K = []; this.I = []; this.T = []; this.rows = new Map(); }
  kind(row) { const k = row.join(); if (!this.rows.has(k)) { this.rows.set(k, this.T.length); this.T.push(row); } return this.rows.get(k); }
  quad(points, normal, uv, color, row) { const v = this.P.length, k = this.kind(row); points.forEach((p, i) => { this.P.push(p.map(v => Math.round(v * GRID) / GRID)); this.N.push(normal); this.U.push(row[0] === PLAIN ? [0, 0] : uv[i].map(v => Math.round(v * 16) / 16)); this.C.push(color); this.K.push(k); }); this.I.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  save(append) {
    const n = this.P.length, low = [0, 1, 2].map(k => Math.floor(Math.min(...this.P.map(p => p[k])))), e = [0, 1, 2].map(k => Math.max(1e-4, Math.max(...this.P.map(p => p[k])) - low[k])), plane = (T, width, f) => { const a = new T(n * width); for (let c = 0; c < width; c++) for (let i = 0; i < n; i++) a[i + c * n] = f(i, c); return append(a); };
    if (Math.max(...e) < 65) e.fill(65.535);
    return { base: 1, n, t: this.I.length, m: low, e, T: this.T, p: plane(Uint16Array, 3, (i, c) => Math.round((this.P[i][c] - low[c]) / e[c] * 65535)), N: plane(Int8Array, 3, (i, c) => Math.round(this.N[i][c] * 127)), c: plane(Uint8Array, 3, (i, c) => this.C[i][c]), u: plane(Int16Array, 2, (i, c) => Math.round(Math.max(-127, Math.min(127, this.U[i][c])) * 256)), k: plane(Uint16Array, 1, i => this.K[i]), i: append(Uint16Array.from(this.I)) };
  }
}

const isWall = s => s[5] > 1.5 && s[4] < .5 && s[1] - s[0] > 1 && s[3] - s[2] > 1;
const FACES = { a: s => ({ at: [s[0], s[3]], d: [1, 0], n: [0, 1], w: s[1] - s[0] }), d: s => ({ at: [s[1], s[3]], d: [0, -1], n: [1, 0], w: s[3] - s[2] }), f: s => ({ at: [s[1], s[2]], d: [-1, 0], n: [0, -1], w: s[1] - s[0] }), e: s => ({ at: [s[0], s[2]], d: [0, 1], n: [-1, 0], w: s[3] - s[2] }) };
const inside = (s, x, z, r) => x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r;

function outsideParts(b, o, J, q, walls) {
  const out = [];
  for (const g of q.malhas) { if (g.base || g.M || g.de !== undefined) continue; for (let i = 0; i < g.n; i++) { const [x, y, z] = [0, 1, 2].map(k => g.m[k] + b.readUInt16LE(o + g.p + (i + g.n * k) * 2) / 65535 * g.e[k]); if (y < .1 && y > -9 && !walls.some(s => inside(s, x, z, .13))) out.push([x, z]); } }
  return out;
}

function relight(b, o, J, q, append, uses) {
  let changed = 0; const [kind, hex] = UNDERFLOOR[hash(...q.a, 3) % UNDERFLOOR.length], color = stored(hex, .55);
  for (const g of q.malhas) {
    if (g.base || g.M || g.de !== undefined) continue; const dark = g.T.map(t => Math.round(t[0]) === PLAIN); if (!dark.includes(true)) continue;
    const u16 = (at, i) => b.readUInt16LE(o + at + i * 2), quads = [];
    for (let i = 0; i + 3 < g.n; i += 4) { const y = k => g.m[1] + u16(g.p, k + g.n) / 65535 * g.e[1], v = [i, i + 1, i + 2, i + 3]; if (v.every(k => dark[u16(g.k, k)] && y(k) <= TALLEST_SKIRT && b[o + g.c + k] + b[o + g.c + k + g.n] + b[o + g.c + k + g.n * 2] < DARK) && Math.min(...v.map(y)) < -.2) quads.push(v); }
    if (!quads.length) continue;
    const c = Uint8Array.from(b.subarray(o + g.c, o + g.c + g.n * 3)), k = Uint16Array.from({ length: g.n }, (_, i) => u16(g.k, i)), u = Int16Array.from({ length: g.n * 2 }, (_, i) => b.readInt16LE(o + g.u + i * 2)), P = (i, a) => g.m[a] + u16(g.p, i + g.n * a) / 65535 * g.e[a];
    for (const v of quads) for (const i of v) { k[i] = g.T.length; color.forEach((w, a) => { c[i + g.n * a] = w; }); u[i] = Math.round(256 * Math.hypot(P(i, 0) - P(v[0], 0), P(i, 2) - P(v[0], 2))); u[i + g.n] = Math.round(256 * P(i, 1)); }
    g.T.push([kind, 0, 9, 99]);
    for (const [name, a] of [['c', c], ['k', k], ['u', u]]) if (uses.get(name + g[name]) === 1) Buffer.from(a.buffer, a.byteOffset, a.byteLength).copy(b, o + g[name]); else g[name] = append(a);
    q.skirt = Math.max(q.skirt || 0, ...quads.flat().map(i => Math.round(P(i, 1) * 100) / 100)); changed++;
  }
  return changed;
}

function treads({ x, z, way }, [x0, x1], drop) {
  const steps = [], [dx, dz] = way, first = dx ? 1.1 : TREAD; let at = 0, y = dx ? 0 : -RISER;
  for (let i = 0; i < 60; i++) {
    const deep = i ? TREAD : first, p = at, q = at + deep, box = dx ? [Math.min(x + dx * p, x + dx * q), Math.max(x + dx * p, x + dx * q), z, z + STAIR] : [x, x + STAIR, z + p, z + q], [mx, mz] = [(box[0] + box[1]) / 2, (box[2] + box[3]) / 2]; if (i && y < -drop(mx, mz) + .1) break;
    if (box[0] < x0 - 9 || box[1] > x1 + 9 || at > 14) return { steps, lands: false };
    steps.push({ box, y, low: -Math.max(...[[0, 2], [0, 3], [1, 2], [1, 3]].map(([u, v]) => drop(box[u], box[v]))) - SINK }); at = q; y -= RISER;
  }
  const last = steps.at(-1), foot = last.box.map((v, k) => v + (k < 2 ? dx : dz) * .75), gap = last.y + drop((foot[0] + foot[1]) / 2, (foot[2] + foot[3]) / 2); return { steps, foot: { box: foot, y: last.y - gap, low: 0 }, lands: gap < .4 && gap > -.5 };
}
function drawnNear(block, b, o, q, world, floor, [x0, x1, , z1]) {
  const e = q.b[0] - q.a[0], s = q.b[1] - q.a[1], l = Math.hypot(e, s) || 1, inside = (X, Z) => { const x = X - q.a[0], z = Z - q.a[1]; return [(x * e + z * s) / l, (z * e - x * s) / l]; }, out = [];
  for (const w of block.obras) for (const { points, kind } of drawnIn({ head: block, body: b.subarray(o) }, { ...w, malhas: w.malhas.filter(g => !g.base && !g.detail) })) {
    if (kind === 23 || kind === 32) continue; const f = w === q ? null : frameOf(w), y0 = w === q ? 0 : w.cola ? null : floorAt(w.a, w.b, w.D, w.alt) - floor;
    const P = points.map(p => { if (!f) return p; const X = w.a[0] + f[0] * p[0] - f[1] * p[2], Z = w.a[1] + f[1] * p[0] + f[0] * p[2]; const [u, v] = inside(X, Z); return [u, p[1] + (y0 ?? heightAt(X, Z) - floor), v]; }), box = [0, 2].flatMap(k => [Math.min(...P.map(p => p[k])), Math.max(...P.map(p => p[k]))]); if (box[1] < x0 - 5 || box[0] > x1 + 5 || box[3] < z1 - TERRACE || box[2] > z1 + 9) continue; const ys = P.map(p => p[1]); out.push({ box, y0: Math.min(...ys), y1: Math.max(...ys), P });
  }
  return out;
}
const others = () => { if (!others.list) { others.list = []; const all = JSON.parse(readFileSync(new URL('../game/blood/quadras.json', import.meta.url))); const late = readWalls(readFileSync(new URL('../game/blood/far_walls.bin', import.meta.url))); for (const [c, w, boxes] of late) (all[c].obras[w].solidos ||= []).push(...boxes); for (const c of all) for (const w of c.obras) { const [e, s] = frameOf(w); for (const v of w.solidos || []) if (v[5] - v[4] > .5) others.list.push({ block: c.nome, x: w.a[0] + e * (v[0] + v[1]) / 2 - s * (v[2] + v[3]) / 2, z: w.a[1] + s * (v[0] + v[1]) / 2 + e * (v[2] + v[3]) / 2, e, s, hx: (v[1] - v[0]) / 2, hz: (v[3] - v[2]) / 2, low: (w.y ?? 0) + v[4], top: (w.y ?? 0) + v[5] }); } } return others.list; };
const neighbours = (block, q, world, floor) => others().filter(o => o.block !== block.nome && !(block.nome || '').endsWith(o.block) && Math.hypot(o.x - q.a[0], o.z - q.a[1]) < 45).map(o => ({ top: o.top - floor, bottom: o.low - floor, reach: (px, pz) => { const [X, Z] = world(px, pz), dx = X - o.x, dz = Z - o.z; return Math.hypot(Math.max(0, Math.abs(dx * o.e + dz * o.s) - o.hx), Math.max(0, Math.abs(dz * o.e - dx * o.s) - o.hz)); } }));
const frameOf = w => { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1; return [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l]; };
const covers = (t, x, z) => { const [a, b, c] = t.P, d = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]); if (Math.abs(d) < 1e-4) return false; const p = ((x - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (z - a[2])) / d, r = ((b[0] - a[0]) * (z - a[2]) - (x - a[0]) * (b[2] - a[2])) / d; return p >= 0 && r >= 0 && p + r <= 1; };

function yardSolids(J, world, floor) {
  return J.obras.filter(y => y.cola).flatMap(y => {
    const L = Math.hypot(y.b[0] - y.a[0], y.b[1] - y.a[1]) + 1e-5, e = (y.b[0] - y.a[0]) / L, s = (y.b[1] - y.a[1]) / L;
    return y.solidos.map(w => { const x = (w[0] + w[1]) / 2, z = (w[2] + w[3]) / 2, ground = heightAt(y.a[0] + e * x - s * z, y.a[1] + s * x + e * z) - floor; return { top: ground + w[5], bottom: ground + w[4], reach: (px, pz) => { const [X, Z] = world(px, pz), u = (X - y.a[0]) * e + (Z - y.a[1]) * s, v = (Z - y.a[1]) * e - (X - y.a[0]) * s; return Math.hypot(Math.max(w[0] - u, u - w[1], 0), Math.max(w[2] - v, v - w[3], 0)); } }; });
  });
}

function buildBase(q, b, o, J) {
  const L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) + 1e-5, e = (q.b[0] - q.a[0]) / L, s = (q.b[1] - q.a[1]) / L, floor = floorAt(q.a, q.b, q.D, q.alt), walls = q.solidos.filter(isWall), houseWalls = [...walls], world = (x, z) => [q.a[0] + e * x - s * z, q.a[1] + s * x + e * z], drop = (x, z) => floor - heightAt(...world(x, z));
  if (!walls.length) return null;
  const fronts = walls.map(w => w[3]), terrace = q.terrace && [Math.min(...walls.map(w => w[0])), Math.max(...walls.map(w => w[1])), Math.min(...fronts), Math.max(...fronts) + TERRACE, -1.5, 0];
  const obstacles = terrace ? [...houseWalls.map(w => ({ reach: (x, z) => Math.hypot(Math.max(w[0] - x, x - w[1], 0), Math.max(w[2] - z, z - w[3], 0)), top: w[5], bottom: w[4] })), ...yardSolids(J, world, floor), ...neighbours(J, q, world, floor), ...J.obras.filter(w => w !== q && !w.cola).flatMap(w => { const f = frameOf(w), up = floorAt(w.a, w.b, w.D, w.alt) - floor; return w.solidos.map(v => ({ top: up + v[5], bottom: up + v[4], reach: (px, pz) => { const [X, Z] = world(px, pz), x = X - w.a[0], z = Z - w.a[1], u = x * f[0] + z * f[1], t = z * f[0] - x * f[1]; return Math.hypot(Math.max(v[0] - u, u - v[1], 0), Math.max(v[2] - t, t - v[3], 0)); } })); })] : [];
  if (terrace) { q.solidos.push(terrace); walls.push(terrace); }
  const runs = []; let tallest = 0;
  for (const w of walls) {
    let deepest = 0;
    for (const f of Object.values(FACES)) {
      const { at, d, n, w: W } = f(w), k = Math.max(1, Math.round(W / STEP)), point = (u, off) => [at[0] + d[0] * u + n[0] * off, at[1] + d[1] * u + n[1] * off], samples = Array.from({ length: k + 1 }, (_, i) => { const u = W * i / k, p = point(u, .05), hidden = walls.some(r => r !== w && inside(r, ...point(Math.min(W - .05, Math.max(.05, u)), .25), 0)); return { u, e: drop(...p), hidden }; });
      for (const p of samples) deepest = Math.max(deepest, p.e);
      let run = []; for (const p of [...samples, { hidden: true }]) { if (!p.hidden) { run.push(p); continue; } if (run.length > 1 && Math.max(...run.map(r => r.e)) > PLINTH) runs.push({ point, n, run }); run = []; }
    }
    if (deepest > 1) w[4] = Math.min(w[4], -Math.round((deepest + SINK) * 100) / 100);
    tallest = Math.max(tallest, deepest);
  }
  if (!runs.length) return null;
  const mesh = new Mesh(), size = Math.max(...houseWalls.map(w => w[1] - w[0]), ...houseWalls.map(w => w[3] - w[2])), shed = size > SHED || /^(aviario|galpao|rancho|aberto|silo|miudo)/.test(q.nome || ''), wallColor = q.fundo?.[0]?.[1], pick = hash(...q.a, 0);
  const [kind, hex] = shed ? [[CONCRETE, 0xa39f95], [STONE, 0x8f8679], [BLOCK, 0xa9a59b]][pick % 3] : FACING[pick % FACING.length], base = kind === PLASTER ? [[0x8a8f8c, 0x9b8f7e, 0x7d6a5c, 0x86796a, 0x6f7f86][hash(...q.a, 1) % 5]][0] : hex, face = stored(base, .8), trim = stored(kind === PLASTER ? 0xd8d4c8 : 0xb5b0a4, .85), row = [kind, kind === PLASTER ? 3 : 0, 9, 99], outside = outsideParts(b, o, J, q, walls);
  let door = false, garage = false; const river = walls.some(w => [[0, 2], [1, 2], [0, 3], [1, 3]].some(([i, j]) => wet(...world(w[i], w[j]))));
  runs.sort((p, r) => Math.max(...r.run.map(v => v.e)) - Math.max(...p.run.map(v => v.e)));
  for (const { point, n, run } of runs) {
    const u0 = run[0].u, u1 = run.at(-1).u, bottom = -(Math.max(...run.map(r => r.e)) + .3), normal = [n[0], 0, n[1]], panel = (a, c, y0, y1, off, color, r) => { const p = [[a, y0], [c, y0], [c, y1], [a, y1]]; mesh.quad(p.map(([u, y]) => { const [x, z] = point(u, off); return [x, y, z]; }), normal, r[0] === SHUTTER || r[0] === GLASS ? p.map(([u, y]) => [u - a, y - y0]) : p, color, r); };
    const box = (a, c, y0, y1, off, color, r, top = true) => { panel(a, c, y0, y1, off, color, r); const side = (u, sign) => { const [x, z] = point(u, 0), [X, Z] = point(u, off), t = [point(1, 0)[0] - point(0, 0)[0], point(1, 0)[1] - point(0, 0)[1]], p = [[x, y0, z], [X, y0, Z], [X, y1, Z], [x, y1, z]]; mesh.quad(sign > 0 ? [p[1], p[0], p[3], p[2]] : p, [t[0] * sign, 0, t[1] * sign], [[0, y0], [off, y0], [off, y1], [0, y1]], color, r); }; side(a, -1); side(c, 1); if (top) { const p = [point(a, off), point(c, off), point(c, 0), point(a, 0)]; mesh.quad(p.map(([x, z]) => [x, y1, z]), [0, 1, 0], [[a, 0], [c, 0], [c, off], [a, off]], color, r); } };
    const top = q.skirt || 0; panel(u0, u1, bottom, top - .05, OUT, face, row);
    box(u0, u1, top - LEDGE, top - .03, .08, trim, [CONCRETE, 0, 9, 99]);
    const at = u => { const i = run.findIndex(r => r.u >= u - 1e-6), p = run[Math.max(0, i - 1)], r = run[Math.max(0, i)]; return p === r ? r.e : p.e + (r.e - p.e) * (u - p.u) / (r.u - p.u); }, spare = (a, c) => Math.min(...[0, .25, .5, .75, 1].map(t => at(a + (c - a) * t))) - LEDGE, W = u1 - u0;
    if (shed) { const m = Math.max(1, Math.round(W / 5)); for (let i = 0; i <= m; i++) { const c = Math.min(u1 - .2, Math.max(u0 + .2, u0 + W * i / m)); if (at(c) > PLINTH * .7) box(c - .17, c + .17, -at(c) - .4, -LEDGE, .17, trim, [CONCRETE, 0, 9, 99], false); } }
    if (bottom > -STOREY - .3) continue;
    const m = Math.floor((W - .6) / (shed ? 5 : 3)), blocked = (a, c) => outside.some(([x, z]) => { const [px, pz] = point(0, 0), [qx, qz] = point(1, 0), dx = x - px, dz = z - pz, u = dx * (qx - px) + dz * (qz - pz), off = dx * n[0] + dz * n[1]; return off > .1 && off < 2 && u > a - .25 && u < c + .25; });
    for (let i = 0; i < m; i++) {
      const c = u0 + (i + .5) * W / m, r = hash(...point(c, 0), 7), slot = ([w, h]) => spare(c - w / 2, c + w / 2) > h + .15 && c - w / 2 > u0 + .25 && c + w / 2 < u1 - .25 && !blocked(c - w / 2, c + w / 2), ground = w => -(spare(c - w / 2, c + w / 2) + LEDGE), level = Math.abs(drop(...point(c, 5)) - at(c)) < .9, dry = !river;
      if (dry && !shed && !garage && r % 3 && level && slot(GARAGE) && W > 5) { const [w, h] = GARAGE, y = ground(w) + .04; garage = true; panel(c - w / 2 - .1, c + w / 2 + .1, y, y + h + .1, OUT + .02, trim, [PLAIN, 0, 9, 99]); panel(c - w / 2, c + w / 2, y, y + h, OUT + .04, stored(SHUTTERS[r % 4], .9), [SHUTTER, 0, w, h]); box(c - w / 2 - .1, c + w / 2 + .1, y - .9, y, .5, trim, [CONCRETE, 0, 9, 99]); continue; }
      if (dry && !door && slot(DOOR)) { const [w, h] = DOOR, y = ground(w) + .06; door = true; panel(c - w / 2 - .07, c + w / 2 + .07, y, y + h + .07, OUT + .02, trim, [PLAIN, 0, 9, 99]); panel(c - w / 2, c + w / 2, y, y + h, OUT + .04, stored(DOORS[r % 4], .9), [WOOD, 0, 9, 99]); box(c - w / 2 - .15, c + w / 2 + .15, y - .9, y, .5, trim, [CONCRETE, 0, 9, 99]); continue; }
      if (shed && i % 2) continue;
      const size = WINDOWS.find(([w, h]) => slot([w, h + .75])); if (!size) continue; const [w, h] = size;
      for (let top = -LEDGE - .4; -top + h + .3 < spare(c - w / 2, c + w / 2) + LEDGE; top -= 2.8) { panel(c - w / 2 - .06, c + w / 2 + .06, top - h - .06, top + .06, OUT + .02, stored(0xe4e4e0, .9), [PLAIN, 0, 9, 99]); panel(c - w / 2, c + w / 2, top - h, top, OUT + .04, stored(0xffffff), [GLASS, 41.5 + r % 3 * 97, w, h]); }
    }
  }
  if (terrace) {
    const [x0, x1, z0, z1] = terrace, slab = stored(0xa79f90, .9), plain = [CONCRETE, 0, 9, 99], z2 = z1 + STAIR, first = drop(x0 + .6, z1 + .5) < drop(x1 - .6, z1 + .5) ? 1 : -1;
    const drawn = drawnNear(J, b, o, q, world, floor, terrace), porch = (x, z) => drawn.some(t => t.y1 < .3 && t.y0 > -.45 && t.y1 - t.y0 < .02 && covers(t, x, z)), wall = (t, box, y) => t.box[1] > box[0] + .12 && t.box[0] < box[1] - .12 && t.box[3] > box[2] + .12 && t.box[2] < box[3] - .12 && t.y1 > y + .4 && t.y0 < y + 1.65;
    const places = Array.from({ length: Math.max(1, Math.floor((x1 - x0 - 1.7) / .5) + 1) }, (_, k) => [first, -first].map(edge => ({ x: edge > 0 ? x1 - .3 - k / 2 : x0 + .3 + k / 2, z: z1, way: [-edge, 0] }))).flat(), straight = Array.from({ length: Math.max(1, Math.floor((x1 - x0 - STAIR - .2) / .5) + 1) }, (_, k) => ({ x: x0 + .1 + k / 2, z: z1, way: [0, 1] }));
    const flights = [...places, ...straight].map((at, k) => { const r = treads(at, terrace, drop), all = [...r.steps, ...r.foot ? [r.foot] : []], blocked = all.filter(t => obstacles.some(o => o.reach((t.box[0] + t.box[1]) / 2, (t.box[2] + t.box[3]) / 2) < .5 && o.top > t.y + .4 && o.bottom < t.y + 1.6) || drawn.some(d => wall(d, t.box, t.y))).length; const closed = !r.lands || all.some(t => obstacles.some(o => o.reach((t.box[0] + t.box[1]) / 2, (t.box[2] + t.box[3]) / 2) < .3 && o.top > t.y + .45 && o.bottom < t.y + 1.5)); return { ...at, ...r, closed, trouble: (closed ? 50 : 0) + (r.lands ? 0 : 100) + blocked * 4 + (at.way[1] ? .5 : 0)  + k / 1000 }; });
    const best = flights.reduce((a, b) => b.trouble < a.trouble ? b : a), { x: startX, way, trouble } = best, shut = best.closed, steps = shut ? [] : best.steps; if (trouble >= 4) crossed.push(`${q.nome} (${Math.floor(trouble)})`); const edge = -way[0], near = startX;
    const flat = (a, c, y, za, zb) => mesh.quad([[a, y, zb], [c, y, zb], [c, y, za], [a, y, za]], [0, 1, 0], [[a, -zb], [c, -zb], [c, -za], [a, -za]], slab, plain), side = (x, z, X, Z, low, y, n) => mesh.quad([[x, low, z], [X, low, Z], [X, y, Z], [x, y, z]], n, [[x + z, low], [X + Z, low], [X + Z, y], [x + z, y]], face, row);
    flat(x0 - .05, x1 + .05, 0, z0, z1 + .05);
    steps.forEach(({ box: [a, c, za, zb], y, low }, i) => {
      flat(a, c, y, za, zb); side(a, zb, c, zb, low, y, [0, 0, 1]); side(c, zb, c, za, low, y, [1, 0, 0]); side(a, za, a, zb, low, y, [-1, 0, 0]);
      q.solidos.push([a, c, za, zb, Math.round(low * 100) / 100, Math.round(y * 1000) / 1000]);
    });
    const gap = shut ? x1 : way[1] ? near : edge > 0 ? near - 1.1 : near, wide = way[1] ? STAIR : 1.1, rail = stored(0x8b8f91, .9), bar = (a, c, ya, yb) => { for (const [z, m] of [[z1, 1], [z1 - .05, -1]]) { const p = [[a, ya, z], [c, ya, z], [c, yb, z], [a, yb, z]]; mesh.quad(m > 0 ? p : [p[1], p[0], p[3], p[2]], [0, 0, m], p, rail, [PLAIN, 0, 9, 99]); } };
    const open = []; for (const [r0, r1] of [[x0, gap], [gap + wide, x1]]) { let from = null; for (let x = r0; x <= r1 + .01; x += .25) { const free = x < r1 - .05 && !(porch(x + .12, z1 + .25) && porch(x + .12, z1 + .9)); if (free && from === null) from = x; if (!free && from !== null) { open.push([from, Math.min(x, r1)]); from = null; } } if (from !== null) open.push([from, r1]); }
    for (const [r0, r1] of open) if (r1 - r0 > .5) { bar(r0, r1, RAIL - .05, RAIL); bar(r0, r1, .45, .49); const m = Math.max(1, Math.round((r1 - r0) / 1.6)); for (let i = 0; i <= m; i++) { const x = Math.min(r1 - .05, r0 + (r1 - r0) * i / m); bar(x, x + .05, 0, RAIL); } }
  }
  return { mesh, tallest };
}

let blocks = 0, bases = 0, relit = 0, triangles = 0, before = 0, after = 0; const only = process.argv.slice(2), crossed = [];
for (const f of readdirSync(Q).filter(f => f.endsWith('.bin') && (!only.length || only.includes(f.slice(0, -4)))).sort()) {
  const file = new URL(f, Q), raw = readFileSync(file); let b = raw[0] === 31 ? gunzipSync(raw) : raw; if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n)), o = 4 + n, was = JSON.stringify(J), end = J.base_at ?? J.detail_at ?? b.length - o; withoutDetail(J); b = Buffer.from(b.subarray(0, o + end)); J.base_at = end;
  for (const q of J.obras) { q.malhas = q.malhas.filter(g => !g.base); delete q.base; if (q.own_solids !== undefined) q.solidos.length = q.own_solids; else if (q.terrace) q.own_solids = q.solidos.length; }
  const more = []; let at = end; const append = a => { const x = Buffer.from(a.buffer, a.byteOffset, a.byteLength), gap = (4 - at % 4) % 4; if (gap) { more.push(Buffer.alloc(gap)); at += gap; } more.push(x); at += x.length; return at - x.length; };
  const uses = new Map(); for (const g of [...(J.comum || []), ...J.obras.flatMap(q => q.malhas).filter(g => g.de === undefined)]) for (const k of 'cku') uses.set(k + g[k], (uses.get(k + g[k]) || 0) + 1);
  for (const q of J.obras) if (!q.cola) relit += relight(b, o, J, q, append, uses);
  if (at > end) { J.base_at = at; }
  for (const q of J.obras) { if (q.cola) continue; const r = buildBase(q, b, o, J); if (!r) continue; bases++; q.base = Math.round(r.tallest * 10) / 10; triangles += r.mesh.I.length / 3; q.malhas.push(r.mesh.save(append)); }
  if (J.base_at === at) delete J.base_at; if (JSON.stringify(J) === was) continue;
  let j = Buffer.from(JSON.stringify(J)); j = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); const t = Buffer.alloc(4); t.writeUInt32LE(j.length); const z = pack(Buffer.concat([t, j, b.subarray(o), ...more])); writeFileSync(file, z); blocks++; before += raw.length; after += z.length;
}
console.log(blocks, 'blocks rewritten;', bases, 'bases,', triangles, 'triangles;', relit, 'dark underfloors made masonry;', before, '->', after, 'bytes; terrace stairs still crossed:', crossed.length, crossed.join(', '));
