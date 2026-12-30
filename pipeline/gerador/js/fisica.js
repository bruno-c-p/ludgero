import { clamp, damp } from './core.js'; import { W, H, surf, inside } from './world.js'; import { isLight, pedalPush } from './pedalada.js'; import { highness } from './grau.js'; import { balance } from './equilibrio.js';
const g0 = 9.8, ATR = [.56, 1, .88, .62, .95, .9, .3, 1, .9], RAIN = [.35, .2, .32, .3, .25, .2, 0, .2, .3], GEAR = [1.22, 1.12, 1, .88, .8];
export const SHAKE = [.9, 0, .3, 1, .06, 0, .3, 0, .12];
export const grip = (sf, wetness) => ATR[sf] * (1 - wetness * RAIN[sf]);
const tire = a => Math.sin(1.5 * Math.atan(11 * a));
const inertia = v => v.k2 ||= ((2 * v.hz) ** 2 + (2 * v.hx) ** 2) / 12 * v.J.inercia;
const gear = (v, f) => { const q = Math.max(0, f) / v.S.v * 4.2, m = Math.min(4, Math.floor(q)), a = v.mar || 0; return m < a && q > a - .22 ? a : m; };
export const DEFAULTS = {
  mola: 74, amort: 6.2, curso: .085,
  mergulho: 1, rola: 1, treme: 1,
  peso: 0,
  cg: .5,
  inercia: 1,
  freio: 1, volante: 1,
  frente: 1, tras: 1, solta: .8,
  morro: 0,
  alta: 0,
  piso: 1, vao: .15,
  resiste: 1,
  quatro: 0,
  marchas: null,
  torque: [.7, .92, 1, .96, .82],
  folga: 1.05, cambio: .17,
  turbo: null,
};
export const handling = S => ({ ...DEFAULTS, ...S.jeito });
const spin = (v, f, m) => { const R = v.J.marchas; return Math.max(0, f) * R[m] / (v.S.v * v.J.folga * R[R.length - 1]); };
const curve = (T, x) => { x = clamp(x) * (T.length - 1); const i = Math.min(T.length - 2, Math.floor(x)); return T[i] + (T[i + 1] - T[i]) * (x - i); };
function gearbox(v, f, th, dt) { const R = v.J.marchas, pe = v.pe = damp(v.pe ?? 0, Math.max(0, th), 1.6, dt), T = .5 + .46 * pe; let m = Math.min(v.mar ?? 0, R.length - 1); if (v.corte > 0) return m; if (m < R.length - 1 && spin(v, f, m) > T) { m++; if (th > 0) v.corte = v.J.cambio; } else if (m > 0 && spin(v, f, m - 1) < T * .8) m--; return v.mar = m; }
function engine(v, f, th, vm, dt) {
  const S = v.S, J = v.J, q = Math.max(0, f / vm), ar = Math.max(0, 1 - q * q * .92 - .08 * q); if (!J.marchas) { const m = gear(v, f); if (m > (v.mar ?? m)) v.corte = J.cambio; v.mar = m; return S.acc * GEAR[m] * th * ar; }
  const m = v.mar || 0, e = spin(v, f, m); let F = S.acc * 1.22 * Math.sqrt(J.marchas[m] / J.marchas[0]) * curve(J.torque, Math.max(e, m ? 0 : .22)) * th * ar; if (J.turbo) F *= 1 - J.turbo.ganho * (1 - (v.sopro || 0)); return F;
}
export function tachometer(v) { const V = Math.abs(v.vf), q = V / v.S.v; return v.J.marchas && !v.moto ? clamp(.12 + .86 * Math.max(spin(v, V, v.mar || 0), v.th > 0 ? .16 : 0) + (v.th > 0 ? .02 : 0)) : clamp(.12 + ((q * 4.2) % 1) * .62 + q * .3 + (v.th > 0 ? .08 : 0)); }
const axes = v => { const wb = v.S.wb || 2.4, a = v.J.peso ? wb * (1 - v.J.peso) : v.S.cm ?? v.S.zf ?? wb / 2; return [a, wb - a, wb]; };

export function maxSteer(v, vf, mu = 1) { const wb = v.S.wb || 2.4; return Math.min(.62, Math.atan(wb * g0 * mu / Math.max(4, vf * vf)) + .15); }

