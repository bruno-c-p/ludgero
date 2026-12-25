// Corpo de quem anda: um cilindro que bate na malha desenhada (paredes, muretas, telhados, bancos), nos sólidos simples, nas árvores e nos veículos.
// Regra única: nenhuma posição é aceita com o corpo dentro de algo. Ou fica em cima, ou escorrega, ou para.
// Malha que sai da cena: semCorpo(malha).
// Malha nova na cena que deva segurar gente: maciça(malha), ou maciça(geometria, matriz) para cada cópia de peça repetida.
import { THREE, clamp } from './core.js'; import { W, H, surf, ground, collide, near, inside } from './world.js'; import { G } from './veh.js'; import { quadro, bate, pisa, saida } from './cacamba.js';
export const RAIO = .3, ALTO = 1.75, DEGRAU = .42, PE = .16; // DEGRAU: o que se sobe andando; PE: raio do apoio do pé
const CEL = 2, QUADRA = 64, FOLGA = .012, EMPURRA = .45;

// ---------- malhas ----------
const quadras = new Map(), chave = (i, j) => (i + 32768) * 65536 + j + 32768, B3 = new THREE.Box3(), P3 = new THREE.Vector3();
export function maciça(o, m) {
  const g = o.isMesh ? o.geometry : o; if (o.isMesh) { o.updateWorldMatrix(true, false); m = o.matrixWorld; } if (!g.attributes.position?.count) return;
  if (!g.boundingBox) g.computeBoundingBox(); const b = B3.copy(g.boundingBox).applyMatrix4(m), e = { a: g.attributes.position, ix: g.index?.array, m: m.clone(), x0: b.min.x, y0: b.min.y, z0: b.min.z, x1: b.max.x, y1: b.max.y, z1: b.max.z, cel: null, i: 0, visto: 0 };
  for (let i = Math.floor(e.x0 / QUADRA); i <= Math.floor(e.x1 / QUADRA); i++) for (let j = Math.floor(e.z0 / QUADRA); j <= Math.floor(e.z1 / QUADRA); j++) { const k = chave(i, j), l = quadras.get(k); l ? l.push(e) : quadras.set(k, [e]); }
  if (o.isMesh) o.corpo = e; return e; // e.off = 1: saiu do lugar (lixeira derrubada), não segura ninguém
}
export function semCorpo(o) { const e = o.corpo; if (!e) return; o.corpo = null; prontas.delete(e); for (let i = Math.floor(e.x0 / QUADRA); i <= Math.floor(e.x1 / QUADRA); i++) for (let j = Math.floor(e.z0 / QUADRA); j <= Math.floor(e.z1 / QUADRA); j++) { const l = quadras.get(chave(i, j)), k = l ? l.indexOf(e) : -1; if (k >= 0) l.splice(k, 1); } }
// separa os triângulos por célula de 2 m; n limita quantos por vez, para não engasgar o quadro
const prontas = new Set();
function indexa(e, n = 1e9) {
  const ix = e.ix, fim = (ix ? ix.length : e.a.count) / 3; if (!e.cel) {
    e.cel = new Map(); prontas.add(e); const a = e.a, M = e.m.elements; let id = 1; for (let i = 0; i < 16; i++) if (Math.abs(M[i] - (i % 5 ? 0 : 1)) > 1e-9) id = 0;
    if (id && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) e.p = a.array; else { e.p = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) P3.fromBufferAttribute(a, i).applyMatrix4(e.m).toArray(e.p, i * 3); }
  }
  const p = e.p, ate = Math.min(fim, e.i + n); for (let t = e.i; t < ate; t++) {
    const a = (ix ? ix[t * 3] : t * 3) * 3, b = (ix ? ix[t * 3 + 1] : t * 3 + 1) * 3, c = (ix ? ix[t * 3 + 2] : t * 3 + 2) * 3;
    const i0 = Math.floor(Math.min(p[a], p[b], p[c]) / CEL), i1 = Math.floor(Math.max(p[a], p[b], p[c]) / CEL), j0 = Math.floor(Math.min(p[a + 2], p[b + 2], p[c + 2]) / CEL), j1 = Math.floor(Math.max(p[a + 2], p[b + 2], p[c + 2]) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = chave(i, j), l = e.cel.get(k); l ? l.push(a, b, c) : e.cel.set(k, [a, b, c]); }
  } e.i = ate; return (e.ok = ate >= fim);
}
// adianta as malhas em volta (umas 6 mil faces por passo) e solta as que ficaram longe
let vez = 0;
export function prepara(x, z) {
  vez++; const i = Math.floor(x / QUADRA), j = Math.floor(z / QUADRA); let n = 6000; for (let a = -1; a < 2 && n > 0; a++) for (let b = -1; b < 2 && n > 0; b++) { const l = quadras.get(chave(i + a, j + b)); if (l) for (const e of l) { e.visto = vez; if (e.ok || x < e.x0 - 45 || x > e.x1 + 45 || z < e.z0 - 45 || z > e.z1 + 45) continue; const k = e.i; indexa(e, n); n -= e.i - k + 50; if (n <= 0) break; } }
  if (vez % 600 === 0) for (const e of prontas) if (vez - e.visto > 1800) { prontas.delete(e); e.cel = e.p = null; e.i = e.ok = 0; }
}
// ---------- o que está em volta do corpo ----------
const T = [], NADA = []; let junto = 0, nT = 0, caixas = [], troncos = [], quem = null, soVer = 0; /* bicicleta de morador só barra o jogador; quem pedala não esbarra na própria */ // T: triângulos (9 números, normal y e normal no chão)
function junta(x, z, r, y0, y1) {
  nT = 0; junto++; const a0 = Math.floor((x - r) / QUADRA), a1 = Math.floor((x + r) / QUADRA), b0 = Math.floor((z - r) / QUADRA), b1 = Math.floor((z + r) / QUADRA);
  for (let A = a0; A <= a1; A++) for (let B = b0; B <= b1; B++) { const lista = quadras.get(chave(A, B)); if (lista) for (let n = 0; n < lista.length; n++) {
    const e = lista[n]; if (e.junto === junto) continue; e.junto = junto; // a mesma peça aparece em mais de uma quadra
    if (e.off || x + r < e.x0 || x - r > e.x1 || z + r < e.z0 || z - r > e.z1 || y1 < e.y0 || y0 > e.y1) continue; if (!e.ok) indexa(e); e.visto = vez; const p = e.p, i0 = Math.floor((x - r) / CEL), j0 = Math.floor((z - r) / CEL), i1 = Math.floor((x + r) / CEL), j1 = Math.floor((z + r) / CEL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const l = e.cel.get(chave(i, j)); if (l) for (let k = 0; k < l.length; k += 3) {
      const a = l[k], b = l[k + 1], c = l[k + 2], ya = p[a + 1], yb = p[b + 1], yc = p[c + 1]; if (ya > y1 && yb > y1 && yc > y1 || ya < y0 && yb < y0 && yc < y0) continue; const xa = p[a], xb = p[b], xc = p[c]; if (xa > x + r && xb > x + r && xc > x + r || xa < x - r && xb < x - r && xc < x - r) continue; const za = p[a + 2], zb = p[b + 2], zc = p[c + 2]; if (za > z + r && zb > z + r && zc > z + r || za < z - r && zb < z - r && zc < z - r) continue;
      const mi = Math.min(xa, xb, xc), mj = Math.min(za, zb, zc); if (Math.max(i0, Math.floor(mi / CEL)) !== i || Math.max(j0, Math.floor(mj / CEL)) !== j) continue; // uma vez só, na primeira célula
      const nx = (yb - ya) * (zc - za) - (zb - za) * (yc - ya), ny = (zb - za) * (xc - xa) - (xb - xa) * (zc - za), nz = (xb - xa) * (yc - ya) - (yb - ya) * (xc - xa), L = Math.hypot(nx, ny, nz); if (L < 1e-9) continue;
      const t = T[nT++] ||= new Float64Array(14); t[0] = xa; t[1] = ya; t[2] = za; t[3] = xb; t[4] = yb; t[5] = zb; t[6] = xc; t[7] = yc; t[8] = zc; t[9] = nx / L; t[10] = ny / L; t[11] = nz / L; t[12] = Math.min(ya, yb, yc); t[13] = Math.max(ya, yb, yc);
    } }
  } }
  caixas.length = 0; perto(G.cars, x, z, r); if (!soVer) perto(G.bicis, x, z, r); for (const v of caixas) if (v.S?.cacamba) quadro(v); troncos = surf(x, z) === 0 && G.veg ? G.veg.treesNear(x, z, r) : NADA;
}
function perto(L, x, z, r) { for (let i = 0; i < L.length; i++) { const v = L[i], d = v.hz + r + 1; if (v !== quem && !v.gone && Math.abs(v.x - x) < d && Math.abs(v.z - z) < d) caixas.push(v); } }
// ponto do polígono (no plano do chão) mais perto de (x, z); cx, cz, cd saem por aqui
let cx = 0, cz = 0, cd = 0; const PG = new Float64Array(24), PQ = new Float64Array(24);
function maisPerto(P, n, x, z) {
  let pos = 0, neg = 0, bd = 1e18, area = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P[j * 3], az = P[j * 3 + 2], ex = P[i * 3] - ax, ez = P[i * 3 + 2] - az, wx = x - ax, wz = z - az, k = ex * wz - ez * wx; if (k > 0) pos++; else if (k < 0) neg++; area += ax * P[i * 3 + 2] - P[i * 3] * az; const l = ex * ex + ez * ez, t = l > 1e-14 ? clamp((wx * ex + wz * ez) / l) : 0, qx = ax + ex * t, qz = az + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2; if (d < bd) { bd = d; cx = qx; cz = qz; } }
  cd = Math.sqrt(bd); return !(pos && neg) && Math.abs(area) > 1e-7; // está em cima do polígono
}
function corta(t, y0, y1) { // pedaço do triângulo entre duas alturas, em PG
  if (t[12] >= y0 && t[13] <= y1) { for (let i = 0; i < 9; i++) PG[i] = t[i]; return 3; } let n = 0, m = 0; for (let i = 0; i < 3; i++) { const a = i * 3, b = (i + 1) % 3 * 3, da = t[a + 1] - y0, db = t[b + 1] - y0; if (da >= 0) { PQ[n++] = t[a]; PQ[n++] = t[a + 1]; PQ[n++] = t[a + 2]; } if (da * db < 0) { const k = da / (da - db); for (let q = 0; q < 3; q++) PQ[n++] = t[a + q] + (t[b + q] - t[a + q]) * k; } }
  n /= 3; for (let i = 0; i < n; i++) { const a = i * 3, b = (i + 1) % n * 3, da = y1 - PQ[a + 1], db = y1 - PQ[b + 1]; if (da >= 0) { PG[m++] = PQ[a]; PG[m++] = PQ[a + 1]; PG[m++] = PQ[a + 2]; } if (da * db < 0) { const k = da / (da - db); for (let q = 0; q < 3; q++) PG[m++] = PQ[a + q] + (PQ[b + q] - PQ[a + q]) * k; } } return m / 3;
}
// invasão mais funda do cilindro: fundo, e para onde sair em nx, nz
let nx = 0, nz = 0;
function invade(x, z, y, r) {
  let f = 0; const y0 = y + DEGRAU, y1 = y + ALTO; for (let i = 0; i < nT; i++) {
    const t = T[i]; if (t[13] <= y0 || t[12] >= y1) continue; const n = corta(t, y0, y1); if (n < 2) continue; const em = maisPerto(PG, n, x, z), d = em ? 0 : cd; if (r - d <= f) continue; f = r - d;
    if (d > 1e-4) { nx = (x - cx) / d; nz = (z - cz) / d; } else { let a = t[9], b = t[11], l = Math.hypot(a, b); if (l < .05) { a = x - cx; b = z - cz; l = Math.hypot(a, b) || 1; if (em) { a = -a; b = -b; f = r + cd; } } nx = a / l; nz = b / l; }
  }
  const s = collide(x, z, r, y + DEGRAU - .35, y1, y); if (s && s[2] > f) { f = s[2]; nx = s[0]; nz = s[1]; }
  for (const t of troncos) { const X = x - t[0], Z = z - t[2], D = Math.hypot(X, Z) || .01, p = r + .2 * t[4] - D; if (p > f && y < t[1] + 6) { f = p; nx = X / D; nz = Z / D; } }
  for (const v of caixas) { if (v.S?.cacamba) { if (bate(v, x, z, y, r, DEGRAU, ALTO, f)) { f = saida.f; nx = saida.x; nz = saida.z; } continue; } if (v.y + v.m.h <= y0 || v.y + .15 >= y1) continue; const a = Math.sin(v.yaw), b = Math.cos(v.yaw), X = x - v.x, Z = z - v.z, fo = X * a + Z * b, la = X * b - Z * a, ex = v.hx + r - Math.abs(la), ey = v.hz + r - Math.abs(fo); if (ex <= 0 || ey <= 0) continue; const p = Math.min(ex, ey); if (p <= f) continue; f = p; const q = Math.sign(ex < ey ? la : fo) || 1; if (ex < ey) { nx = b * q; nz = -a * q; } else { nx = a * q; nz = b * q; } }
  return f;
}
// empurra para fora de tudo; o resultado fica em lx, lz. Devolve se ficou livre
let lx = 0, lz = 0;
function solta(x, z, y, max = EMPURRA) { const x0 = x, z0 = z; for (let i = 0; i < 9; i++) { const f = invade(x, z, y, RAIO); if (f <= FOLGA) { lx = x; lz = z; return true; } x += nx * (f + .002); z += nz * (f + .002); if (Math.hypot(x - x0, z - z0) > max) return false; } return false; }

