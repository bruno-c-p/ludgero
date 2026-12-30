import * as g from './geo.js'; import * as F from './fiesta_forma.js'; import * as D from './interior.js'; import { cabin } from './workshop_interior.js';
const { add, mix } = g, x = .350, xc = .350;
export const inside = () => cabin(F, {
  colors: { topEdge: 'cinzaT', bottom: 'cinzaM', gaugeHood: 'cinzaT', door: 'cinzaM', cloth: 'tramaF', lado: 'ladoF', volante: 'plasticoB', chao: 'carpeteF', forro: 'forroF' },
  painel: { y: .945, w: .665, z: .560, curva: .050, alt: .290, corte: .55 }, piso: .270, cut: 1, zF: .88, zT: -1.10, larg: .74, beltline: .930,
  gaugeHood: { x: xc, w: .165, y0: .905, y1: 1.045, z: .460, q: 4, zf: .5150, yr: .945, yb: .860, mat: 'plasticoB' }, estilo: 'fiesta',
  clocks: [['vel', xc - .066, .948, .0540, 200, 20, [-2.15, 2.15], 2], ['giro', xc + .066, .948, .0540, 8, 1, [-2.15, 2.15], 2], ['temp', xc, .968, .0165, 0, 0, undefined, 0], ['gas', xc, .926, .0165, 0, 0, undefined, 0]],
  lights: [['pisca', xc + .030, .888], ['farol', xc + .015, .888], ['oleo', xc, .888], ['bateria', xc - .015, .888], ['freio', xc - .030, .888]],
  outlets: [],
  volante: { c: [x, .905, .385], n: [0, .42, -.90], r: .187, thick: .0160, emblem: .004, ex: .0190, draw: T => {
    const V = (m, q) => T.W.place(m, T.V(q)); V('cinzaT', g.place(g.block(.026, .062, .076, .040, 8), g.M4([-.010, -.004, 0]))); V('plasticoB', g.place(g.block(.020, .078, .090, .036, 6), g.M4([-.024, -.012, 0])));
    for (const s of [1, -1]) for (const l of [[[-.016, .004, s * .070], [-.010, .002, s * .115], [-.004, .000, s * .155], [0, 0, s * .182]], [[-.018, -.050, s * .040], [-.012, -.095, s * .066], [-.004, -.130, s * .094], [0, -.150, s * .108]]]) V('plasticoB', g.sweep(g.lin(16).map(t => ({ p: g.curva(l)(t), n: [1, 0, 0] })), g.retR(.021, .008, .006, 4), { scaleBy: t => mix(1.2, .85, t) })); } },
  cambio: { base: [0, .400, .200], topEdge: [0, .590, .170], ball: .026, sanf: .060 }, freio: [[0, .375, -.16], [0, .440, .05]],
  doors: [[.72, -.24, .620, .860], [-.30, -1.02, .620, .880, 0]], cinto: [-.32, 1.24], sol: .06,
  banco: { x, y: .372, z: -.060, w: .250, f: .245, alt: .310, recline: .26, sobe: .13, head: { w: .130, h: .080, f: .040 } }, behind: { y: .375, z: -.860, w: .560, f: .220, alt: .300, recline: .30, head: 1 }, endCap: { y: .935, z0: -1.16, z1: -1.62, w: .56 }, segment: {},
  espelho: [0, 1.285, .330], olho: [x, 1.200, -.040], rearviewMirror: { c: [.915, 1.005, .610], w: .088, h: .052, turnOver: .14 }, limpadores: [[.08, .58, 1.030, 1.044, -1.5], [-.50, .04, 1.020, 1.050, -1.5]],
  extra: T => { const { O, P, CN, bl, frente: front } = T;
    O.place('cinzaM', bl(.125, .165, .045, .030, [0, .775, .560], [.16, 0, 0], 6)); const face = (q, y, e = 0) => add([q, y, .513 + (y - .775) * .162], [0, .16, -.987], e), N = [0, .16, -.987];
    for (const q of [-.062, .062]) { const c = face(q, .892, .004); O.place('pratinha', P(g.lathe([[.052, -.010], [.052, .003], [.047, .006], [.042, .001]], 48), c, N)).place('fundo', P(g.lathe([[.043, .001], [0, -.006]], 40), c, N)); for (let i = -3; i <= 3; i++) O.place('plasticoB', P(g.block(.002, .0014, Math.sqrt(.041 ** 2 - (i * .0115) ** 2), .001, 1), add(add(c, [0, 1, 0], i * .0115), N, .002), N)); O.place('plasticoB', P(g.block(.003, .040, .002, .001, 1), add(c, N, .003), N)); }
    for (const s of [1, -1]) { const c = [s * .560, .880, front(s * .560) - .006]; O.place('pratinha', P(g.lathe([[.050, -.010], [.050, .003], [.045, .006], [.040, .001]], 48), c, CN)).place('fundo', P(g.lathe([[.041, .001], [0, -.006]], 40), c, CN)); for (let i = -3; i <= 3; i++) O.place('plasticoB', P(g.block(.002, .0014, Math.sqrt(.039 ** 2 - (i * .011) ** 2), .001, 1), add(add(c, [0, 1, 0], i * .011), CN, .002), CN)); }
    O.place('plasticoB', P(g.block(.003, .024, .088, .004, 3), face(0, .806, .003), N)); T.radio(face(0, .754, .004)); O.place('plasticoB', P(g.block(.004, .034, .098, .006, 3), face(0, .688, .003), N)); for (const q of [-.062, 0, .062]) O.place('fundo', P(g.lathe([[.024, .004], [.022, .016], [.018, .019], [0, .019]], 32), face(q, .688, .003), N)).place('pinturaB', P(g.block(.001, .009, .0012, .0004, 1), add(face(q, .688, .023), [0, .010, 0]), N));
    T.gloveBox(-.600, -.170, .690, .800); O.place('cinzaM', bl(.110, .055, .30, .030, [0, .335, .220], [0, 0, 0], 5)); for (const z of [.36, .40]) O.place('fundo', D.rotate([[.034, .058], [.030, .056], [.028, .030], [0, .028]], [z < .38 ? .04 : -.04, .335, z - .02], [0, 1, 0], 32));
    O.place('cromo', D.rotate([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .085, .830, .480], g.norm([-.35, .25, -1]), 24));
  } });
