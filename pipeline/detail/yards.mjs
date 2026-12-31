import { heightAt, surfaceAt, roadNear, roadEdge, slopeAt, solidWithin, propWithin, plantWithin, laneWithin, addLane, addProp, freeAt, onPitch, nearParking, parking, clearSpot, pavedAt, buildingsNear, GRASS, YARD, SIDEWALK, WATER } from './town.mjs';
import { Frame, row, paint, dice, hash, CONCRETE, WOOD, PLAIN } from './mesh.mjs'; import { PROPS, EARTHS, hedge, silo } from './props.mjs'; import { isBody, doors } from './faces.mjs';

const LIFT = .05, EDGE_GREEN = paint(0x5a5a40), DIRT = [CONCRETE, 0, 9, 99], TRACK = [CONCRETE, 0, 9, 80], HALF = 1.3, CAR = 1.5, STEP = 1, FARTHEST = 95, STEEPEST = .42, POST = 2.9, P = row(PLAIN);
export const BODIED = /^(casa|galpao|rancho|aviario|miudo|aberto|fundos)/;
const open = s => s === GRASS || s === YARD || s === 8;
const boundsOf = bodies => [Math.min(...bodies.map(s => s[0])), Math.max(...bodies.map(s => s[1])), Math.min(...bodies.map(s => s[2])), Math.max(...bodies.map(s => s[3]))];

function stairFoot(work, frame) {
  const steps = work.own_solids === undefined ? [] : work.solidos.slice(work.own_solids + 1); if (steps.length < 2) return []; const mid = s => [(s[0] + s[1]) / 2, (s[2] + s[3]) / 2], [a, b] = [mid(steps.at(-2)), mid(steps.at(-1))], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], [x, z] = frame.out(b[0] + d[0] * .14, b[1] + d[1] * .14), [X, Z] = frame.out(b[0] + d[0] * 1.14, b[1] + d[1] * 1.14); return [{ x, z, nx: X - x, nz: Z - z, w: 1.1, ground: true }];
}
export function siteOf(work, faces) {
  const bodies = work.solidos.filter(isBody); if (!bodies.length) return null; const frame = Frame.of(work), box = boundsOf(bodies), [cx, cz] = frame.out((box[0] + box[1]) / 2, (box[2] + box[3]) / 2);
  return { work, frame, box, cx, cz, doors: [...stairFoot(work, frame), ...faces.flatMap(f => doors(f).map(([a, b]) => { const u = (a + b) / 2, [x, z] = f.frame.out(u, f.plane), [X, Z] = f.frame.out(u, f.plane + 1); return { x, z, nx: X - x, nz: Z - z, w: b - a, ground: Math.abs(heightAt(X, Z) - f.floor) < .9 }; }))] };
}
export function isRural(site, paved = pavedAt) { let n = 0; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = Math.max(site.box[1] - site.box[0], site.box[3] - site.box[2]) / 2 + 5; if (surfaceAt(site.cx + Math.sin(a) * r, site.cz + Math.cos(a) * r) === GRASS) n++; if (paved(site.cx + Math.sin(a) * r, site.cz + Math.cos(a) * r)) n -= 2; } return n >= 9 && buildingsNear(site.cx, site.cz, 42) < 9; }

