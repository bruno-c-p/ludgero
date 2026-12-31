import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { heightAt, floorAt, X0, Z0 } from '../ground.mjs'; import { readPlants } from '../blood/split_plants.mjs'; import { Frame } from './mesh.mjs'; import { pieces, readWalls } from '../blood/drawn_solids.mjs';
export { heightAt, floorAt };

const GAME = new URL('../../game/', import.meta.url), CELL = 8, key = (i, j) => i * 100003 + j;
const surface = gunzipSync(readFileSync(new URL('data/surf.bin', GAME)));
export const GRASS = 0, YARD = 3, SIDEWALK = 4, WATER = 6;
export const surfaceAt = (x, z) => surface[Math.floor(z - Z0) * 8192 + Math.floor(x - X0)];
export const world = JSON.parse(readFileSync(new URL('data/world.json', GAME)));
export const NORTH = world.north.z, TOWN = [10, -30];
const LOT_X = -2600, LOT_Z = -1700, LOT_SIDE = 4600, LOTS = 2048, photo = () => execFileSync(process.env.PYTHON || 'python3', ['-c', `import sys\nfrom PIL import Image\nImage.MAX_IMAGE_PIXELS = None\nim = Image.open(sys.argv[1]).convert('RGB').split()[1]\nsys.stdout.buffer.write(im.crop((0, 0, im.width, im.width)).resize((${LOTS}, ${LOTS}), Image.BOX).tobytes())`, new URL('blood/quintal.webp', GAME).pathname], { maxBuffer: 1e8 });
let lots = null;
export const pavedAt = (x, z) => { lots ||= photo(); const u = Math.floor((x - LOT_X) / LOT_SIDE * LOTS), v = Math.floor((z - LOT_Z) / LOT_SIDE * LOTS); return u >= 0 && v >= 0 && u < LOTS && v < LOTS && lots[v * LOTS + u] > 90; };
const ON_FOOT = new Set(['footway', 'path', 'steps', 'cycleway']);
export const slopeAt = (x, z, r = 4) => Math.hypot(heightAt(x + r, z) - heightAt(x - r, z), heightAt(x, z + r) - heightAt(x, z - r)) / (2 * r);

const NONE = []; let stamp = 0;
class Cells {
  constructor() { this.m = new Map(); }
  add(x0, z0, x1, z1, item) { for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const k = key(i, j), l = this.m.get(k); if (l) l.push(item); else this.m.set(k, [item]); } }
  at(x, z) { return this.m.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []; }
around(x, z, r) { const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL); if (i0 === i1 && j0 === j1) return this.m.get(key(i0, j0)) || NONE; const out = [], turn = ++stamp; for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const v of this.m.get(key(i, j)) || NONE) if (v.stamp !== turn) { v.stamp = turn; out.push(v); } return out; }
}

const flat = p => typeof p[0] === 'number' ? p : p.flat();
export const roads = world.roads.map((r, id) => ({ id, class: r[0], wide: r[1], paved: r[2] === 1 || r[2] === 2, bridge: r[4], name: r[5], p: flat(r[6]), foot: ON_FOOT.has(r[0]) }));
const roadCells = new Cells();
for (const r of roads) for (let i = 0; i + 3 < r.p.length; i += 2) { const [ax, az, bx, bz] = r.p.slice(i, i + 4), s = { r, ax, az, bx, bz }, m = r.wide / 2 + 2; roadCells.add(Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m, s); }
export function roadNear(x, z, reach = 60, accept = r => !r.foot && !r.bridge) {
  let best = null;
  for (let ring = CELL; !best && ring < reach * 2; ring *= 2) for (const s of roadCells.around(x, z, Math.min(ring, reach))) {
    if (!accept(s.r)) continue; const dx = s.bx - s.ax, dz = s.bz - s.az, l = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (z - s.az) * dz) / l)), px = s.ax + dx * t, pz = s.az + dz * t, d = Math.hypot(x - px, z - pz), edge = d - s.r.wide / 2;
    if (d < reach && (!best || edge < best.edge)) best = { edge, d, x: px, z: pz, dir: [dx / Math.sqrt(l), dz / Math.sqrt(l)], road: s.r };
  }
  return best;
}
export const roadEdge = (x, z, reach = 12) => roadNear(x, z, reach, r => !r.bridge)?.edge ?? 99;

export const pitches = [...readFileSync(new URL('blood/jogo/pitches.blood', new URL('../', GAME)), 'utf8').matchAll(/^ {4}\[([-\d., ]+)\],$/gm)].map(m => m[1].split(',').map(Number));
export const onPitch = (x, z, gap = 0) => pitches.some(([X, Z, e, s, hx, hz]) => Math.abs((x - X) * e + (z - Z) * s) < hx + gap && Math.abs((z - Z) * e - (x - X) * s) < hz + gap);
export const parking = [...readFileSync(new URL('blood/jogo/patios.blood', new URL('../', GAME)), 'utf8').matchAll(/\((-?[\d.]+), (-?[\d.]+), (-?[\d.]+), \d+, \d+, \d+\)/g)].map(m => m.slice(1, 4).map(Number));
export const nearParking = (x, z, r = 3.4) => parking.some(p => Math.hypot(p[0] - x, p[1] - z) < r);

