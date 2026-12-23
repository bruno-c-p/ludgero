// Quadras modeladas no Blender (pipeline/cidade -> game/arv/q/*.bin): prédios, muros, grades e pisos no lugar dos genéricos, no material comum da cidade.
// Cada obra traz a malha em coordenadas da fachada (x da esquerda para a direita de quem olha, z para a rua). Obra "cola" (muro, calçada) segue o chão ponto a ponto.
import { lerp, gunzip } from './core.js'; import { W, H, surf, addSolid } from './world.js';
export const QUADRAS = ['12junho', 'roher', 'buss', 'nicolau', 'junhosul', 'phillippi', 'auling', 'tromb', 'sc108', 'roher2', 'junhonw', 'junhonw2', 'padrejose', 'xv', 'phillippio', 'auling2', 'rohern']; const D = []; const TIRA = new Map(), chave = (i, j) => i * 4096 + j;
export const carregaQuadras = () => Promise.all(QUADRAS.map(async n => { const b = await gunzip(new URL(`../arv/q/${n}.bin`, import.meta.url)), t = new DataView(b.buffer, b.byteOffset).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + t))); j.b = b.slice(4 + t).buffer; D.push(j);
  for (const [x, z] of j.tira) { const k = chave(Math.floor(x / 16), Math.floor(z / 16)); (TIRA.get(k) || TIRA.set(k, []).get(k)).push([x, z]); } }));
// prédio genérico que uma quadra pronta substituiu
export const quadraTem = (x, z) => { const i = Math.floor(x / 16), j = Math.floor(z / 16); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = TIRA.get(chave(i + a, j + b)); if (l && l.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.5)) return true; } return false; };
export function montaQuadras(veg) { for (const q of D) for (const o of q.obras) obra(q.b, o, veg); D.length = 0; }
function obra(buf, o, veg) {
  const [xl, zl] = o.a, L = Math.hypot(o.b[0] - xl, o.b[1] - zl), a = (o.b[0] - xl) / L, b = (o.b[1] - zl) / L, PX = (u, v) => xl + a * u - b * v, PZ = (u, v) => zl + b * u + a * v; let y0 = 0;
  if (!o.cola) { let lo = 1e9, hi = -1e9; for (const [u, v] of [[0, 0], [L, 0], [0, -o.D], [L, -o.D], [L / 2, 0]]) { const h = H(PX(u, v), PZ(u, v)); lo = Math.min(lo, h); hi = Math.max(hi, h); } y0 = Math.max(H(PX(L / 2, 0), PZ(L / 2, 0)) + .19, lerp(lo, hi, .7) + .12) + o.alt; }
  const G = W.geo(PX(L / 2, -o.D / 2), PZ(L / 2, -o.D / 2)), m0 = G.m; G.m = null; const C = new Float32Array(3); G.col = C;
  for (const g of o.malhas) {
    const n = g.n, p = new Uint16Array(buf, g.p, n * 3), N = new Int8Array(buf, g.N, n * 3), c = new Uint8Array(buf, g.c, n * 3), u = new Int16Array(buf, g.u, n * 2), k = new Uint16Array(buf, g.k, n), ix = new (n < 65536 ? Uint16Array : Uint32Array)(buf, g.i, g.t), E = g.e.map(v => v / 65535), n2 = n * 2;
    for (const M of g.M || [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]) { let i0 = -1;
      for (let i = 0; i < n; i++) {
        const X = g.m[0] + p[i] * E[0], Y = g.m[1] + p[i + n] * E[1], Z = g.m[2] + p[i + n2] * E[2], x = M[0] * X + M[1] * Y + M[2] * Z + M[3], y = M[4] * X + M[5] * Y + M[6] * Z + M[7], z = M[8] * X + M[9] * Y + M[10] * Z + M[11]; const A = N[i] / 127, B = N[i + n] / 127, D_ = N[i + n2] / 127, nx = M[0] * A + M[1] * B + M[2] * D_, ny = M[4] * A + M[5] * B + M[6] * D_, nz = M[8] * A + M[9] * B + M[10] * D_;
        for (let q = 0; q < 3; q++) { const v = c[i + n * q] / 255; C[q] = v * v; } G.par = g.T[k[i]]; const wx = xl + a * x - b * z, wz = zl + b * x + a * z, v = G.v(wx, y + (o.cola ? H(wx, wz) : y0), wz, a * nx - b * nz, ny, b * nx + a * nz, u[i] / 256, u[i + n] / 256); if (i0 < 0) i0 = v;
      }
      for (let i = 0; i < ix.length; i++) G.i.push(ix[i] + i0);
    }
  }
  G.m = m0; G.col = [1, 1, 1]; G.par = [0, 0, 0, 0];
  for (const [t, x, z, s, so] of o.plantas) { const X = PX(x, z), Z = PZ(x, z); veg.pe(X, Z, t, s, !!so); }
  for (const [x0, x1, z0, z1, q0, q1] of o.solidos) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2, X = PX(x, z), Z = PZ(x, z), B = o.cola ? H(X, Z) : y0; addSolid({ x: X, z: Z, c: a, s: b, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, base: B + q0, top: B + q1 }); }
  for (const [x, y, z] of o.luzes) W.lamps.push([PX(x, z), y0 + y, PZ(x, z)]);
}
