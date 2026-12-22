// Piso da cidade: campo de distância das ruas, lotes da calçada, rebaixos de garagem, meio-fio com espessura,
// pavimentos (asfalto, lajota, calçadas de cada dono) e tudo que fica pintado ou encaixado no chão.
import { THREE, U, Geo, hex, clamp, lerp, sstep, hash2, rng, std, dataTex, pbrTex, fbm, vor, pnoise, canvasTex } from './core.js';
import { W, H, surf, along, normalAt } from './world.js'; import { uPq, praça } from './praca_chao.js';

// ---------- texturas ----------
const s3 = Math.sqrt(3), md = (a, n) => ((a % n) + n) % n;
// voronoi que devolve também o centro da célula, para a pedra ter uma cor só
function vorC(u, v, P) { const x = u * P, y = v * P, X = Math.floor(x), Y = Math.floor(y); let d1 = 9, d2 = 9, id = 0, cx = 0, cy = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = md(X + i, P), b = md(Y + j, P), px = X + i + .15 + .7 * hash2(a, b * 3 + 1), py = Y + j + .15 + .7 * hash2(a * 5 + 2, b), d = Math.hypot(px - x, py - y); if (d < d1) { d2 = d1; d1 = d; id = hash2(a + 9, b + 4); cx = px / P; cy = py / P; } else if (d < d2) d2 = d; } return [d1, d2 - d1, id, cx, cy]; }
// ruído pronto em grade de 512: várias texturas usam o mesmo, com deslocamento
const grade = (P, o) => { const n = 512, A = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) A[y * n + x] = fbm(x / n, y / n, P, o); return (u, v) => A[((v * n + .5 | 0) & 511) * n + ((u * n + .5 | 0) & 511)]; };
export function texPiso() {
  const T = {}, f5 = grade(5, 6), f14 = grade(14, 4);
  T.trinca = trincas(f5, f14); return T;
}
function trincas(f5, f14) { // R trinca longa, G couro de jacaré, B manchas, A poros
  const n = 512, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, i = (y * n + x) * 4, a = f5(u, v) * .07, b = f5(u + .4, v + .2) * .07, c = vor(u + a, v + b, 4), g = vor(u + a * .4, v + b * .4, 24), m = vor(u, v, 13), k = f5(u + .1, v + .6);
    d[i] = 255 * clamp(sstep(.045, .004, c[1]) * sstep(-.14, .06, k)); d[i + 1] = 255 * sstep(.13, .02, g[1]); d[i + 2] = 255 * (m[2] > .55 ? sstep(.34 * m[2], .1 * m[2], m[0] + a) : 0); d[i + 3] = 255 * clamp(.5 + fbm(u, v, 40, 3) * 1.3); }
  return dataTex(d, n, n);
}
// ---------- campo das ruas ----------
const G16 = 16; const segs = new Map(), kc = (i, j) => (i + 4096) * 8192 + j;
export const uCampo = { value: null }, uLt = { value: null };
// recuo de estacionamento em lajota do lado da praça: eixo da pista (ax,az,bx,bz); a lajota fica à direita, do eixo até o meio-fio
const uB = { value: [[3.0, -93.5, 55.9, -47.1], [102.7, -5.9, 110.7, 1.5], [110.7, 1.5, 196.5, 75.2]].map(v => new THREE.Vector4(...v)) };
export function campo() { // distância até a borda da rua mais próxima e até o cruzamento, em textura do mapa todo
  const n = 4096, S = 8192, k = n / S, F = new Float32Array(n * n).fill(6), D = new Uint8Array(n * n * 2); W.cruz = []; W.rampas = []; W.rampaPerto = (x, z) => pertoRampa(x, z, 1.5);
  for (const [key, l] of W.nodes) if (l.length > 2) { const [ri, e] = l[0], r = W.roads[ri], p = e ? r.p[r.p.length - 1] : r.p[0]; W.cruz.push([p[0], p[1], l.some(q => W.roads[q[0]].u) ? 1 : 0]); }
  for (const r of W.roads) if (r.car) for (let s = 1; s < r.p.length; s++) { const a = r.p[s - 1], b = r.p[s], L = r.L[s] - r.L[s - 1]; if (L < .01) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, hw = r.w / 2, sg = { r, a, tx, tz, L, u: r.L[s - 1], hw };
    const m = Math.ceil(L / 12); for (let q = 0; q < m; q++) { const u0 = L * q / m, u1 = L * (q + 1) / m, x0 = a[0] + tx * u0, z0 = a[1] + tz * u0, x1 = a[0] + tx * u1, z1 = a[1] + tz * u1, R = hw + 6; const i0 = Math.max(0, Math.floor((Math.min(x0, x1) - R - W.X0) * k)), i1 = Math.min(n - 1, Math.ceil((Math.max(x0, x1) + R - W.X0) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, z1) - R - W.Z0) * k)), j1 = Math.min(n - 1, Math.ceil((Math.max(z0, z1) + R - W.Z0) * k));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = W.X0 + (i + .5) / k - a[0], Z = W.Z0 + (j + .5) / k - a[1], t = clamp(X * tx + Z * tz, 0, L), ex = X - tx * t, ez = Z - tz * t, d = Math.sqrt(ex * ex + ez * ez) - hw; if (d < F[j * n + i]) F[j * n + i] = d; }
      for (let i = Math.floor((Math.min(x0, x1) - R) / G16); i <= (Math.max(x0, x1) + R) / G16; i++) for (let j = Math.floor((Math.min(z0, z1) - R) / G16); j <= (Math.max(z0, z1) + R) / G16; j++) { const c = kc(i, j), l = segs.get(c); l ? l.includes(sg) || l.push(sg) : segs.set(c, [sg]); } } }
  for (let i = 0; i < n * n; i++) { D[i * 2] = F[i] === 6 ? 255 : clamp((F[i] + 6) / 12) * 255 + .5; D[i * 2 + 1] = 255; }
  for (const [x, z] of W.cruz) { const u = (x - W.X0) * k, v = (z - W.Z0) * k; for (let j = Math.max(0, Math.floor(v - 10)); j <= Math.min(n - 1, v + 10); j++) for (let i = Math.max(0, Math.floor(u - 10)); i <= Math.min(n - 1, u + 10); i++) { const q = (j * n + i) * 2 + 1; D[q] = Math.min(D[q], Math.hypot(i + .5 - u, j + .5 - v) / 10 * 255); } }
  uCampo.value = dataTex(D, n, n, { format: THREE.RGFormat, nomip: 1, clamp: 1 });
}
// trecho de rua mais perto: {r, u ao longo, o lateral com sinal, e distância da borda, tx, tz}
export function trecho(x, z, urb, asf) { const l = segs.get(kc(Math.floor(x / G16), Math.floor(z / G16))); if (!l) return null; let b = null, bd = 1e9; for (const s of l) { if (urb && (!s.r.u || s.r.b) || asf && s.r.s !== 1) continue; const X = x - s.a[0], Z = z - s.a[1], t = clamp(X * s.tx + Z * s.tz, 0, s.L), d = Math.hypot(X - s.tx * t, Z - s.tz * t) - s.hw; if (d < bd) { bd = d; b = s; } } return b && { s: b, r: b.r, e: bd, u: b.u + (x - b.a[0]) * b.tx + (z - b.a[1]) * b.tz, o: -(x - b.a[0]) * b.tz + (z - b.a[1]) * b.tx, tx: b.tx, tz: b.tz }; }
// distância ao cruzamento urbano mais perto; só interessa até 32 m, além disso devolve um número enorme
let gc = null; export const cruzamento = (x, z) => { if (!gc) { gc = new Map(); for (const c of W.cruz) if (c[2]) { const k = kc(Math.floor(c[0] / 32), Math.floor(c[1] / 32)); (gc.get(k) || gc.set(k, []).get(k)).push(c); } } let d = 1e9; const i = Math.floor(x / 32), j = Math.floor(z / 32); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const c of gc.get(kc(i + a, j + b)) || []) d = Math.min(d, Math.hypot(c[0] - x, c[1] - z)); return d; };

// ---------- rebaixos (garagem e acessibilidade) ----------
const rg = new Map();
function rampa(r) { W.rampas.push(r); const R = r.hw + 1.7; for (let i = Math.floor((r.x - R) / 8); i <= (r.x + R) / 8; i++) for (let j = Math.floor((r.z - R) / 8); j <= (r.z + R) / 8; j++) { const k = kc(i, j), l = rg.get(k); l ? l.push(r) : rg.set(k, [r]); } }
export function rebaixo(x, z) { const l = rg.get(kc(Math.floor(x / 8), Math.floor(z / 8))); if (!l) return 0; let m = 0; for (const r of l) { const X = x - r.x, Z = z - r.z, u = Math.abs(X * r.tx + Z * r.tz), v = X * r.nx + Z * r.nz; if (u > r.hw + .5 || v > 1.3 || v < -.6) continue; m = Math.max(m, .115 * (1 - sstep(r.hw, r.hw + .45, u)) * (1 - sstep(.18, 1.3, v))); } return m; }
const pertoRampa = (x, z, m) => { const l = rg.get(kc(Math.floor(x / 8), Math.floor(z / 8))); return !!l && l.some(r => Math.hypot(x - r.x, z - r.z) < r.hw + m); };

