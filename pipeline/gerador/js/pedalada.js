import { fx } from './fx.js';
const { sin, cos, PI, exp, abs, ceil } = Math, SLOW = .12;
export const isLight = v => v.bici || !!v.S?.pedala;
export const semMotor = v => v.bici || !!v.S?.pedala && !v.pegou;
const connect = v => { if (!v.pegou) { v.pegou = 1; v.coughTime = 1.1; } };
export function pedalPush(v, f, th, vm) {
  const D = v.S?.pedala, p = f / D.v, pe = D.forca * Math.max(0, 1 - p * p); if (!v.pegou) { if (f > D.pega) connect(v); return pe * th; }
  const q = Math.max(0, f / vm); return (v.S.acc * Math.min(1, .55 + f * .16) * Math.max(0, 1 - q * q * .92 - .08 * q) + (f < D.ajuda ? pe * .5 : 0)) * th;
}
export function engineStep(v, dt) { if (v.dmg >= 1 || v.toppled || !v.drv && !v.ai && !v.rider) v.pegou = 0; else if (v.ai || v.rider) v.pegou = 1; v.coughTime = Math.max(0, (v.coughTime || 0) - dt); }
export const engineSpin = v => v.pegou ? SLOW + Math.min(1, abs(v.vf) / v.S.v) * .80 + (v.th > 0 ? .06 : 0) : 0;
export function engineFar(v, dt) { if (v.rpm > .06) connect(v); else if (v.rpm < .03) v.pegou = 0; v.coughTime = Math.max(0, (v.coughTime || 0) - dt); }
export function exhaust(v, dt) {
  if (!v.pegou || !v.near || Math.random() > dt * (v.coughTime > 0 ? 34 : v.th > 0 ? 11 : 6)) return; const [x, y, z] = v.S?.pedala.cano, s = sin(v.yaw), c = cos(v.yaw), r = () => Math.random() - .5, g = v.coughTime > 0;
  fx.add(v.x + c * x + s * z, v.y + y, v.z - s * x + c * z, v.vx * .35 + r() * .3, .18 + Math.random() * .25, v.vz * .35 + r() * .3, .10, g ? .95 : .6, g ? 1.3 : .8, .66, .70, .78, g ? .20 : .10, 0, 1.4);
}
export function pedalStep(v, dt) {
  const D = v.S?.pedala, M = v.m.pedal; if (!M) return; const wheel = v.vf * dt / .335 * .42; v.ped ||= 0;
  if (D ? v.th > 0 && v.vf > -.1 && (!v.pegou || v.vf < D.ajuda) : v.th > 0 || v.ai) v.ped += wheel; else if (D) v.ped += (ceil(v.ped / PI - .03) * PI - v.ped) * (1 - exp(-dt * 6));
  M.rotation.x = v.ped; if (M.footboards) { M.footboards[0].rotation.x = -v.ped; M.footboards[1].rotation.x = v.ped; }
}
