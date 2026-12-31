import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { gunzipSync } from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { pack, unpack } from './pack.mjs'; import { matrix as placed, withoutDetail } from './detail/block_file.mjs'; import { roadNear } from './detail/town.mjs'; import { readPlants, splitPlants } from './blood/split_plants.mjs';

const ROOT = new URL('../', import.meta.url), BLOCKS = new URL('game/arv/q/', ROOT), BLOOD = new URL('game/blood/', ROOT);
const COLUMNS = { p: [Uint16Array, 3], N: [Int8Array, 3], c: [Uint8Array, 3], u: [Int16Array, 2], k: [Uint16Array, 1] }, CONCRETE = 12, GLASS = 34, BLUE_PANEL = 24, BLUES = [0x4c7fb0, 0x3d6791, 0x3f78b8].map(h => [16, 8, 0].map(k => { const v = (h >> k & 255) / 255; return 255 * Math.sqrt(v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); })), EDGE = .04;
const STEP = .28, SILL = .02, STEEP = .2, SIDE = .15, FENCE = [-.35, .12], GROUND = .25, PANEL = 2;

export function readBlock(file) {
  let b = gunzipSync(file); if (b.toString('latin1', 0, 4) === 'PLN1') b = unpack(b);
  const n = b.readUInt32LE(0), block = JSON.parse(b.subarray(4, 4 + n)), start = 4 + n, take = (T, at, count) => new T(b.buffer.slice(b.byteOffset + start + at, b.byteOffset + start + at + count * T.BYTES_PER_ELEMENT));
  if (!block.comum) return { block, body: b.subarray(start) };
  for (const g of meshes(block)) { g.data = { i: take(g.n < 65536 ? Uint16Array : Uint32Array, g.i, g.t) }; for (const [q, [T, width]] of Object.entries(COLUMNS)) g.data[q] = take(T, g[q], g.n * width); }
  return { block };
}

export function writeBlock({ block, body }) {
  if (body) return joined(block, [body]);
  const queues = { p: [], N: [], c: [], u: [], k: [], i: [] }, sizes = { p: 0, N: 0, c: 0, u: 0, k: 0, i: 0 }, seen = new Map(), list = meshes(block);
  const places = list.map(g => Object.fromEntries(Object.keys(queues).map(q => { const a = g.data[q], bytes = Buffer.from(a.buffer, a.byteOffset, a.byteLength), key = q + bytes.toString('latin1'); if (!seen.has(key)) { seen.set(key, sizes[q]); queues[q].push(bytes); sizes[q] += bytes.length; } return [q, seen.get(key)]; })));
  const parts = [], starts = {}; let at = 0; for (const q in queues) { const gap = (4 - at % 4) % 4; parts.push(Buffer.alloc(gap), ...queues[q]); starts[q] = at + gap; at += gap + sizes[q]; }
  list.forEach((g, i) => { for (const q in queues) g[q] = starts[q] + places[i][q]; });
  return joined(block, parts);
}

export function withoutBases(block) {
  delete block.base_at; withoutDetail(block);
  for (const w of block.obras) { w.malhas = w.malhas.filter(g => !g.base); delete w.base; if (w.own_solids !== undefined) w.solidos.length = w.own_solids; }
}

function joined(block, parts) {
  let text = Buffer.from(JSON.stringify(block, (key, value) => key === 'data' ? undefined : value)); text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 32)]); const head = Buffer.alloc(4); head.writeUInt32LE(text.length);
  return pack(Buffer.concat([head, text, ...parts]));
}

export const shellOf = w => w.malhas.find(g => g.de === undefined && !g.base && !g.detail);
const meshes = block => [...block.obras.flatMap(w => w.malhas.filter(g => g.de === undefined)), ...block.comum];
const axes = w => { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); return [(w.b[0] - w.a[0]) / l, (w.b[1] - w.a[1]) / l]; };
const content = ({ block, body }) => (body?.toString('latin1') ?? '') + JSON.stringify(block, function (key, value) { return this.data && key !== 'data' && (key === 'i' || key in COLUMNS) ? 0 : ArrayBuffer.isView(value) ? Buffer.from(value.buffer, value.byteOffset, value.byteLength).toString('base64') : value; }), sameContent = (a, b) => content(readBlock(a)) === content(readBlock(b));
const toWorld = (w, x, z) => { const [e, s] = axes(w); return [w.a[0] + e * x - s * z, w.a[1] + s * x + e * z]; }, toLocal = (w, X, Z) => { const [e, s] = axes(w), x = X - w.a[0], z = Z - w.a[1]; return [x * e + z * s, z * e - x * s]; };
const position = (g, i) => [0, 1, 2].map(k => g.m[k] + g.data.p[i + g.n * k] / 65535 * g.e[k]), material = (g, i) => g.T[g.data.k[i]][0], quantized = (g, k, v) => Math.round((v - g.m[k]) / g.e[k] * 65535);