// pista dupla: de que lado fica a pista de volta (0 quando não há)
const canteiro = r => { if (!r.u || r.b) return 0; let v = 0; for (const f of [.2, .5, .8]) { const [x, z, tx, tz] = along(r, r.len * f); for (const s of [-1, 1]) for (let m = 6; m < 12; m += .5) { const t = trecho(x - tz * s * m, z + tx * s * m); if (t && t.r !== r && Math.abs(t.tx * tx + t.tz * tz) > .93 && Math.abs(t.e + t.s.hw) < .5) { v += s; break; } } } return Math.abs(v) > 1 ? Math.sign(v) : 0; };
// ---------- donos da calçada ----------
// cada lado de rua vira uma fileira de amostras de 0,5 m: R tipo, G semente, B tom, A piso tátil
export function donos() {
  const seq = new Map(), D = W.d.bld; let N = 0; for (const r of W.roads) r.cant = r.car ? canteiro(r) : 0; W.lado = new Map(); for (const r of W.roads) if (r.u && !r.b) for (const s of [-1, 1]) { const n = Math.ceil(r.len * 2) + 1; W.lado.set(r.i * 2 + (s > 0 ? 1 : 0), [N, n]); N += n; seq.set(r.i * 2 + (s > 0 ? 1 : 0), []); }
  D.forEach((b, i) => { const [x, z] = b[3]; let best = null; for (const [dx, dz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12], [9, 9], [-9, 9], [9, -9], [-9, -9]]) { const t = trecho(x + dx, z + dz, 1); if (!t) continue; const s = t.s, X = x - s.a[0], Z = z - s.a[1], a = X * s.tx + Z * s.tz, o = -X * s.tz + Z * s.tx; if (a < -2 || a > s.L + 2) continue; const d = Math.abs(o) - s.hw; if (d < 30 && (!best || d < best[0])) best = [d, t.r, s.u + a, Math.sign(o), s]; } if (best) seq.get(best[1].i * 2 + (best[3] > 0 ? 1 : 0)).push([best[2], i, best[0], Math.min(b[5], b[6]) || 5, best[4]]); });
  const w = 1024, h = Math.ceil(N / w), T = new Uint8Array(w * h * 4); const poste = r => { const n = Math.max(1, Math.round(r.len / 32)), l = []; for (let i = 0; i <= n; i++) l.push(clamp(r.len * i / n, 5, r.len - 5)); return l; };
  for (const r of W.roads) if (r.u && !r.b) for (const s of [-1, 1]) { const key = r.i * 2 + (s > 0 ? 1 : 0), [b0, n] = W.lado.get(key), l = seq.get(key).sort((a, b) => a[0] - b[0]), rn = rng(key * 31 + 5), av = r.s === 1 && /primary|secondary|tertiary/.test(r.c), cen = Math.max(0, 1 - Math.hypot(r.p[0][0], r.p[0][1]) / 420);
    // divisas: meio do caminho entre um prédio e o próximo; sobra comprida é terreno baldio
    const cut = [[0, -1]]; for (let i = 0; i < l.length; i++) { const a = l[i], q = l[i + 1], e0 = a[0] - a[3] - 2.5, e1 = a[0] + a[3] + 2.5; const c = cut[cut.length - 1]; if (e0 - c[0] > 13) cut.push([e0, i]); else c[1] = i; if (q && q[0] - q[3] - 2.5 - e1 > 13) cut.push([e1, -1]); else if (q) cut.push([(a[0] + a[3] + q[0] - q[3]) / 2, i + 1]); else cut.push([e1, -1]); }
    const tipo = (i) => { const k = i < 0 ? -1 : D[l[i][1]][0], u = rn(); if (k < 0) return cen > .35 || av ? (u < .5 ? 0 : u < .85 ? 2 : 7) : u < .36 ? 6 : u < .74 ? 0 : 7; if (k === 3 || k === 2 || cen > .6) return u < .34 ? 1 : u < .62 ? 2 : u < .74 ? 4 : u < .80 ? 3 : u < .88 ? 5 : 0; if (k === 1) return u < .5 ? 0 : u < .8 ? 2 : 7; return u < .42 ? 0 : u < .60 ? 1 : u < .76 ? 2 : u < .86 ? 4 : u < .92 ? 5 : u < .97 ? 7 : 6; };
    cut.push([1e9, -1]); let ci = -1, ty = 0, sd = 0, tn = 0, tt = 0; for (let i = 0; i < n; i++) { const u = i / 2; while (ci < cut.length - 2 && u >= cut[ci + 1][0]) { ci++; const novo = cut[ci][1]; if (ci === 0 || cut[ci + 1][0] - cut[ci][0] > 1) { ty = tipo(novo); if (ci && rn() < .12) ty = T[(b0 + i - 1) * 4]; sd = rn() * 255; tn = rn() * 255; tt = (av || cen > .55) && ty !== 6 && ty !== 7 && rn() < .6 ? 255 : 0; } } T.set(r.cant === s ? [6, 90, 128, 0] : [ty, sd, tn, tt], (b0 + i) * 4); }
    // entrada de garagem: uma por prédio, longe de esquina e de poste
    const ps = poste(r), sp = r.c === 'residential' ? (hash2(r.i, 1) < .5 ? 1 : -1) : 1, feitas = []; for (const [u0, bi, d, hl, sg] of l) { const k = D[bi][0]; if (d < 2.2 || rn() < (k === 3 ? .6 : k === 0 ? .12 : .3)) continue; let u = u0 + (rn() < .5 ? -1 : 1) * Math.min(hl * .6, 5); if (s === sp) for (const p of ps) if (Math.abs(p - u) < 2.7) u = p + (u < p ? -2.7 : 2.7); if (u < 8 || u > r.len - 8 || feitas.some(f => Math.abs(f - u) < 5)) continue; const [x, z, tx, tz] = along(r, u), nx = -tz * s, nz = tx * s, X = x + nx * r.w / 2, Z = z + nz * r.w / 2; if (surf(X + nx * 1.2, Z + nz * 1.2) !== 4 || cruzamento(X, Z) < 13) continue; feitas.push(u); rampa({ x: X, z: Z, tx, tz, nx, nz, hw: k === 1 ? 2.6 : 1.45, r, u, s, g: 1 }); } }
  uLt.value = dataTex(T, w, h, { nearest: 1, clamp: 1 }); W.ltA = T;
}
export function donoDe(r, u, s) { const q = W.lado.get(r.i * 2 + (s > 0 ? 1 : 0)); if (!q) return [0, 0, 0, 0]; const i = (q[0] + clamp(Math.floor(u * 2), 0, q[1] - 1)) * 4; return W.ltA.subarray(i, i + 4); }
// faixas de pedestre: rebaixo de acessibilidade nas duas pontas
export function acesso(r, d) { const [x, z, tx, tz] = along(r, d); for (const s of [-1, 1]) { const nx = -tz * s, nz = tx * s, X = x + nx * r.w / 2, Z = z + nz * r.w / 2; if (surf(X + nx, Z + nz) === 4) rampa({ x: X, z: Z, tx, tz, nx, nz, hw: .75, r, u: d, s }); } }

// ---------- malhas ----------
// divide sempre pelo meio as arestas de mais de 5,7 m (0,8 m onde lim() disser); a regra só olha a aresta, então vizinhos continuam colados
// tabela de pares de inteiros (aresta -> ponto do meio), bem mais rápida que Map com chave grande; -2 = ainda não visto
class Pares { constructor(n) { let c = 64; while (c < n * 2) c *= 2; this.m = c - 1; this.a = new Int32Array(c).fill(-1); this.b = new Int32Array(c); this.v = new Int32Array(c).fill(-2); }
  acha(a, b) { let h = Math.imul(a, 0x9E3779B1) ^ Math.imul(b, 0x85EBCA6B); h = (h ^ h >>> 15) & this.m; while (this.a[h] !== -1) { if (this.a[h] === a && this.b[h] === b) return h; h = h + 1 & this.m; } this.a[h] = a; this.b[h] = b; return h; } }