export function roll(v, dt, o) {
  const [a, b, wb] = axes(v), k2 = inertia(v), S = v.S, J = v.J, s = Math.sin(v.yaw), c = Math.cos(v.yaw); let f = v.vx * s + v.vz * c, l = v.vx * c - v.vz * s, w = v.yr; const f0 = f, l0 = l;
  const dizzy = v.dizzyTime > 0, so = !v.drv && !v.ai, th = o.isDead || dizzy ? 0 : v.th, hand = v.hb || so, vm = S.v * (o.off ? S.terra || .62 : 1) * (1 - v.dmg * .25) * (v.boost || 1);
  const detour = Math.abs(f) > 2 && f > 0 ? Math.atan2(l, f) : 0, aj = v.drv ? clamp(Math.abs(detour) * 4 - .25) : 0;
  const lim = maxSteer(v, f, o.mu) + Math.abs(detour) * .9; const st = clamp(v.steer + detour * .62 * aj, -Math.min(.7, lim), Math.min(.7, lim)), cs = Math.cos(st), sn = Math.sin(st);
  if (J.marchas) gearbox(v, f, th, dt); if (J.turbo) v.sopro = damp(v.sopro || 0, th > 0 && spin(v, f, v.mar || 0) > .22 ? th : 0, th > 0 ? 2.3 / J.turbo.atraso : 5, dt);
  const tr = clamp((v.axs || 0) * J.cg / wb, -2.6, 2.2), Nf = g0 * b / wb - tr, Nt = g0 * a / wb + tr;
  let ff = 0, ft = 0;
  if (th > 0 && f > -.5) { ft = engine(v, f, th, vm, dt); ft *= (v.boost || 1) * (1 + J.morro * clamp(o.dh * 4)) * (o.off ? Math.min(1, .8 * J.piso * J.piso) : 1) * (v.corte > 0 ? .1 : 1); }
  else if (th < 0 && f < .6) { ft = -S.acc * 1.1 * Math.max(0, 1 + f / 9) * -th; v.mar = 0; }
  else if (th) { const q = Math.abs(th) * (v.big ? .72 : 1), d = -Math.sign(f); ff = d * q * o.mu * Nf * .98 * Math.min(1, J.freio); ft = d * q * o.muT * Nt * Math.min(.97, .8 * J.freio); }
  else ft = -Math.sign(f) * Math.min(Math.abs(f) / dt, .55 + Math.abs(f) * .035 + (o.off ? 1.4 : 0)); v.corte = Math.max(0, (v.corte || 0) - dt);
  if ((J.quatro || S.dianteira) && (th > 0 && f > -.5 || th < 0 && f < .6)) { ff = ft * (J.quatro || 1); ft -= ff; }
  const limitForce = q => clamp(q, -Math.abs(f) / dt, Math.abs(f) / dt); if (th && !(th > 0 && f > -.5) && !(th < 0 && f < .6)) { const t = ff + ft, u = limitForce(t); if (t) { ff *= u / t; ft *= u / t; } }
  const release = dizzy ? .5 : 1; let mf = o.mu * J.frente * release * Nf, mt = o.muT * J.tras * (1 - J.alta * clamp((f - 22) / 16)) * release * Nt; ff = clamp(ff, -mf, mf);
  if (!hand) ft = clamp(ft, -mt, mt);
  { const ul = f * cs + (l + a * w) * sn, ua = -f * sn + (l + a * w) * cs; let F = -tire(Math.atan2(ua, Math.abs(ul) + .4)) * mf * Math.sqrt(Math.max(.12, 1 - (ff / mf) ** 2 * .85)); const kill = Math.abs(ua) / dt / (1 + a * a / k2); F = clamp(F, -kill, kill); const Fl = F * cs + ff * sn, Ff = -F * sn + ff * cs; f += Ff * dt; l += Fl * dt; w += Fl * a / k2 * dt; }
  { const ua = l - b * w; let F, X = ft;
    if (hand) { const V = Math.hypot(f, ua) || 1, straight = 1 - clamp(Math.abs(detour) * 5 + Math.abs(v.steer) * 4), q = mt * (v.drv ? .68 + .4 * straight : .72), kf = Math.abs(f) / dt, kl = Math.abs(ua) / dt / (1 + b * b / k2); X = clamp(-f / V * q * (v.drv ? .8 + .2 * straight : 1), -kf, kf); F = clamp(-ua / V * q * 1.05, -kl, kl); if (th > 0 && v.drv) X += ft * .5; }
    else { F = -tire(Math.atan2(ua, Math.abs(f) + .4)) * mt * Math.sqrt(Math.max(.2, 1 - (X / mt) ** 2 * .7)); if (th > 0 && Math.abs(detour) > .16) F *= v.drv ? J.solta : 1; const kill = Math.abs(ua) / dt / (1 + b * b / k2); F = clamp(F, -kill, kill); }
    f += X * dt; l += F * dt; w -= F * b / k2 * dt; }
  f -= o.dh * g0 * dt; l -= o.dl * g0 * dt; if (o.off) f -= f * .13 / J.piso * dt;
  if (v.drv && f > 0 && Math.abs(detour) > .75 && !v.hb) w += (detour - Math.sign(detour) * .75) * 7 * dt; w -= w * (dizzy ? .5 : .9) * dt;
  if ((hand || !th && Math.abs(o.dh) < .035) && Math.hypot(f, l) < .35 && Math.abs(w) < .3) { f = l = w = 0; }
  v.af = (f - f0) / dt + o.dh * g0; v.al = (l - l0) / dt + o.dl * g0; v.axs = damp(v.axs || 0, clamp(v.af, -11, 9), 14, dt); v.vf = f; v.vl = l; v.yr = w; v.vx = s * f + c * l; v.vz = c * f - s * l;
  const ar = Math.abs(l - b * w); v.skid = 0; if (ar > 1.5) v.skid = clamp((ar - 1.2) / 4.5); if (hand && Math.hypot(f, l) > 3) v.skid = Math.max(v.skid, .55); if (th < -.8 && f > 8) v.skid = Math.max(v.skid, .4);
}

