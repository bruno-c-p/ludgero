// Poses em quadros-chave feitas à mão: cair de costas ou de frente, levantar, nadar e brigar. Os índices de `a` são os de pose() em chars.js.
import { clamp, lerp, sstep } from './core.js';
const { sin, cos, PI, max, min, abs } = Math, PI2 = PI * 2;
// quadro: [tempo, altura do quadril, z do quadril, inclinação, coluna, cabeça, giro da cabeça, pé esq z,y,ponta, pé dir z,y,ponta, braço esq x,abre,cotovelo, braço dir x,abre,cotovelo, mão esq no chão (peso,x,z), mão dir (peso,x,z)]
const COSTAS = [
  [0, .93, 0, 0, .05, 0, 0, .02, 0, 0, .02, 0, 0, -.15, .15, .3, -.15, .15, .3, 0, .3, -.5, 0, .3, -.5],
  [.15, .78, -.13, -.12, .42, .25, 0, .06, 0, 0, -.02, 0, .05, -1.0, .45, .7, -.8, .55, .6, 0, .3, -.6, 0, .3, -.6],
  [.33, .40, -.42, -.42, .50, .30, 0, .12, .02, -.1, .16, 0, 0, .35, .5, .35, .25, .7, .3, .5, .34, -.80, .4, .38, -.76],
  [.50, .125, -.56, -.95, .40, .35, 0, .17, .20, -.5, .26, .30, -.6, .1, .8, .4, .0, 1.0, .4, .6, .42, -.92, .5, .46, -.88],
  [.68, .11, -.60, -1.46, .06, -.08, .15, .14, .12, -.5, .24, .16, -.7, -.35, 1.15, .45, -.2, 1.3, .3, 0, .5, -1, 0, .5, -1],
  [.95, .11, -.60, -1.50, 0, .08, .45, -.04, 0, 0, .24, .01, -.85, -.15, .85, .75, -.1, 1.05, .35, 0, .5, -1, 0, .5, -1]];
const FRENTE = [
  COSTAS[0],
  [.15, .78, .10, .22, .34, -.1, 0, -.04, .02, .2, .04, 0, .05, -1.0, .35, .6, -.8, .45, .7, 0, .24, .8, 0, .24, .8],
  [.33, .47, .26, .55, .25, -.35, 0, -.17, .03, .9, -.10, .03, .8, -1.5, .3, .5, -1.4, .35, .5, .6, .24, .86, .5, .26, .84],
  [.52, .19, .34, 1.25, .08, -.45, 0, -.47, .03, 1.4, -.42, .05, 1.35, -1.7, .4, .9, -1.6, .4, .9, 1, .27, .84, 1, .28, .82],
  [.70, .115, .36, 1.52, 0, -.12, .5, -.45, .10, 1.7, -.44, .05, 1.6, -1.9, .7, 1.0, -1.5, .6, 1.1, .8, .36, .90, .8, .34, .80],
  [.95, .115, .36, 1.54, 0, .02, 1.0, -.46, .02, 1.6, -.44, .01, 1.55, -2.0, .8, 1.1, -1.2, .6, 1.3, .8, .38, .95, .8, .36, .74]];
const SOBE_C = [
  [0, ...COSTAS[5].slice(1)],
  [.30, .12, -.57, -.80, .62, .35, .1, -.10, 0, 0, .06, 0, -.1, .3, .45, .4, -.7, .3, .5, .7, .36, -.92, 0, .3, -.6],
  [.58, .24, -.42, -.10, .72, .10, 0, -.06, 0, 0, .04, 0, 0, .3, .5, .25, -.9, .2, .4, 1, .36, -.62, 0, .3, -.4],
  [.86, .50, -.20, .50, .55, -.35, 0, -.05, .01, .15, .06, 0, 0, -.2, .3, .3, -.65, .12, .45, .3, .36, -.40, 0, .3, -.3],
  [1.12, .80, -.05, .28, .24, -.25, 0, -.01, 0, 0, .04, 0, 0, -.2, .15, .35, -.3, .12, .4, 0, .3, -.3, 0, .3, -.3],
  [1.35, .93, 0, .02, .05, 0, 0, .02, 0, 0, .02, 0, 0, 0, .1, .2, 0, .1, .2, 0, .3, -.3, 0, .3, -.3]];