export function staircases(g) {
  const flights = new Map(), { data: { i: ix, N } } = g;
  for (let t = 0; t < g.t; t += 3) {
    const v = [ix[t], ix[t + 1], ix[t + 2]]; if (material(g, v[0]) !== CONCRETE || N[v[0] + g.n] < 120) continue;
    const P = v.map(i => position(g, i)), [x, y, z] = [0, 1, 2].map(k => [Math.min(...P.map(q => q[k])), Math.max(...P.map(q => q[k]))]);
    if (Math.abs(z[1] - z[0] - STEP) > .015 || y[1] - y[0] > .01) continue;
    const key = x.map(q => q.toFixed(1)).join(), f = flights.get(key) || flights.set(key, { x, tops: new Map() }).get(key); f.tops.set(z[0].toFixed(2), y[0]);
  }
  return [...flights.values()].map(({ x, tops }) => ({ x, steps: [...tops].map(([z, y]) => [+z, y]).sort((a, b) => a[0] - b[0]) })).filter(f => f.steps.length > 1 && f.steps.every(([z, y], i, l) => !i || Math.abs(z - l[i - 1][0] - STEP) < .02 && y < l[i - 1][1]));
}

function raiseSteps(g, { x, steps }) {
  const n = steps.length, rise = (steps[0][1] - steps[n - 1][1]) / (n - 1), sill = steps[0][1] + rise; if (rise <= STEEP || Math.abs(sill) > .06) return 0;
  const drop = sill - SILL - (steps[n - 1][1] - rise), wanted = steps.map((_, i) => sill - SILL - i * drop / n), z0 = steps[0][0] - .01, z1 = steps[n - 1][0] + STEP + .01;
  for (let i = 0; i < g.n; i++) { const q = position(g, i); if (material(g, i) !== CONCRETE || q[0] < x[0] - .01 || q[0] > x[1] + .01 || q[2] < z0 || q[2] > z1) continue; const k = steps.findIndex(s => Math.abs(s[1] - q[1]) < .004); if (k >= 0) g.data.p[i + g.n] = quantized(g, 1, wanted[k]); }
  return 1;
}

function openShell(g, x0, x1) {
  const extra = [], out = [[], []], { p, N, c, u, k, i: ix } = g.data, near = g.l ?? null, row = i => ({ p: [p[i], p[i + g.n], p[i + 2 * g.n]], N: [N[i], N[i + g.n], N[i + 2 * g.n]], c: [c[i], c[i + g.n], c[i + 2 * g.n]], u: [u[i], u[i + g.n]], k: k[i] });
  const mix = (a, b, t) => { const m = q => a[q].map((v, j) => Math.round(v + (b[q][j] - v) * t)); return { p: m('p'), N: a.N, c: m('c'), u: m('u'), k: a.k }; }, X = r => g.m[0] + r.p[0] / 65535 * g.e[0];
  const clip = (poly, at, keepLow) => { const r = []; poly.forEach((a, j) => { const b = poly[(j + 1) % poly.length], da = keepLow ? at - X(a) : X(a) - at, db = keepLow ? at - X(b) : X(b) - at; if (da >= 0) r.push(a); if (da >= 0 !== db >= 0) r.push(mix(a, b, da / (da - db))); }); return r; };
  let cut = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const side = near === null || t < near ? 0 : 1, v = [ix[t], ix[t + 1], ix[t + 2]], P = v.map(i => position(g, i)), lo = Math.min(...P.map(q => q[0])), hi = Math.max(...P.map(q => q[0]));
    if (hi <= x0 + EDGE || lo >= x1 - EDGE || P.some(q => q[2] < FENCE[0] || q[2] > FENCE[1]) || Math.max(...P.map(q => q[1])) < GROUND) { out[side].push(...v); continue; }
    cut++; for (const [at, low] of [[x0, true], [x1, false]]) { const poly = clip(v.map(row), at, low); for (let j = 1; j + 1 < poly.length; j++) for (const r of [poly[0], poly[j], poly[j + 1]]) { out[side].push(g.n + extra.length); extra.push(r); } }
  }
  if (!cut) return 0;
  const n = g.n + extra.length, grow = (a, width, q) => { const r = new a.constructor(n * width); for (let w = 0; w < width; w++) { r.set(a.subarray(w * g.n, (w + 1) * g.n), w * n); extra.forEach((e, j) => { r[w * n + g.n + j] = width === 1 ? e[q] : e[q][w]; }); } return r; };
  for (const [q, [, width]] of Object.entries(COLUMNS)) g.data[q] = grow(g.data[q], width, q);
  g.n = n; g.data.i = (n < 65536 ? Uint16Array : Uint32Array).from([...out[0], ...out[1]]); g.t = g.data.i.length; if (near !== null) g.l = out[0].length; return cut;
}

