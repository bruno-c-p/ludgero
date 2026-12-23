// Scooter elétrica pequena, de banco e sem placa: modelo genérico, sem marca. Direita = -X, frente = +Z, origem no chão entre as rodas.
// Entre-eixos 1,24 m, pneus 3.00-10, banco a 75 cm, motor no cubo da roda de trás.
import * as g from './geo.js'; import { Obra, tubo, aponta as aponta0 } from './pecas.js'; import { extru, casca as casca0 } from './xre_forma.js';
const { add, M4, poe, par, junta, espelha, torno, bloco, mix, suave } = g, { sin, cos, abs, sign, PI, max, min, hypot } = Math;
export const R = .210, ZF = .62, ZT = -.62, RK = .35, PV = [.90, .335], PEZ = [.075, .185, -.10];
export const ALIVIO = { erro: [.0004, .0018, .011], peso: [.005, .006, .010] };
const aponta = (m, c, d) => aponta0(m, c, hypot(d[0], d[2]) < 1e-3 * abs(d[1]) ? [0, d[1], 1e-3 * abs(d[1])] : d);
const barra = (a, b, r, n = 12, r2 = r) => { const d = g.sub(b, a), l = g.len(d); return aponta(torno([[0, l], [r2 - .0015, l], [r2, l - .0015], [r, .0015], [r - .0015, 0], [0, 0]], n, { quebra: 30 }), a, d); };
const paraf = (c, d, r = .006, n = 10) => aponta(torno([[0, .001], [r * .5, .001], [r * .55, .003], [r, .003], [r, -.003]], n, { quebra: 30 }), c, d);
const pot = (x, e) => sign(x) * abs(x) ** e, gira = (m, a) => poe(m, new (M4().constructor)().makeRotationX(a));
// superfície com a normal para longe do miolo c
const fora = (S, nu, nv, c) => { let m = g.grade(S, nu, nv, 1), d = 0; for (const q of m.V) d += g.dot(q.n, g.sub(q.p, c(q.p))); const sg = d < 0 ? -1 : 1; if (sg < 0) m = g.grade(S, nu, nv, -1); return { m, sg, S }; };
const casca = (...a) => { const c = casca0(...a); for (const q of c.m.V) q.n = g.mul(q.n, -1); return c; }; // normal para fora
// fecha a ponta de um corpo por estações
const tampa = (c, u, n) => { const l = Array.from({ length: n }, (_, i) => c.S(u, i / n)), z = l[0][2], k = [0, 0, z], N = [0, 0, u ? 1 : -1]; for (const p of l) { k[0] += p[0] / n; k[1] += p[1] / n; } return { V: [k, ...l].map(p => ({ p, n: N })), T: l.flatMap((_, i) => [0, i + 1, (i + 1) % n + 1]) }; };
// almofada: contorno arredondado de meia largura a e meia altura b, estufada t para a frente e t2 para trás (eixo Z)
const almofada = (a, b, t, t2, n, e = 3.4) => junta([t, -t2].map(T => fora((u, v) => { const q = u * 2 * PI, K = min(1, v), z = T * max(0, 1 - K ** 3.2) ** .5; return [pot(cos(q), 2 / e) * a * K, pot(sin(q), 2 / e) * b * K, z]; }, [48, 20, 8][n], [14, 6, 2][n], p => [0, 0, -T * .5]).m));
const abas = (m, h, prof = .008, r = .0018, filtro) => g.bordas(m, filtro).map(l => g.dobra(g.passo(l, h, 0), prof, r));