export function driveStep(v, dt, o) {
  const S = v.S, lv = isLight(v), s = Math.sin(v.yaw), c = Math.cos(v.yaw); let f = v.vx * s + v.vz * c, l = v.vx * c - v.vz * s; const f0 = f, l0 = l, ar = highness(v), pull = 1 - .5 * ar; const so = !v.drv && !v.ai, th = o.isDead ? 0 : v.th, hand = v.hb || so, vm = S.v * (o.off ? S.terra || .62 : 1) * (1 - v.dmg * .25) * (v.boost || 1);
  if (S.eletrica) v.pullTime = th > 0 ? Math.min(1, (v.pullTime || 0) + dt * 1.5) : 0;
  if (S.eletrica && th > 0 && f > -.5) { const q = Math.max(0, f / vm); f += S.acc * (v.boost || 1) * th * v.pullTime * Math.max(0, 1 - q ** 5) * (o.off ? .7 : 1) * pull * dt; }
  else if (S.pedala && th > 0 && f > -.5) f += pedalPush(v, f, th, vm) * (v.boost || 1) * (o.off ? .8 : 1) * pull * dt;
  else if (th > 0 && f > -.5) { const m = gear(v, f); if (m > (v.mar ?? m) && !v.bici) v.corte = .13; v.mar = m; const q = Math.max(0, f / vm); f += S.acc * (v.boost || 1) * (v.bici ? 1 : .8 + GEAR[m] * .25) * th * Math.max(0, 1 - q * q * .92 - .08 * q) * (o.off ? .8 : 1) * (v.corte > 0 ? .15 : 1) * pull * dt; }
  else if (th < 0 && f < .5) f = Math.max(-2.2, f - 2.5 * dt); else if (th < 0) f -= Math.min(f, (lv ? 6 : 9.6) * v.J.freio * (1 - .6 * ar) * o.mu * -th * dt); else f -= Math.sign(f) * Math.min(Math.abs(f), (.5 + Math.abs(f) * .03 + (o.off ? 1.3 : 0)) * (v.grau ? 1 - .85 * ar : 1) * dt); v.corte = Math.max(0, (v.corte || 0) - dt);
  if (hand) f -= Math.sign(f) * Math.min(Math.abs(f), 4.6 * o.mu * dt); if (o.off) f -= f * .12 * dt;
  const V = Math.abs(f); let w = balance(v, dt, f, o.mu, pull); if (v.hb && V > 4) w += (v.guidePath || 0) * 1.1 * clamp(V / 14); v.yr = damp(v.yr, w, 16, dt); f -= Math.sign(f) * Math.min(V, Math.abs(v.yr * f) * .035 * dt);
  const seg = o.mu * (v.hb ? 3.6 : 13) * dt; l -= clamp(l, -seg, seg); f -= o.dh * g0 * dt; if ((hand || !th && Math.abs(o.dh) < .035) && Math.hypot(f, l) < .3) f = l = v.yr = 0;
  v.af = (f - f0) / dt + o.dh * g0; v.al = v.yr * f; v.vf = f; v.vl = l; v.vx = s * f + c * l; v.vz = c * f - s * l; v.skid = Math.abs(l) > 1.4 ? clamp((Math.abs(l) - 1) / 4) : 0; if (v.hb && V > 4) v.skid = Math.max(v.skid, .5); if (th < -.8 && f > 8) v.skid = Math.max(v.skid, .35);
}
export function dragStep(v, dt, mu) { const V = Math.hypot(v.vx, v.vz), k = V ? Math.max(0, 1 - g0 * .5 * mu * dt / V) : 0, s = Math.sin(v.yaw), c = Math.cos(v.yaw); v.vx *= k; v.vz *= k; v.yr *= 1 - 1.4 * dt; if (V < .3) { v.vx = v.vz = v.yr = 0; } v.vf = v.vx * s + v.vz * c; v.vl = v.vx * c - v.vz * s; v.af = v.al = v.guidePath = v.pede = 0; if (v.inc) { v.roll = clamp(v.roll - v.inc, -1.36, 1.36); v.inc = v.incv = 0; } v.skid = V > 2 ? .4 : 0; }

