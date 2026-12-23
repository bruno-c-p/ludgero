// Chevrolet Omega CD 3.0 sedã quatro portas, 1993 a 1995, seis cilindros em linha e tração traseira: o que só ele tem. A pele está em omega_forma.js e a montagem em serie.js.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as s from './serie.js'; import { dentro } from './serie_dentro.js'; import { forma, EIXO, ARCO } from './omega_forma.js';
const { add, norm, mix, suave } = g, AB = p => Math.abs(p[0]);
// recortes, lidos nas fotos
const vPorta = s.deLado([[.775, .906], [.605, 1.062], [.440, 1.188], [.200, 1.315], [.060, 1.345], [-.120, 1.354], [-.292, 1.355], [-.214, .926]], .018), vTras = s.deLado([[-.362, 1.357], [-.760, 1.354], [-.868, 1.344], [-.965, 1.308], [-1.165, 1.196], [-1.350, 1.082], [-1.556, .960], [-.310, .932]], .018);
const brisa = (() => { const f = s.poli(s.sim([[0, .982], [.35, .978], [.722, .964], [.648, 1.140], [.580, 1.300], [.545, 1.340], [.30, 1.354], [0, 1.360]]), .034); return p => p[2] < 0 ? 1 : f(p[0], p[1]); })();
const vigia = (() => { const f = s.poli(s.sim([[0, 1.040], [.40, 1.040], [.598, 1.046], [.545, 1.180], [.470, 1.322], [.430, 1.354], [.25, 1.366], [0, 1.370]]), .034); return p => p[2] > -.8 ? 1 : f(p[0], p[1]); })();
const porta1 = s.deLado([[.812, .330], [.842, .480], [.842, .690], [.798, .892], [.640, 1.085], [.450, 1.222], [.220, 1.350], [.050, 1.382], [-.325, 1.392], [-.262, .926], [-.226, .760], [-.224, .562], [-.284, .330]], .020), porta2 = s.deLado([[-.343, 1.392], [-.860, 1.390], [-.985, 1.345], [-1.220, 1.196], [-1.226, .955], [-1.170, .769], [-1.052, .606], [-.990, .480], [-.980, .330], [-.300, .330], [-.240, .562], [-.242, .760], [-.278, .926]], .020);
const beira = s.porCima(s.sim([[0, 1.050], [.45, .960], [.742, .800], [.704, 1.165], [.680, 1.540], [.662, 1.820], [.678, 2.000], [.680, 2.5], [0, 2.5]]), .02, .58), capo = p => Math.max(beira(p), mix(.632, .701, suave(.332, .388, AB(p))) - p[1]);
const mala = p => Math.max(AB(p) - mix(.530, .492, suave(.93, 1.0, p[1])), p[2] + 1.735 - .10 * p[0] * p[0], .652 - p[1]);
const farol = s.naFrente2([[.302, .553], [.336, .630], [.388, .692], [.6625, .6965], [.6830, .561]], .006), pisca = s.naFrente2([[.6890, .561], [.6685, .6965], [.742, .690], [.767, .563]], .006);
const grade = s.naFrente(s.sim([[0, .557], [.282, .558], [.334, .628], [0, .630]]), .005), neblina = s.naFrente2([[.492, .346], [.492, .400], [.698, .400], [.698, .350]], .008), entrada = s.naFrente(s.sim([[0, .338], [.470, .342], [.470, .398], [0, .400]]), .006), boca = s.naFrente(s.sim([[0, .262], [.300, .264], [.305, .296], [0, .298]]), .006);
const lanterna = s.cruza(s.atras2([[.533, .654], [.528, .953], [.90, .955], [.90, .656]], .010), p => p[2] + 2.238 + .10 * (p[1] - .8)), nichoP = s.atras(s.sim([[0, .706], [.262, .706], [.270, .932], [0, .934]]), .008);
const preto = s.une(p => p[1] - (p[2] > 1.5 ? .332 : .322), p => Math.max(p[1] - .5575, .464 - p[1], 1.4 - p[2]), p => Math.max(p[1] - .6485, .541 - p[1], p[2] + 1.4), p => Math.max(p[1] - .417, p[2] + 1.4));
const coluna = s.cruza(s.deLado([[-.2245, .930], [-.303, 1.353], [-.350, 1.354], [-.299, .934]], .002, 0), p => .5 - AB(p));
const yF = z => .560 - .0235 * z, fio = (h, e) => [[-h, -.002], [-h * .8, e], [h * .8, e], [h, -.002]];
function pecas(T) {
  const { O, fino, med, fr, tr, lat } = T;
  // frente: grade baixa e larga com uma barra pintada em cima, farol e pisca claro na mesma peça, farol de neblina
  s.nicho(T, grade, .040, 'fundo', 'preto'); if (med) { s.barras(T, grade, [.572, .587], { mat: 'plastico', larg: .0036, fundo: .014, d: -.010 }); s.barras(T, grade, [.614], { mat: 'cromo', larg: .0085, fundo: .010, d: -.003 }); }
  { const q = T.ci(0, 1.965); T.emb(O, { p: add(q.p, q.n, -.004), n: q.n }, .026); }
  s.farolDe(T, farol, { prof: .070, lampada: [[.540, .625], [.405, .618]] }); s.lente(T, pisca, 're', { eixo: 0 }); if (med) for (const f of [farol, pisca]) s.moldura(T, f, .0018, .0026, 'preto', { vezes: 0, passo: .006 });
  s.nicho(T, entrada, .040, 'fundo', 'preto'); if (med) s.barras(T, entrada, [.369], { mat: 'pintura', larg: .0065, fundo: .010, d: -.002 }); s.farolDe(T, neblina, { prof: .035, lampada: [[.595, .374]], friso: 300 }); s.nicho(T, boca, .035, 'fundo', 'preto');
  if (med) { s.lamina(T, { y: .5425, ang: .96, fora: 0, pf: fio(.0050, .0040), mat: 'cromo' }); s.lamina(T, { frente: 0, y: .6325, ang: 1.08, fora: 0, pf: fio(.0045, .0040), mat: 'cromo', zc: 1.2 }); }
  // friso largo da lateral: preto com o filete cromado em cima, subindo de leve para trás
  for (const [a, b] of [[1.085, .850], [.834, -.216], [-.232, -1.020]]) { s.friso(T, a, b, z => yF(z) - .004, [[-.038, -.003], [-.038, .007], [-.032, .011], [-.016, .011], [-.014, .009], [-.010, .009], [-.008, .011], [.030, .011], [.036, .007], [.036, -.003]], 'plastico'); if (med) s.friso(T, a, b, z => yF(z) + .036, fio(.0060, .0100), 'cromo'); }
  // traseira: lanterna alta na quina e a placa num nicho da tampa, debaixo do puxador preto
  if (med) { s.lente(T, s.cruza(lanterna, p => .692 - p[1]), 'vermelho'); s.lente(T, s.cruza(lanterna, p => p[1] - .688), 're'); s.moldura(T, lanterna, .0036, .0040, 'preto'); s.barras(T, lanterna, [.765, .852], { mat: 'preto', larg: .0014, fundo: .003, d: .001, lado: tr }); } else s.lente(T, lanterna, 'vermelho');
  if (med) s.nicho(T, nichoP, .022, 'pintura');
  s.placas(T, { yf: .430, zf: fr(0, .430).p[2] + .010, yt: .792, zt: tr(0, .792).p[2] + .012 });
  if (med) { const h = tr(0, .908); O.poe('preto', Pc.aponta(g.bloco(.018, .017, .258, .008, 3), add(h.p, h.n, -.004), h.n)).poe('cromo', Pc.aponta(g.torno([[0, .018], [.008, .017], [.011, .010], [.011, -.002]], 18), h.p, h.n)); const nome = (t, x, a) => s.letreiro(O, t, (u, v) => { const q = tr(x - u, .664 + v); return { p: add(q.p, q.n, .0006), n: q.n }; }, a, { traco: .13 }); nome('OMEGA 3.0', .515, .022); nome('CD', -.45, .022); T.emb(O, tr(0, .985), .001);
    for (const sd of [1, -1]) s.letreiro(O, 'CD', (a, b) => { const q = lat(sd > 0 ? .955 - a : .895 + a, .632 + b, sd); return { p: add(q.p, q.n, .0006), n: q.n }; }, .024, { traco: .15 }); }
  s.espelhos(T, { c: [.900, .985, .640], w: .098, h: .054, f: .055, r: .034, base: [.660, .945], mat: 'pintura', haste: .022 });
  if (med) { for (const [z, y] of [[-.080, .802], [-.985, .828]]) s.macaneta(T, z, y, { w: .056, h: .020, tipo: 'puxa', mat: 'pintura' }); const h = lat(-1.735, .745, -1); O.poe('dobra', Pc.aponta(g.varre(Object.assign(g.lin(33).slice(0, -1).map(t => { const a = t * Math.PI * 2; return { p: [.0004, Math.sin(a) * .066, Math.cos(a) * .066], n: [1, 0, 0] }; }), { fechado: 1 }), g.retR(.0014, .0006, .0004, 1)), h.p, h.n)); }
}
// liga leve de raios trançados: duas famílias de raios que giram para lados opostos
const roda = k => s.rodaDe({ r: EIXO.r, aro: .212, larg: .195, k, flanco: .98, passos: 96, pf: [[.222, -.014], [.2245, -.006], [.220, -.002], [.212, -.010], [.204, -.030], [.190, -.030], [.160, -.020], [.120, -.014], [.080, -.012], [.055, -.016], [.030, -.018]], mat: 'rodaP',
  furo: (r, a) => { const n = 10, P = Math.PI * 2 / n, t = (r - .074) / .114 * P, d = q => Math.abs(((a + q) / P % 1 + 1) % 1 - .5) * P * r; return Math.max(.078 - r, r - .188, .0042 - Math.min(Math.abs(P * r / 2 - d(t)), Math.abs(P * r / 2 - d(-t)))); },
  centro: (h, N) => ({ preto: g.torno([[0, h + .002], [.026, h], [.034, h - .005], [.036, h - .018]], N, { quebra: 60 }), cromoE: g.torno([[0, h + .0045], [.015, h + .004], [.018, h]], 24) }) });
