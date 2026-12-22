// Piso da cidade: campo de distância das ruas, lotes da calçada, rebaixos de garagem, meio-fio com espessura,
// pavimentos (asfalto, lajota, calçadas de cada dono) e tudo que fica pintado ou encaixado no chão.
import { THREE, U, clamp, lerp, sstep, hash2, rng, std, dataTex, pbrTex, fbm, vor, pnoise, canvasTex } from './core.js';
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
export function campo() { // distância até a borda da rua mais próxima e até o cruzamento, em textura do mapa todo
  const n = 4096, S = 8192, k = n / S, F = new Float32Array(n * n).fill(6), D = new Uint8Array(n * n * 2); W.cruz = []; W.rampas = []; W.rampaPerto = (x, z) => pertoRampa(x, z, 1.5);
  for (const [key, l] of W.nodes) if (l.length > 2) { const [ri, e] = l[0], r = W.roads[ri], p = e ? r.p[r.p.length - 1] : r.p[0]; W.cruz.push([p[0], p[1], l.some(q => W.roads[q[0]].u) ? 1 : 0]); }
  for (const r of W.roads) if (r.car) for (let s = 1; s < r.p.length; s++) { const a = r.p[s - 1], b = r.p[s], L = r.L[s] - r.L[s - 1]; if (L < .01) continue; const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, hw = r.w / 2, sg = { r, a, tx, tz, L, u: r.L[s - 1], hw };
    const m = Math.ceil(L / 12); for (let q = 0; q < m; q++) { const u0 = L * q / m, u1 = L * (q + 1) / m, x0 = a[0] + tx * u0, z0 = a[1] + tz * u0, x1 = a[0] + tx * u1, z1 = a[1] + tz * u1, R = hw + 6; const i0 = Math.max(0, Math.floor((Math.min(x0, x1) - R - W.X0) * k)), i1 = Math.min(n - 1, Math.ceil((Math.max(x0, x1) + R - W.X0) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, z1) - R - W.Z0) * k)), j1 = Math.min(n - 1, Math.ceil((Math.max(z0, z1) + R - W.Z0) * k));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = W.X0 + (i + .5) / k - a[0], Z = W.Z0 + (j + .5) / k - a[1], t = clamp(X * tx + Z * tz, 0, L), d = Math.hypot(X - tx * t, Z - tz * t) - hw; if (d < F[j * n + i]) F[j * n + i] = d; }
      for (let i = Math.floor((Math.min(x0, x1) - R) / G16); i <= (Math.max(x0, x1) + R) / G16; i++) for (let j = Math.floor((Math.min(z0, z1) - R) / G16); j <= (Math.max(z0, z1) + R) / G16; j++) { const c = kc(i, j), l = segs.get(c); l ? l.includes(sg) || l.push(sg) : segs.set(c, [sg]); } } }
  for (let i = 0; i < n * n; i++) { D[i * 2] = clamp((F[i] + 6) / 12) * 255 + .5; D[i * 2 + 1] = 255; }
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