function face(v, px, pz, s, c) { const x = px - v.x, z = pz - v.z, u = x * s + z * c, l = x * c - z * s, a = v.hz - Math.abs(u), b = v.hx - Math.abs(l); if (a <= 0 || b <= 0) return null; if (a < b) { const q = -Math.sign(u) || 1; return [s * q, c * q, a]; } const q = -Math.sign(l) || 1; return [c * q, -s * q, b]; }
const CORNERS = [[1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
export function touchWorld(v, o, s = Math.sin(v.yaw), c = Math.cos(v.yaw)) {
  if (o.r) {
    const x = o.x - v.x, z = o.z - v.z, u = x * s + z * c, l = x * c - z * s, cu = clamp(u, -v.hz, v.hz), cl = clamp(l, -v.hx, v.hx), du = u - cu, dl = l - cl, D = Math.hypot(du, dl); if (D > o.r) return null;
    if (D < 1e-4) { const q = face(v, o.x, o.z, s, c); return q && [q[0], q[1], q[2] + o.r, o.x, o.z]; } const nu = -du / D, nl = -dl / D; return [s * nu + c * nl, c * nu - s * nl, o.r - D, v.x + s * cu + c * cl, v.z + c * cu - s * cl]; }
  if (o.poly) { let best = null, n = 0, X = 0, Z = 0; const P = o.poly;
    for (const [i, j] of CORNERS) { const x = v.x + s * v.hz * i + c * v.hx * j, z = v.z + c * v.hz * i - s * v.hx * j; if (!inside(o, x, z)) continue; let bd = 1e9, ax = 0, az = 0; for (let k = 0, q = P.length - 1; k < P.length; q = k++) { const ex = P[k][0] - P[q][0], ez = P[k][1] - P[q][1], t = clamp(((x - P[q][0]) * ex + (z - P[q][1]) * ez) / (ex * ex + ez * ez || 1)), px = P[q][0] + ex * t - x, pz = P[q][1] + ez * t - z, D = Math.hypot(px, pz); if (D < bd) { bd = D; ax = px; az = pz; } } bd = bd || 1e-3; n++; X += x; Z += z; if (!best || bd > best[2]) best = [ax / bd, az / bd, bd]; }
    for (const p of P) { const q = face(v, p[0], p[1], s, c); if (!q) continue; n++; X += p[0]; Z += p[1]; if (!best || q[2] > best[2]) best = q; } return best && [best[0], best[1], best[2], X / n, Z / n]; }
  return boxOverlap(v.x, v.z, s, c, v.hx, v.hz, o.x, o.z, o.s, o.c, o.hz, o.hx, -1);
}
export function boxOverlap(ax, az, as, ac, ahx, ahz, bx, bz, bs, bc, bhx, bhz, side = 1) {
  const x = ax - bx, z = az - bz, bfx = side > 0 ? bs : bc, bfz = side > 0 ? bc : bs, blx = side > 0 ? bc : -bs, blz = side > 0 ? -bs : bc; let p = 1e9, nx = 0, nz = 0;
  for (const [u, w] of [[as, ac], [ac, -as], [bfx, bfz], [blx, blz]]) { const d = x * u + z * w, q = ahz * Math.abs(as * u + ac * w) + ahx * Math.abs(ac * u - as * w) + bhz * Math.abs(bfx * u + bfz * w) + bhx * Math.abs(blx * u + blz * w) - Math.abs(d); if (q <= 0) return null; if (q < p - 1e-4) { p = q; const g = d < 0 ? -1 : 1; nx = u * g; nz = w * g; } }
  let n = 0, X = 0, Z = 0; for (const i of [-1, 1]) for (const j of [-1, 1]) {
    let px = ax + as * ahz * i + ac * ahx * j, pz = az + ac * ahz * i - as * ahx * j, u = px - bx, w = pz - bz; if (Math.abs(u * bfx + w * bfz) <= bhz + .02 && Math.abs(u * blx + w * blz) <= bhx + .02) { X += px; Z += pz; n++; }
    px = bx + bfx * bhz * i + blx * bhx * j; pz = bz + bfz * bhz * i + blz * bhx * j; u = px - ax; w = pz - az; if (Math.abs(u * as + w * ac) <= ahz + .02 && Math.abs(u * ac - w * as) <= ahx + .02) { X += px; Z += pz; n++; } }
  if (!n) { X = ax - nx * Math.min(ahx, ahz); Z = az - nz * Math.min(ahx, ahz); n = 1; } return [nx, nz, p, X / n, Z / n];
}
const cross = (v, rx, rz, nx, nz) => rz * nx - rx * nz;
export function impactAt(v, t) { const rx = t[3] - v.x, rz = t[4] - v.z; return -((v.vx + v.yr * rz) * t[0] + (v.vz - v.yr * rx) * t[1]); }
export function bounceOff(v, t) {
  const [nx, nz, p, X, Z] = t; v.x += nx * p; v.z += nz * p; const vn = impactAt(v, t); if (vn <= 0) return 0; const k2 = inertia(v), rx = X - v.x, rz = Z - v.z, k = cross(v, rx, rz, nx, nz), e = vn > 1.5 ? .16 : 0, J = (1 + e) * vn / (1 + k * k / k2); v.vx += nx * J; v.vz += nz * J; v.yr += k * J / k2;
  const tx = -nz, tz = nx, vt = (v.vx + v.yr * rz) * tx + (v.vz - v.yr * rx) * tz, q = cross(v, rx, rz, tx, tz), F = clamp(-vt / (1 + q * q / k2), -.22 * J, .22 * J); v.vx += tx * F; v.vz += tz * F; v.yr = clamp(v.yr + q * F / k2, -6, 6); return vn;
}
export function crashPair(a, b, t, ma = a.mass, mb = b.mass) {
  const [nx, nz, , X, Z] = t, ka = inertia(a), kb = inertia(b), rax = X - a.x, raz = Z - a.z, rbx = X - b.x, rbz = Z - b.z, vx = a.vx + a.yr * raz - b.vx - b.yr * rbz, vz = a.vz - a.yr * rax - b.vz + b.yr * rbx, vn = -(vx * nx + vz * nz); if (vn <= 0) return null;
  const qa = cross(a, rax, raz, nx, nz), qb = cross(b, rbx, rbz, nx, nz), e = vn > 2 ? .22 : 0, J = (1 + e) * vn / ((1 + qa * qa / ka) / ma + (1 + qb * qb / kb) / mb), tx = -nz, tz = nx, vt = vx * tx + vz * tz, wa = cross(a, rax, raz, tx, tz), wb = cross(b, rbx, rbz, tx, tz), F = clamp(-vt / ((1 + wa * wa / ka) / ma + (1 + wb * wb / kb) / mb), -.3 * J, .3 * J); return [vn, nx * J + tx * F, nz * J + tz * F, X, Z];
}
export function push(v, jx, jz, X, Z, m = v.mass) { const k2 = inertia(v), rx = X - v.x, rz = Z - v.z; v.vx += jx / m; v.vz += jz / m; v.yr = clamp(v.yr + (rz * jx - rx * jz) / k2 / m, -5, 5); }
const CEL = 16, LIST = []; let visit = 0;
export function neighbors(v, slack = .5) { LIST.length = 0; visit++; const R = Math.hypot(v.hx, v.hz) + slack, y0 = v.y + .3, y1 = v.y + v.h; for (let i = Math.floor((v.x - R) / CEL); i <= Math.floor((v.x + R) / CEL); i++) for (let j = Math.floor((v.z - R) / CEL); j <= Math.floor((v.z + R) / CEL); j++) { const l = W.grid.get((i + 4096) * 8192 + j + 4096); if (l) for (const o of l) { if (o.vz_ === visit || o.off || o.top < y0 || o.base > y1) continue; o.vz_ = visit; const dx = v.x - o.x, dz = v.z - o.z, q = R + o.R; if (dx * dx + dz * dz < q * q) LIST.push(o); } } return LIST; }
export const groundUnder = (v, sf = surf(v.x, v.z)) => v.y > H(v.x, v.z) + .5 ? 1 : sf;
