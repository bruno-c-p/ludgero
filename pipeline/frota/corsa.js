// Chevrolet Corsa Wind três portas, 1994 a 1999, motor 1.0 atravessado e tração dianteira: o que só ele tem. A pele está em corsa_forma.js e a montagem em serie.js.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as s from './serie.js'; import { dentro } from './serie_dentro.js'; import { arcoD } from './serie_forma.js'; import { forma, EIXO, ARCO } from './corsa_forma.js';
const { add, norm, mix, suave } = g, AB = p => Math.abs(p[0]);
// recortes, lidos nas fotos
const vPorta = s.deLado([[.655, .955], [.625, 1.045], [.500, 1.145], [.320, 1.250], [.120, 1.330], [-.010, 1.350], [-.285, 1.352], [-.272, 1.140], [-.262, .941]], .022), vLado = s.deLado([[-.412, 1.346], [-.590, 1.350], [-.750, 1.336], [-.850, 1.298], [-1.000, 1.178], [-1.135, 1.060], [-1.160, .992], [-1.060, .976], [-.640, .956], [-.405, .945], [-.370, 1.028], [-.368, 1.160]], .022);
const brisa = (() => { const f = s.poli(s.sim([[0, .948], [.30, .950], [.600, .954], [.680, .978], [.668, 1.060], [.618, 1.209], [.560, 1.320], [.515, 1.350], [.30, 1.361], [0, 1.365]]), .035); return p => p[2] < 0 ? 1 : f(p[0], p[1]); })();
const vigia = (() => { const f = s.poli(s.sim([[0, .985], [.40, .988], [.575, 1.000], [.572, 1.100], [.525, 1.230], [.475, 1.305], [.30, 1.330], [0, 1.336]]), .055); return p => p[2] > -.8 ? 1 : f(p[0], p[1]); })();
const porta = s.deLado([[.800, .300], [.826, .420], [.826, .560], [.813, .780], [.785, .905], [.640, 1.075], [.500, 1.178], [.320, 1.280], [.120, 1.358], [-.010, 1.376], [-.318, 1.378], [-.312, 1.250], [-.322, 1.095], [-.362, .941], [-.390, .800], [-.382, .636], [-.350, .510], [-.305, .405], [-.230, .318], [-.140, .298]], .022);
const capo = s.porCima(s.sim([[0, 1.135], [.40, 1.090], [.604, .930], [.606, 1.118], [.620, 1.375], [.618, 1.559], [.610, 1.700], [.52, 1.86], [.45, 2.3], [0, 2.3]]), .02, .628), mala = s.atras(s.sim([[0, .598], [.40, .602], [.500, .640], [.560, .760], [.605, .900], [.612, 1.000], [.590, 1.140], [.530, 1.290], [.480, 1.365], [0, 1.392]]), .035);
const farol = s.naFrente2([[.424, .590], [.432, .640], [.464, .686], [.514, .715], [.586, .727], [.648, .714], [.685, .672], [.695, .612], [.690, .590], [.660, .580], [.548, .576], [.450, .578]], .010, 1);
const grade = s.naFrente(s.sim([[0, .545], [.290, .556], [.334, .600], [.326, .631], [.20, .635], [0, .637]]), .010);
const lanterna = s.cruza(s.atras2([[.590, .640], [.622, .780], [.640, .905], [.90, .905], [.90, .640]], .012, 0), p => p[2] + 1.500 - .25 * (p[1] - .64));
// plástico preto: para-choques inteiros e a moldura dos arcos, que é uma peça só com eles
const linhaF = p => p[1] - mix(mix(.640, .566, suave(.335, .415, AB(p))), .612, suave(1.80, 1.45, p[2]));
const choqueF = p => Math.max(linhaF(p), 1.30 - p[2]), choqueT = p => Math.max(p[1] - mix(.592, .628, suave(-1.72, -1.45, p[2])), p[2] + 1.36), aba = (a, l) => p => Math.max((p[1] > a.y ? arcoD(a, p[2], p[1]) : Math.abs(p[2] - a.z) - a.r) - l(p), .5 - AB(p));
const preto = s.une(choqueF, choqueT, aba(ARCO.d, p => .030 + .052 * suave(.30, .62, p[1])), aba(ARCO.t, p => .040 + .030 * suave(.30, .60, p[1])));
function pecas(T) {
  const { O, fino, med, fr, tr, lat } = T;
  // frente: a grade estreita no meio do plástico preto, três barras, e o farol amendoado
  s.nicho(T, grade, .040, 'fundo', 'preto'); if (med) { s.moldura(T, grade, .0040, .0030, 'plastico'); s.barras(T, grade, [.566, .588, .610], { mat: 'plastico', larg: .0045, fundo: .014, d: -.010 }); }
  { const h = fr(0, .596); T.emb(O, { p: add(h.p, h.n, .002), n: h.n }, .034); }
  s.farolDe(T, farol, { prof: .060, lampada: [[.545, .645]] }); if (med) s.moldura(T, farol, .0020, .0022, 'preto', { vezes: 0, passo: .006 });
  // friso fino da porta e da lateral
  for (const [a, b] of [[.765, -.378], [-.394, -.655]]) s.friso(T, a, b, z => .632 - .006 * z, s.perfilFriso(.014, .009), 'plastico');
  // traseira: lanterna em pé na quina, ré e pisca na faixa de baixo
  if (med) { s.lente(T, s.cruza(lanterna, p => .765 - p[1]), 'vermelho'); s.lente(T, s.cruza(lanterna, p => Math.max(p[1] - .763, .703 - p[1])), 'ambar'); s.lente(T, s.cruza(lanterna, p => p[1] - .701), 're'); s.moldura(T, lanterna, .0026, .0028, 'preto', { vezes: 0 }); } else s.lente(T, lanterna, 'vermelho');
  s.placas(T, { yf: .425, zf: fr(0, .425).p[2] + .010, yt: .440, zt: tr(0, .440).p[2] - .008 });
  if (med) { const h = tr(0, .720); T.emb(O, tr(0, .860), .028); O.poe('preto', Pc.aponta(g.bloco(.010, .013, .060, .006, 3), add(h.p, h.n, .002), h.n)).poe('cromo', Pc.aponta(g.torno([[0, .014], [.008, .013], [.010, .006], [.010, -.002]], 18), h.p, h.n));
    const nome = (t, x, y, a) => s.letreiro(O, t, (u, v) => { const q = tr(x - u, y + v); return { p: add(q.p, q.n, .0006), n: q.n }; }, a, { mat: 'preto', traco: .13 }); nome('CORSA', .50, .800, .024); nome('WIND', -.34, .800, .024);
    for (const sd of [1, -1]) s.letreiro(O, 'WIND', (u, v) => { const q = lat(sd > 0 ? .700 - u : .600 + u, .690 + v, sd); return { p: add(q.p, q.n, .0006), n: q.n }; }, .024, { mat: 'preto', traco: .13 }); }
  s.espelhos(T, { c: [.862, .985, .600], w: .092, h: .054, f: .050, r: .032, base: [.640, .955], haste: .020 }); if (med) { s.macaneta(T, -.262, .780, { w: .066, h: .022 }); const h = lat(-1.275, .800, -1); O.poe('dobra', Pc.aponta(g.varre(Object.assign(g.lin(33).slice(0, -1).map(t => { const a = t * Math.PI * 2; return { p: [.0004, Math.sin(a) * .066, Math.cos(a) * .066], n: [1, 0, 0] }; }), { fechado: 1 }), g.retR(.0014, .0006, .0004, 1)), h.p, h.n)); O.poe('preto', Pc.tubo([[0, 1.418, -.98], [0, 1.44, -1.00], [0, 1.62, -1.14]], .0022, { n: 6 })); }
}
// roda de aço prateada com doze furos ovais e a calotinha de plástico no meio
const roda = k => s.rodaDe({ r: EIXO.r, aro: .186, larg: .150, k, flanco: .98, pf: [[.196, -.014], [.1985, -.006], [.194, -.002], [.186, -.008], [.180, -.030], [.171, -.038], [.160, -.030], [.146, -.016], [.120, -.010], [.092, -.012], [.070, -.020], [.030, -.024]], mat: 'rodaP',
  furo: (r, a) => { const n = 12, d = (a / (Math.PI * 2) * n % 1 - .5) / n * Math.PI * 2 * r; return Math.max(Math.hypot(Math.max(Math.abs(r - .142) - .007, 0), d) - .0125, .06 - r); },
  centro: (h, N) => ({ calota: g.torno([[0, h + .006], [.040, h + .005], [.062, h - .001], [.076, h - .008], [.080, h - .018]], N, { quebra: 60 }), cromoE: g.torno([[0, h + .0085], [.016, h + .008], [.019, h + .004]], 24) }) });
