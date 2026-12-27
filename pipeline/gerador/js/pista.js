// Relevo da pista: o que falta entre a altura do terreno (H, de 4 em 4 m) e o chão que a roda sente.
// Caimento do meio para a guia, ondulação, trilho de roda na terra, afundado, remendo, buraco e tampa de poço. A mesma conta serve à física, à malha, à pintura e aos decalques.
import { THREE, clamp, hash2, rng, sstep, marca, ladrilha } from './core.js'; import { W, H, surf, along } from './world.js'; import { refina, vagaDeLajota } from './piso.js'; import { relevo } from './lombadas.js';
const T = 256, V = new Float32Array(T * T), G = 8, MAPA = new Map(), ck = (i, j) => (i + 4096) * 8192 + j + 4096; let campo = null, qual = null, pontas = [];
export const defeitos = [];
// quanto ondula cada chão: asfalto pouco, lajota mais, terra muito
const ONDA = [.6, .5, 1.1, 2.1, .6, .6, .6, .6, .6];
function ruido(x, z) { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); const u = i & 255, v = (j & 255) * T, U = i + 1 & 255, Q = (j + 1 & 255) * T, p = V[v + u], q = V[Q + u]; return p + (V[v + U] - p) * a + (q - p + (V[Q + U] - q - V[v + U] + p) * a) * b; }
// distância até a borda da rua, negativa dentro dela
const le = (i, j) => campo[qual[(j >> 4) * 256 + (i >> 4)] * 256 + (j & 15) * 16 + (i & 15)];
export function borda(x, z) { const n = 4096, u = clamp((x - W.X0) / 2 - .5, 0, n - 1.01), v = clamp((z - W.Z0) / 2 - .5, 0, n - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, p0 = le(i, j), q0 = le(i, j + 1), p = p0 + (le(i + 1, j) - p0) * a, q = q0 + (le(i + 1, j + 1) - q0) * a; return (p + (q - p) * b) / 255 * 12 - 6; }
const deQue = (x, z) => { const u = x / 2, v = z / 2, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, o = (p, q) => ONDA[surf(p * 2, q * 2)]; return (o(i, j) * (1 - a) + o(i + 1, j) * a) * (1 - b) + (o(i, j + 1) * (1 - a) + o(i + 1, j + 1) * a) * b; };
function defeito(d, x, z) { const X = x - d.x, Z = z - d.z, u = Math.abs(X * d.tx + Z * d.tz), v = Math.abs(Z * d.tx - X * d.tz); if (d.t === 'r') { const q = Math.max(u - d.hl, v - d.hw); return q > .1 ? 0 : d.h * (1 - sstep(-.12, .1, q)); } const r = Math.hypot(u / d.hl, v / d.hw); if (r > 1.05) return 0; return d.h * (d.t === 'a' ? (1 - Math.min(1, r * r)) ** 2 : 1 - sstep(.5, 1.05, r)); }
// A altura do terreno é feita de triângulos de 4 m, com uma dobra em cada emenda. A pista segue uma curva por cima dos mesmos pontos (B-spline cúbica), sem dobra nenhuma.
const b3 = t => { const u = 1 - t, a = t * t; return [u * u * u / 6, (3 * a * t - 6 * a + 4) / 6, (-3 * a * t + 3 * a + 3 * t + 1) / 6, a * t / 6]; };
export function curva(x, z) { const N = W.N, h = W.H, u = clamp((x - W.X0) / 4, 1, N - 3.001), v = clamp((z - W.Z0) / 4, 1, N - 3.001), i = u | 0, j = v | 0, a = b3(u - i), b = b3(v - j); let s = 0; for (let n = 0; n < 4; n++) { const k = (j + n - 1) * N + i - 1; s += b[n] * (h[k] * a[0] + h[k + 1] * a[1] + h[k + 2] * a[2] + h[k + 3] * a[3]); } return s; }
let so = 0; // o que sobra sem o caimento: é o que se vê como baixada ou calombo
export function pista(x, z) {
  so = 0;
  if (!campo) return 0; const e = -borda(x, z); if (e <= 0) return 0; let f = 1; for (const p of pontas) { const X = x - p[0], Z = z - p[1], q = X * X + Z * Z; if (q < 100) f = Math.min(f, sstep(2, 10, Math.sqrt(q))); } if (!f) return 0;
  const o = deQue(x, z), t = 1 - Math.min(1, e / 3.6); const caimento = .085 * (1 - t * t); let h = sstep(0, .9, e) * o * (.030 * (ruido(x / 9.3, z / 9.3) - .5) + .020 * (ruido(x / 4.1 + 71, z / 4.1 + 13) - .5) + .005 * (ruido(x / 1.9 + 33, z / 1.9 + 97) - .5));
  if (o > 2.9) { const a = (e - 1.15) / .42, b = (e - 2.6) / .42; h -= .032 * (o - 2.9) / .5 * (Math.exp(-a * a) + Math.exp(-b * b)); }
  const l = MAPA.get(ck(Math.floor(x / G), Math.floor(z / G))); if (l) for (const d of l) h += defeito(d, x, z); so = h * f; return (h + caimento + clamp(curva(x, z) - H(x, z), -.16, .3) * sstep(0, 1.4, e)) * f;
}
const temDefeito = (x, z, m) => { const l = MAPA.get(ck(Math.floor(x / G), Math.floor(z / G))); if (l) for (const d of l) { const X = x - d.x, Z = z - d.z; if (d.t !== 'a' && Math.abs(X * d.tx + Z * d.tz) < d.hl + .2 + m && Math.abs(Z * d.tx - X * d.tz) < d.hw + .2 + m) return true; } return false; };
export function normalPista(x, z, k = 1.8) { // k: a luz exagera um pouco, senão 2 cm não aparecem
  const e = temDefeito(x, z, 0) ? .12 : .35, m = (a, b) => pista(a, b) + H(a, b) - curva(a, b), g = 1.2, a = (m(x - e, z) - m(x + e, z)) / (2 * e) * k + (curva(x - g, z) - curva(x + g, z)) / (2 * g), b = (m(x, z - e) - m(x, z + e)) / (2 * e) * k + (curva(x, z - g) - curva(x, z + g)) / (2 * g), l = Math.hypot(a, 1, b); return [a / l, 1 / l, b / l]; }
function poe(t, q, hw, hl, h, extra) { const [x, z, tx, tz] = q; if (t !== 'a' && t !== 'p' && vagaDeLajota(x, z) || relevo(x + tx * 3, z + tz * 3) || relevo(x - tx * 3, z - tz * 3) || relevo(x, z)) return; const d = { t, x, z, tx, tz, hw, hl, h, ...extra }, R = Math.hypot(hw, hl) + .4; defeitos.push(d); for (let i = Math.floor((x - R) / G); i <= (x + R) / G; i++) for (let j = Math.floor((z - R) / G); j <= (z + R) / G; j++) { const k = ck(i, j), l = MAPA.get(k); l ? l.push(d) : MAPA.set(k, [d]); } }
// sorteio sempre igual: o que cada rua tem, conforme o piso e o movimento
export function preparaPista(D) {
  for (let i = 0; i < T * T; i++) V[i] = hash2(i % T + 511, (i / T | 0) + 77); const so = new Uint8Array(D.length / 2); for (let i = 0; i < so.length; i++) so[i] = D[i * 2]; [campo, qual] = ladrilha(so, 4096); defeitos.length = 0; MAPA.clear(); pontas = []; for (const r of W.roads) if (r.b && r.c !== 'footway') pontas.push(r.p[0], r.p[r.p.length - 1]);
  const lat = (r, d, o) => { const [x, z, tx, tz] = along(r, d); return [x - tz * o, z + tx * o, tx, tz]; }, perto = q => pontas.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 11);
  for (const r of W.roads) if (r.car && !r.b && r.len > 12) { const R = rng(r.i * 131 + 9), w = r.w / 2, asf = r.s === 1, gasta = .6 + 1.1 * hash2(r.i, 19), nobre = /primary|secondary/.test(r.c) || Math.hypot(...r.p[0]) < 170, bota = (t, q, ...a) => perto(q) || poe(t, q, ...a);
    if (r.s === 3) { for (let d = 5 + R() * 12; d < r.len - 4; d += 9 + R() * 26) bota('a', lat(r, d, (R() < .5 ? -1 : 1) * (w - 1.3 + (R() - .5) * .8)), .45 + R() * .4, .5 + R() * .8, -.03 - R() * .045); continue; }
    if (!r.u) { if (asf) for (let d = 20 + R() * 60; d < r.len - 9; d += 50 + R() * 90) { const B = .6 + R() * .8; bota('r', lat(r, d, (R() < .5 ? -1 : 1) * (w - B - .5)), B, 1 + R() * 3, .012, { sd: R() * 9, ver: 1 }); } continue; }
    if (asf) for (let d = 6 + R() * 14; d < r.len - 5; d += (12 + R() * 26) / (nobre ? .8 : gasta)) { const u = R(); if (u < .60) { const L = .5 + R() * R() * 2.5, B = .35 + R() * .75; bota('r', lat(r, d, (R() - .5) * (r.w - B * 2 - .8)), B, L, R() < .55 ? .013 + R() * .008 : -.012 - R() * .012, { sd: R() * 9, ver: 1 }); } // remendo: estufado ou afundado
      else if (u < (nobre ? .66 : .80)) { const a = .22 + R() * .26; bota('b', lat(r, d, (R() < .5 ? -1 : 1) * (w - 1.3 - R() * 1.2)), a, a * (1 + R() * .8), -.035 - R() * .03, { sd: R() * 9, ver: 1 }); } else bota('a', lat(r, d, (R() < .5 ? -1 : 1) * (w - 1.3 - R())), .7 + R() * .5, 1 + R() * 1.6, -.018 - R() * .016); }
    else for (let d = 5 + R() * 12; d < r.len - 5; d += (7 + R() * 16) / gasta) bota('a', lat(r, d, (R() < .5 ? -1 : 1) * (w - 1.2 - R() * 1.3)), .6 + R() * .6, .8 + R() * 1.9, R() < .8 ? -.025 - R() * .03 : .018 + R() * .012); // lajota cedeu ou estufou
    if (asf && r.len > 60 && R() < .3) { const L = 5 + R() * 4, d = L + 5 + R() * (r.len - 2 * L - 10); if (d + L < r.len) for (let k = -L + 1; k <= L; k += 2) bota('r', lat(r, d + k, (r.i % 2 ? -1 : 1) * w * .45), .28, 1.12, -.014, { sd: r.i % 9, ver: k < -L + 1.5 ? 2 : 0, L }); } // vala de água, em pedaços de 2 m para acompanhar a curva
    for (let d = 14 + R() * 10; d < r.len - 6; d += 38 + R() * 16) bota('p', lat(r, d, (R() - .5) * 1.6), .95, .95, R() < .75 ? -.018 - R() * .02 : .012, { sd: R() * 9, ver: 1 }); }
}
// ---------- malha ----------
// Longe basta a malha grossa. Perto, cada quadrado de 64 m ganha uma malha fina no lugar do pedaço dele na grossa.
const L = 64, CEL = new Map(), OFF = { asf: .05, laj: .05, ter: .04 }; let cena, mats, fino = 1.7;
export const lista = CEL; export function preparaMalha(s, m, q) { cena = s; mats = m; fino = q ? 1.7 : 2.4; CEL.clear(); }
function* altura(P, k, A, perto) { const n = new Int8Array(P.length / 3 * 4); for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], z = P[i * 3 + 2], v = normalPista(x, z); P[i * 3 + 1] = H(x, z) + OFF[k] + pista(x, z) - (perto ? mergulha(x, z, i < perto) : 0); A[i] = clamp(so / .08, -1, 1) * 127; n[i * 4] = v[0] * 127; n[i * 4 + 1] = v[1] * 127; n[i * 4 + 2] = v[2] * 127; if (i % 128 === 127) yield; } return new THREE.BufferAttribute(n, 4, true); }
const tudoJa = g => { let q; do q = g.next(); while (!q.done); return q.value; };
// quanto a beira da rua de terra mergulha num ponto. No contorno, a quina entre duas ruas é redonda demais para o campo de borda(), então conta também o gramado a 60 cm; encostada em rua de outro piso não desce, porque o outro lado não desce.
// Só olha o lugar no mapa, para os dois lados da emenda entre quadrados descerem juntos
function mergulha(x, z, contorno) {
  const e = -borda(x, z); if (e > .7 && !contorno) return 0; let grama = 0;
  for (let a = 0; a < 8; a++) { const s = surf(x + Math.cos(a * .7854) * .6, z + Math.sin(a * .7854) * .6); if (s === 1 || s === 2 || s === 4) return 0; if (s !== 3) grama = 1; }
  return .22 * (contorno && grama ? 1 : 1 - sstep(.05, .7, e));
}
function* malha(xz, I, k, perto = 0) { /* perto: quantos vértices do começo são do contorno (os outros vieram de refina); com ele, a beira da rua de terra mergulha no gramado, até abaixo dos 16 cm que buildTerrain tira sob as ruas, senão a ponta fica no ar como uma laje */ const n = xz.length / 2, p = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let a = 0; a < n; a++) { p[a * 3] = xz[a * 2]; p[a * 3 + 2] = xz[a * 2 + 1]; } const A = new Int8Array(n); g.setAttribute('normal', yield* altura(p, k, A, k === 'ter' ? perto : 0)); g.setAttribute('aH', new THREE.BufferAttribute(A, 1, true)); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); const m = new THREE.Mesh(g, mats[k]); m.receiveShadow = true; m.matrixAutoUpdate = false; cena.add(m); return m; }
// corta a malha grossa em quadrados. Todas viram um lote só (lote.js); a malha solta que sobra é o interruptor do pedaço dela
export function reparte(P, I, k) { const c = new Map(); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, q = ck(Math.floor((P[a] + P[b] + P[d]) / 3 / L), Math.floor((P[a + 2] + P[b + 2] + P[d + 2]) / 3 / L)); let l = c.get(q); if (!l) c.set(q, l = { xz: [], I: [], m: new Map() }); for (const i of [I[t], I[t + 1], I[t + 2]]) { let v = l.m.get(i); if (v === undefined) { l.m.set(i, v = l.xz.length / 2); l.xz.push(P[i * 3], P[i * 3 + 2]); } l.I.push(v); } }
  for (const [q, { xz, I }] of c) { let C = CEL.get(q); if (!C) { const i = Math.floor(q / 8192) - 4096, j = q % 8192 - 4096; CEL.set(q, C = { x: (i + .5) * L, z: (j + .5) * L, l: [], m: null }); } C.l.push({ xz: Float32Array.from(xz), I: Uint16Array.from(I), k, longe: tudoJa(malha(xz, I, k)) }); } }
