import { readFileSync } from 'node:fs'; import { availableParallelism } from 'node:os'; import { gunzipSync } from 'node:zlib'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { pack, unpack } from '../pack.mjs'; import { heightAt } from '../ground.mjs'; import { START, constant } from './split_plants.mjs';
const BLOCKS = new URL('../../game/arv/q/', import.meta.url), GRASS = 32, LIGHT = 23, FLAT = .8;
const CELL = .125, BANDS = [.45, .6, .75, .9, 1.05, 1.2, 1.35, 1.5], GROUND_CELLS = 4, KEY = 65536;
const GAP = 4, SHORTEST = 2, LOWEST = .7, HIGHEST = 2.3, STEP = .6, FITS = .45, REACH = .24, THIN = .6;
const LEVEL = .97, SLAB = .36, SEAM = .22, CEILING = 2.25, HEAD = 1.7, SMALLEST = .7, NARROWEST = .25, SAME = .06, RISER = [.08, .36], CURB = 1.6, CAR = [1.2, 1.6], DECK = [1.5, .9], EDGE = .2, RAIL = { shortest: 1, lowest: .5, below: .05 }, WALL = { shortest: SHORTEST, lowest: LOWEST, below: .5 };
const REACH_AT_STARTUP = constant('block_walls.blood', 'STARTUP_WALLS'), LOWEST_BASE = constant('block_walls.blood', 'LOWEST'), HEAD_BYTES = 12, WORK = [3, 2], ROW = [7, 2];

const cm = x => +x.toFixed(2), near = x => cm(Math.round(x * 20) / 20), bitCount = b => { let n = 0; for (; b; b &= b - 1) n++; return n; };
const openBlock = name => { let b = readFileSync(new URL(name + '.bin', BLOCKS)); if (b[0] === 31) b = gunzipSync(b); return b.toString('latin1', 0, 4) === 'PLN1' ? unpack(b) : b; };
const frameOf = ({ a, b }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) + 1e-5; return { x: a[0], z: a[1], e: (b[0] - a[0]) / l, s: (b[1] - a[1]) / l }; };
const toWorld = (f, u, v) => [f.x + f.e * u - f.s * v, f.z + f.s * u + f.e * v];
const placement = M => { if (!M) return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; if (M.length > 5) return M; const k = (M[3] || 0) & 3, l = M[4] ?? 1, c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; return [c * l, 0, s, M[0], 0, 1, 0, M[1], -s * l, 0, c, M[2]]; };

class Clearings {
  constructor(roads, spots) {
    this.squares = new Map(); for (const [, width, , , bridge, , points] of roads) if (!bridge) { const p = points.flat(); for (let k = 0; k + 3 < p.length; k += 2) this.keep(p[k], p[k + 1], p[k + 2], p[k + 3], width / 2 + CURB); }
    for (const [x, z, yaw] of spots) { const dx = Math.sin(yaw) * CAR[1], dz = Math.cos(yaw) * CAR[1]; this.keep(x - dx, z - dz, x + dx, z + dz, CAR[0]); }
  }
  keep(...line) {
    const [x0, z0, x1, z1, reach] = line, at = v => Math.floor(v / 16);
    for (let i = at(Math.min(x0, x1) - reach); i <= at(Math.max(x0, x1) + reach); i++) for (let j = at(Math.min(z0, z1) - reach); j <= at(Math.max(z0, z1) + reach); j++) { const key = i * 100003 + j; if (!this.squares.has(key)) this.squares.set(key, []); this.squares.get(key).push(line); }
  }
  near(x, z) { return (this.squares.get(Math.floor(x / 16) * 100003 + Math.floor(z / 16)) ?? []).some(([x0, z0, x1, z1, reach]) => { const l = (x1 - x0) ** 2 + (z1 - z0) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / l)); return Math.hypot(x - x0 - (x1 - x0) * t, z - z0 - (z1 - z0) * t) < reach; }); }
  touch(work, v) { const f = frameOf(work), n = Math.max(1, Math.ceil(Math.max(v[1] - v[0], v[3] - v[2]))); for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) if (this.near(...toWorld(f, v[0] + (v[1] - v[0]) * a / n, v[2] + (v[3] - v[2]) * b / n))) return true; return false; }
}

