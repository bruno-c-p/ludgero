// Chevrolet S10 De Luxe cabine simples, 1995 a 1997, motor 2.2 a gasolina e tração traseira: o que só ela tem. A pele está em s10_forma.js e a montagem em serie.js.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as s from './serie.js'; import { dentro } from './serie_dentro.js'; import { forma, EIXO, ARCO, CACAMBA } from './s10_forma.js';
const { add, norm, mix, suave } = g, AB = p => Math.abs(p[0]);
// recortes, lidos nas fotos
const vPorta = s.deLado([[.615, 1.146], [.640, 1.262], [.300, 1.562], [.250, 1.580], [-.180, 1.582], [-.206, 1.166]], .022);
const brisa = (() => { const f = s.poli(s.sim([[0, 1.186], [.35, 1.180], [.742, 1.158], [.668, 1.360], [.592, 1.570], [.545, 1.586], [.25, 1.594], [0, 1.596]]), .034); return p => p[2] < 0 || p[2] > 1.04 ? 1 : f(p[0], p[1]); })();
const vigia = (() => { const f = s.poli(s.sim([[0, 1.232], [.630, 1.232], [.478, 1.566], [0, 1.574]]), .034); return p => p[2] > -.05 || p[2] < -.56 ? 1 : f(p[0], p[1]); })();
const porta = s.deLado([[.968, .452], [.972, .730], [.950, .960], [.872, 1.128], [.690, 1.292], [.310, 1.612], [-.214, 1.620], [-.240, 1.160], [-.264, .950], [-.264, .452]], .022);
const corte = Object.assign(p => Math.max(p[2] + .434, p[1] - 1.166), { meio: .0055 }), capo = s.porCima(s.sim([[0, 1.120], [.35, 1.085], [.690, .985], [.704, 1.240], [.674, 1.560], [.672, 1.850], [.648, 2.6], [0, 2.6]]), .02, .915), tampa = s.atras(s.sim([[0, .762], [.752, .762], [.752, 1.4], [0, 1.4]]), .012), paraF = p => Math.max(p[1] - .7135, 1.765 - p[2]);
const farol = s.naFrente2([[.394, .771], [.374, .796], [.400, .910], [.664, .915], [.688, .776]], .012), pisca = s.naFrente2([[.695, .776], [.671, .915], [.744, .917], [.754, .778]], .008);
const grade = s.naFrente(s.sim([[0, .754], [.196, .755], [.248, .786], [.316, .902], [0, .906]]), .014), entrada = s.naFrente(s.sim([[0, .490], [.232, .490], [.206, .574], [0, .576]]), .008), boca = s.naFrente2([[.316, .490], [.300, .574], [.622, .572], [.600, .488]], .010);
const lanterna = p => Math.max(p[1] - 1.122 + .21 * (p[2] + 2.40), .921 - p[1], .764 - AB(p), p[2] + 2.186), yF = z => .6735 - .0165 * z;
function pecas(T) {
  const { O, fino, med, fr, tr, lat } = T, cx = (a, b, c, p, q = [0, 0, 0], r = .008) => g.poe(g.bloco(a, b, c, r, fino ? 3 : 1), g.M4(p, q));
  // frente: grade pequena com travessas pintadas, farol inclinado com o pisca âmbar na ponta, três vãos no para-choque
  s.nicho(T, grade, .045, 'fundo', 'plastico'); if (med) { s.barras(T, grade, [.830], { mat: 'pintura', larg: .0060, fundo: .014, d: -.008 }); for (const x of [-.150, 0, .150]) O.poe('plastico', g.varre(g.lin(8, .760, .900).map(y => fr(x, y)).filter(Boolean).map(h => ({ p: add(h.p, h.n, -.012), n: h.n })), g.retR(.0045, .014, .0012, 1))); }
  { const h = fr(0, .830); T.emb(O, { p: add(h.p, h.n, .004), n: h.n }, .040); }
  s.farolDe(T, farol, { prof: .070, conchas: [[.545, .846, .054]] }); s.lente(T, pisca, 'ambar', { eixo: 0 }); if (med) for (const f of [farol, pisca]) s.moldura(T, f, .0020, .0026, 'preto', { vezes: 0, passo: .006 });
  s.nicho(T, entrada, .050, 'fundo', 'plastico'); s.nicho(T, boca, .055, 'fundo', 'plastico'); // vãos abertos onde iriam os faróis de neblina, que eram opcionais
  // friso de borracha da lateral, um por peça
  const est = [[-.027, -.003], [-.027, .006], [-.021, .012], [-.004, .012], [-.002, .009], [.002, .009], [.004, .012], [.021, .012], [.027, .006], [.027, -.003]]; for (const [a, b] of [[.950, -.250], [-.446, -.905]]) s.friso(T, a, b, yF, fino ? est : s.perfilFriso(.027, .012), 'plastico', { n: 22 });
  // traseira: lanterna que dobra a quina, tampa com puxador preto, para-choque de aço com ponteira de plástico
  if (med) { s.lanternaDe(T, lanterna, [[p => p[1] - .966, 're'], [p => p[1] - 1.052, 'vermelho']], 'ambar'); s.moldura(T, lanterna, .0035, .0040, 'preto', { vezes: 0 }); } else s.lente(T, lanterna, 'vermelho');
  if (med) { const nome = (t, x, y, h, mat, larg, traco) => s.letreiro(O, t, (u, v) => { const q = tr(x - u, y + v); return { p: add(q.p, q.n, .0008), n: q.n }; }, h, { mat, larg, traco, alto: .0024 }); nome('S10', .640, .820, .060, 'cromo', 1.1, .16); nome('DE LUXE', -.330, .824, .032, 'cromo', 1, .14); const h = tr(0, 1.030); O.poe('preto', Pc.aponta(g.bloco(.006, .036, .062, .006, 3), h.p, h.n)); T.emb(O, tr(0, .910), .040);
    for (const sd of [1, -1]) s.letreiro(O, 'S10', (a, b) => { const q = lat(sd > 0 ? .800 - a : .640 + a, .740 + b, sd); return { p: add(q.p, q.n, .0010), n: q.n }; }, .048, { mat: 'cromo', traco: .17, larg: 1.05 }); }
  const pf = [[-.108, -.090], [-.108, -.012], [-.096, 0], [-.030, .006], [.070, .006], [.096, 0], [.108, -.012], [.108, -.090]];
  s.lamina(T, { frente: 0, y: .625, ang: .53, fora: .088, pf, mat: 'pintura', zc: 1.45 }); for (const q of [1, -1]) s.lamina(T, { frente: 0, y: .625, ang: 1.0, de: q > 0 ? .52 : -1, ate: q > 0 ? 1 : -.52, fora: .092, pf: pf.map(([a, b]) => [a * 1.05, b]), mat: 'plastico', zc: 1.45 }); O.poe('plastico', cx(.46, .010, .050, [0, .722, -2.450]));
  s.placas(T, { yf: .620, zf: fr(0, .620).p[2] + .010, yt: .620, zt: tr(0, .625).p[2] - .106 });
  // caçamba: assoalho nervurado e as duas barras da janela corrediça
  if (med) { for (let i = -6; i <= 6; i++) O.poe('pintura', cx(.020, .006, .875, [i * .077, CACAMBA.y + .002, -1.450], [0, 0, 0], .004)); for (const x of [-.215, .215]) O.poe('preto', g.varre(g.lin(8, 1.236, 1.562).map(y => tr(x, y)).filter(h => h && h.p[2] > -.6).map(h => ({ p: add(h.p, h.n, .001), n: h.n })), g.retR(.010, .005, .002, 1))); }
  // chassi: longarinas, feixes de mola, diferencial, tanque e o motor aparecendo por baixo
  if (med) { for (const q of [1, -1]) O.poe('fundo', cx(.036, .050, 2.05, [q * .42, .470, -.16]), cx(.030, .015, .54, [q * .50, .415, EIXO.zt + .02], [0, 0, 0], .006), cx(.050, .08, .10, [q * .46, .37, EIXO.zd - .02])); O.poe('fundo', cx(.22, .11, .34, [.03, .420, 1.26]), cx(.12, .09, .34, [.02, .410, .62]), cx(.15, .085, .46, [.56, .500, -.62]), cx(.56, .040, .05, [0, .47, -2.12])); O.poe('fundo', Pc.tubo([[0, .40, .30], [0, .37, -.5], [0, EIXO.r, EIXO.zt + .1]], .032, { n: 6, m: 10 })); }
  s.espelhos(T, { c: [.985, 1.222, .600], w: .100, h: .070, f: .052, r: .040, base: [.690, 1.165], mat: 'pintura', haste: .024 });
  if (med) { s.macaneta(T, -.172, 1.017, { w: .070, h: .030, tipo: 'puxa', mat: 'preto', fundo: 'preto' }); O.poe('preto', Pc.tubo([[-.690, 1.120, 1.150], [-.692, 1.16, 1.145], [-.700, 1.95, 1.090]], .0024, { n: 6 }));
    const h = lat(-.660, .860, 1); O.poe('dobra', Pc.aponta(g.varre(Object.assign(g.lin(33).slice(0, -1).map(t => { const a = t * Math.PI * 2; return { p: [.0004, Math.sin(a) * .070, Math.cos(a) * .070], n: [1, 0, 0] }; }), { fechado: 1 }), g.retR(.0014, .0006, .0004, 1)), h.p, h.n)); }
}
// liga leve de seis raios, com as porcas à mostra
const roda = k => s.rodaDe({ r: EIXO.r, aro: .204, larg: .225, k, flanco: .98, passos: 96, pf: [[.214, -.016], [.2165, -.007], [.212, -.002], [.204, -.010], [.196, -.034], [.180, -.034], [.150, -.022], [.110, -.012], [.080, -.012], [.055, -.020], [.030, -.022]], mat: 'rodaP',
  furo: (r, a) => { const n = 6, P = Math.PI * 2 / n, d = (.5 - Math.abs(((a / P) % 1 + 1) % 1 - .5)) * P, u = r * Math.cos(d), v = r * Math.sin(d), w = mix(.022, .062, suave(.098, .165, u)); return Math.max(v - w, .106 - u, r - .184); },
  centro: (h, N) => ({ preto: g.junta(...g.lin(7).slice(0, 6).map(t => { const a = (t + 1 / 12) * Math.PI * 2; return g.poe(g.torno([[0, .0010], [.011, .0010], [.012, -.004]], 12), g.M4([h - .008, Math.cos(a) * .066, Math.sin(a) * .066])); })), cromoE: g.torno([[0, h + .006], [.028, h + .005], [.034, h - .002], [.036, h - .020]], 28) }) });
