import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { inside, MATERIALS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, AXLE, ARCH, BOX, PAR } from './saveiro_forma.js';
const { add, norm, mix } = g;
const rearWindow = Q.fromFace(Q.symmetric([[0, .990], [.44, .990], [.468, 1.005], [.420, 1.150], [.372, 1.262], [.350, 1.278], [0, 1.284]]), .022, .05), glassT = p => p[2] > -.45 ? 1 : rearWindow([p[0], p[1], 1]);
const lid = Q.fromFace(Q.symmetric([[0, .500], [.590, .500], [.608, .560], [.632, .737], [.640, .840], [.636, .905], [.634, .99], [0, .99]]), .006, -2.0, 1), recessed = Q.fromFace(Q.symmetric([[0, .628], [.476, .628], [.486, .640], [.502, .818], [.492, .832], [0, .832]]), .018, -1.5);
const lightAt = Q.onEdgeCorner([[-1.436, .840], [-1.440, .740], [-1.449, .552], [-1.440, .543], [-1.300, .546], [-1.262, .556], [-1.268, .620], [-1.300, .740], [-1.330, .834], [-1.345, .842]], .006, -1.7);
const gap = p => Math.max(.86 - p[1], Math.abs(p[0]) - .640, p[2] + .745, -2.050 - p[2]), creaseLine = fn(PAR.creaseLine), gutter = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.310], [-.56, 1.305]]);
export const TRUCK_BED = { x: .600, z0: -2.030, z1: -.745, y: .470 }, WELL = [.445, .672, -1.575, -.875];
export { MATERIALS };
export const SIMPLIFY = { solta: 1, roda: [.0013, .0042], maxError: [.0006, .0021, .0110], peso: [.05, .45, .012], smoothOne: { pintura: .6 } };
export function carro(level = 0) {
  const c = Q.buildSet({ S, caixa: BOX, arches: ARCH, waist: .925, middleCrease: .011, backZ: -.60, frio: B.frio, belly: B.belly, creaseLines: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCH.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - creaseLine(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016, p => Math.abs(recessed(p)) - .012],
    holesAt: [B.lightAt, B.grid, lightAt, gap], doors: [B.door, B.hood, lid],
    vidros: [{ f: B.windshield, mat: 'vidroF', frit: .018, borr: [.0100, .0050, 0] }, { f: glassT, mat: 'vidroG', frit: .012, borr: [.0130, .0060, 0] }, { f: B.doorGlass, mat: 'vidroG', frit: .010, borr: [.0095, .0050, 0] }] }, level), { O, med, fine, R } = c;
  B.front(c); B.bumper(c, -1, -1.560); B.trimStrip(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.fromSide(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0065, .002, .002))); }
  const { x: X, z0, z1, y: Y } = TRUCK_BED, topEdge = .915, b = Q.box(c), par = m => O.place('pintura', g.par(m)), nz = R(16);
  O.place('pintura', g.grid((u, v) => { const x = mix(-X, X, u), z = mix(z0 - .012, z1, v); return [x, Y + (med && Math.abs(x) < WELL[0] - .02 ? .006 * g.smoothstep(.25, .75, .5 + .5 * Math.cos(x * 6.283 / .12)) : 0), z]; }, med ? R(80) : 2, 1));
  { const P = [[.645, topEdge + .012], [.612, topEdge + .004], [X + .004, topEdge - .02], [X, topEdge - .06], [X, Y]]; for (let i = 0; i < 4; i++) par(g.grid((u, v) => [mix(P[i][0], P[i + 1][0], v), mix(P[i][1], P[i + 1][1], v), mix(z0 - .02, z1 + .002, u)], nz, 1)); }
  O.place('pintura', g.grid((u, v) => [mix(-.645, .645, u), mix(Y, topEdge + .012, v), z1 - .004], 2, 1), g.grid((u, v) => [mix(-.640, .640, u), mix(Y, topEdge + .016, v), z0 - .004 - .012 * v], 2, 1));
  { const [xp, yp, a, d] = WELL; for (const s of [1, -1]) O.place('pintura', g.place(g.block((X - xp) / 2 + .02, (yp - Y) / 2 + .03, (d - a) / 2, .045, fine ? 5 : med ? 3 : 1), g.M4([s * ((X + xp) / 2 + .02), (yp + Y) / 2 - .03, (a + d) / 2]))); }
  if (med) { for (const s of [1, -1]) { for (const z of [-1.90, -.86]) O.place('preto', Pc.tube([[s * (X - .002), topEdge - .10, z - .035], [s * (X - .030), topEdge - .12, z], [s * (X - .002), topEdge - .10, z + .035]], .006, { n: 6, m: 8, up: [0, 1, 0] })); O.place('preto', Pc.tube([[s * (X - .010), topEdge - .05, z0 + .055], [s * (X - .015), topEdge - .19, z0 + .03], [s * (X - .035), topEdge - .20, z0 + .004]], .004, { n: 6, m: 6 })); } O.place('plastico', b(.052, .016, .010, [0, topEdge - .055, z0 + .004], [0, 0, 0], .006)); }
  Q.lens(c, { f: lightAt, parts: [['ambarC', p => .742 - p[1]], ['re', p => Math.max(Math.abs(Q.loopT(p) + 1.392) - .040, Math.abs(p[1] - .580) - .024)], ['vermelhoG', null]], forkLegs: 'y', passo: .0075, fundo: .035 });
  if (med) for (const l0 of g.borders(g.cut(c.inteiro, S, recessed)[0], v => v.c)) O.place('dobra', g.sweep(g.pitch(l0, fine ? .014 : .03, 1), g.elipse(.0035, .0022, 5, .0004)));
  Q.licensePlates(c, [0, .455, c.fromFront(0, .488).p[2] + .041], [0, .730, c.fromRear(0, .730).p[2] - .008], { nt: [0, .01, -1] });
  if (med) { const h = c.fromRear(0, .884); Q.emblem(c, add(h.p, h.n, .002), h.n, .72); Q.write(c, 'SAVEIRO', .024, (x, y) => c.fromRear(-.40 - x, .872 + y), { mat: 'plasticoC' }); Q.write(c, 'CL 1.6', .019, (x, y) => c.fromRear(.56 - x, .872 + y), { mat: 'plasticoC' });
    for (const s of [1, -1]) { const l = g.lin(R(28), .16, -.56).map(z => c.fromSide(z, gutter(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0050, .006, .002))); } }
  Q.fromBelow(c, AXLE, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  const cab = { S, carro: 'saveiro', lat: -.58, seatUnit2: 0, shelf: 0, wall: -.585, giro: 0 }; B.insideFromFar(c, cab);
  return { ...(fine ? inside(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.steelWheel([1, .5, .2][level], { r: AXLE.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: AXLE };
}
