import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { inside, MATERIALS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, AXLE, ARCH, BOX, PAR } from './golq_forma.js';
const { add, norm } = g;
const sidePanel = Q.sideOf([[-.649, .934], [-.90, .936], [-1.155, .941], [-1.37, .952], [-1.455, .960], [-1.472, .978], [-1.385, 1.040], [-1.27, 1.108], [-1.14, 1.187], [-1.06, 1.226], [-.93, 1.250], [-.80, 1.260], [-.617, 1.262]], .018);
const rearWindow = Q.fromFace(Q.symmetric([[0, .980], [.37, .978], [.528, .975], [.542, .990], [.500, 1.10], [.450, 1.222], [.432, 1.240], [.20, 1.254], [0, 1.257]]), .022, -1.0);
const lid = Q.fromFace(Q.symmetric([[0, .758], [.638, .758], [.645, .84], [.632, .945], [.588, 1.05], [.545, 1.155], [.503, 1.262], [.485, 1.284], [.30, 1.303], [0, 1.310]]), .014, -1.0);
const lightAt = Q.onEdgeCorner([[-1.005, .752], [-1.003, .612], [-1.02, .606], [-1.16, .605], [-1.494, .605], [-1.499, .612], [-1.499, .748], [-1.494, .755], [-1.16, .756], [-1.02, .757]], .005, -1.0);
const middle = Q.fromFace([[-.311, .605], [.311, .605], [.311, .755], [-.311, .755]], .004, -1.2, 0), tank = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.559, p[1] - .681) - .044;
const creaseLine = fn(PAR.creaseLine), gutter = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.312], [-.92, 1.283], [-1.19, 1.250]]), column = Q.sideOf([[-.600, .926], [-.470, .924], [-.466, 1.262], [-.605, 1.262]], .006, 0);
export { MATERIALS };
export const SIMPLIFY = { solta: 1, roda: [.0013, .0042], maxError: [.0006, .0023, .0110], peso: [.05, .45, .012], smoothOne: { pintura: .6 } };
export function carro(level = 0) {
  const c = Q.buildSet({ S, caixa: BOX, arches: ARCH, waist: .925, backZ: -1.95, frio: B.frio, belly: B.belly, tinta: [{ f: column, mat: 'plastico' }], lines: [column], creaseLines: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCH.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .061))) - .010, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - creaseLine(p[2])) - .012, p => p[2] > -1.6 ? 1 : Math.abs(p[1] - .950) - .010, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], holesAt: [B.lightAt, B.grid, lightAt, middle], doors: [B.door, B.hood, lid, Object.assign(tank, { vao: .0012 })],
    vidros: [{ f: B.windshield, mat: 'vidroF', frit: .018, borr: [.0100, .0050, 0] }, { f: rearWindow, mat: 'vidroG', frit: .016, borr: [.0110, .0055, 0] }, { f: B.doorGlass, mat: 'vidroG', frit: .010, borr: [.0095, .0050, 0] }, { f: sidePanel, mat: 'vidroG', frit: .010, borr: [.0130, .0060, 0] }] }, level), { O, med, fine, R } = c;
  B.front(c); B.bumper(c, -1, -1.545);
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.fromSide(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0065, .002, .002))); }
  Q.lens(c, { f: lightAt, parts: [['vermelhoG', p => p[1] - .682], ['re', p => Q.loopT(p) + 1.376], ['ambar', null]], splitBy: [p => Q.loopT(p) + 1.155, p => Q.loopT(p) + 1.376], forkLegs: 'y', passo: .0075, fundo: .035 });
  { const [m] = g.cut(c.inteiro, S, p => middle(p) + .0010); O.place('plasticoC', g.sink(m, -.008)); if (med) for (const l of g.borders(m, v => v.c)) O.place('preto', g.fold(l, .012, .001)); }
  Q.licensePlates(c, [0, .455, c.fromFront(0, .488).p[2] + .041], [0, .678, c.fromRear(0, .678).p[2] + .004], { nt: [0, .03, -1] });
  Q.fromBelow(c, AXLE, { z0: -1.80, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) {
    const f = c.fromRear(0, .842); O.place('cromo', Pc.aim(g.lathe([[0, .006], [.010, .006], [.0135, .001], [.0135, -.002]], 18), f.p, f.n)); Q.write(c, 'GOL', .026, (x, y) => c.fromRear(-.43 - x, .800 + y), { mat: 'cromo' }); Q.write(c, 'CL 1.6', .020, (x, y) => c.fromRear(.53 - x, .800 + y), { mat: 'cromo' });
    for (const s of [1, -1]) { const l = g.lin(R(40), .16, -1.19).map(z => { return c.fromSide(z, gutter(z), s); }).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0050, .006, .002))); } }
  const cab = { S, carro: 'golq', lat: -1.30, seatUnit2: -.80, shelf: [-1.33, .945, .22, .02], giro: 0 }; B.insideFromFar(c, cab);
  return { ...(fine ? inside(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.steelWheel([1, .5, .2][level], { r: AXLE.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: AXLE };
}
