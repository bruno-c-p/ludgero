// Corolla por dentro: painel preto em cima e cinza embaixo, três relógios sob uma aba curva, rádio alto entre duas saídas de ar em pé e console prateado que desce até o câmbio.
import * as g from './geo.js'; import * as F from './corolla_forma.js'; import * as D from './dentro.js'; import { cabine } from './oficina_dentro.js';
const { add, mix } = g, x = .360, xc = .360;
export const dentro = () => cabine(F, {
  cores: { topo: 'escuroT', baixo: 'cinzaM', capela: 'escuroT', porta: 'cinzaM', pano: 'couroF', lado: 'ladoF', volante: 'pretoP', chao: 'carpeteF', forro: 'forroF' },
  painel: { y: .930, w: .700, z: .600, curva: .050, alt: .290, corte: .52 }, piso: .260, corta: 1, zF: .96, zT: -1.12, larg: .78, cinta: .945,
  capela: { x: xc, w: .185, y0: .885, y1: .990, z: .505, q: 3.0, zf: .5600, yr: .895, yb: .800, mat: 'pretoP' }, estilo: 'corolla',
  relogios: [['giro', xc + .098, .893, .0430, 8, 1, [-1.9, 1.3], 2], ['vel', xc - .002, .900, .0540, 240, 20, [-1.95, 1.95], 2], ['gas', xc - .098, .915, .0230], ['temp', xc - .098, .868, .0230]],
  luzes: [['pisca', xc + .152, .905], ['farol', xc + .152, .885], ['oleo', xc - .140, .905], ['bateria', xc - .140, .890], ['freio', xc - .140, .875]],
  saidas: [[.620, .870, .050, .030], [-.620, .870, .050, .030]],
  volante: { c: [x, .850, .415], n: [0, .40, -.915], r: .186, grosso: .0160, emblema: 0, ex: .0290, desenha: T => { // almofada larga e quatro raios
    const V = (m, q) => T.W.poe(m, T.V(q)); V('pretoP', g.varre(g.lin(18).map(t => { const a = mix(-1, 1, t); return { p: [.004 + .010 * (1 - a * a), .008 - .020 * a * a, a * .082], n: [1, 0, 0] }; }), g.retR(.050, .013, .011, 5)));
    for (const s of [1, -1]) { V('pretoP', g.varre(g.lin(16).map(t => ({ p: g.curva([[-.008, .018, s * .060], [-.006, .026, s * .105], [-.003, .030, s * .150], [0, .028, s * .182]])(t), n: [1, 0, 0] })), g.retR(.021, .008, .006, 4), { escala: t => mix(1.25, .80, t) })); V('pretoP', g.varre(g.lin(16).map(t => ({ p: g.curva([[-.008, -.030, s * .050], [-.006, -.070, s * .076], [-.003, -.112, s * .108], [0, -.142, s * .120]])(t), n: [1, 0, 0] })), g.retR(.018, .008, .006, 4), { escala: t => mix(1.3, .80, t) })); } } },
  cambio: { base: [0, .430, .260], topo: [0, .625, .225], bola: .026, sanf: .055 }, freio: [[-.045, .410, -.12], [-.045, .490, .10]],
  portas: [[.80, -.22, .600, .875], [-.28, -1.06, .600, .895, 0]], cinto: [-.27, 1.26], cintoX: .115, sol: .06,
  banco: { x, y: .360, z: -.060, w: .255, f: .250, alt: .310, deita: .30, sobe: .13, cabeca: { w: .130, h: .080, f: .042 } }, atras: { y: .365, z: -.860, w: .600, f: .230, alt: .310, deita: .40, cabeca: 1 }, tampao: { y: 1.005, z0: -1.22, z1: -1.66, w: .57 }, gomo: {},
  espelho: [0, 1.300, .400], olho: [x, 1.190, -.050], retrovisor: { c: [.930, 1.015, .735], w: .084, h: .054, vira: .14 }, limpadores: [[.06, .62, .990, 1.004, -1.5], [-.52, .02, .988, 1.008, -1.5]],
  extra: T => { const { O, P, CN, bl } = T, nc = g.norm([0, .24, -.97]), face = (q, y, e = 0) => add([q, y, .530 + (y - .745) * .247], nc, e);
    // miolo: rádio alto com saída de ar em pé de cada lado, tudo preto; abaixo a chapa prateada do ar
    O.poe('escuroT', bl(.172, .070, .050, .022, [0, .872, .608], [.24, 0, 0], 5)); for (const s of [1, -1]) T.saida(s * .132, .872, .028, .050, face(0, .872, .003)[2], nc, 'pretoP'); T.radio(face(0, .872, .004), .092, .046);
    O.poe('pratinha', bl(.124, .122, .050, .016, [0, .680, .562], [.24, 0, 0], 5)); O.poe('pretoP', P(g.bloco(.003, .013, .056, .005, 3), face(0, .772, .001), nc)).poe('pretoP', P(g.bloco(.003, .020, .060, .006, 3), face(0, .730, .001), nc)).poe('vidroR', P(g.bloco(.001, .012, .038, .003, 2), face(0, .730, .004), nc));
    for (const s of [1, -1]) O.poe('cinzaM', P(g.bloco(.003, .012, .022, .004, 3), face(s * .086, .772, .001), nc), P(g.bloco(.003, .018, .011, .004, 3), face(s * .090, .730, .001), nc));
    for (let i = -3; i <= 3; i++) O.poe('cinzaM', P(g.bloco(.003, .0085, .0125, .003, 3), face(i * .0285, .694, .001), nc)); O.poe('fundo', P(g.bloco(.0008, .0012, .112, .0006, 1), face(0, .668, .0004), nc), P(g.bloco(.0008, .0012, .112, .0006, 1), face(0, .615, .0004), nc));
    // console até os bancos: prateado em volta do câmbio, cinza atrás
    O.poe('cinzaM', bl(.105, .065, .33, .030, [0, .355, .230], [0, 0, 0], 5)).poe('pratinha', bl(.072, .006, .150, .006, [0, .420, .270], [-.10, 0, 0], 4)).poe('pretoP', bl(.044, .005, .085, .005, [0, .427, .255], [-.10, 0, 0], 4)); O.poe('ladoF', bl(.082, .045, .150, .025, [0, .505, -.200], [0, 0, 0], 5));
    T.portaLuvas(-.640, -.200, .665, .775);
    O.poe('cromo', D.gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .095, .790, .520], g.norm([-.35, .25, -1]), 24)); // chave
  } });