function groundCache(frame) {
  const seen = new Map(), side = GROUND_CELLS * CELL;
  return (u, v) => { const i = Math.round(u / side), j = Math.round(v / side), k = i * KEY + j; let h = seen.get(k); if (h === undefined) seen.set(k, h = heightAt(...toWorld(frame, i * side, j * side))); return h; };
}

function drawnCells(mesh, work, ground, level) {
  const { J, B, index } = mesh, cells = new Map(), tops = new Map();
  const mark = (u, v, lo, hi) => {
    const base = level ? level(u, v, EDGE) - (work.cola ? ground(u, v) : 0) : work.cola ? 0 : ground(u, v) - work.y; let bits = 0; for (let k = 0; k < BANDS.length; k++) if (lo - .06 < BANDS[k] + base && hi + .06 > BANDS[k] + base) bits |= 1 << k; if (!bits) return;
    const i = Math.round(u / CELL), j = Math.round(v / CELL), k = i * KEY + j, c = cells.get(k); if (c) { c.bits |= bits; c.top = Math.max(c.top, hi - base); } else cells.set(k, { i, j, bits, top: hi - base });
  };
  const cover = (a, b, c) => {
    const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2], d = ux * vz - uz * vx, us = [a[0], b[0], c[0]], vs = [a[2], b[2], c[2]]; if (Math.abs(d) < 1e-6) return;
    for (let i = Math.ceil(Math.min(...us) / CELL); i * CELL <= Math.max(...us); i++) for (let j = Math.ceil(Math.min(...vs) / CELL); j * CELL <= Math.max(...vs); j++) {
      const x = i * CELL - a[0], z = j * CELL - a[2], p = (x * vz - z * vx) / d, q = (z * ux - x * uz) / d; if (p < 0 || q < 0 || p + q > 1) continue;
      const y = a[1] + (b[1] - a[1]) * p + (c[1] - a[1]) * q, up = work.cola ? y : y + work.y - ground(i * CELL, j * CELL); if (up < SLAB - .1 || up > CEILING + HEAD) continue; const k = i * KEY + j; if (!tops.has(k)) tops.set(k, { i, j, heights: [] }); tops.get(k).heights.push([up, y]);
    }
  };
  const middle = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], flat = (p, q) => Math.hypot(p[0] - q[0], p[2] - q[2]);
  const spread = (a, b, c, deep) => {
    const ab = flat(a, b), bc = flat(b, c), ca = flat(c, a), most = Math.max(ab, bc, ca);
    if (most <= CELL * 2 || deep > 14) return mark((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3, Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]));
    if (most === ab) { const m = middle(a, b); spread(a, m, c, deep + 1); spread(m, b, c, deep + 1); } else if (most === bc) { const m = middle(b, c); spread(a, b, m, deep + 1); spread(a, m, c, deep + 1); } else { const m = middle(c, a); spread(a, b, m, deep + 1); spread(m, b, c, deep + 1); }
  };
  for (const use of J.obras[index].malhas.filter(g => !g.detail)) {
    const g = use.de === undefined ? use : J.comum[use.de], kinds = g.T.map(t => Math.round(t[0])), at = g.n < 65536 ? i => B.readUInt16LE(g.i + i * 2) : i => B.readUInt32LE(g.i + i * 4), part = (i, k) => g.m[k] + B.readUInt16LE(g.p + (i + g.n * k) * 2) / 65535 * g.e[k];
    for (const M of use.M?.length ? use.M : [null]) {
      const t = placement(M), points = Array.from({ length: g.n }, (_, i) => { const x = part(i, 0), y = part(i, 1), z = part(i, 2); return [t[0] * x + t[1] * y + t[2] * z + t[3], t[4] * x + t[5] * y + t[6] * z + t[7], t[8] * x + t[9] * y + t[10] * z + t[11]]; });
      for (let k = 0; k < g.t; k += 3) {
        const first = at(k), kind = kinds[B.readUInt16LE(g.k + first * 2)]; if (kind === LIGHT) continue;
        const a = points[first], b = points[at(k + 1)], c = points[at(k + 2)], p = b.map((x, n) => x - a[n]), q = c.map((x, n) => x - a[n]), up = p[2] * q[0] - p[0] * q[2], size = Math.hypot(p[1] * q[2] - p[2] * q[1], up, p[0] * q[1] - p[1] * q[0]);
        if (size > 1e-7 && Math.abs(up) < size * FLAT) { if (kind !== GRASS) spread(a, b, c, 0); } else if (!level && size > .004 && Math.abs(up) > size * LEVEL) cover(a, b, c);
      }
    }
  }
  return { cells, tops };
}

