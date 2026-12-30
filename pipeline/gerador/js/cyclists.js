import { THREE, U, clamp, wrapA, pick } from './core.js'; import { ground } from './world.js'; import { mkBike, BAR_COLORS } from './cars.js'; import { G, Veh } from './veh.js'; import { trimNodes } from './scene.js'; import { mountRider } from './mounting.js'; import * as VP from './square_life.js';
const R = Math.random, S = Math.sin, C = Math.cos, E = new THREE.Vector3(), AXIS = .535, WHEEL = .335;
export const BIKE_COUNTS = [2, 4, 6];

class Bike {
  constructor(color) { this.m = mkBike(color); trimNodes(this.m.g); this.bici = this.ai = this.resident = 1; this.hx = .24; this.hz = .82; this.x = this.z = 0; this.y = -99; this.yaw = 0; this.roll = this.vf = this.yr = this.steer = this.th = this.inc = this.gira = this.pitch = 0; this.ped = R() * 6.28; this.m.g.rotation.order = 'YXZ'; G.sc.add(this.m.g); G.bicis.push(this); }
  segue(p, sp, dt) {
    const m = this.m, s = S(p.yaw), c = C(p.yaw), k = 1 - Math.exp(-dt * 8); if (dt > 0) { const yr = clamp(wrapA(p.yaw - (this.y0 ?? p.yaw)) / dt, -2.5, 2.5); this.yr += (yr - this.yr) * k; } this.y0 = this.yaw = p.yaw; this.vf = sp; this.x = p.x; this.y = p.y; this.z = p.z;
    const still = clamp(1 - sp / 1.5), shake = (1 - still) * clamp(1.6 - sp * .35) * .05 * S(G.time * 3.1 + p.h.k * 7); this.steer += (clamp(Math.atan(this.yr * 1.07 / Math.max(sp, 1.2)), -.6, .6) + shake - this.steer) * k; this.inc += (Math.atan(clamp(this.yr * sp / 9.8, -.5, .5)) - this.inc) * k;
    if (p.D < 70) { const f = ground(p.x + s * AXIS, p.z + c * AXIS, p.y + .5), b = ground(p.x - s * AXIS, p.z - c * AXIS, p.y + .5); this.pitch += (clamp(Math.atan2(f - b, AXIS * 2), -.3, .3) - this.pitch) * k; }
    m.g.position.set(p.x, p.y, p.z); m.g.rotation.set(-this.pitch, p.yaw, 0); m.body.rotation.z = -this.inc - .07 * still; m.dir.rotation.y = this.steer; this.gira += sp * dt; for (const w of m.wheels) w.children[0].rotation.x = this.gira / WHEEL; m.u.uHL.value = U.uNight.value > .25 ? 1 : 0;
  }
  fora() { this.gone = 1; this.m.g.removeFromParent(); const i = G.bicis.indexOf(this); if (i >= 0) G.bicis.splice(i, 1); }
}
export const mount = p => { p.bike = new Bike(p.bk); };
export function turnPedals(p, sp, dt) {
  const b = p.bike, g = p.h.g; b.segue(p, sp, dt); b.m.g.visible = g.visible = p.D < 260; if (p.D > 170) return;
  p.da = (p.da || 0) + dt; p.fr = (p.fr | 0) + 1; if (p.fr % (p.D < 22 ? 1 : p.D < 45 ? 2 : p.D < 80 ? 4 : 8) === 0) { mountRider(p.h, b, 0, p.da); p.da = 0; } else { b.m.body.updateWorldMatrix(true, false); b.m.body.matrixWorld.decompose(g.position, g.quaternion, E); }
}
export function dismount(p, falls, vx = 0, vz = 0) {
  if (!p.bike) return; p.bike.fora(); p.bike = null; const color = p.bk; p.bk = 0; p.h.mt = null; p.h.g.rotation.set(0, p.yaw, 0); if (!falls) return;
  const v = new Veh('bici', p.x, p.z, p.yaw, color); v.vx = vx * .5; v.vz = vz * .5; v.cai();
}