// Rua de terra estreita: as duas beiras mergulham no gramado e, sem ponto no meio, quase não sobrava chão à vista. Divide a aresta que atravessa
const atravessa = (x, z, ax, az, bx, bz) => { const e = borda(x, z); return e > -2 && Math.max(borda(ax, az), borda(bx, bz)) - e > .5; };
function* monta(C) { const M = []; for (const { xz, I, k } of C.l) { const p = [...xz], J = refina(p, I, (x, z, ax, az, bx, bz) => temDefeito(x, z, Math.hypot(bx - ax, bz - az) / 2) || k === 'ter' && atravessa(x, z, ax, az, bx, bz), 8, .1, fino * fino); yield; const m = yield* malha(p, J, k, xz.length / 2); m.visible = false; M.push(m); yield; } marca('rua de perto'); for (const l of C.l) l.longe.visible = false; for (const m of M) m.visible = true; C.m = M; }
const tira = C => { for (const m of C.m) { cena.remove(m); m.geometry.dispose(); } C.m = null; for (const l of C.l) l.longe.visible = true; };
let ux = 1e9, uz = 1e9, falta = 0, obra = null; const testa = typeof location !== 'undefined' && /[?&]test\b/.test(location.search) && !/aos_poucos/.test(location.search);
export function vePista(c, tudo = testa) { // por quadro: um pouco (1,5 ms) do quadrado mais perto de quem olha
  if (obra) { if (tudo) { tudoJa(obra); obra = null; } else { const t = performance.now(); let q; do q = obra.next(); while (!q.done && performance.now() - t < 1.5); if (q.done) obra = null; return; } }
  if (!falta && Math.hypot(c.x - ux, c.z - uz) < 6) return; ux = c.x; uz = c.z; const perto = fino < 2 ? 85 : 45, alto = c.y - H(c.x, c.z) > 90; let m = null, md = perto; falta = 0;
  for (const C of CEL.values()) { const d = Math.hypot(Math.max(0, Math.abs(c.x - C.x) - L / 2), Math.max(0, Math.abs(c.z - C.z) - L / 2)); if (C.m) { if (d > perto + 50) tira(C); } else if (d < perto && !alto) { if (tudo) tudoJa(monta(C)); else { falta++; if (d < md) { md = d; m = C; } } } } if (m) { obra = monta(m); falta--; }
}