// ---------- piso ----------
// o mais alto debaixo do pé que dá para pisar sem passar de y + DEGRAU
function apoio(x, z, y) {
  const lim = y + DEGRAU + .001; let g = ground(x, z, y + DEGRAU - 1.3, true), malha = -1e9; for (let i = 0; i < nT; i++) {
    const t = T[i]; if (t[12] > lim || t[13] <= g) continue; const ch = Math.abs(t[10]); for (let k = 0; k < 9; k++) PG[k] = t[k]; const em = maisPerto(PG, 3, x, z); if (!em && cd > PE) continue; let h;
    if (ch > .5) { const pl = (a, b) => t[1] - (t[9] * (a - t[0]) + t[11] * (b - t[2])) / t[10]; h = pl(x, z); if (!em) h = Math.min(h, pl(cx, cz)); h = Math.min(h, t[13]); }
    else { const n = corta(t, lim - 9, lim + .3); h = -1e9; for (let k = 0, j = n - 1; k < n; j = k++) { const ax = PG[j * 3], ay = PG[j * 3 + 1], az = PG[j * 3 + 2], ex = PG[k * 3] - ax, ey = PG[k * 3 + 1] - ay, ez = PG[k * 3 + 2] - az, A = ex * ex + ez * ez, Bq = (ax - x) * ex + (az - z) * ez, C = (ax - x) ** 2 + (az - z) ** 2 - PE * PE; let t0 = 0, t1 = 1; if (A < 1e-12) { if (C > 0) continue; } else { const D = Bq * Bq - A * C; if (D < 0) continue; const s = Math.sqrt(D); t0 = Math.max(0, (-Bq - s) / A); t1 = Math.min(1, (-Bq + s) / A); if (t0 > t1) continue; } h = Math.max(h, ay + ey * t0, ay + ey * t1); } if (h > lim) continue; }
    if (h <= lim && h > malha) malha = h;
  }
  if (malha > g) g = malha; for (const s of near(x, z)) if (s.top !== undefined && !s.tree && !s.pole && inside(s, x, z)) { let t = s.top; if (s.rh) t += s.rh * clamp(1 - Math.abs(-(x - s.x) * s.s + (z - s.z) * s.c) / s.hz); if (t <= lim && t > g && malha < t - 1.7) g = t; } // telhado sem malha
  for (const v of caixas) { if (v.morador) continue; if (v.S?.cacamba) { const t = pisa(v, x, z, lim); if (t > g) { sobreY = g = t; sobre = v; } continue; } const a = Math.sin(v.yaw), b = Math.cos(v.yaw), X = x - v.x, Z = z - v.z, t = v.y + v.m.h; if (t <= lim && t > g && Math.abs(X * b - Z * a) < v.hx + .1 && Math.abs(X * a + Z * b) < v.hz * .6) { sobreY = g = t; sobre = v; } }
  return g;
}
let sobre = null, sobreY = 0;
export function piso(x, z, y) { soVer = 1; junta(x, z, .4, y - 3, y + 2); soVer = 0; return apoio(x, z, y); }
// faces desenhadas e árvores em volta de um ponto, para o corpo mole (queda.js). Valem até a próxima consulta
const VOLTA = { T, n: 0, troncos }; export function faces(x, y, z, r) { soVer = 1; junta(x, z, r, y - r, y + r); soVer = 0; VOLTA.n = nT; VOLTA.troncos = troncos; return VOLTA; }
// piso desenhado embaixo da roda (pátio, entrada de garagem, calçada de quadra), até a altura lim. Só malha já separada em células, para o carro nunca travar o quadro; pronto() diz se já dá
const emVolta = (x, z) => quadras.get(chave(Math.floor(x / QUADRA), Math.floor(z / QUADRA))) || [], cobre = (e, x, z) => !e.off && x > e.x0 && x < e.x1 && z > e.z0 && z < e.z1;
G.pronto = (x, z) => emVolta(x, z).every(e => e.ok || !cobre(e, x, z));
G.roda = (x, z, g, lim) => {
  const k0 = chave(Math.floor(x / CEL), Math.floor(z / CEL)); for (const e of emVolta(x, z)) { if (!e.ok || !cobre(e, x, z) || e.y0 > lim || e.y1 < g) continue; e.visto = vez; const l = e.cel.get(k0), p = e.p; if (l) for (let k = 0; k < l.length; k += 3) {
    const a = l[k], b = l[k + 1], c = l[k + 2], ax = p[a], az = p[a + 2], ux = p[b] - ax, uz = p[b + 2] - az, vx = p[c] - ax, vz = p[c + 2] - az, D = ux * vz - uz * vx; if (Math.abs(D) < 1e-6) continue; const s = ((x - ax) * vz - (z - az) * vx) / D, t = ((z - az) * ux - (x - ax) * uz) / D; if (s < 0 || t < 0 || s + t > 1) continue;
    const uy = p[b + 1] - p[a + 1], vy = p[c + 1] - p[a + 1], h = p[a + 1] + uy * s + vy * t; if (h <= g || h > lim) continue; if (Math.hypot(uy * vz - uz * vy, uy * vx - ux * vy) > Math.abs(D) * .6) continue; g = h; } } // mais de 31 graus não é piso
  return g; };
