// Chão da praça: tipo do piso, altura, distância até a guia dos canteiros e as malhas de piso, calçada, guia e borda de grama.
// A planta (praca_planta.js) sai de pipeline/praca.py.
import { QUADRO, naVista, poe } from './lote.js';
import { THREE, Geo, clamp, lerp, sstep, hash2, rng, dataTex, hex, std } from './core.js';
import { W, H } from './world.js';
import { refina } from './piso.js';
import { PLANTA } from './praca_planta.js';
const X0 = -92, Z0 = -112, LX = 192, LZ = 172, K = 4, NX = LX * K, NZ = LZ * K;
export const PISO = .06, uPq = { value: null };
export const praça = { x0: X0, z0: Z0, lx: LX, lz: LZ };
let cls = null, dist = null; // classe: 0 fora, 1 piso, 2 ladrilho, 3 vaga, 4 parque, 5 ginástica, 6 deque, 7 grama
const pares = r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i], r[i + 1]]); return o; };
// eixo da avenida: s para noroeste, d para dentro da praça
const A = [65.8, -38.5], T = [-.7531, -.6579], N = [-.6579, .7531]; export const av = (s, d) => [A[0] + T[0] * s + N[0] * d, A[1] + T[1] * s + N[1] * d];
// lado da guia que é canteiro: anéis de grama com o interior à esquerda ou à direita, tanto faz, dist guarda o sinal
export const aneis = () => PLANTA.verde.flat().map(pares);
function prepara() {
  const c = document.createElement('canvas'); c.width = NX; c.height = NZ; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(K, K); g.translate(-X0, -Z0);
  const pinta = (l, v) => { g.fillStyle = `rgb(${v * 30},0,0)`; for (const p of l) { g.beginPath(); for (const r of p) { pares(r).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.closePath(); } g.fill('evenodd'); } };
  pinta(PLANTA.piso, 1); pinta(PLANTA.ladrilho, 2); pinta(PLANTA.vaga, 3); pinta(PLANTA.parque, 4); pinta(PLANTA.ginastica, 5); pinta(PLANTA.deck, 6); pinta(PLANTA.verde, 7);
  const d = g.getImageData(0, 0, NX, NZ).data; cls = new Uint8Array(NX * NZ); for (let i = 0; i < NX * NZ; i++) if (d[i * 4 + 3] > 100) cls[i] = Math.round(d[i * 4] / 30);
  dist = new Float32Array(NX * NZ).fill(3); const R = 3; for (const r of aneis()) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1; for (let j = Math.max(0, Math.floor((Math.min(a[1], b[1]) - R - Z0) * K)); j <= Math.min(NZ - 1, (Math.max(a[1], b[1]) + R - Z0) * K); j++) for (let k = Math.max(0, Math.floor((Math.min(a[0], b[0]) - R - X0) * K)); k <= Math.min(NX - 1, (Math.max(a[0], b[0]) + R - X0) * K); k++) { const x = X0 + (k + .5) / K, z = Z0 + (j + .5) / K, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2), ex = x - a[0] - dx * t, ez = z - a[1] - dz * t, D = Math.sqrt(ex * ex + ez * ez), q = j * NX + k; if (D < dist[q]) dist[q] = D; } }
  const T8 = new Uint8Array(NX * NZ * 2); for (let i = 0; i < NX * NZ; i++) { if (cls[i] === 7) dist[i] = -dist[i]; T8[i * 2] = clamp(dist[i] / 6 + .5) * 255; T8[i * 2 + 1] = cls[i] * 30; } uPq.value = dataTex(T8, NX, NZ, { format: THREE.RGFormat, nomip: 1, clamp: 1 });
}
const ix = (x, z) => { const i = Math.floor((x - X0) * K), j = Math.floor((z - Z0) * K); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
export const classe = (x, z) => { if (!cls) prepara(); const q = ix(x, z); return q < 0 ? 0 : cls[q]; };
// distância até a guia, positiva no piso e negativa na grama
export const borda = (x, z) => { if (!cls) prepara(); const q = ix(x, z); return q < 0 ? 3 : dist[q]; };
const rampaT = (x, z) => { let d = 9; const [a, b] = [x, z]; const s = Math.abs(borda(a, b)); if (s < d) d = s; for (const r of PLANTA.piso) for (const an of r) for (let i = 0; i < an.length; i += 2) { const p = an, k = (i + 2) % an.length, dx = p[k] - p[i], dz = p[k + 1] - p[i + 1], l2 = dx * dx + dz * dz || 1, t = clamp(((a - p[i]) * dx + (b - p[i + 1]) * dz) / l2), ex = a - p[i] - dx * t, ez = b - p[i + 1] - dz * t, D = Math.sqrt(ex * ex + ez * ez); if (D < d) d = D; } return lerp(PISO, .17, sstep(.1, 1.5, d)); };
// blocos assentados na mão: o piso nunca é uma mesa
export const onda = (x, z) => .011 * Math.sin(x * .9 + 1.3 * Math.sin(z * .37)) * Math.sin(z * 1.1 + Math.sin(x * .53)) + .007 * Math.sin(x * 2.3 + z * 1.7);
let altT = null; // a calçada desce de 17 cm na rua até o nível do piso da praça; conta feita uma vez por metro
const altL = (x, z) => { altT ||= new Float32Array(LX * LZ).fill(-1); const i = Math.floor(x - X0), j = Math.floor(z - Z0), f = (a, b) => { const q = clamp(b, 0, LZ - 1) * LX + clamp(a, 0, LX - 1); if (altT[q] < 0) altT[q] = rampaT(X0 + a, Z0 + b); return altT[q]; }, u = x - X0 - i, v = z - Z0 - j; return lerp(lerp(f(i, j), f(i + 1, j), u), lerp(f(i, j + 1), f(i + 1, j + 1), u), v); };
export function altura(x, z) { // altura do piso da praça acima do terreno
  const c = classe(x, z); if (c === 1) return PISO + onda(x, z); if (c === 2) return altL(x, z);
  return c === 3 ? .05 : c === 4 ? .2 : c === 5 ? .1 : 0;
}
// chamada antes do terreno: o mapa de tipos passa a seguir a planta (7 = piso da praça, 8 = grama)
export function pintaPraca() {
  if (!cls) prepara(); const u0 = W.urb; W.urb = (x, z) => u0(x, z) || x > X0 && z > Z0 && x < X0 + LX && z < Z0 + LZ; const S = 8192, a = W.surfA; for (let j = 0; j < LZ; j++) for (let i = 0; i < LX; i++) { const c = classe(X0 + i + .5, Z0 + j + .5); if (!c) continue; const q = (Z0 + j - W.Z0) * S + X0 + i - W.X0; if (a[q] === 5 && c !== 3 && Math.hypot(X0 + i + 9.7, Z0 + j + 78.6) > 7) continue; a[q] = c === 7 ? 8 : 7; }
}
// malhas antigas que saem: trilhas dentro da praça e a calçada onde na verdade ficam as vagas
export const foraVelho = (x, z, k) => { const c = classe(x, z); return k === 'foot' ? c > 0 || dentro(x, z) : c === 3 || k === 'curb' && [[.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(([a, b]) => classe(x + a, z + b) === 3); };
const dentro = (x, z) => { const P = W.d.praca; let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };

function malha(l, y, K) {
  const P = [], I = []; for (const an of l) { const R = an.map(r => pares(r).map(q => new THREE.Vector2(...q))), o = P.length / 2; if (THREE.ShapeUtils.isClockWise(R[0])) R[0].reverse(); for (let i = 1; i < R.length; i++) if (!THREE.ShapeUtils.isClockWise(R[i])) R[i].reverse(); const F = THREE.ShapeUtils.triangulateShape(R[0], R.slice(1)); for (const r of R) for (const v of r) P.push(v.x, v.y); for (const [a, b, c] of F) I.push(o + a, o + c, o + b); }
  const i2 = Array.from(refina(P, I, () => true, 9, 3.2)), n = P.length / 2, p = new Float32Array(n * 3), nr = new Int8Array(n * 4), alt = (x, z) => H(x, z) + y(x, z);
  // lateral de concreto na beirada, junto com as guias: o piso fica acima da rua, e sem ela sobrava uma faixa preta comprida entre os dois
  const ar = new Set(), kA = (a, b) => a * 1048576 + b; for (let i = 0; i < i2.length; i += 3) for (let k = 0; k < 3; k++) ar.add(kA(i2[i + k], i2[i + (k + 1) % 3]));
  for (const k of ar) { const a = Math.floor(k / 1048576), b = k % 1048576; if (ar.has(kA(b, a))) continue; const x0 = P[a * 2], z0 = P[a * 2 + 1], x1 = P[b * 2], z1 = P[b * 2 + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < .01) continue; const ux = (x1 - x0) / L, uz = (z1 - z0) / L, s = x0 * ux + z0 * uz, q = K.p.length / 3;
    for (const [x, z, d, f] of [[x0, z0, s, 0], [x1, z1, s + L, 0], [x0, z0, s, .3], [x1, z1, s + L, .3]]) { K.p.push(x, alt(x, z) - f, z); K.n.push(-uz * 127, 0, ux * 127, 0); K.a.push(d, f ? 0 : .16, 2, .4); } K.i.push(q + 1, q, q + 2, q + 1, q + 2, q + 3); }
  for (let i = 0; i < n; i++) { const x = P[i * 2], z = P[i * 2 + 1], e = .3, a = alt(x - e, z) - alt(x + e, z), b = alt(x, z - e) - alt(x, z + e), L = Math.hypot(a, 2 * e, b); p.set([x, alt(x, z), z], i * 3); nr.set([a / L * 127, 2 * e / L * 127, b / L * 127], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 4, true)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(i2, 1) : new THREE.Uint16BufferAttribute(i2, 1)); return g;
}
// guia de concreto em peças de um metro: cada uma um pouco torta, com junta e quina gasta. pts em metros, fora(x,z) diz de que lado é o piso
export function guia(K, pts, fecha, o) {
  const { l = .11, h = .15, cor = () => 2, y = (x, z) => H(x, z), lado, passo = 1 } = o; let s = 0; const Q = []; const n = pts.length; // reamostra
  for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .03) continue; const m = Math.max(1, Math.round(L / passo)); for (let k = 0; k < m; k++) Q.push([lerp(a[0], b[0], k / m), lerp(a[1], b[1], k / m)]); } fecha ? Q.push(Q[0]) : Q.push(pts[n - 1]);
  const nor = Q.map((q, i) => { const a = Q[i ? i - 1 : fecha ? Q.length - 2 : 0], b = Q[i < Q.length - 1 ? i + 1 : fecha ? 1 : i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  const sg = lado, put = (p, m, a) => { K.p.push(p[0], p[1], p[2]); K.n.push(m[0] * 127, m[1] * 127, m[2] * 127, 0); K.a.push(a[0], a[1], a[2], a[3]); return K.p.length / 3 - 1; };
  for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .02) continue; const r = hash2(a[0] * 13, a[1] * 13), r2 = hash2(a[0] * 7 + 3, a[1] * 5), jt = Math.min(.006, L * .1), dy = (r - .5) * .014, dl = (r2 - .5) * .014, inc = (hash2(a[0] * 3, a[1] * 11) - .5) * .02, c = cor((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const sec = (q, m, f, e) => { const X = q[0] + (b[0] - a[0]) / L * f, Z = q[1] + (b[1] - a[1]) / L * f, nx = m[0] * sg, nz = m[1] * sg, g = y(X, Z) + dy + e; return [[0, -.12, .0], [0 + inc * .3, h - .022, .16], [.016, h - .004, .195], [.03, h, .22], [l - .02, h, .32], [l - .004, h - .012, .34], [l, -.1, .36]].map(([o_, y_, t]) => [[X - nx * (o_ + dl), g + y_, Z - nz * (o_ + dl)], t]); };
    const A_ = sec(a, nor[i], jt, -inc * .2), B_ = sec(b, nor[i + 1], -jt, inc * .2), mx = (nor[i][0] + nor[i + 1][0]) / 2 * sg, mz = (nor[i][1] + nor[i + 1][1]) / 2 * sg, NN = [[mx, .02, mz], [mx * .9, .42, mz * .9], [mx * .42, .9, mz * .42], [0, 1, 0], [-mx * .6, .8, -mz * .6], [-mx, .05, -mz]], sd = r * .9 + .5 * 0, dir = mx * (b[1] - a[1]) - mz * (b[0] - a[0]) > 0;
    for (let k = 0; k < 6; k++) { const w = [put(A_[k][0], NN[k], [s, A_[k][1], c, sd]), put(B_[k][0], NN[k], [s + L, B_[k][1], c, sd]), put(B_[k + 1][0], NN[k], [s + L, B_[k + 1][1], c, sd]), put(A_[k + 1][0], NN[k], [s, A_[k + 1][1], c, sd])]; K.i.push(...(dir ? [w[0], w[2], w[1], w[0], w[3], w[2]] : [w[0], w[1], w[2], w[0], w[2], w[3]])); }
    s += L; }
}
export function chaoPraca(scene, q) {
  const add = (g, m, o = {}) => { const e = new THREE.Mesh(g, m); e.receiveShadow = true; e.matrixAutoUpdate = false; Object.assign(e, o); scene.add(e); return e; }, M = W.mats;
  const K = { p: [], n: [], a: [], i: [] }; add(malha(PLANTA.piso, (x, z) => PISO + onda(x, z), K), M.foot); add(malha(PLANTA.vaga, () => .05, K), M.foot); add(malha(PLANTA.ladrilho, altL, K), M.ladrilho);
  for (const r of aneis()) { let v = 0; const m = r.length; for (let i = 0; i < m && Math.abs(v) < 3; i++) { const a = r[i], b = r[(i + 1) % m], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; v += Math.sign(borda(x + nx * .35, z + nz * .35)); } guia(K, r, true, { lado: v >= 0 ? 1 : -1 }); }
  { const g = PLANTA.guiaVaga, p = []; for (let i = 0; i < g.length; i += 2) p.push([g[i], g[i + 1]]); guia(K, p, false, { l: .15, h: .185, lado: -1, cor: (x, z) => { const s = (x - A[0]) * T[0] + (z - A[1]) * T[1]; return s < 29 ? 1 : 2; } }); }
  // canteiro central da avenida: contorno fechado com ponta arredondada
  const G = new Geo(); for (const c of canteiroCentral()) { const m = c.length; if (m < 3) continue; const L = [], R = []; c.forEach(([x, z, a, w], i) => { const e = Math.min(i, m - 1 - i), k = w * (e === 0 ? .45 : e === 1 ? .9 : 1), nx = Math.cos(a), nz = -Math.sin(a); L.push([x + nx * k, z + nz * k]); R.push([x - nx * k, z - nz * k]); }); const an = [...L, ...R.reverse()]; let ar = 0; for (let i = 0; i < an.length; i++) { const a = an[i], b = an[(i + 1) % an.length]; ar += a[0] * b[1] - b[0] * a[1]; } guia(K, an, true, { l: .15, h: .2, lado: ar > 0 ? -1 : 1, passo: .8 });
    R.reverse(); G.par = [32, 0, 1, 1]; G.col = [1, 1, 1]; for (let i = 0; i < m - 1; i++) { const p = (A, B, t, i) => { const x = lerp(A[i][0], B[i][0], t), z = lerp(A[i][1], B[i][1], t); return [x, H(x, z) + .175 + .045 * Math.sin(t * Math.PI), z]; }; for (let k = 0; k < 4; k++) { const a = p(L, R, k / 4, i), b = p(L, R, (k + 1) / 4, i), c2 = p(L, R, (k + 1) / 4, i + 1), d = p(L, R, k / 4, i + 1), up = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]) < 0; up ? G.quad(a, b, c2, d) : G.quad(d, c2, b, a); } } }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(K.p, 3)); kg.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(K.n), 4, true)); kg.setAttribute('aK', new THREE.Float32BufferAttribute(K.a, 4)); kg.setIndex(new THREE.Uint32BufferAttribute(K.i, 1)); add(kg, M.curb, { castShadow: q > 1 });
  if (q) tufos(scene, q); return G;
}
let CC = null; export function canteiroCentral() { // pontos do meio entre as duas mãos da avenida, em trechos contínuos
  if (CC) return CC; const R = W.roads.filter(r => /Trombock/.test(r.n) && r.u !== undefined), S = []; const al = (r, d) => { let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++; const a = r.p[i - 1], b = r.p[i], l = r.L[i] - r.L[i - 1] || 1, t = clamp((d - r.L[i - 1]) / l); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  R.forEach((r, i) => { for (let d = 1; d < r.len; d += 2) S.push([...al(r, d), i]); }); const feito = [], out = [], outras = W.roads.filter(r => r.car && !/Trombock/.test(r.n)).flatMap(r => r.p), perto = (a, c, m) => { const x = a[0] - c[0], z = a[1] - c[1]; return x * x + z * z < m * m; }; let at = null;
  for (const a of S) { let b = null, bd = 12.5; for (const c of S) { if (!perto(a, c, bd + .01)) continue; const d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (d < bd && d > 5.5 && Math.abs((c[0] - a[0]) * a[2] + (c[1] - a[1]) * a[3]) < 1.5 && Math.abs(a[2] * c[2] + a[3] * c[3]) > .93) { bd = d; b = c; } } const fim = () => { at = null; }; if (!b) { fim(); continue; } const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; if (feito.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.3) || S.some(c => Math.hypot(c[0] - x, c[1] - z) < Math.min(2.4, bd / 2 - .4)) || outras.some(p => perto(p, [x, z], 8))) { fim(); continue; } feito.push([x, z]); if (!at || Math.hypot(at[at.length - 1][0] - x, at[at.length - 1][1] - z) > 3.4) out.push(at = []); at.push([x, z, Math.atan2(a[2], a[3]), clamp(bd / 2 - 3.15, .45, 1.3)]); }
  return CC = out;
}
// o mapa também traz uma tira de calçada ali, torta e mais estreita: a guia dela saía por dentro e ao lado da guia do canteiro
let CG = null; const cg = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8); // pontos do canteiro por quadrado de 8 m: a guia da cidade inteira pergunta aqui ao abrir
export function noCanteiro(x, z) {
  if (!CG) { CG = new Map(); for (const c of canteiroCentral()) if (c.length > 2) c.forEach(([a, b, g, w], i) => { const e = Math.min(i, c.length - 1 - i), q = [a, b, Math.sin(g), Math.cos(g), [.4, .9][e] || 1.6, e ? e > 1 ? w + .5 : w * .9 + .3 : w * .45 + .1]; /* a ponta afina, como na malha */ for (const k of new Set([[-4, -4], [4, -4], [-4, 4], [4, 4]].map(([u, v]) => cg(a + u, b + v)))) (CG.get(k) || CG.set(k, []).get(k)).push(q); }); }
  for (const [a, b, s, k, l, w] of CG.get(cg(x, z)) || []) { const X = x - a, Z = z - b; if (X * X + Z * Z <= 16 && Math.abs(X * s + Z * k) < l && Math.abs(X * k - Z * s) < w) return true; }
  return false;
}
// pontos do canteiro a menos de d metros, e onde (x, z) cai na largura dele: 0 numa guia, 1 na outra, -1 fora
export const canteiroPerto = (x, z, d) => canteiroCentral().filter(c => c.length > 2).flatMap(c => c.slice(1, -1)).filter(([a, b]) => Math.abs(a - x) < d && Math.abs(b - z) < d);
export function larguraCanteiro(L, x, z) { for (const [a, b, g, w] of L) { const X = x - a, Z = z - b, s = Math.sin(g), k = Math.cos(g); if (Math.abs(X * s + Z * k) > 1.1) continue; const t = (X * k - Z * s) / w; if (Math.abs(t) < 1) return (1 - t) / 2; } return -1; }
// touceirinhas de grama que passam por cima da guia
function tufos(scene, q) {
  const g = new THREE.BufferGeometry(), p = [], n = [], c = [], ix = [], r = rng(8); for (let b = 0; b < 7; b++) { const a = r() * 6.28, o = r() * .05, l = .05 + r() * .06, k = .03 + r() * .05, w = .0035 + r() * .002, C = Math.cos(a), S = Math.sin(a), i = p.length / 3; p.push(C * o - S * w, 0, S * o + C * w, C * o + S * w, 0, S * o - C * w, C * (o + k * .4) - S * w, l * .65, S * (o + k * .4) + C * w, C * (o + k * .4) + S * w, l * .65, S * (o + k * .4) - C * w, C * (o + k), l, S * (o + k)); for (const e of [.35, .35, .8, .8, 1.2]) { n.push(C * .3, 1, S * .3); c.push(.105 * e, .165 * e, .032 * e); } ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  const L = []; for (const a of aneis()) for (let i = 0; i < a.length; i++) { const p0 = a[i], p1 = a[(i + 1) % a.length], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let s = r() * .3; s < l; s += .16 + r() * .34) { const x = lerp(p0[0], p1[0], s / l), z = lerp(p0[1], p1[1], s / l), nx = -(p1[1] - p0[1]) / l, nz = (p1[0] - p0[0]) / l, sg = borda(x + nx * .4, z + nz * .4) < 0 ? 1 : -1, tufo = Math.sin(x * .9) * Math.sin(z * .8 + 1) + r() * .9; if (tufo < .25) continue; const d = .13 + r() * .1; L.push([x + nx * sg * d, z + nz * sg * d, .7 + r() * .9 + Math.max(0, tufo - .6) * .6]); } }
  const m = new THREE.InstancedMesh(g, std({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }, { key: 'pqtufo', vb: 'transformed*=1.-smoothstep(22.,34.,distance((instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz)); transformed.xz+=vec2(.012,.006)*sin(uTime*2.+instanceMatrix[3].x*3.)*uWind*position.y*12.;', fn: 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normal*.35);', fc: 'diffuseColor.rgb*=.75+.6*texture2D(uNoise,vWP.xz*.09).r;' }), L.length), e = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0); const it = L.map(([x, z, s], i) => ({ x, y: H(x, z) + .03, z, e: e.compose(new THREE.Vector3(x, H(x, z) + .03, z), Q.setFromAxisAngle(Y, i * 2.4), new THREE.Vector3(s, s, s)).toArray() })), V = []; m.count = 0; m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  QUADRO.push((c, P) => { V.length = 0; const p = c.position; for (const o of it) if ((o.x - p.x) ** 2 + (o.z - p.z) ** 2 < 1156 && naVista(P, o.x, o.y, o.z, .4)) V.push(o); poe(m, V); }); // some aos 34 m
}
