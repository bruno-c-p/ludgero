import { runs, blank, mark, exposure, doors } from './faces.mjs'; import { solidWithin, heightAt, addProp, roadNear, freeAt, laneWithin, surfaceAt, clearSpot, SIDEWALK } from './town.mjs';
import { row, paint, dice, Frame, PLAIN, CONCRETE, WOOD, ZINC } from './mesh.mjs'; import { write, fitted, wide } from './letters.mjs';

const LOOKS = { church: [[0xf0eee6, 0x3a3f5c]], school: [[0x2f5f9e, 0xffffff], [0xf2c230, 0x24406b]], health: [[0xf2f4f2, 0x1f7a5a], [0x2f8f9a, 0xffffff]], pharmacy: [[0x1f8a4a, 0xffffff], [0xf4f4f0, 0xc02a2a]], fuel: [[0xf2c417, 0xc02a22], [0x1b4f9c, 0xffffff]], bank: [[0x1f5aa6, 0xffffff]], office: [[0xf0eee6, 0x2a5a3a]], food: [[0x9c2a22, 0xfff2d0], [0x2c2a28, 0xf2c14a], [0xf0e4c8, 0x7a2a1c], [0x2f5a3c, 0xf6efdc]], market: [[0xc0282a, 0xffffff], [0xf2c417, 0x7a1c18], [0x1f7a3c, 0xffffff]], factory: [[0xf0f0ec, 0x24406b], [0x24406b, 0xffffff], [0x4a4f54, 0xffffff]], shop: [[0xf4f2ec, 0x2c2f33], [0x2c2f33, 0xf4f2ec], [0x6a2f5a, 0xffffff], [0x24607a, 0xffffff], [0xd86a2a, 0xffffff]] };
const AWNINGS = [[0xb0382c, 0xf0ece0], [0x2f6a4a, 0xf0ece0], [0x2a527f, 0xf0ece0], [0x8a6a42, 0xe8dcc0]], TALL = .62, EDGE = .22;

export function board(mesh, x0, x1, y0, y1, z, [back, front], text, tallest = .4) {
  mesh.box(x0, x1, y0, y1, z, z + .09, paint(back), row(PLAIN), 'b'); const { lines, h } = fitted(text, x1 - x0 - .3, Math.min(tallest, (y1 - y0) * .62)), gap = h * 1.45, top = (y0 + y1) / 2 + (lines.length - 1) * gap / 2 - h / 2;
  lines.forEach((l, i) => write(mesh, l, (x0 + x1) / 2, top - i * gap, z + .1, h, paint(front), row(PLAIN), 1));
}
export function cross(mesh, x, y, z, tall, color = 0x5b4a3a, w = .07) { mesh.box(x - w, x + w, y, y + tall, z - w, z + w, paint(color), row(PLAIN)); mesh.box(x - tall * .28, x + tall * .28, y + tall * .62, y + tall * .62 + w * 2, z - w * .9, z + w * .9, paint(color), row(PLAIN), ''); }
const greenCross = (mesh, x, y, z) => { for (const [a, b] of [[.35, .12], [.12, .35]]) mesh.box(x - a, x + a, y - b, y + b, z, z + .08, paint(0x1f9a4a), row(PLAIN), 't'); };

export const lettered = faces => faces.letters > 150;