export function refina(P, I, lim, max = 6, mn = .64) {
  const F = []; // triângulo sem aresta para dividir está pronto e não volta para a fila
  for (let g = 0; g < max; g++) { const mid = new Pares(I.length), O = [], nI = I.length; let mudou = 0; const M = (a, b) => { const k = a < b ? mid.acha(a, b) : mid.acha(b, a); let m = mid.v[k]; if (m === -2) { const dx = P[a * 2] - P[b * 2], dz = P[a * 2 + 1] - P[b * 2 + 1], l = dx * dx + dz * dz, x = P[b * 2] + dx / 2, z = P[b * 2 + 1] + dz / 2; if (l > mn && (l > 32.5 || lim(x, z))) { m = P.length / 2; P.push(x, z); mudou = 1; } else m = -1; mid.v[k] = m; } return m; };
    for (let i = 0; i < nI; i += 3) { let a = I[i], b = I[i + 1], c = I[i + 2], x = M(a, b), y = M(b, c), z = M(c, a); const q = (x >= 0) + (y >= 0) + (z >= 0); if (!q) { F.push(a, b, c); continue; } if (q === 3) { O.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
      if (q === 1) { while (x < 0) [a, b, c, x, y, z] = [b, c, a, y, z, x]; O.push(a, x, c, x, b, c); } else { while (z >= 0) [a, b, c, x, y, z] = [b, c, a, y, z, x]; O.push(x, b, y, a, x, y, a, y, c); } }
    I = O; if (!mudou) break; } for (const i of I) F.push(i); return F;
}
export function calcada(P, I, longe) { // P=[x,z..] já refinado -> geometria com coordenada da rua por triângulo
  const pos = [], nor = [], aS = [], aB = [], idx = [], mp = new Pares(I.length), fm = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], cx = (P[a * 2] + P[b * 2] + P[c * 2]) / 3, cz = (P[a * 2 + 1] + P[b * 2 + 1] + P[c * 2 + 1]) / 3, t = trecho(cx, cz, 1); if (t && t.e < .5 && /Trombock/.test(t.r.n)) { const a = trecho(cx - t.tz * .9, cz + t.tx * .9), b = trecho(cx + t.tz * .9, cz - t.tx * .9); if (a && b && a.e < -.2 && b.e < -.2) continue; } const s = t ? t.s : null, sg = t && t.o < 0 ? -1 : 1, ld = t ? W.lado.get(t.r.i * 2 + (sg > 0 ? 1 : 0)) || [0, 1] : [0, 1], fs = t ? ld[0] * 64 + s.u : -1; let fk = fm.get(fs); if (fk === undefined) fm.set(fs, fk = fm.size);
    for (const v of [a, b, c]) { const k = mp.acha(v, fk); let q = mp.v[k]; if (q === -2) { q = pos.length / 3; mp.v[k] = q; const x = P[v * 2], z = P[v * 2 + 1], d = longe ? 0 : rebaixo(x, z); pos.push(x, H(x, z) + .17 - d, z); let n = normalAt(x, z, 3); if (!longe && pertoRampa(x, z, 1.6)) { const e = .25, gx = rebaixo(x + e, z) - rebaixo(x - e, z), gz = rebaixo(x, z + e) - rebaixo(x, z - e), y = n[1]; n = [n[0] + gx / (2 * e) * y, y, n[2] + gz / (2 * e) * y]; const l = Math.hypot(...n); n = n.map(w => w / l); } nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); if (s) { const X = x - s.a[0], Z = z - s.a[1]; aS.push(s.u + X * s.tx + Z * s.tz, (-X * s.tz + Z * s.tx) * sg - s.hw); } else aS.push(x, 1); aB.push(ld[0], ld[1]); } idx.push(q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nor), 4, true)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(aB, 2)); g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); return g;
}
// meio-fio com face, quina gasta e topo; o lado de fora da calçada ganha um aterro até o terreno
export function meioFio(L, longe, meio) { // L = [x0,z0,x1,z1]...
  const K = { p: [], n: [], a: [], i: [] }, A = { p: [], n: [], i: [] }; let run = 0, px = 1e9, pz = 0;
  const put = (o, p, n, a) => { o.p.push(p[0], p[1], p[2]); o.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); if (a) o.a.push(a[0], a[1], a[2], a[3]); return o.p.length / 3 - 1; };
  for (let q = 0; q < L.length; q += 4) { const x0 = L[q], z0 = L[q + 1], x1 = L[q + 2], z1 = L[q + 3], l = Math.hypot(x1 - x0, z1 - z0); if (l < .02) continue; if (Math.hypot(x0 - px, z0 - pz) > .05) run = Math.floor(hash2(x0 * 9, z0 * 9) * 50); px = x1; pz = z1; const tx = (x1 - x0) / l, tz = (z1 - z0) / l, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; let nx = -tz, nz = tx; const ea = trecho(mx + nx * .4, mz + nz * .4), eb = trecho(mx - nx * .4, mz - nz * .4), va = ea ? ea.e : 6, vb = eb ? eb.e : 6; if (!meio && Math.max(va, vb) < .22 && Math.min(va, vb) < -.2) { run += l; continue; } if (va > vb) { nx = -nx; nz = -nz; } const fino = !longe && mx * mx + mz * mz < 27225, dentro = Math.min(va, vb) < .1; // n aponta para a rua
    if (dentro) { const t = va < vb ? ea : eb, ram = !longe && pertoRampa(mx, mz, l / 2 + .8), n = Math.max(1, Math.ceil(l / (ram ? .32 : longe ? 8 : fino ? .55 : 4))), jd = cruzamento(mx, mz), sd = hash2(t.r.i, 77), di = Math.hypot(mx, mz), pq = di < 180, cen = di < 330 && t.r.s === 1; const am = pq ? Math.hypot(mx - 87, mz + 39) < 11 && mx - mz > 119 : jd < t.r.w / 2 + 9 && hash2(Math.round(jd * .02) + t.r.i, 5) < .4, c = am ? 1 : pq || cen && sd < .8 ? 2 : 0;
      const sec = k => { const f = k / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, h = H(x, z), d = longe ? 0 : rebaixo(x - nx * .02, z - nz * .02); const j = fino ? hash2(x * 50, z * 50) : .5, qb = fino && hash2(x * 31, z * 37) > .80 ? hash2(z * 91, x * 17) : 0; return { x, z, h, d, y: .19 - d + (j - .5) * .016, u: run + l * f, qb, o: fino ? (hash2(z * 53, x * 59) - .5) * .018 : 0 }; }; const S = []; for (let k = 0; k <= n; k++) S.push(sec(k)); const fica = S.filter((q, k) => !k || k === n || !ram || fino || k % 12 === 0 || Math.abs(q.d - S[k - 1].d) > .002 || Math.abs(q.d - S[k + 1].d) > .002); // só detalha onde a guia muda de altura
      let a = fica[0]; for (let k = 1; k < fica.length; k++) { const b = fica[k], pr = s => [[s.o, -.14, 0], [s.o, s.y - .018 - s.qb * .05, .17], [.022 + s.qb * .045, s.y - s.qb * .012, .2], [.16, s.y + .001, .33], [.162, s.y - .035, .36]].map(([o, y, t]) => [[s.x - nx * o, s.h + y, s.z - nz * o], t]); const pa = pr(a), pb = pr(b), N = [[nx, .02, nz], [nx * .7, .7, nz * .7], [0, 1, 0], [-nx, .05, -nz]], dir = nx * tz - nz * tx > 0; for (let m = 0; m < (longe ? 3 : 4); m += longe ? 2 : 1) { const w = [put(K, pa[m][0], N[m], [a.u, pa[m][1], c, sd]), put(K, pb[m][0], N[m], [b.u, pb[m][1], c, sd]), put(K, pb[m + 1][0], N[m], [b.u, pb[m + 1][1], c, sd]), put(K, pa[m + 1][0], N[m], [a.u, pa[m + 1][1], c, sd])]; dir ? K.i.push(w[0], w[2], w[1], w[0], w[3], w[2]) : K.i.push(w[0], w[1], w[2], w[0], w[2], w[3]); } a = b; } }
    else if (!longe) { const n = Math.max(1, Math.ceil(l / 4.2)); let pr = null; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; const c = [[-.06, .166], [.12, .15], [.55, .035], [2.3, .02], [4.4, -.22]].map(([o, y]) => { return [x - nx * o, z - nz * o, y]; }); // n aponta para o lado mais perto da rua: o aterro vai para o outro lado
        const nn = normalAt(c[2][0], c[2][1], 3), v = c.map(([ox, oz, y]) => put(A, [ox, H(ox, oz) + y, oz], nn)); if (pr) for (let m = 0; m < 4; m++) { const s = nx * tz - nz * tx < 0; A.i.push(...(s ? [pr[m], v[m], v[m + 1], pr[m], v[m + 1], pr[m + 1]] : [pr[m], v[m + 1], v[m], pr[m], pr[m + 1], v[m + 1]])); } pr = v; } }
    run += l; }
  const mk = o => { if (!o.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(o.n), 4, true)); if (o.a) g.setAttribute('aK', new THREE.Float32BufferAttribute(o.a, 4)); g.setIndex(o.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(o.i, 1) : new THREE.Uint16BufferAttribute(o.i, 1)); return g; }; return [mk(K), mk(A)];
}

