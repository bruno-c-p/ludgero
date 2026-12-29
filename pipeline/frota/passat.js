import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { fit } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, AXLE, ARCH, BOX, PAR } from './passat_forma.js';
const { add, norm, mix, smoothstep } = g;
const vP = Q.sideOf([[-.322, .928], [.612, .928], [.622, .936], [.576, .986], [.276, 1.246], [.222, 1.286], [.150, 1.301], [-.312, 1.300], [-.326, 1.286], [-.328, 1.12]], .012);
const vL = Q.sideOf([[-.372, .930], [-1.255, .927], [-1.275, .934], [-1.392, 1.018], [-1.390, 1.034], [-.985, 1.232], [-.830, 1.300], [-.795, 1.305], [-.394, 1.303], [-.382, 1.290], [-.376, 1.12]], .010);
const door = Q.sideOf([[.690, .922], [.738, .852], [.762, .772], [.761, .664], [.754, .476], [.726, .354], [-.318, .354], [-.345, .440], [-.362, .530], [-.379, .709], [-.376, .843], [-.345, .914], [-.358, 1.328], [.10, 1.326], [.20, 1.302], [.30, 1.252], [.605, .990]], .012);
const windshield = Q.fromFace(Q.symmetric([[0, .962], [.30, .961], [.590, .952], [.652, .946], [.667, .958], [.528, 1.304], [.505, 1.318], [.404, 1.323], [0, 1.326]]), .020, .10);
const rearWindow = Q.fromFace(Q.symmetric([[0, 1.044], [.40, 1.040], [.555, 1.034], [.570, 1.046], [.470, 1.316], [.450, 1.330], [.38, 1.340], [0, 1.345]]), .018, -.95);
const edgingT = fn([[-2.06, .800], [-2.045, .828], [-2.020, .868], [-1.985, .892], [-1.835, .958], [-1.673, 1.026], [-1.400, 1.146], [-1.045, 1.302]]);
const lid = p => p[2] > -.9 ? 1 : Math.max(p[2] + 1.062, .755 - p[1], Math.abs(p[0]) < .45 ? -1 : p[2] < -2.05 ? -.01 : edgingT(p[2]) - p[1]);
const hoodP = g.roundedPolygon([[-.655, .770], [-.645, 1.598], [-.636, 1.907], [-.636, 2.4], [.636, 2.4], [.636, 1.907], [.645, 1.598], [.655, .770]], .02);
const topEdgeP = fn([[-.80, .738], [-.72, .748], [-.70, .752], [-.51, .763], [-.33, .770], [0, .775], [.33, .770], [.51, .763], [.70, .752], [.72, .748], [.80, .738]]), hood = p => Math.max(hoodP(p[0], p[2]), topEdgeP(p[0]) + .0045 - p[1]);
const mascP = Q.onEdgeCorner([[-2.4, .578], [-1.110, .578], [-1.080, .588], [-1.078, .610], [-1.140, .740], [-1.150, .80], [-2.4, .80]], .008, 1.6), mask = p => Math.max(mascP(p), p[1] - topEdgeP(p[0]));
const par = (a, b) => Q.onEdgeCorner([[a, .607], [b, .607], [b, .726], [a, .726]], .003, 1.6), far1 = par(-1.216, -1.402), far2 = par(-1.420, -1.612), turnSignal = Q.onEdgeCorner([[-1.184, .722], [-1.137, .722], [-1.085, .610], [-1.088, .606], [-1.180, .606]], .004, 1.6);
const gridF = Q.fromFace(Q.symmetric([[0, .597], [.326, .597], [.330, .602], [.330, .744], [.326, .749], [0, .752]]), .003, 1.6);
const blackOne = Q.onEdgeCorner([[-1.250, .598], [-1.288, .742], [-1.300, .748], [-1.42, .743], [-1.72, .738], [-2.4, .738], [-2.4, .598]], .003, -1.8), tailL = Q.onEdgeCorner([[-1.258, .604], [-1.291, .718], [-1.300, .722], [-1.42, .709], [-1.72, .704], [-1.845, .704], [-1.765, .608], [-1.67, .606]], .003, -1.8), light = p => Q.loopT(p) + 1.745 - (.704 - p[1]) * .80;
const tank = Q.sideOf([[-1.615, .690], [-1.500, .690], [-1.500, .815], [-1.615, .815]], .014, -1), spout = p => p[0] > 0 ? 1 : tank(p);
const PARA = Q.edgeCorners([[.126, -.034], [.126, -.002], [.122, .012], [.110, .022], [.092, .027, 1], [.0905, .0235, 1], [.0855, .0235, 1], [.084, .028, 1], [.030, .032], [.026, .0295, 1], [-.010, .030], [-.080, .022], [-.118, .008], [-.134, -.008], [-.138, -.040]]), FIO = [[.0855, .018], [.0855, .0262], [.0905, .0262], [.0905, .018]];
const PARAT = PARA.map(([h, d]) => [h < 0 ? h * .45 : h, d]);
const belly = p => p[1] - mix(mix(.278, .335, smoothstep(1.50, 1.75, p[2])), .376, smoothstep(-1.50, -1.62, p[2])), frio = p => p[1] < .925 ? p[2] - .735 : p[2] + .231 * p[0] ** 2 - .765;
const creaseLine = fn(PAR.creaseLine), dripRail = fn([[.13, 1.318], [0, 1.332], [-.30, 1.336], [-.80, 1.334], [-1.03, 1.322]]);
const window = Q.sideOf([[.560, .940], [.572, .884], [-1.268, .882], [-1.420, 1.012], [-1.402, 1.040], [-1.30, .950]], .008, 0), doorSill = p => Math.abs(p[0]) < .55 ? 1 : Math.max(p[1] - .343, Math.abs(p[2]) - 1.05);
const CAB = { sx: 1.02, dy: .010, dz: .055 };
export const MATERIALS = { ambarC: [0xf08c14, .14, 0, 1, 4], fioV: [0xb3221c, .5, 0, 0, 0], consoleC: [0x2c2d30, .7, 0, 0, 19], tecidoC: [0x3b3d42, .95, 0, 0, 17], tecidoF: [0x55585e, .95, 0, 0, 17] };
export const SIMPLIFY = { solta: 1, roda: [.0011, .0042], maxError: [.0006, .0030, .0110], peso: [.05, .45, .012], smoothOne: { pintura: .6 } };
const radii = rim => p => { const R = Math.hypot(p[1], p[2]), s = Math.PI / 3; let a = Math.atan2(p[2], p[1]) + .22; a -= Math.round(a / s) * s; const v = Math.abs(R * Math.sin(a)); return Math.max(R - (rim - .020), .0945 - R, .0058 - Math.abs(v - .0365)); };
export function carro(level = 0) {
  const vid = (f, mat, frit, w, o = {}) => ({ f, mat, frit, borr: [w, .0055, 0], ...o });
  const c = Q.buildSet({ S, caixa: BOX, arches: ARCH, waist: .918, middleCrease: .012, backZ: -1.72, frio, belly, tinta: [{ f: window, mat: 'plastico' }, { f: doorSill, mat: 'plastico' }], lines: [window, doorSill, far1, far2], creaseLines: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCH.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - creaseLine(p[2])) - .012, p => p[2] < 1.75 ? 1 : Math.abs(p[1] - .780) - .014],
    holesAt: [mask, blackOne], doors: [door, hood, lid, Object.assign(spout, { vao: .0012 })], vidros: [vid(windshield, 'vidroF', .018, .0105), vid(rearWindow, 'vidroG', .016, .0110), vid(vP, 'vidroG', .010, .0100), vid(vL, 'vidroG', .010, .0130)] }, level), { O, med, fine, R } = c;
  const plate = (f, holes, mat, back) => { let [m] = g.cut(c.inteiro, S, p => f(p) + .0010); for (const b of holes) m = g.cut(m, S, b)[1]; O.place(mat, g.sink(m, -back)); if (med) for (const l of g.borders(m, v => v.c)) O.place(mat, g.fold(Q.lowered(l, -back), .010, .0012)); };
  const line = (mat, y, x0, x1, pf, n = 48, rear = 0, e = 0) => { const l = g.lin(R(n), x0, x1).map(x => { const Y = typeof y === 'function' ? y(x) : y, h = rear ? c.fromRear(x, Y) : c.fromFront(x, Y); return h && { p: add(h.p, h.n, e), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean); if (rear) l.reverse(); O.place(mat, g.sweep(l, pf)); };
  plate(mask, [far1, far2, turnSignal, gridF], 'plastico', .0035);
  Q.headlight(c, { f: far1, cx: .606, cy: .667, larg: .100, alt: .066, fundo: .048, moldura: 'plastico', lamp: .6 }); Q.headlight(c, { f: far2, cx: .427, cy: .667, larg: .100, alt: .066, fundo: .048, moldura: 'plastico', lamp: .6 });
  Q.lens(c, { f: turnSignal, parts: [['ambarC', null]], forkLegs: 'x', passo: .009, top: .001 });
  Q.grid(c, { f: gridF, ys: [.609, .626, .643, .660, .677, .694, .711, .728, .742], x: .3275, em: [], aro: null, h: .0050, slopeFactor: .7 }); if (med) { const e = c.fromFront(0, .672); Q.emblem(c, add(e.p, e.n, .001), e.n, 1.0); Q.write(c, '1.8', .026, (x, y) => c.fromFront(-.275 + x, .653 + y), { mat: 'cromo', gros: .2 }); line('cromo', x => topEdgeP(x) - .001, -.70, .70, Q.profileBar(.0030, .004, .0012)); }
  B.bumper(c, 1, 1.560, { y: .430, profile: PARA, e: .014, zc: 1.20 }); B.bumper(c, -1, -1.555, { y: .430, profile: PARAT, e: .014, zc: 1.20 });
  if (med) { B.bumper(c, 1, 1.562, { y: .430, profile: FIO, e: .014, zc: 1.20, mat: 'fioV' }); B.bumper(c, -1, -1.557, { y: .430, profile: FIO, e: .014, zc: 1.20, mat: 'fioV' });
    const onBar = (s0, s1, pf, mat, y, e) => { const l = g.lin(R(10), s0, s1).map(x => { const h = c.fromFront(x, .47); return h && { p: add([x, y, h.p[2]], norm([h.n[0], 0, h.n[2]]), e), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean); O.place(mat, g.sweep(l, pf)); };
    for (const s of [1, -1]) { const a = Math.min(s * .425, s * .615), b = Math.max(s * .425, s * .615); onBar(a, b, Q.profileBar(.030, .0385, .002), 'preto', .380, 0); onBar(a + .005, b - .005, Q.profileBar(.025, .0405, .003), 'ambarC', .380, 0); }
    for (const y of [.358, .374, .390, .406]) onBar(-.415, .415, [[-.0045, -.010], [-.0045, .0052], [.0045, .0062], [.0045, -.010]], 'fundo', y, .036); }
  Q.rearviewMirror(c, { em: [.822, .996, .520], base: [.950, .560], w: .080, h: .050, f: .038, r: .014 }); Q.doorHandle(c, -.215, .830, { l: .068, mapKey: -.095, top: .012 });
  Q.wiperBlades(c, B.WIPER_BLADES.map(([a, b, y0, y1]) => [a * 1.0, b * 1.0, y0 + .022, y1 + .022]));
  const T = [[.945, .762], [.734, -.346], [-.378, -.905]]; B.trimStrip(c, T, { y: .505, h: .038, e: .012 });
  if (med) { for (const y of [.447, .428, .409, .390]) for (const [a, b] of [[.918, .752], [.724, -.330], [-.362, -.872]]) Q.bandOf(c, { z0: a, z1: b, y, profile: [[-.0052, -.002], [-.0052, .0008], [.0052, .0008], [.0052, -.002]], mat: 'plastico', n: 5 });
    for (const s of [1, -1]) { let l = g.lin(R(10)).map(t => c.fromSide(mix(.282, .254, t), mix(.930, 1.250, t), s)).filter(Boolean); if (s < 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0080, .002, .002)));
      l = g.lin(R(40), .13, -1.03).map(z => c.fromSide(z, dripRail(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0060, .007, .002)));
      l = g.lin(R(20), -1.06, -1.665).map(z => c.fromSide(z, edgingT(z) - .010, s)).filter(Boolean); if (s > 0) l.reverse(); O.place('preto', g.sweep(l, Q.profileBar(.0055, .005, .002))); } }
  plate(blackOne, [tailL], 'plastico', .0030);
  Q.lens(c, { f: tailL, parts: [['re', light], ['ambarC', p => .657 - p[1]], ['vermelhoG', null]], forkLegs: 'y', passo: .0080, fundo: .035 });
  Q.licensePlates(c, [0, .440, c.fromFront(0, .47).p[2] + .046], [0, .664, c.fromRear(0, .664).p[2] - .002], { nt: [0, .02, -1] });
  if (med) { const f = c.fromRear(0, .800); O.place('cromo', Pc.aim(g.lathe([[0, .006], [.012, .006], [.0155, .001], [.0155, -.002]], 18), f.p, f.n)); Q.write(c, 'PASSAT', .024, (x, y) => c.fromRear(-.40 - x, .775 + y), { mat: 'preto' }); Q.write(c, 'GTS 1.8', .022, (x, y) => c.fromRear(.62 - x, .775 + y), { mat: 'preto' }); }
  Q.fromBelow(c, AXLE, { z0: -2.08, z1: 1.90, x: .70, esc: [.40, .02] });
  const cab = { S, carro: 'passat', lat: -1.45, seatUnit2: -.86, shelf: [-1.46, .925, .27, .02], giro: 1, wheelArch: [ARCH[1].z - CAB.dz, ARCH[1].y - CAB.dy] }; B.insideFromFar({ ...c, O: { place: (m, ...a) => O.place(m, ...a.map(x => ({ ...x, V: x.V.map(v => ({ ...v, p: [v.p[0] * CAB.sx, v.p[1] + CAB.dy, v.p[2] + CAB.dz] })) }))) } }, cab);
  const den = fine ? fit(cab, CAB, [.822, .996, .4815]) : {}; if (fine) {
    const P = [1, -1].map(s => { const m = g.grid((u, v) => { const z = mix(.625, .775, u), y = mix(.29, .895, v), h = c.fromSide(z, y, s); return [s * ((h ? Math.abs(h.p[0]) : .74) - .030), y, z]; }, 6, 10); return { V: m.V.map(v => ({ ...v, n: [-s, 0, 0] })), T: m.T }; }); den.interior.tapete = g.merge(...[den.interior.tapete].filter(Boolean), ...P.map(m => ({ V: [...m.V, ...m.V], T: [...m.T, ...m.T.map((_, i) => m.V.length + m.T[i - i % 3 + 2 - i % 3])] }))); }
  return { ...den, corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.alloyWheel([1, .5, .2][level], { r: AXLE.r, aro: .184, larg: .165, holeAt: radii(.184) })).filter(x => x[1])), eixo: AXLE };
}
