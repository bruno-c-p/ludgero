// Civic por dentro: painel de dois andares, com a velocidade em números lá no alto e o conta-giros redondo atrás do volante; console cinza inclinado e volante pequeno de miolo redondo.
import * as g from './geo.js'; import * as F from './civic_forma.js'; import * as D from './dentro.js'; import { cabine } from './oficina_dentro.js';
const { add, mix } = g, x = .365, xc = .365;
export const dentro = () => cabine(F, {
  cores: { topo: 'cinzaT', baixo: 'cinzaM', capela: 'cinzaT', porta: 'cinzaM', pano: 'tramaF', lado: 'ladoF', volante: 'pretoP', chao: 'carpeteF', forro: 'forroF' },
  painel: { y: .940, w: .720, z: .640, curva: .050, alt: .290, corte: .55 }, piso: .255, corta: 1, zF: 1.00, zT: -1.16, larg: .80, cinta: .945,
  capela: { x: xc, w: .165, y0: .890, y1: .975, z: .545, q: 6, zf: .6000, yr: .890, yb: .800, mat: 'pretoP' }, estilo: 'civic',
  relogios: [['giro', xc, .884, .0620, 8, 1, [-1.75, 1.75], 2]],
  luzes: [['pisca', xc + .110, .915], ['farol', xc + .110, .895], ['oleo', xc - .110, .915], ['bateria', xc - .110, .895], ['freio', xc - .110, .875]],
  saidas: [[.630, .860, .055, .036], [-.630, .860, .055, .036]],
  volante: { c: [x, .860, .455], n: [0, .40, -.915], r: .182, grosso: .0165, emblema: 0, ex: .0170, desenha: T => { // miolo redondo e três braços, o de baixo duplo
    const V = (m, q) => T.W.poe(m, T.V(q)); V('pretoP', g.torno([[.066, -.030], [.067, -.010], [.060, .006], [.046, .013], [.030, .016], [0, .0165]], 48));
    for (const s of [1, -1]) { V('pretoP', g.varre(g.lin(16).map(t => ({ p: g.curva([[-.012, .004, s * .050], [-.008, .006, s * .100], [-.004, .008, s * .145], [0, .008, s * .178]])(t), n: [1, 0, 0] })), g.retR(.026, .008, .006, 4), { escala: t => mix(1.25, .85, t) })); V('pratinha', g.varre(g.lin(14).map(t => ({ p: g.curva([[-.012, -.050, s * .026], [-.008, -.095, s * .034], [-.003, -.140, s * .044], [0, -.174, s * .052]])(t), n: [1, 0, 0] })), g.retR(.012, .007, .005, 4))); V('fundo', g.poe(g.bloco(.004, .018, .016, .003, 3), g.M4([.0005, .006, s * .098]))); } } },
  cambio: { base: [0, .420, .300], topo: [0, .600, .270], bola: .026, sanf: .060 }, freio: [[-.05, .400, -.10], [-.05, .470, .12]],
  portas: [[.84, -.24, .600, .880], [-.32, -1.10, .600, .900, 0]], cinto: [-.34, 1.24], cintoX: .125, sol: .06,
  banco: { x, y: .340, z: -.040, w: .255, f: .250, alt: .310, deita: .32, sobe: .13, cabeca: { w: .130, h: .080, f: .042 } }, atras: { y: .345, z: -.900, w: .600, f: .230, alt: .310, deita: .40, cabeca: 1 }, tampao: { y: 1.000, z0: -1.25, z1: -1.70, w: .58 }, gomo: {},
  espelho: [0, 1.285, .440], olho: [x, 1.200, -.040], retrovisor: { c: [.950, 1.015, .770], w: .086, h: .054, vira: .14 }, limpadores: [[.06, .62, 1.010, 1.026, -1.5], [-.52, .02, 1.008, 1.030, -1.5]],
  extra: T => { const { O, P, CN, bl, frente } = T, N = g.norm([0, .28, -.96]);
    // andar de cima: visor preto comprido debaixo de uma aba baixa
    O.poe('fundo', P(g.bloco(.004, .026, .150, .010, 4), [xc, .990, .788], N)); O.poe('cinzaT', g.varre(g.lin(40).map(t => { const a = mix(-1, 1, t); return { p: [xc + a * .178, 1.023 - .048 * Math.pow(Math.abs(a), 2.6), .765 + .015 * a * a], n: [0, 1, 0] }; }), g.retR(.050, .0075, .006, 4)));
    { const c = [xc, .9905, .7825], x = g.norm(g.cross([0, 1, 0], N)), y = g.cross(N, x), w = .046, h = .021; // velocidade em números, só os algarismos do visor
      O.poe('lcd', { V: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ p: c.map((q, i) => q + x[i] * a * w + y[i] * b * h), n: N, u: .36 + (a + 1) / 2 * .64, v: .06 + (b + 1) / 2 * .72 })), T: [0, 1, 2, 0, 2, 3] }); }
    O.poe('cinzaT', g.grade((u, v) => { const a = mix(1, -1, u); return [xc + a * .178, mix(1.022 - .048 * Math.pow(Math.abs(a), 2.6), .925, v * v), mix(.795, .945, v)]; }, 40, 10)); // lombo que liga a aba ao painel
    // console do meio inclinado, uma peça só: visor do rádio, som, botões do ar
    O.poe('cinzaM', bl(.150, .165, .050, .035, [0, .745, .625], [.30, 0, 0], 6)); const nc = g.norm([0, .30, -.955]), face = (q, y, e = 0) => add([q, y, .572 + (y - .745) * .31], nc, e);
    for (const q of [-.066, .066]) T.saida(q, .872, .056, .026, face(q, .872, .004)[2], nc, 'pratinha'); O.poe('pretoP', P(g.bloco(.004, .048, .125, .010, 4), face(0, .785, .003), nc)); T.radio(face(0, .795, .008), .100, .030); for (const [q, r] of [[0, .027], [-.090, .018], [.090, .018]]) O.poe('pratinha', P(g.torno([[r, .002], [r, .012], [r - .004, .016], [0, .016]], 36), face(q, .690, .002), nc));
    O.poe('cinzaM', bl(.115, .060, .36, .035, [0, .340, .280], [0, 0, 0], 5)); for (const z of [.02, .11]) O.poe('fundo', D.gira([[.038, .064], [.034, .062], [.032, .030], [0, .028]], [.02, .340, z], [0, 1, 0], 32)); O.poe('ladoF', bl(.085, .040, .150, .025, [0, .500, -.180], [0, 0, 0], 5));
    T.portaLuvas(-.660, -.190, .680, .790);
    O.poe('cromo', D.gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .090, .800, .560], g.norm([-.35, .25, -1]), 24)); // chave
  } });