// canteiro central da avenida: guias dos dois lados, ponta arredondada com grama e a faixa amarela em volta. pts = [x, z, ângulo, meia largura] em fila
export function canteiroGuia(scene, pts, G) {
  const L = [], fx = new Geo(), Y = (x, z, y) => [x, H(x, z) + y, z]; fx.col = [.58, .36, .05]; let c = [];
  const fecha = () => { if (c.length < 2) { c = []; return; } const n = c.length, ej = c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
    const ea = c.map((p, i) => [p[0] + (i ? i === n - 1 ? ej[i][0] : 0 : -ej[i][0]) * 1.07, p[1] + (i ? i === n - 1 ? ej[i][1] : 0 : -ej[i][1]) * 1.07, p[3]]), volta = o => { const P = []; for (let i = 0; i < n; i++) P.push([ea[i][0] - ej[i][1] * (ea[i][2] + o), ea[i][1] + ej[i][0] * (ea[i][2] + o)]); const arco = (i, s) => { for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8, u = Math.cos(a) * (ea[i][2] + o), v = Math.sin(a) * (ea[i][2] + o) * s; P.push([ea[i][0] - ej[i][1] * u * s + ej[i][0] * v, ea[i][1] + ej[i][0] * u * s + ej[i][1] * v]); } }; arco(n - 1, 1); for (let i = n - 1; i >= 0; i--) P.push([ea[i][0] + ej[i][1] * (ea[i][2] + o), ea[i][1] - ej[i][0] * (ea[i][2] + o)]); arco(0, -1); P.push(P[0]); return P; };
    const g = volta(.08); for (let i = 1; i < g.length; i++) L.push(...g[i - 1], ...g[i]);
    const a = volta(.34), b = volta(.45); for (let i = 1; i < a.length; i++) { const m = Math.ceil(Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]) / 1.2), t = (p, q, k) => Y(lerp(p[0], q[0], k / m), lerp(p[1], q[1], k / m), .072); for (let k = 0; k < m; k++) fx.quad(t(a[i - 1], a[i], k), t(b[i - 1], b[i], k), t(b[i - 1], b[i], k + 1), t(a[i - 1], a[i], k + 1)); }
    G.m = null; G.par = [32, 0, 9, 9]; G.col = hex(0x758446); const gr = volta(-.06); for (const [i, s] of [[n - 1, 1], [0, -1]]) { const q = i ? n - 1 : gr.length - 9; for (let k = 0; k < 8; k++) { const u = gr[q + k], v = gr[q + k + 1]; const o = Y(ea[i][0], ea[i][1], .22), A = Y(...v, .185), B = Y(...u, .185); (A[0] - o[0]) * (B[2] - o[2]) - (A[2] - o[2]) * (B[0] - o[0]) < 0 ? G.tri(o, A, B) : G.tri(o, B, A); } } c = []; };
  // os pontos chegam misturados das duas pistas: descarta os repetidos e encadeia pelo vizinho seguinte
  let S = []; for (const p of pts) if (!S.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.7)) S.push(p); while (S.length) { c = [S.shift()]; for (const fim of [1, 0]) for (;;) { const u = c[fim ? c.length - 1 : 0], v = c[fim ? c.length - 2 : 1]; let b = -1, bd = 4.2; S.forEach((q, i) => { const d = Math.hypot(q[0] - u[0], q[1] - u[1]); if (d < bd && (!v || (q[0] - u[0]) * (u[0] - v[0]) + (q[1] - u[1]) * (u[1] - v[1]) > 0)) { bd = d; b = i; } }); if (b < 0) break; const q = S.splice(b, 1)[0]; fim ? c.push(q) : c.unshift(q); } fecha(); }
  const [k] = meioFio(L, 0, 1); if (k) { const o = new THREE.Mesh(k, W.mats.curb); o.receiveShadow = true; o.castShadow = true; o.matrixAutoUpdate = false; scene.add(o); } const o = new THREE.Mesh(fx.build(), W.mats.tinta); o.receiveShadow = true; o.renderOrder = 1; o.matrixAutoUpdate = false; scene.add(o);
}

