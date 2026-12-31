import { roads, surfaceAt, heightAt, slopeAt, solidWithin, propWithin, clearSpot, freeAt, laneWithin, plantWithin, roadNear, addProp, onPitch, GRASS, YARD, SIDEWALK, WATER, TOWN } from './town.mjs';
import { Frame, row, paint, dice, CONCRETE, WOOD, PLAIN, BRICK, BLOCK } from './mesh.mjs'; import { PROPS } from './props.mjs'; import { board } from './signs.mjs';
const P = row(PLAIN), SLAB = row(CONCRETE), WALK = 1.35, CURB = .15, HIGH = .14, STEP = 4, LOT = 12, DEEP = 24, KINDS = new Set(['residential']);

export function openStreets(near) {
  const out = [];
  for (const r of roads) {
    if (!KINDS.has(r.class) || !r.paved || r.bridge) continue; const line = [];
    for (let i = 0; i + 3 < r.p.length; i += 2) { const [ax, az, bx, bz] = r.p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / STEP)); for (let k = i ? 1 : 0; k <= n; k++) line.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
    if (line.length < 4) continue; const mid = line[line.length >> 1]; if (Math.hypot(mid[0] - TOWN[0], mid[1] - TOWN[1]) > 2600) continue;
    for (const side of [1, -1]) {
      let run = []; const close = () => { if (run.length > 3) out.push({ road: r, side, run }); run = []; };
      for (let i = 0; i < line.length; i++) {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * side, nz = (b[0] - a[0]) / l * side, at = d => [line[i][0] + nx * (r.wide / 2 + d), line[i][1] + nz * (r.wide / 2 + d)], [x, z] = at(0);
        const ok = [.5, 1, 1.4].every(d => surfaceAt(...at(d)) === GRASS) && [.3, .9, 1.5].every(d => { const o = roadNear(...at(d), 14, q => !q.bridge && q !== r); return (!o || o.edge > 1.6) && !solidWithin(...at(d), .35) && !laneWithin(...at(d), .5); }) && slopeAt(...at(1)) < .4 && near(x, z);
        if (ok) run.push({ x, z, nx, nz }); else close();
      }
      close();
    }
  }
  return out;
}
export function pave(meshAt, { run }, tally) {
  const mesh = meshAt(run[0].x, run[0].z), f = new Frame(run[0].x, run[0].z, 1, 0), at = (p, d, y) => [p.x + p.nx * d - run[0].x, y, p.z + p.nz * d - run[0].z], curb = paint(0xb9b6ac), slab = paint(0xa8a49a);
  const rims = run.map(p => [at(p, 0, HIGH), at(p, CURB, HIGH), at(p, WALK, HIGH - .01)]);
  mesh.in(f, () => { mesh.strip(rims, [curb, curb, slab], SLAB, v => [v[0] % 100, v[2] % 100]); mesh.tiny(() => { for (let i = 0; i + 1 < run.length; i++) { const [p, q] = [run[i], run[i + 1]], flip = (q.x - p.x) * p.nz - (q.z - p.z) * p.nx < 0, l = [at(p, 0, -.05), at(q, 0, -.05), at(q, 0, HIGH), at(p, 0, HIGH)], [a, b, c, d] = flip ? l : [l[1], l[0], l[3], l[2]]; mesh.fan([a, b, c, d], curb, SLAB, null, [-p.nx, 0, -p.nz]); } }); });
  for (let i = 0; i + 1 < run.length; i++) tally.sidewalk += Math.hypot(run[i + 1].x - run[i].x, run[i + 1].z - run[i].z);
}
export function lotsAlong({ run, road }) {
  const out = []; let from = 0; for (let i = 1; i < run.length; i++) { const l = Math.hypot(run[i].x - run[from].x, run[i].z - run[from].z); if (l < LOT) continue; const a = run[from], b = run[i], f = Frame.facing((a.x + b.x) / 2 + a.nx * WALK, (a.z + b.z) / 2 + a.nz * WALK, -a.nx, -a.nz); from = i; let ok = true; for (const u of [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4]) for (let v = -1; v > -DEEP; v -= 2) { const [x, z] = f.out(u, v); if (surfaceAt(x, z) !== GRASS || solidWithin(x, z, 1.4) || propWithin(x, z, 1) || laneWithin(x, z, .5) || onPitch(x, z, 1) || (roadNear(x, z, 12)?.edge ?? 9) < 1) ok = false; } if (ok) out.push({ f, l, road, level: Math.max(...[-4, 4].flatMap(u => [-6, -15].map(v => heightAt(...f.out(u, v))))) - Math.min(...[-4, 4].flatMap(u => [-6, -15].map(v => heightAt(...f.out(u, v))))) }); }
  return out;
}
export function stake(mesh, { f, l }, roll, tally) { for (const u of [-l / 2, l / 2]) mesh.tiny(() => mesh.piece('stake', f.at(u, -.4), m => { m.box(-.04, .04, -.3, .7, -.04, .04, paint(0xe8e4da), P, 'b'); m.box(-.042, .042, .55, .7, -.042, .042, paint(0xb8322a), P, 'b'); })); tally.stakes += 2; }
export function forSale(mesh, { f }, props, tally) { const g = f.at(0, -1.2); if (!clearSpot(g, [-1, 1, -.1, .15], 1.2)) return; mesh.piece('sale', g, mesh => { for (const s of [-.8, .8]) mesh.box(s - .04, s + .04, -.4, 1.75, -.04, .04, paint(0x7a6a58), row(WOOD), 'b'); board(mesh, -1, 1, 1, 1.72, .04, [0xf0e23a, 0xb0201c], 'VENDE-SE', .3); mesh.quad([1, 1, .035], [-1, 1, .035], [-1, 1.72, .035], [1, 1.72, .035], paint(0x9c9a92), P); }); const b = [-1, 1, -.08, .14, -.5, 1.72]; props.push([g, b]); addProp(g, b, heightAt(g.x, g.z), 'sale'); tally.sales++; }
export function site(mesh, { f }, roll, props, tally) {
  const w = roll.between(7, 9), d = roll.between(8, 11), v1 = -5, v0 = v1 - d, ground = [[-w / 2, v0], [w / 2, v0], [w / 2, v1], [-w / 2, v1], [0, v1]].map(p => heightAt(...f.out(...p))), high = Math.max(...ground), brick = paint(roll.pick([0xb0663f, 0xa85c3a, 0xb8734c])), gray = paint(0xa9a59b), rise = roll.pick([.8, 1.4, 2.7, 2.7]);
  const home = (u, v) => high - heightAt(...f.out(u, v)) + .12, wall = (u0, w0, u1, w1, tall) => { const l = Math.hypot(u1 - u0, w1 - w0), n = Math.max(1, Math.round(l / 2)), g = f.at(u0, w0, 0), dir = [(u1 - u0) / l, (w1 - w0) / l], fr = new Frame(g.x, g.z, f.e * dir[0] - f.s * dir[1], f.s * dir[0] + f.e * dir[1]); mesh.in(fr, () => { for (let i = 0; i < n; i++) { const a = l * i / n, b = l * (i + 1) / n, ya = home(u0 + dir[0] * a, w0 + dir[1] * a), yb = home(u0 + dir[0] * b, w0 + dir[1] * b), t = tall - (i % 3 === 1 ? .2 : 0); for (const z of [.07, -.07]) { const q = [[a, ya, z], [b, yb, z], [b, yb + t, z], [a, ya + t, z]]; mesh.quad(...(z > 0 ? q : [q[1], q[0], q[3], q[2]]), brick, row(BRICK)); } mesh.quad([a, ya + t, .07], [b, yb + t, .07], [b, yb + t, -.07], [a, ya + t, -.07], brick, row(BRICK)); } const m = home((u0 + u1) / 2, (w0 + w1) / 2), box = [0, l, -.08, .08, -1.5, m + tall]; props.push([fr, box]); addProp(fr, box, heightAt(...fr.out(l / 2, 0)), 'building site'); }); };
  mesh.in(f, () => { const n = 3; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]].map(([a, b]) => { const u = -w / 2 + w * a / n, v = v0 + d * b / n; return [u, home(u, v), v]; }); mesh.quad(...c, gray, SLAB); } for (const [a, b] of [[[-w / 2, v1], [w / 2, v1]], [[w / 2, v1], [w / 2, v0]], [[w / 2, v0], [-w / 2, v0]], [[-w / 2, v0], [-w / 2, v1]]]) mesh.quad([a[0], -.6, a[1]], [b[0], -.6, b[1]], [b[0], home(...b), b[1]], [a[0], home(...a), a[1]], gray, SLAB); for (const [u, v] of [[-w / 2 + .1, v1 - .1], [w / 2 - .1, v1 - .1], [-w / 2 + .1, v0 + .1], [w / 2 - .1, v0 + .1], [0, v0 + .1], [0, v1 - .1]]) { const y = home(u, v); mesh.box(u - .1, u + .1, y, y + 2.75, v - .1, v + .1, gray, SLAB, 'b'); mesh.tiny(() => { for (const e of [-.06, .06]) mesh.box(u + e - .008, u + e + .008, y + 2.75, y + 3.3, v - .008, v + .008, paint(0x6a4a38), P, 'b'); }); } });
  wall(-w / 2, v0, w / 2, v0, rise); wall(-w / 2, v0, -w / 2, v1, rise); wall(w / 2, v1, w / 2, v0 + 2, Math.max(.8, rise - .6)); wall(-w / 2, v1, -w * .12, v1, rise); wall(w * .12, v1, w / 2, v1, Math.max(.8, rise - .4));
  for (const [name, u] of [['bricks', -w / 2 + 1.2], ['bricks', w / 2 - 1]]) { const g = f.at(u, -2.6, roll.between(-.3, .3)), p = PROPS[name]; if (!freeAt(g.x, g.z, 1)) continue; mesh.piece(name + 'site' + (u > 0), g, m => p.draw(m, dice(u > 0, 3, 79))); const b = [-1.05, 1.05, -.5, .5, -.4, p.top]; props.push([g, b]); addProp(g, b, heightAt(g.x, g.z), name); } tally.building++;
}
