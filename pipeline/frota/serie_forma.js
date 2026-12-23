// Pele de um carro de série como campo implícito, a partir de vistas: é a mesma conta do Sandero, sem os números dele, para qualquer carro de um, dois ou três volumes.
// P: W meia-largura por altura; Pb e Pc quanto a lateral recua por z (casco e cabine); frente e tampa: z por altura; capo: y por z, do bico ao rabo; teto: y por z; brisa e vigia: z por altura;
//    volumes: 3 = a cabine desce até uma tampa de porta-malas, 2 = o vidro de trás faz a traseira; arcos: [{ z, y, r, k }]; k: curvaturas (x² e x⁴) e raios das quinas
import { spline, suave, mix, implicita } from './geo.js';
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
// curva pelos pontos, reta para fora das pontas
export const fn = P => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
export const arcoD = (a, z, y) => Math.hypot(z - a.z, (y - a.y) * (a.k || 1)) - a.r;
const tab = (f, a, b, n = 700) => { const T = new Float64Array(n + 2), h = (b - a) / n; for (let i = 0; i < n + 2; i++) T[i] = f(a + i * h); return t => { const q = (t - a) / h; if (!(q > 0 && q < n)) return f(t); const i = q | 0, w = q - i; return T[i] * (1 - w) + T[i + 1] * w; }; }; // tabela: o campo é chamado milhões de vezes
const incl = f => t => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const RAIOS = { c2: .03, c4: .04, f2: .08, f4: .05, b2: .16, t2: .06, t4: .06, r2: .05, r4: .05, v2: .15, v4: .05, cl: .07, fl: .10, rl: .07, bl: .08, tl: .10, vl: .10, cf: .05, tb: .06, tv: .07, ct: .05, cc: .05, cn: 1, pl: .010, pk: .04, as: .02 };
// mais: (campo, x, y, z) => campo, o que só este carro tem (vincos, ressaltos)
export function cria(P, mais, rapido) {
  const k = { ...RAIOS, ...P.k }, y_ = f => rapido ? f : tab(f, .1, 1.9), z_ = f => rapido ? f : tab(f, -2.8, 2.8);
  const W = y_(fn(P.W)), frente = y_(fn(P.frente)), tampa = y_(fn(P.tampa)), brisa = y_(fn(P.brisa)), vigia = y_(fn(P.vigia)), Pb = z_(fn(P.Pb)), Pc = z_(fn(P.Pc)), capo = z_(fn(P.capo)), teto = z_(fn(P.teto));
  const i1 = y_(incl(frente)), i2 = y_(incl(tampa)), i3 = y_(incl(brisa)), i4 = y_(incl(vigia)), i5 = z_(incl(capo)), i6 = z_(incl(teto)), iw = y_(incl(W)), tres = P.volumes === 3, cint = P.cintura || .95;
  const recuoBrisa = x => k.b2 * x * x, recuoFrente = x => k.f2 * x * x + k.f4 * x ** 4, recuoTras = x => k.r2 * x * x + k.r4 * x ** 4, recuoVigia = x => k.v2 * x * x + k.v4 * x ** 4;
  const campo = p => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, x4 = x2 * x2, cab = suave(cint, cint + .13, y);
    const L = (x - W(y) - mix(Pb(z), Pc(z), cab)) * iw(y), C = (y - capo(z) + k.c2 * x2 + k.c4 * x4) * i5(z), F = (z - frente(y) + k.f2 * x2 + k.f4 * x4) * i1(y);
    const T = (y - teto(z) + k.t2 * x2 + k.t4 * x4) * i6(z), B = (z - brisa(y) + k.b2 * x2) * i3(y), R = (tampa(y) + k.r2 * x2 + k.r4 * x4 - z) * i2(y), V = (vigia(y) + k.v2 * x2 + k.v4 * x4 - z) * i4(y);
    let c = smax(C, F, k.cf), t = smax(smax(T, B, k.tb), cint - .10 - y, .02), f;
    const kb = mix(mix(k.cl, k.fl, suave(.9, 1.9, z)), k.rl, suave(-1.1, -2.0, z)), kc = mix(mix(k.bl, k.tl, suave(.35, -.15, z)), k.vl, suave(-.7, -1.5, z));
    if (tres) { c = smax(smax(c, R, k.ct), L, kb); t = smax(smax(t, V, k.tv), L, kc); f = smin(c, t, k.cc); }
    else { f = smax(smin(c, t, k.cc), smax(R, V, k.ct), mix(k.ct, k.tv, cab)); f = smax(f, L, mix(kb, kc, suave(cint, cint + .14, y))); }
    if (x > .5) for (const a of P.arcos) { const d = arcoD(a, z, y); f -= k.pl * Math.exp(-(((d - k.as) / k.pk) ** 2)) * suave(.5, .68, x) * suave(.24, .32, y); }
    return mais ? mais(f, x, y, z, k) : f;
  };
  return { ...implicita(campo), S: implicita(campo), recuoBrisa, recuoFrente, recuoTras, recuoVigia, W, Pb, Pc, frente, tampa, brisa, vigia, capo, teto, k };
}
