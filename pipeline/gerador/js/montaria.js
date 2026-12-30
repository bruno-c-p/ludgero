import { THREE, clamp, lerp, sstep } from './core.js'; import { pedalStep } from './pedalada.js'; import { springTo } from './equilibrio.js';
const { sin, cos, abs, PI } = Math, V = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Vector3();
const MOTORBIKE = { punho: [.318, 1.10, .352], pe: [.215, .305, -.035], pe2: [.205, .400, -.345], senta: [.985, -.20], senta2: [1.015, -.60], tronco: .20, mao2: [.185, 1.075, -.185], tanque: [.06, 1.0, .20], chao: [.33, -.06], passa: [.72, 1.02] }, BICI = { punho: [.312, 1.172, .325], senta: [1.035, -.285], tronco: .34, bb: [.29, -.06], pv: .172, mao2: MOTORBIKE.mao2, tanque: [.06, .96, -.10], chao: [.30, -.10], passa: [.72, 1.02] };
const side = i => i ? -1 : 1, smooth = t => t * t * (3 - 2 * t);
export function mountRider(h, v, n, dt, rise = 1) {
  const b = v.m.body, D = v.m.pose || (v.bici ? BICI : MOTORBIKE), k = h.mt ||= { p: [V.clone(), V.clone()], m: [V.clone(), V.clone()], u: [V.clone(), V.clone()], q: [0, 0, 0], incl: 0, ac: 0, vf: v.vf, chao: [0, 0], olha: 0, giro: 0 }; b.updateWorldMatrix(true, false); b.matrixWorld.decompose(h.g.position, h.g.quaternion, E);
  const speed = abs(v.vf), e = dt > 0 ? 1 - Math.exp(-dt * 7) : 1, incl = -b.rotation.z - v.roll; if (dt > .001) { k.ac += (clamp((v.vf - k.vf) / dt, -12, 9) - k.ac) * (1 - Math.exp(-dt * 6)); k.vf = v.vf; } k.olha += (clamp(v.yr * .30 + (v.drv ? (v.guidePath || 0) * .30 : v.steer * .4), -.6, .6) - k.olha) * (1 - Math.exp(-dt * 5));
  k.incl = incl; if (k.tr === undefined || !(dt > 0)) { k.tr = k.tr ?? incl * .6; k.trv ||= 0; } else springTo(k, 'tr', 'trv', incl * lerp(.52, 1.06, sstep(3.5, 16, speed)) * (n ? .9 : 1), n ? 8 : 11, dt); const rel = clamp(k.tr - incl, -.38, .16);
  const s = clamp(rise), pile = sstep(.10, .85, s), [qy, qz] = n ? D.senta2 || D.senta : D.senta, runs = D.bb ? 0 : sstep(14, 30, speed);
  const er = clamp((v.wheelieAngle || 0) / .7), pull = clamp((v.empv || 0) * .5, 0, 1) * er; k.er = (k.er || 0) + (er - (k.er || 0)) * (1 - Math.exp(-dt * 9));
  const stopped = n || v.wheelieAngle > .08 ? 0 : 1 - sstep(.5, D.bb ? 1.3 : 2.2, speed); k.chao[0] += (stopped - k.chao[0]) * (1 - Math.exp(-dt * (stopped > k.chao[0] ? 9 : 6))); if (s < 1) k.chao[0] = 1; const pc = smooth(clamp(k.chao[0]));
  k.q[0] = lerp(.60, pc * .035, pile); k.q[1] = lerp(h.A.hq * (h.look.s || 1) - .02, qy, sstep(.15, .8, s)) + sin(PI * sstep(.1, .9, s)) * .035 - pc * pile * .02; k.q[2] = lerp(-.12, qz, pile);
  k.a ||= {}; const a = k.a, middle = sin(PI * clamp(s)) * .30; a.pitch = (n ? .02 : D.tronco * .45) + runs * .14; a.curva = (n ? .10 : D.tronco) + runs * .22 + clamp(-k.ac * .012, -.08, .13) + middle + (1 - s) * .10; a.lado = -rel / 2; a.cabeca = -(a.pitch + a.curva) * .82 + runs * .12; a.nivel = clamp(incl + rel - incl * .28, -.5, .5); const di = n ? 0 : clamp(v.steer, -.45, .45); a.vira = di * .7; if (k.er) { const pe = clamp(((v.wheelieAngle || 0) - .6) / .8); a.pitch -= k.er * (n ? .02 : .09) - pe * .12; a.curva -= k.er * (n ? .05 : .18 + pull * .10) - pe * (n ? .30 : .46); a.cabeca = -(a.pitch + a.curva) * .82 + k.er * .42 + pe * .30; k.q[2] -= k.er * (n ? .01 : .035); } a.curva += abs(di) * .22; a.olha = k.olha * (n ? .6 : 1) - a.vira * .5; a.pega = n ? .55 : 1;
  const play = n ? 0 : clamp(incl * sstep(7, 18, speed), -.6, .6); k.q[0] += play * .07 * pile; k.swingLimit = [Math.max(0, play) * .8, Math.max(0, -play) * .8];
  if (D.bb && !n) pedalStep(v, dt);
  const im = M.copy(b.matrixWorld).invert();
  for (let i = 0; i < 2; i++) {
    const l = side(i), p = k.p[i]; let f = .02;
    if (D.bb && !n) { const g = (v.ped || 0) + (i ? PI : 0); p.set(l * .150, D.bb[0] - sin(g) * D.pv + .022, D.bb[1] + cos(g) * D.pv + .015); f = .16 + .20 * sin(g + .5); } else { const q = n ? D.pe2 || MOTORBIKE.pe2 : D.pe; p.set(l * q[0], q[1], q[2]); f = n ? .10 : .06; }
    if (!i && pc > .001) { const X = lerp(.40, D.chao[0], pile), Z = lerp(-.12, D.chao[1], pile); p.x = lerp(p.x, X, pc); p.y = lerp(p.y, .028, pc) + sin(PI * pc) * .05; p.z = lerp(p.z, Z, pc) + sin(PI * pc) * .04; f = lerp(f, lerp(.05, D.bb ? .62 : .50, pile), pc); }
    if (i && s < 1) {
      const t = clamp((s - .06) / .88), A = [.60 + .02, .03, -.22], B = [.30, D.passa[0], -.72], C = [-.12, D.passa[1], -.62], F = [p.x, p.y, p.z], u = smooth(t), w = 1 - u; const g = q => w * w * w * A[q] + 3 * w * w * u * B[q] * 1.0 + 3 * w * u * u * C[q] + u * u * u * F[q]; p.set(g(0), g(1) + sin(PI * u) * .16, g(2)); f = lerp(f, .75, sin(PI * u)); }
    (k.f ||= [0, 0])[i] = f;
  }
  for (let i = 0; i < 2; i++) {
    const l = side(i), p = k.m[i]; if (n) p.set(l * D.mao2[0], D.mao2[1], D.mao2[2]); else { const J = v.m.dir.children[0].children[0], [x, y, z] = D.punho; J.localToWorld(p.set(l * x, y, z)).applyMatrix4(im); J.localToWorld(k.u[i].set(l * (x - .08), y + .018, z + .036)).applyMatrix4(im).sub(p).normalize(); }
    if (s < .75 && i && !n) { const t = sstep(.35, .72, s); p.lerp(V.set(...D.tanque), 1 - t); }
  }
  k.n = n; k.s = s; h.update(dt, 'moto', 0, { isMounted: k });
}
export const besideVehicle = (v, l = .60, f = -.12) => { const s = sin(v.yaw), c = cos(v.yaw); return [v.x + c * l + s * f, v.z - s * l + c * f]; };
export function pathToSeat(v, x, z) { const s = sin(v.yaw), c = cos(v.yaw), X = x - v.x, Z = z - v.z, l = X * c - Z * s, f = X * s + Z * c, P = [[x, z]]; if (l < .35) { if (f > -1.2) P.push(besideVehicle(v, -.75, -1.0)); P.push(besideVehicle(v, 0, -1.55)); } P.push(besideVehicle(v)); let d = 0; const D = [0]; for (let i = 1; i < P.length; i++) D.push(d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, D, d }; }
