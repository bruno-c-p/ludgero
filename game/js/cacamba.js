// Caçamba de picape: dá para pular a borda, andar lá dentro e ir junto com o veículo, no plano ou no morro. Vale também para quem sobe no teto de um carro.
// A ficha diz o vão, em metros do modelo: cacamba = { x: meia largura, z0, z1, y: piso, borda: topo da lateral, roda: [x, topo, z0, z1], cabine: onde o teto acaba na frente, capo: altura }.
// Quem está em cima guarda em = { v, x, y, z, yaw }, a posição no sistema do veículo. Depois que os veículos andaram, leva() põe cada um de volta no lugar.
import { THREE, clamp, wrapA } from './core.js';
const E1 = new THREE.Euler(0, 0, 0, 'YXZ'), E2 = new THREE.Euler(), MB = new THREE.Matrix4();
// matriz do veículo como ele está desenhado: caçamba inclina com o morro e com as molas; teto de carro comum fica no nível
export function quadro(v) {
  const m = v.quadro ||= new THREE.Matrix4(), c = v.S.cacamba; m.makeRotationFromEuler(E1.set(c ? -v.pitch : 0, v.yaw, c ? v.roll : 0)).setPosition(v.x, v.y, v.z);
  if (c) m.multiply(MB.makeRotationFromEuler(E2.set(-v.bp, 0, v.br)).setPosition(0, v.bh, 0)); return m.elements;
}
const L = { x: 0, y: 0, z: 0 }, local = (e, x, y, z) => { x -= e[12]; y -= e[13]; z -= e[14]; L.x = e[0] * x + e[1] * y + e[2] * z; L.y = e[4] * x + e[5] * y + e[6] * z; L.z = e[8] * x + e[9] * y + e[10] * z; return L; };
export const noMundo = (e, q, o) => { o.x = e[0] * q.x + e[4] * q.y + e[8] * q.z + e[12]; o.y = e[1] * q.x + e[5] * q.y + e[9] * q.z + e[13]; o.z = e[2] * q.x + e[6] * q.y + e[10] * q.z + e[14]; return o; };
// caixas da picape: [x0, x1, z0, z1, altura de pisar, altura que barra]
function pecas(v) {
  const c = v.S.cacamba, [rx, ry, r0, r1] = c.roda, X = v.hx, Z = v.hz, t = v.m.h, b = c.borda;
  return [[-X, X, c.z1, c.cabine, t, t], [-X, X, c.cabine, Z, c.capo, c.capo], [c.x, X, -Z, c.z1, b, b + .04], [-X, -c.x, -Z, c.z1, b, b + .04], [-X, X, -Z, c.z0, b, b + .04], [rx, X, r0, r1, ry, ry], [-X, -rx, r0, r1, ry, ry], [-X, X, -Z, c.z1, c.y, c.y]];
}
// ---------- corpo.js: a picape é oca atrás ----------
// quanto o cilindro invade, se for mais que f, e para que lado sair
export const saida = { f: 0, x: 0, z: 0 };
export function bate(v, x, z, y, r, degrau, alto, f) {
  const e = v.quadro ? v.quadro.elements : quadro(v), q = local(e, x, y, z), s = Math.sin(v.yaw), c = Math.cos(v.yaw); saida.f = f; if (q.y + alto <= .15) return false;
  for (const [x0, x1, z0, z1, , topo] of v.pecas ||= pecas(v)) {
    if (q.y + degrau >= topo) continue; const la = q.x - (x0 + x1) / 2, fo = q.z - (z0 + z1) / 2, ex = (x1 - x0) / 2 + r - Math.abs(la), ez = (z1 - z0) / 2 + r - Math.abs(fo); if (ex <= 0 || ez <= 0) continue; const p = Math.min(ex, ez); if (p <= saida.f) continue;
    const g = Math.sign(ex < ez ? la : fo) || 1; saida.f = p; if (ex < ez) { saida.x = c * g; saida.z = -s * g; } else { saida.x = s * g; saida.z = c * g; }
  } return saida.f > f;
}
// altura da peça mais alta debaixo de (x, z) que não passe de lim
export function pisa(v, x, z, lim) {
  const e = v.quadro ? v.quadro.elements : quadro(v), D = e[0] * e[10] - e[8] * e[2]; let g = -1e9; for (const [x0, x1, z0, z1, h] of v.pecas ||= pecas(v)) {
    const X = x - e[12] - e[4] * h, Z = z - e[14] - e[6] * h, a = (X * e[10] - e[8] * Z) / D, b = (e[0] * Z - X * e[2]) / D; if (a < x0 - .1 || a > x1 + .1 || b < z0 - .1 || b > z1 + .1) continue; const y = e[1] * a + e[5] * h + e[9] * b + e[13]; if (y <= lim && y > g) g = y;
  } return g;
}
// ---------- pular a borda ----------
// parado do lado de fora e virado para a caçamba: devolve a picape em que o pulo entra
export function mira(p, carros, dx, dz) {
  for (const v of carros) {
    const c = v.S?.cacamba; if (!c || v.gone || v.speed > 3 || Math.abs(v.x - p.x) + Math.abs(v.z - p.z) > 6) continue; const e = quadro(v), q = local(e, p.x, p.y, p.z); if (q.y > c.y - .1 || q.y < -.8 || q.z > c.z1 || Math.abs(q.x) > v.hx + .8 || q.z < -v.hz - .8) continue;
    const [X, Z] = dentro(v, q); if ((e[0] * X + e[8] * Z) * dx + (e[2] * X + e[10] * Z) * dz > .5 * Math.hypot(X, Z) * Math.hypot(dx, dz)) return v;
  } return null;
}
const dentro = (v, q) => { const c = v.S.cacamba, x = c.x - .42; return [clamp(q.x, -x, x) - q.x, clamp(q.z, c.z0 + .45, c.z1 - .5) - q.z]; }; // daqui até o ponto livre mais perto do assoalho
// no ar: sobe reto, colado na lateral, e só passa por cima quando o pé já está na altura da borda
export function entra(p, v) {
  const c = v.S.cacamba, e = quadro(v), q = local(e, p.x, p.y, p.z), h = q.y - c.y; if (h < c.borda - c.y - .36 && p.vy > 0) { p.vx = v.vx; p.vz = v.vz; return; } const [X, Z] = dentro(v, q), t = Math.max(.12, (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 30 * h))) / 15 - .06), k = Math.min(1 / t, 4.5 / (Math.hypot(X, Z) || 1));
  p.vx = v.vx + (e[0] * X + e[8] * Z) * k; p.vz = v.vz + (e[2] * X + e[10] * Z) * k;
}
// ---------- ir junto ----------
const juntos = new Set();
export function noVao(v, p) { // está dentro da caçamba ou logo acima de onde se pisa
  const c = v.S.cacamba, q = local(quadro(v), p.x, p.y, p.z), h = v.m.h; return Math.abs(q.x) < v.hx + .1 && Math.abs(q.z) < v.hz && q.y > h - .1 && q.y < h + 1.7 || !!c && Math.abs(q.x) < c.x + .1 && q.z > c.z0 - .1 && q.z < c.z1 && q.y > c.y - .15 && q.y < c.y + 2.2;
}
export function prende(p, v) { const q = local(quadro(v), p.x, p.y, p.z), e = p.em ||= {}; e.v = v; e.x = q.x; e.y = q.y; e.z = q.z; e.yaw = wrapA(p.yaw - v.yaw); e.X = p.x; e.Z = p.z; juntos.add(p); }
export function larga(p) { const v = p.em?.v; p.em = null; juntos.delete(p); return v; }
export function leva() {
  for (const p of juntos) {
    const e = p.em, g = p.h.g; if (!e || e.v.gone || Math.abs(p.x - e.X) + Math.abs(p.z - e.Z) > .01) { larga(p); continue; } // o veículo sumiu, ou a pessoa foi posta em outro lugar
    noMundo(quadro(e.v), e, p); const da = wrapA(e.v.yaw + e.yaw - p.yaw); p.yaw += da; e.X = p.x; e.Z = p.z; g.position.set(p.x, p.y, p.z); g.rotation.y = p.yaw; p.h.peso?.vai(p.x, p.y, p.z, da); p.girou?.(da);
  }
}
