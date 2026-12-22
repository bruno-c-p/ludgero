// Objetos leves que o carro leva embora: cone, lixeira, cesto e placa. Voam, rolam no chão e voltam ao lugar quando ninguém está olhando.
import { THREE, clamp } from './core.js'; import { ground } from './world.js'; import { G } from './veh.js'; import { PECAS, tiraPeca, devolvePeca } from './mobiliario.js'; import { sfx } from './audio.js'; import { fx } from './fx.js';
// massa em kg, meia largura, altura, meia profundidade; min = velocidade que arranca do chão (abaixo disso segura o carro)
const LEVE = { cone: [3, .18, .7, .18, .6], lixeira: [16, .2, 1.22, .2, 2.6], cesto: [22, .42, 1.25, .23, 3], cestoVazio: [16, .42, 1.25, .23, 3], placa: [17, .3, 2.75, .06, 4.2], rua: [17, .3, 2.75, .3, 4.2] };
const vivos = [], V = new THREE.Vector3(), R = new THREE.Vector3(), I = new THREE.Vector3(), Q = new THREE.Quaternion(), UM = new THREE.Vector3(1, 1, 1), M = new THREE.Matrix4();
function cria(i, L) { // malha de uma peça só, com o mesmo material das outras
  const im = PECAS[i[0]].im, m0 = (im.a || im.b).m, g = new THREE.BufferGeometry(); for (const k in m0.geometry.attributes) if (k !== 'iT') g.setAttribute(k, m0.geometry.attributes[k]); g.setIndex(m0.geometry.index); g.setAttribute('iT', new THREE.InstancedBufferAttribute(new Float32Array(i[6]), 4));
  const m = new THREE.InstancedMesh(g, m0.material, 1), s = i[7], a = Math.atan2(i[4], i[5]), q = new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), a), M0 = new THREE.Matrix4().compose(V.set(i[1], i[2], i[3]), q, R.set(s, s, s)); m.setMatrixAt(0, M0); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; G.sc.add(m);
  const [kg, hx, h, hz] = L; return { i, m, inv: M0.clone().invert(), esc: s, kg, hc: h / 2 * s, meio: [hx * s, h / 2 * s, hz * s], k2: (h * h + 4 * hx * hx) * s * s / 12, p: new THREE.Vector3(i[1], i[2] + h / 2 * s, i[3]), q, v: new THREE.Vector3(), w: new THREE.Vector3(), t: 0, dorme: 0 };
}
function forca(o, X, Y, Z, jx, jy, jz) { o.v.x += jx; o.v.y += jy; o.v.z += jz; R.set(X - o.p.x, Y - o.p.y, Z - o.p.z).cross(I.set(jx, jy, jz)); o.w.addScaledVector(R, 1 / o.k2); }
// o carro v encostou no sólido s. Devolve 1 se a peça saiu do caminho
export function derruba(s, v) {
  const i = s.obj, L = i && LEVE[i[0]], V0 = v.speed; if (!L || V0 < L[4] || v.kind === 'bici' && L[0] > 5) return 0; if (vivos.length > 40) volta(vivos[0]);
  s.off = 1; tiraPeca(i); const o = cria(i, L); o.s = s; vivos.push(o); const m = v.mass, q = m / (m + o.kg), dx = s.x - v.x, dz = s.z - v.z, c = Math.cos(v.yaw), n = Math.sin(v.yaw), lado = clamp((dx * c - dz * n) / v.hx, -1, 1), k = V0 * q * 1.12; // sai na frente e um pouco para o lado em que foi pego
  forca(o, s.x, i[2] + Math.min(.55, o.hc * 1.4), s.z, v.vx * q * 1.1 + c * lado * k * .28, .9 + V0 * .13, v.vz * q * 1.1 - n * lado * k * .28); o.w.x += (Math.random() - .5) * 3; o.w.y += (Math.random() - .5) * 5; o.w.z += (Math.random() - .5) * 3;
  if (!v.remoto) { v.vx *= q; v.vz *= q; if (o.kg > 5) v.hurt(.004); if (v.moto && o.kg > 10 && V0 > 7) v.cai(); } if (v.near) { o.kg > 5 ? sfx.crash(clamp(V0 * .35, 1.5, 6), s.x, i[2] + .4, s.z) : sfx.baque(s.x, i[2] + .3, s.z, .5); if (o.kg > 5) fx.sparks(s.x, i[2] + .4, s.z, 3); if (v === G.P?.car) G.shake = Math.max(G.shake || 0, o.kg > 5 ? .12 : .03); } return 1;
}
function volta(o) { const k = vivos.indexOf(o); if (k >= 0) vivos.splice(k, 1); G.sc.remove(o.m); o.m.dispose(); o.s.off = 0; devolvePeca(o.i); }
export const solto = {
  vivos,
  passo(dt) {
    const [px, , pz] = G.P.pos; for (let n = vivos.length; n--;) {
      const o = vivos[n]; o.t += dt; if (o.t > 60 && Math.hypot(o.p.x - px, o.p.z - pz) > 170 && Math.hypot(o.i[1] - px, o.i[3] - pz) > 170 && !G.perto?.(o.i[1], o.i[3], 170)) { volta(o); continue; } if (o.dorme > .5) { for (const v of G.cars) if (v.speed > 1.5 && Math.abs(v.x - o.p.x) < 4 && Math.abs(v.z - o.p.z) < 4) o.dorme = 0; if (o.dorme) continue; }
      for (const v of G.cars) { const X = o.p.x - v.x, Z = o.p.z - v.z; if (X * X + Z * Z > 25 || v.heli || o.p.y > v.y + v.h) continue; const s = Math.sin(v.yaw), c = Math.cos(v.yaw), f = X * s + Z * c, l = X * c - Z * s, a = v.hz + .15 - Math.abs(f), b = v.hx + .15 - Math.abs(l); if (a <= 0 || b <= 0) continue; if (o.meio[1] < .5 && v.y + .25 > o.p.y + .2 && o.t > .4) continue; let nx, nz, p; if (a < b) { nx = s * Math.sign(f); nz = c * Math.sign(f); p = a; } else { nx = c * Math.sign(l); nz = -s * Math.sign(l); p = b; } o.p.x += nx * p; o.p.z += nz * p; const r = (o.v.x - v.vx) * nx + (o.v.z - v.vz) * nz; if (r < 0) forca(o, o.p.x - nx * .1, o.p.y - o.hc * .3, o.p.z - nz * .1, -nx * r * 1.15, .3, -nz * r * 1.15); }
      const N = Math.max(1, Math.ceil(dt / .009)), h = dt / N; for (let e = 0; e < N; e++) {
        o.v.y -= 9.8 * h; o.p.addScaledVector(o.v, h); const w = o.w.length(); if (w > 14) o.w.multiplyScalar(14 / w); if (w > 1e-4) { Q.setFromAxisAngle(V.copy(o.w).divideScalar(w), Math.min(w, 14) * h); o.q.premultiply(Q).normalize(); } let to = 0; const gy = ground(o.p.x, o.p.z, o.p.y + .8);
        if (o.p.y - o.meio[1] - o.meio[0] < gy + .05) for (let c = 0; c < 8; c++) { V.set(c & 1 ? o.meio[0] : -o.meio[0], c & 2 ? o.meio[1] : -o.meio[1], c & 4 ? o.meio[2] : -o.meio[2]).applyQuaternion(o.q); const X = o.p.x + V.x, Y = o.p.y + V.y, Z = o.p.z + V.z, f = gy - Y; if (f <= 0) continue; to++; o.p.y += f * .3; const rx = V.x, ry = V.y, rz = V.z, vy = o.v.y + o.w.z * rx - o.w.x * rz; if (vy < 0) { const j = -vy * (vy < -1.2 ? 1.28 : 1) / (1 + (rx * rx + rz * rz) / o.k2); const vx = o.v.x + o.w.y * rz - o.w.z * ry, vz = o.v.z + o.w.x * ry - o.w.y * rx, vt = Math.hypot(vx, vz) || 1, F = Math.min(.55 * j, vt * .4); forca(o, X, Y, Z, -vx / vt * F, j, -vz / vt * F); } }
        if (to) o.w.multiplyScalar(1 - 1.2 * h);
      }
      if (o.v.length() < .22 && o.w.length() < .5) { o.dorme += dt; if (o.dorme > .5) { o.v.set(0, 0, 0); o.w.set(0, 0, 0); } } else o.dorme = 0;
      M.compose(V.set(0, -o.hc, 0).applyQuaternion(o.q).add(o.p), o.q, UM.setScalar(o.esc)); o.m.matrix.multiplyMatrices(M, o.inv); o.m.matrixWorldNeedsUpdate = true;
    }
  },
};