export function livre(x, z, y, v) { quem = v || null; junta(x, z, .6, y - .5, y + 2); quem = null; return invade(x, z, y, RAIO) <= FOLGA; }
// ajeita só o desenho de quem chega pronto pela rede: devolve [x, z] fora da parede, ou null se já está bem
export function fora(x, z, y) { soVer = 1; junta(x, z, .9, y - .2, y + 2); soVer = 0; if (invade(x, z, y, RAIO) <= .03) return null; return solta(x, z, y, .5) ? [lx, lz] : null; }

// ---------- movimento ----------
function tenta(p, x, z, chao) { // vai para (x, z), subindo ou descendo degrau
  if (!solta(x, z, p.y)) return false; let X = lx, Z = lz, y = p.y; if (chao) { const g = apoio(X, Z, y); if (g > y || y - g < DEGRAU) y = g; if (y !== p.y) { if (!solta(X, Z, y, .3)) return false; X = lx; Z = lz; const h = apoio(X, Z, y); if (h > y + .001) { if (invade(X, Z, h, RAIO) > FOLGA) return false; y = h; } } }
  else { const g = apoio(X, Z, y); if (g > y) { if (invade(X, Z, g, RAIO) > FOLGA) return false; y = g; } }
  if ((X - p.x) * (x - p.x) + (Z - p.z) * (z - p.z) < 1e-7) return false; // recuar é o começo do tremor no canto
  p.x = X; p.z = Z; p.y = y; return true;
}
// preso dentro de algo (nasceu ali, um carro parou em cima): procura o lugar livre mais perto
function desprende(p) { junta(p.x, p.z, 4.5, p.y - 3, p.y + 5); for (const dy of [0, .5, 1.2]) for (let r = 0; r < 4; r += .25) for (let a = 0; a < (r ? 12 : 1); a++) { const x = p.x + Math.cos(a * .5236) * r, z = p.z + Math.sin(a * .5236) * r; if (!solta(x, z, p.y + dy, .3)) continue; const X = lx, Z = lz, g = Math.max(p.y + dy, apoio(X, Z, p.y + dy)); if (invade(X, Z, g, RAIO) <= FOLGA) { p.x = X; p.z = Z; p.y = g; return true; } } return false; }
// p tem x, y, z, vx, vy, vz. Devolve { chao, piso, bateu: velocidade perdida na parede, queda: vy ao pousar, sobre: veículo debaixo do pé }
const R = { chao: false, piso: 0, bateu: 0, queda: 0, sobre: null };
export function anda(p, dt, o = {}) {
  const noChao = o.chao && !o.nada; // quem nada não desce com o fundo
  const dx = p.vx * dt, dz = p.vz * dt, L = Math.hypot(dx, dz), dy = o.nada ? 0 : p.vy * dt; prepara(p.x, p.z); sobre = null; R.bateu = R.queda = 0; const fundo = o.chao || o.nada ? 1 : 15, r = RAIO + L + .5; junta(p.x, p.z, r, p.y + Math.min(0, dy) - fundo, p.y + Math.max(0, dy) + ALTO + .9);
  if (invade(p.x, p.z, p.y, RAIO) > FOLGA) { if (solta(p.x, p.z, p.y)) { p.x = lx; p.z = lz; } else if (desprende(p)) junta(p.x, p.z, r, p.y + Math.min(0, dy) - fundo, p.y + Math.max(0, dy) + ALTO + .9); }
  const x0 = p.x, z0 = p.z, n = Math.max(1, Math.ceil(L / .12)), sx = dx / n, sz = dz / n; for (let i = 0; i < n && L > 1e-6; i++) {
    if (tenta(p, p.x + sx, p.z + sz, noChao)) continue; let ok = 0; for (const a of [.5, -.5, 1, -1, 1.4, -1.4]) { const c = Math.cos(a), s = Math.sin(a); if (tenta(p, p.x + (sx * c - sz * s) * c, p.z + (sx * s + sz * c) * c, noChao)) { ok = 1; break; } } if (!ok) break; // quina: procura por onde escorregar
  }
  if (L > 1e-6) { const v = L / dt; let ax = (p.x - x0) / dt, az = (p.z - z0) / dt; const a = Math.hypot(ax, az); if (a > v) { ax *= v / a; az *= v / a; } const f = (ax * dx + az * dz) / L; if (f < v * .97) { R.bateu = v - f; if (f < 0) ax = az = 0; p.vx = ax; p.vz = az; } }
  if (o.nada) { R.chao = false; R.piso = apoio(p.x, p.z, p.y); return R; }
  // altura
  let chao = false; const m = Math.max(1, Math.ceil(Math.abs(dy) / .2)); for (let i = 0; i < m; i++) {
    const y = p.y + dy / m; if (dy > 0) { if (!solta(p.x, p.z, y, .12)) { p.vy = 0; break; } p.x = lx; p.z = lz; p.y = y; continue; } // cabeça no teto
    const g = apoio(p.x, p.z, p.y); if (y <= g || o.chao && p.vy > -3 && y - g < DEGRAU && invade(p.x, p.z, g, RAIO) <= FOLGA) { if (g <= p.y || invade(p.x, p.z, g, RAIO) <= FOLGA) p.y = g; chao = true; break; }
    if (!solta(p.x, p.z, y, .35)) { chao = true; break; } p.x = lx; p.z = lz; p.y = y; { const h = apoio(lx, lz, y); if (h > y && invade(lx, lz, h, RAIO) <= FOLGA) { p.y = h; chao = true; break; } } // vão estreito demais para o corpo: fica apoiado na borda
  }
  const t = H(p.x, p.z); if (p.y < t - .02) { p.y = ground(p.x, p.z, p.y, true); chao = true; } if (chao) { R.queda = p.vy; p.vy = 0; }
  R.chao = chao; R.sobre = null; if (chao) { R.piso = p.y; sobre = null; apoio(p.x, p.z, p.y); if (sobre && Math.abs(sobreY - p.y) < .05) R.sobre = sobre; } else R.piso = Math.max(apoio(p.x, p.z, p.y), -1e9); return R;
}

