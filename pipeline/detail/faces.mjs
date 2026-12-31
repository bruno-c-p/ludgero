import { triangles } from './block_file.mjs'; import { Frame } from './mesh.mjs'; import { floorAt, heightAt, roadNear, solidWithin } from './town.mjs';

const C = .25, TALLEST = 13, WALLS = new Set([1, 4, 5, 6, 7, 29, 30, 37]), OPEN = new Set([2, 13, 17, 22, 24, 27, 34, 35]), PLANE = .04;
const SIDES = { a: s => [[s[0], s[3]], [1, 0], s[1] - s[0]], d: s => [[s[1], s[3]], [0, -1], s[3] - s[2]], f: s => [[s[1], s[2]], [-1, 0], s[1] - s[0]], e: s => [[s[0], s[2]], [0, 1], s[3] - s[2]] };
export const isBody = s => s[5] > 1.8 && s[4] < .5 && s[1] - s[0] > 1.5 && s[3] - s[2] > 1.5;

export function facesOf(block, work) {
  const bodies = work.solidos.filter(isBody); if (work.cola || !bodies.length) return [];
  const floor = floorAt(work.a, work.b, work.D, work.alt), home = Frame.of(work, floor), faces = [];
  for (const s of bodies) for (const [side, f] of Object.entries(SIDES)) { const [at, d, W] = f(s), n = [-d[1], d[0]]; if (W < 2) continue; faces.push({ side, s, W, H: Math.min(s[5], TALLEST), at, d, n, near: [], floor, work }); }
  let letters = 0;
  for (const t of triangles(block, work)) {
    const P = t.points, y0 = Math.min(P[0][1], P[1][1], P[2][1]), y1 = Math.max(P[0][1], P[1][1], P[2][1]); if (y1 < 0) continue;
    const u = P[1].map((v, k) => v - P[0][k]), v = P[2].map((q, k) => q - P[0][k]), N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], S = Math.hypot(...N); if (S < 1e-7) continue; if (S < .012 && Math.abs(N[1]) < S * .2 && y0 > 1.9) letters++;
    for (const f of faces) {
      if (y0 > f.H + .4) continue; const q = P.map(p => [(p[0] - f.at[0]) * f.d[0] + (p[2] - f.at[1]) * f.d[1], p[1], (p[0] - f.at[0]) * f.n[0] + (p[2] - f.at[1]) * f.n[1]]), lo = Math.min(q[0][2], q[1][2], q[2][2]), hi = Math.max(q[0][2], q[1][2], q[2][2]);
      if (lo < -.4 || lo > 1.3 || hi > 3 || Math.max(q[0][0], q[1][0], q[2][0]) < 0 || Math.min(q[0][0], q[1][0], q[2][0]) > f.W) continue;
      f.near.push({ q, lo, hi, area: S / 2, facing: (N[0] * f.n[0] + N[2] * f.n[1]) / S, kind: t.kind, color: t.color });
    }
  }
  for (const f of faces) {
    const planes = new Map(); for (const t of f.near) if (t.facing > .95 && t.hi - t.lo < .02) { const k = Math.round(t.lo / PLANE); planes.set(k, (planes.get(k) || 0) + t.area * (WALLS.has(t.kind) ? 1 : t.kind === 13 ? .5 : .05)); }
    const best = [...planes].sort((a, b) => b[1] - a[1])[0]; f.plane = 0; f.nu = Math.ceil(f.W / C); f.ny = Math.ceil(f.H / C); f.cells = new Uint8Array(f.nu * f.ny); if (!best || best[1] < f.W * .8) { f.solid = false; continue; }
    f.solid = true; const k = best[0]; f.plane = Math.max(...f.near.filter(t => t.facing > .95 && t.hi - t.lo < .02 && Math.abs(t.lo / PLANE - k) <= 1 && t.area > .3).map(t => t.lo), k * PLANE - PLANE); f.colors = [];
    for (const t of f.near) {
      const wall = t.facing > .95 && Math.abs(t.lo - f.plane) < .05 && Math.abs(t.hi - f.plane) < .05 && (WALLS.has(t.kind) || t.kind === 13 && t.area > 1.5); if (wall) f.colors.push([t.area, t.color, t.kind]);
      const us = t.q.map(p => p[0] / C), ys = t.q.map(p => p[1] / C), u0 = Math.max(0, Math.floor(Math.min(...us) + .02)), u1 = Math.min(f.nu - 1, Math.ceil(Math.max(...us) - .02) - 1), v0 = Math.max(0, Math.floor(Math.min(...ys) + .02)), v1 = Math.min(f.ny - 1, Math.ceil(Math.max(...ys) - .02) - 1);
      if (!wall && t.hi < f.plane + .004) { if (!OPEN.has(t.kind) || t.facing < .5) continue; }
      const [a, b, c] = [0, 1, 2].map(i => [us[i], ys[i]]), det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      for (let i = u0; i <= u1; i++) for (let j = v0; j <= v1; j++) { const o = j * f.nu + i; if (!wall) { f.cells[o] |= OPEN.has(t.kind) && t.facing > .5 ? 6 : 2; continue; } const x = i + .5 - a[0], y = j + .5 - a[1], p = (x * (c[1] - a[1]) - (c[0] - a[0]) * y) / det, q = ((b[0] - a[0]) * y - x * (b[1] - a[1])) / det; if (p > -.02 && q > -.02 && p + q < 1.02) f.cells[o] |= 1; }
    }
    f.near = null; const [x, z] = home.out(...f.at); f.frame = new Frame(x, z, home.e * f.d[0] - home.s * f.d[1], home.s * f.d[0] + home.e * f.d[1]);
    f.color = f.colors.sort((a, b) => b[0] - a[0])[0]?.[1] || [200, 195, 185]; f.kind = f.colors[0]?.[2] ?? 4; f.colors = null;
  }
  const found = faces.filter(f => f.solid); found.letters = letters; return found;
}

