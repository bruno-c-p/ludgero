// O que faz a pessoa parecer viva por cima da captura: quadril contra ombro, peso trocando de perna, respiração, mãos soltas e olhar.
// As capturas trazem tronco duro e, em algumas, o quadril gira junto com o ombro. Aqui cada clipe é medido uma vez e a diferença até o andar de gente é somada na pose final; os pés não mudam porque passo.js refaz as pernas depois.
import { clamp, lerp, sstep } from './core.js'; import { mul, inv, rot, eixo } from './passo.js';
const { sin, cos, PI, abs, max, min, exp, random: R } = Math, PI2 = PI * 2, G = PI / 180, v4 = () => new Float32Array(4);
export const CANAIS = 5; // giro do quadril, tombo do quadril, giro do ombro, tombo do ombro, quadril de lado (m)
// x: CANAIS+1 séries de n quadros (a última é tornozelo esquerdo menos direito). Guarda a primeira harmônica de cada uma e a fase em que o pé esquerdo está mais à frente
export function mede(x, n) { const h = x.map(s => { let a = 0, b = 0; for (let i = 0; i < n; i++) { a += s[i] * cos(PI2 * i / n); b += s[i] * sin(PI2 * i / n); } return [a * 2 / n, b * 2 / n]; }); return { h: h.slice(0, CANAIS), f: Math.atan2(h[CANAIS][1], h[CANAIS][0]) }; }
// alvo por velocidade: [m/s, giro quadril, tombo quadril, giro ombro, tombo ombro, lado em cm]
const ALVO = [[.6, 3.2, 2.6, 2.6, 1.0, 2.9], [1.4, 5.2, 4.0, 5.0, 1.5, 2.3], [2.2, 6.0, 4.4, 7.0, 1.8, 1.7], [3.1, 6.0, 4.4, 9.0, 2.0, 1.2], [5, 7.0, 4.6, 11, 2.2, .9], [8, 8.5, 4.8, 13, 2.4, .7]], FASE = [0, .17, .03, .19, .27], SINAL = [-1, 1, 1, -1, 1];
const alvo = (v, c) => { let i = 0; while (i < ALVO.length - 2 && v > ALVO[i + 1][0]) i++; const A = ALVO[i], B = ALVO[i + 1]; return lerp(A[c + 1], B[c + 1], clamp((v - A[0]) / (B[0] - A[0]))) * (c === 4 ? .01 : G); };
const D = new Float32Array(CANAIS), a0 = v4(), a1 = v4(), a2 = v4(), a3 = v4(), P = [v4(), v4(), v4(), v4(), v4(), v4()], N = [v4(), v4(), v4(), v4(), v4(), v4()], pega = (o, q, i) => { for (let k = 0; k < 4; k++) o[k] = q[i * 4 + k]; return o; }, larga = (q, i, a) => { for (let k = 0; k < 4; k++) q[i * 4 + k] = a[k]; }, X = v4();
export class Ginga {
  constructor(jog, mulher, velho) {
    const j = jog ? 0 : 1, u = (c, d) => c + j * (R() * 2 - 1) * d; this.k = R() * 99; this.est = [u(1, .35) * (mulher ? 1.12 : 1), u(1, .3) * (mulher ? 1.35 : 1), u(1, .35), u(1, .4), u(1, .25)]; if (velho) this.est = this.est.map(x => x * .7);
    this.an = 0; this.pa = 0; this.lado = 0; this.vl = 0; this.pl = R() < .5 ? 1 : -1; this.tl = 1 + R() * 5; this.fol = 0; this.fr = R() * 9; this.dedo = .10 + j * R() * .16; this.jog = jog; this.vis = 0; this.tv = 1 + R() * 4; this.oex = 0; this.te = 1; this.sac = 0;
  }
  // c1, c2, g: medidas dos dois clipes misturados; anda e parado: 0 ou 1; solto: 0 quando as mãos estão ocupadas
  passo(dt, T, v, ph, c1, c2, g, anda, parado) {
    this.an += clamp(anda - this.an, -dt * 4, dt * 5); this.pa += clamp(parado - this.pa, -dt * 3, dt * 1.6); const t = T + this.k, n1 = sin(t * .83) * .6 + sin(t * 1.71 + 1) * .4, n2 = sin(t * .57 + 2) * .6 + sin(t * 1.31) * .4; D.fill(0); this.arf = 0;
    if (this.an > 0 && c1) { const w = sstep(0, 1, this.an) * .9, f1 = c1.f / PI2, f2 = c2 ? c2.f / PI2 : f1, C = cos(PI2 * ph), S = sin(PI2 * ph); let df = f2 - f1; df -= Math.round(df); const f = this.f0 = f1 + df * g; for (let c = 0; c < CANAIS; c++) { const m1 = c1.h[c][0] * C + c1.h[c][1] * S, m2 = c2 ? c2.h[c][0] * C + c2.h[c][1] * S : m1; D[c] += w * (SINAL[c] * alvo(v, c) * this.est[c] * (1 + .16 * (c & 1 ? n2 : n1)) * cos(PI2 * (ph - f - FASE[c])) - lerp(m1, m2, g)); } D[2] += w * n2 * 1.3 * G; D[3] += w * n1 * .7 * G; this.arf += w * sin(PI2 * 2 * (ph - f) + .6) * .9 * G; this.fa = ph - f; this.tl = max(this.tl, 1.2); }
    // parado: descansa numa perna, troca de tempos em tempos
    this.tl -= dt; if (this.tl < 0) { const u = R(); this.pl = u < .2 ? 0 : (this.pl || (R() < .5 ? 1 : -1)) * (u < .3 ? 1 : -1); this.tl = this.jog ? 4 + R() * 6 : 3.5 + R() * 9; } const al = this.pa > .05 ? this.pl : 0; this.vl += ((al - this.lado) * 14 - this.vl * 6.6) * min(dt, .05); this.lado += this.vl * min(dt, .05); const p = sstep(0, 1, this.pa) * this.lado; this.desce = abs(p) * .016;
    D[4] += p * .047; D[1] += p * 5.2 * G; D[3] -= p * 2.8 * G; D[0] += p * 3 * G; D[2] -= p * 1.5 * G; if (this.pa > 0) { D[4] += this.pa * n1 * .004; D[2] += this.pa * n2 * .9 * G; }
    // respiração; depois de correr vem ofegante e curvado
    this.fol = clamp(this.fol + (v > 5 && anda ? dt / 9 : -dt / 11)); const fo = this.fol; this.fr += dt * lerp(.26, .72, fo) * PI2; const re = sin(this.fr) + .25 * sin(2 * this.fr); this.res = re; this.arf += -re * lerp(.8, 3.0, fo) * G * (1 - this.an * .5) + fo * fo * this.pa * 9 * G;
    // para onde olha: uma olhada de vez em quando, e os olhos vão na frente da cabeça
    this.tv -= dt; if (this.tv < 0) { if (this.vis || R() < .25) { this.vis = 0; this.tv = 1.5 + R() * 5; } else { this.vis = (R() * 2 - 1) * (this.jog ? .28 : .62); this.tv = .7 + R() * 1.7; } }
    this.te -= dt; if (this.te < 0) { this.te = .3 + R() * R() * 3; this.sac = (R() * 2 - 1) * .11; } return D;
  }
  // gira quadril, coluna e ombros da pose final. br: ossos {Pelvis, Spine, Spine1, Spine2, Neck, Head, 'L Clavicle', 'R Clavicle'}; pai: índice do pai
  aplica(q, r, I, pai) {
    if (abs(D[0]) + abs(D[1]) + abs(D[2]) + abs(D[3]) + abs(D[4]) + abs(this.arf) < 1e-4) return; const giro = (o, w, f, e) => { const y = lerp(D[0], D[2], w) * f, z = lerp(D[1], D[3], w) * f; eixo(a0, 0, 1, 0, y); eixo(a1, 0, 0, 1, z); mul(a2, a0, a1); eixo(a1, 1, 0, 0, this.arf * e); return mul(o, a2, a1); };
    const L = [I.Pelvis, I.Spine, I.Spine1, I.Spine2, I.Neck, I.Head]; pega(X, q, 0); let ant = pega(P[0], q, 0); // P: giro no corpo antes; N: depois
    const V = [], Nv = []; { let w = X; for (let i = 0; i < 6; i++) { const o = P[i]; mul(a3, w, pega(a0, q, L[i])); o.set(a3); w = o; V.push(o); } }
    const cl = [I['L Clavicle'], I['R Clavicle']], pc = L.indexOf(pai[cl[0]]), wc = cl.map(i => mul(v4(), V[pc], pega(a0, q, i)));
    const raiz = mul(v4(), giro(a3, 0, 1, 0), X); larga(q, 0, raiz); r[0] += D[4]; r[1] -= this.desce || 0; let w = raiz; const W = [0, .40, .72, 1, 1, 1], F = [1, 1, 1, 1, .45, .10], E = [0, .3, .7, 1, .35, .1];
    for (let i = 0; i < 6; i++) { mul(N[i], giro(a3, W[i], F[i], E[i]), V[i]); inv(a0, w); mul(a1, a0, N[i]); larga(q, L[i], a1); w = N[i]; Nv.push(w); }
    for (let l = 0; l < 2; l++) { mul(a1, giro(a3, 1, 1, 1), wc[l]); inv(a0, Nv[pc]); mul(a2, a0, a1); larga(q, cl[l], a2); }
  }
}