// ---------- materiais ----------
export const HASH = `float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} vec2 hs2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
uniform sampler2D uCampo,tC; vec3 capim(vec2 p){ return texture(uPm,vec3(p*MS[23],23.)).rgb*vec3(.62,.70,.60); } const vec2 CO=vec2(${'%X'},${'%Z'}); vec2 cmp(vec2 p){vec2 f=texture2D(uCampo,(p-CO)/8192.).rg;return vec2(f.x*12.-6.,f.y*20.);}
vec2 gX,gB=vec2(0.); float gR=.9,gK=1.;
uniform float uFun; // junta funda de verdade perto do olho, só no Bonito: anda o ponto pela linha de visão até a altura do material. p em metros, R = eixos de p no mundo, m = voltas por metro, f = fundura
vec2 fundo(int l,vec2 p,mat2 R,vec2 m,float f){
#ifdef LEVE
 return p;
#else
 float d=distance(vWP,cameraPosition); if(uFun<.5||d>14.) return p; vec3 v=(cameraPosition-vWP)/d; vec2 t=(v.xz*R)/max(v.y,.25)*f*(1.-smoothstep(8.,14.,d)),q=p,a=dFdx(p)*m,b=dFdy(p)*m; for(int i=0;i<3;i++) q=p-t*(1.-smoothstep(.08,.45,textureGrad(uPn,vec3(q*m,float(l)),a,b).a)); return q;
#endif
}`;
const FN = 'vec3 wn=inverseTransformDirection(normal,viewMatrix); wn=normalize(wn+vec3(gB.x,0.,gB.y)*gK); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);';
export function matPiso(T, key, fc, o = {}) {
  return std({ roughness: .9, ...o.m }, { key: 'p_' + key, u: { uCampo, uLt, tC: { value: T.trinca }, ...o.u }, vp: o.vp, vb: o.vb,
    fp: HASH.replace('%X', W.X0.toFixed(1)).replace('%Z', W.Z0.toFixed(1)) + 'uniform sampler2D uLt;' + (o.fp || ''),
    fc: `vec2 P=vWP.xz; float cd=distance(vWP,cameraPosition),dt=1.-smoothstep(25.,90.,cd); vec4 nz=texture2D(uNoise,P*.021),n2=texture2D(uNoise,P*.0043+.3),n3=texture2D(uNoise,P*.13+.6); float pud=0.; ${fc}`,
    fr: 'roughnessFactor=mix(gR,mix(max(.38,gR-.45),.045,pud),uWet); diffuseColor.rgb*=1.-uWet*mix(.42,.6,pud); gK*=1.-pud*uWet*.95;', fn: FN });
}
export function materiais(T) {
  const M = {};
  // lajota sextavada de 25 cm de lado a lado: 5 por 6 fiadas na peça escaneada. pl = coordenada da fiada, Rj = direção dela no mundo
  const LAJ = `escR(27,P*.4); float gm=mB.a; vec2 hp=escL(fundo(10,pl,Rj,vec2(.8,.7698),.022)*vec2(.8,.7698)); vec4 nn=mB; vec3 br=texture(uPm,vec3(P*1.9,8.)).rgb/MC[8]; vec3 c=rel(10)*vec3(.292,.256,.206)*mix(1.,mB.b,.85)*(.76+.46*nz.r)*(.82+.34*n2.a)*(.88+.24*gm)*(.80+.40*hp.x); c=mix(c,c*vec3(1.10,.97,.86),hp.y*.8); c*=1.-.34*step(.955,hp.y); // cada peça de uma fornada, e uma ou outra trocada
    gB=Rj*((nn.xy*2.-1.)*1.9+(hp-.5)*.10*(1.-smoothstep(12.,40.,cd))); gR=mA.a; float jt=smoothstep(.44,.18,nn.a)*(1.-smoothstep(30.,80.,cd));
    float tr=exp(-pow((e+1.3)/.42,2.))+exp(-pow((e+2.75)/.42,2.)); tr*=.5+.8*n3.r; c*=1.+.08*tr; gR-=.12*tr; gK*=1.-.3*tr; c*=1.-.30*jt;
    float ol=exp(-pow((e+2.0)/.45,2.))*smoothstep(.55,.80,n3.r+.2*(nz.a-.5)); c*=1.-.24*ol;
    vec4 k2=texture2D(tC,P*.13+.21); c*=1.-.14*k2.b*smoothstep(.45,.62,nz.a);
    vec3 ar=br*vec3(.235,.200,.150)*(.7+.6*n3.a); float te=smoothstep(.55,.72,nz.g*.5+n2.b*.5+.12*(n3.r-.5)); c=mix(c,ar,te*.22+jt*.30);
    float bo=smoothstep(-.80,-.04,e+(n3.r-.5)*.9); c=mix(c,ar,bo*(.25+.45*n3.a)); gB*=1.-.5*bo;
    float gr=max(jt,smoothstep(.70,.98,bo)*smoothstep(.56,.68,n3.r)*.7)*smoothstep(.46,.66,bo*.62+n3.r*.35+.12*n2.r)*(1.-.75*tr); if(gr>0.){ vec3 gv=capim(P)*vec3(1.05,.95,.9); c=mix(c,gv,gr*.85); gR=mix(gR,.97,gr); gB+=gr*(texture2D(tC,P*2.3).ab-.5)*.7; }
    pud=max(smoothstep(.52,.62,n2.r*.55+nz.g*.45),smoothstep(-.6,-.12,e)*smoothstep(.42,.55,nz.r))*(.55+.45*jt); diffuseColor.rgb=c;`;
  M.asf = matPiso(T, 'asf', `
    vec2 f=cmp(P); float e=f.x,far=smoothstep(40.,160.,cd); vec2 Q=mat2(.8,.6,-.6,.8)*P;
    float by=-9.; vec2 pl=P; mat2 Rj=mat2(1.); for(int i=0;i<3;i++){ vec2 d=uB[i].zw-uB[i].xy,r=P-uB[i].xy; float L=length(d); d/=L; vec2 n=vec2(-d.y,d.x); float t=dot(r,d),l=dot(r,n); if(l>-.6&&l<5.5&&t>-.5&&t<L+.5){ float b=min(l-.1,i==1?t:i==2?L-t:min(t,L-t)); if(b>by){ by=b; pl=vec2(t,l); Rj=mat2(d,n); } } }
    by+=(n3.a-.5)*.16+(texture2D(uNoise,P*.55).r-.5)*.14;
    if(by>0.){ ${LAJ} float bd=1.-smoothstep(0.,.16,by); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.094,.084),bd*.75); }
    else {
<<<<<<< HEAD
    escR(8,P); vec3 as=rel(8)*vec3(.172,.157,.134); gR=mix(.84,1.,mA.a); gB=(mB.xy*2.-1.)*1.7; float ga=mB.a,oc=mB.b; as*=mix(.86,1.12,smoothstep(.2,.8,ga)); float vl=smoothstep(.63,.71,nz.r*.6+n2.b*.4); escR(9,Q); as=mix(as,rel(9)*vec3(.148,.138,.122),vl*.9); gR=mix(gR,mix(.84,1.,mA.a),vl); gB=mix(gB,(mB.xy*2.-1.)*mat2(.8,-.6,.6,.8)*1.7,vl); oc=mix(oc,mB.b,vl); as*=mix(1.,oc,.75);
    vec3 c=as*mix(.78,1.20,smoothstep(.35,.7,nz.r))*mix(.86,1.12,n2.a)*(.93+.14*n3.a);
=======
    escR(8,P); vec3 as=rel(8)*vec3(.172,.157,.134); gR=mix(.84,1.,mA.a); gB=(mB.xy*2.-1.)*1.25; float ga=mB.a,oc=mB.b; float vl=smoothstep(.63,.71,nz.r*.6+n2.b*.4); if(vl>0.){ escR(9,Q); as=mix(as,rel(9)*vec3(.148,.138,.122),vl*.9); gR=mix(gR,mix(.84,1.,mA.a),vl); gB=mix(gB,(mB.xy*2.-1.)*mat2(.8,-.6,.6,.8)*1.1,vl); oc=mix(oc,mB.b,vl); } as*=mix(1.,oc,.75);
    vec3 c=as*mix(.88,1.14,smoothstep(.35,.7,nz.r))*mix(.86,1.12,n2.a)*(.93+.14*n3.a);
>>>>>>> origin/main
    float tr=exp(-pow((e+1.3)/.38,2.))+exp(-pow((e+2.85)/.38,2.)),ol=exp(-pow((e+2.08)/.34,2.)); tr*=.55+.7*n3.r; c*=1.-.10*tr; gK*=1.-.38*tr; gR-=.14*tr; c*=1.-.15*ol*smoothstep(.40,.80,n3.r+.3*nz.g)-.05*ol;
    vec4 k1=texture2D(tC,P*.21),k2=texture2D(tC,Q*.17+.37); float cr=max(smoothstep(.35,1.,k1.r)*smoothstep(.66,.74,nz.r)*.75,smoothstep(.35,1.,k2.r)*.6*smoothstep(.66,.76,n2.r+.18*(nz.a-.5)))*(1.-far*.6),ja=texture2D(tC,P*.42).g*smoothstep(.76,.82,n2.g*.55+nz.g*.45)*smoothstep(-.1,-1.4,e); cr=max(cr,ja*.7);
    c=mix(c,vec3(.030,.028,.025),cr*.72*mix(1.,.5,far)); gR=mix(gR,.98,cr); gB*=1.-cr*.5;
    float ma=k2.b*smoothstep(.48,.66,nz.a); c*=1.-.16*ma*(1.-.6*far); gR-=.12*ma;
    // sarjeta: areia fina encostada na guia, folha e brita miúda, e um fio úmido onde a água corre
    float gz=e+(n3.r-.5)*.42+(texture2D(uNoise,P*.61).a-.5)*.18,su=smoothstep(-.42,-.05,gz)*(.45+.55*smoothstep(.3,.6,nz.g)); if(su>0.){ vec3 br=texture(uPm,vec3(P*1.9,8.)).rgb/MC[8]; br=mix(br,texture(uPm,vec3(P*.8,24.)).rgb/MC[24],.35); vec3 ar=br*vec3(.255,.222,.168)*(.75+.45*n3.a); c=mix(c,ar,su*(.55+.35*ga)); } gR=mix(gR,.97,su); gB*=1.-.4*su;
    float um=smoothstep(-.34,-.12,gz)*smoothstep(.52,.62,n2.g*.6+nz.r*.4)*smoothstep(.06,-.06,e); c*=1.-.50*um; gR=mix(gR,.20,um*.85); gK*=1.-.7*um;
    float gr=smoothstep(-.16,-.02,gz)*smoothstep(.60,.70,n3.a*.5+nz.a*.5)*(1.-um); if(gr>0.) c=mix(c,capim(P),gr*.8);
    pud=max(smoothstep(.50,.60,n2.r*.55+nz.g*.45),smoothstep(-.55,-.12,e)*smoothstep(.40,.55,nz.r)); diffuseColor.rgb=c; }`, { u: { uB }, fp: 'uniform vec4 uB[3];' });
  M.laj = matPiso(T, 'laj', `vec2 f=cmp(P),pl=P; float e=f.x; mat2 Rj=mat2(1.); ${LAJ}`);
  M.ter = matPiso(T, 'ter', `
    vec2 f=cmp(P); float e=f.x; escR(24,P); gB=(mB.xy*2.-1.)*1.; vec3 c=rel(24)*vec3(.23,.165,.105)*mix(1.,mB.b,.7)*(.8+.45*nz.r); float l=dot(c,vec3(.33)); c=mix(vec3(l),c,.72); vec4 br=texture(uPm,vec3(P*.5,7.)); float pd=smoothstep(.42,.62,n3.r*.6+nz.a*.45); c=mix(c,br.rgb*.42*vec3(1.,.95,.86),pd*.65*dt); gB+=(texture(uPn,vec3(P*.5,7.)).xy*2.-1.)*pd*.7*dt;
    float tr=exp(-pow((e+1.15)/.40,2.))+exp(-pow((e+2.6)/.40,2.)); c*=1.+.13*tr*(.5+n3.r); gK*=1.-.4*tr;
    float gr=smoothstep(.50,.68,smoothstep(-.9,.05,e)*.62+n3.r*.45)+.75*smoothstep(-.35,.1,.3-abs(e+1.9))*smoothstep(.55,.70,n3.r*.6+nz.r*.45)*step(e,-1.); gr=clamp(gr*(1.-tr*.8),0.,1.); c=mix(c,capim(P)*(.7+.5*nz.r),gr*.9); gR=.97; pud=tr*smoothstep(.45,.62,nz.g*.5+n3.r*.5); diffuseColor.rgb=c*vec3(1.,.96,.89)*.86;`);
  // calçada: cada dono fez do seu jeito
  M.side = matPiso(T, 'side', `
    float v=vS.y,pn=max(vB.y,1.),ui=clamp(floor(vS.x*2.),0.,pn-1.),bz=floor(vB.x+.5); ivec2 it=ivec2(int(mod(bz+ui,1024.)),int((bz+ui)/1024.)); vec4 L=texelFetch(uLt,it,0); float fx=fract(vS.x*2.),uo=clamp(ui+(fx<.5?-1.:1.),0.,pn-1.); vec4 L2=texelFetch(uLt,ivec2(int(mod(bz+uo,1024.)),int((bz+uo)/1024.)),0); int ty=int(L.r*255.+.5); float sd=floor(L.g*255.+.5),tn=L.b;
    vec2 dx=dFdx(vS),dy=dFdy(vS),wx=dFdx(P),wy=dFdy(P); float dz_=wx.x*wy.y-wx.y*wy.x; mat2 Rs=mat2(normalize(vec2(dx.x*wy.y-dy.x*wx.y,dy.x*wx.x-dx.x*wy.x)*dz_+1e-12),normalize(vec2(dx.y*wy.y-dy.y*wx.y,dy.y*wx.x-dx.y*wy.x)*dz_+1e-12)); float px=max(length(dx),length(dy)),fin=1.-smoothstep(.02,.09,px); vec2 p=vS; float div=distance(L.rg,L2.rg)>.003?1.-smoothstep(.009,.012+px,min(fx,1.-fx)*.5):0.;
    int la=ty==7?0:ty; float sc=MS[la].x; vec3 tint=vec3(1.); float jt=0.,tg=1.;
    if(la==1||la==2||la==4){ vec3 cz=mix(vec3(.80,.79,.77),vec3(.94,.92,.88),tn),vm=vec3(.80,.44,.33),am=vec3(.92,.76,.48),gf=vec3(.49,.475,.445); tint=sd<170.?cz:sd<205.?vm:sd<225.?am:gf; vec3 bo=sd<60.?vm*.9:sd<110.?gf:tint; float bw=la==1?.4:.44; tint=mix(tint,bo,step(v,bw)+step(2.3-bw,v)); if(la==2&&sd>120.&&sd<170.) tint=mix(tint,vm,step(.5,fract(p.x*.2841))*step(.62,fract(p.y*.4545+.2))); }
    else if(la==0) tint=mix(vec3(.80,.785,.75),vec3(.98,.965,.93),tn); else if(la==5) tint=vec3(1.);
    // Rs: eixos da calçada no mundo. Placa de cimento: cada uma é moldada à parte, então cada uma pega outro pedaço da foto; bloco e ladrilho só ganham a junta funda
    vec2 cz=vec2(mix(1.1,1.9,fract(sd*.37)),fract(sd*.71)<.45?2.32:1.16),po=p; if(la==0&&ty!=7) po+=hs2(floor((p+vec2(sd,0.))/cz)+sd*3.7)*7.; else if(la==1||la==2||la==4){ p=fundo(la,p,Rs,vec2(sc),.02); po=p; }
    vec4 a=textureGrad(uPm,vec3(po*sc,float(la==6?0:la)),dx*sc,dy*sc),nn=textureGrad(uPn,vec3(po*sc,float(la==6?0:la)),dx*sc,dy*sc); vec3 c=a.rgb/MC[la]*(la==5?vec3(.20):la==3?vec3(.40):vec3(.40))*tint*mix(1.,nn.b,.8); gB=Rs*(nn.xy*2.-1.)*(la==0?1.8:1.7); gR=a.a; vec4 k1=texture2D(tC,p*.23+sd*.137);
    if(la==0&&ty!=7){ vec2 q=(p+vec2(sd,0.))/cz,id=floor(q),l=(fract(q)-.5)*cz; vec2 h=hs2(id+sd*3.),h2=hs2(id*3.+sd+9.); float dj=min(cz.x*.5-abs(l.x),cz.y*.5-abs(l.y)),wj=.005; jt=(1.-smoothstep(wj,wj+max(px,.004),dj))*clamp(wj*2.6/px,0.,1.); c*=.84+.30*h.x; c=mix(c,c*vec3(1.05,.99,.90),h.y); c=mix(c,a.rgb/MC[la]*.46,step(.93,h2.x)); gB+=(h2-.5)*.05*fin+normalize(l+1e-4)*(1.-smoothstep(wj,.03,dj))*.35*fin;
      float qb=step(.62,h2.y); vec2 rp=mat2(h.x,h.y,-h.y,h.x)*p; float cr=smoothstep(.35,.95,texture2D(tC,rp*.5+h).r)*qb*fin; c*=1.-.62*cr; }
    else if(ty==7){ c*=vec3(.80,.77,.71)*(.8+.4*n3.r); vec4 br=texture(uPm,vec3(p*.6,7.)); float s=smoothstep(.46,.60,n3.r*.6+nz.a*.45); c=mix(c,br.rgb*vec3(.72,.69,.63),s); gB=mix(gB,texture(uPn,vec3(p*.6,7.)).xy*2.-1.,s); float cr=k1.r*(1.-s); c*=1.-.6*cr; }
    else if(ty!=6){ jt=smoothstep(.45,.30,nn.a)*fin; float af=smoothstep(.55,.72,n3.r)*.10; gB+=(n3.ra-.5)*af; }
    if(L.a>.5&&ty!=6){ float s=step(abs(v-1.3),.125); vec2 tp=vec2(p.y-1.175,p.x); vec4 t=textureGrad(uPm,vec3(tp*MS[6],6.),dx.yx*MS[6],dy.yx*MS[6]); t.rgb=vec3(dot(t.rgb/MC[6],vec3(.5,.5,0.))); vec3 cor=fract(sd*.17)<.55?vec3(1.,.62,.10):vec3(.72,.24,.17); c=mix(c,t.rgb*cor*.45,s); gB=mix(gB,(textureGrad(uPn,vec3(tp*MS[6],6.),dx.yx*MS[6],dy.yx*MS[6]).yx*2.-1.),s); jt*=1.-s; }
    c*=(.80+.40*nz.r)*(.86+.28*n2.a); float bk=1.-smoothstep(.0,.42,v-.16+(n3.r-.5)*.3),bm=smoothstep(1.75,2.28,v+(n3.a-.5)*.5); c*=1.-.24*bk-.28*bm; c=mix(c,vec3(.17,.145,.11),div*.8);
    vec4 k3=texture2D(tC,P*.37); c*=1.-.33*k3.b*smoothstep(.45,.62,nz.a)*fin; float ch=smoothstep(.60,.80,nz.a+.2*(n3.r-.5)); c*=1.-.20*ch;
    float gg=smoothstep(.60,.74,.42*max(bm,bk*.8)+n3.r*.62+.10*n2.r); float gr=max(max(jt,div)*gg,smoothstep(.86,.97,bm+.35*(n3.r-.5))*smoothstep(.50,.60,n3.r)*.8);
    if(ty==6){ float tl=exp(-pow((v-1.2+.35*(n2.r-.5))/.34,2.)); gr=clamp(1.-tl*1.1+.5*(n3.r-.5),0.,1.); c=mix(texture(uPm,vec3(p*.5,7.)).rgb*vec3(.42,.36,.28),vec3(.30,.255,.19)*(.7+.6*n3.a),.6); }
    if(gr>0.){ vec3 gv=capim(P)*(.75+.6*n3.a); c=mix(c,gv,gr*.92); gR=mix(gR,.97,gr); gB+=gr*(texture2D(tC,P*2.3).ab-.5)*.7*fin; } c=mix(c,vec3(.15,.13,.10),jt*(1.-gr)*(la==0?.62:.15));
    pud=smoothstep(.55,.64,n2.r*.45+nz.g*.35+n3.g*.2)*(1.-gr); gK=1.05*fin+.15; diffuseColor.rgb=c;`, { vp: 'attribute vec2 aS,aB; varying vec2 vS; flat varying vec2 vB;', vb: 'vS=aS; vB=aB;', fp: 'varying vec2 vS; flat varying vec2 vB;' });
  // praça: lajota sextavada gasta, junta com musgo, areia e folha no pé da guia, grama entrando pela borda
  const pq = { u: { uPq }, fp: `uniform sampler2D uPq; vec4 mCor=vec4(1.); vec2 pqd(vec2 p){ vec2 q=(p-vec2(${praça.x0}.,${praça.z0}.))/vec2(${praça.lx}.,${praça.lz}.); if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec2(3.,0.); vec2 t=texture2D(uPq,q).rg; return vec2((t.r-.5)*6.,t.g*8.5); }`, m: { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } };
  const canto = `float sujo=smoothstep(.42,.02,bd+(n3.r-.5)*.5); vec3 ar=vec3(.27,.225,.165)*(.7+.6*n3.a); c=mix(c,ar,sujo*.6*smoothstep(.25,.7,nz.a+.25)); vec2 fp=P*mat2(.8,.6,-.6,.8); vec4 fc=texture(uPm,vec3(fp*MS[28],28.)); float fa=texture(uPn,vec3(fp*MS[28],28.)).b*dt; float fm=smoothstep(.70,.80,n3.b*.55+texture2D(uNoise,P*.63).g*.35+sujo*.12); fa=smoothstep(.4,.6,fa*fm); c=mix(c,mix(vec3(dot(fc.rgb,vec3(.4))),fc.rgb,.6)*vec3(.80,.78,.66),fa); gB*=1.-fa*.7; gR=mix(gR,.85,fa);
    float gi=smoothstep(.16,.0,bd-.07+(n3.g-.62)*.34+(texture2D(uNoise,P*1.7).r-.5)*.12)*dt; c=mix(c,capim(P)*(.75+.6*n3.a),gi); gR=mix(gR,.97,gi);`;
  M.foot = matPiso(T, 'foot', `vec2 pd=pqd(P); float bd=abs(pd.x),vaga=step(2.6,pd.y)*step(pd.y,3.4); vec2 rp=mat2(.7531,-.6579,.6579,.7531)*P; vec2 q10=rp*MS[10]; escL(q10); vec4 nn=mB; gR=mA.a; vec3 c=rel(10); c=mix(vec3(dot(c,vec3(.33))),c,.55)*vec3(.262,.246,.215)*mix(1.,mB.b,.9)*(.70+.56*nz.r)*(.80+.38*n2.a); gB=mat2(.7531,.6579,-.6579,.7531)*(nn.xy*2.-1.)*1.45;
    vec2 ce=hs2(floor(q10*vec2(4.,3.5))+13.); c*=.90+.20*ce.x; // cada lajota de uma fornada
    float jt=smoothstep(.40,.16,nn.a)*(1.-smoothstep(28.,75.,cd)); float mu=smoothstep(.40,.62,n3.r*.5+nz.g*.45+.12*smoothstep(1.4,.1,bd)); c=mix(c,mix(vec3(.105,.088,.066),capim(P)*vec3(.62,.72,.5),mu),jt*.82); c=mix(c,c*vec3(.74,.80,.62),smoothstep(.52,.72,n2.g*.55+nz.b*.45)*.55);
    vec4 k2=texture2D(tC,P*.17+.21); c*=1.-.26*k2.b*smoothstep(.45,.62,nz.a); float tr=texture2D(tC,P*.33).r*step(.90,ce.y); c*=1.-.55*tr*dt; c*=mix(1.,1.-.45*smoothstep(.55,.75,texture2D(uNoise,P*.31).a*.6+n3.g*.4),vaga);
    c*=1.+.12*smoothstep(1.,2.8,bd)*(1.-vaga)*smoothstep(.4,.6,nz.r); // onde o povo pisa fica mais claro
    ${canto} pud=smoothstep(.53,.63,n2.r*.5+nz.g*.5)*(1.-gi); diffuseColor.rgb=c;`, pq);
  // calçada da praça: ladrilho cinza quadriculado, com a faixa tátil vermelha corrida
  M.ladrilho = matPiso(T, 'ladr', `vec2 pd=pqd(P); float bd=abs(pd.x); vec2 rp=mat2(.7531,-.6579,.6579,.7531)*P,o=vec2(dot(P-vec2(65.8,-38.5),vec2(-.7531,-.6579)),dot(P-vec2(65.8,-38.5),vec2(-.6579,.7531))); esc(15,o*1.3); vec4 nn=mB; float px=fwidth(o.x)+fwidth(o.y),fin=1.-smoothstep(.012,.05,px); vec2 tl=floor(o/.2),tq=(fract(o/.2)-.5)*.2,gq=(fract(o/.05)-.5)*.05; vec2 h=hs2(tl+7.); float verm=step(abs(o.y-10.75),.2)*step(o.x,93.);
    vec3 c=rel(15)*mix(1.,nn.b,.8)*mix(vec3(.205,.200,.192),vec3(.40,.125,.085),verm)*(.84+.32*h.x)*(.78+.42*nz.r)*(.86+.28*n2.a); gR=.9; gB=(nn.xy*2.-1.)*.8;
    float sul=smoothstep(.0205,.0235,max(abs(gq.x),abs(gq.y))),jun=smoothstep(.0955,.0985,max(abs(tq.x),abs(tq.y))); if(verm>.5){ vec2 bq=(fract(o/.05)-.5)*.05; float r=length(bq); sul=smoothstep(.012,.017,r)*.5; gB+=normalize(bq+1e-5)*smoothstep(.008,.013,r)*(1.-smoothstep(.015,.018,r))*.9*fin; } else { vec2 s=step(vec2(.018),abs(gq))*sign(gq); gB+=s*.55*fin; } c*=1.-sul*.42*fin; float mu=smoothstep(.45,.65,n3.r*.55+nz.g*.45); c=mix(c,mix(vec3(.10,.085,.065),capim(P)*.7,mu),jun*fin*.8);
    gB+=(h-.5)*.05*fin; vec4 k2=texture2D(tC,P*.21+.4); c*=1.-.3*k2.b*smoothstep(.42,.62,nz.a); c=mix(c,c*vec3(.72,.78,.62),smoothstep(.55,.72,n2.g*.5+nz.b*.5)*.5);
    ${canto} pud=smoothstep(.55,.64,n2.r*.5+nz.g*.5)*(1.-gi); diffuseColor.rgb=c;`, pq);
  // guia: pedra de concreto de 1 m, com lasca na quina, cal ou tinta amarela gasta mostrando o concreto
  M.curb = matPiso(T, 'curb', `
    float x=vK.x,t=vK.y,sd=vK.w,px=fwidth(x)+fwidth(t),fin=1.-smoothstep(.02,.10,px); float xs=x+sd*7.+(texture2D(uNoise,vec2(x*.7,sd)).r-.5)*.03,id=floor(xs),fj=abs(fract(xs)-.5); vec2 h=hs2(vec2(id,sd*511.)); vec2 q=vec2(x,t*1.25)+h*3.; esc(15,q); vec4 nn=mB; float a15=mB.a; vec3 k0=rel(15); esc(0,q*1.7); vec3 c=mix(k0,rel(0),.6)*vec3(.330,.312,.280)*(.76+.42*h.x)*mix(1.,nn.b,.7); gB=(nn.xy*2.-1.)*1.2+(mB.xy*2.-1.)*.8;
    float g1=texture2D(uNoise,vec2(x*1.7,t*3.1)+sd).a,g2=texture2D(uNoise,vec2(x*.43,t*1.1)-sd).r,g3=texture2D(uNoise,vec2(x*6.1,t*7.3)).r; float quina=1.-smoothstep(.0,.055,abs(t-.185));
    float lasca=smoothstep(.62,.70,g1*.55+g3*.25+.22*quina)*smoothstep(.02,.07,t); c=mix(c,k0*vec3(.40,.375,.33),lasca*.6);
    float jt=smoothstep(.5-.008-px*.5,.5-.002,fj)*clamp(.03/px,0.,1.); int cor=int(vK.z+.5); gR=.92;
    if(cor>0){ float w=g1*.45+g2*.40+g3*.22+(cor==1?.02:.06); float pt=smoothstep(.40,.50,w-.13*quina-.10*(1.-smoothstep(.0,.05,t)))*(1.-lasca); vec3 tc=cor==1?vec3(.60,.375,.05):vec3(.66,.645,.60); c=mix(c,tc*(.70+.40*g2)*(.88+.2*g3)*mix(1.,nn.b,.5),pt*.92); gR=mix(.92,.70,pt); gB*=1.-.35*pt; }
    c*=mix(1.,.38,jt); float suj=1.-smoothstep(.0,.085,t+(n3.r-.5)*.09+(g3-.5)*.04); c=mix(c,vec3(.150,.130,.098)*(.7+.6*g3),suj*.8); c*=1.-.35*smoothstep(.48,.72,g2)*smoothstep(.20,.05,t); float mu=smoothstep(.62,.74,n3.a*.6+g3*.4)*smoothstep(.10,.02,t); c=mix(c,vec3(.085,.10,.045),mu*.5);
    gB+=vec2(g3-.5,g1-.5)*lasca*.6; gB*=.9*fin; gK=1.; pud=0.; diffuseColor.rgb=c;`, { m: { side: THREE.DoubleSide }, vp: 'attribute vec4 aK; varying vec4 vK;', vb: 'vK=aK;', fp: 'varying vec4 vK;' });
  // tinta: some primeiro onde o pneu passa
  M.tinta = matPiso(T, 'tinta', `vec2 f=cmp(P); float e=f.x; vec4 a=texture(uPn,vec3(P*MS[8],8.)); float tr=exp(-pow((e+1.3)/.45,2.))+exp(-pow((e+2.85)/.45,2.)); float w=n3.r*.40+a.a*.70+.26*nz.a+.18*(texture2D(uNoise,P*.47).r-.5); float pt=smoothstep(.54,.64,w+.12-.16*tr); pt*=1.-.85*texture2D(tC,P*.13).r*smoothstep(.58,.68,nz.r); gB=(a.xy*2.-1.)*.8; gR=.68; diffuseColor.rgb*=.80+.28*n3.a-.16*tr; diffuseColor.a=pt*(.90-.25*tr);`, { m: { vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } });
  return M;
}