function steps(from, to, groundAt) {
  const h = []; for (let k = 0, n = Math.max(2, Math.ceil((to - from) / .5)); k <= n; k++) h.push(groundAt(from + (to - from) * k / n));
  let n = 1; for (; n < 24; n++) { let worst = 0; for (let p = 0; p < n; p++) { const l = h.slice(Math.floor(p * (h.length - 1) / n), Math.ceil((p + 1) * (h.length - 1) / n) + 1); worst = Math.max(worst, Math.max(...l) - Math.min(...l)); } if (worst <= STEP) break; }
  return Array.from({ length: n }, (_, p) => { const l = h.slice(Math.floor(p * (h.length - 1) / n), Math.ceil((p + 1) * (h.length - 1) / n) + 1); return (Math.max(...l) + Math.min(...l)) / 2; });
}
const stepped = (x0, x1, z0, z1, grounds, below, top, y, alongX = x1 - x0 >= z1 - z0) => { const g = grounds[0] - y; return [near(x0), near(x1), near(z0), near(z1), cm(g - below), cm(g + top), ...grounds.length > 1 ? [alongX ? 0 : 1, ...grounds.map(h => Math.round((h - grounds[0]) * 100))] : []]; };
const high = tops => tops.sort((a, b) => a - b)[Math.floor(tops.length * .8)];

function followGround(v, cells, ground) {
  const along = v[1] - v[0] >= v[3] - v[2], from = along ? v[0] : v[2], to = along ? v[1] : v[3], w0 = along ? v[2] : v[0], w1 = along ? v[3] : v[1]; if (w1 - w0 > THIN || to - from < 1) return v;
  const tops = []; for (let t = Math.round(from / CELL); t <= Math.round(to / CELL); t++) for (let w = Math.round(w0 / CELL) - 1; w <= Math.round(w1 / CELL) + 1; w++) { const c = cells.get(along ? t * KEY + w : w * KEY + t); if (c) tops.push(c.top); }
  if (tops.length < (to - from) / CELL / 3) return v;
  const across = (w0 + w1) / 2, at = t => along ? ground(t, across) : ground(across, t), top = high(tops); let fits = true; for (let t = from; t <= to; t += .5) if (Math.abs(at(t) + top - v[5]) > FITS) fits = false; if (fits) return v;
  const grounds = steps(from, to, at);
  return stepped(...v.slice(0, 4), grounds, .8, top, 0);
}

export function pieces(v) {
  const n = Math.max(1, v.length - 7), along = !v[6], out = [];
  for (let k = 0; k < n; k++) { const d = (v[7 + k] || 0) / 100, a = k / n, b = (k + 1) / n; out.push(along ? [v[0] + (v[1] - v[0]) * a, v[0] + (v[1] - v[0]) * b, v[2], v[3], v[4] + d, v[5] + d] : [v[0], v[1], v[2] + (v[3] - v[2]) * a, v[2] + (v[3] - v[2]) * b, v[4] + d, v[5] + d]); }
  return out;
}