const SOBE_F = [
  [0, ...FRENTE[5].slice(1)],
  [.30, .30, .24, 1.05, .16, -.45, .1, -.36, .02, 1.3, -.34, .02, 1.3, -1.3, .3, .5, -1.3, .3, .5, 1, .25, .78, 1, .25, .76],
  [.60, .48, .06, .62, .40, -.35, 0, .12, .02, 0, -.34, .02, 1.0, -.7, .2, .5, -1.0, .2, .3, 0, .2, .6, .8, .24, .56],
  [.88, .64, -.02, .42, .40, -.35, 0, .13, 0, 0, -.22, .02, .7, -.6, .15, .5, -.3, .2, .4, 0, .2, .5, 0, .24, .5],
  [1.12, .82, .0, .22, .22, -.2, 0, .08, 0, 0, -.12, .01, .3, -.25, .12, .4, -.15, .12, .35, 0, .2, .5, 0, .24, .5],
  [1.35, .93, 0, .02, .05, 0, 0, .02, 0, 0, .02, 0, 0, 0, .1, .2, 0, .1, .2, 0, .2, .5, 0, .24, .5]];
export const LEVANTA = 1.35; const K = new Float32Array(25);
// curva que passa pelos quadros sem parar em cada um
function quadro(L, t) {
  const n = L.length - 1; if (t >= L[n][0]) { for (let i = 0; i < 25; i++) K[i] = L[n][i]; return K; } let j = 0; while (j < n - 1 && t >= L[j + 1][0]) j++; const A = L[j], B = L[j + 1], P = L[j - 1], Q = L[j + 2], h = B[0] - A[0], u = clamp((t - A[0]) / h), u2 = u * u, u3 = u2 * u;
  for (let i = 1; i < 25; i++) { const d = (B[i] - A[i]) / h, e = P ? (A[i] - P[i]) / (A[0] - P[0]) : 0, f = Q ? (Q[i] - B[i]) / (Q[0] - B[0]) : 0, m = e * d > 0 ? 2 * e * d / (e + d) : 0, l = f * d > 0 ? 2 * f * d / (f + d) : 0; K[i] = (2 * u3 - 3 * u2 + 1) * A[i] + (u3 - 2 * u2 + u) * h * m + (3 * u2 - 2 * u3) * B[i] + (u3 - u2) * h * l; } return K;
}
function solta(a, k, L, ik, m) { // quadro -> parâmetros da pose e alvo das mãos
  const H0 = L.h + L.a + L.b, e = H0 / .95, H = k[1] * e; a[35] = 1; a[0] = H - H0; a[32] = k[2] * e; a[1] = k[3]; a[4] = k[4]; a[7] = k[5]; a[8] = k[6]; const p = (i, z, y, f) => ik(a, i, (z - k[2]) * e, y * e + L.h * (.55 + .45 * cos(min(1.4, abs(f)))) + sin(max(0, f)) * .10 - H, f, L); p(17, k[7], k[8], k[9]); p(21, k[10], k[11], k[12]); a[18] = .10; a[22] = .13; a[27] = -max(0, k[9]) * .35; a[28] = -max(0, k[12]) * .35;
  a[9] = k[13]; a[10] = k[14]; a[12] = k[15]; a[13] = k[16]; a[14] = k[17]; a[16] = k[18]; a[29] = a[30] = .12; for (let i = 0; i < 2; i++) { m[i][0] = clamp(k[19 + i * 3]); m[i][1] = (i ? -1 : 1) * k[20 + i * 3] * e; m[i][2] = .035; m[i][3] = k[21 + i * 3] * e; }
}
// q: 0..1 sorteado por pessoa, para ninguém cair igual
export function poseCai(a, t, frente, q, L, ik, m) { solta(a, quadro(frente ? FRENTE : COSTAS, t), L, ik, m); const w = sstep(.45, .95, t); a[18] += w * q * .22; a[22] += w * (1 - q) * .22; if (!frente) { a[14] += w * (q - .5) * .5; a[8] *= q < .5 ? -1 : 1; } a[3] = sin(min(1, t / .6) * PI) * (q - .5) * .5; }
export function poseLevanta(a, t, frente, q, L, ik, m) { solta(a, quadro(frente ? SOBE_F : SOBE_C, t), L, ik, m); const w = 1 - sstep(0, .4, t); a[18] += w * q * .22; a[22] += w * (1 - q) * .22; if (!frente) { a[14] += w * (q - .5) * .5; a[8] *= q < .5 ? -1 : 1; } }

