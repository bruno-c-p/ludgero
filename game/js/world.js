// Terreno, ruas, rio, pontes, postes, consultas de altura e colisão. Dados reais (OSM/Overture, Sentinel-2, SRTM).
import { THREE, U, solta, ladrilha, clamp, lerp, sstep, hash2, rng, std, hook, dataTex, pbrTex, fbm, vor, gunzip, Geo, hex } from './core.js'; import { QUADRO } from './lote.js'; import { tapada, tapando } from './tapado.js';
export const W = { solids: [], grid: new Map(), decks: [], lamps: [], solidsById: 0 };
const S = 8192;
export async function loadData(onp) {
  const im = u => new Promise((r, j) => { const i = new Image(); i.onload = () => { onp(); r(i); }; i.onerror = j; i.src = u; });
  const [w, h, rd, sf, gi, mi] = await Promise.all([fetch('data/world.json').then(r => r.json()).then(j => (onp(), j)), gunzip('data/height.bin', onp), gunzip('data/roads.bin', onp), gunzip('data/surf.bin', onp), im('data/ground.jpg'), im('data/mask.webp')]);
  const N = w.N, H = W.H = new Float32Array(N * N); for (let y = 0, L = new Uint16Array(N); y < N; y++) { let q = 0; for (let x = 0; x < N; x++) { const i = y * N + x, e = h[i] | h[N * N + i] << 8; q += e >> 1 ^ -(e & 1); L[x] += q; H[i] = L[x] / 50; } } // guardado: quanto cada ponto foge do vizinho da esquerda e do de cima
  W.d = w; W.X0 = w.X0; W.Z0 = w.Z0; W.N = N; W.surfA = sf; W.rd = rd; W.gi = gi;
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(mi, 0, 0); const md = g.getImageData(0, 0, 1024, 1024).data; W.mask = md;
  // rio em grade p/ busca rápida
  const ug = new Uint8Array(128 * 128); for (const b of w.bld) { const i = ((b[3][0] - W.X0) / 64) | 0, j = ((b[3][1] - W.Z0) / 64) | 0; ug[j * 128 + i]++; } W.urb = (x, z) => ug[clamp(((z - W.Z0) / 64) | 0, 0, 127) * 128 + clamp(((x - W.X0) / 64) | 0, 0, 127)] >= 3;
  W.rg = new Map(); w.river.forEach((p, i) => { const k = Math.floor(p[0] / 200) + ',' + Math.floor(p[1] / 200); (W.rg.get(k) || W.rg.set(k, []).get(k)).push(i); });
  W.roads = w.roads.map(r => { const p = []; for (let i = 0; i < r[6].length; i += 2) p.push([r[6][i], r[6][i + 1]]); const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { c: r[0], w: r[1], s: r[2], u: r[3], b: r[4], n: r[5], cal: [r[7] ?? 2.3, r[8] ?? 2.3], tl: r[9] || 0, pin: r[10] || null, p, L, len: L[L.length - 1] }; });
}
export function H(x, z) { // interpolação triangular, igual à malha
  let u = (x - W.X0) / 4, v = (z - W.Z0) / 4; const N = W.N; u = clamp(u, 0, N - 1.001); v = clamp(v, 0, N - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, h = W.H; const h00 = h[k], h10 = h[k + 1], h01 = h[k + N], h11 = h[k + N + 1];
  return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
}
// Tipo do chão de cada metro. Enquanto a cidade é montada é uma lista corrida de 64 MB (W.surfA), que praca_chao.js e marcos.js ainda pintam; dobraSurf() troca por
// ladrilhos de 16 m (ladrilha, em core.js), e quase todo o mapa é ladrilho de um tipo só
let LAD = null, QUAL = null; export const surfEm = (i, j) => i < 0 || j < 0 || i >= S || j >= S ? 0 : LAD ? LAD[QUAL[(j >> 4) * 512 + (i >> 4)] * 256 + (j & 15) * 16 + (i & 15)] : W.surfA[j * S + i];
export function dobraSurf() { if (!LAD) [LAD, QUAL] = ladrilha(W.surfA, S), W.surfA = null; }
// pinta um retângulo depois de dobrado; só a pista de provas dos testes usa. Ladrilho coberto inteiro é um só para todos
export function pintaSurf(x0, x1, z0, z1, tipo) {
  const a = Math.floor(x0 - W.X0), b = Math.floor(x1 - W.X0), c = Math.floor(z0 - W.Z0), d = Math.floor(z1 - W.Z0), novos = [new Uint8Array(256).fill(tipo)], n0 = LAD.length / 256;
  for (let v = c >> 4; v <= d - 1 >> 4; v++) for (let u = a >> 4; u <= b - 1 >> 4; u++) { const q = v * 512 + u, i0 = Math.max(a, u * 16), i1 = Math.min(b, u * 16 + 16), j0 = Math.max(c, v * 16), j1 = Math.min(d, v * 16 + 16); if (i1 - i0 === 16 && j1 - j0 === 16) { QUAL[q] = n0; continue; } const l = LAD.slice(QUAL[q] * 256, QUAL[q] * 256 + 256); for (let j = j0; j < j1; j++) l.fill(tipo, (j & 15) * 16 + i0 - u * 16, (j & 15) * 16 + i1 - u * 16); QUAL[q] = n0 + novos.push(l) - 1; }
  const L = new Uint8Array(LAD.length + novos.length * 256); L.set(LAD); novos.forEach((x, k) => L.set(x, LAD.length + k * 256)); LAD = L;
}
// onde nasce capim, um bit a cada 2 m: roda com a cidade montada, antes de a textura ir para a placa
export function guardaCapim() { const s = W.grassT.image.data, b = W.capim = new Uint32Array(s.length / 32); for (let i = 0; i < s.length; i++) if (s[i] > 150) b[i >> 5] |= 1 << (i & 31); }
export const surf = (x, z) => surfEm(Math.floor(x - W.X0), Math.floor(z - W.Z0));
export const mask = (x, z, c = 0) => { const i = clamp(((x - W.X0) / 8) | 0, 0, 1023), j = clamp(((z - W.Z0) / 8) | 0, 0, 1023); return W.mask[(j * 1024 + i) * 4 + c] / 255; };
export function waterY(x, z) { const s = surf(x, z); if (s !== 6) return -99; return riverY(x, z); }
export function riverY(x, z) { let b = 1e9, n = -1; const R = W.d.river, a = Math.floor(x / 200), c = Math.floor(z / 200); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = W.rg.get((a + i) + ',' + (c + j)); if (l) for (const k of l) { const p = R[k], d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; n = k; } } } if (b >= 160 * 160) return H(x, z) + .9;
  let y = R[n][2], m = 1e9; for (const k of [n - 1, n]) { const p = R[k], q = R[k + 1]; if (!p || !q) continue; const dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz)), d = (p[0] + dx * t - x) ** 2 + (p[1] + dz * t - z) ** 2; if (d < m) { m = d; y = lerp(p[2], q[2], t); } } return y; } // a água desce em reta de um ponto do eixo ao outro