export class Shapes {
  constructor() { this.squares = new Map(); }
  add(work, v) { const f = frameOf(work); for (const [x0, x1, z0, z1, y0, y1] of pieces(v)) { const [x, z] = toWorld(f, (x0 + x1) / 2, (z0 + z1) / 2), s = { x, z, c: f.e, s: f.s, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, base: y0 + (work.y ?? 0), top: y1 + (work.y ?? 0) }, r = Math.hypot(s.hx, s.hz) + REACH; for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++) { const k = i * 100003 + j; if (!this.squares.has(k)) this.squares.set(k, []); this.squares.get(k).push(s); } } }
  holds(x, z, y) { return (this.squares.get(Math.floor(x / 8) * 100003 + Math.floor(z / 8)) ?? []).some(s => { const dx = x - s.x, dz = z - s.z; return Math.abs(dx * s.c + dz * s.s) <= s.hx + .1 && Math.abs(dz * s.c - dx * s.s) <= s.hz + .1 && s.top > y - .2 && s.base < y; }); }
  stop(x, z, ground, top) { for (const s of this.squares.get(Math.floor(x / 8) * 100003 + Math.floor(z / 8)) ?? []) { const dx = x - s.x, dz = z - s.z, u = Math.max(0, Math.abs(dx * s.c + dz * s.s) - s.hx), v = Math.max(0, Math.abs(dz * s.c - dx * s.s) - s.hz); if (Math.hypot(u, v) < REACH && s.base < ground + 1 && s.top > ground + Math.min(top, 1.1) - .35) return true; } return false; }
}

function largest(cells) {
  const is = [...cells.values()].map(c => c.i), js = [...cells.values()].map(c => c.j), i0 = Math.min(...is), i1 = Math.max(...is), j0 = Math.min(...js), j1 = Math.max(...js), wide = j1 - j0 + 1, tall = new Array(wide).fill(0); let best = null;
  for (let i = i0; i <= i1; i++) {
    for (let j = 0; j < wide; j++) tall[j] = cells.has(i * KEY + j0 + j) ? tall[j] + 1 : 0;
    const open = []; for (let j = 0; j <= wide; j++) { let from = j; while (open.length && open.at(-1)[1] >= (tall[j] ?? 0)) { const [at, h] = open.pop(); if (h * (j - at) > (best?.n ?? 0)) best = { n: h * (j - at), i0: i - h + 1, i1: i, j0: j0 + at, j1: j0 + j - 1 }; from = at; } if (j < wide) open.push([from, tall[j]]); }
  }
  return best;
}

function levels(work, tops, ground, shapes, clear, stairs) {
  const f = frameOf(work), left = new Map(), found = [];
  for (const { i, j, heights } of tops.values()) if (!stairs.some(([x0, x1, z0, z1]) => i * CELL > x0 && i * CELL < x1 && j * CELL > z0 && j * CELL < z1)) for (const [up, y] of heights) if (up >= SEAM && up <= CEILING && !heights.some(([h]) => h > up + .15 && h < up + HEAD) && !shapes.holds(...toWorld(f, i * CELL, j * CELL), ground(i * CELL, j * CELL) + up) && !clear.near(...toWorld(f, i * CELL, j * CELL))) { left.set(i * KEY + j, { i, j, up, y }); break; }
  while (left.size) {
    const [key, first] = left.entries().next().value, cells = new Map([[key, first]]), next = [first]; left.delete(key);
    while (next.length) { const c = next.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (c.i + a) * KEY + c.j + b, d = left.get(k); if (d && Math.abs(d.y - c.y) < SAME) { left.delete(k); cells.set(k, d); next.push(d); } } }
    for (let n = 0, all = cells.size; n < 20 && cells.size > all * .04; n++) { const r = largest(cells), w = (r.i1 - r.i0 + 1) * CELL, d = (r.j1 - r.j0 + 1) * CELL; if (w * d < (n ? SMALLEST : .2) || Math.min(w, d) < NARROWEST) break; let up = 0, y = 0, highest = 0; for (let i = r.i0; i <= r.i1; i++) for (let j = r.j0; j <= r.j1; j++) { const c = cells.get(i * KEY + j); highest = Math.max(highest, c.up); up += c.up / r.n; y += c.y / r.n; cells.delete(i * KEY + j); } if (highest >= SLAB) found.push({ x0: (r.i0 - .5) * CELL, x1: (r.i1 + .5) * CELL, z0: (r.j0 - .5) * CELL, z1: (r.j1 + .5) * CELL, up, y, area: w * d }); }
  }
  return found;
}