// ---------- donos da calçada ----------
// cada lado de rua vira uma fileira de amostras de 0,5 m: R tipo, G semente, B tom, A piso tátil
export function donos() {
  const seq = new Map(), D = W.d.bld; let N = 0; W.lado = new Map(); for (const r of W.roads) if (r.u && !r.b) for (const s of [-1, 1]) { const n = Math.ceil(r.len * 2) + 1; W.lado.set(r.i * 2 + (s > 0 ? 1 : 0), [N, n]); N += n; seq.set(r.i * 2 + (s > 0 ? 1 : 0), []); }
  D.forEach((b, i) => { const [x, z] = b[3]; let best = null; for (const [dx, dz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12], [9, 9], [-9, 9], [9, -9], [-9, -9]]) { const t = trecho(x + dx, z + dz, 1); if (!t) continue; const s = t.s, X = x - s.a[0], Z = z - s.a[1], a = X * s.tx + Z * s.tz, o = -X * s.tz + Z * s.tx; if (a < -2 || a > s.L + 2) continue; const d = Math.abs(o) - s.hw; if (d < 30 && (!best || d < best[0])) best = [d, t.r, s.u + a, Math.sign(o), s]; } if (best) seq.get(best[1].i * 2 + (best[3] > 0 ? 1 : 0)).push([best[2], i, best[0], Math.min(b[5], b[6]) || 5, best[4]]); });
  const w = 1024, h = Math.ceil(N / w), T = new Uint8Array(w * h * 4); const poste = r => { const n = Math.max(1, Math.round(r.len / 32)), l = []; for (let i = 0; i <= n; i++) l.push(clamp(r.len * i / n, 5, r.len - 5)); return l; };
  for (const r of W.roads) if (r.u && !r.b) for (const s of [-1, 1]) { const key = r.i * 2 + (s > 0 ? 1 : 0), [b0, n] = W.lado.get(key), l = seq.get(key).sort((a, b) => a[0] - b[0]), rn = rng(key * 31 + 5), av = r.s === 1 && /primary|secondary|tertiary/.test(r.c), cen = Math.max(0, 1 - Math.hypot(r.p[0][0], r.p[0][1]) / 420);
    // divisas: meio do caminho entre um prédio e o próximo; sobra comprida é terreno baldio
    const cut = [[0, -1]]; for (let i = 0; i < l.length; i++) { const a = l[i], q = l[i + 1], e0 = a[0] - a[3] - 2.5, e1 = a[0] + a[3] + 2.5; const c = cut[cut.length - 1]; if (e0 - c[0] > 13) cut.push([e0, i]); else c[1] = i; if (q && q[0] - q[3] - 2.5 - e1 > 13) cut.push([e1, -1]); else if (q) cut.push([(a[0] + a[3] + q[0] - q[3]) / 2, i + 1]); else cut.push([e1, -1]); }
    const tipo = (i) => { const k = i < 0 ? -1 : D[l[i][1]][0], u = rn(); if (k < 0) return cen > .35 || av ? (u < .5 ? 0 : u < .85 ? 2 : 7) : u < .36 ? 6 : u < .74 ? 0 : 7; if (k === 3 || k === 2 || cen > .6) return u < .34 ? 1 : u < .62 ? 2 : u < .74 ? 4 : u < .80 ? 3 : u < .88 ? 5 : 0; if (k === 1) return u < .5 ? 0 : u < .8 ? 2 : 7; return u < .42 ? 0 : u < .60 ? 1 : u < .76 ? 2 : u < .86 ? 4 : u < .92 ? 5 : u < .97 ? 7 : 6; };
    cut.push([1e9, -1]); let ci = -1, ty = 0, sd = 0, tn = 0, tt = 0; for (let i = 0; i < n; i++) { const u = i / 2; while (ci < cut.length - 2 && u >= cut[ci + 1][0]) { ci++; const novo = cut[ci][1]; if (ci === 0 || cut[ci + 1][0] - cut[ci][0] > 1) { ty = tipo(novo); if (ci && rn() < .12) ty = T[(b0 + i - 1) * 4]; sd = rn() * 255; tn = rn() * 255; tt = (av || cen > .55) && ty !== 6 && ty !== 7 && rn() < .6 ? 255 : 0; } } T.set([ty, sd, tn, tt], (b0 + i) * 4); }
    // entrada de garagem: uma por prédio, longe de esquina e de poste
    const ps = poste(r), sp = r.c === 'residential' ? (hash2(r.i, 1) < .5 ? 1 : -1) : 1, feitas = []; for (const [u0, bi, d, hl, sg] of l) { const k = D[bi][0]; if (d < 2.2 || rn() < (k === 3 ? .6 : k === 0 ? .12 : .3)) continue; let u = u0 + (rn() < .5 ? -1 : 1) * Math.min(hl * .6, 5); if (s === sp) for (const p of ps) if (Math.abs(p - u) < 2.7) u = p + (u < p ? -2.7 : 2.7); if (u < 8 || u > r.len - 8 || feitas.some(f => Math.abs(f - u) < 5)) continue; const [x, z, tx, tz] = along(r, u), nx = -tz * s, nz = tx * s, X = x + nx * r.w / 2, Z = z + nz * r.w / 2; if (surf(X + nx * 1.2, Z + nz * 1.2) !== 4 || cruzamento(X, Z) < 13) continue; feitas.push(u); rampa({ x: X, z: Z, tx, tz, nx, nz, hw: k === 1 ? 2.6 : 1.45, r, u, s, g: 1 }); } }
  uLt.value = dataTex(T, w, h, { nearest: 1, clamp: 1 }); W.ltA = T;
}
export function donoDe(r, u, s) { const q = W.lado.get(r.i * 2 + (s > 0 ? 1 : 0)); if (!q) return [0, 0, 0, 0]; const i = (q[0] + clamp(Math.floor(u * 2), 0, q[1] - 1)) * 4; return W.ltA.subarray(i, i + 4); }
// faixas de pedestre: rebaixo de acessibilidade nas duas pontas
export function acesso(r, d) { const [x, z, tx, tz] = along(r, d); for (const s of [-1, 1]) { const nx = -tz * s, nz = tx * s, X = x + nx * r.w / 2, Z = z + nz * r.w / 2; if (surf(X + nx, Z + nz) === 4) rampa({ x: X, z: Z, tx, tz, nx, nz, hw: .75, r, u: d, s }); } }