export const MATERIAIS = { rodaP: [0xb4b7b9, .36, .5, .35, 6], calota: [0xa4a7a9, .45, .3, .2, 6], tecido: [0x4a4d53, .95, 0, 0, 17], tecidoE: [0x2a2b2e, .95, 0, 0, 17], forroV: [0xb3b0a8, .85, 0, 0, 19] };
export const ALIVIO = { solta: 1, erro: [.0005, .0016, .010], peso: [.02, .02, .012], lisa: { pintura: .20 } };
export const carro = s.serie({ forma, EIXO, ARCO, comp: 3.76, alt: 1.44, larg: .80, cintura: .95, fogo: 1.02, escape: [-.45, .250, -1.80, .017], abafador: .06,
  barriga: z => mix(mix(.222, .205, suave(1.50, 1.62, z)), .300, suave(-1.45, -1.70, z)), costas: () => -1.36,
  janelas: [vPorta, vLado], brisa, vigia, frisoJ: { borracha: .012 }, frisoB: { borracha: .013 },
  paineis: [porta, capo, mala], furos: [farol, grade, lanterna], zonas: [[preto, 'plastico']], beico: 'plastico', finos: [p => p[2] > 1.40 || p[2] < -1.48 ? p[1] - .494 : 1, p => p[2] > 1.40 || p[2] < -1.48 ? p[1] - .530 : 1], vincos: [p => p[2] > 1.40 || p[2] < -1.48 ? p[1] - .509 : 1],
  limpa: [{ x0: .420, y0: .968, x1: -.060, y1: .985 }, { x0: -.120, y0: .966, x1: -.590, y1: .975 }], roda, pecas,
  // painel redondo de plástico cinza, difusores de cantos moles, volante de quatro raios, bancos com encosto de cabeça
  dentro: T => dentro(T, { cx: .335, vy: .880, vz: .345, vr: .184, raios: 4, almofada: 'grande', topo: .965, pe: .665, face: .475, gordo: .034, puxa: .14, capela: { w: .165, h: .082, y: .925 }, mostra: [['vel', .040, -.002, .054], ['gas', -.066, .022, .026], ['temp', -.066, -.030, .024]], max: 200, estilo: 'corsa', luzY: -.052,
    difY: .895, radio: .820, ar: .752, consola: .108, piso: .260, tunel: .09, cambio: [0, .375, .27, .560, .215], freio: [0, .380, -.14, .460, .06], pedais: .68, banco: { x: .335, y: .375, z: -.07, w: .238, f: .240, alt: .315, deita: .30, p: .055 }, tras: { y: .385, z: -.80, w: .52, alt: .290, deita: .36 },
    porta: [.66, -.30], traseira: [-.38, -.90], cinto: -.34, chapeleira: { y: .940, z: [-1.03, -1.40], w: .52 }, espelho: [0, 1.255, .400], sol: .20, olho: [.335, 1.140, -.085], esp: [.862, .985, .546, .16, .080, .046] }) });
