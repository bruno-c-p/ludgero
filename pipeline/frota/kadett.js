// Chevrolet Kadett SL três portas, 1989 a 1993, motor 1.8 atravessado e tração dianteira: o que só ele tem. A pele está em kadett_forma.js e a montagem em serie.js.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as s from './serie.js'; import { dentro } from './serie_dentro.js'; import { forma, EIXO, ARCO } from './kadett_forma.js';
const { add, norm, mix, suave } = g, AB = p => Math.abs(p[0]);
// recortes, lidos nas fotos
const vPorta = s.deLado([[.612, .918], [.476, 1.040], [.350, 1.160], [.165, 1.266], [.050, 1.302], [-.110, 1.315], [-.390, 1.313], [-.379, .912]], .022), vLado = s.deLado([[-.520, 1.314], [-.720, 1.306], [-.930, 1.274], [-1.092, 1.206], [-1.092, .953], [-.506, .927]], .018);
const respiro = s.deLado([[-1.106, 1.200], [-1.270, 1.127], [-1.440, 1.024], [-1.482, .990], [-1.400, .978], [-1.106, .954]], .010, 0);
const brisa = (() => { const f = s.poli(s.sim([[0, .962], [.35, .955], [.662, .938], [.610, 1.092], [.535, 1.290], [.500, 1.326], [.30, 1.340], [0, 1.346]]), .032); return p => p[2] < 0 ? 1 : f(p[0], p[1]); })();
const vigia = (() => { const f = s.poli(s.sim([[0, 1.022], [.40, 1.022], [.562, 1.030], [.530, 1.130], [.462, 1.265], [.425, 1.315], [.36, 1.330], [0, 1.340]]), .032); return p => p[2] > -.8 ? 1 : f(p[0], p[1]); })();
const porta = s.deLado([[.716, .336], [.764, .420], [.782, .553], [.768, .700], [.728, .800], [.690, .918], [.505, 1.130], [.310, 1.270], [.170, 1.330], [-.010, 1.349], [-.440, 1.346], [-.428, .911], [-.462, .720], [-.466, .535], [-.448, .330]], .022);
const beiraCapo = s.porCima(s.sim([[0, .900], [.45, .840], [.668, .715], [.642, .890], [.634, 1.262], [.636, 1.540], [.627, 1.700], [.626, 2.3], [0, 2.3]]), .02, .60), capo = p => Math.max(beiraCapo(p), mix(.679, .737, suave(.336, .374, AB(p))) - p[1]), mala = s.atras(s.sim([[0, .612], [.545, .612], [.552, .905], [.592, .990], [.572, 1.110], [.500, 1.260], [.450, 1.345], [0, 1.375]]), .022);
const farol = s.naFrente2([[.344, .593], [.380, .729], [.6205, .731], [.6250, .597]], .006), pisca = s.naFrente2([[.6300, .597], [.6260, .731], [.678, .740], [.715, .601]], .006);
const grade = s.naFrente(s.sim([[0, .528], [.276, .530], [.330, .672], [0, .676]]), .005);
const lanterna = s.cruza(s.atras2([[.567, .674], [.567, .905], [.90, .905], [.90, .674]], .006), p => p[2] + 1.783);
const preto = s.une(p => Math.max(p[1] - .5905, 1.3 - p[2]), p => Math.max(p[1] - .592, 1.3 + p[2])), fio = [[-.0045, -.002], [-.0035, .0036], [.0035, .0036], [.0045, -.002]];
function pecas(T) {
  const { O, fino, med, fr, tr, lat } = T;
  // frente: grade de vãos largos entre faróis inclinados
  s.nicho(T, grade, .045, 'fundo', 'preto'); if (med) { s.moldura(T, grade, .0050, .0035, 'plastico'); s.barras(T, grade, g.lin(6, .530, .674).slice(1, -1), { mat: 'plastico', larg: .0062, fundo: .016, d: -.010 }); for (const x of [-.225, -.135, -.045, .045, .135, .225]) { const l = g.lin(10, .532, .670).map(y => fr(x, y)).filter(h => grade(h.p) < 0).map(h => ({ p: add(h.p, h.n, -.011), n: h.n })); O.poe('plastico', g.varre(l, g.retR(.0045, .012, .001, 1))); } }
  { const h = fr(0, .622); T.emb(O, { p: add(h.p, h.n, .003), n: h.n }, .030); }
  s.farolDe(T, farol, { prof: .065, lampada: [[.510, .665]] }); s.lente(T, pisca, 'ambar'); if (med) for (const f of [farol, pisca]) s.moldura(T, f, .0018, .0026, 'preto', { vezes: 0, passo: .006 });
  // friso da lateral
  const est = [[-.024, -.003], [-.024, .008], [-.019, .011], [.008, .011], [.010, .0088], [.013, .0088], [.015, .011], [.019, .011], [.024, .008], [.024, -.003]];
  for (const [a, b] of [[.905, .788], [.774, -.458], [-.472, -.900]]) s.friso(T, a, b, .523, est, 'plastico'); if (med) s.friso(T, .690, -1.440, z => .886 + .052 * suave(-.40, -1.45, z), [[-.0016, -.001], [0, .0012], [.0016, -.001]], 'dobra');
  // respiro da coluna: painel preto com aletas em pé
  if (med) for (let i = 0; i < 12; i++) for (const sd of [1, -1]) { const z = -1.128 - i * .0285, l = g.lin(8, .955, 1.20).map(y => lat(z - (y - 1.05) * .10, y, sd)).filter(h => h && respiro(h.p) < -.008); if (l.length > 1) O.poe('plasticoB', g.varre(l, g.retR(.0060, .0048, .0015, 1))); }
  // traseira: lanterna na quina, vermelha em cima, pisca no meio e ré embaixo; placa na tampa debaixo do puxador
  if (med) { const y = p => p[1]; s.lente(T, s.cruza(lanterna, p => .802 - y(p)), 'vermelho'); s.lente(T, s.cruza(lanterna, p => Math.max(y(p) - .799, .737 - y(p))), 'ambar'); s.lente(T, s.cruza(lanterna, p => y(p) - .734), 're'); s.moldura(T, lanterna, .0036, .0042, 'preto'); } else s.lente(T, lanterna, 'vermelho');
  s.placas(T, { yf: .400, zf: fr(0, .400).p[2] + .010, yt: .755, zt: tr(0, .755).p[2] - .010 });
  if (med) { const h = tr(0, .862); O.poe('preto', Pc.aponta(g.bloco(.016, .017, .205, .008, 3), add(h.p, h.n, .004), h.n)); T.emb(O, tr(.44, .945), .018); const nome = (t, x, a) => s.letreiro(O, t, (u, v) => { const q = tr(x - u, .935 + v); return { p: add(q.p, q.n, .0006), n: q.n }; }, a, { traco: .12 }); nome('KADETT', -.27, .024); nome('SL', .39, .024);
    for (const sd of [1, -1]) s.letreiro(O, 'KADETT SL', (a, b) => { const q = lat(sd > 0 ? .745 - a : .605 + a, .5075 + b, sd); return { p: add(q.p, q.n, .0118), n: q.n }; }, .016, { mat: 'pinturaB', alto: .0004, traco: .12 }); }
  s.espelhos(T, { c: [.835, .980, .545], w: .090, h: .052, f: .046, r: .026, base: [.575, .945] }); if (med) { s.macaneta(T, -.345, .792, { w: .058, h: .014 }); const h = lat(-1.545, .745, -1); O.poe('dobra', Pc.aponta(g.varre(Object.assign(g.lin(33).slice(0, -1).map(t => { const a = t * Math.PI * 2; return { p: [.0004, Math.sin(a) * .066, Math.cos(a) * .066], n: [1, 0, 0] }; }), { fechado: 1 }), g.retR(.0014, .0006, .0004, 1)), h.p, h.n)); O.poe('preto', Pc.tubo([[0, 1.392, -.90], [0, 1.41, -.92], [0, 1.60, -1.12]], .0022, { n: 6 })); }
}
// aço estampado prata com oito furos trapezoidais e a calotinha preta
const roda = k => s.rodaDe({ r: EIXO.r, aro: .186, larg: .165, k, flanco: .98, pf: [[.196, -.014], [.1985, -.006], [.194, -.002], [.186, -.008], [.180, -.028], [.170, -.034], [.156, -.022], [.140, -.012], [.112, -.012], [.090, -.020], [.070, -.040], [.030, -.044]], mat: 'rodaP',
  furo: (r, a) => { const n = 8, m = ((a / (Math.PI * 2) * n) % 1 - .5) / n * Math.PI * 2 * r; return Math.max(.120 - r, r - .150, Math.abs(m) - .016 - (r - .120) * .30); },
  centro: (h, N) => ({ preto: g.torno([[0, h - .008], [.030, h - .009], [.044, h - .014], [.048, h - .024], [.050, h - .046]], N, { quebra: 60 }), cromoE: g.torno([[0, h - .0055], [.013, h - .006], [.016, h - .010]], 24) }) });