export function nameOn(meshOf, faces, place, tally) {
  let best = null; const long = wide(place.name);
  for (const f of faces) {
    if (f.H < 2.7) continue; const mid = f.W / 2, road = exposure(f, mid) || exposure(f, Math.min(f.W - .5, 1.2)) || exposure(f, Math.max(.5, f.W - 1.2)); if (!road) continue;
    const [cx, cz] = f.frame.out(mid, f.plane), away = Math.hypot(cx - place.x, cz - place.z), d = doors(f);
    for (const y of [2.55, 2.7, 2.35, 2.9, 3.1, 3.4, f.H - TALL - .1]) { if (y < 2.25 || y + TALL > f.H + .02 || y > 4.6) continue; const l = runs(f, y, y + TALL, 1.6).sort((a, b) => b[1] - b[0] - a[1] + a[0])[0]; if (!l) continue; const w = Math.min(l[1] - l[0], 7), fit = Math.min(1, (w - .4) / (long * .26)), score = fit * 10 - away * .25 - road.edge * .15 + (d.length ? 2 : 0) - Math.abs(y - 2.7); if (fit > .35 && (!best || score > best.score)) best = { f, y, l, score, d, road }; }
  }
  const roll = dice(place.x, place.z, 5), look = roll.pick(LOOKS[place.group] || LOOKS.shop);
  if (!best) return blade(meshOf, faces, place, look, tally);
  const { f, y, l, d } = best, mesh = meshOf(f), want = Math.min(l[1] - l[0] - .1, Math.max(1.8, long * .42 + .5), 8), door = d.find(([a, b]) => a > l[0] - 1 && b < l[1] + 1), c = Math.max(l[0] + want / 2 + .05, Math.min(l[1] - want / 2 - .05, door ? (door[0] + door[1]) / 2 : (l[0] + l[1]) / 2));
  mesh.in(f.frame, () => {
    board(mesh, c - want / 2, c + want / 2, y + .02, y + TALL - .02, f.plane, look, place.name); mark(f, c - want / 2, c + want / 2, y, y + TALL); tally.signs++;
    if (place.group === 'pharmacy' && blank(f, c + want / 2 + .1, c + want / 2 + .9, y, y + TALL)) greenCross(mesh, c + want / 2 + .5, y + .31, f.plane);
    if (place.group === 'church' && f.H > y + 1.9 && blank(f, c - .4, c + .4, y + TALL + .1, y + TALL + 1.1)) cross(mesh, c, y + TALL + .12, f.plane + .07, 1.1);
    if (['shop', 'food', 'market', 'pharmacy'].includes(place.group)) for (const [a, b] of d) { const top = Math.min(y - .03, 2.62), low = top - .32; if (low < 2.15 || !blank(f, a, b, Math.floor(top * 4) / 4 - .25, Math.floor(top * 4) / 4) || solidWithin(...f.frame.out((a + b) / 2, f.plane + .8), .4, s => s.tag.work !== f.work && s.top > f.floor + 1.9)) continue; awning(mesh, a - .15, b + .15, top, low, f.plane, roll.pick(AWNINGS)); tally.awnings++; }
  });
  return best;
}
function blade(meshOf, faces, place, look, tally) {
  for (const f of faces.filter(f => f.H > 3.1).sort((a, b) => doors(b).length - doors(a).length)) for (const y of [2.75, 3, 3.3]) { if (y + .5 > f.H) continue; for (const u of [.4, f.W - .4, f.W / 2, f.W / 3, f.W * 2 / 3]) {
    if (!blank(f, u - .12, u + .12, y, y + .5) || !exposure(f, u) || solidWithin(...f.frame.out(u, f.plane + .9), .3, s => s.tag.work !== f.work && s.top > f.floor + 2.3)) continue; const mesh = meshOf(f), w = Math.min(1.9, Math.max(1.1, wide(place.name) * .16 + .2));
    mesh.in(f.frame, () => { for (const h of [.1, .42]) mesh.box(u - .02, u + .02, y + h, y + h + .04, f.plane, f.plane + .16, paint(0x3a3d40), row(PLAIN), 'bt'); for (const turn of [Math.PI / 2, -Math.PI / 2]) mesh.in(f.frame.at(u, f.plane + .15 + w / 2, turn), () => board(mesh, -w / 2, w / 2, y, y + .5, 0, look, place.name, .24)); });
    mark(f, u - .25, u + .25, y, y + .5); tally.blades++; return { f, y };
  } }
  return null;
}
export function awning(mesh, a, b, top, low, z, [one, two], deep = .95) {
  const n = Math.max(2, Math.round((b - a) / .5)), w = (b - a) / n;
  for (let i = 0; i < n; i++) { const c = paint(i % 2 ? two : one), x0 = a + i * w, x1 = x0 + w; mesh.quad([x0, low, z + deep], [x1, low, z + deep], [x1, top, z], [x0, top, z], c, row(PLAIN)); mesh.wall(x0, x1, low - .16, low, z + deep, c, row(PLAIN)); }
  mesh.quad([a, top - .02, z], [b, top - .02, z], [b, low - .02, z + deep], [a, low - .02, z + deep], paint(two, .5), row(PLAIN));
}

export function post(mesh, x, z, dx, dz, name, group, tally, props, y = 1.5, w = null) {
  const f = Frame.facing(x, z, dx, dz), look = dice(x, z, 5).pick(LOOKS[group] || LOOKS.shop), wd = w || Math.min(4.2, Math.max(1.6, wide(name) * .3 + .4)), rustic = group === 'farm', pair = rustic ? [0x7a5a3c, 0xf4ead0] : look;
  mesh.in(f, () => { for (const s of [-1, 1]) mesh.box(s * (wd / 2 - .1) - .06, s * (wd / 2 - .1) + .06, -.4, y + .75, -.06, .06, paint(rustic ? 0x5b4a3a : 0x8b8f91), row(rustic ? WOOD : PLAIN), 'b'); board(mesh, -wd / 2, wd / 2, y, y + .72, .06, pair, name, .34); mesh.wall(-wd / 2, wd / 2, y, y + .72, .055, paint(pair[0], .7), row(PLAIN)); mesh.in(f.at(0, 0, Math.PI), () => mesh.wall(-wd / 2, wd / 2, y, y + .72, -.055, paint(pair[0], .8), row(PLAIN))); });
  const s = [-wd / 2, wd / 2, -.1, .16, -.5, y + .75]; props.push([f, s]); addProp(f, s, heightAt(x, z), 'sign'); tally.posts++;
}
export function postSpot(x, z, near = null) {
  const road = roadNear(x, z, 60); if (!road) return null; const nx = (near ? near[0] : x) - road.x, nz = (near ? near[1] : z) - road.z, l = Math.hypot(nx, nz) || 1;
  for (let t = 0; t < 26; t += 1.5) for (const s of t ? [1, -1] : [1]) { const off = road.road.wide / 2 + 2.6, px = road.x + road.dir[0] * t * s + nx / l * off, pz = road.z + road.dir[1] * t * s + nz / l * off; let ok = clearSpot(Frame.facing(px, pz, -nx / l, -nz / l), [-2.9, 2.9, -.5, .5], 1.5); for (const e of [-2.8, -2.1, -1.4, -.7, 0, .7, 1.4, 2.1, 2.8]) { const qx = px + road.dir[0] * e, qz = pz + road.dir[1] * e, r = roadNear(qx, qz, 12, r => !r.bridge); if (!freeAt(qx, qz, .5) || laneWithin(qx, qz, .8) || r && r.edge < 1.9 || surfaceAt(qx, qz) === SIDEWALK) ok = false; } if (ok) return [px, pz, -nx / l, -nz / l]; }
  return null;
}