export const MATERIAIS = { rodaP: [0xb9bbbc, .30, .60, .40, 6], tecido: [0x6c6d70, .95, 0, 0, 17], tecidoE: [0x4b4c4f, .95, 0, 0, 17], plasticoP: [0x6b6d70, .66, 0, 0, 19], plasticoC: [0x74767a, .68, 0, 0, 19], forroV: [0xb4b1aa, .85, 0, 0, 19] };
export const ALIVIO = { solta: 1, erro: [.0005, .0016, .010], peso: [.02, .02, .012], lisa: { pintura: .20 } };
export const carro = s.serie({ forma, EIXO, ARCO, comp: 4.80, alt: 1.66, larg: .87, cintura: 1.13, fogo: 1.08, rigido: 1, escape: [-.55, .365, -2.12, .026],
  barriga: z => mix(mix(.418, .424, suave(1.75, 1.85, z)), .440, suave(-1.72, -1.78, z)), costas: y => y > 1.186 || y < .52 ? -.535 : -.412,
  janelas: [vPorta], brisa, vigia, frisoJ: { borracha: .012 }, frisoB: { borracha: .014 },
  paineis: [porta, corte, capo, tampa, paraF], furos: [farol, pisca, grade, entrada, boca, lanterna], beico: 'pintura', finos: [p => p[2] < -.46 && p[1] > 1.0 ? p[1] - 1.108 : 1, p => p[2] > 1.60 ? p[1] - .722 : 1, p => p[2] > 1.60 ? p[1] - .706 : 1, p => p[2] > 1.60 ? p[1] - .690 : 1, ...[ARCO.d, ARCO.t].flatMap(a => [.036, .050].map(e => p => AB(p) > .6 && p[1] > a.y ? Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - e : 1))],
  limpa: [{ x0: .430, y0: 1.188, x1: -.060, y1: 1.202 }, { x0: -.100, y0: 1.190, x1: -.580, y1: 1.190 }], roda, pecas,
  // painel cinza alto e reto, relógios sob uma capela larga, dois bancos com encosto de cabeça
  dentro: T => dentro(T, { cx: .355, vy: 1.030, vz: .500, vr: .192, vinc: .42, raios: 4, almofada: 'larga', topo: 1.142, pe: .845, face: .640, gordo: .028, puxa: .10, capela: { w: .210, h: .088, y: 1.082 }, mostra: [['vel', .062, -.002, .056], ['giro', -.062, -.002, .050], ['gas', .150, .010, .026], ['temp', -.146, .010, .026]], max: 200, giro: 7, luzY: -.060,
    difY: 1.060, radio: .980, ar: .912, consola: .115, piso: .490, tunel: .13, cambio: [.02, .620, .34, .860, .270], freio: 0, pedais: .87, banco: { x: .350, y: .625, z: -.050, w: .258, f: .250, alt: .340, deita: .22, p: .060 }, tras: 0,
    porta: [.74, -.24], traseira: 0, cinto: -.275, chapeleira: 0, costa: [-.470, .500, 1.19], espelho: [0, 1.490, .420], sol: .22, olho: [.355, 1.345, -.050], esp: [.985, 1.222, .543, .17, .110, .046] }) });
