import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { inside, MATERIALS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, AXLE, ARCH, BOX, PAR } from './parati_forma.js';
const { add } = g;
const sidePanel = Q.sideOf([[-.700, .922], [-1.10, .920], [-1.55, .921], [-1.830, .926], [-1.855, .936], [-1.850, .962], [-1.828, 1.000], [-1.735, 1.075], [-1.575, 1.190], [-1.490, 1.246], [-1.440, 1.262], [-1.30, 1.268], [-1.00, 1.270], [-.590, 1.266], [-.578, 1.255], [-.612, 1.120], [-.660, .955], [-.676, .932]], .018);
const rearWindow = Q.fromFace(Q.symmetric([[0, .952], [.40, .951], [.545, .950], [.566, .962], [.532, 1.080], [.500, 1.195], [.474, 1.272], [.455, 1.284], [.25, 1.294], [0, 1.297]]), .022, -1.4);
const lid = Q.fromFace(Q.symmetric([[0, .500], [.625, .500], [.645, .560], [.654, .685], [.658, .812], [.640, .909], [.600, 1.060], [.552, 1.200], [.520, 1.292], [.502, 1.310], [.30, 1.322], [0, 1.328]]), .012, -1.4);
const bandOf = Q.fromFace(Q.symmetric([[0, .788], [.647, .788], [.650, .828], [0, .828]]), .003, -1.9), column = Q.sideOf([[-.600, .926], [-.470, .924], [-.466, 1.262], [-.560, 1.262]], .006, 0);
const lightAt = Q.onEdgeCorner([[-1.436, .828], [-1.440, .740], [-1.449, .550], [-1.440, .541], [-1.300, .544], [-1.262, .553], [-1.268, .620], [-1.300, .740], [-1.328, .822], [-1.343, .830]], .006, -1.7);
const creaseLine = fn(PAR.creaseLine), gutter = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.314], [-1.10, 1.314], [-1.585, 1.302]]), tank = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.70, p[1] - .700) - .044;
export { MATERIALS };
export const SIMPLIFY = { solta: 1, roda: [.0013, .0042], maxError: [.0006, .0023, .0110], peso: [.05, .45, .012], smoothOne: { pintura: .6 } };
export function carro(level = 0) {
  const c = Q.buildSet({ S, caixa: BOX, arches: ARCH, waist: .912, middleCrease: .011, backZ: -2.10, frio: B.frio, belly: B.belly, tinta: [{ f: bandOf, mat: 'plasticoC' }], lines: [bandOf], creaseLines: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCH.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - creaseLine(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], holesAt: [B.lightAt, B.grid, lightAt], doors: [B.door, B.hood, lid, Object.assign(tank, { vao: .0012 })],
    vidros: [{ f: B.windshield, mat: 'vidroF', frit: .018, borr: [.0100, .0050, 0] }, { f: rearWindow, mat: 'vidroG', frit: .016, borr: [.0110, .0055, 0] }, { f: B.doorGlass, mat: 'vidroG', frit: .010, borr: [.0095, .0050, 0] }, { f: sidePanel, mat: 'vidroG', frit: .010, borr: [.0130, .0060, 0] }] }, level), { O, med, fine, R } = c;
  B.front(c); B.bumper(c, -1, -1.560); B.trimStrip(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.fromSide(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0065, .002, .002))); }
  Q.lens(c, { f: lightAt, parts: [['ambarC', p => .722 - p[1]], ['re', p => Math.max(Math.abs(Q.loopT(p) + 1.392) - .040, Math.abs(p[1] - .578) - .022)], ['vermelhoG', null]], forkLegs: 'y', passo: .0075, fundo: .035 });
  Q.licensePlates(c, [0, .455, c.fromFront(0, .488).p[2] + .041], [0, .700, c.fromRear(0, .700).p[2] - .008], { nt: [0, .01, -1] });
  Q.fromBelow(c, AXLE, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) {
    const h = c.fromRear(0, .872); Q.emblem(c, add(h.p, h.n, .002), h.n, .72); Q.write(c, 'PARATI', .024, (x, y) => c.fromRear(-.38 - x, .862 + y), { mat: 'cromo' }); Q.write(c, 'GL 1.8', .020, (x, y) => c.fromRear(.56 - x, .862 + y), { mat: 'cromo' });
    const V = (x, y, e) => { const a = c.fromRear(x, y); return add(a.p, a.n, e); }; O.place('preto', Pc.tube([V(.02, .915, .012), V(.02, .960, .022), V(-.05, 1.030, .016)], .005), Pc.tube([V(.17, 1.010, .009), V(-.05, 1.032, .009), V(-.25, 1.030, .009)], .0035, { a: .003, b: .007 }));
    for (const s of [1, -1]) { const l = g.lin(R(48), .16, -1.585).map(z => c.fromSide(z, gutter(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0050, .006, .002))); } }
  const cab = { S, carro: 'parati', lat: -1.72, seatUnit2: -.80, shelf: [-1.50, .895, .42, 0], giro: 0 }; B.insideFromFar(c, cab);
  return { ...(fine ? inside(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.steelWheel([1, .5, .2][level], { r: AXLE.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: AXLE };
}