// ---------- rodas: eixo X, centro na origem ----------
export function roda(tras, n) {
  const O = new Obra(), N = [72, 30, 14][n], aro = .132, l = .040, H = R - aro, nh = [32, 16, 8][n], q = { quebra: 50 };
  const lado = [[aro - .004, l * .66], [aro + .006, l * .72], [aro + H * .32, l * .98], [aro + H * .52, l], [aro + H * .74, l * .93], [R - .010, l * .72], [R - .0035, l * .42]], sul = n ? [[R, 0]] : [[R - .0006, l * .24], [R - .0055, l * .21], [R - .0055, l * .15], [R - .0002, l * .12], [R, 0]];
  const meio = [...lado, ...sul], pf = [...meio, ...meio.slice(0, -1).reverse().map(([a, b]) => [a, -b])]; O.poe('pneu', torno(pf, N, q));
  if (!n) { const V = [], T = []; for (let i = 0; i < 44; i++) for (const s of [1, -1]) { const a = (i + (s > 0 ? 0 : .5)) / 44 * 2 * PI, o = V.length, p = (da, x) => { const t = abs(x) / l, r = (t < .42 ? R - .0035 * t / .42 : t < .72 ? mix(R - .0035, R - .010, (t - .42) / .30) : mix(R - .010, aro + H * .74, (t - .72) / .21)) + .0009; return [x, cos(a + da) * r, sin(a + da) * r]; }; for (const [da, x] of [[0, .34], [.017, .34], [.075, .90], [.052, .90]]) { const P = p(da, s * l * x); V.push({ p: P, n: g.norm([s * x * .5, P[1], P[2]]) }); } T.push(o, o + 1, o + 2, o, o + 2, o + 3); } O.poe('fundo', { V, T }); } // riscos da banda
  const la = l * .68; O.poe('ligaP', torno([[aro + .004, la], [aro + .0045, la - .003], [aro - .004, la - .006], [aro - .007, la - .013], [aro - .013, la * .4], [aro - .015, 0], [aro - .013, -la * .4], [aro - .007, -la + .013], [aro - .004, -la + .006], [aro + .0045, -la + .003], [aro + .004, -la]], N, q));
  if (tras) { // motor no cubo: tambor largo de alumínio, aletas e parafusos
    O.poe('ligaP', torno([[0, .046], [.016, .046], [.018, .040], [.062, .036], [.070, .040], [.092, .039], [.097, .033], [.098, .022], [.112, .018], [aro - .012, .014], [aro - .012, -.014], [.112, -.018], [.098, -.022], [.097, -.033], [.092, -.039], [.070, -.040], [.062, -.036], [.018, -.040], [.016, -.046], [0, -.046]], N, { quebra: 32 }));
    if (!n) for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; O.poe('paraf', ...[1, -1].map(s => paraf([s * .040, cos(a) * .081, sin(a) * .081], [s, 0, 0], .0042, 8))); }
  } else { // cinco raios largos, tambor de freio
    O.poe('ligaP', torno([[0, .034], [.018, .034], [.020, .030], [.040, .028], [.046, .022], [.047, -.026], [.040, -.030], [.016, -.034], [0, -.034]], nh, { quebra: 32 }));
    for (let i = 0; i < 5; i++) { const C = [[-.015, .034], [.013, .038], [.008, .075], [.022, .098], [.046, .1185], [.010, .1255], [-.012, .1235], [-.020, .098], [-.024, .070]]; const m = extru(n > 1 ? [C[0], C[1], C[4], C[6]] : C, -.013, .017, n ? 0 : .004, { macia: n ? 0 : 2, ang: 75 }); O.poe('ligaP', gira(m, i / 5 * 2 * PI)); }
    if (!n) O.poe('fosco', torno([[.046, -.026], [.062, -.026], [.063, -.030], [.040, -.033]], nh));
  }
  return O.malhas();
}

