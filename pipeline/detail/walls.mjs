import { runs, blank, mark, exposure, groundBelow, doors } from './faces.mjs'; import { solidWithin } from './town.mjs';
import { row, paint, dice, PLASTER, CONCRETE, WOOD, SHUTTER, PLAIN, GLASS, ZINC } from './mesh.mjs';

const FRAMES = [0xe4e4e0, 0xe4e4e0, 0x4a3428, 0x2c2f32, 0xb9bdbd], WOODS = [0x5b3a28, 0x6f4a38, 0x7a5a42, 0x3f4e44], SHUTTERS = [0x8b8f91, 0xb9b3a4, 0x5c6a72, 0x7d4a3c, 0x4f5f52, 0xd4d2ca], DARKER = .62, STOREY = 2.95, SILL = 1.05, SPACING = 3.3, LONG = 6, LONG_HOUSE = 5;
const darker = (c, k) => c.map(v => Math.round(v * Math.sqrt(k)));

const steps = v => Math.round(v * 20) / 20;
export function windowAt(mesh, f, c, y, w, h, frame, seed, sill = true) {
  const W = steps(w), H = steps(h), variant = seed % 3; mesh.tiny(() => mesh.piece(`window${W},${H},${frame},${variant},${sill}`, Object.assign(f.frame.at(c, f.plane), { y }), m => {
    m.wall(-W / 2 - .06, W / 2 + .06, -.06, H + .06, .015, frame, row(PLAIN)); const halves = W > 1.3 ? 2 : 1;
    for (let i = 0; i < halves; i++) m.wall(-W / 2 + W * i / halves + (i ? .025 : 0), -W / 2 + W * (i + 1) / halves - (i < halves - 1 ? .025 : 0), 0, H, .03, paint(0xffffff), [GLASS, 41.5 + variant * 97 + i * 13, +(W / halves).toFixed(2), H]);
    if (sill) m.box(-W / 2 - .1, W / 2 + .1, -.13, -.06, 0, .1, paint(0xb9b4a8), row(CONCRETE), 'bt');
  }));
  mark(f, c - w / 2, c + w / 2, y, y + h);
}
export function doorAt(mesh, f, c, w, h, color, kind = WOOD, frame = paint(0xd8d6ce)) {
  const W = steps(w), H = steps(h); mesh.tiny(() => mesh.piece(`door${W},${H},${color},${kind},${frame}`, f.frame.at(c, f.plane), m => { m.wall(-W / 2 - .08, W / 2 + .08, 0, H + .08, .015, frame, row(PLAIN)); m.wall(-W / 2, W / 2, .02, H, .03, color, kind === SHUTTER ? row(SHUTTER, 0, W, H) : row(kind)); }));
  mark(f, c - w / 2, c + w / 2, 0, h);
}
function base(mesh, f, u0, u1, color, height) { if (!blank(f, u0, u1, 0, height)) return 0; const low = Math.max(-1, Math.min(...[0, .25, .5, .75, 1].map(t => groundBelow(f, u0 + (u1 - u0) * t, .1))) - .1); mesh.tiny(() => mesh.wall(u0, u1, Math.min(0, low), height, f.plane + .012, color, row(f.kind === 6 || f.kind === 5 ? PLASTER : f.kind))); return 1; }
function pipe(mesh, f, u, color) { if (u < .1 || u > f.W - .1 || !blank(f, u - .1, u + .1, .5, Math.min(f.H - .5, 2.5))) return 0; const up = steps(f.H - .05); mesh.tiny(() => mesh.piece(`pipe${up},${color}`, f.frame.at(u, f.plane), m => m.box(-.045, .045, .1, up, 0, .09, color, row(PLAIN), 'tbc'))); mark(f, u - .1, u + .1, 0, f.H); return 1; }

const levelHere = (f, u, half) => [-half, 0, half].every(d => Math.abs(groundBelow(f, u + d)) < .3) && !solidWithin(...f.frame.out(u, f.plane + 1), .7, b => b.tag.work !== f.work);

