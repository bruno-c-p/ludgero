// Kombi 1.4 Flex Standard (2006 a 2013): teto alto, porta corrediça do lado do carona, grade preta do radiador. Pele em kombi_forma.js, peças em quadrado.js, interior em kombi_dentro.js. Riscos tirados das fotos.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as Pc from './pecas.js'; import { dentro, dentroDeLonge, MATERIAIS as MD } from './kombi_dentro.js'; import { S, SF, EIXO, ARCO, CAIXA, FAROL, rebaixo } from './kombi_forma.js';
const { add, norm, mix } = g, sim = Q.sim;
export const MATERIAIS = { ...MD, segunda: [0xffffff, .16, 0, 1, 14], rodaB: [0xcfd1cf, .34, .25, .5, 0], ambarC: [0xf0850f, .14, 0, 1, 4] };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0008, .0035, .0110], peso: [.05, .40, .012], lisa: { pintura: .6, segunda: .6 } };
// ---------- recortes ----------
const brisa = Q.deFace(sim([[0, 1.802], [.234, 1.799], [.44, 1.787], [.575, 1.764], [.650, 1.722], [.697, 1.645], [.733, 1.524], [.763, 1.376], [.764, 1.336], [.735, 1.312], [0, 1.302]]), .030, 1.2);
const portaV = Q.lado([[1.738, 1.332], [1.720, 1.406], [1.659, 1.582], [1.606, 1.690], [1.572, 1.706], [.903, 1.706], [.868, 1.680], [.866, 1.345], [.890, 1.322], [1.714, 1.322]], .018), meioV = Q.lado([[.696, 1.679], [.670, 1.710], [-.342, 1.710], [-.369, 1.676], [-.363, 1.344], [-.336, 1.316], [.668, 1.316], [.696, 1.348]], .024);
const trasV = Q.lado([[-.494, 1.681], [-.521, 1.712], [-1.481, 1.712], [-1.563, 1.655], [-1.602, 1.515], [-1.626, 1.362], [-1.602, 1.328], [-.517, 1.332], [-.490, 1.364]], .024), vigia = Q.deFace(sim([[0, 1.678], [.496, 1.676], [.529, 1.643], [.553, 1.518], [.571, 1.371], [.544, 1.331], [0, 1.326]]), .024, -1.2);
const porta = Q.lado([[1.690, 1.722], [.809, 1.730], [.803, 1.275], [.801, .797], [1.351, .799], [1.440, .770], [1.520, .690], [1.567, .540], [1.605, .452], [1.950, .448], [1.985, .60], [1.984, .827], [1.972, 1.029], [1.942, 1.165], [1.880, 1.250], [1.815, 1.300], [1.775, 1.420]], .018, 2, .50), corre = Q.lado([[.756, 1.733], [.755, .466], [-.435, .462], [-.449, 1.733]], .012);
const tampa = Q.deFace(sim([[0, 1.716], [.572, 1.714], [.604, 1.65], [.629, 1.488], [.635, 1.255], [.635, 1.005], [.602, .967], [0, .967]]), .020, -1.2), cofre = Q.deFace(sim([[0, .920], [.478, .918], [.479, .576], [0, .576]]), .006, -1.2, 0);
const tela = Q.deFace(sim([[0, 1.178], [.462, 1.177], [.461, 1.060], [0, 1.058]]), .006, 1.2, 0), pisca = Q.deFace(sim([[.477, 1.169], [.608, 1.169], [.607, 1.065], [.480, 1.065]]), .010, 1.2, 0), piscaM = p => p[2] < 1.2 ? 1 : Math.max(Math.abs(Math.abs(p[0]) - .543) - .066, Math.abs(p[1] - 1.117) - .052);
const farol = p => p[2] < 1.2 ? 1 : Math.hypot(Math.abs(p[0]) - FAROL[0], p[1] - FAROL[1]) - .106, lant = p => p[2] > -1.2 ? 1 : lantP(Math.abs(p[0]), p[1]), lantP = g.poli(g.macia([[.660, .609], [.672, .595], [.752, .595], [.766, .609], [.765, .893], [.752, .908], [.672, .908], [.660, .894]], 2), .006), freio = p => p[2] > -1.2 ? 1 : Math.max(Math.abs(p[0]) - .148, Math.abs(p[1] - 1.811) - .019);
// nove fendas de ar na coluna de trás
const fendas = p => { if (Math.abs(p[0]) < .5 || p[1] < 1.35 || p[1] > 1.74) return 1; const i = Math.max(0, Math.min(8, Math.round((1.702 - p[1]) / .0405))), y = 1.702 - i * .0405, k = i / 8; return Math.max(Math.abs(p[1] - y) - .0125, Math.abs(p[2] - mix(-1.700, -1.772, k)) - mix(.052, .066, k)) ; };
const linhaCor = p => 1.212 - p[1], PALHETAS = [[-.23, -.71, 1.322, 1.392], [.445, -.115, 1.322, 1.412]];
const TANQUE = [[1, .806, -1.636, 1], [-1, 1.090, -1.627, 1.35]];
function choque(c, s, planta) {
  const y = .464, pf = Q.quinas([[-.078, -.045], [-.078, -.004], [-.066, .010], [-.040, .021], [0, .025], [.040, .021], [.066, .010], [.078, -.004], [.078, -.045]]), l = Q.parachoque(c, { planta, y, perfil: pf, s, mat: 'segunda', n: 56 });
  for (const k of [0, l.length - 1]) { const a = l[k], b = l[k ? k - 1 : 1], d = norm(g.sub(a.p, b.p)), V = [], T = [], n = 5; for (let j = 0; j <= n; j++) { const t = j / n * Math.PI / 2, e = Math.cos(t), f = Math.sin(t) * .035; for (const [h, q] of pf) V.push({ p: add([a.p[0] + d[0] * f, a.p[1] + h * (.45 + .55 * e), a.p[2] + d[2] * f], a.n, (q + .045) * e - .045), n: norm(add(g.mul(a.n, e * Math.max(0, q + .01) * 20 + .1), d, Math.sin(t) + .05)) }); } const w = pf.length; for (let j = 0; j < n; j++) for (let i = 0; i < w - 1; i++) { const q = j * w + i; T.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } c.O.poe('segunda', { V, T }); }
}
// caixa de plástico da grade, com seis vãos de lâmina no meio e a tela miúda embaixo
function grade(c) {
  const { O, med, fino, R } = c, X = y => mix(.366, .350, (y - .54) / .5), zc = (x, y) => 2.196 - .10 * x * x - .012 * g.suave(1.0, 1.04, y), D = (u, v) => { const y = mix(.535, 1.040, v); return [(u * 2 - 1) * X(y), y, zc((u * 2 - 1) * X(y), y)]; };
  const vaos = [.990, .937, .883, .831, .777, .724].map(y => [y, .0165]).concat([[.6135, .055]]), f = p => Math.min(...vaos.map(([y, h]) => Math.max(Math.abs(p[1] - y) - h, Math.abs(p[0]) - .325)));
  let m = g.grade(D, R(40), R(56), 1); m = g.refina(m, D, (p, _, l) => l > (fino ? .006 : .016) && Math.abs(f(p)) < l * .6, med ? 2 : 1, 1); const borda = g.bordas(m); m = med ? g.corta(m, D, f, 1)[1] : m; O.poe('plasticoC', m);
  if (med) for (const l of g.bordas(m, v => v.c)) O.poe('plastico', g.dobra(l, .016, .003)); for (const l of borda) O.poe('plasticoC', g.dobra(g.passo(l, fino ? .012 : .04, 0), .085, .010)); if (!med) return;
  O.poe('fundo', g.poe(g.bloco(.338, .240, .002, .001, 1), g.M4([0, .79, 2.150]))); const lam = (y, h, r) => O.poe('plastico', g.varre(g.lin(R(16), -.333, .333).map(x => ({ p: [x, y, zc(x, y) - r], n: [0, 0, 1] })), [[-h, -.016], [-h, 0], [h, 0], [h, -.016]])); for (const [y] of vaos.slice(0, 6)) lam(y, .0042, .007); for (let i = -2; i <= 2; i++) lam(.6135 + i * .0185, .0036, .006); for (const x of [-.285, -.142, 0, .142, .285]) O.poe('plastico', g.poe(g.bloco(.0022, .056, .004, .001, 1), g.M4([x, .6135, zc(x, .6135) - .016])));
  Q.emblema(c, [0, .884, zc(0, .884) + .010], [0, 0, 1], 1.55); O.poe('plastico', Pc.aponta(g.torno([[.077, .004], [.079, .000], [.079, -.03]], R(40)), [0, .884, zc(0, .884) + .010], [0, 0, 1]));
}
function roda(k) {
  const r = EIXO.r, h = .070, q = Q.rodaAco(k, { r, aro: .190, larg: .140, furos: 20, fw: .0095, fh: .0070, rm: .143, tampa: 0, mat: 'rodaB' }), N = Math.max(14, Math.round(64 * k));
  const cal = g.torno([[0, h + .010], [.022, h + .009], [.026, h + .002], [.040, h - .001], [.070, h - .004], [.098, h - .013], [.114, h - .027], [.119, h - .036]], N, { quebra: 60 }); q.rodaB = g.junta(q.rodaB, cal); delete q.cromoR; return q;
}
export function carro(nivel = 0) {
  const c = Q.obra({ S, SF, caixa: CAIXA, arcos: ARCO, cintura: 1.25, fundoZ: -2.0, piso: .42, tintaLonge: 1, frio: p => p[2] - 1.95, barriga: p => p[1] - .415 - .02 * g.suave(1.6, 2.0, Math.abs(p[2])), tinta: [{ f: linhaCor, mat: 'segunda' }], linhas: nivel ? [] : [linhaCor],
    vincos: [p => Math.abs(p[1] - 1.235) - .035, p => Math.abs(p[0]) < .55 || p[1] > .85 ? 1 : Math.abs(ARCO.reduce((s, a) => Math.min(s, a.f(p)), 9) - .054) - .012, p => p[2] < 1.8 || p[1] > 1.25 ? 1 : Math.abs(Math.hypot(Math.abs(p[0]) - FAROL[0], p[1] - FAROL[1]) - .146) - .022, p => Math.abs(p[1] - 1.738) - .012, p => rebaixo(p) - .016],
    furos: [tela, pisca, farol, lant, fendas], portas: [porta, corre, tampa, cofre],
    vidros: [{ f: brisa, mat: 'vidroF', frita: .014, borr: [.0170, .0060, 0] }, { f: portaV, mat: 'vidroG', borr: [.0130, .0050, 0] }, { f: meioV, mat: 'vidroG', borr: [.0150, .0055, 0] }, { f: trasV, mat: 'vidroG', borr: [.0150, .0055, 0] }, { f: vigia, mat: 'vidroG', borr: [.0160, .0060, 0] }] }, nivel), { O, med, fino, R } = c;
  // frente
  Q.grade(c, { f: tela, ys: [1.075, 1.0955, 1.116, 1.1365, 1.157], x: .455, mat: 'plasticoC', h: .0050, incl: .8, recuo: .003, fundo: .04, aroR: .0035 }); grade(c);
  Q.lente(c, { f: pisca, partes: [['plastico', p => -piscaM(p) - .008], ['ambarC', null]], canelas: 'x', passo: .009, alto: .006, fundo: .02, risco: null });
  for (const s of [1, -1]) { const fr = Pc.farol(.094, c.k), p = c.deFrente(s * .43, .73).p, a = [s * FAROL[0], FAROL[1], 2.134]; for (const n in fr) if (med || n !== 'lampada') O.poe(n === 'cromo' ? 'pintura' : n, Pc.aponta(fr[n], a, [0, 0, 1])); O.poe('pintura', Pc.aponta(g.torno([[.106, .001], [.1125, -.002], [.117, -.010], [.120, -.035]], R(64)), a, [0, 0, 1])); O.poe('fundo', Pc.aponta(g.torno([[.118, -.020], [.09, -.022], [0, -.09]], R(32)), a, [0, 0, 1])); }
  choque(c, 1, [[0, 2.236], [.30, 2.228], [.57, 2.202], [.72, 2.156], [.795, 2.090], [.820, 2.030]]); choque(c, -1, [[0, -2.178], [.40, -2.172], [.68, -2.146], [.805, -2.085], [.858, -1.985], [.872, -1.87]]);
  if (med) for (const s of [1, -1]) for (const y of [.444, .482]) O.poe('cromo', Pc.aponta(g.torno([[0, .005], [.006, .004], [.008, 0]], 10), [s * .672, y, 2.200], norm([s * .3, 0, 1])));
  // lado
  if (med) for (const s of [1, -1]) { for (const [z, y0, y1, w] of [[1.526, 1.330, 1.698, .010], [.172, 1.322, 1.704, .009]]) { const l = g.lin(R(10), y0, y1).map(y => c.deLado(z, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(w, .003, .002))); } }
  if (med) { Q.faixa(c, { z0: -.46, z1: -1.69, y: 1.243, perfil: [[-.0045, -.010], [-.0045, .0020], [.0045, .0020], [.0045, -.010]], mat: 'fundo', n: 20 }); for (const [s, y, z, e] of TANQUE) { const h = c.deLado(z, y, s); O.poe('plastico', g.poe(Pc.aponta(g.torno([[0, .010], [.012, .010], [.015, .006], [.032, .005], [.041, .003], [.046, -.004]], R(32)), [0, 0, 0], h.n), g.M4(h.p).multiply(new (g.M4([0, 0, 0]).constructor)().makeScale(1, e, 1)))); } }
  Q.macaneta(c, .885, 1.080, { l: .058, chave: 0, alto: .010 }); Q.macaneta(c, .672, 1.080, { l: .058, chave: 0, alto: .010, lados: [-1] });
  Q.retrovisor(c, { em: [.935, 1.412, 1.585], base: [1.262, 1.620], w: .068, h: .094, f: .030, r: .020 }); Q.palhetas(c, PALHETAS);
  { const [m] = g.corta(c.inteiro, S, p => Math.max(Math.abs(Math.abs(p[1] - 1.540) - 0) - .185, Math.abs(p[2] + 1.735) - .108, .5 - Math.abs(p[0]))); O.poe('fundo', g.afunda(m, -.020)); }
  // traseira
  Q.lente(c, { f: lant, partes: [['ambar', p => .806 - p[1]], ['vermelhoG', p => .678 - p[1]], ['re', null]], canelas: 'y', passo: .0085, alto: .016, fundo: .02, aro: null }); if (med) for (const l of g.bordas(g.corta(c.inteiro, S, lant)[0], v => v.c)) O.poe('plasticoC', g.varre(g.passo(l, fino ? .012 : .03, 1), g.elipse(.0050, .0120, 8, .003)));
  { const [m] = g.corta(c.inteiro, S, freio); O.poe('vermelhoL', g.afunda(m, .012)); for (const l of g.bordas(m, v => v.c)) O.poe('vermelhoL', g.dobra(Q.desce(l, .012), .014, .003)); }
  Q.placas(c, [0, .482, 2.268], [0, .738, c.deTras(0, .738).p[2] - .006], { nf: [0, 0, 1], nt: [0, .02, -1] });
  if (med) { for (const y of [1.010, .617]) { const h = c.deTras(0, y); O.poe('plastico', Pc.aponta(g.bloco(.016, .026, .014, .006, 3), add(h.p, h.n, .006), h.n)).poe('cromo', Pc.aponta(g.torno([[0, .004], [.007, .004], [.009, 0]], 12), add(add(h.p, h.n, .021), [0, .010, 0]), h.n)); } for (const s of [1, -1]) { const h = c.deTras(s * .345, .922); O.poe('pintura', Pc.aponta(g.bloco(.012, .010, .020, .004, 2), h.p, h.n)); }
    { const h = c.deTras(0, 1.151); Q.emblema(c, add(h.p, h.n, .002), h.n, 1.15); } Q.escreve(c, 'KOMBI', .030, (x, y) => c.deTras(-.40 - x, 1.045 + y), { mat: 'plasticoC' }); }
  Q.porBaixo(c, EIXO, { z0: -2.02, z1: 2.02, x: .76, y: .405, esc: [.45, -.10] });
  dentroDeLonge(c); return { ...(fino ? dentro({ S, PALHETAS }) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(roda([1, .5, .2][nivel])).filter(x => x[1])), eixo: EIXO };
}