// ---------- decalques: remendo, bueiro, grelha, óleo, letreiro no chão ----------
export class Decalques {
  constructor() { this.p = []; this.n = []; this.a = []; this.u = []; this.i = []; }
  add(t, x, z, tx, tz, w, h, sd = 0, y = .058, max = 2.1) { const nx = -tz, nz = tx, a = Math.max(1, Math.ceil(w / max)), b = Math.max(1, Math.ceil(h / max)), o = this.p.length / 3; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const u = i / a, v = j / b, X = x + nx * (u - .5) * w + tx * (v - .5) * h, Z = z + nz * (u - .5) * w + tz * (v - .5) * h, n = normalAt(X, Z, 3); this.p.push(X, H(X, Z) + y - (y > .1 ? rebaixo(X, Z) : 0), Z); this.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); this.u.push(u, v, w, h); this.a.push(t, sd, tx, tz); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = o + j * (a + 1) + i, r = q + a + 1; this.i.push(q, q + 1, r + 1, q, r + 1, r); } }
  build(T) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 4, true)); g.setAttribute('aU', new THREE.Float32BufferAttribute(this.u, 4)); g.setAttribute('aD', new THREE.Float32BufferAttribute(this.a, 4)); g.setIndex(new THREE.Uint32BufferAttribute(this.i, 1));
    const tx = canvasTex(1024, 512, c => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = (s, x, y, w) => { c.save(); c.translate(x, y); c.scale(1, 1.5); c.font = '900 150px Arial, sans-serif'; c.fillText(s, 0, 0, w); c.restore(); }; t('PARE', 256, 128, 480); t('ESCOLA', 768, 128, 490); t('DEVAGAR', 256, 384, 490);
      const seta = (x, f) => { c.save(); c.translate(x, 384); c.fillRect(-11, -30, 22, 150); f(); c.restore(); }, pt = (...q) => { c.beginPath(); q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.fill(); }; seta(600, () => pt([-38, -30], [38, -30], [0, -120])); seta(730, () => { c.fillRect(0, -30, 60, 22); pt([50, -62], [50, 24], [92, -19]); }); seta(860, () => { pt([-38, -30], [38, -30], [0, -120]); c.fillRect(0, 20, 48, 22); pt([44, -8], [44, 70], [82, 31]); }); }, { linear: 1 });
    const m = matPiso(T, 'decal', `
      int ty=int(vD.x+.5); float sd=vD.y; vec2 uv=vU.xy,sz=vU.zw,q=(uv-.5)*sz; float px=fwidth(q.x)+fwidth(q.y)+1e-4,al=0.; vec2 dt_=vD.zw,dn_=vec2(-vD.w,vD.z); vec3 vd=normalize(vWP-cameraPosition); vec2 vq=vec2(dot(vd.xz,dn_),dot(vd.xz,dt_))/max(-vd.y,.06); vec3 c=vec3(0.); gR=.9; vec4 a=vec4(texture(uPm,vec3(P*MS[8]+sd,8.)).rgb/MC[8]*vec3(.120,.114,.104),1.),b=texture(uPn,vec3(P*MS[8]+sd,8.)); float bx=max(abs(q.x)-sz.x*.5,abs(q.y)-sz.y*.5),ru=(n3.a-.5)*.09+(texture2D(uNoise,P*.5).r-.5)*.09;
      if(ty==0){ float d=bx+.07+ru; al=1.-smoothstep(-.01,.012+px,d); c=a.rgb*(.86+.42*fract(sd*7.7))*(.85+.3*n3.r)*mix(1.,b.b,.7); gB=(b.xy*2.-1.)*1.5; float bd=smoothstep(-.055,-.02,d+ru*.5)*smoothstep(.35,.6,n3.a+.15); c=mix(c,vec3(.034,.031,.028),bd*.6); gR=mix(.92,.6,bd); al*=.94; }
      else if(ty==1){ float r=length(q); al=1.-smoothstep(.40,.415+px,r+ru*.4); vec3 cc=texture(uPm,vec3(P*.6,0.)).rgb/MC[0]*vec3(.185,.176,.160); vec4 cn=texture(uPn,vec3(P*.6,0.)); vec2 qp=q+vq*.004; float lod=1.-smoothstep(.006,.022,px),ep=max(.002,px*.7),h0=hB(qp); vec2 gh=(vec2(hB(qp+vec2(ep,0.)),hB(qp+vec2(0.,ep)))-h0)/ep; float fe=1.-smoothstep(.302,.306+px,r),al2=clamp(h0/.006,0.,1.); vec3 fc=mix(vec3(.060,.052,.045),vec3(.150,.132,.112),mix(.5,al2,lod))*(.75+.5*n3.r); fc=mix(fc,vec3(.135,.068,.034),.5*smoothstep(.45,.7,n3.a)*(1.-al2*.4)); fc=mix(fc,vec3(.17,.145,.105),.5*(1.-al2)*smoothstep(.4,.6,nz.a)*lod); c=mix(cc,fc,fe); float gp=smoothstep(.281,.286,r)*(1.-smoothstep(.299,.304+px,r)); c=mix(c,vec3(.012),gp*mix(.6,1.,lod)); c=mix(c,vec3(.05,.046,.04),smoothstep(.375,.395,r+ru*.3)*.5); gR=mix(.92,.50,fe*al2*(1.-gp)); gB=mix((cn.xy*2.-1.)*1.,-(dn_*gh.x+dt_*gh.y)*.8*lod,fe); }
      else if(ty==2){ al=step(bx,0.); float lod=1.-smoothstep(.010,.034,px),pt=.055,bw=.021; float ys=(q.y+.5)/pt,fy=fract(ys)*pt,quadro=smoothstep(-.052,-.046,bx),bar=step(fy,bw); // barras de ferro com o vão fundo: segue o olhar até a lateral da barra seguinte ou o fundo
        float s0=vq.y>0.?pt-fy:fy-bw,dep=s0/max(abs(vq.y),.02); vec3 aco=vec3(.155,.128,.102)*(.7+.6*n3.r); aco=mix(aco,vec3(.17,.082,.038),.65*smoothstep(.42,.68,n3.a)); vec3 fundo=mix(aco*.42*exp(-dep*28.),vec3(.010,.009,.007),smoothstep(.05,.07,dep)); float topo=max(bar,quadro); topo=max(topo,step(abs(q.x),.012)); c=mix(aco*.42,mix(fundo,aco,topo),lod); gR=mix(.95,.55,topo); gB=dt_*(bar*(1.-quadro)*(fy/bw-.5)*.9*lod); c=mix(c,vec3(.19,.16,.115),smoothstep(-.10,-.02,bx+ru*.8)*.55); }
      else if(ty==3){ float d=length(q/sz)*2.+(n3.r-.5)*.8+(texture2D(uNoise,P*.45).r-.5)*.7; al=(1.-smoothstep(.25,.95,d))*.62; c=vec3(.016,.015,.014); gR=.42; float go=texture2D(tC,P*.8+sd).b*(1.-smoothstep(.6,1.1,length(q/sz)*2.)); al=max(al,go*.6); }
      else if(ty>=4&&ty<=9){ vec2 o=ty<7?vec2(float(ty-4)*.5,.5):vec2(.5225+float(ty-7)*.127,0.); if(ty==6) o=vec2(0.); vec2 s=ty<7?vec2(.5,.5):vec2(.127,.5); float t=texture2D(tT,o+vec2(uv.x,uv.y)*s).r; float w=n3.r*.45+b.a*.55+.22*nz.a; al=t*smoothstep(.50,.60,w+.12)*.9; c=vec3(.66,.655,.63)*(.8+.3*n3.a); gR=.7; }
      else if(ty==10){ float d=bx; al=1.-smoothstep(-.004,px,d); float ab=smoothstep(-.035,-.03,d); c=texture(uPm,vec3(P*.7+sd,0.)).rgb/MC[0]*mix(.27,.19,ab)*(.8+.4*fract(sd*3.3)); c=mix(c,vec3(.02),smoothstep(-.046,-.040,d)*(1.-smoothstep(-.034,-.030,d))); float al2=step(length(q-vec2(0.,sz.y*.28)),.022); c=mix(c,vec3(.02),al2); gR=.85; }
      else if(ty==11){ float r1=min(abs(q.x-.72*sz.x*.5),abs(q.x+.72*sz.x*.5)); al=(1.-smoothstep(.05,.10,r1))*smoothstep(0.,.25,uv.y)*smoothstep(1.,.6,uv.y)*.34*smoothstep(.3,.6,n3.a+.2); c=vec3(.022,.020,.018); gR=.8; }
      else { al=1.-smoothstep(-.03,0.,bx); c=vec3(.10,.16,.42)*(.8+.4*n3.r); gR=.7; }
      al*=1.-smoothstep(120.,220.,cd); if(al<.01) discard; pud=0.; diffuseColor=vec4(c,al);`, { m: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, u: { tT: { value: tx } }, vp: 'attribute vec4 aU; attribute vec4 aD; varying vec4 vU; flat varying vec4 vD;', vb: 'vU=aU; vD=aD;', fp: `varying vec4 vU; flat varying vec4 vD; uniform sampler2D tT;
float hB(vec2 q){ float r=length(q),an=atan(q.y,q.x); float a=max(smoothstep(.30,.42,abs(fract(r*15.)-.5)),smoothstep(.36,.44,abs(fract(an*3.8197)-.5))*step(r,.225)*step(.07,r)); a=max(a,step(r,.05)); return a*.006*step(r,.262)+.006*smoothstep(.262,.270,r)-.03*smoothstep(.283,.288,r)*(1.-smoothstep(.298,.303,r))+.004*smoothstep(.300,.306,r); }` });
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 1.5; return o;
  }
}
