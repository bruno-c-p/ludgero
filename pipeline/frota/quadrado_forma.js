// Volkswagen de linha reta (Gol, Voyage, Parati e Saveiro quadrados, Santana, Passat): a pele como campo implícito, a mesma conta para todos.
// Cada carro traz as suas curvas em PAR (tiradas das fotos) e cria(PAR) devolve a pele. Frente em +Z, chão em y = 0, metros.
//   W meia-largura por altura; Pb e Pc quanto a lateral entra ao longo do carro, embaixo e na cabine; frente, tampa e vigia: z por altura; capo e teto: altura por z; brisa: z do vidro por altura
//   k: curvatura de cada painel (2 e 4: potências de x) e raio das quinas; vinco: altura e força da linha da cintura
import { spline, suave, mix, implicita } from './geo.js';
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
// curva por pontos, reta para fora das pontas
export const fn = Q => { const P = [...Q].sort((a, b) => a[0] - b[0]), s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
// extra(p, x, f): o que só aquele carro tem (vinco, ressalto, degrau), somado no fim. cinta: altura em que o corpo vira cabine
export function cria(P, { arcos = [], cinta = .90, extra, capoExtra, porta, raioArco = .009, rampa = [.070, .052] } = {}) {
  const W = fn(P.W), Pb = fn(P.Pb), Pc = fn(P.Pc), frente = fn(P.frente), tampa = fn(P.tampa), vigia = fn(P.vigia), capo = fn(P.capo), teto = fn(P.teto), brisa = fn(P.brisa), mala = P.mala && fn(P.mala), k = P.k;
  const sobe = P.sobe ? fn(P.sobe) : () => 0, vinco = P.vinco && fn(P.vinco);
  const recuoBrisa = x => k.b2 * x * x, recuoFrente = x => k.f2 * x * x + k.f4 * x ** 4, recuoTras = x => k.r2 * x * x + k.r4 * x ** 4, recuoVigia = x => k.v2 * x * x;
  const pele = p => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = suave(cinta, cinta + .10, y);
    const yo = y - sobe(z) * suave(.66, .84, y) * suave(1.20, 1.00, y), L = (x - W(yo) - mix(Pb(z), Pc(z), cab)) * mix(1, .95, cab);
    const C = (y - (capoExtra ? capoExtra(x, z) : 0) - capo(z) + k.c2 * x2 + k.c4 * x2 * x2) * incl(capo, z), F = (z - frente(y) + recuoFrente(x)) * incl(frente, y);
    const T = (y - teto(z) + k.t2 * x2 + k.t4 * x2 * x2) * incl(teto, z), B = (z - brisa(y) + recuoBrisa(x)) * incl(brisa, y), R = (tampa(y) + recuoTras(x) - z) * incl(tampa, y), V = (vigia(y) + recuoVigia(x) - z) * incl(vigia, y);
    const nariz = smax(C, F, k.cf), kq = mix(k.fl, k.tl, suave(.3, -.6, z)); // quina de pé da frente e da traseira
    let f;
    if (mala) { // três volumes: a tampa da mala é outra superfície
      const M = (y - mala(z) + k.m2 * x2) * incl(mala, z), cima = smax(smax(smax(T, B, k.tb), V, k.tv), cinta - .08 - y, .02), rabo = smax(smax(M, R, k.mr), z - .2, .02);
      f = smin(smin(smax(nariz, .2 - z, .02), cima, k.cb), rabo, k.vm); f = smin(f, smax(smax(y - cinta + .04, z - .5, .02), -.5 - z, .02), .02);
    } else { const cima = smax(smax(smax(T, B, k.tb), V, k.tv), cinta - .08 - y, .02); f = smin(nariz, cima, k.cb); f = smax(f, R, k.rv); f = smax(f, mix(V, -9, suave(cinta + .06, cinta - .04, y)), k.tv); }
    const alto = suave(cinta - .02, cinta + .08, y); f = smax(f, L, mix(mix(k.cl, kq, Math.max(suave(1.55, 1.75, z), suave(...(P.rz || [-1.55, -1.75]), z))), mix(mix(k.bl, k.sl, suave(.35, 0, z)), k.vl, suave(...(P.kz || [-1.0, -1.4]), z)), alto));
    if (x > .55) for (const a of arcos) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= raioArco * suave(rampa[0], rampa[1], Math.abs(d)) * (1 - .35 * suave(.03, 0, Math.abs(d))) * suave(.55, .70, x) * suave(a.y - .08, a.y + .06, y); }
    if (vinco && x > .5) { const d = (y - vinco(z)) / .011; f -= (P.k.vi ?? .0045) * Math.exp(-d * d) * suave(1.72, 1.45, z) * suave(...(P.vz || [-1.76, -1.70]), z); } // friso marcado na chapa, ao longo da lateral
    return extra ? extra(p, x, f) : f;
  };
  return { pele, W, capo, teto, brisa, frente, tampa, vigia, mala, recuoBrisa, recuoFrente, recuoTras, recuoVigia };
}
export const monta = c => implicita(p => c.pele(p));
