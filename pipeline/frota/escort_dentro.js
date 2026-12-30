import * as g from './geo.js'; import * as F from './escort_forma.js'; import * as D from './interior.js'; import { cabin } from './workshop_interior.js';
const { add, mix } = g, x = .335, xc = .295;
export const inside = () => cabin(F, {
  colors: { topEdge: 'grafiteP', bottom: 'grafiteE', gaugeHood: 'grafiteP', door: 'grafiteP', cloth: 'veludoM', lado: 'veludoM', volante: 'couro', chao: 'carpeteE', forro: 'tetoC' },
  painel: { y: .880, w: .625, z: .400, curva: .035, alt: .250, corte: .55 }, piso: .245, zF: .72, zT: -1.02, larg: .70, beltline: .905,
  gaugeHood: { x: xc, w: .270, y0: .850, y1: .968, z: .305, q: 10, zf: .3500, yr: .885, yb: .795, mat: 'plasticoB' }, estilo: 'escort',
  clocks: [['vel', xc + .125, .890, .0530, 200, 20, [-2.1, 2.1], 2], ['giro', xc - .095, .890, .0530, 7, 1, [-2.1, 2.1], 2], ['temp', xc + .036, .892, .0190, 0, 0, undefined, 0], ['gas', xc - .006, .892, .0190, 0, 0, undefined, 0]],
  lights: [['pisca', xc + .045, .855], ['farol', xc + .030, .855], ['oleo', xc + .015, .855], ['bateria', xc, .855], ['freio', xc - .015, .855]],
  outlets: [[.570, .790, .048, .030], [-.560, .800, .048, .028]],
  volante: { c: [x, .850, .235], n: [0, .42, -.90], r: .184, thick: .0165, emblem: 0, ex: .0135, draw: T => {
    const V = m => T.W.place('couro', T.V(m)); V(g.lathe([[.066, -.030], [.066, -.010], [.060, .002], [.046, .008], [.040, .006]].map(a => a), 48)); T.W.place('grafiteE', T.V(g.lathe([[.040, .006], [.038, .010], [.030, .0125], [0, .013]], 40)));
    for (const s of [1, -1]) { const l = [[-.012, -.030, s * .040], [-.010, -.070, s * .080], [-.004, -.110, s * .122], [0, -.128, s * .140]]; V(g.sweep(g.lin(16).map(t => ({ p: g.curva(l)(t), n: [1, 0, 0] })), g.retR(.033, .008, .006, 4), { scaleBy: t => mix(1.0, 1.12, t) })); } } },
  cambio: { base: [0, .375, .060], topEdge: [0, .545, .030], ball: .024, sanf: .055 }, freio: [[0, .355, -.29], [0, .415, -.08]],
  doors: [[.56, -.48, .600, .830], [-.55, -1.12, .600, .830, 0]], cinto: [-.50, 1.18], sol: .06,
  banco: { x, y: .320, z: -.200, w: .245, f: .245, alt: .295, recline: .32, sobe: .13, head: { w: .125, h: .070, f: .038 } }, behind: { y: .325, z: -.900, w: .530, f: .215, alt: .275, recline: .36 }, endCap: { y: .880, z0: -1.13, z1: -1.56, w: .58 }, segment: {},
  espelho: [0, 1.185, .245], olho: [x, 1.125, -.205], rearviewMirror: { c: [.835, .985, .470], w: .076, h: .049, turnOver: .14 }, limpadores: [[.12, .56, .990, 1.002, -1.5], [-.42, .04, .985, 1.006, -1.5]],
  extra: T => { const { O, P, CN, bl, frente: front } = T;
    { const c = T.face(xc - .205, .884, .003); O.place('fundo', P(g.block(.002, .052, .024, .004, 3), c, T.PN)); for (let i = 0; i < 9; i++) O.place(i > 5 ? 'vermelhoP' : 'pinturaB', P(g.block(.001, .0036, .0045, .0008, 1), add(T.face(xc - .205 - .012, .848 + i * .009, .005), T.PN, .0005), T.PN)); O.place('plastico', P(g.block(.008, .0055, .0085, .002, 2), T.face(xc - .205 + .008, .915, .010), T.PN), P(g.block(.008, .0055, .0085, .002, 2), T.face(xc - .205 + .008, .866, .010), T.PN)); }
    { const z = .455, n = g.norm([0, 1, -.35]); O.place('fundo', P(g.block(.002, .045, .110, .006, 3), [-.165, .892, z], n)); for (let i = -5; i <= 5; i++) O.place('grafiteP', P(g.block(.0035, .0014, .108, .001, 1), add([-.165, .892 - i * .0028, z - i * .0079], n, .003), n)); }
    O.place('grafiteE', bl(.105, .115, .040, .012, [0, .690, .435], [-.12, 0, 0], 4)); T.radio([0, .755, .392]); T.radio([0, .700, .397], .091, .021); T.gloveBox(-.560, -.150, .700, .800);
    for (const i of [0, 1, 2]) { const c = [x + .165 + i * .038, .735, .425]; O.place('fundo', P(g.block(.004, .015, .0165, .002, 2), c, CN)).place('plastico', P(g.block(.004, .012, .0135, .002, 2), add(c, CN, .004), CN)); }
    O.place('cromo', D.rotate([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .075, .775, .330], g.norm([-.35, .25, -1]), 24));
    for (const s of [1, -1]) { const l = g.lin(24).map(t => { const a = Math.PI * t; return { p: [s * x + Math.cos(a) * .185, .815 + Math.sin(a) * .030, -.420 - Math.sin(a) * .012], n: [0, .3, 1] }; }); O.place('vivoV', g.sweep(l, g.elipse(.0035, .0035, 6))); }
  } });
