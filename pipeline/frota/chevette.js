// Chevrolet Chevette SL sedã duas portas, 1983 a 1987, motor 1.6 longitudinal e tração traseira: o que só ele tem. A pele está em chevette_forma.js e a montagem em serie.js.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as s from './serie.js'; import { dentro } from './serie_dentro.js'; import { forma, EIXO, ARCO } from './chevette_forma.js';
const { add, norm, mix, suave } = g, AB = p => Math.abs(p[0]);
// recortes, lidos nas fotos
const vPorta = s.deLado([[.678, .884], [.510, 1.064], [.300, 1.226], [.215, 1.268], [-.07, 1.289], [-.322, 1.291], [-.326, .892]], .022), vLado = s.deLado([[-.380, 1.286], [-.600, 1.274], [-.690, 1.248], [-.860, 1.142], [-1.128, .912], [-1.120, .892], [-.380, .892]], .020);
const brisa = (() => { const f = s.poli(s.sim([[0, .964], [.30, .956], [.655, .922], [.612, 1.095], [.545, 1.245], [.500, 1.302], [.30, 1.318], [0, 1.324]]), .035); return p => p[2] < 0 ? 1 : f(p[0], p[1]); })();
const vigia = (() => { const f = s.poli(s.sim([[0, 1.000], [.40, .994], [.585, .985], [.545, 1.130], [.500, 1.270], [.460, 1.300], [0, 1.318]]), .040); return p => p[2] > -.5 ? 1 : f(p[0], p[1]); })();
const porta = s.deLado([[.748, .278], [.775, .420], [.779, .600], [.764, .770], [.716, .878], [.535, 1.084], [.318, 1.252], [.225, 1.296], [-.07, 1.313], [-.349, 1.314], [-.353, .895], [-.368, .740], [-.366, .540], [-.345, .420], [-.300, .278]], .022);
const capo = s.porCima(s.sim([[0, .845], [.625, .770], [.628, 1.0], [.634, 1.34], [.612, 1.62], [.606, 1.84], [.600, 2.3], [0, 2.3]]), .02, .62), tampa = s.porCima(s.sim([[0, -1.345], [.560, -1.335], [.585, -1.70], [.590, -2.4], [0, -2.4]]), .04, .745);
const farol = s.naFrente2([[.405, .546], [.405, .704], [.619, .701], [.619, .547]], .003), pisca = s.cruza(s.naFrente2([[.6235, .547], [.6235, .701], [.90, .698], [.90, .547]], .002), p => 1.812 - .10 * (p[1] - .62) - p[2]);
const grade = s.naFrente(s.sim([[0, .534], [.400, .534], [.400, .704], [0, .709]]), .004), boca = s.naFrente(s.sim([[0, .336], [.335, .340], [.335, .402], [0, .402]]), .012);
const lant = s.atras2([[.405, .560], [.405, .700], [.80, .697], [.80, .560]], .006, 0), lanterna = s.cruza(lant, p => p[2] + 1.985), respiro = s.cruza(s.deLado([[-1.010, 1.150], [-1.20, 1.150], [-1.40, .972], [-1.170, .964]], .008, 0), p => .585 + .10 * (1.15 - p[1]) - AB(p));
const fio = [[-.0055, -.002], [-.0045, .0042], [.0045, .0042], [.0055, -.002]];
function pecas(T) {
  const { O, fino, med, R, fr, tr, lat } = T;
  // frente: grade preta de barras deitadas, farol retangular e pisca âmbar na quina
  s.nicho(T, grade, .038, 'fundo', 'preto'); s.moldura(T, grade, .0070, .0060, 'plastico'); if (med) s.barras(T, grade, g.lin(9, .546, .694).slice(1, -1), { mat: 'plastico', larg: .0034, fundo: .012, d: -.010 });
  { const h = fr(0, .620); T.emb(O, { p: add(h.p, h.n, .001), n: h.n }, .026); }
  s.farolDe(T, farol, { prof: .060, lampada: [[.512, .624]] }); s.lente(T, pisca, 'ambar'); if (med) { s.moldura(T, farol, .0022, .0030, 'preto', { vezes: 0, passo: .006 }); s.moldura(T, pisca, .0018, .0028, 'preto', { vezes: 0, passo: .006 }); }
  s.nicho(T, boca, .045, 'fundo', 'preto');
  // para-choques: lâmina preta com um filete cromado em cima e outro embaixo, ponteira que vira para a lateral
  const LAM = [[-.052, -.030], [-.053, .010], [-.046, .020], [.046, .020], [.053, .010], [.052, -.030]], filete = y => [[y - .005, .014], [y - .004, .0215], [y + .004, .0215], [y + .005, .014]];
  s.lamina(T, { y: .474, ang: .945, fora: .048, pf: LAM, mat: 'plastico' }); s.lamina(T, { frente: 0, y: .480, ang: .845, fora: .048, pf: LAM, mat: 'plastico', zc: 1.2 });
  if (med) for (const y of [-.046, .046]) { s.lamina(T, { y: .474, ang: .985, de: -.735, ate: .735, fora: .048, pf: filete(y), mat: 'cromo' }); s.lamina(T, { frente: 0, y: .480, ang: .845, de: -.74, ate: .74, fora: .048, pf: filete(y), mat: 'cromo', zc: 1.2 }); }
  if (med) for (const [f, y, x] of [[1, .474, .30], [1, .474, -.30], [0, .480, .30], [0, .480, -.30]]) { const q = (f ? fr : tr)(x, y).p; O.poe('fundo', g.poe(g.bloco(.05, .025, .05, .006, 1), g.M4([x, y, q[2] + (f ? .012 : -.012)]))); }
  // friso largo na lateral, com o fio cromado em cima, interrompido na porta e nos arcos
  for (const [a, b] of [[1.008, .785], [.772, -.362], [-.374, -.795], [-1.428, -1.93]]) { s.friso(T, a, b, .492, s.perfilFriso(.041, .012), 'plastico'); if (med) s.friso(T, a, b, .531, fio.map(q => [q[0], q[1] + .009]), 'cromo'); }
  if (med) for (const y of [.478, .505]) for (const [a, b] of [[.765, -.355], [-.38, -.79]]) s.friso(T, a, b, y, [[-.0012, .011], [0, .0136], [.0012, .011]], 'plastico');
  // traseira: lanterna retangular em três partes, com a placa no meio
  if (med) { s.lente(T, s.cruza(lanterna, p => .600 - AB(p)), 'ambar'); s.lente(T, s.cruza(lanterna, p => Math.max(.466 - AB(p), AB(p) - .598)), 'vermelho'); s.lente(T, s.cruza(lanterna, p => AB(p) - .464), 're'); s.moldura(T, lanterna, .0042, .0048, 'preto'); } else s.lente(T, lanterna, 'vermelho');
  s.placas(T, { yf: .352, zf: fr(0, .352).p[2] + .020, yt: .632, zt: tr(0, .632).p[2] - .012 });
  if (med) { const h = tr(0, .800); O.poe('cromo', Pc.aponta(g.torno([[0, .009], [.010, .008], [.013, .003], [.013, -.002]], 18), h.p, h.n)); const e = tr(-.40, .775); T.emb(O, tr(.462, .774), .017);
    s.letreiro(O, 'CHEVETTE', (a, b) => { const q = tr(.52 - a - .10, .765 + b); return { p: add(q.p, q.n, .0006), n: q.n }; }, .020, { traco: .11 }); for (const sd of [1, -1]) s.letreiro(O, 'CHEVETTE SL', (a, b) => { const q = lat(sd > 0 ? .715 - a : .455 + a, .485 + b, sd); return { p: add(q.p, q.n, .0128), n: q.n }; }, .015, { mat: 'pinturaB', alto: .0004, traco: .10 }); }
  s.espelhos(T, { c: [.832, .968, .590], w: .082, h: .046, f: .034, base: [.585, .925] }); if (med) { s.macaneta(T, -.245, .822, { w: .048, h: .011, tipo: 'barra', mat: 'plastico' }); const h = lat(-1.635, .660, -1); O.poe('dobra', Pc.aponta(g.varre(Object.assign([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([a, b, w]) => g.lin(4, w, w + 90).map(q => { const t = q * Math.PI / 180; return { p: [.0004, b * .055 + Math.sin(t) * .014, a * .055 + Math.cos(t) * .014], n: [1, 0, 0] }; })), { fechado: 1 }), g.retR(.0014, .0006, .0004, 1)), h.p, h.n)); }
}
const roda = k => s.rodaDe({ r: EIXO.r, aro: .183, larg: .170, k, flanco: .98, pf: [[.193, -.014], [.1955, -.006], [.191, -.002], [.183, -.008], [.177, -.030], [.168, -.040], [.157, -.034], [.140, -.018], [.116, -.010], [.092, -.013], [.070, -.022], [.030, -.026]], mat: 'rodaP',
  furo: (r, a) => { const n = 10, d = (a / (Math.PI * 2) * n % 1 - .5) / n * Math.PI * 2 * r; return Math.max(Math.hypot(Math.max(Math.abs(r - .139) - .009, 0), d) - .0160, .06 - r); },
  centro: (h, N) => ({ cromoE: g.torno([[0, h + .002], [.018, h + .001], [.028, h - .004], [.032, h - .014], [.044, h - .018], [.046, h - .026]], N, { quebra: 60 }), preto: g.junta(...g.lin(4).slice(0, -1).map(t => Pc.aponta(g.torno([[0, .010], [.007, .009], [.009, .002], [.009, -.004]], 8), [h - .020, Math.cos(t * 6.283) * .062, Math.sin(t * 6.283) * .062], [1, 0, 0]))) }) });