const solidCells = new Cells(), propCells = new Cells(), plantCells = new Cells(), laneCells = new Cells();
export function addSolid(frame, s, base, tag, cells = solidCells) {
  const [cx, cz] = frame.out((s[0] + s[1]) / 2, (s[2] + s[3]) / 2), hx = (s[1] - s[0]) / 2, hz = (s[3] - s[2]) / 2, r = Math.hypot(hx, hz), box = { x: cx, z: cz, e: frame.e, s: frame.s, hx, hz, low: base + s[4], top: base + s[5], tag };
  cells.add(cx - r, cz - r, cx + r, cz + r, box); return box;
}
export const addProp = (frame, s, base, tag) => addSolid(frame, s, base, tag, propCells);
const gapTo = (b, x, z) => { const dx = x - b.x, dz = z - b.z; return Math.hypot(Math.max(0, Math.abs(dx * b.e + dz * b.s) - b.hx), Math.max(0, Math.abs(dz * b.e - dx * b.s) - b.hz)); };
const stands = (b, x, z) => { const g = heightAt(x, z); return b.top > g + .3 && b.low < g + 2.1; };
export function solidWithin(x, z, r, accept = () => true) { for (const b of solidCells.around(x, z, r)) if (accept(b) && stands(b, x, z) && gapTo(b, x, z) < r) return b; return null; }
export function buildingsNear(x, z, r) { const seen = new Set(); for (const b of solidCells.around(x, z, r)) if (b.tag.work && !b.tag.work.cola && b.hx > 1.5 && b.hz > 1.5 && Math.hypot(b.x - x, b.z - z) < r) seen.add(b.tag.work); return seen.size; }
export function propWithin(x, z, r) { for (const b of propCells.around(x, z, r)) if (gapTo(b, x, z) < r) return b; return null; }
export const freeAt = (x, z, r) => !solidWithin(x, z, r) && !propWithin(x, z, r);

export function clearSpot(frame, box, street = 1.2) { const n = Math.max(1, Math.ceil((box[1] - box[0]) / .5)), m = Math.max(1, Math.ceil((box[3] - box[2]) / .5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [x, z] = frame.out(box[0] + (box[1] - box[0]) * i / n, box[2] + (box[3] - box[2]) * j / m), s = surfaceAt(x, z); if (s === SIDEWALK || s === WATER || roadEdge(x, z) < street) return false; } return true; }
export const addPlant = (x, z, kind) => plantCells.add(x, z, x, z, { x, z, kind });
export function plantWithin(x, z, r) { for (const p of plantCells.around(x, z, r)) if (Math.hypot(p.x - x, p.z - z) < r) return p; return null; }
export const addLane = (points, half) => { for (let i = 0; i + 1 < points.length; i++) { const [a, b] = [points[i], points[i + 1]]; laneCells.add(Math.min(a[0], b[0]) - half, Math.min(a[1], b[1]) - half, Math.max(a[0], b[0]) + half, Math.max(a[1], b[1]) + half, { a, b, half }); } };
export function laneWithin(x, z, r) { for (const { a, b, half } of laneCells.around(x, z, r)) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < half + r) return true; } return false; }

export function fill(blocks) {
  for (const { name, head } of blocks) for (const w of head.obras) {
    const f = Frame.of(w), y = w.cola ? null : floorAt(w.a, w.b, w.D, w.alt);
    for (const s of w.solidos) { const base = y ?? heightAt(...f.out((s[0] + s[1]) / 2, (s[2] + s[3]) / 2)); addSolid(f, s, base, { block: name, work: w }); }
    for (const t of w.plantas) addPlant(...f.out(t[1], t[2]), t[0]);
  }
  const listed = JSON.parse(readFileSync(new URL('blood/quadras.json', GAME))); for (const [c, w, boxes] of readWalls(readFileSync(new URL('blood/far_walls.bin', GAME)))) (listed[c].obras[w].solidos ||= []).push(...boxes);
  for (const q of listed) for (const w of q.obras) { const f = Frame.of(w); for (const v of w.solidos || []) if (Math.min(v[1] - v[0], v[3] - v[2]) < .6 || v.length > 6) for (const s of pieces(v)) if (Math.min(s[1] - s[0], s[3] - s[2]) < .6) addSolid(f, s, w.y ?? 0, { block: q.nome, listed: true }); }
  const raw = f => readFileSync(new URL('blood/' + f, GAME)), { squares } = readPlants(raw('mato.bin'), raw('far_plants.bin'));
  for (const q of squares) for (let at = 0; at < q.plants.length; at += 14) addPlant(q.plants.readFloatLE(at), q.plants.readFloatLE(at + 4), q.plants[at + 10]);
}
