// Onix hatch LT Turbo 2020 (segunda geração), cinco portas: a pele do carro como campo implícito. Medidas reais: 4,16 x 1,74 x 1,47 m, entre-eixos 2,55 m.
// Mesmo caminho do Gol: cada vista vira uma curva, tirada de fotos de lado, de frente e de trás, e o carro é o encontro suave delas.
import { spline, suave, mix, implicita } from './geo.js';
export const EIXO = { zd: 1.14, zt: -1.411, r: .305, xd: .752, xt: .752 };
export const ARCO = { d: { z: 1.145, y: .300, r: .368 }, t: { z: -1.411, y: .310, r: .364 } };
// curva por pontos, reta para fora das pontas
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const lado = fn([.12, .815], [.20, .838], [.33, .858], [.48, .867], [.62, .870], [.75, .864], [.86, .848], [.95, .822], [1.03, .785], [1.15, .727], [1.27, .665], [1.38, .605], [1.47, .553]);
const planta = fn([-2.2, -.085], [-1.95, -.034], [-1.7, -.008], [-1.4, .002], [-1.0, .000], [-.5, -.003], [.0, -.004], [.5, -.002], [.9, .000], [1.3, -.003], [1.55, -.014], [1.75, -.036], [1.95, -.075]);
const frente = fn([.12, 1.900], [.18, 1.960], [.25, 1.994], [.33, 2.002], [.45, 2.008], [.56, 2.004], [.64, 1.988], [.70, 1.962], [.75, 1.928], [.80, 1.878]);
const tras = fn([.15, -1.98], [.25, -2.070], [.35, -2.135], [.46, -2.165], [.56, -2.165], [.66, -2.140], [.76, -2.122], [.88, -2.115], [.98, -2.098], [1.05, -2.050], [1.12, -1.965], [1.22, -1.835], [1.32, -1.708], [1.42, -1.585]);
const capo = fn([.3, 1.030], [.7, 1.022], [.95, .998], [1.12, .972], [1.27, .945], [1.45, .908], [1.62, .866], [1.78, .820], [1.90, .775], [2.0, .728]);
const teto = fn([-1.95, 1.375], [-1.70, 1.402], [-1.46, 1.428], [-1.19, 1.453], [-.81, 1.470], [-.50, 1.471], [-.25, 1.460], [.0, 1.431], [.15, 1.402], [.35, 1.350]);
const brisa = fn([.90, 1.115], [1.02, .885], [1.15, .645], [1.26, .447], [1.34, .295], [1.40, .165], [1.46, .02]);
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const recuoBrisa = x => .22 * x * x + .12 * x ** 4, recuoFrente = x => .165 * x * x + .52 * x ** 4, recuoTras = x => .13 * x * x + .26 * x ** 4;
export const vincoX = z => mix(.600, .400, suave(.95, 1.88, z)); // dois ressaltos do capô, do pé da coluna até a grade
// vincos da lateral: o ombro, que cai na porta de trás, e o de baixo, que sobe da soleira para trás
export const ombro = z => .905 - .135 * suave(-.30, -1.10, z), baixo = z => .315 + (.62 - z) * .098;
function pele(p) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  const cab = suave(.98, 1.16, y), L = x - (lado(y) + planta(z) - cab * .040 * suave(-.6, -1.6, z) - cab * .008 * suave(.0, .7, z));
  const vinco = .012 * suave(.030, -.010, x - vincoX(z)) * suave(1.93, 1.78, z) * suave(.95, 1.12, z);
  const C = (y - vinco - (capo(z) - .125 * x2 - .12 * x2 * x2)) * .96, F = (z - (frente(y) - recuoFrente(x))) * .96, nariz = smax(C, F, .050);
  const T = y - (teto(z) - .10 * x2), B = (z - (brisa(y) - recuoBrisa(x))) * incl(brisa, y), cima = smax(smax(T, B, .060), .86 - y, .02);
  const R = ((tras(y) + recuoTras(x)) - z) * incl(tras, y);
  let f = smax(smin(nariz, cima, .040), R, mix(.070, .050, cab)); f = smax(f, L, mix(.095, .110, suave(.90, 1.15, y)));
  // aerofólio: ponta do teto que passa por cima do vigia
  if (y > 1.22 && z < -1.3) { const t = teto(z) - .10 * x2, ponta = smax(smax(y - t, t - .050 + .11 * suave(-1.66, -1.50, z) - y, .016), smax(-1.738 + .16 * x2 - z, x - .565 + .05 * suave(-1.5, -1.74, z), .03), .018); f = smin(f, ponta, .022); }
  if (x > .45) {
    const l = suave(.45, .62, x);
    f += l * .0085 * suave(ombro(z) + .012, ombro(z) - .075, y) * suave(.34, .55, y) * suave(-1.36, -1.10, z) * suave(.80, .10, z);
    // concha: a chapa entra acima do vinco de baixo e volta para fora embaixo dele
    f += l * .017 * suave(baixo(z) - .040, baixo(z) + .012, y) * suave(baixo(z) + .24, baixo(z) + .03, y) * suave(-1.06, -.72, z) * suave(.66, .15, z);
    f -= l * .012 * Math.exp(-(((y - .83 - (z + 1.6) * .1) / .10) ** 2)) * suave(-1.10, -1.55, z) * suave(-2.10, -1.90, z);
    for (const a of [ARCO.d, ARCO.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= l * .011 * Math.exp(-((d / .045) ** 2)); }
    f -= l * .010 * suave(.270, .222, y) * suave(-1.06, -.98, z) * suave(.80, .72, z);
  }
  // queixo do para-choque da frente e degrau do de trás
  f -= .026 * suave(.305, .250, y) * suave(1.56, 1.74, z) + .020 * suave(.678, .632, y) * suave(-1.86, -1.99, z);
  // a grade fica num plano mais à frente que os cantos: quina de cada lado, da grade até o queixo
  f -= .014 * suave(.66, .60, y) * suave(.625, .580, x) * suave(1.62, 1.80, z);
  return f;
}
export const S = implicita(pele);