// ---------- câmera ----------
// Quanto do caminho de (a) até (b) está limpo, de 0 a 1. Cinco raios formam um tubo: coisa fina (poste, fio, haste) não corta a vista, parede, painel e telhado sim.
const RA = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], tr = new Float64Array(5), LT = [], VISTO = new Set(); const LARGO = .2;
export function vista(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < .05) return 1; const h = Math.hypot(dx, dz) || 1e-6, ux = dz / h * LARGO, uz = -dx / h * LARGO, vx = -dx * dy / (h * L) * LARGO, vy = h / L * LARGO, vz = -dz * dy / (h * L) * LARGO; tr.fill(1);
  const f = LARGO + .05, x0 = Math.min(ax, bx) - f, x1 = Math.max(ax, bx) + f, y0 = Math.min(ay, by) - f, y1 = Math.max(ay, by) + f, z0 = Math.min(az, bz) - f, z1 = Math.max(az, bz) + f; VISTO.clear();
  for (let i = Math.floor(x0 / QUADRA); i <= Math.floor(x1 / QUADRA); i++) for (let j = Math.floor(z0 / QUADRA); j <= Math.floor(z1 / QUADRA); j++) { const l = quadras.get(chave(i, j)); if (l) for (const e of l) if (e.ok && !e.off && !(x1 < e.x0 || x0 > e.x1 || z1 < e.z0 || z0 > e.z1 || y1 < e.y0 || y0 > e.y1)) VISTO.add(e); }
  LT.length = 0; for (let i = Math.floor(x0 / CEL); i <= Math.floor(x1 / CEL); i++) for (let j = Math.floor(z0 / CEL); j <= Math.floor(z1 / CEL); j++) { const mx = (i + .5) * CEL, mz = (j + .5) * CEL, k = clamp(((mx - ax) * dx + (mz - az) * dz) / (h * h)); if ((ax + dx * k - mx) ** 2 + (az + dz * k - mz) ** 2 < (CEL * .71 + f) ** 2) LT.push(chave(i, j)); }
  for (const e of VISTO) { const p = e.p; for (const c of LT) { const l = e.cel.get(c); if (l) for (let k = 0; k < l.length; k += 3) {
    const a = l[k], b = l[k + 1], c = l[k + 2], X = p[a], Y = p[a + 1], Z = p[a + 2], e1x = p[b] - X, e1y = p[b + 1] - Y, e1z = p[b + 2] - Z, e2x = p[c] - X, e2y = p[c + 1] - Y, e2z = p[c + 2] - Z; if (Y > y1 && Y + e1y > y1 && Y + e2y > y1 || Y < y0 && Y + e1y < y0 && Y + e2y < y0) continue;
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x, D = nx * dx + ny * dy + nz * dz; if (Math.abs(D) < 1e-12) continue;
    for (let r = 0; r < 5; r++) { const [u, v] = RA[r], ox = ax + ux * u + vx * v, oy = ay + vy * v, oz = az + uz * u + vz * v, t = (nx * (X - ox) + ny * (Y - oy) + nz * (Z - oz)) / D; if (t < 0 || t >= tr[r]) continue; const qx = ox + dx * t - X, qy = oy + dy * t - Y, qz = oz + dz * t - Z, N = nx * nx + ny * ny + nz * nz, B = ((qy * e2z - qz * e2y) * nx + (qz * e2x - qx * e2z) * ny + (qx * e2y - qy * e2x) * nz) / N, G2 = ((e1y * qz - e1z * qy) * nx + (e1z * qx - e1x * qz) * ny + (e1x * qy - e1y * qx) * nz) / N; if (B >= 0 && G2 >= 0 && B + G2 <= 1) tr[r] = t; } } } }
  let n = 0, m = 1; for (let r = 0; r < 5; r++) if (tr[r] < 1) { n++; m = Math.min(m, tr[r]); } let livreAte = n >= 3 || tr[0] < 1 && n >= 2 ? m : 1; for (let i = 1, q = Math.ceil(L / .5); i <= q; i++) { const t = i / q; if (t >= livreAte) break; if (ay + dy * t < H(ax + dx * t, az + dz * t) + .1) { livreAte = t; break; } } return livreAte;
}