// ---------- direção: garfo, para-lama, guidão, espelhos, painel ----------
const eixo = [0, -cos(RK), sin(RK)], noEixo = y => [0, y, PV[1] - (y - PV[0]) * Math.tan(RK)];
const GUID = [[0, .985, .318], [.045, .985, .318], [.085, .990, .316], [.130, 1.022, .300], [.170, 1.045, .270], [.225, 1.050, .232], [.340, 1.046, .172]];
export function direcao(n) {
  const O = new Obra(), N = [16, 9, 6][n], c0 = [0, R, ZF], fx = .058;
  // pernas do garfo: tubo em cima, bainha chata de alumínio embaixo
  const pe = [fx, R, ZF], alto = add(pe, eixo, -.245); alto[2] -= .012; O.poe('cromo', par(barra(add(pe, eixo, -.16), alto, .0125, N)));
  const lam = tubo([add(pe, eixo, .022), pe, add(pe, eixo, -.09), add(pe, eixo, -.19)], .014, { a: .0105, b: .019, n: n > 1 ? 3 : 12, m: n ? 8 : 16, up: [0, sin(RK), cos(RK)] }); O.poe('aluminio', par(lam)); O.poe('fosco', barra([0, alto[1], alto[2]], noEixo(.62), .024, N), poe(bloco(.046, .012, .024, .008, n ? 1 : 3), M4(add([0, alto[1], alto[2]], [0, .0, -.008]), [RK, 0, 0])));
  if (n < 2) { O.poe('cromoE', barra([-fx - .018, R, ZF], [fx + .018, R, ZF], .007, 10)); O.poe('paraf', par(paraf([fx + .014, R, ZF], [1, 0, 0], .0125, 6))); if (!n) O.poe('fosco', tubo([[-.052, R + .045, ZF - .02], [-.066, R + .075, ZF - .05], [-.070, R + .15, ZF - .09]], .0035, { n: 12, m: 6 }), poe(bloco(.004, .030, .008, .003, 1), M4([-.050, R + .030, ZF - .012], [.5, 0, 0]))); }
  // para-lama fundo, com o bico comprido
  const S = (u, v) => { const a = mix(-1.42, 1.20, u), t = (v * 2 - 1) * PI / 2, bico = suave(.35, 1, u), rr = .252 + .016 * bico + .014 * suave(.35, 0, u) + .050 * Math.exp(-(((a + .42) / .36) ** 2)) * cos(t) ** 2, w = mix(.074, .090, sin(min(1, u * 1.15) * PI)) * (1 - .42 * suave(.74, 1.02, u) ** 1.6), fu = .100 - .040 * suave(.62, 1, u) - .030 * suave(.25, 0, u), x = pot(sin(t), .80) * w, r = rr - fu * (1 - pot(cos(t), .62)); return [x, c0[1] + cos(a) * r, c0[2] + sin(a) * r]; };
  const pl = fora(S, [56, 22, 9][n], [36, 16, 7][n], () => c0), cort = p => { const y = p[1] - R, z = p[2] - ZF; return .074 + .03 * suave(-.08, -.25, z) + .055 * suave(.10, .27, z) - y; }; const m = g.corta(pl.m, S, cort, pl.sg)[0]; O.poe('pintura', m, n < 2 ? abas(m, n ? .02 : .008, .010, .002) : 0); if (n < 2) O.poe('fundo', g.vira(g.afunda(m, -.004)));
  // coluna e guidão alto, de bicicleta
  O.poe('fosco', barra(noEixo(.86), noEixo(.955), .0165, N)); O.poe('aluminio', poe(bloco(.026, .020, .022, .008, n ? 1 : 3), M4([0, .980, .314], [RK, 0, 0]))); if (!n) O.poe('cromoE', paraf([0, .999, .307], [0, 1, -.3], .006, 6), par(paraf([.015, .984, .337], [0, .3, 1], .004, 6)));
  const Gs = GUID.slice().reverse().map(q => [-q[0], q[1], q[2]]).concat(GUID.slice(1)), cg = g.curva(Gs); O.poe('fosco', g.varre(Array.from({ length: [56, 22, 10][n] + 1 }, (_, i) => ({ p: cg(i / [56, 22, 10][n]), n: [0, .9, .3] })), g.elipse(.0111, .0111, n ? 6 : 12)));
  const em = x => { let a = .5, b = 1; for (let i = 0; i < 24; i++) { const k = (a + b) / 2; cg(k)[0] < x ? a = k : b = k; } return cg(a); }, d = g.norm(g.sub(em(.33), em(.24))), e = (x, o = [0, 0, 0]) => add(em(x), o), E2 = p => [-p[0], p[1], p[2]];
  O.poe('manopla', par(aponta(torno([[0, .118], [.013, .118], [.0168, .114], [.0172, .108], ...(n ? [[.0165, .006]] : Array.from({ length: 11 }, (_, i) => [[.0172, .102 - i * .009], [.0160, .098 - i * .009]]).flat()), [.0205, .003], [.0205, 0], [.012, -.002]], N, { quebra: 40 }), em(.226), d)));
  if (n < 2) {
    const c = e(.205); for (const s of [1, -1]) { const L = p => s > 0 ? p : E2(p); O.poe('plastico', poe(bloco(.020, .019, .020, .008, 2), M4(L(add(c, [0, 0, -.003]))))); O.poe('fosco', tubo([L(add(c, [-.018, .002, .018])), L(add(c, [.006, .002, .046])), L(add(c, [.05, -.004, .036])), L(add(c, [.100, -.008, .008])), L(add(c, [.132, -.008, -.006]))], .005, { a: .007, b: .0042, n: n ? 8 : 16, m: 8, up: [0, 1, 0] }), poe(bloco(.007, .006, .007, .005, 2), M4(L(add(c, [.134, -.008, -.007]))))); }
    if (!n) { O.poe('vermelhoP', poe(bloco(.007, .003, .006, .002, 1), M4(add(E2(c), [0, .019, -.005])))); O.poe('aluminio', poe(bloco(.006, .003, .005, .002, 1), M4(add(c, [.004, .019, -.006]))), poe(bloco(.006, .004, .003, .002, 1), M4(add(c, [0, .002, -.024])))); }
    const cb = (...p) => tubo(p, .0032, { n: n ? 10 : 24, m: 6 }); O.poe('borracha', cb(add(E2(c), [.02, .0, .018]), [-.13, 1.075, .345], [-.06, 1.045, .395], [-.025, .95, .375], [-.02, .87, .35]), cb(add(c, [-.02, .0, .018]), [.13, 1.085, .335], [.055, 1.055, .395], [.022, .95, .38], [.02, .87, .35]), cb(add(c, [-.015, -.012, .0]), [.12, .985, .315], [.05, .935, .345], [.03, .87, .345]));
  }
  O.poe('borracha', aponta(torno([[.020, .046], [.024, .040], [.023, .034], [.029, .028], [.028, .021], [.036, .014], [.045, -.004]], [28, 14, 7][n], { quebra: 60 }), noEixo(.905), [0, cos(RK), -sin(RK)]));
  // painel oval com o mostrador de LED
  { const M = M4([0, 1.022, .335], [.75, 0, 0]); O.poe('plastico', poe(junta(bloco(.058, .034, .013, .013, n ? 1 : 4), poe(bloco(.020, .026, .012, .008, 2), M4([0, -.030, .012]))), M)); if (n < 2) { const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => ({ p: [-x * .043, y * .022, -.0134], n: [0, 0, -1], u: (x + 1) / 2, v: (y + 1) / 2 })); O.poe('lcd', poe({ V, T: [0, 1, 2, 0, 2, 3] }, M)); } }
  // espelhos pequenos, ovais
  { const h = e(.185, [0, .012, .004]), ec = [.268, 1.178, .238], ne = [32, 14, 8][n]; O.poe('fosco', par(tubo([h, add(h, [.004, .055, .002]), add(h, [.034, .088, -.008]), add(ec, [-.008, -.022, .012])], .0050, { n: n > 1 ? 3 : 14, m: n ? 5 : 8 }))); const t = torno([[0, .021], [.020, .020], [.038, .014], [.047, .004], [.049, -.003], [.047, -.006], [.045, -.005]], ne, { quebra: 40 }), Me = M4(ec, [.04, PI / 2 * -1 - .18, 0], [1, .60, .92]); O.poe('plastico', par(poe(t, Me))); O.poe('espelho', par(poe(g.vira(torno([[0, -.004], [.0455, -.0045]], ne)), Me))); }
  return O.malhas();
}