export function deckAt(x, z, y) { for (const d of W.decks) { if (x < d.bb[0] || x > d.bb[2] || z < d.bb[1] || z > d.bb[3]) continue; for (let i = 0; i < d.p.length - 1; i++) { const a = d.p[i], b = d.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2; if (t < -.01 || t > 1.01) continue; const off = Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / Math.sqrt(l2); if (off < d.hw) { let yy = lerp(a[2], b[2], t); if (off > d.w / 2 && !d.foot) yy += .16; if (y > yy - 1.3) return yy; } } } return -1e9; }
const SO = [0, .05, .05, .04, .17, 0, 0, 0, .0];
export function ground(x, z, y = 1e9, skipB) {
  const sf = surf(x, z); let g = H(x, z) + SO[sf]; if (sf === 4) g -= rebaixo(x, z); else if (sf === 7) g += altura(x, z); else if (sf) g += relevo(x, z) + (sf < 4 ? pista(x, z) : 0); if (y < 1e8) { const d = deckAt(x, z, y); if (d > g) g = d; if (!skipB) for (const s of near(x, z)) if (s.top !== undefined && y > s.top - 1.1 && inside(s, x, z)) { const t = roofY(s, x, z); if (t > g && y > t - 1.2) g = t; } }
  return g;
}
export function normalAt(x, z, e = 1) { const a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, 2 * e / l, b / l]; }
// ---- sólidos ----
const EMPTY = [];
const CELL = 16, ck = (i, j) => (i + 4096) * 8192 + j + 4096;
export function addSolid(s) { // {x,z,r} ou {x,z,c,s,hx,hz} ou {poly}; base,top
  let r = s.r || Math.hypot(s.hx, s.hz); if (s.poly) { r = 0; for (const p of s.poly) r = Math.max(r, Math.hypot(p[0] - s.x, p[1] - s.z)); } s.R = r; W.solids.push(s);
  const a = Math.floor((s.x - r) / CELL), b = Math.floor((s.x + r) / CELL), c = Math.floor((s.z - r) / CELL), d = Math.floor((s.z + r) / CELL); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = ck(i, j), l = W.grid.get(k); l ? l.push(s) : W.grid.set(k, [s]); } return s;
}
export const near = (x, z) => W.grid.get(ck(Math.floor(x / CELL), Math.floor(z / CELL))) || EMPTY;
export function inside(s, x, z, m = 0) { if (s.off) return false; if (s.poly) { let c = false; const P = s.poly; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; } const dx = x - s.x, dz = z - s.z; if (s.r) return dx * dx + dz * dz < (s.r + m) ** 2; const u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c; return Math.abs(u) < s.hx + m && Math.abs(v) < s.hz + m; }
function roofY(s, x, z) { if (!s.rh) return s.top; const v = Math.abs(-(x - s.x) * s.s + (z - s.z) * s.c); return s.top + s.rh * clamp(1 - v / s.hz); }
// empurra círculo p/ fora; devolve [nx,nz,pen,solid] mais fundo ou null
// pe: altura do pé de quem anda; perto do topo de um prédio quem manda é a malha do telhado e da mureta, não a caixa
export function collide(x, z, r, y0, y1, pe) {
  let best = null, bp = 0; const a = Math.floor((x - r) / CELL), b = Math.floor((x + r) / CELL), c = Math.floor((z - r) / CELL), d = Math.floor((z + r) / CELL);
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = W.grid.get(ck(i, j)); if (l) for (const s of l) {
    if (s.off || y1 < s.base || y0 > s.top - .35 || pe > s.top - 1.6 && !s.r && s.top - s.base > 3) continue; let nx, nz, p; const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > (s.R + r) ** 2) continue;
    if (s.r) { const D = Math.hypot(dx, dz) || .01; p = s.r + r - D; if (p <= 0) continue; nx = dx / D; nz = dz / D; }
    else if (s.poly) { let bd = 1e9, bx = 0, bz = 0; const P = s.poly; for (let k = 0, q = P.length - 1; k < P.length; q = k++) { const ex = P[k][0] - P[q][0], ez = P[k][1] - P[q][1], t = clamp(((x - P[q][0]) * ex + (z - P[q][1]) * ez) / (ex * ex + ez * ez)), px = P[q][0] + ex * t, pz = P[q][1] + ez * t, D = Math.hypot(x - px, z - pz); if (D < bd) { bd = D; bx = px; bz = pz; } } const ins = inside(s, x, z); if (!ins && bd >= r) continue; bd = bd || .01; const sg = ins ? -1 : 1; nx = (x - bx) / bd * sg; nz = (z - bz) / bd * sg; p = ins ? r + bd : r - bd; }
    else { const u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c, cu = clamp(u, -s.hx, s.hx), cv = clamp(v, -s.hz, s.hz); let eu = u - cu, ev = v - cv, D = Math.hypot(eu, ev); if (D > 0) { p = r - D; if (p <= 0) continue; eu /= D; ev /= D; } else { const pu = s.hx - Math.abs(u), pv = s.hz - Math.abs(v); if (pu < pv) { eu = Math.sign(u) || 1; ev = 0; p = pu + r; } else { eu = 0; ev = Math.sign(v) || 1; p = pv + r; } } nx = eu * s.c - ev * s.s; nz = eu * s.s + ev * s.c; }
    if (p > bp) { bp = p; best = [nx, nz, p, s]; }
  } } return best;
}
export function rayBlocked(ax, ay, az, bx, by, bz) { const L = Math.hypot(bx - ax, bz - az, by - ay), n = Math.ceil(L / .5); for (let i = 1; i <= n; i++) { const t = i / n, x = lerp(ax, bx, t), y = lerp(ay, by, t), z = lerp(az, bz, t); if (y < H(x, z) + .1) return t; for (const s of near(x, z)) if (!s.off && y > s.base && y < s.top + (s.rh || 0) * .5 && (s.R > 1 || s.r > .5) && inside(s, x, z, .1)) return t; } return 1; }

// ---- texturas ----
function groundTex() {
  const T = {};
  return Object.assign(T, texPiso());
}
import { pnoise } from './core.js'; const pnoiseB = (u, v, P) => pnoise(u * P, v * P, P);

