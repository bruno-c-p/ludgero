import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as Pc from './pecas.js';
const { add, norm, mix, smoothstep } = g;
export const doorGlass = Q.sideOf([[-.458, .920], [.480, .918], [.505, .922], [.498, .938], [.401, 1.024], [.271, 1.137], [.190, 1.206], [.120, 1.242], [-.05, 1.262], [-.25, 1.268], [-.456, 1.264]], .016);
export const candle = p => .128 - p[2];
export const door = Q.sideOf([[.655, .885], [.661, .74], [.665, .57], [.656, .43], [.640, .322], [-.520, .332], [-.541, .47], [-.545, .60], [-.543, .763], [-.531, .906], [-.514, 1.15], [-.500, 1.292], [-.3, 1.301], [-.05, 1.298], [.10, 1.280], [.21, 1.232], [.30, 1.160], [.42, 1.055], [.55, .950], [.63, .895]], .014);
export const windshield = Q.fromFace(Q.symmetric([[0, .942], [.32, .940], [.50, .935], [.612, .932], [.622, .945], [.585, 1.02], [.482, 1.272], [.462, 1.288], [.30, 1.293], [0, 1.295]]), .020, .05);
const hoodP = g.roundedPolygon([[-.673, .741], [-.625, 1.149], [-.607, 1.474], [-.615, 1.757], [-.66, 2.3], [.66, 2.3], [.615, 1.757], [.607, 1.474], [.625, 1.149], [.673, .741], [.485, .752], [.30, .772], [0, .790], [-.30, .772], [-.485, .752]], .02);
export const hood = p => Math.max(hoodP(p[0], p[2]), .758 - p[1]);
export const lightAt = Q.onEdgeCorner([[-1.512, .616], [-1.530, .638], [-1.530, .675], [-1.505, .720], [-1.475, .741], [-1.41, .746], [-1.2, .739], [-1.012, .729], [-1.003, .712], [-1.003, .606], [-1.02, .597], [-1.2, .602], [-1.45, .611]], .008, 1.0);
const headlightF = p => Math.max(lightAt(p), Q.loop(p) + 1.211), turnSignalF = p => Math.max(lightAt(p), -1.205 - Q.loop(p));
export const grid = Q.fromFace(Q.symmetric([[0, .613], [.352, .614], [.368, .640], [.369, .680], [.386, .724], [.402, .7445], [0, .748]]), .006, 1.2);
export const ARCH = [{ z: 1.10, y: .325, r: .325 }];
export const belly = p => p[1] - mix(mix(.292, .345, smoothstep(1.35, 1.60, p[2])), .350, smoothstep(-1.40, -1.65, p[2]));
export const frio = p => p[1] < .93 ? p[2] - .71 : p[2] + .237 * p[0] ** 2 - .745;
export const WIPER_BLADES = [[-.019, -.565, .958, .966], [.518, -.02, .940, .978]];
export function outline(c, y, z1, s, e, zc = 1.15) {
  const l = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * 1.75, d = [Math.sin(a), 0, Math.cos(a) * s], o = [d[0] * 1.6, y, s * zc + d[2] * 1.6], h = c.S.raio(o, [-d[0], 0, -d[2]], 2.4); if (!h) continue; const n = norm([h.n[0], 0, h.n[2]]), p = add(h.p, n, e); if (p[2] * s < z1 * s) break; l.push([p[0], p[2]]); } l[0][0] = 0; return l;
}
export const PROFILE = Q.edgeCorners([[.100, -.030], [.100, -.002], [.097, .012], [.089, .022], [.076, .027], [.052, .031], [.049, .0305, 1], [.047, .0235, 1], [.042, .0235, 1], [.040, .0285, 1], [.010, .030], [-.030, .027], [-.034, .0265, 1], [-.037, .0215, 1], [-.080, .012], [-.108, .001], [-.122, -.012], [-.125, -.040]]);
export function bumper(c, s, z1, { y = .448, e = .006, mat = 'plasticoC', profile = PROFILE, zc } = {}) {
  const pl = outline(c, y + .04, z1, s, e, zc), l = Q.bumperBar(c, { plan: pl, y, profile, s, mat, n: 64 }); if (c.med) for (const k of [0, l.length - 1]) { const a = l[k], q = profile.map(([h, d]) => ({ p: add([a.p[0], a.p[1] + h, a.p[2]], a.n, d), n: [0, 0, -s] })), m = { p: add(a.p, a.n, -.01), n: [0, 0, -s] }, V = [m, ...q], T = []; for (let i = 1; i < V.length - 1; i++) T.push(0, i, i + 1, 0, i + 1, i); c.O.place(mat, { V, T }); }
  return l;
}
export const BAND = [[-.003, -.003], [0, 0]];
export function trimStrip(c, stretches, { y = .492, h = .044, e = .013, mat = 'plasticoC' } = {}) { for (const [a, b] of stretches) Q.bandOf(c, { z0: a, z1: b, y, profile: [[-h, -.004], [-h, e - .005], [-h + .004, e], [-.006, e], [-.003, e - .003], [.003, e - .003], [.006, e], [h - .004, e], [h, e - .005], [h, -.004]], mat, n: Math.round(8 + Math.abs(b - a) * 24) }); }
export function front(c, { pisca: turnSignal = 'ambarC', espelhos: mirrors = [1, -1] } = {}) {
  const { O, med, fine, R } = c;
  Q.headlight(c, { f: headlightF, cx: .484, cy: .674, larg: .140, alt: .070, fundo: .052, moldura: 'plastico', lamp: .7 });
  Q.lens(c, { f: turnSignalF, parts: [[turnSignal, null]], forkLegs: 'x', passo: .009, top: .001 });
  Q.grid(c, { f: grid, ys: [.6275, .6445, .6615, .6785, .6955, .7125, .7295], x: y => .352 + (y < .64 ? (y - .614) * .55 : y < .68 ? .0145 : .0155 + (y - .68) * .42), em: [], aro: null, h: .0058, slopeFactor: .7 });
  if (med) { const e = c.fromFront(0, .679); Q.emblem(c, add(e.p, e.n, .002), e.n, 1.12); }
  bumper(c, 1, 1.445); if (med) {
    for (const y of [.371, .387, .403]) O.place('fundo', g.sweep(g.lin(R(20), -.52, .52).map(x => { const h = c.fromFront(x, .488); return h && { p: add([x, y, h.p[2]], h.n, .0205), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean), [[-.0048, -.010], [-.0048, .0052], [.0048, .0062], [.0048, -.010]]));
  }
  Q.rearviewMirror(c, { em: [.800, .985, .362], base: [.945, .468], w: .083, h: .050, f: .040, sides: mirrors, r: .020 });
  Q.doorHandle(c, -.386, .829, { l: .060, mapKey: -.082, top: .012 }); Q.wiperBlades(c, WIPER_BLADES);
  if (med) for (let i = 0; i < 38; i++) { const x = mix(-.36, .30, i / 37), h = c.fromAbove(x, .842 - .16 * x * x); if (i === 18 || i === 19) continue; O.place('fundo', Pc.aim(g.block(.0010, .0120, .0048, .0009, 1), h.p, h.n)); }
  if (med) for (const [x, z] of [[.16, .762], [-.36, .748]]) { const h = c.fromAbove(x, z); O.place('preto', Pc.aim(g.block(.004, .010, .007, .003, 1), h.p, h.n)); }
}
export function insideFromFar(c, { seatUnit2 = 0, shelf = 0, wall = 0 } = {}) {
  const { O, med } = c, bl = Q.box(c); if (c.fine) return; if (!med) { O.place('tecidoC', bl(.60, .26, .06, [0, .62, -.34], [-.3, 0, 0])); if (seatUnit2) O.place('tecidoC', bl(.56, .26, .06, [0, .62, seatUnit2 - .22], [-.36, 0, 0])); return; }
  O.place('plasticoP', bl(.69, .108, .10, [0, .815, .555]), bl(.198, .050, .07, [.338, .945, .49]), bl(.10, .16, .12, [0, .58, .54])); O.place('fundo', bl(.75, .012, .85, [0, .27, -.18])); O.place('plasticoP', Pc.aim(Pc.steeringWheel(.190, 1), [.335, .885, .315], norm([0, .40, -.915])));
  for (const x of [.335, -.335]) O.place('tecidoC', bl(.236, .060, .240, [x, .335, -.10], [-.13, 0, 0], .04), bl(.225, .285, .050, [x, .640, -.385], [-.32, 0, 0], .04), bl(.110, .055, .036, [x, .960, -.490], [-.25, 0, 0], .03));
  if (seatUnit2) O.place('tecidoC', bl(.56, .060, .220, [0, .345, seatUnit2], [-.10, 0, 0], .04), bl(.56, .270, .050, [0, .625, seatUnit2 - .270], [-.38, 0, 0], .04)); if (shelf) O.place('plasticoP', bl(.60, .010, shelf[2], [0, shelf[1], shelf[0]], [shelf[3], 0, 0], .008)); if (wall) O.place('fundo', bl(.70, .33, .01, [0, .60, wall]));
}