const heading = p => { const l = VP.leave(p); p.goalPoint = l; p.rota = VP.caminho(p.x, p.z, l.x, l.z, 1); p.ri = 0; p.stuckTime = 0; };
function look(p, a, v) {
  let g = 0; const s = S(a), c = C(a), ve = (o, larg) => { const X = o.x - p.x, Z = o.z - p.z; if (Math.abs(X) > 6 || Math.abs(Z) > 6) return; const f = X * s + Z * c, l = X * c - Z * s; if (f < .1 || f > 5.5 || Math.abs(l) > 1.6) return; g += (l > 0 ? -1 : 1) * (1 - f / 5.5) * (1.6 - Math.abs(l)); if (Math.abs(l) < larg) v = Math.min(v, Math.max(0, (f - 1.35) * 1.1)); };
  for (const o of G.peds) if (o !== p && o.lider !== p && o !== p.lider && !(o.down > 50)) ve(o, .7); if (!G.P.car) ve(G.P, .8); return [a + clamp(g * .75, -.8, .8), v];
}
export function ride(p, dt, D, vePt) {
  const l = p.lider; if (l) {
    if (l.gone || !l.bike || l.flee > 0) { p.lider = null; if (l.par === p) l.par = null; return ['idle', 0, p.yaw]; } if (l.fora) { p.fora = 1; return ['idle', 0, p.yaw]; }
    const s = S(l.yaw), c = C(l.yaw), lv = l.vel || 0, fits = VP.isRoomy(l.x + c * 1.15, l.z - s * 1.15) > 1 && VP.isRoomy(l.x + c * 1.15 + s * 2, l.z - s * 1.15 + c * 2) > 1; p.lat = (p.lat ?? 1) + clamp((fits ? 1 : 0) - (p.lat ?? 1), -dt * .8, dt * .5);
    const o = 1.15 * p.lat, tr = .3 + (1 - p.lat) * 2.1, X = l.x + c * o - s * tr - p.x, Z = l.z - s * o - c * tr - p.z, f = X * s + Z * c, L = Math.max(1.4, lv * .9); if (lv < .15 && Math.hypot(X, Z) < .8) return ['chat', 0, p.yaw]; if (lv < .15 && f < .1) return [l.wait > 0 ? 'chat' : 'idle', 0, p.yaw];
    const [a, v] = look(p, Math.atan2(X + s * L, Z + c * L), clamp(lv + f * .7, 0, 4.6)); return ['pedala', v, a];
  }
  if (p.wait > 0) { p.wait -= dt; return [p.par && !p.par.gone ? 'chat' : 'idle', 0, p.yaw]; }
  if (!p.rota) { heading(p); if (!p.rota) { p.wait = 2; return ['idle', 0, p.yaw]; } }
  const n = p.rota.length - 1; let q = p.rota[p.ri], X = q[0] - p.x, Z = q[1] - p.z, d = Math.hypot(X, Z); while (p.ri < n && d < 1.5) { q = p.rota[++p.ri]; X = q[0] - p.x; Z = q[1] - p.z; d = Math.hypot(X, Z); }
  if (p.ri === n && d < 1.6) { p.rota = null; if (p.goalPoint.sai && (D > 95 || D > 12 && !vePt(p.x, p.y + 1, p.z))) p.fora = 1; else if (!p.goalPoint.sai || R() < .3) p.wait = 4 + R() * 9; return ['idle', 0, p.yaw]; }
  let [a, v] = look(p, Math.atan2(X, Z), p.pv); v *= 1 - .72 * clamp(Math.abs(wrapA(a - p.yaw)) / 1.3);
  if ((p.vel || 0) < .35) { if ((p.stuckTime = (p.stuckTime || 0) + dt) > 2.5) { p.stuckTime = 0; p.passo = 1.8; if (R() < .4) heading(p); } } else p.stuckTime = 0; if (p.passo > 0) { p.passo -= dt; v = Math.max(v, .8); }
  return ['pedala', Math.max(v, Math.abs(wrapA(a - p.yaw)) > .5 ? .6 : 0), a];
}
export const turnToward = (p, ty, sp, dt) => clamp(wrapA(ty - p.yaw) * 2.8, -1, 1) * Math.min(1.7, .35 + sp * .75) * dt;

const dress = () => { const u = R(); return u < .14 ? { shirt: 0x6b1530 } : u < .4 ? { hat: 'bone' } : {}; };
export function spawnRider(Ped, full, vePt, max, near) {
  const s = VP.spawnBike(full, vePt); if (!s || !full && near(s.x, s.z, 14)) return; const color = () => { let c; for (let i = 0; i < 8; i++) { c = pick(R, BAR_COLORS); if (!G.peds.some(p => p.bk === c)) break; } return c; };
  const fresh = o => new Ped(o.x, o.z, VP.visual(o.x, o.z, { pele: pick(R, [0, 1, 1, 2, 2, 2, 3, 3, 4]), fone: 0, ...dress() }), { guidePath: ride, fx: 1, fg: 've', bk: color(), ...o }), p = fresh(s); p.pv = 2.7 + R() * .9;
  if (max > 1 && R() < .6) { const x = s.x + C(s.yaw) * 1.15, z = s.z - S(s.yaw) * 1.15, b = VP.isRoomy(x, z) > 1; p.par = fresh({ x: b ? x : s.x - S(s.yaw) * 2.4, z: b ? z : s.z - C(s.yaw) * 2.4, y: s.y, yaw: s.yaw, lider: p, lat: b ? 1 : 0 }); }
}