// ---------- corpo ----------
// escudo: [y, z da frente, z da beirada de trás, meia largura]
const ESC = [[.185, .325, .10, .128], [.225, .350, .13, .150], [.28, .372, .175, .160], [.33, .392, .235, .165], [.40, .425, .290, .170], [.48, .500, .312, .174], [.58, .566, .318, .172], [.68, .597, .314, .165], [.76, .604, .306, .155], [.82, .592, .296, .140], [.865, .555, .286, .118], [.893, .500, .284, .090], [.905, .440, .290, .055], [.908, .385, .305, .022]];
const esc = g.spline(ESC.map(e => e[0]), ESC.map(e => e.slice(1))), nr = (y, a, b) => g.clamp((y - a) / (b - a));
const FAROL = { c: [0, .792, .600], w: .066, h: .058, inc: -.10 };
export function corpo(n) {
  const O = new Obra(), N = [16, 9, 6][n], k = [1, .4, .16][n], q = x => max(2, Math.round(x * k)), hb = n ? .02 : .007;
  const y0 = ESC[0][0], y1 = ESC.at(-1)[0], vy = v => y0 + (y1 - y0) * (1 - max(0, 1 - v) ** 1.35);
  // casca da frente, com a testa do farol
  const S = (u, v) => { const y = vy(v), [zf, zb, w] = esc(y), t = (u * 2 - 1) * PI / 2, x = pot(sin(t), .86) * w; let z = zb + (zf - zb) * pot(cos(t), .72); const fr = suave(.0, .55, cos(t)), dx = x / .098, dy = (y - .792) / .085, r = (dx ** 4 + dy ** 4) ** .25; z += .026 * suave(1.18, .74, r) * fr; z += .006 * fr * suave(.05, 0, abs(x)) * suave(.70, .62, y) * suave(.42, .5, y); return [x, y, z]; };
  const e = fora(S, q(72), q(84), p => [0, p[1], .25]), nic = g.poli([[-.074, .728], [.074, .728], [.074, .856], [-.074, .856]], .024), arcoR = p => (hypot(p[1] - R, p[2] - ZF) - .272); // buraco do farol e vão da roda
  let m = e.m; if (n < 2) m = g.refina(m, S, (p, _, l) => p[2] > .45 && l > .006 && abs(nic(p[0], p[1])) < l * .7, n ? 0 : 1, e.sg);
  m = g.corta(m, S, p => p[2] > .47 ? nic(p[0], p[1]) : 1, e.sg)[1]; m = g.corta(m, S, arcoR, e.sg)[1];
  // friso que separa a saia escura
  const cv = p => p[1] - (.300 + .235 * suave(.20, .47, p[2])); const [saia, cap] = g.corta(m, S, cv, e.sg); O.poe('pintura', cap, n < 2 ? abas(cap, hb) : 0); O.poe('grafiteE', saia, n < 2 ? abas(saia, hb) : 0); if (n < 2) O.poe('fundo', g.afunda(e.m, -.007).T.length ? g.corta(g.afunda(e.m, -.007), S, p => p[2] > .47 ? nic(p[0], p[1]) + .002 : 1, e.sg)[1] : 0);
  // lado de dentro: peito, com porta-luvas e gancho, que desce em curva até o assoalho
  const SI = (u, v) => { const y = mix(.262, .9075, v), [, zb, w] = esc(y), x = (u * 2 - 1) * (w + .001), s = abs(u * 2 - 1); return [x, y, zb + .030 * (1 - s ** 6) * suave(.30, .42, y) * suave(.90, .84, y) - .004 * s ** 12]; }; const si = fora(SI, q(36), q(60), p => [0, p[1], .6]); O.poe('plastico', si.m);
  O.poe('plastico', par(tubo([.30, .36, .45, .55, .65, .75, .83, .87, .893, .905].map(y => { const [, zb, w] = esc(y); return [w - .003, y, zb - .001]; }), .007, { n: q(40), m: n ? 6 : 10 })));
  if (n < 2) { const zi = y => esc(y)[1] + .030; O.poe('plastico', poe(bloco(.092, .058, .012, .012, n ? 1 : 3), M4([0, .655, zi(.655) - .001]))); O.poe('fosco', poe(bloco(.070, .030, .004, .004, 2), M4([0, .663, zi(.655) - .012]))); O.poe('cromoE', paraf([.050, .775, zi(.775)], [0, 0, -1], .012, 14), tubo([[0, .580, zi(.58) + .004], [0, .578, zi(.58) - .030], [0, .556, zi(.58) - .036], [0, .553, zi(.58) - .020]], .0045, { n: 14, m: 8, up: [1, 0, 0] })); if (!n) O.poe('fundo', poe(bloco(.0012, .005, .001, .0008, 1), M4([.050, .775, zi(.775) - .003]))); }
  // farol: moldura preta, aro de luz, dois projetores
  { const { c, w, h, inc } = FAROL, M = M4(c, [inc, 0, 0]), rq = (a, b, r) => g.retR(a, b, r, n ? 2 : 6), aro = (a, b, r, z0, z1, e) => { const l = rq(a, b, r).map(([x, y]) => ({ p: [x, y, z0], n: [0, 0, 1] })); l.fechado = 1; return g.varre(l, [[-e, 0], [e, 0], [e * .8, z1 - z0], [-e * .8, z1 - z0]]); }, disco = (a, b, r, z) => { const l = rq(a, b, r); return { V: [{ p: [0, 0, z], n: [0, 0, 1] }, ...l.map(([x, y]) => ({ p: [x, y, z], n: [0, 0, 1] }))], T: l.flatMap((_, i) => [0, i + 1, (i + 1) % l.length + 1]) }; };
    O.poe('verniz', poe(junta(aro(w + .003, h + .003, .022, -.030, .022, .0055)), M)); O.poe('verniz', poe(disco(w, h, .020, .002), M)); O.poe('luzD', poe(aro(w - .009, h - .009, .015, .002, .010, .0032), M));
    if (n < 2) { O.poe('refletorX', poe(junta(aro(.040, .018, .008, .002, .012, .0022)), M4(add(c, [0, .004, 0]), [inc, 0, 0]))); O.poe('ledE', ...[-.019, .019].map(x => poe(bloco(.0155, .0135, .004, .004, n ? 1 : 3), M4(add(c, [x, .004, .004]), [inc, 0, 0])))); if (!n) O.poe('refletorX', ...Array.from({ length: 7 }, (_, i) => poe(bloco(.0045, .0014, .003, .001, 1), M4(add(c, [(i - 3) * .0125, -.027, .003]), [inc, 0, 0])))); } else O.poe('ledE', poe(disco(.036, .016, .006, .006), M)); }
  // piscas em pé na lateral do escudo
  { const y = .585, [zf, zb, w] = esc(y), t = 1.02, x = pot(sin(t), .86) * w, z = zb + (zf - zb) * pot(cos(t), .72); for (const s of [1, -1]) { const M = M4([s * (x + .001), y, z + .001], [.10, s * 1.12, 0]); O.poe('verniz', poe(bloco(.0135, .038, .006, .006, n ? 1 : 3), M)); O.poe('piscaC', poe(bloco(.0075, .030, .0085, .005, n ? 1 : 3), M)); } }
  // assoalho: bandeja emborrachada, com relevos; por baixo, a caixa da bateria
  const SA = (u, v) => { const z = mix(-.185, .245, u), s = v * 2 - 1, w = .160; return [s * w, .2915 + .010 * suave(.80, .97, abs(s)) - .010 * suave(.97, 1, abs(s)), z]; }; O.poe('plastico', fora(SA, q(12), q(40), p => [p[0], 0, p[2]]).m);
  if (!n) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) O.poe('borracha', poe(bloco(.0145, .0022, .0095, .002, 1), M4([(j - 1.5) * .062 + (i % 2 ? .012 : -.012), .2925, .185 - i * .057])));
  const est = (z, t, b, w, e = 4.5) => [z, t, b, w, e, .55]; const sk = casca([est(-.33, .296, .235, .150), est(-.24, .298, .190, .158), est(-.10, .298, .172, .160), est(.08, .298, .172, .160), est(.16, .298, .180, .153), est(.24, .292, .190, .130), est(.30, .272, .210, .095)], q(24), q(48)); O.poe('grafiteE', g.corta(sk.m, sk.S, p => p[1] - .2935)[0]); if (n < 2) O.poe('filete', par(tubo([[.1610, .284, .16], [.1612, .284, .0], [.1605, .284, -.14], [.158, .288, -.22]], .0022, { n: 16, m: 5 })));
  // traseira: caixa do banco escura e ovo pintado
  const tr = casca([[-.885, .628, .560, .030, 2.2, .5], [-.875, .652, .535, .072, 2.4, .5], [-.84, .676, .512, .108, 2.6, .5], [-.77, .690, .490, .139, 2.7, .48], [-.68, .694, .468, .158, 2.8, .46], [-.56, .690, .445, .168, 2.8, .45], [-.45, .682, .400, .168, 2.8, .46], [-.36, .674, .318, .164, 3.0, .45], [-.27, .666, .278, .160, 3.2, .45], [-.19, .660, .276, .150, 3.2, .45], [-.135, .654, .278, .128, 3.0, .45], [-.112, .640, .290, .095, 2.6, .5]], q(80), q(96));
  const curvaP = g.poliCurvo([[-.13, .72], [-.165, .640], [-.215, .545], [-.30, .455], [-.42, .405], [-.56, .425], [-.72, .455], [-.92, .50], [-1.0, .60], [-.95, .75], [-.5, .78]]), roT = p => hypot(p[1] - R, p[2] - ZT) - .262; let tm = g.corta(tr.m, tr.S, roT)[1]; if (n < 2) tm = g.refina(tm, tr.S, (p, _, l) => l > .007 && abs(curvaP(p[2], p[1])) < l * .6, n ? 0 : 1); const [ovo, cx] = g.corta(tm, tr.S, p => curvaP(p[2], p[1])); O.poe('pintura', ovo, tampa(tr, 0, 48), n < 2 ? abas(ovo, hb) : 0); O.poe('plastico', cx, tampa(tr, 1, 48), n < 2 ? abas(cx, hb, .006) : 0);
  if (n < 2) O.poe('fundo', g.afunda(tr.m, -.010));
  if (n < 2) { O.poe('fosco', poe(bloco(.030, .020, .006, .006, 2), M4([.040, .470, -.108], [.06, 0, 0]))); O.poe('cromoE', paraf([-.045, .475, -.108], [0, .05, 1], .011, 14)); } // tomada de carga e chave do banco
  // banco: nariz cheio, dois lugares, costura
  const alma = g.spline([-.80, -.74, -.66, -.55, -.43, -.32, -.21, -.11, -.025], [[.770, .706, .108], [.780, .698, .116], [.787, .690, .126], [.787, .684, .135], [.776, .676, .142], [.765, .658, .145], [.762, .636, .142], [.760, .616, .134], [.750, .610, .124]]);
  const Sb = (u, v) => { const z = mix(-.80, -.025, .5 - .5 * cos(g.clamp(u) * PI)), [t, b, w] = alma(z), f = (d, r, e) => d >= r ? 1 : max(0, 1 - (1 - d / r) ** e) ** (1 / e), k = f(z + .80, .075, 2.3) * f(-.025 - z, .070, 2.2), a = v * 2 * PI, c = pot(cos(a), .72), q = pot(sin(a), .74), h = (t - b) / 2; return [c * w * (1 - .62 * (1 - k)) * (k > .02 ? 1 : k * 50), (t + b) / 2 + q * h * k, z]; };
  const bc = fora(Sb, q(80), q(64), p => [0, .72, g.clamp(p[2], -.7, -.12)]); O.poe('bancoP', bc.m); if (!n) for (const a of [.62]) { const l = Array.from({ length: 60 }, (_, i) => { const u = mix(.04, .97, i / 59), p = bc.S(u, a / 6.28319), nn = g.normalDe(bc.S, u, a / 6.28319), o = p[1] < .7 ? -1 : 1; return { p: add(p, g.dot(nn, [1, .5, 0]) > 0 ? nn : g.mul(nn, -1), .0004 * o), n: [0, 1, 0] }; }); O.poe('costura', par(g.varre(l, g.elipse(.0013, .0011, 5)))); }
  // encosto da garupa e alças
  O.poe('bancoP', poe(almofada(.106, .056, .030, .018, n), M4([0, .925, -.876], [-.13, 0, 0]))); O.poe('plastico', poe(almofada(.092, .044, .004, .014, n), M4([0, .921, -.891], [-.13, 0, 0]))); O.poe('fosco', par(tubo([[.066, .945, -.892], [.068, .89, -.886], [.078, .81, -.872], [.100, .745, -.850], [.118, .715, -.800], [.140, .708, -.70], [.147, .700, -.60]], .0085, { n: q(36), m: n ? 6 : 10 })));
  // lanterna, piscas, para-barro (sem placa: não precisa)
  O.poe('verniz', poe(bloco(.064, .030, .014, .012, n ? 1 : 4), M4([0, .600, -.880], [.12, 0, 0]))); O.poe('vermelhoL', poe(bloco(.056, .0225, .012, .010, n ? 1 : 4), M4([0, .600, -.8865], [.12, 0, 0]))); if (n < 2) O.poe('refletorX', ...[-1, 0, 1].map(i => poe(bloco(.013, .003, .003, .001, 1), M4([i * .032, .6005, -.8985], [.12, 0, 0]))));
  for (const s of [1, -1]) { O.poe('fosco', barra([s * .05, .548, -.850], [s * .098, .545, -.872], .006, N)); O.poe('plastico', aponta(torno([[0, .012], [.014, .011], [.021, .002], [.0215, -.006], [.019, -.009]], [20, 10, 6][n]), [s * .108, .545, -.872], [0, 0, 1])); O.poe('ambarT', aponta(torno([[0, .006], [.012, .0045], [.0185, 0]], [20, 10, 6][n]), [s * .108, .545, -.880], [0, 0, -1])); }
  { const pb = g.curva([[0, .520, -.845], [0, .470, -.872], [0, .40, -.900], [0, .335, -.915]]), Sp = (u, v) => { const p = pb(u), s = v * 2 - 1, w = mix(.058, .076, sin(u * PI * .9)); return [s * w, p[1], p[2] + .022 * abs(s) ** 3]; }, pm = fora(Sp, q(18), q(16), p => [p[0], p[1], 0]); O.poe('plastico', pm.m, n < 2 ? abas(pm.m, .012, .005, .0012) : 0); O.poe('vermelhoL', aponta(torno([[0, .005], [.018, .004], [.021, 0]], [20, 10, 6][n]), [0, .412, -.898], [0, .1, -1])); }
  { const Si = (u, v) => { const a = mix(-1.30, .85, u), s = v * 2 - 1, r = .244 - .014 * abs(s) ** 3; return [s * .058, R + cos(a) * r, ZT + sin(a) * r]; }; O.poe('fundo', fora(Si, q(24), q(8), () => [0, R, ZT]).m); }
  // balança, capa do motor, amortecedores
  O.poe('quadro', barra([-.105, .245, -.315], [.105, .245, -.315], .017, N)); const bl = extru([[-.300, .222], [-.300, .262], [-.42, .254], [-.60, .238], [-.660, .226], [-.668, .205], [-.655, .188], [-.60, .184], [-.44, .200]], .068, .092, .005, { macia: n ? 0 : 2, ang: 70 }); O.poe('aluminio', par(bl));
  O.poe('cromoE', barra([-.100, R, ZT], [.100, R, ZT], .0075, 10)); if (n < 2) O.poe('paraf', par(paraf([.096, R, ZT], [1, 0, 0], .0135, 6)));
  const a0 = [.104, .232, -.648], a1 = [.104, .490, -.590], dA = g.norm(g.sub(a1, a0)); O.poe('cromoE', par(barra(a0, a1, .0075, N))); O.poe('fosco', par(barra(add(a0, dA, .165), a1, .0155, N))); if (n < 2) { const vt = 8, ns = n ? 40 : 112; O.poe('mola', par(tubo(Array.from({ length: ns + 1 }, (_, i) => { const t = i / ns, a = t * vt * 2 * PI, p = add(a0, dA, .025 + t * .165), Y = g.cross(dA, [1, 0, 0]); return add(add(p, [1, 0, 0], cos(a) * .0205), Y, sin(a) * .0205); }), .0038, { n: ns, m: n ? 4 : 6, up: dA }))); } else O.poe('mola', par(barra(add(a0, dA, .025), add(a0, dA, .19), .022, 6)));
  if (n < 2) O.poe('borracha', tubo([[.070, R, ZT + .02], [.098, .225, -.56], [.096, .262, -.42], [.08, .285, -.32]], .0045, { n: 16, m: 6 }));
  // pedaleiras dobráveis da garupa e cavalete
  O.poe('cromoE', par(barra([.140, .305, -.375], [.176, .305, -.378], .008, 8))); O.poe('borracha', par(poe(bloco(.034, .0085, .013, .006, n ? 1 : 2), M4([.205, .305, -.380]))));
  if (n < 2) O.poe('quadro', barra([-.09, .178, -.235], [.09, .178, -.235], .009, 8), par(tubo([[.088, .178, -.235], [.092, .150, -.300], [.098, .125, -.395]], .0085, { n: 10, m: 8 })), par(tubo([[.10, .175, .22], [.10, .165, .05], [.10, .165, -.20], [.10, .20, -.31]], .011, { n: 14, m: 8 })));
  return O.malhas();
}
export function pezinho() { const O = new Obra(); O.poe('quadro', barra([0, 0, 0], [.095, -.168, .045], .0080, 10), poe(bloco(.016, .010, .014, .005, 1), M4([0, 0, 0])), poe(bloco(.018, .0035, .014, .003, 1), M4([.098, -.1715, .046]))); return O.malhas(); }
export const moto = n => ({ corpo: corpo(n), garfo: direcao(n), roda: roda(0, n), rodat: roda(1, n), eixo: { rf: R, rt: R, zf: ZF, zt: ZT, rk: RK, pv: PV, pez: PEZ } });
export const MATERIAIS = { ligaP: [0x74787c, .34, .7, .5, 6], grafiteE: [0x3b3e42, .46, .15, .35, 0], costura: [0x3d3d3f, .8, 0, 0, 0], luzD: [0xf4f7fa, .2, 0, 1, 12], ledE: [0xeef3f6, .10, .5, 1, 12] };