export const MATERIAIS = { rodaP: [0xa9acae, .34, .55, .35, 6], tecido: [0x3d3a37, .95, 0, 0, 17], tecidoE: [0x232221, .95, 0, 0, 17], forroV: [0xa9a396, .85, 0, 0, 19] };
export const ALIVIO = { solta: 1, erro: [.0005, .0016, .010], peso: [.02, .02, .012], lisa: { pintura: .20 } };
export const carro = s.serie({ forma, EIXO, ARCO, comp: 4.19, alt: 1.38, larg: .79, cintura: .90, fogo: .95, rigido: 1, escape: [-.42, .235, -2.06, .018],
  barriga: z => mix(mix(.236, .286, suave(1.40, 1.56, z)), .350, suave(-1.42, -2.0, z)), costas: y => y > .93 ? -1.45 : -1.02,
  janelas: [vPorta, vLado], brisa, vigia, frisoJ: { borracha: .013, friso: 'cromo', larg: .0040, fora: .014 }, frisoB: { borracha: .013, friso: 'cromo', larg: .0040, fora: .004 }, divisas: [{ a: [.338, .87], b: [.318, 1.30], f: vPorta, larg: .009, mat: 'preto' }],
  paineis: [porta, capo, tampa], furos: [farol, pisca, grade, boca, lanterna], zonas: [[respiro, 'plastico']],
  limpa: [{ x0: .355, y0: .952, x1: -.075, y1: .968 }, { x0: -.105, y0: .962, x1: -.535, y1: .940 }], roda, pecas,
  // painel reto de plástico preto, comandos do ar em régua, volante de barra larga, bancos de tecido em gomos
  dentro: T => dentro(T, { cx: .335, vy: .850, vz: .315, vr: .188, aroFino: 1, almofada: 'larga', topo: .925, pe: .655, face: .445, gordo: .016, puxa: .06, capela: { w: .185, h: .075, y: .885, reta: 1 }, mostra: [['vel', .075, -.002, .047], ['gas', -.030, -.002, .030], ['temp', -.105, -.002, .030]], max: 180, estilo: 'chevette', luzY: -.045,
    difY: .860, radio: .795, ar: .735, regua: 1, consola: .105, piso: .275, tunel: .13, cambio: [0, .405, .20, .600, .150], freio: [0, .400, -.18, .470, .02], pedais: .61, banco: { x: .335, y: .350, z: -.09, w: .235, f: .240, alt: .290, deita: .32, p: .048 }, tras: { y: .355, z: -.80, w: .54, alt: .270, deita: .40 },
    porta: [.60, -.335], traseira: [-.375, -.96], cinto: -.352, chapeleira: { y: .930, z: [-1.04, -1.34], w: .54 }, espelho: [0, 1.225, .335], sol: .13, olho: [.335, 1.085, -.115], esp: [.832, .968, .556, .16, .072, .038] }) });
