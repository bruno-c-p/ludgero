// Fiesta por dentro: tampo escuro, painel cinza-claro, dois relógios redondos em capela de dois lóbulos, saídas de ar redondas e console com rádio e botões de girar.
import * as g from './geo.js'; import * as F from './fiesta_forma.js'; import * as D from './dentro.js'; import { cabine } from './oficina_dentro.js';
const { add, mix } = g, x = .350, xc = .350;
export const dentro = () => cabine(F, {
  cores: { topo: 'cinzaT', baixo: 'cinzaM', capela: 'cinzaT', porta: 'cinzaM', pano: 'tramaF', lado: 'ladoF', volante: 'plasticoB', chao: 'carpeteF', forro: 'forroF' },
  painel: { y: .945, w: .665, z: .560, curva: .050, alt: .290, corte: .55 }, piso: .270, corta: 1, zF: .88, zT: -1.10, larg: .74, cinta: .930,
  capela: { x: xc, w: .165, y0: .905, y1: 1.045, z: .460, q: 4, zf: .5150, yr: .945, yb: .860, mat: 'plasticoB' }, estilo: 'fiesta',
  relogios: [['vel', xc - .066, .948, .0540, 200, 20, [-2.15, 2.15], 2], ['giro', xc + .066, .948, .0540, 8, 1, [-2.15, 2.15], 2], ['temp', xc, .968, .0165, 0, 0, undefined, 0], ['gas', xc, .926, .0165, 0, 0, undefined, 0]],
  luzes: [['pisca', xc + .030, .888], ['farol', xc + .015, .888], ['oleo', xc, .888], ['bateria', xc - .015, .888], ['freio', xc - .030, .888]],
  saidas: [],
  volante: { c: [x, .905, .385], n: [0, .42, -.90], r: .187, grosso: .0160, emblema: .004, ex: .0190, desenha: T => { // almofada oval com a bolsa e quatro braços
    const V = (m, q) => T.W.poe(m, T.V(q)); V('cinzaT', g.poe(g.bloco(.026, .062, .076, .040, 8), g.M4([-.010, -.004, 0]))); V('plasticoB', g.poe(g.bloco(.020, .078, .090, .036, 6), g.M4([-.024, -.012, 0])));
    for (const s of [1, -1]) for (const l of [[[-.016, .004, s * .070], [-.010, .002, s * .115], [-.004, .000, s * .155], [0, 0, s * .182]], [[-.018, -.050, s * .040], [-.012, -.095, s * .066], [-.004, -.130, s * .094], [0, -.150, s * .108]]]) V('plasticoB', g.varre(g.lin(16).map(t => ({ p: g.curva(l)(t), n: [1, 0, 0] })), g.retR(.021, .008, .006, 4), { escala: t => mix(1.2, .85, t) })); } },
  cambio: { base: [0, .400, .200], topo: [0, .590, .170], bola: .026, sanf: .060 }, freio: [[0, .375, -.16], [0, .440, .05]],
  portas: [[.72, -.24, .620, .860], [-.30, -1.02, .620, .880, 0]], cinto: [-.32, 1.24], sol: .06,
  banco: { x, y: .372, z: -.060, w: .250, f: .245, alt: .310, deita: .26, sobe: .13, cabeca: { w: .130, h: .080, f: .040 } }, atras: { y: .375, z: -.860, w: .560, f: .220, alt: .300, deita: .30, cabeca: 1 }, tampao: { y: .935, z0: -1.16, z1: -1.62, w: .56 }, gomo: {},
  espelho: [0, 1.285, .330], olho: [x, 1.200, -.040], retrovisor: { c: [.915, 1.005, .610], w: .088, h: .052, vira: .14 }, limpadores: [[.08, .58, 1.030, 1.044, -1.5], [-.50, .04, 1.020, 1.050, -1.5]],
  extra: T => { const { O, P, CN, bl, frente } = T;
    // console do meio em uma peça: duas saídas redondas, tampa, rádio, botões e os três de girar do ar
    O.poe('cinzaM', bl(.125, .165, .045, .030, [0, .775, .560], [-.16, 0, 0], 6)); const face = (q, y, e = 0) => add([q, y, .513 + (y - .775) * .162], [0, .16, -.987], e), N = [0, .16, -.987];
    for (const q of [-.062, .062]) { const c = face(q, .892, .004); O.poe('pratinha', P(g.torno([[.052, -.010], [.052, .003], [.047, .006], [.042, .001]], 48), c, N)).poe('fundo', P(g.torno([[.043, .001], [0, -.006]], 40), c, N)); for (let i = -3; i <= 3; i++) O.poe('plasticoB', P(g.bloco(.002, .0014, Math.sqrt(.041 ** 2 - (i * .0115) ** 2), .001, 1), add(add(c, [0, 1, 0], i * .0115), N, .002), N)); O.poe('plasticoB', P(g.bloco(.003, .040, .002, .001, 1), add(c, N, .003), N)); }
    for (const s of [1, -1]) { const c = [s * .560, .880, frente(s * .560) - .006]; O.poe('pratinha', P(g.torno([[.050, -.010], [.050, .003], [.045, .006], [.040, .001]], 48), c, CN)).poe('fundo', P(g.torno([[.041, .001], [0, -.006]], 40), c, CN)); for (let i = -3; i <= 3; i++) O.poe('plasticoB', P(g.bloco(.002, .0014, Math.sqrt(.039 ** 2 - (i * .011) ** 2), .001, 1), add(add(c, [0, 1, 0], i * .011), CN, .002), CN)); }
    O.poe('plasticoB', P(g.bloco(.003, .024, .088, .004, 3), face(0, .806, .003), N)); T.radio(face(0, .754, .004)); O.poe('plasticoB', P(g.bloco(.004, .034, .098, .006, 3), face(0, .688, .003), N)); for (const q of [-.062, 0, .062]) O.poe('fundo', P(g.torno([[.024, .004], [.022, .016], [.018, .019], [0, .019]], 32), face(q, .688, .003), N)).poe('pinturaB', P(g.bloco(.001, .009, .0012, .0004, 1), add(face(q, .688, .023), [0, .010, 0]), N));
    T.portaLuvas(-.600, -.170, .690, .800); O.poe('cinzaM', bl(.110, .055, .30, .030, [0, .335, .220], [0, 0, 0], 5)); for (const z of [.36, .40]) O.poe('fundo', D.gira([[.034, .058], [.030, .056], [.028, .030], [0, .028]], [z < .38 ? .04 : -.04, .335, z - .02], [0, 1, 0], 32));
    O.poe('cromo', D.gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .085, .830, .480], g.norm([-.35, .25, -1]), 24)); // chave
  } });