function openFence(block, front, x0, x1) {
  let changed = 0; const shell = shellOf(front); if (shell) changed += openShell(shell, x0, x1);
  for (const use of front.malhas) {
    if (use.de === undefined) continue; const piece = block.comum[use.de], kept = [], width = piece.n ? Math.max(...Array.from({ length: piece.n }, (_, i) => position(piece, i)[0])) : 0;
    const low = Math.min(...Array.from({ length: piece.n }, (_, i) => position(piece, i)[0])), tall = Math.max(...Array.from({ length: piece.n }, (_, i) => position(piece, i)[1]));
    for (const M of use.M) {
      const plain = M.length < 12, [x, y, z] = plain ? M : [M[3], M[7], M[11]], scale = plain ? M[4] ?? 1 : 1, a = x + low * scale, b = x + width * scale;
      if (!plain || M[3] || z < FENCE[0] || z > FENCE[1] || y + tall < GROUND || b <= x0 + EDGE || a >= x1 - EDGE) { kept.push(M); continue; }
      changed++; if (width - low < PANEL * .9) continue;
      for (const [s, e] of [[a, x0], [x1, b]]) if (e - s > .25) { const k = (e - s) / (width - low); kept.push([+(s - low * k).toFixed(2), y, z, 0, +k.toFixed(3)]); }
    }
    use.M = kept;
  }
  front.malhas = front.malhas.filter(g => g.de === undefined || g.M.length);
  front.solidos = front.solidos.flatMap(s => { if (s[2] < FENCE[0] || s[3] > FENCE[1] || s[1] <= x0 + EDGE || s[0] >= x1 - EDGE || s[5] < GROUND) return [s]; changed++; return [[s[0], x0], [x1, s[1]]].filter(([a, b]) => b - a > .1).map(([a, b]) => [+a.toFixed(3), +b.toFixed(3), ...s.slice(2)]); });
  return changed;
}

function entrances(block, count) {
  let changed = 0;
  for (const house of block.obras) {
    if (!/^(casa|fundos) /.test(house.nome) || !shellOf(house)) continue; const id = house.nome.split(' ')[1], front = block.obras.filter(w => w.nome.startsWith('frente ') && id.startsWith(w.nome.split(' ')[1])).sort((a, b) => b.nome.length - a.nome.length)[0];
    for (const flight of staircases(shellOf(house))) {
      const raised = raiseSteps(shellOf(house), flight); count.raised += raised; changed += raised; if (!front) continue;
      const foot = flight.steps.at(-1)[0] + STEP, ends = flight.x.map(x => toLocal(front, ...toWorld(house, x, foot))), x0 = Math.min(ends[0][0], ends[1][0]) - SIDE, x1 = Math.max(ends[0][0], ends[1][0]) + SIDE; if (Math.max(ends[0][1], ends[1][1]) < -SIDE) continue;
      const opened = openFence(block, front, x0, x1); if (opened) { count.opened++; changed += opened; }
    }
  }
  return changed;
}

