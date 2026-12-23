// Sandero Stepway (2009 a 2011), cinco portas: a pele do carro como campo implícito. Medidas reais: 4,09 x 1,75 x 1,64 m com o rack, entre-eixos 2,59 m.
// Vistas ortogonais viram curvas (PAR), cada painel é uma superfície só (lado, capô, frente, para-brisa, teto, traseira) e as quinas entre eles têm raio próprio.
// Os números de PAR saem de seis fotos: pontos achados em 3D e a silhueta, com erro médio de poucos milímetros. A segunda casca (SC) é o plástico preto do Stepway.
import { spline, suave, mix, implicita } from './geo.js';
export const EIXO = { zd: 1.036, zt: -1.553, r: .318, xd: .742, xt: .738 };
export const ARCO = { d: { z: 1.046, y: .361, r: .373 }, t: { z: -1.555, y: .385, r: .377 } }, ABA = .086; // ABA: largura da moldura preta
export const PAR = {
  W: [[0.22, 0.797], [0.34, 0.813], [0.5, 0.836], [0.64, 0.847], [0.76, 0.847], [0.86, 0.838], [0.94, 0.824], [1.03, 0.791], [1.16, 0.748], [1.3, 0.704], [1.45, 0.654], [1.58, 0.621]],
  Pb: [[-2.2, -0.110], [-1.85, -0.050], [-1.5, -0.011], [-1.1, 0.006], [-0.5, 0.017], [0.1, 0.012], [0.6, 0.001], [1, -0.005], [1.3, -0.030], [1.55, -0.070], [1.8, -0.125]],
  Pc: [[-2.1, -0.050], [-1.8, -0.018], [-1.4, -0.001], [-1, 0.002], [-0.4, 0.005], [0.1, 0.004], [0.5, 0.006], [0.9, 0.003]],
  frente: [[0.25, 1.759], [0.38, 1.802], [0.5, 1.826], [0.6, 1.830], [0.7, 1.795], [0.8, 1.739], [0.9, 1.648]],
  tampa: [[0.3, -2.160], [0.5, -2.181], [0.7, -2.181], [0.85, -2.175], [0.98, -2.178], [1.1, -2.171]],
  vigia: [[1, -2.260], [1.1, -2.154], [1.22, -2.039], [1.34, -1.909], [1.46, -1.749], [1.56, -1.597]],
  capo: [[0.5, 1.138], [0.8, 1.113], [1, 1.069], [1.2, 1.030], [1.36, 0.994], [1.5, 0.958], [1.62, 0.920], [1.75, 0.859]],
  teto: [[-1.9, 1.527], [-1.6, 1.561], [-1.25, 1.582], [-0.85, 1.592], [-0.5, 1.587], [-0.2, 1.552], [0.1, 1.497]],
  brisa: [[0.95, 0.980], [1.06, 0.802], [1.18, 0.621], [1.3, 0.431], [1.42, 0.236], [1.54, -0.000]],
  k: { c2: 0.092, c4: 0.083, f2: 0.176, f4: 0.056, b2: 0.274, t2: 0.126, t4: -0.109, r2: 0.241, r4: -0.008, v2: 0.160, v4: 0.341, bp: 0.045, cl: 0.064, fl: 0.344, bl: 0.078, tl: 0.086, vl: 0.072, rl: 0.060, cf: 0.106, tb: 0.069, tv: 0.069 },
};
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const fn = P => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const vincoX = z => .300 - (z - .975) * .45; // vinco do capô: um V que aponta para o emblema
// linha viva que levanta h e some em l para cada lado; e é o raio da ponta
const crista = (d, h, l, e = .004) => h * Math.exp(-(Math.sqrt(d * d + e * e) - e) / l);
export const MACANETA = [[-.289, .893], [-1.233, .939]]; // z, y do meio de cada maçaneta
export const aba = z => mix(.60, .705, suave(1.60, 1.32, z)); // onde o capô vira para o farol
// Plástico preto: para-choques (altos no meio, baixos na quina), molduras dos arcos e soleira
const bordaF = x => mix(.566, .395, suave(.46, .76, x)), bordaT = x => mix(.662, .538, suave(.49, .67, x));
const anel = (p, a) => (p[1] > a.y ? Math.hypot(p[2] - a.z, p[1] - a.y) : Math.abs(p[2] - a.z)) - a.r - ABA;
export function plastico(p) {
  const x = Math.abs(p[0]); let f = Math.min(Math.max(p[1] - bordaF(x), 1.30 - p[2]), Math.max(p[1] - bordaT(x), p[2] + 1.80));
  if (x > .5) f = smin(smin(smin(f, anel(p, ARCO.d), .05), anel(p, ARCO.t), .05), Math.max(p[1] - .372, p[2] - ARCO.d.z, ARCO.t.z - p[2]), .05); return f;
}
export const beiraT = x => .742 + .094 * suave(.45, .575, x); // onde a tampa e a lanterna acabam e o para-choque de trás salta para fora
export function cria(P) {
  const W = fn(P.W), Pb = fn(P.Pb), Pc = fn(P.Pc), frente = fn(P.frente), tampa = fn(P.tampa), vigia = fn(P.vigia), capo = fn(P.capo), teto = fn(P.teto), brisa = fn(P.brisa), k = P.k;
  const recuoBrisa = x => k.b2 * x * x, recuoTras = x => k.r2 * x * x + k.r4 * x ** 4, recuoVigia = x => k.v2 * x * x + k.v4 * x ** 4;
  const pele = (p, casca) => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = suave(.97, 1.12, y);
    const L = (x - W(y) - mix(Pb(z), Pc(z), cab)) * mix(1, .95, cab);
    const vinco = .007 * suave(.018, -.010, x - vincoX(z)) * suave(1.42, 1.22, z) * suave(.80, .95, z) + (z > 1.2 ? crista(x - aba(z), .0035, .045) * suave(1.24, 1.36, z) : 0);
    const C = (y - vinco - capo(z) + k.c2 * x2 + k.c4 * x2 * x2) * incl(capo, z), F = (z - frente(y) + k.f2 * x2 + k.f4 * x2 * x2) * incl(frente, y) - crista(y - .585 - .175 * x2 - .17 * x2 * x2, .006, .030);
    const T = y - teto(z) + k.t2 * x2 + k.t4 * x2 * x2, B = (z - brisa(y) + recuoBrisa(x)) * incl(brisa, y);
    const salto = k.bp * mix(1, .45, suave(.50, .80, x)) * suave(.018, -.040, y - beiraT(x)), R = smax((tampa(y) + recuoTras(x) - salto - z) * incl(tampa, y), (vigia(y) + recuoVigia(x) - z) * incl(vigia, y), mix(.030, .10, suave(.52, .66, x)));
    const cima = smax(smax(T, B, k.tb), .92 - y, .02); let f = smin(smax(C, F, k.cf), cima, .040); f = smax(f, R, mix(.05, k.tv, cab));
    const alto = suave(1.0, 1.14, y), kb = mix(mix(k.cl, k.fl, suave(1.15, 1.55, z)), k.rl, suave(-1.2, -1.7, z)), kc = mix(mix(k.bl, k.tl, suave(.15, -.30, z)), k.vl, suave(-1.45, -1.75, z));
    f = smax(f, L, mix(kb, kc, alto));
    // para-lamas alargados em volta dos arcos
    if (x > .5) for (const a of [ARCO.d, ARCO.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .010 * Math.exp(-(((d - .05) / .10) ** 2)) * suave(.5, .68, x); }
    if (x > .7 && z < 0 && z > -1.5) for (const [a, b] of MACANETA) { const u = (z - a) / .060, v = (y - b + .020) / .030, d = u * u + v * v; if (d < 6) f += .011 * Math.exp(-d * d); } // concha atrás da maçaneta
    if (casca) { f -= .013; if (x > .5) for (const a of [ARCO.d, ARCO.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .006 * suave(ABA, 0, d) * suave(.5, .68, x) * suave(.25, .34, y); } }
    return f;
  };
  return { pele, recuoBrisa, recuoTras, recuoVigia, frente, tampa, vigia, capo, teto, brisa, W };
}
const { pele, ...R } = cria(PAR); export const { recuoBrisa, recuoTras, recuoVigia } = R;
export const S = implicita(p => pele(p, 0)), SC = implicita(p => pele(p, 1)), SR = implicita(p => pele(p, plastico(p) < 0)); // lataria, plástico e as duas juntas (só para lançar raios)