import { toque } from './efeitos.js'; import { preparaBeira, semCalcada, semPatio, agua } from './beira.js'; import { calçadao } from './praca.js'; import { cabeceira, pintaMarcos, acostamento, tabuleiro } from './marcos.js'; import { pintaPraca, foraVelho, altura, noCanteiro } from './praca_chao.js';
import { relevo, preparaLombadas } from './lombadas.js'; import { pista, preparaPista, preparaMalha, reparte, vePista, defeitos } from './pista.js';
import { texPiso, campo, donos, acesso, rebaixo, refina, fura, calcada, meioFio, materiais, Decalques, uCampo, trecho } from './piso.js';
// pátios e calçamento em volta dos prédios da cidade: 0 = terra/grama, 255 = piso
const fra = v => v - Math.floor(v), hs = (x, y) => { let a = fra(x * .1031), b = fra(y * .1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); return fra((a + b + 2 * d) * (c + d)); }; // igual ao hs() do shader
function lotes(sa, sm) {
  const n = 4096, k = n / 4600, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.scale(k, k); g.translate(2600, 1700); g.lineJoin = 'miter'; g.miterLimit = 1.6; /* piso em volta da casa tem canto, não é mancha */ g.fillStyle = g.strokeStyle = '#fff';
  for (const [t, , den, [x, z], ang, hx, hz, rect, poly] of W.d.bld) { if (den < 10 || semPatio(x, z)) continue; const l = t === 0 ? 2.2 + hash2(x * 3, z * 3) * 3.4 : 9; g.lineWidth = l * 2; g.beginPath(); if (rect) { const a = Math.cos(ang), s = Math.sin(ang); [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](x + a * u - s * v, z + s * u + a * v)); } else for (let i = 0; i < poly.length; i += 2) g[i ? 'lineTo' : 'moveTo'](poly[i], poly[i + 1]); g.closePath(); g.fill(); g.stroke(); }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#000'; const P = W.d.praca; if (P) { g.beginPath(); for (let i = 0; i < P.length; i += 2) g[i ? 'lineTo' : 'moveTo'](P[i], P[i + 1]); g.fill(); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#c8c8c8'; g.beginPath(); calçadao().forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill();
  const d = g.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) o[i] = d[i * 4];
  for (let j = 0; j < sm; j++) { const v = ((W.Z0 + j * 2 + 1700) * k) | 0; if (v < 0 || v >= n) continue; for (let i = 0; i < sm; i++) { if (!sa[j * sm + i]) continue; const u = ((W.X0 + i * 2 + 2600) * k) | 0; if (u >= 0 && u < n && o[v * n + u] > 90) { // no quintal de grama o capim continua nascendo
    const x = W.X0 + i * 2 + 1, z = W.Z0 + j * 2 + 1, a = Math.floor((.75 * x + .66 * z) / 15), b = Math.floor((-.66 * x + .75 * z) / 24); if (o[v * n + u] > 216 || hs(a, b) < .6) sa[j * sm + i] = 0; } } }
  const t = dataTex(o, n, n, { format: THREE.RedFormat, clamp: 1 }); t.userData.espera = 1; return t; // centro.js ainda pinta por cima
}
const VZ = [0, 0, 70, 0, -70, 0, 0, 70, 0, -70, 50, 50, -50, 50, 50, -50, -50, -50];
export function buildTerrain(scene, q) {
  pintaPraca(); pintaMarcos(); preparaBeira(); const N = W.N, T = W.tex = groundTex();
  // carve: abaixa vértices sob ruas
  const Hc = new Float32Array(W.H); const r = c => c >= 1 && c <= 4;
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * 4 * S + i * 4, a = W.surfA; if (r(a[k]) || r(a[k - S - 1]) || r(a[k + S + 1])) Hc[j * N + i] -= .16; } // de 1 a N-2 o vizinho nunca sai do mapa
  const Hr = new Float32Array(N * N * 2); for (let k = 0; k < N * N; k++) { Hr[k * 2] = Hc[k]; Hr[k * 2 + 1] = 9; } // segundo canal: quanto o chão está acima da água do rio
  for (const [x, z] of W.d.river) { const i0 = Math.round((x - W.X0) / 4), j0 = Math.round((z - W.Z0) / 4); for (let j = Math.max(0, j0 - 18); j <= Math.min(N - 1, j0 + 18); j++) for (let i = Math.max(0, i0 - 18); i <= Math.min(N - 1, i0 + 18); i++) { const k = j * N + i; if (Hr[k * 2 + 1] === 9) Hr[k * 2 + 1] = clamp(W.H[k] - riverY(W.X0 + i * 4, W.Z0 + j * 4), -4, 8.9); } }
  // na placa, altura em centímetros, que é como o arquivo a traz, e água em milímetros a partir de -4 m: dois inteiros de 16 bits no lugar de dois números de 32
  const Hu = new Uint16Array(N * N * 2); for (let k = 0; k < N * N; k++) { Hu[k * 2] = Math.round(Hr[k * 2] * 100); Hu[k * 2 + 1] = Math.round((Hr[k * 2 + 1] + 4) * 1000); }
  const ht = dataTex(Hu, N, N, { format: THREE.RGIntegerFormat, type: THREE.UnsignedShortType, nearest: 1, clamp: 1 }); ht.internalFormat = 'RG16UI';
  const nd = new Uint8Array(2048 * 2048 * 2); for (let j = 0; j < 2048; j++) for (let i = 0; i < 2048; i++) { const h = W.H, k = j * N + i, a = (h[k] - h[k + 1] + h[k + N] - h[k + N + 1]) / 8, b = (h[k] - h[k + N] + h[k + 1] - h[k + N + 1]) / 8, l = 1 / Math.sqrt(a * a + 1 + b * b); nd[(j * 2048 + i) * 2] = a * l * 127 + 128; nd[(j * 2048 + i) * 2 + 1] = b * l * 127 + 128; }
  const nt = dataTex(nd, 2048, 2048, { format: THREE.RGFormat, clamp: 1 }); const gt = new THREE.Texture(W.gi); gt.colorSpace = THREE.SRGBColorSpace; gt.flipY = false; gt.anisotropy = 4; gt.needsUpdate = true; solta(gt);
  const mk = new Uint8Array(W.mask.buffer.slice(0)); for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) { let t = 0; for (let k = 0; k < 18; k += 2) t += W.urb(W.X0 + i * 8 + VZ[k], W.Z0 + j * 8 + VZ[k + 1]) ? 1 : 0; mk[(j * 1024 + i) * 4 + 3] = Math.min(255, t * 42); } // alfa = o quanto é cidade
  const mt = dataTex(mk, 1024, 1024, { clamp: 1 });
  const sm = 4096, sa = new Uint8Array(sm * sm); for (let j = 0; j < sm; j++) for (let i = 0; i < sm; i++) { const o = j * 2 * S + i * 2, a = W.surfA; sa[j * sm + i] = a[o] | a[o + 1] | a[o + S] | a[o + S + 1] ? (a[o] === 8 && a[o + S + 1] === 8 ? 255 : 0) : 200; }
  W.grassT = dataTex(sa, sm, sm, { format: THREE.RedFormat, nomip: 1, clamp: 1 }); W.grassT.userData.espera = 1; W.ht = ht; W.nt = nt; W.gt = gt; W.mt = mt;
  const u = { uHt: { value: ht }, uNt: { value: nt }, uGt: { value: gt }, uMt: { value: mt }, uO: { value: new THREE.Vector3(W.X0, W.Z0, 8192) }, uSm: { value: W.grassT }, uLot: { value: lotes(sa, sm) }, uCampo }; W.tu = u; W.grassT.needsUpdate = true;
  const TS = {
    key: 'terr', semEsp: 1, /* já usa as 16 texturas permitidas */ u, vp: 'uniform highp usampler2D uHt; uniform sampler2D uMt; uniform vec3 uO; varying float vRio;',
    vw: `vec2 gi=(vWP.xz-uO.xy)/4.; vec2 hr=vec2(texelFetch(uHt,ivec2(clamp(gi+.5,vec2(0.),vec2(${N - 1}.))),0).rg)*vec2(.01,.001)-vec2(0.,4.); float hh=hr.x; vRio=hr.y; float cd=distance(vWP.xz,cameraPosition.xz);
      float fo=smoothstep(.15,.75,textureLod(uMt,(vWP.xz-uO.xy)/uO.z,2.5).r); vWP.y=hh+position.y*8.+fo*fo*9.*smoothstep(${['545.,620.', '1144.,1300.', '1584.,1800.'][q]},cd)-smoothstep(500.,3000.,cd)*.5;`,
    fp: `varying float vRio; uniform sampler2D uMt; uniform sampler2D uNt,uGt,uSm,uLot,uCampo; vec3 nG,nD; float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float lot=0.,duro=0.; uniform vec3 uO;
#ifdef LEVE
#define RENTE town>.05
#else
#define RENTE true
#endif
vec3 gN,gT=vec3(0.),Dx,Dy; float ing=0.;
      // material no chão; na encosta íngreme entra também projetado de lado, senão estica. gT acumula a inclinação do relevo no mundo. e = quantas vezes maior que o real
      void solo(int l,float e){ vec3 p=vWP/e,x=Dx/e,y=Dy/e; escG(l,p.xz,x.xz,y.xz,1.); vec2 n=mB.xy*2.-1.; gT=vec3(n.x,0.,n.y); if(ing>.01){ vec4 a=mA,b=mB; vec3 g=gT; bool lx=abs(gN.x)>abs(gN.z); if(lx) escG(l,p.zy,x.zy,y.zy,1.); else escG(l,p.xy,x.xy,y.xy,1.); n=mB.xy*2.-1.; mA=mix(a,mA,ing); mB=mix(b,mB,ing); gT=mix(g,lx?vec3(0.,n.y,n.x):vec3(n.x,n.y,0.),ing); } }`,
    fc: `vec2 q=(vWP.xz-uO.xy)/uO.z; vec3 mac=texture2D(uGt,q).rgb; vec4 mk=texture2D(uMt,q); float cd=distance(vWP,cameraPosition),town=mk.a;
      float fe=0.; ${toque ? '' : `fe=smoothstep(.40,.60,textureLod(uMt,q,3.).r)*smoothstep(300.,900.,cd); mk.r=max(mk.r,fe); mac=mix(mac,min(mac,textureLod(uGt,q,4.).rgb*.92),fe);`} // mata fechada ao longe: clareira miúda da foto vira risco claro
      vec4 n1=texture2D(uNoise,vWP.xz*.013),n2=texture2D(uNoise,vWP.xz*.0021+.4),n3=texture2D(uNoise,vWP.xz*.097+.2);
      vec2 g2=mat2(.8,.6,-.6,.8)*vWP.xz*.083+.3,nn=texture2D(uNt,q).rg*2.-1.; gN=normalize(vec3(nn.x,sqrt(max(.05,1.-dot(nn,nn))),nn.y)); ing=smoothstep(.76,.60,gN.y); Dx=dFdx(vWP); Dy=dFdy(vWP); float cp=1.-town,ft=smoothstep(60.,420.,cd); bool pt_=ft<1.;
      // pasto: o desenho das touceiras vem em três tamanhos, e a distância escolhe qual o olho ainda separa
      float oi=log2(max(cd,24.)/24.)/2.3,o0=min(floor(oi),2.),of=min(smoothstep(.6,.95,oi-o0),step(o0,1.5)); vec3 pc_=vec3(.93),pn=vec3(0.); float pa=.35; if(pt_||cp>.1){ solo(30,pow(4.6,o0)); pc_=rel(30)*mix(.62,1.,mB.b); pn=gT; pa=mB.a; if(of>.01){ solo(30,pow(4.6,o0+1.)); pc_=mix(pc_,rel(30)*mix(.62,1.,mB.b),of); pn=mix(pn,gT,of); pa=mix(pa,mB.a,of); } }
      ${toque ? '' : 'pc_=mix(pc_,vec3(.8),fe); pn*=1.-fe;'} vec4 a=vec4(MC[23]*vec3(1.1,1.2,1.25)*.85,1.); nG=vec3(0.); if(cd<70.&&RENTE){ solo(23,1.); a.rgb=mix(a.rgb,mA.rgb*mix(.55,1.,mB.b)*vec3(1.1,1.2,1.25),1.-smoothstep(45.,70.,cd)); nG=gT*(1.-smoothstep(45.,70.,cd)); }
      a.rgb*=mix(vec3(1.),pc_,mix(.45,1.,cp)); nG=mix(nG,pn*1.3,mix(.35,.8,cp)); vec4 b=vec4(vec3(.17+.12*(texture2D(uNoise,g2*.6).r-.5)),1.); vec3 gr=a.rgb;
      float lum=dot(mac,vec3(.3,.55,.15)); mac=mix(mac,lum*vec3(.88,1.12,.44),town*.72); vec3 tn=mac/max(lum,.02);
      float ur=texture2D(uSm,q).r; float bare=clamp(mk.g*.62+(n1.r-.5)*1.5+(n2.r-.5)*1.2+(1.-gN.y)*.8-.42,0.,1.); bare=smoothstep(.25,.6,bare)*(1.-.72*town);
      float ey=texture2D(uCampo,q).r*12.-6.; bare=max(bare,smoothstep(1.7,.2,ey+(n3.r-.5)*2.4)*.85*step(.25,ur));
      float lodo=smoothstep(.95,.25,vRio+(n3.r-.5)*.9+(n1.g-.5)*.5); bare=max(bare,lodo); // barro na linha d'água
      float seco=smoothstep(.50,.68,n3.r*.55+n1.r*.5),trevo=smoothstep(.56,.66,n3.a*.6+n1.b*.42); seco*=1.-mk.r*smoothstep(150.,500.,cd); // capim seco e trevo em manchas, que na mata fechada não há
      // barranco: na encosta em pé o verde não fecha. Terra à mostra escorrendo de cima a baixo, capim seco e mancha escura de folha caída
      ${toque ? 'float esc=0.;' : `float enc=smoothstep(.91,.76,gN.y)*(1.-smoothstep(200.,500.,cd))*step(.25,ur),esc=0.; if(enc>.01){ vec2 ab=normalize(nn+1e-4); float ao=dot(vWP.xz,vec2(-ab.y,ab.x)); vec4 ne=texture2D(uNoise,vec2(ao*.13+n3.r*.06,vWP.y*.022)); float te=ne.r*.45+n3.g*.35+n1.r*.2; bare=max(bare,enc*smoothstep(.52,.66,te)*.9); seco=max(seco,enc*smoothstep(.40,.60,ne.g*.5+n3.a*.5)); esc=enc*smoothstep(.42,.62,n3.b*.6+ne.b*.4); }`}
      vec3 gc=gr*3.1*mix(vec3(.21,.29,.085),mac*1.35,.55)*(.72+.52*n2.r); gc=mix(gc,a.rgb*mix(vec3(1.),b.rgb*4.2,.5)*vec3(.60,.74,.36)*(.58+.46*n2.r),town*.75); ${toque ? '' : 'if(cd<160.){ vec4 tf=texture2D(uNoise,vWP.xz*.43+.11),tg=texture2D(uNoise,vWP.xz*.151+.7); float tu=tf.r*.55+tg.g*.45; gc*=mix(1.,mix(.52,1.42-.20*town,smoothstep(.34,.66,tu)),(1.-smoothstep(60.,160.,cd))*.85); }'} gc=mix(gc,gc*vec3(1.42,1.13,.80),seco*.62); gc=mix(gc,gc*vec3(.62,.86,.72),trevo*.75); gc=mix(vec3(dot(gc,vec3(.35,.5,.15))),gc,.74-.20*town)*mix(vec3(.98,.95,.82),vec3(1.02,.91,.74),town); // gramado de cidade é mais queimado de sol que pasto
      vec3 pst=mix(vec3(1.),vec3(1.05,.84,.66),cp); gc*=pst; // pasto: menos limão
      bare=clamp(bare-(pa-.35)*1.1*cp*bare*(1.-bare)*4.,0.,1.); // a touceira resiste onde a terra aparece
      bare=max(bare,seco*smoothstep(.50,.74,n3.r*.40+n3.a*.35+(1.-pa)*.38)*.42*(1.-town*.6)); vec3 di=vec3(.25,.185,.12)*.88; nD=vec3(0.); if(cd<220.&&bare>.02){ solo(24,1.); float dl=1.-smoothstep(150.,220.,cd); di=mix(di,rel(24)*vec3(.25,.185,.12)*mix(.6,1.,mB.b),dl); nD=gT*dl; } // a terra só é lida onde aparece
      vec3 dc=di*mix(vec3(1.),tn,.35)*(.72+.5*n1.g)*.72; dc=mix(vec3(dot(dc,vec3(.33))),dc,.60)*vec3(1.,.97,.92); vec3 near=mix(gc,dc,bare); near=mix(near,near*vec3(.42,.46,.36),mk.r*.75); near*=mix(vec3(1.),vec3(.56,.55,.50),esc*.8);
      vec3 farC=mac*1.12*(.72+.56*n2.r)*(.85+.3*n1.r); farC=mix(farC,farC*vec3(1.25,1.08,.82),seco*.35); farC*=pst*mix(vec3(1.),pc_,mix(.5,1.,cp))*mix(1.,1.12,cp); farC*=mix(1.,(.30+1.30*n1.b)*(.35+1.30*n2.b)*(.78+.44*n3.g),mk.r*.8); /* copa a copa pela cor: pelo relevo da luz, a mata contra o sol enchia de pintas claras */
      vec2 lq=(vWP.xz-vec2(-2600.,-1700.))/4600.; if(lq.x>0.&&lq.y>0.&&lq.x<1.&&lq.y<1.){ float lv=texture2D(uLot,lq).r; lot=smoothstep(.44,.56,lv+(n1.a-.5)*.05);
        // quintal: cada pedaço tem um dono e um piso
        vec2 lr=mat2(.75,-.66,.66,.75)*vWP.xz,lc=floor(lr/vec2(15.,24.)); float t=hs(lc),t2=hs(lc+37.),pc=step(.85,lv); vec2 l=lr/mix(1.,2.,step(.5,t2)); vec3 cz,cf; float vis=1.-smoothstep(25.,80.,cd);
        if(pc>.5||t<.30){ cz=vec3(0.); if(pt_) cz=(texture(uPm,vec3(lr*MS[0],0.)).rgb/MC[0]*.68)*(.62+.2*t2)*vec3(1.,.98,.94)*.72; vec2 fq=abs(fract(lr/mix(1.5,3.,t2))-.5)*mix(1.5,3.,t2); float px=fwidth(lr.x)+fwidth(lr.y); cz*=1.-.5*smoothstep(mix(1.5,3.,t2)*.5-.012-px,mix(1.5,3.,t2)*.5-.006,max(fq.x,fq.y))*vis; cf=vec3(.30,.29,.27); duro=1.; }
        else if(t<.46){ cz=vec3(0.); if(pt_) cz=(t2<.5?texture(uPm,vec3(lr*MS[1],1.)).rgb/MC[1]:texture(uPm,vec3(lr*MS[2],2.)).rgb/MC[2])*.62*mix(vec3(.60,.59,.57),vec3(.60,.36,.28),step(.75,t2))*.78; cf=mix(vec3(.27,.265,.25),vec3(.27,.17,.13),step(.75,t2)); duro=1.; }
        else if(t<.60){ cz=vec3(0.); if(pt_) cz=texture(uPm,vec3(vWP.xz*.5,7.)).rgb*.62; float cg=smoothstep(.52,.62,n3.r*.6+n1.a*.4); cz=mix(cz,gc,cg); cf=mix(vec3(.24,.235,.22),mac,.4); duro=1.-cg; }
        else { cz=mix(gc,dc,smoothstep(.60,.72,n3.r*.6+n1.g*.4)*.6); cf=farC*.95; }
        { float tq=mix(1.,.90+.20*t2,town*(1.-lot)); near*=tq; farC*=tq; } // cada terreno tem o seu capim
        float mu=smoothstep(.52,.70,n1.r*.5+n3.a*.5); cz*=.78+.42*n1.r; cz=mix(cz,cz*vec3(.62,.64,.58),mu*duro*.6); near=mix(near,cz,lot); farC=mix(farC,cf*(.76+.45*n1.r),lot*.85); duro*=lot; }
      farC=mix(farC,vec3(.115,.088,.056)*(.75+.5*n1.r),lodo); near*=1.-.5*smoothstep(.45,.05,vRio); farC*=1.-.5*smoothstep(.45,.05,vRio); diffuseColor.rgb=mix(near,farC,ft);`,
    fr: `float pdt=smoothstep(.54,.64,n1.r*.5+n1.g*.5)*max(duro,bare*.8); roughnessFactor=mix(.96,mix(mix(.8,.45,duro),.06,pdt),uWet*max(duro,bare*.8)); diffuseColor.rgb*=1.-mix(.28,.5,duro)*uWet;`,
    fn: `vec3 dt=mix(nG*1.2,nD,bare)*(1.-.45*ft)*(1.-duro*.88); vec3 fb=vec3(n1.b-.5,0.,texture2D(uNoise,vWP.xz*.013+.37).b-.5)*mk.r*ft*mix(2.4,.5,smoothstep(250.,900.,cd)); vec3 wn=normalize(gN+dt*.8*(1.-pdt*uWet)+fb); normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`
  }, mat = std({ roughness: .95, color: 0xffffff }, TS); W.matAterro = std({ roughness: .95, color: 0xffffff }, { ...TS, key: 'aterro', vp: 'varying float vRio;', vw: 'vRio=9.;' });
  mat.vertexColors = false; const geos = [1, 2, 4, 8, 16].map(st => { const n = (st === 1 ? 16 : 64) / st, p = [], ix = []; for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const sk = i < 0 || j < 0 || i > n || j > n; p.push(clamp(i, 0, n) * st * 4, sk ? -st * .6 : 0, clamp(j, 0, n) * st * 4); } const w = n + 3; for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); return g; });
  const peca = (x, z, l, a, b) => ({ x, z, d: 0, a: a - 4, b: b + (l > 64 ? 10 : 1), l0: l, // mata ao longe sobe até 9 m
    bb: new THREE.Box3(new THREE.Vector3(x, a - 12, z), new THREE.Vector3(x + l, b + 14, z + l)) }), ch = []; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { let a = 1e9, b = -1e9; for (let y = 0; y <= 64; y += 4) for (let x = 0; x <= 64; x += 4) { const h = W.H[(j * 64 + y) * N + i * 64 + x]; if (h < a) a = h; if (h > b) b = h; } const x = W.X0 + i * 256, z = W.Z0 + j * 256; const l = []; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { let c = 1e9, d = -1e9; for (let y = 0; y <= 16; y++) for (let q = 0; q <= 16; q++) { const h = W.H[(j * 64 + v * 16 + y) * N + i * 64 + u * 16 + q]; if (h < c) c = h; if (h > d) d = h; } l.push(peca(x + u * 64, z + v * 64, 64, c, d)); }
    ch.push({ ...peca(x, z, 256, a, l.reduce((t, m) => Math.max(t, m.b), b)), y: b, l }); }
  // um desenho por nível de detalhe, com as quadras à vista em fila da mais perto para a mais longe; o chão sai por último, já tapado por casa e rua
  const niv = geos.map(g => { const m = new THREE.InstancedMesh(g, mat, 1024); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = .5; m.count = 0; for (let i = 0; i < 1024; i++) m.setMatrixAt(i, new THREE.Matrix4()); scene.add(m); return m; });
  // de perto a quadra de 256 m sai em pedaços de 64, para sobrar pouco fora da vista e atrás das casas
  const vis = [[], [], [], [], []], poe = (o, l, cam) => { const A = o.instanceMatrix.array; let n = 0; for (const m of l) { if (cam && tapada(cam, m.x, m.a, m.z, m.x + m.l0, m.b, m.z + m.l0)) continue; A[n * 16 + 12] = m.x; A[n++ * 16 + 14] = m.z; } o.count = n; if (n) { o.instanceMatrix.clearUpdateRanges(); o.instanceMatrix.addUpdateRange(0, n * 16); o.instanceMatrix.needsUpdate = true; } };
  W.upTerrain = (cam, fr) => { W.upRuas && W.upRuas(cam); for (const l of vis) l.length = 0; const dist = m => Math.hypot(Math.max(0, m.x - cam.x, cam.x - m.x - m.l0), Math.max(0, m.z - cam.z, cam.z - m.z - m.l0));
    for (const m of ch) { if (!fr.intersectsBox(m.bb)) continue; const d = m.d = Math.hypot(dist(m), Math.max(0, cam.y - m.y - 14)); if (d < 180) { for (const p of m.l) if (fr.intersectsBox(p.bb)) { p.d = dist(p); vis[0].push(p); } } else vis[d < 520 ? 1 : d < 1500 ? 2 : d < 3800 ? 3 : 4].push(m); }
    vis.forEach((l, i) => poe(niv[i], l.sort((a, b) => a.d - b.d))); };
  QUADRO.push(cam => { if (tapando(cam)) vis.forEach((l, i) => poe(niv[i], l, cam)); });
  // montanhas do entorno (Serra Geral a oeste)
  const G = new Geo(), rings = toque ? [-6, 90, 260, 600, 1100, 1800, 2800, 4200, 6200, 9000] : [-6, 90, 180, 260, 380, 500, 600, 760, 930, 1100, 1300, 1550, 1800, ...Array.from({ length: 30 }, (_, i) => 2040 + i * 240)], per = toque ? 200 : 400, idx = []; const cx = W.X0 + 4096, cz = W.Z0 + 4096, lado = v => v * (.6 + .4 * Math.abs(v) ** 6); // o canto abre aos poucos
  for (let r = 0; r < rings.length; r++) for (let k = 0; k <= per; k++) { const t = (k % per) / per * 4, sd = Math.floor(t), f = (t - sd) * 2 - 1, e = [[f, -1], [1, f], [-f, 1], [-1, -f]][sd]; const bx = cx + e[0] * 4094, bz = cz + e[1] * 4094, l = Math.hypot(e[0], e[1]), D = rings[r]; const ox = bx + lado(e[0]) * D, oz = bz + lado(e[1]) * D; const n = fbm(ox / 9000 + 9.5, oz / 9000 + 9.5, 4, 4), ns = fbm(ox / 3000 + 9.5, oz / 3000 + 9.5, 4, 2); const west = sstep(.1, 1, -(ox - cx) / 9000) * sstep(3500, 9000, D); const hill = 150 + n * 520 + ns * 260 * sstep(0, 1500, D) + sstep(1500, 9000, D) * 260 + west * 700 + (Math.abs(fbm(ox / 6000 + 9.5, oz / 6000 + 9.5, 4, 3)) - .12) * -420 * sstep(1100, 3500, D); /* vales e espigões: sem eles a serra ao longe vira placa lisa */ const LG = (x, z) => { const u = clamp((x + 6000) / 125, 0, 95.99), v = clamp((z + 6000) / 125, 0, 95.99), i = u | 0, j = v | 0, f = u - i, g = v - j, A = W.d.longe, q = j * 97 + i; return lerp(lerp(A[q], A[q + 1], f), lerp(A[q + 97], A[q + 98], f), g); }, re = sstep(0, 500, 5900 - Math.max(Math.abs(ox), Math.abs(oz))); const y = lerp(H(bx, bz) - (r ? 0 : 5), lerp(Math.max(30, hill), LG(ox, oz), re), sstep(-6, 260, D)); const s = .6 + n * .5 + (hash2(k, r) - .5) * .12; G.col = D < 1000 ? [.055 * s, .1 * s, .025 * s] : [.028 * s, .062 * s, .02 * s]; G.v(ox, y, oz, 0, 1, 0); if (r && k) { const a = r * (per + 1) + k; G.i.push(a, a - 1, a - per - 2, a, a - per - 2, a - per - 1); } }
  const g = G.build(); g.deleteAttribute('normal'); /* a de 8 bits estoura na soma e deixava a serra em retalhos claros e escuros */ g.computeVertexNormals(); const mm = std({ vertexColors: true, roughness: 1 }, { key: 'mont', semEsp: 1, fc: 'diffuseColor.rgb*=.7+.6*texture2D(uNoise,vWP.xz*.0011).r+.35*(texture2D(uNoise,vWP.xz*.006).b-.5);' }); const m = new THREE.Mesh(g, mm); m.frustumCulled = false; scene.add(m);
}
function montaGrafo() {
  const D = W.d;
  // grafo de ruas
  for (const r of W.roads) if (r.n === 'Avenida Nicolau Gesing' && Math.hypot(...r.p[0]) < 260) r.s = 1; // asfaltada de verdade; o mapa dizia lajota
  const nodes = W.nodes = new Map(), nk = p => Math.round(p[0]) + ',' + Math.round(p[1]); W.nk = nk; const car = r => r.c !== 'footway' && r.c !== 'path' && r.c !== 'steps' && r.c !== 'pedestrian' && r.c !== 'track';
  W.roads.forEach((r, i) => { r.i = i; r.car = car(r); if (!r.car) return; for (const e of [0, 1]) { const k = nk(e ? r.p[r.p.length - 1] : r.p[0]); (nodes.get(k) || nodes.set(k, []).get(k)).push([i, e]); } });
  for (const [k, l] of [...nodes]) { // ponta de rua que ficou a um palmo do cruzamento: cola nele, senão o trânsito acha que a rua acaba ali e faz a volta
    if (l.length > 1) continue; const [i, e] = l[0], p = W.roads[i].p, a = p[e ? p.length - 1 : 0]; let m = 1.5, b = null;
    for (let x = -2; x < 3; x++) for (let z = -2; z < 3; z++) for (const [j, f] of (x || z) && nodes.get((Math.round(a[0]) + x) + ',' + (Math.round(a[1]) + z)) || []) { const q = W.roads[j].p, c = q[f ? q.length - 1 : 0], d = Math.hypot(c[0] - a[0], c[1] - a[1]); if (j !== i && d < m) { m = d; b = c; } }
    if (b) { nodes.delete(k); a[0] = b[0]; a[1] = b[1]; nodes.get(nk(a)).push(l[0]); }
  }
}
export function buildRoads(scene, q = 1) {
  const T = W.tex, D = W.d, dv = W.rd.buffer, X0 = W.X0, Z0 = W.Z0;
  montaGrafo(); preparaLombadas(); campo(); preparaPista(uCampo.value.image.data); donos(); const mats = materiais(T);
  W.mats = mats; preparaMalha(scene, mats, q); const off = { asf: .05, laj: .05, ter: .04, side: .17, foot: .1 }; const add = (g, m, c = 0) => { const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.matrixAutoUpdate = false; scene.add(o); return o; };
  const nrm = (p, n) => { const a = new Int8Array(p.length / 3 * 4); for (let i = 0; i < p.length / 3; i++) { const v = normalAt(p[i * 3], p[i * 3 + 2], 3); a[i * 4] = v[0] * 127; a[i * 4 + 1] = v[1] * 127; a[i * 4 + 2] = v[2] * 127; } return new THREE.BufferAttribute(a, 4, true); };
  const fila = [], juntos = new Map(), nivel = []; for (const k in off) for (const [i, j, o, nv, o2, ni, big] of D.mesh[k]) { const q = new Uint16Array(dv, o, nv * 2), p = new Float32Array(nv * 3); for (let a = 0; a < nv; a++) { const x = X0 + i * 256 + (q[a * 2] - 200) / 200, z = Z0 + j * 256 + (q[a * 2 + 1] - 200) / 200; p[a * 3] = x; p[a * 3 + 1] = H(x, z) + off[k]; p[a * 3 + 2] = z; } let ind = big ? new Uint32Array(dv, o2, ni) : new Uint16Array(dv, o2, ni);
    if (k === 'side' || k === 'foot') { let m = 0; for (let a = 0; a < ni; a += 3) { const [u, v, w] = [ind[a] * 3, ind[a + 1] * 3, ind[a + 2] * 3]; const cx = (p[u] + p[v] + p[w]) / 3, cz = (p[u + 2] + p[v + 2] + p[w + 2]) / 3; if (![u, v, w].some(i => [0, .5, .85].some(t => foraVelho(cx + (p[i] - cx) * t, cz + (p[i + 2] - cz) * t, k)) && (k === 'side' || foraVelho(cx, cz, k))) && !(k === 'side' && semCalcada(cx, cz))) { ind[m] = ind[a]; ind[m + 1] = ind[a + 1]; ind[m + 2] = ind[a + 2]; m += 3; } } if (m < ni) ind = ind.slice(0, m); }
    if (k === 'side') { fila.push([p, ind, i, j]); continue; } let q2 = p, i2 = ind; if (k !== 'foot') { const cid = k !== 'ter' && (W.urb(X0 + i * 256 + 128, Z0 + j * 256 + 128) | [40, 216].some(a => [40, 216].some(b => W.urb(X0 + i * 256 + a, Z0 + j * 256 + b)))); const xz = []; for (let a = 0; a < nv; a++) xz.push(p[a * 3], p[a * 3 + 2]); i2 = refina(xz, ind, fura, 6, .64, cid ? 32.5 : 1e9); q2 = new Float32Array(xz.length * 1.5); for (let a = 0; a < xz.length / 2; a++) { q2[a * 3] = xz[a * 2]; q2[a * 3 + 1] = H(xz[a * 2], xz[a * 2 + 1]) + off[k]; q2[a * 3 + 2] = xz[a * 2 + 1]; } i2 = q2.length / 3 > 65535 ? new Uint32Array(i2) : new Uint16Array(i2); }
    const sh = k === 'ter' ? 3 : 1, guarda = (k, v) => { const kk = k + (i >> sh) + ',' + (j >> sh); (juntos.get(kk) || juntos.set(kk, [k, []]).get(kk))[1].push(v); };
    if (k === 'laj') { const L = [], A = []; for (let a = 0; a < i2.length; a += 3) { const [u, v, w] = [i2[a], i2[a + 1], i2[a + 2]], e = trecho((q2[u * 3] + q2[v * 3] + q2[w * 3]) / 3, (q2[u * 3 + 2] + q2[v * 3 + 2] + q2[w * 3 + 2]) / 3, 0, 1); (e && e.e < .6 ? A : L).push(u, v, w); } if (A.length) guarda('asf', [q2, A]); i2 = L; } // nesga de lajota espremida entre pistas vira asfalto
    guarda(k, [q2, i2]); } // blocos vizinhos viram uma malha só: menos chamadas de desenho
  for (const [k, l] of juntos.values()) { let nv = 0, ni = 0; for (const [p, i] of l) { nv += p.length; ni += i.length; } const P = new Float32Array(nv), I = nv / 3 > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0; for (const [p, i] of l) { P.set(p, a); for (let q = 0; q < i.length; q++) I[b + q] = i[q] + a / 3; a += p.length; b += i.length; } if (k !== 'foot') { reparte(P, I, k); continue; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', nrm(P)); g.setIndex(new THREE.BufferAttribute(I, 1)); add(g, mats[k]); } juntos.clear();
  add(acostamento(), mats.acost);
  // água
  const wm = std({ color: 0x3a4a34, roughness: .07, metalness: 0, transparent: true, opacity: .93 }, { key: 'agua', fc: 'float fk=texture2D(uNoise,vWP.xz*.03+uTime*vec2(.004,.012)).r; diffuseColor.rgb=mix(vec3(.030,.040,.022),vec3(.062,.066,.034),fk);',
    fn: `float wd=distance(vWP,cameraPosition); vec2 a1=texture2D(uNoise,vWP.xz*.11+uTime*vec2(.03,.05)).ra-.5,a2=texture2D(uNoise,vWP.zx*.31-uTime*vec2(.05,.03)).ar-.5,a3=texture2D(uNoise,vWP.xz*.017+uTime*.01).ra-.5; vec2 aa=(a1*.35+a2*.3)*exp(-wd*.006)+a3*.12+(a1+a2)*uWet*.3; normal=normalize((viewMatrix*vec4(normalize(vec3(aa.x,1.,aa.y)),0.)).xyz);` });
  W.waterMat = wm; agua(scene);
  for (const l of D.lakes) { const sh = new THREE.Shape(); let sx = 0, sz = 0; for (let i = 0; i < l.length; i += 2) { sh[i ? 'lineTo' : 'moveTo'](l[i], -l[i + 1]); sx += l[i]; sz += l[i + 1]; } sx /= l.length / 2; sz /= l.length / 2; const g = new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2); g.deleteAttribute('uv'); let mn = 1e9; for (let i = 0; i < l.length; i += 2) mn = Math.min(mn, H(l[i], l[i + 1])); const m = add(g, wm); m.position.y = Math.max(mn + .1, H(sx, sz) + .5); m.updateMatrix(); m.renderOrder = 2; }
  // pontes
  const G = new Geo(), Lm = new Geo();
  for (const r of W.roads) if (r.b) { const foot = r.c === 'footway'; const a = r.p[0], b = r.p[r.p.length - 1], y0 = H(a[0], a[1]) + .06, y1 = H(b[0], b[1]) + .06, hw = foot ? .9 : r.w / 2 + 2.2, P = []; const n = Math.max(2, Math.round(r.len / 3)); for (let i = 0; i <= n; i++) { const [x, z] = along(r, r.len * i / n), t = i / n; P.push([x, z, lerp(y0, y1, t) + (foot ? 1.2 * (Math.min(1, t * 8, (1 - t) * 8)) - Math.sin(Math.PI * t) * 1.5 : Math.sin(Math.PI * t) * .5)]); }
    const xs = P.map(p => p[0]), zs = P.map(p => p[1]); W.decks.push({ p: P, hw, w: r.w, foot, bb: [Math.min(...xs) - 8, Math.min(...zs) - 8, Math.max(...xs) + 8, Math.max(...zs) + 8], r }); r.deck = P;
    for (let i = 0; i < n; i++) { const p = P[i], e = P[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]), tx = (e[0] - p[0]) / l, tz = (e[1] - p[1]) / l, sx = -tz, sz = tx; const Q = (o, y, k) => { const v = k ? e : p; return [v[0] + sx * o, v[2] + y, v[1] + sz * o]; };
      const strip = (o0, o1, y, c, ty) => { G.col = c; G.par = [ty, 0, 9, 9]; G.quad(Q(o0, y, 0), Q(o1, y, 0), Q(o1, y, 1), Q(o0, y, 1)); };
      if (foot) { G.col = hex(i % 2 ? 0x8a6a48 : 0x7a5c3e); G.par = [13, i, 2, 2]; strip(-.85, .85, 0, G.col, 13); strip(.85, -.85, -.12, G.col, 13); for (const s of [-.85, .85]) { G.par = [4, 0, 1, 1]; G.col = hex(0x3a3a3a); G.cyl(Q(s, 1.1, 0), Q(s, 1.1, 1), .025, .025, 5, false); G.cyl(Q(s, 0, 0), Q(s, 1.1, 0), .012, .012, 4, false); const t = i / n, cy = t2 => 1.1 + 5.2 * (2 * t2 - 1) ** 2 + 1.5 * Math.sin(Math.PI * t2); G.cyl(Q(s * 1.15, cy(t), 0), Q(s * 1.15, cy((i + 1) / n), 1), .04, .04, 5, false); G.cyl(Q(s, 1.1, 0), Q(s * 1.15, cy(t), 0), .01, .01, 4, false); } }
      else if (/Rosiney|Schlickmann/.test(r.n)) tabuleiro(G, Lm, i, n, r, hw, Q, y0, i % 7 === 4 && riverY(p[0], p[1]) - 4);
      else { const w = r.w / 2; strip(w, hw, .16, hex(0xa09c92), 4); strip(-hw, -w, .16, hex(0xa09c92), 4); strip(hw, -hw, -.9, hex(0x77736a), 4); G.par = [4, 0, 9, 9]; G.col = hex(0x9a968c); G.quad(Q(hw, -.9, 0), Q(hw, -.9, 1), Q(hw, .3, 1), Q(hw, .3, 0)); G.quad(Q(-hw, -.9, 1), Q(-hw, -.9, 0), Q(-hw, .3, 0), Q(-hw, .3, 1)); G.quad(Q(w, 0, 1), Q(w, 0, 0), Q(w, .16, 0), Q(w, .16, 1)); G.quad(Q(-w, 0, 0), Q(-w, 0, 1), Q(-w, .16, 1), Q(-w, .16, 0));
        for (const s of [-hw + .1, hw - .1]) { G.col = hex(0xd8d4c8); G.box(...Q(s, .75, 0), .16, 1.1, .16, 0); G.col = hex(0x2f6f4a); G.cyl(Q(s, 1.15, 0), Q(s, 1.15, 1), .045, .045, 6, false); G.cyl(Q(s, .72, 0), Q(s, .72, 1), .03, .03, 6, false); }
        if (i % 7 === 4) { const y = riverY(p[0], p[1]) - 4; for (const s of [-w * .6, w * .6]) { G.col = hex(0x8c887e); const q = Q(s, 0, 0); G.cyl([q[0], y, q[2]], [q[0], p[2] - .85, q[2]], .55, .55, 12, false); } }
        if (i % 2 && i) { Lm.quad(Q(-.07, .02, 0), Q(.07, .02, 0), Q(.07, .02, 1), Q(-.07, .02, 1)); } } }
    if (foot) for (const k of [0, n]) { const p = P[k], q = P[k ? n - 1 : 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), sx = -(q[1] - p[1]) / l, sz = (q[0] - p[0]) / l; for (const s of [-1.05, 1.05]) { G.col = hex(0xa8a49a); G.par = [4, 0, 1, 1]; G.box(p[0] + sx * s, p[2] + 2.8, p[1] + sz * s, .4, 7.4, .4); } G.box(p[0], p[2] + 6.2, p[1], Math.abs(sx) * 2.4 + .3, .35, Math.abs(sz) * 2.4 + .3); }
    if (!foot) add(cabeceira(P, hw, r.w / 2), mats.asf);
    if (!foot) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const p = P[i], e = P[i + 1], l = Math.hypot(e[0] - p[0], e[1] - p[1]), tx = (e[0] - p[0]) / l, tz = (e[1] - p[1]) / l; addSolid({ x: (p[0] + e[0]) / 2 - tz * s * hw, z: (p[1] + e[1]) / 2 + tx * s * hw, c: tx, s: tz, hx: l / 2, hz: .15, base: p[2] - .5, top: p[2] + 1.2 }); if (/Rosiney|Schlickmann/.test(r.n)) { const o = r.w / 2 + .26; addSolid({ x: (p[0] + e[0]) / 2 - tz * s * o, z: (p[1] + e[1]) / 2 + tx * s * o, c: tx, s: tz, hx: l / 2, hz: .16, base: p[2] - .5, top: p[2] + 1.02 }); } } }
  W.bridgeGeo = G;
  // pintura das vias
  const strip = (r, d0, d1, o, w, col, alt = .075) => { if (w > 1.2) { const m = Math.ceil(w / .8); for (let i = 0; i < m; i++) strip(r, d0, d1, o + ((i + .5) / m - .5) * w, w / m, col, alt); return; } Lm.col = col; const n = Math.max(1, Math.ceil((d1 - d0) / 3)); let pv = null; for (let i = 0; i <= n; i++) { const [x, z, tx, tz] = along(r, lerp(d0, d1, i / n)), y = (a, b) => H(a, b) + alt + (alt < .1 ? pista(a, b) : 0); const l = [x + tz * (o - w / 2), 0, z - tx * (o - w / 2)], q = [x + tz * (o + w / 2), 0, z - tx * (o + w / 2)]; l[1] = y(l[0], l[2]); q[1] = y(q[0], q[2]); if (pv) Lm.quad(pv[1], pv[0], l, q); pv = [l, q]; } };
  const YE = [.70, .42, .035], WH = [.70, .695, .67], nodes = W.nodes, nk = W.nk, dc = W.dec = new Decalques(); W.faixas = []; W.bocas = [];
  const princ = r => r.c === 'primary' || r.c === 'secondary' || r.c === 'tertiary', no = (r, e) => nodes.get(nk(e ? r.p[r.p.length - 1] : r.p[0])) || [], deg = (r, e) => no(r, e).length;
  for (const r of W.roads) if (r.car && !r.b && r.s === 1 && r.len > 14) { const main = princ(r), a = deg(r, 0) > 2 ? 7 : .2, b = r.len - (deg(r, 1) > 2 ? 7 : .2); if (b - a < 4) continue;
    // pista dupla: amarela encostada no canteiro (na Tombrock quem pinta é canteiroGuia), branca na vaga do outro lado, nada no meio
    const cant = r.cant; if (cant) { const w = r.w / 2, f0 = deg(r, 0) > 2 ? 13 : a, f1 = r.len - (deg(r, 1) > 2 ? 13 : .2); if (!/Trombock/.test(r.n)) strip(r, deg(r, 0) > 2 ? 5 : a, r.len - (deg(r, 1) > 2 ? 5 : .2), -cant * (w - .34), .11, YE); if (f1 - f0 > 8 && r.i !== 50 && r.i !== 236) { strip(r, f0, f1, cant * (w - 2.25), .09, WH); for (let d = f0; d <= f1; d += 5.5) strip(r, d - .045, d + .045, cant * (w - 1.2), 2.1, WH); } }
    else if (main) { if (r.u) for (let d = a + 1; d < b - 2; d += 5) strip(r, d, Math.min(b, d + 2.4), 0, .12, YE); else { strip(r, a, b, -.12, .1, YE); strip(r, a, b, .12, .1, YE); strip(r, a, b, -r.w / 2 + .35, .1, WH); strip(r, a, b, r.w / 2 - .35, .1, WH); } }
    if (r.pin && !cant) { const [ce, bo] = r.pin, w = r.w / 2; // o que está pintado de verdade em cada rua
      if (!main) { if (ce === 1) strip(r, a, b, 0, .12, YE); else if (ce === 2) { strip(r, a, b, -.12, .1, YE); strip(r, a, b, .12, .1, YE); } else if (ce === 3) for (let d = a + 1; d < b - 2; d += 6) strip(r, d, d + 3, 0, .1, WH); if (bo && !r.pin[5]) for (const s of [-1, 1]) strip(r, a, b, s * (w - .35), .1, WH); }
      if (r.pin[5] && r.w > 7.4 && !main) for (const s of r.pin[5] > 1 ? [-1, 1] : [1]) strip(r, a, b, s * (w - 2.1), .1, WH); }
    if (r.u && (main || cant || (r.pin ? r.w > 5 : hash2(r.i, 3) < .35))) for (const e of [0, 1]) if (deg(r, e) > 2) { const d = e ? r.len - 9 : 9; if (d < 4 || d > r.len - 4) continue; for (let o = -r.w / 2 + .5; o < r.w / 2 - .3; o += .85) strip(r, d - 1.4, d + 1.4, o + .2, .42, WH); W.faixas.push({ r, d }); acesso(r, d); const s = e ? 1 : -1, x = d - s * 2.7; if (x > 1 && x < r.len - 1) strip(r, x - .2, x + .2, -s * r.w / 4, r.w / 2 - .5, WH); } }
  // trilha tátil vermelha da calçada, só nas ruas e nos lados em que ela existe
  const TV = [.36, .115, .085]; for (const r of W.roads) if (r.pin && r.u && !r.b && r.len > 16) for (const k of [0, 1]) if (r.pin[2 + k] && r.cal[k] > 1.1) { const s = k ? -1 : 1, o = s * (r.w / 2 + r.cal[k] * .55); for (let d = 3; d < r.len - 5; d += 2) { const m = along(r, d + 1), x = m[0] + m[3] * o, z = m[1] - m[2] * o, q = (a, b) => surf(x + m[2] * a + m[3] * b, z + m[3] * a - m[2] * b) === 4; if (q(-1, 0) && q(1, 0) && q(0, .3) && q(0, -.3) && !W.rampaPerto(x, z)) strip(r, d, d + 2, o, .4, TV, .192); } }
  chaoUrbano(dc, princ, no); 
  // calçada e meio-fio só agora: precisam saber de todas as rampas
  // de perto a malha fina com rampas; longe a simples, sem rampa e sem aterro
  const niv = (i, j, l) => nivel.push([X0 + i * 256 + 128, Z0 + j * 256 + 128, ...l]);
  for (const [p, ind, i, j] of fila) { const xz = []; for (let a = 0; a < p.length; a += 3) xz.push(p[a], p[a + 2]); const lon = add(calcada(xz.slice(), ind, 1), mats.side); lon.fundo = 1; niv(i, j, [add(calcada(xz, refina(xz, ind, (x, z, ...ab) => Math.hypot(ab[0] - ab[2], ab[1] - ab[3]) > .8 ? W.rampaPerto(x, z) || fura(x, z, ...ab) : Math.abs(rebaixo(x, z) - (rebaixo(ab[0], ab[1]) + rebaixo(ab[2], ab[3])) / 2) > (toque ? .025 : .008), 8, .12)), mats.side), lon]); }
  // tira da guia só o pedaço que cai na praça nova ou no canteiro: tirar o trecho inteiro deixava a ponta da calçada sem guia, com uma fresta preta
  const semGuia = (x0, z0, x1, z1, l) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .5)); let ini = -1; for (let k = 0; k <= n; k++) { const t = (k + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, fica = k < n && !foraVelho(x, z, 'curb') && !noCanteiro(x, z); if (fica && ini < 0) ini = k; else if (!fica && ini >= 0) { const a = ini / n, b = k / n; l.push(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * b, z0 + (z1 - z0) * b); ini = -1; } } };
  for (const [i, j, o, n] of D.mesh.curb) { const q = new Uint16Array(dv, o, n * 4), v = new Array(n * 4), l = []; for (let a = 0; a < n * 4; a++) v[a] = (a % 2 ? Z0 + j * 256 : X0 + i * 256) + (q[a] - 200) / 200; for (let a = 0; a < v.length; a += 4) semGuia(v[a], v[a + 1], v[a + 2], v[a + 3], l); const [k, at] = meioFio(l), [k2] = meioFio(l, 1), at2 = at && add(at, W.matAterro); if (k) { const lon = add(k2, mats.curb); lon.fundo = 1; niv(i, j, [add(k, mats.curb), lon]); } if (at2) niv(i, j, [at2, null]); }
  W.upRuas = c => { vePista(c); for (const [x, z, a, b] of nivel) { const p = Math.hypot(Math.max(0, Math.abs(c.x - x) - 128), Math.max(0, Math.abs(c.z - z) - 128), Math.max(0, c.y - H(x, z) - 20)) < 190; a.visible = p; if (b) b.visible = !p; } };
  const lines = add(Lm.build(), mats.tinta); Lm.esvazia(); lines.renderOrder = 1; mats.curb.userData.some = mats.tinta.userData.some = 900; scene.add(dc.build(T)); dc.p = dc.n = dc.a = dc.u = dc.i = null;
}
// remendos, bueiros, bocas de lobo, óleo e palavras pintadas, tudo por regra e sempre igual
function chaoUrbano(dc, princ, no) {
  const lat = (r, d, o) => { const [x, z, tx, tz] = along(r, d); return [x - tz * o, z + tx * o, tx, tz]; };
  for (const r of W.roads) if (r.b && r.deck && /Adolfo Schlickmann/.test(r.n)) for (const s of [-1, 1]) { const [x, z, tx, tz] = lat(r, r.len * (s > 0 ? .7 : .3), s * r.w / 4), n = r.deck.length - 1; dc.add(14, x, z, tx * s, tz * s, 2, 4.4, 0, .06, 1, (X, Z) => { const a = r.p[0], u = clamp(((X - a[0]) * tx + (Z - a[1]) * tz) / r.len) * n, i = Math.min(n - 1, Math.floor(u)); return lerp(r.deck[i][2], r.deck[i + 1][2], u - i) + .014; }); } // nome da rodovia pintado na ponte
  for (const d of defeitos) if (d.t === 'r' && d.ver !== undefined) dc.add(0, d.x, d.z, d.tx, d.tz, d.hw * 2 + .14, d.hl * 2 + (d.ver === 1 ? .14 : 0), d.sd, .061, .4); else if (d.t === 'b') dc.add(13, d.x, d.z, d.tx, d.tz, d.hw * 2.5, d.hl * 2.5, d.sd, .061, .22); else if (d.t === 'p') dc.add(1, d.x, d.z, d.tx, d.tz, .92, .92, d.sd, .064, .3);
  for (const r of W.roads) if (r.car && r.u && !r.b && r.len > 12) { const R = rng(r.i * 131 + 10), w = r.w / 2, asf = r.s === 1;
    for (let d = 6 + R() * 14; d < r.len - 4; d += 16 + R() * 34) { const u = R(); if (u < .5) { const q = lat(r, d, (R() < .5 ? -1 : 1) * (w - 2.05 + (R() - .5) * .3)); dc.add(3, ...q, .5 + R() * .7, .7 + R() * 1.3, R() * 9); } else if (u < .66 && asf) { const q = lat(r, d, (R() < .5 ? -1 : 1) * w * .5); dc.add(11, ...q, 1.9, 5 + R() * 5, R() * 9); } }
    for (const s of [-1, 1]) for (let d = 11 + R() * 6; d < r.len - 9; d += 34 + R() * 14) { const q = lat(r, d, s * (w - .24)), c = lat(r, d, s * (w + .3)); if (s === r.cant || surf(c[0], c[1]) !== 4 || W.rampaPerto(c[0], c[1])) continue; dc.add(2, ...q, .42, .95, R() * 9, .061); W.bocas.push([...lat(r, d, s * w), s]); }
    for (const s of [-1, 1]) for (let d = 5 + R() * 9; d < r.len - 4; d += 9 + R() * 17) { const l = .42 + R() * .3, q = lat(r, d, s * (w + .75 + R() * .9)); if (surf(q[0], q[1]) !== 4 || W.rampaPerto(q[0], q[1])) continue; dc.add(10, ...q, l, l * (R() < .4 ? 1.5 : 1), R() * 9, .179); }
    // PARE na rua que chega na preferencial
    for (const e of [0, 1]) { const l = no(r, e); if (l.length < 3 || r.len < 24) continue; const pr = l.some(([i]) => princ(W.roads[i])); if (princ(r) && asf || (!pr && hash2(r.i, 40 + e) > .3)) continue; const sg = e ? 1 : -1, k = e ? r.len : 0, fx = W.faixas.some(f => f.r === r && Math.abs(f.d - k) < 12), d = k - sg * (fx ? 13.6 : 8), [x, z, tx, tz] = lat(r, d, sg * r.w / 4); (W.pares ||= []).push({ r, d: k - sg * (fx ? 12 : 6.2), s: sg }); if (asf) dc.add(4, x, z, tx * sg, tz * sg, 1.9, 2.3, 0, .06); }
    if (princ(r) && asf && r.len > 70) for (const s of [-1, 1]) { const [x, z, tx, tz] = lat(r, r.len * (s > 0 ? .62 : .38), r.cant ? r.cant * .9 : s * r.w / 4); if (!r.cant || s > 0) dc.add(hash2(r.i, s + 5) < .5 ? 7 : 6, x, z, tx * s, tz * s, hash2(r.i, s + 5) < .5 ? .8 : 1.9, 2.6, 0, .06); }
  }
}
export function along(r, d) { d = clamp(d, 0, r.len); let i = 1; while (i < r.L.length - 1 && r.L[i] < d) i++; const a = r.p[i - 1], b = r.p[i], l = r.L[i] - r.L[i - 1] || 1, t = (d - r.L[i - 1]) / l; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
export function nearestRoad(x, z, ok = r => r.car) { let bd = 1e9, br = null, bt = 0; for (const r of W.roads) { if (!ok(r)) continue; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = (a[0] + dx * t - x) ** 2 + (a[1] + dz * t - z) ** 2; if (d < bd) { bd = d; br = r; bt = r.L[i - 1] + t * (r.L[i] - r.L[i - 1]); } } } return { r: br, t: bt, d: Math.sqrt(bd) }; }