function retire(name, block, count) {
  const listed = /skip_list=\[(.*?)\]/.exec(readFileSync(new URL(`pipeline/cidade/q_${name}.py`, ROOT), 'utf8')), skipped = new Set([...(listed?.[1] ?? '').matchAll(/'([^']+)'/g)].map(m => m[1])), kept = block.obras.filter(w => !skipped.has(w.nome)), gone = block.obras.length - kept.length;
  block.obras = kept; count.retired += gone; return gone;
}

function glazing(block, count) {
  let changed = 0;
  for (const g of meshes(block)) {
    const { c, k, p, i: ix } = g.data, panels = new Map();
    for (let t = 0; t < ix.length; t += 6) { const v = [...new Set(ix.subarray(t, t + 6))]; if (v.length !== 4 || v.some(i => material(g, i) !== BLUE_PANEL || !BLUES.some(q => { const shade = c[i] / q[0]; return shade > .6 && shade < 1.05 && [1, 2].every(j => Math.abs(c[i + j * g.n] - shade * q[j]) < 3); }))) continue; const P = v.map(i => position(g, i)), h = Math.max(...P.map(q => q[1])) - Math.min(...P.map(q => q[1])), w = Math.max(...P.map(q => Math.hypot(q[0] - P[0][0], q[2] - P[0][2]))); if (h > .9 && w > 3.5) panels.set(v, [w, h]); }
    for (const [v, [w, h]] of panels) { g.T.push([GLASS, glassSeed(count.glass++), +w.toFixed(3), +h.toFixed(3)]); for (const i of v) { k[i] = g.T.length - 1; for (let q = 0; q < 3; q++) c[i + q * g.n] = 255; } changed++; }
  }
  return changed;
}
const glassSeed = n => { const hash = v => { const s = Math.sin(v) * 43758.5453; return s - Math.floor(s); }; for (let s = n * 7 + 3.5; ; s++) if (hash(s * 3.17) > .7) return s; };

const OPEN_ROAD = .3, ROOM = .5, THIN = .8;
function clippedShell(g, along, from, to, low, high) {
  const extra = [], out = [[], []], { p, N, c, u, k, i: ix } = g.data, near = g.l ?? null, across = along ? 0 : 2, axis = along ? 2 : 0, row = i => ({ p: [p[i], p[i + g.n], p[i + 2 * g.n]], N: [N[i], N[i + g.n], N[i + 2 * g.n]], c: [c[i], c[i + g.n], c[i + 2 * g.n]], u: [u[i], u[i + g.n]], k: k[i] }), at = r => g.m[axis] + r.p[axis] / 65535 * g.e[axis];
  const mix = (a, b, t) => { const m = q => a[q].map((v, j) => Math.round(v + (b[q][j] - v) * t)); return { p: m('p'), N: a.N, c: m('c'), u: m('u'), k: a.k }; }, clip = (poly, limit, below) => { const r = []; poly.forEach((a, j) => { const b = poly[(j + 1) % poly.length], da = below ? limit - at(a) : at(a) - limit, db = below ? limit - at(b) : at(b) - limit; if (da >= 0) r.push(a); if (da >= 0 !== db >= 0) r.push(mix(a, b, da / (da - db))); }); return r; }; let cut = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const side = near === null || t < near ? 0 : 1, v = [ix[t], ix[t + 1], ix[t + 2]], P = v.map(i => position(g, i)), a = Math.min(...P.map(q => q[axis])), b = Math.max(...P.map(q => q[axis]));
    if (b <= from + EDGE || a >= to - EDGE || P.some(q => q[across] < low || q[across] > high) || Math.max(...P.map(q => q[1])) < GROUND) { out[side].push(...v); continue; }
    cut++; for (const [limit, below] of [[from, true], [to, false]]) { const poly = clip(v.map(row), limit, below); for (let j = 1; j + 1 < poly.length; j++) for (const r of [poly[0], poly[j], poly[j + 1]]) { out[side].push(g.n + extra.length); extra.push(r); } }
  }
  if (!cut) return 0; const n = g.n + extra.length;
  for (const [q, [, width]] of Object.entries(COLUMNS)) { const was = g.data[q], r = new was.constructor(n * width); for (let w = 0; w < width; w++) { r.set(was.subarray(w * g.n, (w + 1) * g.n), w * n); extra.forEach((e, j) => { r[w * n + g.n + j] = width === 1 ? e[q] : e[q][w]; }); } g.data[q] = r; }
  g.n = n; g.data.i = (n < 65536 ? Uint16Array : Uint32Array).from([...out[0], ...out[1]]); g.t = g.data.i.length; if (near !== null) g.l = out[0].length; return cut;
}
function clearRoads(block, count) {
  let changed = 0;
  for (const w of block.obras) {
    if (!w.nome.startsWith('frente ')) continue; const cuts = [];
    for (const s of w.solidos) { const along = s[3] - s[2] > s[1] - s[0], [a, b] = along ? [s[2], s[3]] : [s[0], s[1]]; if (s[5] < .4 || Math.min(s[1] - s[0], s[3] - s[2]) > THIN) continue; const middle = along ? (s[0] + s[1]) / 2 : (s[2] + s[3]) / 2, n = Math.max(1, Math.ceil((b - a) / .25)); let from = null; for (let i = 0; i <= n + 1; i++) { const t = a + (b - a) * Math.min(i, n) / n, hit = i <= n && (roadNear(...toWorld(w, along ? middle : t, along ? t : middle), 9, r => !r.foot && !r.bridge)?.edge ?? 9) < -OPEN_ROAD; if (hit && from === null) from = t; if (!hit && from !== null) { cuts.push([along, from - ROOM, t + ROOM, middle]); from = null; } } }
    for (const [along, from, to, middle] of cuts) {
      const low = middle - .45, high = middle + .45, inside = (x, z) => { const t = along ? z : x, o = along ? x : z; return t > from && t < to && o > low && o < high; }; count.crossings++; changed++;
      for (const g of w.malhas) if (g.de === undefined && !g.base) clippedShell(g, along, from, to, low, high);
      for (const use of w.malhas) if (use.de !== undefined) { const piece = block.comum[use.de], box = [0, 2].map(k => { const l = Array.from({ length: piece.n }, (_, i) => position(piece, i)[k]); return (Math.min(...l) + Math.max(...l)) / 2; }); use.M = use.M.filter(m => { const q = placed(m), x = q[0] * box[0] + q[2] * box[1] + q[3], z = q[8] * box[0] + q[10] * box[1] + q[11]; return !inside(x, z); }); }
      w.malhas = w.malhas.filter(g => g.de === undefined || g.M.length);
      w.solidos = w.solidos.flatMap(s => { const [a, b, o0, o1] = along ? [s[2], s[3], s[0], s[1]] : [s[0], s[1], s[2], s[3]]; if (b <= from || a >= to || o0 < low || o1 > high) return [s]; return [[a, from], [to, b]].filter(([p, q]) => q - p > .1).map(([p, q]) => along ? [s[0], s[1], +p.toFixed(3), +q.toFixed(3), ...s.slice(4)] : [+p.toFixed(3), +q.toFixed(3), ...s.slice(2)]); });
    }
  }
  return changed;
}
function lines(block, count) {
  let changed = 0;
  for (const w of block.obras) if (/^campo/.test(w.nome)) for (const g of w.malhas) { if (g.de !== undefined || g.detail || g.base) continue; const { i: ix, N } = g.data; for (let t = 0; t < ix.length; t += 3) { const P = [0, 1, 2].map(q => position(g, ix[t + q])), up = (P[1][2] - P[0][2]) * (P[2][0] - P[0][0]) - (P[1][0] - P[0][0]) * (P[2][2] - P[0][2]); if (Math.max(...P.map(q => q[1])) - Math.min(...P.map(q => q[1])) > .01 || up > -1e-6 || P[0][1] > .5) continue; [ix[t + 1], ix[t + 2]] = [ix[t + 2], ix[t + 1]]; for (let q = 0; q < 3; q++) { N[ix[t + q]] = 0; N[ix[t + q] + g.n] = 127; N[ix[t + q] + 2 * g.n] = 0; } changed++; } }
  count.lines += changed; return changed;
}

