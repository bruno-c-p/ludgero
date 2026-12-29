import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { inside, MATERIALS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, AXLE, ARCH, BOX, PAR } from './voyage_forma.js';
const { smoothstep, mix } = g;
const sidePanel = Q.sideOf([[-.605, .918], [-.95, .915], [-1.290, .919], [-1.330, .930], [-1.345, .950], [-1.340, .978], [-1.225, 1.115], [-1.108, 1.232], [-1.060, 1.256], [-1.010, 1.264], [-.80, 1.271], [-.555, 1.273], [-.542, 1.262], [-.565, 1.100], [-.588, .945], [-.594, .926]], .018);
const rearWindow = Q.fromFace(Q.symmetric([[0, .958], [.35, .954], [.632, .943], [.646, .954], [.566, 1.105], [.492, 1.258], [.470, 1.271], [.25, 1.280], [0, 1.283]]), .018, -1.0);
const rimEdge = fn([[-1.58, .652], [-1.80, .672], [-1.98, .676], [-2.03, .652]]), lid = p => p[2] > -1.4 ? 1 : Math.max(Math.abs(p[0]) - mix(.396, rimEdge(p[2]), smoothstep(.797, .803, p[1])), .612 - p[1], p[2] + 1.592);
const lightAt = Q.onEdgeCorner([[-1.262, .797], [-1.234, .757], [-1.221, .650], [-1.232, .636], [-1.337, .632], [-1.455, .640], [-1.680, .647], [-1.688, .655], [-1.670, .782], [-1.660, .791], [-1.443, .790], [-1.356, .786]], .005, -1.6);
const creaseLine = fn(PAR.creaseLine), gutter = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.312], [-.80, 1.304], [-1.20, 1.281]]), tank = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.72, p[1] - .690) - .044;
export { MATERIALS };
export const SIMPLIFY = { solta: 1, roda: [.0013, .0042], maxError: [.0006, .0023, .0110], peso: [.05, .45, .012], smoothOne: { pintura: .6 } };
export function carro(level = 0) {
  const c = Q.buildSet({ S, caixa: BOX, arches: ARCH, waist: .912, middleCrease: .011, backZ: -1.66, frio: B.frio, belly: B.belly, creaseLines: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCH.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - creaseLine(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], holesAt: [B.lightAt, B.grid, lightAt], doors: [B.door, B.hood, lid, Object.assign(tank, { vao: .0012 })],
    vidros: [{ f: B.windshield, mat: 'vidroF', frit: .018, borr: [.0100, .0050, 0] }, { f: rearWindow, mat: 'vidroG', frit: .016, borr: [.0110, .0055, 0] }, { f: B.doorGlass, mat: 'vidroG', frit: .010, borr: [.0095, .0050, 0] }, { f: sidePanel, mat: 'vidroG', frit: .010, borr: [.0130, .0060, 0] }] }, level), { O, med, fine, R } = c;
  B.front(c); B.bumper(c, -1, -1.560); B.trimStrip(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.fromSide(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0065, .002, .002))); }
  Q.lens(c, { f: lightAt, parts: [['ambarC', p => -1.449 - Q.loopT(p)], ['re', p => Math.max(Math.abs(Q.loopT(p) + 1.636) - .030, Math.abs(p[1] - .700) - .036)], ['vermelhoG', null]], splitBy: [p => Q.loopT(p) + 1.449], forkLegs: 'y', passo: .0075, fundo: .035 });
  Q.licensePlates(c, [0, .455, c.fromFront(0, .488).p[2] + .041], [0, .705, c.fromRear(0, .705).p[2] - .008], { nt: [0, .01, -1] });
  Q.fromBelow(c, AXLE, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) { const f = c.fromRear(0, .838); O.place('cromo', Pc.aim(g.lathe([[0, .006], [.010, .006], [.0135, .001], [.0135, -.002]], 18), f.p, f.n)); Q.write(c, 'VOYAGE', .024, (x, y) => c.fromRear(-.40 - x, .812 + y), { mat: 'plasticoC' }); Q.write(c, 'CL 1.6', .020, (x, y) => c.fromRear(.60 - x, .812 + y), { mat: 'plasticoC' });
    for (const s of [1, -1]) { const l = g.lin(R(42), .16, -1.195).map(z => c.fromSide(z, gutter(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0050, .006, .002))); } }
  const cab = { S, carro: 'voyage', lat: -1.24, seatUnit2: -.80, shelf: [-1.36, .925, .24, 0], giro: 0 }; B.insideFromFar(c, cab);
  return { ...(fine ? inside(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.steelWheel([1, .5, .2][level], { r: AXLE.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: AXLE };
}