export const blank = (f, u0, u1, y0, y1) => { const a = Math.floor(u0 / C + 1e-6), b = Math.ceil(u1 / C - 1e-6), c = Math.floor(y0 / C + 1e-6), d = Math.ceil(y1 / C - 1e-6); if (a < 0 || b > f.nu || c < 0 || d > f.ny) return false; for (let j = c; j < d; j++) for (let i = a; i < b; i++) if (f.cells[j * f.nu + i] !== 1) return false; return true; };
export const mark = (f, u0, u1, y0, y1) => { for (let j = Math.max(0, Math.floor(y0 / C)); j < Math.min(f.ny, Math.ceil(y1 / C)); j++) for (let i = Math.max(0, Math.floor(u0 / C)); i < Math.min(f.nu, Math.ceil(u1 / C)); i++) f.cells[j * f.nu + i] |= 2; };
export function runs(f, y0, y1, least) { const out = []; let from = null; for (let i = 0; i <= f.nu; i++) { const ok = i < f.nu && (i + 1) * C <= f.W + 1e-6 && blank(f, i * C, (i + 1) * C, y0, y1); if (ok && from === null) from = i; if (!ok && from !== null) { if ((i - from) * C >= least) out.push([from * C, i * C]); from = null; } } return out; }
export function doors(f) { const out = []; let from = null; const open = i => { let n = 0; for (let j = 1; j < 7; j++) if (f.cells[j * f.nu + i] & 4) n++; return n >= 5; }; for (let i = 0; i <= f.nu; i++) { const ok = i < f.nu && f.ny > 7 && open(i); if (ok && from === null) from = i; if (!ok && from !== null) { const w = (i - from) * C; if (w >= .7 && w < 6.5) out.push([from * C, i * C]); from = null; } } return out; }
export function exposure(f, u) {
  const own = b => b.tag.work !== f.work, front = r => f.frame.out(u, f.plane + r); for (const r of [.5, 1.1, 1.8]) if (solidWithin(...front(r), .2, b => own(b) && b.top > f.floor + 1.6)) return null;
  const [x, z] = front(.5), road = roadNear(x, z, 48); if (!road) return null; const dx = road.x - x, dz = road.z - z, d = Math.hypot(dx, dz) || 1, nx = -f.frame.s, nz = f.frame.e; if (d > 3 && (dx * nx + dz * nz) / d < .35) return null;
  for (let t = 2.5; t < d - 1; t += 2) if (solidWithin(x + dx / d * t, z + dz / d * t, .3, b => own(b) && b.top > f.floor + 2.6)) return null;
  return road;
}
export const groundBelow = (f, u, off = .3) => heightAt(...f.frame.out(u, f.plane + off)) - f.floor;