// ---------- malhas ----------
// divide sempre pelo meio as arestas de mais de 5,7 m (0,8 m onde lim() disser); a regra só olha a aresta, então vizinhos continuam colados
export function refina(P, I, lim, max = 6, mn = .64) {
  const F = []; // triângulo sem aresta para dividir está pronto e não volta para a fila
  for (let g = 0; g < max; g++) { const mid = new Map(), O = [], nI = I.length; let mudou = 0; const M = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mid.get(k); if (m === undefined) { const dx = P[a * 2] - P[b * 2], dz = P[a * 2 + 1] - P[b * 2 + 1], l = dx * dx + dz * dz, x = P[b * 2] + dx / 2, z = P[b * 2 + 1] + dz / 2; if (l > mn && (l > 32.5 || lim(x, z))) { m = P.length / 2; P.push(x, z); mudou = 1; } else m = -1; mid.set(k, m); } return m; };
    for (let i = 0; i < nI; i += 3) { let a = I[i], b = I[i + 1], c = I[i + 2], x = M(a, b), y = M(b, c), z = M(c, a); const q = (x >= 0) + (y >= 0) + (z >= 0); if (!q) { F.push(a, b, c); continue; } if (q === 3) { O.push(a, x, z, x, b, y, z, y, c, x, y, z); continue; }
      if (q === 1) { while (x < 0) [a, b, c, x, y, z] = [b, c, a, y, z, x]; O.push(a, x, c, x, b, c); } else { while (z >= 0) [a, b, c, x, y, z] = [b, c, a, y, z, x]; O.push(x, b, y, a, x, y, a, y, c); } }
    I = O; if (!mudou) break; } for (const i of I) F.push(i); return F;
}
export function calcada(P, I, longe) { // P=[x,z..] já refinado -> geometria com coordenada da rua por triângulo
  const pos = [], nor = [], aS = [], aB = [], idx = [], mp = new Map(), fm = new Map(); for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], cx = (P[a * 2] + P[b * 2] + P[c * 2]) / 3, cz = (P[a * 2 + 1] + P[b * 2 + 1] + P[c * 2 + 1]) / 3, t = trecho(cx, cz, 1); const s = t ? t.s : null, sg = t && t.o < 0 ? -1 : 1, ld = t ? W.lado.get(t.r.i * 2 + (sg > 0 ? 1 : 0)) || [0, 1] : [0, 1], fs = t ? ld[0] * 64 + s.u : -1; let fk = fm.get(fs); if (fk === undefined) fm.set(fs, fk = fm.size);
    for (const v of [a, b, c]) { const k = v * 8192 + fk; let q = mp.get(k); if (q === undefined) { q = pos.length / 3; mp.set(k, q); const x = P[v * 2], z = P[v * 2 + 1], d = longe ? 0 : rebaixo(x, z); pos.push(x, H(x, z) + .17 - d, z); let n = normalAt(x, z, 3); if (!longe && pertoRampa(x, z, 1.6)) { const e = .25, gx = rebaixo(x + e, z) - rebaixo(x - e, z), gz = rebaixo(x, z + e) - rebaixo(x, z - e), y = n[1]; n = [n[0] + gx / (2 * e) * y, y, n[2] + gz / (2 * e) * y]; const l = Math.hypot(...n); n = n.map(w => w / l); } nor.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); if (s) { const X = x - s.a[0], Z = z - s.a[1]; aS.push(s.u + X * s.tx + Z * s.tz, (-X * s.tz + Z * s.tx) * sg - s.hw); } else aS.push(x, 1); aB.push(...ld); } idx.push(q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(nor), 4, true)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 2)); g.setAttribute('aB', new THREE.Float32BufferAttribute(aB, 2)); g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); return g;
}
// meio-fio com face, quina gasta e topo; o lado de fora da calçada ganha um aterro até o terreno
export function meioFio(L, longe) { // L = [x0,z0,x1,z1]...
  const K = { p: [], n: [], a: [], i: [] }, A = { p: [], n: [], i: [] }; let run = 0, px = 1e9, pz = 0;
  const put = (o, p, n, a) => { o.p.push(...p); o.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); if (a) o.a.push(...a); return o.p.length / 3 - 1; };
  for (let q = 0; q < L.length; q += 4) { const x0 = L[q], z0 = L[q + 1], x1 = L[q + 2], z1 = L[q + 3], l = Math.hypot(x1 - x0, z1 - z0); if (l < .02) continue; if (Math.hypot(x0 - px, z0 - pz) > .05) run = Math.floor(hash2(x0 * 9, z0 * 9) * 50); px = x1; pz = z1; const tx = (x1 - x0) / l, tz = (z1 - z0) / l, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; let nx = -tz, nz = tx; const ea = trecho(mx + nx * .4, mz + nz * .4), eb = trecho(mx - nx * .4, mz - nz * .4), va = ea ? ea.e : 6, vb = eb ? eb.e : 6; if (va > vb) { nx = -nx; nz = -nz; } const dentro = Math.min(va, vb) < .1; // n aponta para a rua
    if (dentro) { const t = va < vb ? ea : eb, ram = !longe && pertoRampa(mx, mz, l / 2 + .8), n = Math.max(1, Math.ceil(l / (ram ? .32 : longe ? 8 : 4))), jd = cruzamento(mx, mz), sd = hash2(t.r.i, 77), cen = Math.hypot(mx, mz) < 330 && t.r.s === 1; const am = jd < t.r.w / 2 + 9 && hash2(Math.round(jd * .02) + t.r.i, 5) < .72, c = am ? 1 : cen && sd < .8 ? 2 : 0;
      const sec = k => { const f = k / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, h = H(x, z), d = longe ? 0 : rebaixo(x - nx * .02, z - nz * .02); return { x, z, h, d, y: .19 - d, u: run + l * f }; }; const S = []; for (let k = 0; k <= n; k++) S.push(sec(k)); const fica = S.filter((q, k) => !k || k === n || !ram || k % 12 === 0 || Math.abs(q.d - S[k - 1].d) > .002 || Math.abs(q.d - S[k + 1].d) > .002); // só detalha onde a guia muda de altura
      let a = fica[0]; for (let k = 1; k < fica.length; k++) { const b = fica[k], pr = s => [[0, -.14, 0], [0, s.y - .016, .17], [.022, s.y, .2], [.16, s.y + .001, .33], [.162, s.y - .035, .36]].map(([o, y, t]) => [[s.x - nx * o, s.h + y, s.z - nz * o], t]); const pa = pr(a), pb = pr(b), N = [[nx, .02, nz], [nx * .7, .7, nz * .7], [0, 1, 0], [-nx, .05, -nz]], dir = nx * tz - nz * tx > 0; for (let m = 0; m < (longe ? 3 : 4); m += longe ? 2 : 1) { const w = [put(K, pa[m][0], N[m], [a.u, pa[m][1], c, sd]), put(K, pb[m][0], N[m], [b.u, pb[m][1], c, sd]), put(K, pb[m + 1][0], N[m], [b.u, pb[m + 1][1], c, sd]), put(K, pa[m + 1][0], N[m], [a.u, pa[m + 1][1], c, sd])]; K.i.push(...(dir ? [w[0], w[2], w[1], w[0], w[3], w[2]] : [w[0], w[1], w[2], w[0], w[2], w[3]])); } a = b; } }
    else if (!longe) { const n = Math.max(1, Math.ceil(l / 4.2)); let pr = null; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; const c = [[-.06, .166], [.12, .15], [.55, .035], [2.3, .02], [4.4, -.22]].map(([o, y]) => { return [x - nx * o, z - nz * o, y]; }); // n aponta para o lado mais perto da rua: o aterro vai para o outro lado
        const nn = normalAt(c[2][0], c[2][1], 3), v = c.map(([ox, oz, y]) => put(A, [ox, H(ox, oz) + y, oz], nn)); if (pr) for (let m = 0; m < 4; m++) { const s = nx * tz - nz * tx < 0; A.i.push(...(s ? [pr[m], v[m], v[m + 1], pr[m], v[m + 1], pr[m + 1]] : [pr[m], v[m + 1], v[m], pr[m], pr[m + 1], v[m + 1]])); } pr = v; } }
    run += l; }
  const mk = o => { if (!o.i.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(o.n), 4, true)); if (o.a) g.setAttribute('aK', new THREE.Float32BufferAttribute(o.a, 4)); g.setIndex(o.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(o.i, 1) : new THREE.Uint16BufferAttribute(o.i, 1)); return g; }; return [mk(K), mk(A)];
}