const TILE_ROOF = 10, NEAR_BLACK = [71, 106, 128], TERRACOTTA = [157, 179, 167], AGED = [126, 159, 171];
function tiles(name, block, count) {
  let changed = 0; const old = /^b_sitio|^b_resto/.test(name) ? .3 : .52;
  for (const w of block.obras) for (const g of w.malhas) {
    if (g.de !== undefined || g.base || g.detail || !g.T.some(t => Math.round(t[0]) === TILE_ROOF)) continue; const h = Math.abs(Math.sin(w.a[0] * 12.9898 + w.a[1] * 78.233) * 43758.5453) % 1; if (h > .84) continue; const wanted = h < .84 * old ? TERRACOTTA : AGED, { c } = g.data; let hits = 0;
    for (let i = 0; i < g.n; i++) { if (material(g, i) !== TILE_ROOF) continue; const v = [0, 1, 2].map(k => c[i + k * g.n]), shade = v[1] / NEAR_BLACK[1]; if (NEAR_BLACK.some((q, k) => Math.abs(v[k] - q * shade) > 2.6)) continue; wanted.forEach((q, k) => { c[i + k * g.n] = Math.min(255, Math.round(q * shade)); }); hits++; }
    if (hits) { changed++; count.roofs++; }
  }
  return changed;
}

