import { clamp, damp, lerp } from './core.js'; import { isLight } from './pedalada.js';
const { abs, atan, exp, min, max, sin, sign, tan } = Math, g0 = 9.8;
const BODY = .84;
const MOTORBIKE = [[0, .28], [3, .36], [5.5, .54], [10, .66], [20, .74]], BICI = [[0, .20], [3, .28], [6, .40], [9, .44]];
const force = (T, V) => { let i = 0; while (i < T.length - 2 && V > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]]; return lerp(a[1], b[1], clamp((V - a[0]) / (b[0] - a[0]))); };
const WHEEL = .6;

export function springTo(o, p, q, target, w, dt) { const d = (o[p] || 0) - target, v = o[q] || 0, k = (v + w * d) * dt, e = exp(-w * dt); o[q] = (v - w * k) * e; o[p] = target + (d + k) * e; }

export function steerRider(v, mx, dt) { const V = abs(v.vf), c = v.guidePath || 0, t = -mx, r = dt / lerp(.16, .30, clamp(V / 28)) * Math.sqrt(v.J.volante) * (c * t < 0 || abs(t) < abs(c) ? 1.5 : 1); v.guidePath = c + clamp(t - c, -r, r); }

export function aimBike(v, a, D, dt) { v.pede = damp(v.pede || 0, clamp(atan(2.7 * (v.S.wb || 1.3) * sin(clamp(a, -1.57, 1.57)) / max(D, 3)), -WHEEL, WHEEL), 6, dt); }

function maxTurn(v, V, mu, pull) { const m = mu < 1.08 ? mu : 1.08 + (mu - 1.08) * .25; return min(V * tan(WHEEL) / (v.S.wb || 1.3), g0 * force(isLight(v) ? BICI : MOTORBIKE, V) * m * pull / max(V, .5)); }

export function balance(v, dt, f, mu, pull) {
  const V = abs(f), brakes = v.th < 0 && f > 3 ? .88 : 1, lim = maxTurn(v, V, mu, pull) * brakes, c = v.drv ? v.guidePath || 0 : 0;
  const yt = v.drv ? c * (.75 + .25 * abs(c)) * lim * sign(f || 1) : v.ai ? clamp(f * tan(clamp(v.pede || 0, -WHEEL, WHEEL)) / (v.S.wb || 1.3), -lim, lim) : 0;
  const i0 = v.inc || 0; springTo(v, 'inc', 'incv', atan(BODY * yt * f / g0), lerp(10.5, 8, clamp((V - 6) / 24)) * Math.sqrt(v.J.volante), dt); const W = lerp(1.5, 2.1, clamp(V / 12)); if (abs(v.incv) > W) { v.incv = sign(v.incv) * W; v.inc = i0 + v.incv * dt; }
  v.inc = clamp(v.inc, -.9, .9); const p = clamp((V - 2) / 4), yi = g0 * tan(v.inc) / BODY / max(3, V) * sign(f || 1);
  const st = lerp(c * .55, atan((v.S.wb || 1.3) * v.yr / max(V, 1.2)) * sign(f || 1), v.drv ? clamp((V - .4) / 1.6) : 1) - v.incv * .045 * clamp((V - 3) / 7) + wobble(v, V, dt); v.steer = damp(v.steer, clamp(st, -WHEEL, WHEEL), 16, dt);
  return lerp(yt, yi, p);
}
function wobble(v, V, dt) { if (!(v.drv || v.ai) || V < .3 || V > 3) return 0; v.bt = (v.bt || 0) + dt; return sin(v.bt * 5.3) * .045 * clamp((V - .3) / .5) * clamp((3 - V) / 1.4); }
export function inAir(v, dt) { springTo(v, 'inc', 'incv', 0, 1.6, dt); }
export function leanOnStand(v, dt) { v.enc0 = clamp(1 - v.speed / 1.2) * (v.drv || v.rider ? v.m.pose?.parado ?? .07 : .12 * (1 - (v.sobe || 0))); return v.standLean = v.standLean === undefined ? v.enc0 : dt ? damp(v.standLean, v.enc0, 5, dt) : v.standLean; }
export const settledDown = v => abs(v.standLean - v.enc0) < .004;
export function springs(v, b, w) { const k = 1 - clamp((v.wheelieAngle || 0) / .15), bh = (v.bh || 0) * k, zf = v.S.zf ?? w[0].position.z; b.position.y += bh; for (let i = 0; i < 2; i++) w[i].position.y = w[i].y0 - bh - (i ? w[1].position.z : zf) * v.bp * k; }
export function balanceFar(v, dt) { springTo(v, 'inc', 'incv', v.toppled ? 0 : atan(BODY * clamp(v.yr * v.vf / g0, -.9, .9)), 18, dt); }