// ---------- materiais ----------
export const HASH = `float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} vec2 hs2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
uniform sampler2D uCampo,tC; vec3 capim(vec2 p){ return texture(uPm,vec3(p*MS[23],23.)).rgb*vec3(.62,.70,.60); } const vec2 CO=vec2(${'%X'},${'%Z'}); vec2 cmp(vec2 p){vec2 f=texture2D(uCampo,(p-CO)/8192.).rg;return vec2(f.x*12.-6.,f.y*20.);}
vec2 gX,gB=vec2(0.); float gR=.9,gK=1.;`;
const FN = 'vec3 wn=inverseTransformDirection(normal,viewMatrix); wn=normalize(wn+vec3(gB.x,0.,gB.y)*gK); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);';
export function matPiso(T, key, fc, o = {}) {
  return std({ roughness: .9, ...o.m }, { key: 'p_' + key, u: { uCampo, uLt, tC: { value: T.trinca }, ...o.u }, vp: o.vp, vb: o.vb,
    fp: HASH.replace('%X', W.X0.toFixed(1)).replace('%Z', W.Z0.toFixed(1)) + 'uniform sampler2D uLt;' + (o.fp || ''),
    fc: `vec2 P=vWP.xz; float cd=distance(vWP,cameraPosition),dt=1.-smoothstep(25.,90.,cd); vec4 nz=texture2D(uNoise,P*.021),n2=texture2D(uNoise,P*.0043+.3),n3=texture2D(uNoise,P*.13+.6); float pud=0.; ${fc}`,
    fr: 'roughnessFactor=mix(gR,mix(max(.38,gR-.45),.045,pud),uWet); diffuseColor.rgb*=1.-uWet*mix(.42,.6,pud); gK*=1.-pud*uWet*.95;', fn: FN });
}
export function materiais(T) {
  const M = {};
  M.asf = matPiso(T, 'asf', `
    vec2 f=cmp(P); float e=f.x,far=smoothstep(40.,160.,cd); vec2 Q=mat2(.8,.6,-.6,.8)*P; escR(8,P); vec3 as=rel(8)*vec3(.108,.107,.106); gR=mA.a; gB=(mB.xy*2.-1.)*1.15; float ga=mB.a,oc=mB.b; float vl=smoothstep(.46,.60,nz.r*.6+n2.b*.4); escR(9,Q); as=mix(as,rel(9)*vec3(.088,.087,.085),vl); gR=mix(gR,mA.a,vl); gB=mix(gB,(mB.xy*2.-1.)*mat2(.8,-.6,.6,.8)*1.1,vl); oc=mix(oc,mB.b,vl); as*=mix(1.,oc,.7);
    vec3 c=as*mix(.90,1.16,smoothstep(.35,.7,nz.r))*mix(.86,1.12,n2.a);
    float tr=exp(-pow((e+1.3)/.38,2.))+exp(-pow((e+2.85)/.38,2.)),ol=exp(-pow((e+2.08)/.30,2.)); tr*=.55+.7*n3.r; c*=1.-.15*tr; gK*=1.-.42*tr; gR-=.16*tr; c*=1.-.17*ol*smoothstep(.35,.75,n3.r+.3*nz.g)-.10*ol;
    vec4 k1=texture2D(tC,P*.19),k2=texture2D(tC,Q*.11+.37); float cr=max(k1.r*smoothstep(.56,.66,nz.r)*.8,k2.r*.65*smoothstep(.58,.70,n2.r+.18*(nz.a-.5)))*(1.-far*.6),ja=texture2D(tC,P*.42).g*smoothstep(.70,.78,n2.g*.55+nz.g*.45)*smoothstep(-.1,-1.4,e); cr=max(cr,ja*.8);
    float sel=smoothstep(.62,.70,n2.b); c=mix(c,vec3(.022),cr*mix(.62,.9,sel)*mix(1.,.5,far)); gR=mix(gR,.98,cr); gB*=1.-cr*.5;
    float ma=k2.b*smoothstep(.42,.62,nz.a); c*=1.-.38*ma*(1.-.6*far); gR-=.22*ma;
    float su=smoothstep(-.75,-.03,e+(n3.r-.5)*.55); vec3 ar=vec3(.24,.205,.155)*(.72+.5*ga); c=mix(c,ar,su*(.42+.4*n3.a)); gR=mix(gR,.97,su);
    pud=max(smoothstep(.50,.60,n2.r*.55+nz.g*.45),smoothstep(-.55,-.12,e)*smoothstep(.40,.55,nz.r)); diffuseColor.rgb=c*1.22;`);
  M.laj = matPiso(T, 'laj', `
    vec2 f=cmp(P); float e=f.x; escR(27,P*.4); float gm=mB.a; vec3 q=vec3(P*MS[10],10.); mA=texture(uPm,q); mB=texture(uPn,q); vec4 nn=mB; vec2 r2=hs2(floor(P/1.2)+71.); vec3 c=rel(10)*vec3(.235,.228,.212)*mix(1.,mB.b,.8)*(.72+.52*nz.r)*(.80+.36*n2.a)*(.9+.2*gm);
    gB=(nn.xy*2.-1.)*1.25; gR=mA.a; float jt=smoothstep(.42,.20,nn.a)*(1.-smoothstep(30.,80.,cd));
    float tr=exp(-pow((e+1.3)/.42,2.))+exp(-pow((e+2.75)/.42,2.)); tr*=.5+.8*n3.r; c*=1.+.09*tr; gR-=.13*tr; gK*=1.-.3*tr;
    float ol=exp(-pow((e+2.0)/.28,2.))*smoothstep(.45,.75,n3.r); c*=1.-.2*ol;
    vec4 k2=texture2D(tC,P*.13+.21); c*=1.-.30*k2.b*smoothstep(.45,.62,nz.a); float crk=texture2D(tC,P*.31).r*step(.9,r2.y); c*=1.-.6*crk;
    float te=smoothstep(.55,.72,nz.g*.5+n2.b*.5+.12*(n3.r-.5)); vec3 ar=vec3(.235,.195,.145)*(.7+.6*n3.a); c=mix(c,ar,te*.30+jt*.22);
    float bo=smoothstep(-1.25,-.05,e+(n3.r-.5)*1.1); c=mix(c,ar*.92,bo*.32);
    float gr=max(jt,smoothstep(.62,.95,bo)*smoothstep(.52,.64,n3.r)*.75)*smoothstep(.40,.60,bo*.62+n3.r*.35+.12*n2.r)*(1.-.75*tr); vec3 gv=capim(P); c=mix(c,gv,gr*.92); gR=mix(gR,.97,gr); gB+=gr*(texture2D(tC,P*2.3).ab-.5)*.7;
    pud=max(smoothstep(.52,.62,n2.r*.55+nz.g*.45),smoothstep(-.6,-.12,e)*smoothstep(.42,.55,nz.r))*(.55+.45*jt); diffuseColor.rgb=c;`);
  M.ter = matPiso(T, 'ter', `
    vec2 f=cmp(P); float e=f.x; escR(24,P); gB=(mB.xy*2.-1.)*1.; vec3 c=rel(24)*vec3(.23,.165,.105)*mix(1.,mB.b,.7)*(.8+.45*nz.r); float l=dot(c,vec3(.33)); c=mix(vec3(l),c,.72); vec4 br=texture(uPm,vec3(P*.5,7.)); float pd=smoothstep(.42,.62,n3.r*.6+nz.a*.45); c=mix(c,br.rgb*.42*vec3(1.,.95,.86),pd*.65*dt); gB+=(texture(uPn,vec3(P*.5,7.)).xy*2.-1.)*pd*.7*dt;
    float tr=exp(-pow((e+1.15)/.40,2.))+exp(-pow((e+2.6)/.40,2.)); c*=1.+.13*tr*(.5+n3.r); gK*=1.-.4*tr;
    float gr=smoothstep(.50,.68,smoothstep(-.9,.05,e)*.62+n3.r*.45)+.75*smoothstep(-.35,.1,.3-abs(e+1.9))*smoothstep(.55,.70,n3.r*.6+nz.r*.45)*step(e,-1.); gr=clamp(gr*(1.-tr*.8),0.,1.); c=mix(c,capim(P)*(.7+.5*nz.r),gr*.9); gR=.97; pud=tr*smoothstep(.45,.62,nz.g*.5+n3.r*.5); diffuseColor.rgb=c*vec3(1.,.96,.89)*.86;`);
  // calçada: cada dono fez do seu jeito
  M.side = matPiso(T, 'side', `
    float v=vS.y,pn=max(vB.y,1.),ui=clamp(floor(vS.x*2.),0.,pn-1.),bz=floor(vB.x+.5); ivec2 it=ivec2(int(mod(bz+ui,1024.)),int((bz+ui)/1024.)); vec4 L=texelFetch(uLt,it,0); float fx=fract(vS.x*2.),uo=clamp(ui+(fx<.5?-1.:1.),0.,pn-1.); vec4 L2=texelFetch(uLt,ivec2(int(mod(bz+uo,1024.)),int((bz+uo)/1024.)),0); int ty=int(L.r*255.+.5); float sd=floor(L.g*255.+.5),tn=L.b;
    vec2 dx=dFdx(vS),dy=dFdy(vS); float px=max(length(dx),length(dy)),fin=1.-smoothstep(.02,.09,px); vec2 p=vS; float div=distance(L.rg,L2.rg)>.003?1.-smoothstep(.009,.012+px,min(fx,1.-fx)*.5):0.;
    int la=ty==7?0:ty; float sc=MS[la].x; vec3 tint=vec3(1.); float jt=0.,tg=1.;
    if(la==1||la==2||la==4){ vec3 cz=mix(vec3(.80,.79,.77),vec3(.94,.92,.88),tn),vm=vec3(.80,.44,.33),am=vec3(.92,.76,.48),gf=vec3(.44,.45,.47); tint=sd<170.?cz:sd<205.?vm:sd<225.?am:gf; vec3 bo=sd<60.?vm*.9:sd<110.?gf:tint; float bw=la==1?.4:.44; tint=mix(tint,bo,step(v,bw)+step(2.3-bw,v)); if(la==2&&sd>120.&&sd<170.) tint=mix(tint,vm,step(.5,fract(p.x*.2841))*step(.62,fract(p.y*.4545+.2))); }
    else if(la==0) tint=mix(vec3(.80,.785,.75),vec3(.98,.965,.93),tn); else if(la==5) tint=vec3(1.);
    vec4 a=textureGrad(uPm,vec3(p*sc,float(la==6?0:la)),dx*sc,dy*sc),nn=textureGrad(uPn,vec3(p*sc,float(la==6?0:la)),dx*sc,dy*sc); vec3 c=a.rgb/MC[la]*(la==5?vec3(.20):la==3?vec3(.40):vec3(.40))*tint*mix(1.,nn.b,.8); gB=(nn.xy*2.-1.)*1.2; gR=a.a; vec4 k1=texture2D(tC,p*.23+sd*.137);
    if(la==0&&ty!=7){ vec2 cz=vec2(mix(1.1,1.9,fract(sd*.37)),fract(sd*.71)<.45?2.32:1.16),q=(p+vec2(sd,0.))/cz,id=floor(q),l=(fract(q)-.5)*cz; vec2 h=hs2(id+sd*3.),h2=hs2(id*3.+sd+9.); float dj=min(cz.x*.5-abs(l.x),cz.y*.5-abs(l.y)),wj=.005; jt=(1.-smoothstep(wj,wj+max(px,.004),dj))*clamp(wj*2.6/px,0.,1.); c*=.84+.30*h.x; c=mix(c,c*vec3(1.05,.99,.90),h.y); c=mix(c,a.rgb/MC[la]*.46,step(.93,h2.x)); gB+=(h2-.5)*.05*fin+normalize(l+1e-4)*(1.-smoothstep(wj,.03,dj))*.35*fin;
      float qb=step(.62,h2.y); vec2 rp=mat2(h.x,h.y,-h.y,h.x)*p; float cr=smoothstep(.35,.95,texture2D(tC,rp*.5+h).r)*qb*fin; c*=1.-.62*cr; }
    else if(ty==7){ c*=vec3(.80,.77,.71)*(.8+.4*n3.r); vec4 br=texture(uPm,vec3(p*.6,7.)); float s=smoothstep(.46,.60,n3.r*.6+nz.a*.45); c=mix(c,br.rgb*vec3(.72,.69,.63),s); gB=mix(gB,texture(uPn,vec3(p*.6,7.)).xy*2.-1.,s); float cr=k1.r*(1.-s); c*=1.-.6*cr; }
    else if(ty!=6){ jt=smoothstep(.45,.30,nn.a)*fin; float af=smoothstep(.55,.72,n3.r)*.10; gB+=(n3.ra-.5)*af; }
    if(L.a>.5&&ty!=6){ float s=step(abs(v-1.3),.125); vec2 tp=vec2(p.y-1.175,p.x); vec4 t=textureGrad(uPm,vec3(tp*MS[6],6.),dx.yx*MS[6],dy.yx*MS[6]); t.rgb=vec3(dot(t.rgb/MC[6],vec3(.5,.5,0.))); vec3 cor=fract(sd*.17)<.55?vec3(1.,.62,.10):vec3(.72,.24,.17); c=mix(c,t.rgb*cor*.45,s); gB=mix(gB,(textureGrad(uPn,vec3(tp*MS[6],6.),dx.yx*MS[6],dy.yx*MS[6]).yx*2.-1.),s); jt*=1.-s; }
    c*=(.80+.40*nz.r)*(.86+.28*n2.a); float bk=1.-smoothstep(.0,.42,v-.16+(n3.r-.5)*.3),bm=smoothstep(1.75,2.28,v+(n3.a-.5)*.5); c*=1.-.24*bk-.28*bm; c=mix(c,vec3(.17,.145,.11),div*.8);
    vec4 k3=texture2D(tC,P*.37); c*=1.-.33*k3.b*smoothstep(.45,.62,nz.a)*fin; float ch=smoothstep(.60,.80,nz.a+.2*(n3.r-.5)); c*=1.-.20*ch;
    float gg=smoothstep(.60,.74,.42*max(bm,bk*.8)+n3.r*.62+.10*n2.r); float gr=max(max(jt,div)*gg,smoothstep(.86,.97,bm+.35*(n3.r-.5))*smoothstep(.50,.60,n3.r)*.8);
    if(ty==6){ float tl=exp(-pow((v-1.2+.35*(n2.r-.5))/.34,2.)); gr=clamp(1.-tl*1.1+.5*(n3.r-.5),0.,1.); c=mix(texture(uPm,vec3(p*.5,7.)).rgb*vec3(.42,.36,.28),vec3(.30,.255,.19)*(.7+.6*n3.a),.6); }
    vec3 gv=capim(P)*(.75+.6*n3.a); c=mix(c,gv,gr*.92); gR=mix(gR,.97,gr); gB+=gr*(texture2D(tC,P*2.3).ab-.5)*.7*fin; c=mix(c,vec3(.15,.13,.10),jt*(1.-gr)*(la==0?.62:.15));
    pud=smoothstep(.55,.64,n2.r*.45+nz.g*.35+n3.g*.2)*(1.-gr); gK=1.05*fin+.15; diffuseColor.rgb=c;`, { vp: 'attribute vec2 aS,aB; varying vec2 vS; flat varying vec2 vB;', vb: 'vS=aS; vB=aB;', fp: 'varying vec2 vS; flat varying vec2 vB;' });
  // praça: lajota sextavada gasta, junta com musgo, areia e folha no pé da guia, grama entrando pela borda
  const pq = { u: { uPq }, fp: `uniform sampler2D uPq; vec4 mCor=vec4(1.); vec2 pqd(vec2 p){ vec2 q=(p-vec2(${praça.x0}.,${praça.z0}.))/vec2(${praça.lx}.,${praça.lz}.); if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return vec2(3.,0.); vec2 t=texture2D(uPq,q).rg; return vec2((t.r-.5)*6.,t.g*8.5); }`, m: { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } };
  const canto = `float sujo=smoothstep(.42,.02,bd+(n3.r-.5)*.5); vec3 ar=vec3(.27,.225,.165)*(.7+.6*n3.a); c=mix(c,ar,sujo*.6*smoothstep(.25,.7,nz.a+.25)); vec2 fp=P*mat2(.8,.6,-.6,.8); vec4 fc=texture(uPm,vec3(fp*MS[28],28.)); float fa=texture(uPn,vec3(fp*MS[28],28.)).b*dt; float fm=smoothstep(.70,.80,n3.b*.55+texture2D(uNoise,P*.63).g*.35+sujo*.12); fa=smoothstep(.4,.6,fa*fm); c=mix(c,mix(vec3(dot(fc.rgb,vec3(.4))),fc.rgb,.6)*vec3(.80,.78,.66),fa); gB*=1.-fa*.7; gR=mix(gR,.85,fa);
    float gi=smoothstep(.16,.0,bd-.07+(n3.g-.62)*.34+(texture2D(uNoise,P*1.7).r-.5)*.12)*dt; c=mix(c,capim(P)*(.75+.6*n3.a),gi); gR=mix(gR,.97,gi);`;
  M.foot = matPiso(T, 'foot', `vec2 pd=pqd(P); float bd=abs(pd.x),vaga=step(2.6,pd.y)*step(pd.y,3.4); vec2 rp=mat2(.7531,-.6579,.6579,.7531)*P; esc(10,rp); vec4 nn=mB; vec2 q10=rp*MS[10]; gR=mA.a; vec3 c=rel(10); c=mix(vec3(dot(c,vec3(.33))),c,.55)*vec3(.262,.246,.215)*mix(1.,mB.b,.9)*(.70+.56*nz.r)*(.80+.38*n2.a); gB=mat2(.7531,.6579,-.6579,.7531)*(nn.xy*2.-1.)*1.45;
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
  M.curb = matPiso(T, 'curb', `
    float x=vK.x,t=vK.y,sd=vK.w,px=fwidth(x)+fwidth(t),fin=1.-smoothstep(.02,.10,px); float id=floor(x+sd*7.),fj=abs(fract(x+sd*7.)-.5); vec2 h=hs2(vec2(id,sd*511.)); vec2 q=vec2(x,t*1.4); esc(sd<.45?18:15,q+h*3.); vec4 a=vec4(mA.g/MC[sd<.45?18:15].g*.6),nn=mB; vec3 c=rel(sd<.45?18:15)*(sd<.45?vec3(.36,.355,.35):vec3(.50,.485,.45))*mix(1.,mB.b,.7); c*=.80+.36*h.x; vec2 bb=nn.xy*2.-1.;
    float jt=smoothstep(.5-.007-px*.5,.5-.002,fj)*clamp(.03/px,0.,1.); float w=texture2D(uNoise,vec2(x*.9,t*2.2)+sd).a*.55+a.g*.35+texture2D(uNoise,P*.09).r*.45; int cor=int(vK.z+.5);
    if(cor>0){ float quina=1.-smoothstep(.0,.05,abs(t-.18)); float pt=smoothstep(.56,.62,w+.12-quina*.09-.10*(1.-smoothstep(.0,.06,t))); vec3 tc=cor==1?vec3(.70,.43,.035):vec3(.74,.735,.71); c=mix(c,tc*(.78+.35*w),pt*.93); gR=mix(.9,.62,pt); } else gR=.9;
    c*=mix(1.,.46,jt); float suj=1.-smoothstep(.0,.10,t+(n3.r-.5)*.07); c=mix(c,vec3(.15,.128,.095),suj*.72); c*=.86+.28*n3.a; c=mix(c,vec3(.05),.28*smoothstep(.50,.80,n3.r)*smoothstep(.05,.16,t)*(1.-smoothstep(.19,.24,t))*fin);
    vec3 fn_=vec3(0.); gB=bb*.9*fin; gB*=smoothstep(.18,.22,t); gK=1.; pud=0.; diffuseColor.rgb=c;`, { m: { side: THREE.DoubleSide }, vp: 'attribute vec4 aK; varying vec4 vK;', vb: 'vK=aK;', fp: 'varying vec4 vK;' });
  // tinta: some primeiro onde o pneu passa
  M.tinta = matPiso(T, 'tinta', `vec2 f=cmp(P); float e=f.x; vec4 a=texture(uPn,vec3(P*MS[8],8.)); float tr=exp(-pow((e+1.3)/.45,2.))+exp(-pow((e+2.85)/.45,2.)); float w=n3.r*.45+a.a*.55+.22*nz.a; float pt=smoothstep(.50,.60,w+.14-.17*tr); pt*=1.-.7*texture2D(tC,P*.19).r; gB=(a.xy*2.-1.)*.5; gR=.68; diffuseColor.rgb*=.80+.28*n3.a-.16*tr; diffuseColor.a=pt*(.90-.25*tr);`, { m: { vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } });
  return M;
}

// ---------- decalques: remendo, bueiro, grelha, óleo, letreiro no chão ----------
export class Decalques {
  constructor() { this.p = []; this.n = []; this.a = []; this.u = []; this.i = []; }
  add(t, x, z, tx, tz, w, h, sd = 0, y = .058, max = 2.1) { const nx = -tz, nz = tx, a = Math.max(1, Math.ceil(w / max)), b = Math.max(1, Math.ceil(h / max)), o = this.p.length / 3; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const u = i / a, v = j / b, X = x + nx * (u - .5) * w + tx * (v - .5) * h, Z = z + nz * (u - .5) * w + tz * (v - .5) * h, n = normalAt(X, Z, 3); this.p.push(X, H(X, Z) + y - (y > .1 ? rebaixo(X, Z) : 0), Z); this.n.push(n[0] * 127, n[1] * 127, n[2] * 127, 0); this.u.push(u, v, w, h); this.a.push(t, sd); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = o + j * (a + 1) + i, r = q + a + 1; this.i.push(q, q + 1, r + 1, q, r + 1, r); } }
  build(T) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 4, true)); g.setAttribute('aU', new THREE.Float32BufferAttribute(this.u, 4)); g.setAttribute('aD', new THREE.Float32BufferAttribute(this.a, 2)); g.setIndex(new THREE.Uint32BufferAttribute(this.i, 1));
    const tx = canvasTex(1024, 512, c => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; const t = (s, x, y, w) => { c.save(); c.translate(x, y); c.scale(1, 1.5); c.font = '900 150px Arial, sans-serif'; c.fillText(s, 0, 0, w); c.restore(); }; t('PARE', 256, 128, 480); t('ESCOLA', 768, 128, 490); t('DEVAGAR', 256, 384, 490);
      const seta = (x, f) => { c.save(); c.translate(x, 384); c.fillRect(-11, -30, 22, 150); f(); c.restore(); }, pt = (...q) => { c.beginPath(); q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](...p)); c.fill(); }; seta(600, () => pt([-38, -30], [38, -30], [0, -120])); seta(730, () => { c.fillRect(0, -30, 60, 22); pt([50, -62], [50, 24], [92, -19]); }); seta(860, () => { pt([-38, -30], [38, -30], [0, -120]); c.fillRect(0, 20, 48, 22); pt([44, -8], [44, 70], [82, 31]); }); }, { linear: 1 });
    const m = matPiso(T, 'decal', `
      int ty=int(vD.x+.5); float sd=vD.y; vec2 uv=vU.xy,sz=vU.zw,q=(uv-.5)*sz; float px=fwidth(q.x)+fwidth(q.y)+1e-4,al=0.; vec3 c=vec3(0.); gR=.9; vec4 a=vec4(texture(uPm,vec3(P*MS[8]+sd,8.)).rgb/MC[8]*.10,1.),b=texture(uPn,vec3(P*MS[8]+sd,8.)); float bx=max(abs(q.x)-sz.x*.5,abs(q.y)-sz.y*.5),ru=(n3.a-.5)*.09+(texture2D(uNoise,P*.5).r-.5)*.09;
      if(ty==0){ float d=bx+.07+ru; al=1.-smoothstep(-.01,.012+px,d); c=a.rgb*(.62+.75*fract(sd*7.7))*(.85+.3*n3.r); gB=(b.xy*2.-1.)*.45; float bd=smoothstep(-.075,-.03,d+ru*.3); c=mix(c,vec3(.022),bd*.8); gR=mix(.9,.55,bd); }
      else if(ty==1){ float r=length(q),fr=max(abs(q.x),abs(q.y)); al=1.-smoothstep(.40,.41+px,fr+ru*.25); c=texture(uPm,vec3(P*.6,0.)).rgb/MC[0]*.19; float an=atan(q.y,q.x); float fe=1.-smoothstep(.295,.30+px,r); float re=max(smoothstep(.35,.5,abs(fract(r*17.)-.5)),smoothstep(.40,.48,abs(fract(an*3.8197)-.5))*step(r,.22)); re=max(re,step(r,.055)); re*=1.-smoothstep(.01,.03,px); vec3 fc=mix(vec3(.045,.040,.036),vec3(.125,.108,.092),re)*(.7+.6*n3.r); fc=mix(fc,vec3(.115,.055,.028),.45*smoothstep(.45,.7,n3.a)); float gp=smoothstep(.283,.290,r)*(1.-smoothstep(.300,.306+px,r)); c=mix(c,fc,fe); c=mix(c,vec3(.01),gp); gR=mix(.92,.48,fe*(1.-gp)); gB=vec2(re-.5)*.2*fe; }
      else if(ty==2){ al=step(bx,0.); float ab=step(abs(abs(fract(q.y*18.)-.5)),.24)*step(bx,-.05); c=mix(vec3(.085,.07,.058)*(.6+.9*n3.r),vec3(.004),ab*(1.-smoothstep(.012,.05,px)*.5)); gR=.6; }
      else if(ty==3){ float d=length(q/sz)*2.+(n3.r-.5)*.8+(texture2D(uNoise,P*.45).r-.5)*.7; al=(1.-smoothstep(.25,.95,d))*.62; c=vec3(.016,.015,.014); gR=.42; float go=texture2D(tC,P*.8+sd).b*(1.-smoothstep(.6,1.1,length(q/sz)*2.)); al=max(al,go*.6); }
      else if(ty>=4&&ty<=9){ vec2 o=ty<7?vec2(float(ty-4)*.5,.5):vec2(.5225+float(ty-7)*.127,0.); if(ty==6) o=vec2(0.); vec2 s=ty<7?vec2(.5,.5):vec2(.127,.5); float t=texture2D(tT,o+vec2(uv.x,uv.y)*s).r; float w=n3.r*.45+b.a*.55+.22*nz.a; al=t*smoothstep(.50,.60,w+.12)*.9; c=vec3(.66,.655,.63)*(.8+.3*n3.a); gR=.7; }
      else if(ty==10){ float d=bx; al=1.-smoothstep(-.004,px,d); float ab=smoothstep(-.035,-.03,d); c=texture(uPm,vec3(P*.7+sd,0.)).rgb/MC[0]*mix(.27,.19,ab)*(.8+.4*fract(sd*3.3)); c=mix(c,vec3(.02),smoothstep(-.046,-.040,d)*(1.-smoothstep(-.034,-.030,d))); float al2=step(length(q-vec2(0.,sz.y*.28)),.022); c=mix(c,vec3(.02),al2); gR=.85; }
      else if(ty==11){ float r1=min(abs(q.x-.72*sz.x*.5),abs(q.x+.72*sz.x*.5)); al=(1.-smoothstep(.05,.10,r1))*smoothstep(0.,.25,uv.y)*smoothstep(1.,.6,uv.y)*.55*smoothstep(.3,.6,n3.a+.2); c=vec3(.015); gR=.8; }
      else { al=1.-smoothstep(-.03,0.,bx); c=vec3(.10,.16,.42)*(.8+.4*n3.r); gR=.7; }
      al*=1.-smoothstep(120.,220.,cd); if(al<.01) discard; pud=0.; diffuseColor=vec4(c,al);`, { m: { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, u: { tT: { value: tx } }, vp: 'attribute vec4 aU; attribute vec2 aD; varying vec4 vU; flat varying vec2 vD;', vb: 'vU=aU; vD=aD;', fp: 'varying vec4 vU; flat varying vec2 vD; uniform sampler2D tT;' });
    const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; o.frustumCulled = false; o.renderOrder = 1.5; return o;
  }
}