const table = readFileSync(new URL('blood/jogo/pitches.blood', ROOT), 'utf8'), pitches = [...table.matchAll(/^ {4}\[([-\d., ]+)\],$/gm)].map(m => m[1].split(',').map(Number));
const onPitch = (x, z) => pitches.some(([X, Z, e, s, hx, hz]) => Math.abs((x - X) * e + (z - Z) * s) < hx && Math.abs((z - Z) * e - (x - X) * s) < hz);
function plantRule() {
  const cells = new Map(), size = 16, list = JSON.parse(readFileSync(new URL('lista.json', BLOCKS))).filter(q => q && q.nome);
  for (const q of list) for (const w of q.obras) for (const s of w.solidos) {
    if (s[5] <= 1.5 || Math.min(s[1] - s[0], s[3] - s[2]) < 1.2) continue;
    const gap = q.nome.startsWith('z_gap') ? .4 : 0, box = [s[0] - gap, s[1] + gap, s[2] - gap, s[3] + gap], corners = [[0, 2], [1, 2], [1, 3], [0, 3]].map(([i, j]) => toWorld(w, box[i], box[j])), [x, z] = [0, 1].map(k => corners.map(c => Math.floor(c[k] / size)));
    for (let i = Math.min(...x); i <= Math.max(...x); i++) for (let j = Math.min(...z); j <= Math.max(...z); j++) { const k = i + ',' + j; (cells.get(k) || cells.set(k, []).get(k)).push([w, box]); }
  }
  return (x, z) => onPitch(x, z) || (cells.get(Math.floor(x / size) + ',' + Math.floor(z / size)) || []).some(([w, b]) => { const [u, v] = toLocal(w, x, z); return u > b[0] && u < b[1] && v > b[2] && v < b[3]; });
}

function cleanPlants(block, blocked, count) {
  let changed = 0;
  for (const w of block.obras) { const kept = w.plantas.filter(t => !blocked(...toWorld(w, t[1], t[2]))); changed += w.plantas.length - kept.length; w.plantas = kept; }
  count.plants += changed; return changed;
}

function cleanLoosePlants(blocked) {
  const files = ['mato.bin', 'far_plants.bin'].map(f => new URL(f, BLOOD)), plants = readPlants(...files.map(f => readFileSync(f))); let gone = 0;
  plants.squares = plants.squares.map(q => { const kept = []; for (let at = 0; at < q.plants.length; at += 14) { if (blocked(q.plants.readFloatLE(at), q.plants.readFloatLE(at + 4))) gone++; else kept.push(q.plants.subarray(at, at + 14)); } return { ...q, plants: Buffer.concat(kept) }; }).filter(q => q.plants.length);
  if (gone) { const { near, far } = splitPlants(plants); writeFileSync(files[0], near); writeFileSync(files[1], far); }
  return gone;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const blocked = plantRule(), count = { retired: 0, raised: 0, opened: 0, glass: 0, roofs: 0, crossings: 0, lines: 0, plants: 0 }, changed = [], check = process.argv.includes('--check'); let same = 0, total = 0;
  for (const f of readdirSync(BLOCKS).filter(f => f.endsWith('.bin')).sort()) {
    const file = readFileSync(new URL(f, BLOCKS)), read = readBlock(file); total++;
    if (check) { same += sameContent(writeBlock(read), file); continue; }
    const street = read.block.comum && !f.startsWith('z_') && (f.startsWith('b_') || read.block.obras.some(w => w.nome.startsWith('frente ')));
    if ((read.block.comum ? retire(f.slice(0, -4), read.block, count) + glazing(read.block, count) + tiles(f.slice(0, -4), read.block, count) + clearRoads(read.block, count) + lines(read.block, count) : 0) + (street ? entrances(read.block, count) : 0) + cleanPlants(read.block, blocked, count)) { if (read.block.comum) withoutBases(read.block); writeFileSync(new URL(f, BLOCKS), writeBlock(read)); changed.push(f.slice(0, -4)); }
  }
  if (check) { console.log(same, 'of', total, 'blocks come back identical'); process.exit(same === total ? 0 : 1); }
  console.log(changed.length, 'blocks repaired', count, 'loose plants removed', cleanLoosePlants(blocked)); if (changed.length) for (const step of ['foundations.mjs', 'blocks.mjs']) execFileSync(process.execPath, [fileURLToPath(new URL(step, import.meta.url)), ...changed], { stdio: ['ignore', 'ignore', 'inherit'] });
}