export const MATERIAIS = { rodaP: [0xb8babb, .28, .65, .45, 6], tecido: [0x4d4b4a, .95, 0, 0, 17], tecidoE: [0x353332, .95, 0, 0, 17], forroV: [0xb3aea6, .85, 0, 0, 19] };
export const ALIVIO = { solta: 1, erro: [.0005, .0016, .010], peso: [.02, .02, .012], lisa: { pintura: .20 } };
const naPonta = y => p => Math.abs(p[2]) > 1.55 ? p[1] - y : 1, naF = y => p => p[2] > 1.55 ? p[1] - y : 1, naT = y => p => p[2] < -1.55 ? p[1] - y : 1;
export const carro = s.serie({ forma, EIXO, ARCO, comp: 4.76, alt: 1.44, larg: .85, cintura: .96, fogo: 1.04, escape: [.38, .270, -2.36, .021],
  barriga: z => mix(mix(.232, .228, suave(1.70, 1.80, z)), .300, suave(-1.62, -1.90, z)), costas: y => y > .98 ? -1.72 : -1.35,
  janelas: [vPorta, vTras], brisa, vigia, frisoJ: { borracha: .012, friso: 'cromo', larg: .0036, fora: .013 }, frisoB: { borracha: .012 }, divisas: [{ a: [-.928, .93], b: [-.896, 1.37], f: vTras, larg: .010, mat: 'preto' }, { a: [-1.222, .94], b: [-1.200, 1.24], f: vTras, larg: .020, mat: 'preto' }],
  paineis: [porta1, porta2, capo, mala], furos: [farol, pisca, grade, neblina, entrada, boca, lanterna, nichoP], zonas: [[preto, 'plastico'], [coluna, 'plastico']], finos: [naF(.543), naT(.634)],
  limpa: [{ x0: .440, y0: .992, x1: -.060, y1: 1.006 }, { x0: -.130, y0: .990, x1: -.600, y1: .984 }], roda, pecas,
  // painel virado para o motorista, relógios grandes na capela, volante grosso de quatro raios com almofada larga, bancos de veludo com encosto de cabeça
  dentro: T => dentro(T, { cx: .370, vy: .885, vz: .340, vr: .192, raios: 4, almofada: 'larga', topo: .965, pe: .660, face: .475, gordo: .030, puxa: .12, capela: { w: .215, h: .090, y: .925 }, mostra: [['giro', .098, -.006, .056], ['vel', -.026, -.002, .060], ['gas', -.140, .026, .027], ['temp', -.140, -.032, .027]], max: 240, giro: 7, estilo: 'omega', luzY: -.066,
    difY: .895, radio: .800, ar: .735, consola: .125, piso: .265, tunel: .13, cambio: [0, .420, .24, .600, .185], freio: [0, .420, -.17, .490, .03], pedais: .68, banco: { x: .370, y: .375, z: -.08, w: .262, f: .255, alt: .335, deita: .32, p: .066 }, tras: { y: .385, z: -.98, w: .62, alt: .310, deita: .40, cabeca: 1 },
    porta: [.66, -.24], traseira: [-.30, -1.00], portas4: 1, manivela: 0, cinto: -.265, chapeleira: { y: 1.000, z: [-1.28, -1.70], w: .58 }, espelho: [0, 1.262, .400], sol: .16, olho: [.370, 1.130, -.105], esp: [.901, .985, .579, .16, .086, .046], faixa: [[.800, .012, 'plasticoB']] }) });