const beside = (a, b, along) => { const [p0, p1, q0, q1] = along ? ['x0', 'x1', 'z0', 'z1'] : ['z0', 'z1', 'x0', 'x1'], rise = b.y - a.y; return rise > RISER[0] && rise < RISER[1] && Math.abs(a[q0] - b[q0]) < .2 && Math.abs(a[q1] - b[q1]) < .2 && Math.min(Math.abs(a[p1] - b[p0]), Math.abs(a[p0] - b[p1])) < .2 && Math.abs((a[p1] - a[p0]) - (b[p1] - b[p0])) < .2; };
function floors(work, tops, ground, shapes, clear, stairs) {
  const all = levels(work, tops, ground, shapes, clear, stairs).sort((a, b) => a.y - b.y || a.x0 - b.x0 || a.z0 - b.z0), taken = new Set(), out = [];
  const middle = r => ground((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2);
  for (const first of all) for (const along of [true, false]) {
    if (taken.has(first)) break; const flight = [first]; let way = 0; for (; ;) { const last = flight.at(-1), next = all.find(r => !taken.has(r) && !flight.includes(r) && beside(last, r, along) && (!way || Math.sign(along ? r.x0 - last.x0 : r.z0 - last.z0) === way)); if (!next) break; way = Math.sign(along ? next.x0 - last.x0 : next.z0 - last.z0); flight.push(next); }
    if (flight.length < 2) continue; for (const r of flight) taken.add(r); const seen = way < 0 ? flight.toReversed() : flight, low = Math.min(...flight.map(r => r.y)), x0 = Math.min(...flight.map(r => r.x0)), x1 = Math.max(...flight.map(r => r.x1)), z0 = Math.min(...flight.map(r => r.z0)), z1 = Math.max(...flight.map(r => r.z1)), at = work.cola ? middle(first) : 0;
    out.push(stepped(x0, x1, z0, z1, seen.map(r => at + r.y), seen[0].y - low + first.up + .5, 0, 0, along));
  }
  for (const r of all) if (!taken.has(r) && r.area >= SMALLEST) {
    if (!work.cola) { out.push(stepped(r.x0, r.x1, r.z0, r.z1, [r.y], r.up > 1.2 ? .3 : r.up + .5, 0, 0)); continue; }
    const along = r.x1 - r.x0 >= r.z1 - r.z0, grounds = steps(along ? r.x0 : r.z0, along ? r.x1 : r.z1, t => along ? ground(t, (r.z0 + r.z1) / 2) : ground((r.x0 + r.x1) / 2, t)); out.push(stepped(r.x0, r.x1, r.z0, r.z1, grounds, r.up > 1.2 ? .3 - r.up : .5, r.up, 0));
  }
  return out;
}

const levelOf = decks => (u, v, reach = Infinity) => { let far = reach, top = NaN; for (const [x0, x1, z0, z1, , y] of decks) { const d = Math.hypot(Math.max(x0 - u, u - x1, 0), Math.max(z0 - v, v - z1, 0)); if (d < far || d === far && y > top) { far = d; top = y; } } return top; };
function decksOf(work, solids, terrace, ground) {
  return solids.filter(v => v.length > 5).flatMap(v => pieces(v).filter(([x0, x1, z0, z1, , y]) => { const up = y - (work.cola ? ground((x0 + x1) / 2, (z0 + z1) / 2) : ground((x0 + x1) / 2, (z0 + z1) / 2) - work.y); return (x1 - x0) * (z1 - z0) >= DECK[0] && Math.min(x1 - x0, z1 - z0) >= DECK[1] && up >= SLAB && (up <= CEILING || terrace && String(terrace) === String(v)); }));
}

function stretches(list, shortest = SHORTEST) { const out = []; for (let a = 0; a < list.length;) { let b = a; while (b + 1 < list.length && list[b + 1] - list[b] <= GAP) b++; out.push({ from: list[a], to: list[b], filled: b - a + 1 }); a = b + 1; } return out.filter(r => (r.to - r.from + 1) * CELL >= shortest && r.filled * 4 >= r.to - r.from); }

function missing(work, cells, ground, shapes, clear, { shortest, lowest, below } = WALL) {
  const f = frameOf(work), left = new Map(), runs = [], found = [];
  for (const [k, c] of cells) if (bitCount(c.bits) > 1 && c.top > lowest && !shapes.stop(...toWorld(f, c.i * CELL, c.j * CELL), ground(c.i * CELL, c.j * CELL), c.top) && !clear?.near(...toWorld(f, c.i * CELL, c.j * CELL))) left.set(k, c);
  for (const along of [true, false]) {
    const lines = new Map(); for (const c of left.values()) for (const w of [-1, 0, 1]) { const l = (along ? c.j : c.i) + w; if (!lines.has(l)) lines.set(l, new Set()); lines.get(l).add(along ? c.i : c.j); }
    for (const [line, set] of lines) for (const run of stretches([...set].sort((a, b) => a - b), shortest)) runs.push({ along, line, ...run });
  }
  runs.sort((a, b) => b.filled - a.filled || a.line - b.line || a.from - b.from);
  for (let n = 0; n < runs.length; n++) {
    const { along, line, from: first, to: last } = runs[n], mine = new Map(); for (let t = first; t <= last; t++) for (const w of [-1, 0, 1]) { const k = along ? t * KEY + line + w : (line + w) * KEY + t, c = left.get(k); if (c) mine.set(k, { t, w, top: c.top }); }
    const [best] = stretches([...new Set([...mine.values()].map(c => c.t))].sort((a, b) => a - b), shortest).sort((a, b) => b.filled - a.filled); if (!best) continue;
    const used = [...mine].filter(([, c]) => c.t >= best.from && c.t <= best.to); for (const [k] of used) left.delete(k); const ws = used.map(([, c]) => c.w), across = (line + (Math.min(...ws) + Math.max(...ws)) / 2) * CELL, half = Math.max(.05, (Math.max(...ws) - Math.min(...ws)) * CELL / 2), from = (best.from - .5) * CELL, to = (best.to + .5) * CELL;
    const grounds = steps(from, to, t => along ? ground(t, across) : ground(across, t)), top = Math.min(HIGHEST, high(used.map(([, c]) => c.top)));
    found.push(along ? stepped(from, to, across - half, across + half, grounds, below, top, work.y ?? 0) : stepped(across - half, across + half, from, to, grounds, below, top, work.y ?? 0)); runs.push(runs[n]);
  }
  return found;
}

function readBlock(block, clear) {
  const d = openBlock(block.nome), n = d.readUInt32LE(0), J = JSON.parse(d.subarray(4, 4 + n)), B = d.subarray(4 + n), own = new Shapes(); let followed = 0;
  const works = block.obras.map((work, index) => {
    const ground = groundCache(frameOf(work)), { cells, tops } = drawnCells({ J, B, index }, work, ground);
    const solidos = work.solidos?.map(v => { const q = work.cola && v.length > 5 && !clear.touch(work, v) ? followGround(v, cells, ground) : v; if (q !== v) followed++; return q; }); for (const v of solidos ?? []) if (v.length > 5) own.add(work, v); return { solidos, cells, tops };
  });
  return { followed, works: works.map(({ solidos, cells, tops }, index) => { const work = block.obras[index], f = frameOf(work), ground = groundCache(f), { terrace, own_solids } = J.obras[index], [slab, ...stairs] = terrace ? work.solidos.slice(own_solids) : [], flat = floors(work, tops, ground, own, clear, stairs); for (const v of flat) own.add(work, v); const decks = decksOf(work, [...solidos ?? [], ...flat], slab, ground), rails = decks.length ? [...drawnCells({ J, B, index }, work, ground, levelOf(decks)).cells] : []; return { solidos, flat, decks, rails, cells: [...cells].filter(([, c]) => bitCount(c.bits) > 1 && c.top > LOWEST && !own.stop(...toWorld(f, c.i * CELL, c.j * CELL), ground(c.i * CELL, c.j * CELL), c.top)) }; }) };
}

if (!isMainThread) { const clear = new Clearings(workerData.roads, workerData.spots); for (const k of workerData.mine) parentPort.postMessage([k, readBlock(workerData.blocks[k], clear)]); }

export async function completeSolids(blocks, roads, spots) {
  const shapes = new Shapes(), clear = new Clearings(roads, spots), read = [], crew = Math.min(8, availableParallelism()), total = { followed: 0, floors: 0, added: 0 };
  await Promise.all(Array.from({ length: crew }, (_, w) => new Promise((done, fail) => { const mine = blocks.map((_, k) => k).filter(k => k % crew === w); new Worker(new URL(import.meta.url), { workerData: { blocks, roads, spots, mine } }).on('message', ([k, r]) => { read[k] = r; }).on('error', fail).on('exit', done); })));
  blocks.forEach((block, k) => { total.followed += read[k].followed; block.obras.forEach((work, n) => { const { solidos = [], flat } = read[k].works[n]; total.floors += flat.length; for (const v of [...solidos, ...flat]) if (v.length > 5) shapes.add(work, v); }); });
  const far = []; total.near = total.raised = 0; blocks.forEach((block, k) => block.obras.forEach((work, n) => {
    const { solidos = [], flat, cells, decks, rails } = read[k].works[n], found = missing(work, new Map(cells), groundCache(frameOf(work)), shapes, clear), old = work.solidos ?? [], later = []; for (const v of found) shapes.add(work, v); total.added += found.length;
    const level = levelOf(decks), raised = rails.length ? missing(work, new Map(rails), (u, v) => level(u, v) + (work.y ?? 0), shapes, null, RAIL) : []; for (const v of raised) shapes.add(work, v); total.raised += raised.length; found.push(...raised);
    const now = [...solidos, ...flat, ...found].map((v, i) => { if (i < old.length && String(old[i]) === String(v)) return v; if (atStartup(work, v)) { total.near++; return v; } later.push(v); return []; }); while (now.length && !now.at(-1).length) now.pop();
    if (now.length) work.solidos = now; else delete work.solidos; if (later.length) far.push([k, n, later]);
  }));
  return { ...total, far };
}

export const atStartup = (work, v) => { const [x, z] = toWorld(frameOf(work), (v[0] + v[1]) / 2, (v[2] + v[3]) / 2); return Math.hypot(x - START[0], z - START[1]) - Math.hypot(v[1] - v[0], v[3] - v[2]) / 2 < REACH_AT_STARTUP; };

export function packWalls(far) {
  const hundredths = m => Math.round(m * 100), rows = [], shifts = [], signed = q => { if (!(q >= -32768 && q < 32768)) throw Error(`${q} does not fit in 16 bits`); return q & 65535; }, whole = q => { if (!(q >= 0 && q < 65536)) throw Error(`${q} does not fit in 16 bits`); return q; };
  const works = far.map(([block, work, boxes]) => { for (const v of boxes) { const base = hundredths(v[4]); rows.push([...v.slice(0, 4).map(hundredths).map(signed), whole(base + LOWEST_BASE * 100), whole(hundredths(v[5]) - base), signed(v.length > 7 ? (v.length - 7) * (v[6] ? -1 : 1) : 0)]); shifts.push(...v.slice(7).map(signed)); } return [block, work, boxes.length].map(whole); });
  const tables = [[works, WORK], [rows, ROW], [shifts.map(q => [q]), [1, 2]]], head = Buffer.alloc(HEAD_BYTES); [works, rows, shifts].forEach((l, k) => head.writeUInt32LE(l.length, k * 4)); let at = HEAD_BYTES;
  const columns = tables.map(([l, size]) => { const from = at; at += l.length * size[0] * size[1]; return [from, l.length, ...size]; }); return pack(Buffer.concat([head, Buffer.from(Uint16Array.from(tables.flatMap(([l]) => l.flat())).buffer)]), columns);
}

export function readWalls(d) {
  const b = unpack(gunzipSync(d)), [works, rows] = [b.readUInt32LE(0), b.readUInt32LE(4)], firstRow = HEAD_BYTES + works * WORK[0] * 2, firstShift = firstRow + rows * ROW[0] * 2; let row = 0, shift = 0;
  return Array.from({ length: works }, (_, k) => { const [block, work, count] = [0, 2, 4].map(o => b.readUInt16LE(HEAD_BYTES + k * 6 + o)); return [block, work, Array.from({ length: count }, () => {
    const o = firstRow + row++ * 14, base = b.readUInt16LE(o + 8) / 100 - LOWEST_BASE, cut = b.readInt16LE(o + 12), v = [0, 2, 4, 6].map(q => b.readInt16LE(o + q) / 100); v.push(cm(base), cm(base + b.readUInt16LE(o + 10) / 100)); if (cut) v.push(cut < 0 ? 1 : 0, ...Array.from({ length: Math.abs(cut) }, () => b.readInt16LE(firstShift + shift++ * 2))); return v;
  })]; });
}
