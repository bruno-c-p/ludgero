// Pele de carro por medida: o mesmo campo implícito serve hatch, sedã e picape, e quem muda são as curvas que cada carro traz das fotos.
// P (cada curva é uma lista [posição, valor], em metros):
//   W(y) meia largura abaixo da cintura     G(y) meia largura da cabine     Pb(z), Pc(z) quanto isso muda ao longo do carro, embaixo e em cima     cin(z) altura da cintura
//   topo(z) capô e tampa do porta-malas     teto(z)     frente(y), tras(y), brisa(y), vigia(y) = z de cada painel no meio do carro
// k: curvatura de cada painel para o lado (final 2 = x², 4 = x⁴) e raio de cada quina
//   c capô, m porta-malas, f frente, r traseira, t teto, b para-brisa, v vigia;  cl fl rl ml = quina com o lado embaixo;  bl tl vl = em cima;  cf capô-frente, mr tampa-traseira, tb, tv; u = pé da cabine; sc = meia largura da troca W-G
import { spline, suave, mix } from './geo.js';
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
export const fn = P => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
export const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const morro = (d, l) => Math.exp(-((d / l) ** 2));
// peso de cada painel no ponto: quem está mais perto manda no raio da quina
const mistura = (a, ra, b, rb, c, rc, l = .05) => { const m = Math.max(a, b, c), wa = Math.exp((a - m) / l), wb = Math.exp((b - m) / l), wc = Math.exp((c - m) / l); return (wa * ra + wb * rb + wc * rc) / (wa + wb + wc); };
export function criaForma(D) {
  const { k, EIXO, hatch, relevo } = D, c = {}; for (const n in D.P) c[n] = fn(D.P[n]); const { W, G, Pb, Pc, cin, topo, teto, frente, tras, brisa, vigia } = c, zm = (EIXO.zd + EIXO.zt) / 2, zb = brisa(cin(.8)), zv = vigia(cin(-1.2));
  const curva = n => { const a = k[n + '2'] || 0, b = k[n + '4'] || 0; return x => { x = Math.abs(x); return a * x * x + b * x ** 4; }; }, cc = curva('c'), cm = curva('m'), cf = curva('f'), cr = curva('r'), ct = curva('t'), cb = curva('b'), cv = curva('v');
  // meia largura da cabine: nasce da largura da lataria na cintura (nunca mais larga que ela) e só depois segue a curva própria, senão a troca vira um degrau
  const cabine = (y, z) => { const ci = cin(z), d = W(ci) + Pb(z) - G(ci) - Pc(z); return G(y) + Pc(z) + Math.min(0, d - .002) * suave(ci + .30, ci, y); };
  const lado = (y, z) => mix(W(y) + Pb(z), cabine(y, z), suave(cin(z) - k.sc, cin(z) + k.sc, y));
  const pele = p => {
    const x = Math.abs(p[0]), [, y, z] = p, at = suave(zm + .3, zm - .3, z), ci = cin(z), zona = suave(zb + .28, zb - .02, z) * (hatch ? 1 : suave(zv - .30, zv + .02, z)), cab = suave(ci - k.sc, ci + k.sc, y) * zona; // fora da cabine o lado é um só
    const L = (x - mix(W(y) + Pb(z), cab ? cabine(y, z) : 0, cab)) * mix(1, .95, cab);
    const C = (y - topo(z) + mix(cc(x), cm(x), at)) * incl(topo, z), F = (z - frente(y) + cf(x)) * incl(frente, y), R = (tras(y) + cr(x) - z) * incl(tras, y);
    const T = y - teto(z) + ct(x), B = (z - brisa(y) + cb(x)) * incl(brisa, y), V = (vigia(y) + cv(x) - z) * incl(vigia, y);
    let cima = smax(T, B, k.tb), baixo = smax(C, F, k.cf); if (!hatch) { cima = smax(cima, V, k.tv); baixo = smax(baixo, R, k.mr); }
    cima = smax(cima, ci - .12 - y, .02); cima = smax(cima, z - EIXO.zd - .35, .02); /* o plano do para-brisa não passa para a frente do capô */ if (D.zc) cima = smax(cima, D.zc - z, .02); /* nem o do vidro de trás para lá do porta-malas */ let f = smin(baixo, cima, k.u); if (hatch) f = smax(f, smax(R, V, k.mr), mix(k.mr, k.tv, cab));
    const alto = suave(ci - .02, ci + .10, y) * zona, kb = mistura(C, mix(k.cl, k.ml ?? k.cl, at), F, k.fl, R, k.rl), kc = mistura(T, k.tl, B, k.bl, V, k.vl);
    f = smax(f, L, mix(kb, kc, alto)); return relevo ? relevo(f, p, x) : f;
  };
  return { ...c, pele, lado, cc, cm, cf, cr, ct, cb, cv };
}