// ---------- nado ----------
// f: fase (uma volta = duas braçadas). n: 0 parado boiando em pé, 1 nadando crawl. A origem do corpo fica 1,42 m abaixo da água
const B = new Float32Array(39);
function braco(a, x, z, e, cl, f) { // puxa por baixo da água em 60% do tempo e volta por cima
  const u = f - Math.floor(f); if (u < .60) { const p = u / .60, s = p * p * (3 - 2 * p); a[x] = lerp(-PI, .25, s); a[z] = .10 + sin(PI * p) * .22; a[e] = .08 + sin(PI * p) * 1.15; a[cl] = 0; } else { const p = (u - .60) / .40, s = p * p * (3 - 2 * p); a[x] = lerp(.25, PI, s); a[z] = .10 + sin(PI * p) * .55; a[e] = .08 + sin(PI * p) * 1.35; a[cl] = .30 * s; }
}
export function poseNada(a, f, n, T, k, L) {
  const H0 = L.h + L.a + L.b;
  if (n < 1) { // em pé: mãos varrendo a água, pernas em tesoura
    const w = T * 3.1 + k, s = sin(w), c = cos(w); a[0] = s * .022 - .02; a[1] = .20; a[4] = .10; a[7] = -.22; a[9] = a[13] = -.95 + c * .10; a[10] = .62 + s * .34; a[14] = .62 + s * .34; a[12] = a[16] = .70 - c * .16; a[33] = a[34] = s * .35; a[17] = -.62 + sin(w * .8) * .42; a[21] = -.62 - sin(w * .8) * .42; a[19] = .85 + cos(w * .8) * .40; a[23] = .85 - cos(w * .8) * .40; a[18] = a[22] = .20; a[20] = a[24] = .55; a[29] = a[30] = -.1; B.set(a);
  }
  if (n > 0) {
    a.fill(0); const r = sin(f * PI2), h = f * PI2 * 3; a[0] = 1.42 - .17 - H0; a[1] = 1.38; a[3] = r * .46; a[5] = -r * .12; a[4] = -.05; braco(a, 9, 10, 12, 25, f + .05); braco(a, 13, 14, 16, 26, f + .55);
    const v = f * .5 - Math.floor(f * .5), resp = sstep(.30, .42, v) * (1 - sstep(.55, .68, v)); a[7] = -.55 + resp * .25; a[8] = -r * .46 * (1 - resp) + resp * .95; // olha para a frente e respira a cada duas voltas
    a[17] = sin(h) * .17 - .13; a[21] = -sin(h) * .17 - .13; a[19] = .10 + max(0, -cos(h)) * .22; a[23] = .10 + max(0, cos(h)) * .22; a[18] = a[22] = .05; a[20] = a[24] = 1.0; a[27] = a[28] = -.1; a[29] = a[30] = -.15;
    if (n < 1) for (let i = 0; i < 39; i++) a[i] = lerp(B[i], a[i], n);
  }
}

// ---------- soco ----------
// t: 0..1 do golpe; esq: qual braço. Devolve quanto o braço está esticado
export function poseBriga(a, t, esq, T) { // guarda fechada; o golpe sai do quadril e volta para a guarda
  const vai = t >= 1 ? 0 : t < .36 ? sstep(.06, .36, t) : 1 - sstep(.44, .98, t), arma = t >= 1 ? 0 : sin(PI * clamp(t / .16)) * (t < .16 ? 1 : 0), l = esq ? -1 : 1, b = sin(T * 5.2) * .02; a[4] = .16 + vai * .10 + b; a[5] = l * (vai * .62 - arma * .22) - (1 - vai) * .10; a[7] = -.12 - vai * .06; a[8] = -a[5] * .85; a[25] = a[26] = .10;
  a[9] = -.98 + b; a[10] = .05; a[11] = -.28; a[12] = 2.05; a[13] = -.85 - b; a[14] = .05; a[15] = -.28; a[16] = 2.25; a[29] = a[30] = 1.1; const o = esq ? 0 : 1; a[25 + o] += vai * .16; a[9 + o * 4] += arma * .35; return vai;
}