function carFits(x, z) { const s = surfaceAt(x, z); return s !== WATER && s !== undefined && !onPitch(x, z, 1) && !solidWithin(x, z, CAR) && !propWithin(x, z, CAR); }
export function route(starts, fits = carFits, reach = FARTHEST, alone = false, step = STEP) {
  const [sx, sz] = starts[0], best = roadNear(sx, sz, reach); if (!best) return null; const cost = new Map(), from = new Map(), heap = [], id = (i, j) => (i + 512) * 1024 + j + 512, spot = (i, j) => [sx + i * step, sz + j * step], cache = new Map();
  const there = (i, j) => { const k = id(i, j); if (!cache.has(k)) { const [x, z] = spot(i, j); cache.set(k, fits(x, z) ? 1 + (plantWithin(x, z, 1.3) ? 9 : 0) + Math.max(0, slopeAt(x, z, 2) - .12) * 14 : 0); } return cache.get(k); };
  const push = v => { heap.push(v); let c = heap.length - 1; while (c && heap[c][0] < heap[c - 1 >> 1][0]) { const p = c - 1 >> 1; [heap[c], heap[p]] = [heap[p], heap[c]]; c = p; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (; ;) { let q = c * 2 + 1; if (q >= heap.length) break; if (q + 1 < heap.length && heap[q + 1][0] < heap[q][0]) q++; if (heap[q][0] >= heap[c][0]) break;[heap[c], heap[q]] = [heap[q], heap[c]]; c = q; } } return top; };
  const guess = (x, z) => Math.max(0, Math.hypot(best.x - x, best.z - z) - 20) * .5;
  for (const [x, z] of starts) { const i = Math.round((x - sx) / step), j = Math.round((z - sz) / step); if (!there(i, j)) continue; cost.set(id(i, j), 0); push([0, i, j, 0]); }
  for (let n = 0; heap.length && n < 26000 / step ** 2; n++) {
    const [, i, j, c] = pop(), k = id(i, j); if (c > cost.get(k)) continue; const [x, z] = spot(i, j), r = roadNear(x, z, 9);
    if (r && r.edge < .4 || !alone && n > 3 && laneWithin(x, z, -.6)) { const path = [[x, z]]; let q = k; while (from.has(q)) { q = from.get(q); path.push(spot((q / 1024 | 0) - 512, q % 1024 - 512)); } path.reverse(); return { path: smooth(path, fits), road: r?.edge < .4 ? r : null }; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const I = i + a, J = j + b; if (Math.max(Math.abs(I), Math.abs(J)) > reach / step) continue; const t = there(I, J); if (!t || a && b && (!there(I, j) || !there(i, J))) continue; const l = (a && b ? 1.414 : 1) * step, w = c + l * t, o = id(I, J); if (w < (cost.get(o) ?? 1e9)) { const [X, Z] = spot(I, J); if (Math.abs(heightAt(X, Z) - heightAt(x, z)) / l > STEEPEST) continue; cost.set(o, w); from.set(o, k); push([w + guess(X, Z), I, J, w]); } }
  }
  return null;
}
function smooth(path, fits) {
  const clear = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .3); let trees = 0; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!fits(x, z)) return false; if (plantWithin(x, z, 1.3)) trees++; } return trees < 2 && Math.abs(heightAt(...b) - heightAt(...a)) < l * STEEPEST; };
  const out = [path[0]]; for (let i = 0; i < path.length - 1;) { let j = Math.min(path.length - 1, i + 14); while (j > i + 1 && !clear(path[i], path[j])) j--; out.push(path[j]); i = j; }
  for (let pass = 0; pass < 2 && out.length > 2; pass++) { const r = [out[0]]; for (let i = 1; i + 1 < out.length; i++) { const a = out[i - 1], b = out[i], c = out[i + 1], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], p = mix(b, a, .25), q = mix(b, c, .25); if (clear(p, q)) r.push(p, q); else r.push(b); } r.push(out.at(-1)); out.splice(0, out.length, ...r); }
  return out;
}