export function dress(mesh, f, kind, commerce, tally) {
  const roll = dice(f.frame.x, f.frame.z, f.side.charCodeAt(0)), shed = kind === 'shed', storeys = Math.max(1, Math.round((f.H - .1) / STOREY)); let touched = 0;
  const styles = dice(f.work.a[0], f.work.a[1], 21), frame = paint(styles.pick(FRAMES)), wood = paint(styles.pick(WOODS)), size = styles.pick([[1.2, 1.1], [1.5, 1.1], [1.6, 1.2], [1, 1.2]]), high = styles() < .5, tall = styles.pick([.5, .75, 1]);
  mesh.in(f.frame, () => {
    if (shed) {
      const y = Math.max(1.6, f.H - 1.25), band = Math.min(.7, f.H - y - .3);
      for (const [a, b] of runs(f, .25, Math.min(f.H - .3, 2.75), 6)) {
        const mid = (a + b) / 2, road = exposure(f, mid); if (!road && b - a < 9) continue;
        if (f.H >= 3.2 && !doors(f).length && (road || b - a > 14) && levelHere(f, mid, 1.6) && styles() < .85) { const w = Math.min(4, (b - a) * .4), h = Math.min(3, f.H - .5); if (blank(f, mid - w / 2, mid + w / 2, .25, h - .05)) { doorAt(mesh, f, mid, w, h, paint(styles.pick(SHUTTERS)), SHUTTER, paint(0xa9a59b)); tally.doors++; touched = 1; } }
        const n = Math.floor((b - a) / 5); for (let i = 0; i <= n; i++) { const u = Math.min(b - .25, Math.max(a + .25, a + (b - a) * i / n)); if (!blank(f, u - .15, u + .15, .25, Math.min(f.H - .5, 2.75))) continue; const up = steps(blank(f, u - .15, u + .15, 2.75, f.H - .3) ? f.H - .05 : 2.75), tone = darker(f.color, .8).map(v => v >> 3 << 3); mesh.tiny(() => mesh.piece(`pilaster${up},${tone}`, f.frame.at(u, f.plane), m => m.box(-.15, .15, 0, up, 0, .12, tone, row(CONCRETE), 'tbc'))); touched = 1; }
      }
      if (band > .3) for (const [a, b] of runs(f, y, y + band, 3)) { if (b - a < 5 && f.W > 8) continue; const n = Math.floor((b - a) / 4.4); for (let i = 0; i < n; i++) { const c = a + (b - a) * (i + .5) / n; if (blank(f, c - 1.1, c + 1.1, y, y + band)) { windowAt(mesh, f, c, y, 2.1, band, frame, Math.floor(roll() * 90), false); tally.windows++; touched = 1; } } }
      for (const [a, b] of runs(f, 0, .75, 4)) if (base(mesh, f, a, b, darker(f.color, .5), .7)) tally.bases++;
      return;
    }
    const seen = u => exposure(f, u);
    for (let k = 0; k < storeys; k++) {
      const y = SILL + k * STOREY; if (y + size[1] + .25 > f.H) break;
      for (const [a, b] of runs(f, y - .25, y + size[1] + .1, k ? 4 : kind === 'farm' ? LONG_HOUSE : LONG)) {
        const road = seen((a + b) / 2); if (!road && kind !== 'farm') continue;
        if (!k && commerce && road && road.edge < 9 && b - a > 5 && levelHere(f, (a + b) / 2, (b - a) * .4) && blank(f, a, b, .25, 2.6)) {
          const m = Math.floor((b - a - .6) / 3.2); for (let i = 0; i < m; i++) { const c = a + (b - a) * (i + .5) / m; doorAt(mesh, f, c, 2.6, 2.5, paint(styles.pick(SHUTTERS)), SHUTTER); } tally.shutters += m; touched = 1; continue;
        }
        const n = Math.max(1, Math.round((b - a) / SPACING)), step = (b - a) / n, side = !k && road && b - a > 7 && styles() < .5 && levelHere(f, a + step / 2, .5) ? 0 : -1;
        for (let i = 0; i < n; i++) {
          const c = a + (i + .5) * step; if (i === side && blank(f, c - .5, c + .5, .25, 2.1)) { doorAt(mesh, f, c, .9, 2.1, wood); tally.doors++; touched = 1; continue; }
          const small = !k && n > 3 && i === n - 1 && high, [w, h] = small ? [.6, .5] : size, at = small ? y + .65 : y; if (step < w + .5 || !blank(f, c - w / 2, c + w / 2, at, Math.min(f.H - .3, at + h + .75))) continue; windowAt(mesh, f, c, at, w, h, frame, Math.floor(roll() * 90)); tally.windows++; touched = 1;
        }
      }
    }
    if (touched) { for (const [a, b] of runs(f, 0, .5, 1.5)) if (base(mesh, f, a, b, darker(f.color, DARKER), tall * .6)) tally.bases++; for (const u of [.2, f.W - .2]) tally.pipes += pipe(mesh, f, u, paint(styles.pick([0xe4e2dc, 0xc9c9c2, 0x9aa09f]))); }
  });
  if (touched) tally.walls++;
  return touched;
}
export { doors };
