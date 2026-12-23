// Kombi 1.4 Flex (2006 a 2013), a de teto alto e grade preta: a pele como campo implícito, com as curvas medidas em sete fotos. Frente em +Z, chão em y = 0, metros.
// Duas caixas: o corpo (nariz, para-brisa, laterais e traseira, até a calha) e a tampa alta do teto, que assenta na calha.
import { suave, mix, implicita, poli } from './geo.js'; import { smax, smin, fn } from './quadrado_forma.js';
export const EIXO = { zd: 1.20, zt: -1.20, r: .325, xd: .700, xt: .702 }, CAIXA = [[-.95, .30, -2.24], [.95, 2.04, 2.24]];
// recorte do arco em (z, y): topo reto e lados abertos; r é a meia-largura da caixa de roda
export const ARCO = [{ z: 1.20, y: .325, r: .440, P: [[1.590, .30], [1.572, .43], [1.515, .575], [1.452, .682], [1.388, .737], [1.300, .755], [1.060, .753], [.985, .722], [.915, .632], [.862, .53], [.815, .43], [.800, .30]] }, { z: -1.20, y: .325, r: .470, P: [[-.715, .30], [-.735, .43], [-.798, .562], [-.852, .610], [-.920, .622], [-1.440, .620], [-1.505, .597], [-1.560, .535], [-1.635, .43], [-1.650, .30]] }];
export const PAR = {
  W: [[.40, .856], [.59, .864], [.75, .867], [.90, .868], [1.06, .863], [1.19, .855], [1.27, .845], [1.375, .823], [1.53, .788], [1.66, .753], [1.76, .720]],
  P: [[2.1, -.080], [1.9, -.050], [1.6, -.020], [1.2, -.002], [0, .002], [-1.0, -.006], [-1.6, -.028], [-2.1, -.060]],
  frente: [[.38, 2.085], [.60, 2.115], [.80, 2.128], [1.0, 2.128], [1.13, 2.112], [1.20, 2.085], [1.26, 2.050]],
  capo: [[2.10, 1.238], [2.0, 1.262], [1.90, 1.285]],
  brisa: [[1.26, 1.931], [1.36, 1.881], [1.54, 1.801], [1.67, 1.736], [1.745, 1.695], [1.80, 1.668]],
  tras: [[.42, -2.140], [.77, -2.128], [.92, -2.115], [1.20, -2.090], [1.36, -2.055], [1.545, -2.002], [1.73, -1.935]],
  teto: [[1.70, 1.815], [1.62, 1.836], [1.54, 1.850], [1.36, 1.880], [1.15, 1.906], [.76, 1.936], [.24, 1.950], [-.28, 1.957], [-1.07, 1.957], [-1.75, 1.952]],
  Wt: [[1.74, .712], [1.80, .690], [1.86, .672], [1.95, .640]], Pt: [[1.7, -.055], [1.6, -.040], [1.2, -.012], [.6, 0], [-1.2, -.010], [-1.9, -.055]],
  trasT: [[1.74, -1.985], [1.80, -1.962], [1.86, -1.930], [1.95, -1.870]],
  k: { f2: .030, f4: .040, b2: .230, r2: .020, r4: .050, t2: .020, quina: .26, quinaT: .19, coluna: .13, colunaT: .16, capo: .050, base: .030, teto: .13 },
};
for (const a of ARCO) a.f = (f => p => f(p[2], p[1]))(poli(a.P, .03));
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
const estampa = poli([[.02, 1.212], [.438, 1.213], [.623, 1.195], [.677, 1.146], [.69, 1.018], [.691, .862], [.666, .763], [.58, .699], [.389, .685], [.02, .685]], .03), chapa = poli([[-.234, .859], [.234, .859], [.307, .845], [.314, .661], [-.314, .661], [-.307, .845]], .02);
export const FAROL = [.545, .848];
const paineis = [[1.56, .62], [.68, -.36], [-.52, -1.56]]; // rebaixos da tampa do teto, um por janela
const painel = p => { const f = paineis.map(([a, b]) => Math.max(p[2] - a, b - p[2])), k = Math.min(...f), y0 = 1.795, y1 = 1.875; return smax(k, Math.max(y0 - p[1], p[1] - y1), .03); };
export const rebaixo = p => p[1] < 1.76 || Math.abs(p[0]) < .5 ? 1 : Math.abs(painel(p));
export const calha = z => 1.742 - .010 * suave(1.0, 1.7, z);
export function cria(P, liso = 0) { // liso: por dentro, sem canaleta, calha nem degrau do teto
  const W = fn(P.W), Pb = fn(P.P), frente = fn(P.frente), capo = fn(P.capo), brisa = fn(P.brisa), tras = fn(P.tras), teto = fn(P.teto), Wt = fn(P.Wt), Pt = fn(P.Pt), trasT = fn(P.trasT), k = P.k, arcos = ARCO.map(a => poli(a.P, .03));
  const pele = p => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cg = calha(z), alto = suave(1.22, 1.32, y);
    let L = (x - W(y) - Pb(z)) * mix(1, .955, alto);
    L -= .010 * suave(-1.50, -1.72, z) * suave(1.27, 1.34, y) * suave(1.73, 1.62, y); // orelha da entrada de ar
    const fr = (z - frente(y) + k.f2 * x2 + k.f4 * x2 * x2) * incl(frente, y), cp = y - capo(z) + .02 * x2, br = (z - brisa(y) + k.b2 * x2) * incl(brisa, y), R = (tras(y) + k.r2 * x2 + k.r4 * x2 * x2 - z) * incl(tras, y);
    let nariz = smax(fr, cp, k.capo), f = smin(nariz, smax(br, 1.20 - y, .02), k.base);
    f = smax(f, L, mix(k.quina, k.coluna, alto)); f = smax(f, R, k.quinaT * mix(1, .8, alto));
    if (liso) return smax(f + .035 * suave(1.70, 1.79, y), (y - teto(z) + k.t2 * x2) * incl(teto, z) + .01, k.teto);
    { const d = (y - 1.222) / .010, e = suave(1.95, 1.2, z); f += .0065 * Math.exp(-d * d) * (1 - .55 * e * suave(-1.4, .6, z)); const b = (y - 1.252) / .020; f -= .010 * Math.exp(-b * b) * suave(-1.30, -1.70, z); } // canaleta e friso da cintura
    f = smax(f, y - cg, .010); { const d = (y - cg + .008) / .008; f -= .012 * Math.exp(-d * d) * suave(1.68, 1.55, z); } // calha
    const re = y > 1.75 ? suave(.010, -.010, painel(p)) : 0;
    const tp = (y - teto(z) + k.t2 * x2) * incl(teto, z), tl = x - Wt(y) - Pt(z) + .011 * re, tt = trasT(y) + .03 * x2 + .05 * x2 * x2 - z;
    let c = smax(smax(smax(tp, tl, k.teto), br, mix(.05, k.coluna, suave(.45, .70, x))), tt, k.colunaT); c = smax(c, cg - .05 - y, .01); f = smin(f, c, .010);
    if (x > .6 && y < .9) for (const a of arcos) { const d = a(z, y); if (d < .09) f -= .011 * suave(.062, .046, d) * suave(.40, .50, y); } // beiço dos arcos
    if (z > 1.8 && y < 1.3) { f += .007 * suave(.014, -.014, estampa(Math.max(x, .06), y)); const d = Math.hypot(x - FAROL[0], y - FAROL[1]); f -= .016 * suave(.165, .128, d); } // chapa estampada da frente e o anel do farol
    if (z < -1.9 && y < 1.0) f += .016 * suave(.022, -.012, chapa(p[0], y)); // rebaixo da placa
    return f;
  };
  return { pele, W, frente, capo, brisa, tras, teto };
}
export const S = implicita(p => M.pele(p)); const M = cria(PAR);
export const SF = implicita(p => MF.pele(p)); const MF = cria(PAR, 1);