export function planLane(site) {
  const [x0, x1, z0, z1] = site.box, garage = site.doors.filter(d => d.w > 2.1 && d.ground).map(d => [d.x + d.nx * 3, d.z + d.nz * 3]), sides = [[(x0 + x1) / 2, z1 + 3.4], [x0 - 3, (z0 + z1) / 2 + 1], [x1 + 3, (z0 + z1) / 2 + 1], [(x0 + x1) / 2, z0 - 3.4]].map(p => site.frame.out(...p)); const starts = [...garage, ...sides].filter(p => carFits(...p)); if (!starts.length) return null;
  for (const list of garage.length ? [starts.slice(0, 1), starts] : [starts.slice(0, 3), starts]) { const r = route(list); if (r && r.path.length > 1) { addLane(r.path, HALF); site.lane = r.path; site.road = r.road; return r; } }
  return null;
}
const onFoot = (x, z) => { const s = surfaceAt(x, z); return s !== WATER && s !== undefined && !solidWithin(x, z, .45) && !propWithin(x, z, .45); }, tight = (x, z) => { const s = surfaceAt(x, z); return s !== WATER && s !== undefined && !solidWithin(x, z, 1.2) && !propWithin(x, z, 1.2); };
export function keepDoors(site) { for (const d of site.doors) if (d.ground) addLane([[d.x + d.nx * .3, d.z + d.nz * .3], [d.x + d.nx * 1.9, d.z + d.nz * 1.9]], d.w / 2 + .15); }
function keepRing(site) {
  const [x0, x1, z0, z1] = site.box, g = .6, c = [[x0 - g, z0 - g], [x1 + g, z0 - g], [x1 + g, z1 + g], [x0 - g, z1 + g]];
  for (let k = 0; k < 4; k++) addLane([site.frame.out(...c[k]), site.frame.out(...c[(k + 1) % 4])], .4);
}
export function keepWays(site) {
  for (const d of site.doors) {
    if (!d.ground) continue; const at = t => [d.x + d.nx * t, d.z + d.nz * t], wide = d.w > 2.1; let r = wide ? route([at(2.6), at(3.4)], tight, 70, true) : null; if (r && r.path.length > 1) addLane([at(1), ...r.path], 1.6);
    r = route([at(1), at(1.5)], onFoot, 70, true); if (r && r.path.length > 1) { addLane([at(.4), ...r.path], .6); if (!wide) (site.paths ||= []).push(r.path); }
  }
  keepRing(site);
}
export function drawLane(mesh, whole, seed) {
  for (const path of unpaved(whole)) drawTrack(mesh, path, seed);
}
function unpaved(path) { const out = []; let run = []; for (let i = 0; i < path.length; i++) { const next = path[i + 1], bare = !pavedAt(...path[i]); if (bare) run.push(path[i]); if (!bare || !next) { if (run.length > 1) out.push(run); run = []; } } return out; }
function drawTrack(mesh, path, seed) {
  const earth = paint(EARTHS[seed % EARTHS.length]), dense = [path[0]]; for (let i = 0; i + 1 < path.length; i++) { const a = path[i], b = path[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.5)); for (let k = 1; k <= n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const frame = new Frame(dense[0][0], dense[0][1], 1, 0), rims = dense.map((p, i) => { const a = dense[Math.max(0, i - 1)], b = dense[Math.min(dense.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, w = i === dense.length - 1 ? 1.35 : 1 + (hash(...p) % 100 - 50) / 500; return [-1.45, -.95, .95, 1.45].map(o => [p[0] - dense[0][0] + nx * o * w, LIFT, p[1] - dense[0][1] + nz * o * w]); });
  const at = p => [(p[0] + dense[0][0]) % 100, (p[2] + dense[0][1]) % 100]; mesh.in(frame, () => mesh.strip(rims, [EDGE_GREEN, earth, earth, EDGE_GREEN], seed % 3 ? TRACK : DIRT, at));
}

export function yardRect(site, roll, others) {
  const [x0, x1, z0, z1] = site.box, f = site.frame, want = [-roll.between(3.5, 8), roll.between(3.5, 8), -roll.between(3.5, 9), roll.between(5, 10)], r = [x0 - 1.9, x1 + 1.9, z0 - 1.9, z1 + 2], ends = [x0 + want[0], x1 + want[1], z0 + want[2], z1 + want[3]];
  const good = (x, z) => { const s = surfaceAt(x, z); return open(s) && roadEdge(x, z) > 1.8 && slopeAt(x, z) < .5 && !solidWithin(x, z, .6, b => b.tag.work !== site.work) && !others.some(o => o !== site && o.rect && (([u, v]) => u > o.rect[0] - .8 && u < o.rect[1] + .8 && v > o.rect[2] - .8 && v < o.rect[3] + .8)(o.frame.into(x, z))); };
  const stuck = [false, false, false, false];
  for (let n = 0; n < 24 && !stuck.every(Boolean); n++) for (let k = 0; k < 4; k++) { if (stuck[k]) continue; const sign = k % 2 ? 1 : -1, next = r[k] + sign * .5; if (sign * (next - ends[k]) > 0) { stuck[k] = true; continue; } const across = k < 2, a = across ? r[2] : r[0], b = across ? r[3] : r[1], m = Math.max(2, Math.ceil((b - a) / 2)); let bad = 0; for (let i = 0; i <= m; i++) { const t = a + (b - a) * i / m; if (!good(...f.out(...across ? [next, t] : [t, next]))) bad++; } if (bad) stuck[k] = true; else r[k] = next; }
  site.rect = r; return r;
}
export function drawEarth(mesh, site, roll) {
  if (pavedAt(...site.frame.out((site.box[0] + site.box[1]) / 2, site.box[3] + 2.5))) return null;
  const [x0, x1, z0, z1] = site.box, r = site.rect, f = site.frame, earth = paint(roll.pick(EARTHS)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, n = 22, wave = [roll() * 6, roll() * 6], rings = [[], []]; let area = 0;
  for (let k = 0; k < n; k++) {
    const a = k / n * 2 * Math.PI, dx = Math.sin(a), dz = Math.cos(a), limit = Math.min(dx > .01 ? (r[1] - .5 - cx) / dx : dx < -.01 ? (r[0] + .5 - cx) / dx : 99, dz > .01 ? (r[3] - .5 - cz) / dz : dz < -.01 ? (r[2] + .5 - cz) / dz : 99), wall = Math.min(dx > .01 ? (x1 - cx) / dx : dx < -.01 ? (x0 - cx) / dx : 99, dz > .01 ? (z1 - cz) / dz : dz < -.01 ? (z0 - cz) / dz : 99), front = dz > .3 ? 1 : dz < -.3 ? .45 : .7;
    const far = wall + Math.min(limit - wall, 7.5) * front * (.78 + .16 * Math.sin(a * 3 + wave[0]) + .1 * Math.sin(a * 5 + wave[1])), out = Math.max(wall + .9, far); rings[0].push([cx + dx * (out - .75), LIFT, cz + dz * (out - .75)]); rings[1].push([cx + dx * out, LIFT, cz + dz * out]);
  }
  mesh.in(f, () => mesh.strip(Array.from({ length: n + 1 }, (_, k) => [[cx + (rings[0][k % n][0] - cx) * .12, LIFT, cz + (rings[0][k % n][2] - cz) * .12], rings[0][k % n], rings[1][k % n]]), [earth, earth, EDGE_GREEN], DIRT, p => [p[0], p[2]]));
  return rings[1];
}
export function drawApron(mesh, site, roll, reach = [1.8, 3.2]) {
  const [x0, x1, z0, z1] = site.box, f = site.frame, earth = paint(roll.pick(EARTHS)), points = [], add = (a, b) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let i = 0; i < n; i++) points.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }; add([x0, z1], [x1, z1]); add([x1, z1], [x1, z0]); add([x1, z0], [x0, z0]); add([x0, z0], [x0, z1]);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, sides = points.map(([x, z]) => { const ex = x <= x0 + .01 ? -1 : x >= x1 - .01 ? 1 : 0, ez = z <= z0 + .01 ? -1 : z >= z1 - .01 ? 1 : 0, room = roll.between(...reach); let t = .4; while (t < room) { const [X, Z] = f.out(x + ex * (t + .3), z + ez * (t + .3)); if (!open(surfaceAt(X, Z)) || pavedAt(X, Z) || solidWithin(X, Z, .1, b => b.tag.work !== site.work)) break; t += .3; } return [[x - Math.sign(x - cx) * .3, LIFT, z - Math.sign(z - cz) * .3], [x + ex * Math.max(.2, t - .6), LIFT, z + ez * Math.max(.2, t - .6)], [x + ex * t, LIFT, z + ez * t]]; });
  mesh.in(f, () => mesh.strip([...sides, sides[0]], [earth, earth, EDGE_GREEN], DIRT, p => [p[0], p[2]]));
}

const STYLES = ['wire', 'wire', 'wire', 'rail', 'rail', 'hedge', 'none'];
export function fence(mesh, site, roll, props, tally) {
  const style = roll.pick(STYLES); if (style === 'none') return false; const r = site.rect, f = site.frame, h = style === 'hedge' ? roll.between(.95, 1.35) : roll.between(1.05, 1.2), white = roll() < .25, color = paint(white ? 0xe4e2da : roll.pick([0x6b5644, 0x7d6a55, 0x5b4a3a])), placed = [];
  const corners = [[r[0], r[3]], [r[1], r[3]], [r[1], r[2]], [r[0], r[2]]].map(([u, v]) => [u + roll.between(-.4, .4), v + roll.between(-.4, .4)]);
  const good = (x, z, wide) => [-.35, .35].every(d => open(surfaceAt(x + d, z + d)) && open(surfaceAt(x + d, z - d))) && roadEdge(x, z) > 1.6 && !solidWithin(x, z, .3) && !propWithin(x, z, .3) && !laneWithin(x, z, wide) && !onPitch(x, z, .6) && !nearParking(x, z, 3.6) && !site.doors.some(d => { const dx = x - d.x, dz = z - d.z, out = dx * d.nx + dz * d.nz; return out > -.3 && out < (d.w > 2.1 ? 5 : 2) && Math.abs(dx * d.nz - dz * d.nx) < d.w / 2 + .6; });
  for (let k = 0; k < 4; k++) {
    const a = corners[k], b = corners[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], fine = Math.ceil(l / .25), ok = Array.from({ length: fine + 1 }, (_, i) => good(...f.out(...at(i / fine)), .3));
    for (let i = 0; i <= fine;) { if (!ok[i]) { i++; continue; } let j = i; while (j < fine && ok[j + 1]) j++; const long = (j - i) * l / fine; if (long > 2) { const m = Math.max(1, Math.round(long / POST)); placed.push(Array.from({ length: m + 1 }, (_, q) => at((i + (j - i) * q / m) / fine))); } i = j + 1; }
  }
  if (!placed.length) return false;
  const tall = placed.map(run => run.map(() => 0));
  for (const run of placed) for (let i = 0; i + 1 < run.length; i++) {
    const [a, b] = [run[i], run[i + 1]], [ax, az] = f.out(...a), [bx, bz] = f.out(...b), l = Math.hypot(bx - ax, bz - az), g = new Frame(ax, az, (bx - ax) / l, (bz - az) / l);
    const tone = white ? PLAIN : WOOD, tallness = Math.round(h * 20) / 20, unit = Math.round(l * 2) / 2 || .5, last = i + 2 === run.length;
    mesh.tiny(() => {
      if (style === 'hedge') { const up = Math.round(tallness * (.94 + hash(ax, az, 3) % 12 / 100) * 20) / 20; mesh.piece(`hedge${unit},${up}`, g, m => hedge(m, -.04, unit + .04, up), l / unit); return; }
      const stake = m => m.box(-.05, .05, -.4, tallness, -.05, .05, color, row(tone), 'b'), key = `${style}${unit},${tallness},${color}`;
      if (last) mesh.piece('post' + key, g.at(l, 0), stake);
      mesh.piece(key, g, m => { stake(m); if (style === 'rail') for (const y of [.42, .82]) { m.wall(0, unit, y - .06, y + .06, .055, color, row(tone)); m.quad([unit, y - .06, .03], [0, y - .06, .03], [0, y + .06, .03], [unit, y + .06, .03], color, row(tone)); m.quad([0, y + .06, .055], [unit, y + .06, .055], [unit, y + .06, .03], [0, y + .06, .03], color, P); } else for (const y of [.48, .94]) { m.both([0, y - .007, .006], [unit, y - .007, .006], [unit, y + .007, .006], [0, y + .007, .006], paint(0x8e9395), P); } }, l / unit);
    });
    tally.fence += l; if (i % 2 && i + 2 < run.length) continue; const [ex, ez] = f.out(...run[Math.min(run.length - 1, i + 2)]), long = i % 2 ? l : Math.hypot(ex - ax, ez - az), w = style === 'hedge' ? .32 : .07, box = [0, long, -w, w, -.6, h]; props.push([g, box]); addProp(g, box, heightAt(...g.out(long / 2, 0)), 'fence');
  }
  const ends = placed.flatMap(run => [run[0], run.at(-1)]).map(p => f.out(...p)); let gate = null;
  for (const p of ends) for (const q of ends) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (p !== q && d > 1.6 && d < 6.5 && laneWithin((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0) && (!gate || Math.abs(d - 3.6) < Math.abs(gate.d - 3.6))) gate = { p, q, d }; }
  if (gate) {
    for (const p of [gate.p, gate.q]) mesh.piece('gatepost' + white, new Frame(p[0], p[1], f.e, f.s), m => m.box(-.11, .11, -.5, 1.5, -.11, .11, paint(white ? 0xe4e2da : 0x5b4a3a), row(white ? PLAIN : WOOD), 'b'));
    const dx = (gate.q[0] - gate.p[0]) / gate.d, dz = (gate.q[1] - gate.p[1]) / gate.d, inward = (site.cx - gate.p[0]) * -dz + (site.cz - gate.p[1]) * dx > 0 ? 1 : -1, leaf = Math.min(2.6, gate.d * (gate.d < 2.6 ? .8 : .55)), swing = (from, k) => { const g = new Frame(from[0], from[1], -dz * k, dx * k); return clearSpot(g, [.12, leaf, -.06, .06]) && [.5, .8, 1.1, leaf / 2 + .5, leaf].every(t => { const p = g.out(t, 0); return !laneWithin(...p, .02) && !solidWithin(...p, .95) && !propWithin(...p, .1); }) ? g : null; }, g = swing(gate.p, inward) || swing(gate.q, inward) || swing(gate.p, -inward) || swing(gate.q, -inward), clear = !!g;
    if (clear) { mesh.tiny(() => mesh.piece(`leaf${leaf.toFixed(1)}${color}`, g, mesh => { for (const x of [.2, leaf]) mesh.box(x - .04, x + .04, .12, 1.2, -.03, .03, color, row(white ? PLAIN : WOOD), ''); for (const y of [.25, .55, .85, 1.13]) mesh.box(.2, leaf, y - .045, y + .045, -.02, .02, color, row(white ? PLAIN : WOOD), 'de'); mesh.beam([.25, .3, .03], [leaf - .05, 1.1, .03], .035, color, row(white ? PLAIN : WOOD)); })); const box = [.12, leaf, -.06, .06, -.4, 1.2]; props.push([g, box]); addProp(g, box, heightAt(...g.out(leaf / 2, 0)), 'gate'); }
    tally.gates++; site.gate = gate;
  }
  tally.fences++; site.fence = style; return true;
}

const VARIANTS = 6, WANTED = [['tank', .5], ['firewood', .5], ['clothes', .5], ['patch', .6], ['kennel', .4], ['cart', .25], ['coop', .25], ['tractor', .22], ['drums', .22], ['bales', .15], ['trough', .15], ['bricks', .12]];
export const doorway = (site, x, z, r) => site.doors.some(d => { const dx = x - d.x, dz = z - d.z, out = dx * d.nx + dz * d.nz, wide = d.w > 2.1; return out > -1 && out < (wide ? 6.5 : 2.6) + r && Math.abs(dx * d.nz - dz * d.nx) < d.w / 2 + (wide ? .8 : .5) + r; });
export function place(mesh, site, name, x, z, turn, roll, props, tally) {
  const p = PROPS[name], [w, d] = p.size, base = new Frame(x, z, site.frame.e, site.frame.s).at(0, 0, turn), spots = []; for (const u of [-1, -.5, 0, .5, 1]) for (const v of [-1, 0, 1]) spots.push(base.out(u * w / 2, v * d / 2));
  if (!clearSpot(base, [-w / 2, w / 2, -d / 2, d / 2], 1.6) || spots.some(([X, Z]) => !open(surfaceAt(X, Z)) || !freeAt(X, Z, .45) || laneWithin(X, Z, .45) || roadEdge(X, Z) < 1.9 || doorway(site, X, Z, 0) || plantWithin(X, Z, .7) || nearParking(X, Z, 3) || onPitch(X, Z, 1))) return false;
  if (Math.max(...spots.map(q => heightAt(...q))) - Math.min(...spots.map(q => heightAt(...q))) > .3 * Math.max(w, d)) return false;
  const kind = Math.floor(roll() * VARIANTS), draw = m => p.draw(m, dice(kind * 7.3, name.length * 3.1, 77)); if (p.far) mesh.piece(name + kind, base, draw); else mesh.tiny(() => mesh.piece(name + kind, base, draw));
  if (p.top) { const boxes = p.thin ? [[-w / 2 + .05, w / 2 - .05, -.12, .12, -.4, p.top]] : [[-w / 2 + .15, w / 2 - .15, -d / 2 + .12, d / 2 - .12, -.4, p.top]]; for (const b of boxes) { props.push([base, b]); addProp(base, b, heightAt(x, z), name); } } else addProp(base, [-w / 2, w / 2, -d / 2, d / 2, -.4, .05], heightAt(x, z), 'low');
  tally.things[name] = (tally.things[name] || 0) + 1; return true;
}
export function furnish(mesh, site, roll, props, tally) {
  const r = site.rect, [x0, x1, z0, z1] = site.box, f = site.frame, wanted = WANTED.filter(([, k]) => roll() < k).map(w => w[0]); let done = 0; const most = 2 + Math.floor(roll() * 4);
  for (const name of wanted) {
    if (done >= most) break; const [w, d] = PROPS[name].size;
    for (let t = 0; t < 14; t++) { const turn = Math.floor(roll() * 4) * Math.PI / 2 + roll.between(-.12, .12), side = Math.floor(turn / (Math.PI / 2) + .5) % 2, hw = (side ? d : w) / 2 + .5, hd = (side ? w : d) / 2 + .5; if (r[1] - r[0] < hw * 2 || r[3] - r[2] < hd * 2) break; const u = roll.between(r[0] + hw, r[1] - hw), v = roll.between(r[2] + hd, r[3] - hd); if (u > x0 - hw && u < x1 + hw && v > z0 - hd && v < z1 + hd) continue; if (v > z1 && roll() < .5 && name !== 'patch' && name !== 'tractor' && name !== 'cart') continue; const [x, z] = f.out(u, v); if (place(mesh, site, name, x, z, turn, roll, props, tally)) { done++; break; } }
  }
  return done;
}
export function silos(mesh, site, roll, props, tally) {
  const [x0, x1, z0, z1] = site.box, long = Math.max(x1 - x0, z1 - z0), many = long > 60 ? 2 : 1; let n = 0; if (solidWithin(...site.frame.out(x0 - 1.6, z0 + 2), 3, b => b.tag.work?.nome.startsWith('silo')) || solidWithin(...site.frame.out(x1 + 1.6, z0 + 2), 3, b => b.tag.work?.nome.startsWith('silo'))) n = 1;
  const along = x1 - x0 >= z1 - z0, spots = along ? [[x0 - 1.8, (z0 + z1) / 2 - 3.4], [x1 + 1.8, (z0 + z1) / 2 - 3.4], [x0 - 1.8, (z0 + z1) / 2 + 3.4], [x1 + 1.8, (z0 + z1) / 2 + 3.4], [x0 + 6, z0 - 1.8], [x1 - 6, z0 - 1.8]] : [[(x0 + x1) / 2 - 3.4, z0 - 1.8], [(x0 + x1) / 2 + 3.4, z0 - 1.8], [x0 - 1.8, z0 + 6], [x1 + 1.8, z0 + 6]];
  for (const [u, v] of spots) { if (n >= many) break; const [x, z] = site.frame.out(u, v); if (!open(surfaceAt(x, z)) || !clearSpot(new Frame(x, z, site.frame.e, site.frame.s), [-1.1, 1.1, -1.1, 1.1], 1.5) || !freeAt(x, z, 1.25) || laneWithin(x, z, 1.4) || roadEdge(x, z) < 3 || doorway(site, x, z, 1) || plantWithin(x, z, 1.6)) continue; const g = new Frame(x, z, site.frame.e, site.frame.s); mesh.piece('silo' + n, g, m => silo(m, 5.2 + n * .7)); const b = [-1, 1, -1, 1, -1, 5.2]; props.push([g, b]); addProp(g, b, heightAt(x, z), 'silo'); n++; tally.silos++; }
}
export { parking };