export const MATERIAIS = { rodaP: [0xb0b2b2, .36, .5, .35, 6], tecido: [0x4b5257, .95, 0, 0, 17], tecidoE: [0x2d3033, .95, 0, 0, 17], forroV: [0xb0aea6, .85, 0, 0, 19] };
export const ALIVIO = { solta: 1, erro: [.0005, .0016, .010], peso: [.02, .02, .012], lisa: { pintura: .20 } };
const degrau = (y, l = .28) => p => Math.abs(p[2]) > 1.42 && AB(p) > l ? p[1] - y : 1;
export const carro = s.serie({ forma, EIXO, ARCO, comp: 4.02, alt: 1.41, larg: .81, cintura: .93, fogo: .98, escape: [.46, .270, -1.93, .019],
  barriga: z => mix(mix(.245, .270, suave(1.58, 1.70, z)), .335, suave(-1.50, -1.68, z)), costas: y => y > .95 ? -1.60 : -1.45,
  janelas: [vPorta, vLado], brisa, vigia, frisoJ: { borracha: .013 }, frisoB: { borracha: .013 },
  paineis: [porta, capo, mala], furos: [farol, pisca, grade, lanterna], zonas: [[respiro, 'plastico'], [preto, 'plastico']], beico: 'pintura', vincos: [degrau(.568), degrau(.517), p => p[2] > 1.42 ? p[1] - .515 : 1], finos: [degrau(.584), degrau(.552), degrau(.526, .33), degrau(.508, .33), degrau(.535)],
  limpa: [{ x0: .400, y0: .972, x1: -.060, y1: .985 }, { x0: -.110, y0: .968, x1: -.560, y1: .960 }], roda, pecas,
  // painel envolvente, capela larga virada para o motorista, velocímetro grande no meio de dois relógios pequenos
  dentro: T => dentro(T, { cx: .345, vy: .870, vz: .325, vr: .188, raios: 3, almofada: 'redonda', topo: .945, pe: .655, face: .455, gordo: .026, puxa: .12, capela: { w: .195, h: .086, y: .908 }, mostra: [['giro', .092, -.004, .046], ['vel', -.016, -.002, .054], ['gas', -.118, .022, .024], ['temp', -.118, -.028, .024]], max: 220, estilo: 'kadett', luzY: -.058,
    difY: .878, radio: .795, ar: .730, consola: .115, piso: .275, tunel: .10, cambio: [0, .390, .24, .575, .185], freio: [0, .390, -.17, .470, .03], pedais: .65, banco: { x: .345, y: .365, z: -.09, w: .245, f: .240, alt: .325, deita: .31, p: .058 }, tras: { y: .375, z: -.86, w: .55, alt: .290, deita: .38 },
    porta: [.60, -.41], traseira: [-.46, -1.02], cinto: -.45, chapeleira: { y: .955, z: [-1.12, -1.55], w: .53 }, espelho: [0, 1.245, .330], sol: .12, olho: [.345, 1.110, -.115], esp: [.836, .980, .493, .16, .078, .044] }) });
