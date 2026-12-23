// Peças de moto que se repetem de um modelo para outro. Cada moto (cg125.js, cg160.js...) dá as medidas, tiradas de fotos do ano certo, e monta com isto.
// Metros da moto: origem no chão, no meio dos eixos; frente +Z, esquerda +X. Ponto de lado = [z, y]. n = nível (0 perto, 1 rua, 2 longe). O = Obra que recebe as peças.
import * as g from './geo.js'; import { Obra, tubo, aponta as aponta0, chapa } from './pecas.js'; import { comFoto, extru, circ, casca, luva, letras, adesivo, L } from './xre_forma.js'; import { comLado } from './biz_forma.js';
const { add, sub, mul, dot, cross, len, norm, mix, clamp, suave, M4, poe, par, junta, espelha, torno, bloco } = g, PI = Math.PI;
export { add, par, junta, espelha, poe, M4, bloco, mix }; export { g, Obra, tubo, chapa, extru, circ, casca, luva, letras, adesivo, comLado };
// gaiola e painel lendo pontos já em metros
export const { gaiola, painel } = comFoto((z, y) => [y, z]);
// letras que faltavam para os nomes destas motos
Object.assign(L, {
  ' ': [],
  C: [[[.12, 0], [1, 0], [1, .24], [.30, .24], [.26, .28], [.26, .72], [.30, .76], [1, .76], [1, 1], [.12, 1], [0, .88], [0, .12]]],
  G: [[[.12, 0], [1, 0], [1, .56], [.50, .56], [.50, .36], [.74, .36], [.74, .22], [.30, .22], [.26, .27], [.26, .73], [.30, .78], [1, .78], [1, 1], [.12, 1], [0, .88], [0, .12]]],
  T: [[[.36, 0], [.64, 0], [.64, .76], [1, .76], [1, 1], [0, 1], [0, .76], [.36, .76]]],
  A: [[[0, 0], [.28, 0], [.36, .24], [.64, .24], [.72, 0], [1, 0], [.66, 1], [.34, 1]]],
  N: [[[0, 0], [.27, 0], [.27, .56], [.70, 0], [1, 0], [1, 1], [.73, 1], [.73, .44], [.30, 1], [0, 1]]],
  O: [[[.14, 0], [.86, 0], [1, .14], [1, .86], [.86, 1], [.14, 1], [0, .86], [0, .14], [.0, .13], [.27, .24], [.27, .76], [.73, .76], [.73, .24], [.27, .235], [0, .125]]],
  S: [[[0, 0], [.9, 0], [1, .1], [1, .52], [.9, .61], [.28, .61], [.28, .78], [1, .78], [1, 1], [.1, 1], [0, .9], [0, .48], [.1, .39], [.72, .39], [.72, .22], [0, .22]]],
  F: [[[0, 0], [.27, 0], [.27, .38], [.84, .38], [.84, .60], [.27, .60], [.27, .77], [1, .77], [1, 1], [0, 1]]],
  H: [[[0, 0], [.27, 0], [.27, .39], [.73, .39], [.73, 0], [1, 0], [1, 1], [.73, 1], [.73, .61], [.27, .61], [.27, 1], [0, 1]]],
  L: [[[0, 0], [1, 0], [1, .23], [.27, .23], [.27, 1], [0, 1]]],
  D: [[[0, 0], [.82, 0], [1, .18], [1, .82], [.82, 1], [0, 1], [0, .77], [.70, .77], [.73, .72], [.73, .28], [.70, .23], [.27, .23], [.27, .765], [0, .765]]],
  W: [[[.16, 0], [.42, 0], [.56, .50], [.70, 0], [.96, 0], [1.14, 1], [.88, 1], [.80, .44], [.66, .92], [.46, .92], [.32, .44], [.24, 1], [-.02, 1]]],
  Y: [[[.36, 0], [.64, 0], [.64, .40], [1, 1], [.70, 1], [.50, .64], [.30, 1], [0, 1], [.36, .40]]],
  V: [[[.36, 0], [.64, 0], [1, 1], [.72, 1], [.50, .34], [.28, 1], [0, 1]]],
  4: [[[.58, 0], [.84, 0], [.84, .24], [1, .24], [1, .46], [.84, .46], [.84, 1], [.58, 1], [.58, .46], [.27, .46], [.27, 1], [0, 1], [0, .24], [.58, .24]]],
  6: [[[0, 0], [.9, 0], [.9, .61], [.28, .61], [.28, .78], [.9, .78], [.9, 1], [0, 1], [0, .40], [.62, .40], [.62, .22], [.28, .22], [.28, .39], [0, .39]]],
});
// B com os dois olhos fechados
Object.assign(L, {
  ' ': [], b: [[[0, 0], [.82, 0], [.98, .14], [.98, .40], [.88, .50], [.98, .60], [.98, .86], [.82, 1], [0, 1], [0, .612], [.28, .612], [.28, .78], [.70, .78], [.70, .61], [0, .61], [0, .392], [.28, .392], [.70, .39], [.70, .22], [.28, .22], [.28, .39], [0, .39]]] });
// C e G gordos, de fenda fina
Object.assign(L, {
  ' ': [], c: [[[.1, 0], [1, 0], [1, .34], [.44, .34], [.40, .38], [.40, .62], [.44, .66], [1, .66], [1, 1], [.1, 1], [0, .9], [0, .1]]], g: [[[.1, 0], [1, 0], [1, .58], [.52, .58], [.52, .42], [.68, .42], [.68, .32], [.44, .32], [.38, .37], [.38, .64], [.44, .69], [1, .69], [1, 1], [.1, 1], [0, .9], [0, .1]]] });
export const N = n => [18, 10, 6][n];
export const aponta = (m, c, d) => aponta0(m, c, Math.hypot(d[0], d[2]) < 1e-3 * Math.abs(d[1]) ? [0, d[1], 1e-3 * Math.abs(d[1])] : d);
export const barra = (a, b, r, n = 12, r2 = r) => { const d = sub(b, a), l = len(d); return aponta(torno([[0, l], [r2 - .0015, l], [r2, l - .0015], [r, .0015], [r - .0015, 0], [0, 0]], n, { quebra: 30 }), a, d); };
export const paraf = (c, d, r = .006, n = 6) => aponta(torno([[0, .0035], [r * .92, .0035], [r, .0025], [r, -.001], [r * 1.35, -.0012], [r * 1.35, -.004]], n, { quebra: 30 }), c, d);
export const T = n => (pts, r, o = {}) => tubo(pts, r, { n: [18, 8, 4][n], m: [10, 6, 4][n], ...o });
export const aba = (m, prof, n, h = .007) => n > 1 ? [] : g.bordas(m).map(l => g.dobra(g.passo(l, n ? .02 : h, 0), prof, .0018));
export const cx = (a, b, c, r, n, p, rot) => poe(bloco(a, b, c, r, n ? 1 : 3), M4(p, rot));
export const mola = (a, b, r, f, vt, n) => { const d = sub(b, a), l = len(d), e = norm(d), X = [1, 0, 0], Y = cross(e, X), ns = vt * (n ? 7 : 14); return tubo(Array.from({ length: ns + 1 }, (_, i) => { const t = i / ns, q = t * vt * 2 * PI; return add(add(add(a, e, t * l), X, Math.cos(q) * r), Y, Math.sin(q) * r); }), f, { n: ns, m: n ? 4 : 6, up: e }); };
// chapa lisa: a placa fina que passa por todos os pontos [z, y, x]
export function lisa(p, rig = 1e-5) {
  const n = p.length, U = d => d < 1e-12 ? 0 : d * Math.log(d), A = Array.from({ length: n + 3 }, () => new Array(n + 4).fill(0));
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = U((p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2) + (i === j ? rig : 0); [1, p[i][0], p[i][1]].forEach((v, k) => { A[i][n + k] = v; A[n + k][i] = v; }); A[i][n + 3] = p[i][2]; }
  for (let c = 0; c < n + 3; c++) { let m = c; for (let r = c; r < n + 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; for (let r = 0; r < n + 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k < n + 4; k++) A[r][k] -= f * A[c][k]; } }
  const w = A.map((l, i) => l[n + 3] / l[i]); return (z, y) => { let s = w[n] + w[n + 1] * z + w[n + 2] * y; for (let i = 0; i < n; i++) s += w[i] * U((z - p[i][0]) ** 2 + (y - p[i][1]) ** 2); return s; };
}
// distância a uma linha curva de pontos [z, y]: serve para vinco
export const linha = pts => { const c = g.curva(pts), P = Array.from({ length: 33 }, (_, i) => c(i / 32)); return (z, y) => { let d = 1e9; for (let i = 0; i < 32; i++) { const [a, b] = [P[i], P[i + 1]], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((z - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(a[0] + ex * t - z, a[1] + ey * t - y)); } return d; }; };
export const sino = (d, l) => Math.exp(-((d / l) ** 2));
export const contorno = (pts, m = 2, ang = 45) => g.poli(g.macia(pts, m, ang));
// folha lisa por linhas de pontos [x, y, z] do meio para a beirada
export function folha(L, nu, nv, ref, { meio = 1, mais } = {}) {
  const M = L[0].length, nos = L.map((_, i) => i), col = L[0].map((_, j) => g.spline(nos, L.map(l => l[j])));
  const S = (u, v) => { const p = col.map(c => c(clamp(u, -.02, 1.02) * (L.length - 1))), q = meio ? [...p.slice(1).reverse().map(a => [-a[0], a[1], a[2]]), ...p] : p, r = g.spline(q.map((_, j) => j), q)((meio ? M - 1 : 0) + v * (M - 1)); return mais ? mais(r) : r; };
  return comLado(S, nu, nv, ref);
}
// adesivo recortado na própria pele: q = { m, S, sg }; conts = contornos [z, y]; lado = 1 esquerda, -1 direita. Devolve a parte de dentro e troca q.m pelo resto
export function decal(q, conts, lado, n, fino = .004, folga = 0) {
  const F = conts.map(c => g.poli(c)), d = p => p[0] * lado > .02 ? Math.min(...F.map(f => f(p[2], p[1]))) - folga : 1; let m = q.m; if (n < 2) m = g.refina(m, q.S, (p, _, l) => l > (n ? fino * 2 : fino) && Math.abs(d(p)) < l, n ? 2 : 4, q.sg ?? 1);
  const [a, r] = g.corta(m, q.S, d, q.sg ?? 1); for (const x of [a, r]) for (const v of x.V) v.c = 0; q.m = r; return a;
}
// texto espelhado para ler certo dos dois lados: [direita, esquerda]. o = começo do texto visto da direita [z, y], fim = z do outro lado
export function doisLados(txt, o, incl, h, op = {}) {
  const c = letras(txt, o, incl, h, op), zs = c.flat().map(p => p[0]), a = Math.min(...zs), b = Math.max(...zs), co = Math.cos(incl), s = Math.sin(incl), it = op.ital ?? .35, zm = (a + b) / 2, om = [zm, o[1] + Math.tan(incl) * (zm - o[0])];
  return [c, c.map(C => C.map(([z, y]) => { const u = (z - om[0]) * co + (y - om[1]) * s, v = -(z - om[0]) * s + (y - om[1]) * co, w = -u + 2 * it * v; return [om[0] + w * co - v * s, om[1] + w * s + v * co]; }))];
}

// ---------- rodas: eixo X, centro na origem ----------
// pneu: R raio, aro raio do assento, l meia largura. banda: 'rua' blocos, 'friso' três sulcos e cortes, 'liso' esportivo
export function pneu(O, n, { R, aro, l, banda = 'rua', np = 56 }) {
  const Nn = [84, 36, 16][n], H = R - aro, q = .5, pf = [[aro - .004, -l * .60], [aro + .006, -l * .68], [aro + H * .30, -l * .93], [aro + H * .50, -l], [aro + H * .72, -l * .93], [mix(aro, R, .87), -l * .72], [R - .0052, -l * .42], [R - .0026, -l * .16], [R - .0024, 0]], per = [...pf, ...pf.slice(0, -1).reverse().map(([a, b]) => [a, -b])]; void q;
  O.poe('pneu', torno(per, Nn, { quebra: 50 })); if (n) return;
  const alt = g.spline(pf.slice(3).map(p => p[1] / l + 1.001), pf.slice(3).map(p => [p[0]])), h = x => alt(1.001 - Math.min(.999, Math.abs(x) / l))[0], V = [], T = [];
  const bl = (pts, up) => { const o = V.length, pt = ([a, x], e) => { const r = h(x) + e; return [x, Math.cos(a) * r, Math.sin(a) * r]; }, k = pts.length, c = pts.reduce((s, p) => [s[0] + p[0] / k, s[1] + p[1] / k], [0, 0]), nn = norm([c[1] / l * .8, Math.cos(c[0]), Math.sin(c[0])]); V.push({ p: pt(c, up), n: nn }); for (const p of pts) V.push({ p: pt(p, up), n: norm([p[1] / l * .8, Math.cos(p[0]), Math.sin(p[0])]) }); for (let i = 0; i < k; i++) T.push(o, o + 1 + i, o + 1 + (i + 1) % k);
    for (let i = 0; i < k; i++) { const j = (i + 1) % k, z = V.length, a = pt(pts[i], up), b = pt(pts[j], up), m = norm(sub(mul(add(a, b), .5), pt(c, up))); V.push({ p: a, n: m }, { p: b, n: m }, { p: pt(pts[j], -.002), n: m }, { p: pt(pts[i], -.002), n: m }); T.push(z, z + 1, z + 2, z, z + 2, z + 3); } };
  for (let i = 0; i < np; i++) { const a = i / np * 2 * PI, d = PI / np; for (const s of [1, -1]) {
    if (banda === 'misto') { const f = s > 0 ? 0 : d; bl([[a - d * .74 + f, s * l * .05], [a + d * .60 + f, s * l * .05], [a + d * .86 + f, s * l * .40], [a - d * .48 + f, s * l * .40]], .0040); bl([[a - d * .60 + f, s * l * .50], [a + d * .66 + f, s * l * .50], [a + d * .80 + f, s * l * .78], [a + d * .2 + f, s * l * (i % 2 ? 1.0 : .90)], [a - d * .50 + f, s * l * (i % 2 ? 1.0 : .90)]], .0044); }
    else if (banda === 'friso') { bl([[a - d * .92, s * l * .05], [a + d * .92, s * l * .05], [a + d * .92 + d * .3, s * l * .24], [a - d * .92 + d * .3, s * l * .24]], .0024); bl([[a - d * .80, s * l * .31], [a + d * .80, s * l * .31], [a + d * 1.2, s * l * .52], [a - d * .4, s * l * .52]], .0022); bl([[a - d * .7, s * l * .60], [a + d * .7, s * l * .60], [a + d * 1.1, s * l * (i % 2 ? .90 : .84)], [a - d * .2, s * l * (i % 2 ? .90 : .84)]], .0020); }
    else if (banda === 'liso') { if (i % 2 === 0) { bl([[a - d * 1.7, s * l * .04], [a + d * 1.5, s * l * .04], [a + d * 2.3, s * l * .50], [a - d * .9, s * l * .50]], .0020); bl([[a - d * .8, s * l * .56], [a + d * 2.2, s * l * .56], [a + d * 3.0, s * l * .90], [a, s * l * .90]], .0018); } }
    else { const f = s > 0 ? 0 : d; bl([[a - d * .72 + f, s * l * .10], [a + d * .72 + f, s * l * .10], [a + d * 1.22 + f, s * l * .42], [a + d * .5 + f, s * l * .46], [a - d * .22 + f, s * l * .42]], .0024); bl([[a - d * .2 - f, s * l * .52], [a + d * 1.2 - f, s * l * .52], [a + d * 1.6 - f, s * l * (i % 2 ? .90 : .83)], [a + d * .2 - f, s * l * (i % 2 ? .90 : .83)]], .0021); }
  } } O.poe('cravo', { V, T });
}
const anel = (r, x, e, m) => torno([[r - e, x], [r, x], [r, x - m], [r - e, x - m]], 40, { quebra: 30 });
// disco furado com aranha, face em x (lado = sinal de x)
export function disco(O, n, { r, ri = r - .034, x, furos = 16, bracos = 6, cubo = .05, mat = 'aroPreto' }) {
  if (n > 1) return; const S = (u, v) => { const q = mix(ri, r, v), t = u * 2 * PI; return [.0020, Math.cos(t) * q, Math.sin(t) * q]; }; let d = g.grade(S, n ? 32 : 96, n ? 1 : 6, -1);
  if (!n) { const f = p => { const q = Math.hypot(p[1], p[2]), a = Math.atan2(p[2], p[1]) / (2 * PI) * furos; let m = 1; for (const [rr, o] of [[r - .008, 0], [mix(ri, r, .48), .33], [ri + .007, .66]]) { const b = a + o, e = (b - Math.round(b)) / furos * 2 * PI * rr; m = Math.min(m, Math.hypot(e, q - rr) - .0032); } return m; }; d = g.refina(d, S, (p, _, l) => l > .003 && Math.abs(f(p)) < l, 1, -1); d = g.corta(d, S, f, -1)[1]; }
  const fc = junta(d, poe(g.vira(d), M4([-.0040, 0, 0]))); for (const q of fc.V) q.c = 0; const X = M4([x, 0, 0]); O.poe('discoI', poe(junta(fc, torno([[r, .002], [r, -.002]], 72), torno([[ri, -.002], [ri, .002]], 48)), X));
  O.poe(mat, poe(junta(...Array.from({ length: bracos }, (_, i) => poe(bloco(.003, (ri - cubo) / 2 + .009, .010, .003, 1), new (M4().constructor)().makeRotationX(i / bracos * 2 * PI).multiply(M4([-.0015, (ri + cubo) / 2 + .001, 0])))), torno([[cubo - .012, .004], [cubo + .006, .003], [cubo + .006, -.004], [cubo - .012, -.004]], 32, { quebra: 30 })), X));
}
// coroa da corrente, do lado esquerdo
export function coroa(O, n, { r, x, dentes = 43, mat = 'corrente' }) {
  if (n > 1) return; const S = n ? circ(0, 0, r - .003, 20) : Array.from({ length: dentes * 4 }, (_, i) => { const a = i / (dentes * 4) * 2 * PI, q = [r + .001, r + .001, r - .006, r - .006][i % 4]; return [Math.cos(a) * q, Math.sin(a) * q]; });
  O.poe(mat, extru(S, x - .003, x + .003, 0)); if (!n) O.poe('escuro', ...Array.from({ length: 4 }, (_, i) => { const a = i * PI / 2 + .4; return aponta(torno([[0, .0034], [.011, .0034]], 14), [x, Math.cos(a) * r * .72, Math.sin(a) * r * .72], [1, 0, 0]); })), O.poe('paraf', ...Array.from({ length: 4 }, (_, i) => { const a = i * PI / 2 + 1.2; return paraf([x + .004, Math.cos(a) * r * .62, Math.sin(a) * r * .62], [1, 0, 0], .0065); }));
}
// roda de raios. cubo: { r, m (meia largura), tambor: 1 = cubo grande aletado com o prato do freio do lado `prato` }; cor do aro em mat
export function rodaRaios(O, n, { R, aro, l, banda, np, mat = 'cromo', cubo, nr = 36, la = l * .74 }) {
  const Nn = [84, 36, 16][n]; pneu(O, n, { R, aro, l, banda, np });
  O.poe(mat, torno([[aro + .0065, la], [aro + .0075, la - .0025], [aro - .001, la - .0045], [aro - .0065, la - .009], [aro - .0085, la * .62], [aro - .016, la * .40], [aro - .0185, 0], [aro - .016, -la * .40], [aro - .0085, -la * .62], [aro - .0065, -la + .009], [aro - .001, -la + .0045], [aro + .0075, -la + .0025], [aro + .0065, -la]], Nn, { quebra: 50 }));
  const { r: cr, m, tambor, prato = 1, x = 0 } = cubo, nh = [40, 16, 8][n]; let fl; // fl: raio onde os raios pegam
  if (tambor) { fl = cr - .004; const c = poe(torno([[0, m + .004], [.016, m + .004], [.018, m], [cr * .55, m - .004], [cr * .62, m - .010], [cr * .90, m - .013], [cr, m - .016], [cr + .004, m - .018], [cr + .004, m - .024], [cr - .003, m - .026], ...(n ? [] : [.4, .15, -.1, -.35].flatMap(t => [[cr - .003, m * t + .003], [cr + .001, m * t + .002], [cr + .001, m * t - .002], [cr - .003, m * t - .003]])), [cr - .003, -m + .012], [cr + .004, -m + .010], [cr + .004, -m + .004], [cr - .004, -m + .002], [cr * .5, -m]], nh, { quebra: 30 }), M4([x, 0, 0])); O.poe('aluminio', prato > 0 ? espelha(c) : c);
    const p = torno([[0, m + .010], [.014, m + .010], [.016, m + .006], [.030, m + .004], [cr * .62, m - .001], [cr * .66, m - .004], [cr * .93, m - .006], [cr - .002, m - .010], [cr - .002, m - .02]], nh, { quebra: 28 }); O.poe('motorC', poe(prato > 0 ? p : espelha(p), M4([x, 0, 0]))); }
  else { fl = cr + .004; O.poe('aluminio', poe(torno([[0, m + .006], [.012, m + .006], [.014, m], [cr * .74, m - .003], [cr, m - .008], [cr + .008, m - .010], [cr + .008, m - .016], [cr * .72, m - .024], [cr * .66, 0], [cr * .72, -m + .024], [cr + .008, -m + .016], [cr + .008, -m + .010], [cr, -m + .008], [cr * .74, -m + .003], [.014, -m], [.012, -m - .006], [0, -m - .006]], nh, { quebra: 35 }), M4([x, 0, 0]))); }
  if (n < 2) for (let i = 0; i < nr; i++) { const a = i / nr * 2 * PI, s = i % 2 ? 1 : -1, q = (i % 4 < 2 ? 1 : -1) * (tambor ? .62 : .95), x0 = x + s * (tambor ? m - .012 : m - .013), p0 = [x0, Math.cos(a + q) * fl, Math.sin(a + q) * fl], r1 = aro - .015, p1 = [s * .004, Math.cos(a) * r1, Math.sin(a) * r1]; O.poe('raio', barra(p0, p1, .0017, n ? 3 : 5)); if (!n) O.poe('raio', barra(g.mix3(p1, p0, .07), p1, .0032, 5)); }
}
// roda de liga: raios(i) devolve contornos [[z, y]...] de cada braço; x0 e x1 a espessura
export function rodaLiga(O, n, { R, aro, l, banda, np, mat = 'aroPreto', bracos, la = l * .74, cubo, filete }) {
  const Nn = [84, 36, 16][n]; pneu(O, n, { R, aro, l, banda, np }); const F = [[aro + .0065, la], [aro + .0070, la - .0035], [aro - .004, la - .006], [aro - .010, la - .013], [aro - .018, la * .42], [aro - .024, la * .30], [aro - .025, 0]];
  O.poe(mat, torno([...F, ...F.slice(0, -1).reverse().map(([a, b]) => [a, -b])], Nn, { quebra: 38 }), ...bracos); if (filete && n < 2) O.poe(filete, par(torno([[aro + .0066, la + .0004], [aro - .0005, la - .0050]], Nn)));
  const { r, m } = cubo; O.poe(cubo.mat || mat, torno([[0, m + .004], [.013, m + .004], [.017, m], [r * .80, m - .006], [r, m - .016], [r + .002, 0], [r, -m + .016], [r * .80, -m + .006], [.017, -m], [.013, -m - .004], [0, -m - .004]], [36, 16, 8][n], { quebra: 30 }));
}
// braço de roda reto ou curvo: ângulos a0 (cubo) a a1 (aro), meias larguras w0 a w1
export const braco = (n, { r0, r1, a0, a1, w0, w1, x, curva = 1.15, pe = .008, b = .003 }) => { const c = [], k = n ? 3 : 8; for (const s of [-1, 1]) for (let i = 0; i <= k; i++) { const t = s < 0 ? i / k : 1 - i / k, r = mix(r0, r1, t), a = a0 + (a1 - a0) * t ** curva, w = mix(w0, w1, t) + pe * suave(.84, 1, t); c.push([Math.sin(a + s * w / r) * r, Math.cos(a + s * w / r) * r]); } return extru(c, -x, x, n > 1 ? 0 : b); };

// ---------- frente ----------
// garfo telescópico. eixo [y, z]; rk caster; fx meia distância; h comprimento da perna de baixo; topo até onde sobe. f(t, x, fr) = ponto na bengala
export function garfo(O, n, { rf, zf, rk, fx, dz = 0, h = .33, topo = .72, tubo: rt = .015, perna = .0205, mat = 'bengala', tuboMat = 'cromo', po = 'borracha', ponta = 1, pe = 1, eixo = fx + .030 }) {
  const Nn = N(n), d = [0, -Math.cos(rk), Math.sin(rk)], A = [0, rf, zf + dz], f = (t, x = fx, fr = 0) => { const p = add(A, d, -t); return [x, p[1] + Math.sin(rk) * fr, p[2] + Math.cos(rk) * fr]; };
  O.poe(tuboMat, par(barra(f(h - .02), f(topo), rt, Nn))); O.poe(mat, par(junta(aponta(torno([[0, h], [rt + .001, h], [perna, h - .003], [perna + .0015, h - .010], [perna + .0015, h - .030], [perna, h - .034], [perna - .001, .06], [perna + .001, .034], [perna + .001, -.006], [perna * .86, -.022], [perna * .6, -.030], [0, -.031]], Nn, { quebra: 25 }), f(0), mul(d, -1)), pe && n < 2 ? cx(.017, .024, .021, .010, n, f(.004, fx, dz ? -.010 : .006), [rk, 0, 0]) : 0)));
  if (po) O.poe(po, par(aponta(torno([[rt, .022], [rt + .003, .021], [perna + .001, .012], [perna + .0035, .006], [perna + .0035, -.006], [perna, -.008]], Nn, { quebra: 40 }), f(h), mul(d, -1)))); if (n < 2) { O.poe('cromoE', barra([-eixo, rf, zf], [eixo, rf, zf], .0075, 10), par(paraf([eixo - .001, rf, zf], [1, 0, 0], .011))); }
  void ponta; return { f, d };
}
// mesas de cima e de baixo e a coluna. t0 e t1: altura na bengala; rec: quanto a coluna fica para trás
export function mesas(O, n, { f, rk, fx, t0, t1, rec = .040, mat = 'fosco', matT = mat }) {
  const M = c => M4(c, [rk, 0, 0]); for (const [t, h, m] of [[t0, .014, mat], [t1, .010, matT]]) { const c = f(t, 0); O.poe(m, par(poe(bloco(.026, h, .029, .010, n ? 1 : 3), M(add(c, [fx, 0, 0])))), poe(bloco(fx, h * .85, .022, .009, n ? 1 : 3), M(f(t, 0, -rec * .5)))); }
  O.poe(mat, barra(f(t0, 0, -rec), f(t1, 0, -rec), .024, N(n))); if (n < 2) O.poe('cromoE', aponta(torno([[0, .010], [.010, .010], [.013, .008], [.017, .008], [.0175, -.002]], 6, { quebra: 30 }), f(t1 + .010, 0, -rec), sub(f(t1 + 1, 0), f(t1, 0))), par(aponta(torno([[0, .006], [.010, .006], [.014, .003], [.0145, -.004]], N(n), { quebra: 30 }), f(t1 + .010), sub(f(t1 + 1, 0), f(t1, 0)))));
}
// guidão pela metade esquerda G ([x, y, z] do meio à ponta), com manoplas, punhos, manetes, cabos e espelhos. Devolve em(x) e dir(x)
export function guidao(O, n, { G, r = .011, mat = 'cromo', man = [.225, .345], manete = 1, emb = 1, coxa, travessa, manoplaMat = 'manopla', punho = 'fosco', cabos = [], peso = 'fosco', tampo = 1, disco = 0 }) {
  const Nn = N(n), cg = g.curva([...G.slice().reverse().map(q => [-q[0], q[1], q[2]]), ...G.slice(G[0][0] < 1e-6 ? 1 : 0)]), ng = [72, 28, 10][n]; O.poe(mat, g.varre(Array.from({ length: ng + 1 }, (_, i) => ({ p: cg(i / ng), n: [0, .9, .3] })), g.elipse(r, r, n ? 6 : 12)));
  const em = x => { let a = .5, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; cg(m)[0] < x ? a = m : b = m; } return cg(a); }, dir = x => norm(sub(em(x + .01), em(x - .01))), [m0, m1] = man, dm = dir((m0 + m1) / 2), lm = len(sub(em(m1), em(m0))), k = Math.round((lm - .02) / .008);
  O.poe(manoplaMat, par(aponta(torno([[0, lm], [.012, lm], [.0165, lm - .004], [.0172, lm - .010], ...(n ? [[.0168, .006]] : Array.from({ length: k }, (_, i) => [[.0172, lm - .016 - i * .008], [.0163, lm - .020 - i * .008]]).flat().filter(q => q[1] > .008)), [.0205, .004], [.0205, 0], [.012, -.002]], Nn, { quebra: 40 }), em(m0), dm)));
  if (peso) O.poe(peso, par(aponta(torno([[0, .012], [.010, .012], [.0145, .008], [.0145, .001], [.010, 0]], Nn, { quebra: 40 }), em(m1), dm)));
  const pc = em(m0 - .026), pd = dir(m0 - .026); O.poe(punho, par(aponta(torno([[.011, .022], [.020, .021], [.0225, .016], [.0225, -.018], [.019, -.024], [.011, -.026]], Nn, { quebra: 40 }), pc, pd)));
  if (n < 2) { const c = em(m0 - .036); // comandos, manetes, reservatório
    O.poe(punho, cx(.020, .017, .019, .006, n, add(c, [-.004, -.002, -.008])), cx(.017, .016, .019, .006, n, add([-c[0], c[1], c[2]], [.002, -.002, -.008]))); if (!n) { O.poe('vermelhoP', cx(.0075, .004, .006, .002, 0, add([-c[0], c[1], c[2]], [.002, .015, -.014]))); O.poe('fosco', cx(.008, .0045, .004, .0015, 0, add(c, [-.002, .006, -.028])), cx(.006, .0045, .004, .0015, 0, add(c, [-.004, -.009, -.028]))); O.poe('ambar', cx(.0035, .003, .002, .001, 0, add(c, [.012, .006, -.028]))); }
    if (manete) { const mt = junta(tubo([add(c, [-.022, -.004, .024]), add(c, [.012, -.003, .046]), add(c, [.064, -.006, .040]), add(c, [.122, -.009, .010]), add(c, [.164, -.009, -.006])], .0058, { a: .0072, b: .0046, n: n ? 8 : 18, m: 8, up: [0, 1, 0] }), cx(.0085, .0082, .0085, .008, n, add(c, [.167, -.009, -.008])), cx(.020, .010, .017, .006, n, add(c, [-.016, -.002, .019]))); O.poe(manete === 1 ? 'aluminio' : manete, emb ? par(mt) : espelha(mt)); }
    if (disco) { O.poe('fosco', cx(.028, .015, .020, .005, n, add([-c[0], c[1], c[2]], [.030, .022, .018]), [.10, .30, 0])); if (!n) O.poe('paraf', par(junta()), paraf(add([-c[0], c[1], c[2]], [.014, .037, .018]), [0, 1, .1], .003), paraf(add([-c[0], c[1], c[2]], [.046, .037, .018]), [0, 1, .1], .003)); }
    for (const [pts, rr] of cabos) O.poe('borracha', tubo(pts, rr || .0036, { n: n ? 9 : 24, m: 6 })); }
  if (coxa) for (const x of coxa) { const a = em(x), t = norm([0, 1, .12]); O.poe('fosco', par(junta(poe(bloco(.013, .021, .018, .005, n ? 1 : 2), M4(add(a, [0, -.010, 0]), [.2, 0, 0]))))); if (!n) O.poe('cromoE', par(junta(...[-.012, .012].map(z => paraf(add(a, [0, .011, z]), t, .0045))))); } if (travessa) { const a = em(travessa); O.poe(mat, barra([-a[0], a[1], a[2]], a, .0065, 8)); }
  void tampo; return { em, dir };
}
// espelho: base no guidão, haste e casca. forma: expoente (2 redondo, 4 quase retangular); inc: corte do canto de dentro
export function espelho(O, n, { base, haste, c, w, h, q = 3, rot = [.05, -.18, -.06], mat = 'plastico', hasteMat = 'fosco', fundo = .026, corte = 0, lado = 0 }) {
  O.poe(hasteMat, (lado ? x => x : par)(junta(barra(add(base, [0, -.004, 0]), add(base, [0, .026, 0]), .0085, 8), tubo([add(base, [0, .02, 0]), ...haste, c.map((v, i) => v + (haste.at(-1)[i] - v) * .18)], .0050, { n: n > 1 ? 4 : 16, m: n ? 5 : 8 }))));
  const M = M4(c, rot), e = 2 / q, E = (r, z) => (u, v) => { const a = u * 2 * PI, co = Math.cos(a), s = Math.sin(a), k = r(v); let x = Math.sign(co) * Math.abs(co) ** e * w, y = Math.sign(s) * Math.abs(s) ** e * h; if (corte && x < 0 && y < 0) { const t = clamp((-x / w + -y / h - 1.15) / .85); x += w * t * corte; y += h * t * corte * .4; } return [x * k, y * k, z(v)]; }, ne = [44, 18, 8][n];
  const cs = comLado(E(v => v, v => fundo * Math.sqrt(Math.max(0, 1 - v ** 3.2)) + .001), ne, n > 1 ? 2 : 9, [0, 0, -.05]).m, ar = comLado(E(v => 1 - v * .06, v => .001 - v * .0045), ne, 1, [0, 0, .5]).m, vd = g.grade(E(v => v * .945, v => -.0030 - .0012 * (1 - v * v)), ne, 2, -1); for (const p of vd.V) p.n = norm([p.p[0] * .8, p.p[1] * .8, -1]);
  O.poe(mat, (lado ? x => x : par)(poe(junta(cs, ar), M))); O.poe('espelho', (lado ? x => x : par)(poe(vd, M)));
}
// relógio que funciona: tipo 20 = velocidade, 21 = giro. Aro, face e vidro olhando para d
export function relogio(O, n, { c, d, r, mat = 'relV', aro = 'fosco', fundo = .030, corpo = 'plastico' }) {
  const Nn = [40, 18, 8][n], up = norm(sub([0, 1, 0], mul(d, dot([0, 1, 0], d)))), X = cross(up, d); O.poe(corpo, aponta(torno([[r + .002, .004], [r + .004, .002], [r + .004, -fundo * .5], [r * .7, -fundo], [0, -fundo - .002]], Nn, { quebra: 40 }), c, d)); O.poe(aro, aponta(torno([[r - .002, .0035], [r - .001, .0060], [r + .0030, .0060], [r + .0045, .003]], Nn, { quebra: 40 }), c, d));
  if (n < 2) O.poe(mat, (() => { const m = n ? 14 : 36, L = [[0, 0], ...Array.from({ length: m }, (_, i) => [Math.cos(i / m * 2 * PI), Math.sin(i / m * 2 * PI)])]; return { V: L.map(([x, y]) => ({ p: add(add(add(c, d, .0030), X, x * r), up, y * r), n: d, u: (1 + x) / 2, v: (y + 1) / 2 })), T: L.slice(1).flatMap((_, i) => [0, 1 + i, 1 + (i + 1) % m]) }; })()); else O.poe('verniz', aponta(torno([[0, .003], [r, .003]], Nn), c, d));
}
// para-lama em volta da roda: linhas [ângulo a partir de cima, para a frente +; raio; meia largura; quanto a beirada desce]
export function paraLama(O, n, { c, est, mat = 'pintura', nu = 48, nv = 20, exp = 2.6, espess = .006 }) {
  const s = g.spline(est.map(e => e[0]), est.map(e => e.slice(1))), a0 = est[0][0], a1 = est.at(-1)[0], S = (u, v) => { const a = mix(a0, a1, clamp(u)), [R, w, q] = s(a), x = v * 2 - 1, t = Math.abs(x), k = R - q * t ** exp; return [w * Math.sign(x) * t ** .86, c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k]; };
  const q = comLado(S, Math.ceil(nu * [1, .42, .18][n]), Math.ceil(nv * [1, .5, .25][n]), p => [0, c[0], c[1]].map((v, i) => i ? v : p[0] * .6)); O.poe(mat, q.m, n < 2 ? g.bordas(q.m).map(l => g.dobra(g.passo(l, n ? .02 : .008, 0), espess, .0016)) : 0); if (n < 2) O.poe('fundo', g.afunda(g.vira(q.m), .003)); return q;
}
// farol retangular: caixa, aro, refletor com frisos e lente à parte (lenteM). c = centro da frente, d = para onde olha
export function farolRet(O, n, { c, w, h, prof = .07, q = 6, inc = 0, aro = 'cromo', caixa = 'plastico', bojo = .022, boj = 1, tras = .55 }) {
  const M = M4(c, [inc, 0, 0]), e = 2 / q, sq = (a, k) => { const co = Math.cos(a), s = Math.sin(a); return [Math.sign(co) * Math.abs(co) ** e * w * k, Math.sign(s) * Math.abs(s) ** e * h * k]; }, ne = [64, 28, 12][n], X = (r, z) => (u, v) => { const [x, y] = sq(u * 2 * PI, r(v)); return [x, y, z(v)]; }, P = m => poe(m, M);
  O.poe(caixa, P(comLado(X(v => mix(1.03, tras, suave(.35, 1, v)), v => -prof * v), ne, n > 1 ? 2 : 10, [0, 0, -prof * .4]).m), P(comLado(X(v => tras * (1 - v), () => -prof), ne, 1, [0, 0, 0]).m)); O.poe(aro, P(comLado(X(v => 1.03 - .075 * v, v => .0055 * Math.sin(v * PI) + .001 - .004 * v), ne, n > 1 ? 1 : 6, [0, 0, -.05]).m));
  const rf = comLado((u, v) => { const [x, y] = sq(u * 2 * PI, v * .955), b = Math.hypot(x / w, y / h); return [x, y, -.004 - bojo * boj * Math.max(0, 1 - b * b) - (n ? 0 : .0012 * Math.sin(x * 300))]; }, ne, n > 1 ? 1 : 16, [0, 0, -.5]).m; O.poe('farolG', P(rf)); if (n < 2) O.poe('refletorX', P(poe(bloco(.011, .011, .010, .009, 2), M4([0, 0, -bojo * .6]))));
  if (!n) O.poe('lenteM', P(comLado((u, v) => { const [x, y] = sq(u * 2 * PI, v * .955); return [x, y, .001 + .009 * (1 - v ** 2.4)]; }, ne, 10, [0, 0, -.5]).m));
}
// farol redondo cromado ou preto
export function farolRed(O, n, { c, r, prof = .09, aro = 'cromo', caixa = 'plastico', inc = 0 }) {
  const Nn = [64, 28, 12][n], d = [0, -Math.sin(inc), Math.cos(inc)], A = m => aponta(m, c, d), k0 = m => aponta(m, add(c, d, -.034), d); O.poe(caixa, A(torno([[r + .004, -.004], [r + .004, -.016], [r * .96, -prof * .45], [r * .74, -prof * .8], [r * .40, -prof], [0, -prof - .004]], Nn, { quebra: 40 }))); O.poe(aro, A(torno([[r - .004, -.004], [r - .004, .004], [r - .001, .009], [r + .004, .010], [r + .008, .005], [r + .0085, -.006], [r + .004, -.010]], Nn, { quebra: 60 })));
  const k = n > 1 ? 2 : n ? 6 : 14, rf = comLado((u, v) => { const t = u * 2 * PI, q = v * (r - .004); return [-Math.cos(t) * q, Math.sin(t) * q, -.004 - .030 * (1 - v * v) - (n ? 0 : .0012 * Math.sin(Math.cos(t) * q * 260))]; }, Nn, k, [0, 0, -.5]).m, M = M4(c, [inc, 0, 0]); O.poe('farolG', poe(rf, M)); if (n < 2) O.poe('cromoE', k0(g.torno([[0, .026], [.007, .024], [.011, .018], [.012, 0]], [20, 8][n], { quebra: 40 })));
  if (!n) O.poe('lenteM', poe(comLado((u, v) => { const t = u * 2 * PI, q = v * (r - .003); return [Math.cos(t) * q, Math.sin(t) * q, .003 + .013 * (1 - v * v)]; }, Nn, 8, [0, 0, -.5]).m, M));
}
// pisca de haste: c = centro da lente do lado esquerdo, s = de onde sai a haste, w h meia largura e altura; frente 1 ou trás -1
export function pisca(O, n, { c, s, w = .030, h = .020, prof = .024, frente = 1, lente = 'ambar', corpo = 'plastico', r = .010, q = .010 }) {
  O.poe(corpo, par(junta(barra(s, [c[0] - w * .6, c[1], c[2] - frente * prof * .7], .0085, n ? 5 : 10, .0075), cx(w, h, prof * .62, q, n, add(c, [0, 0, -frente * prof * .72]))))); const l = bloco(w * .96, h * .94, prof * .55, r, n ? 1 : 4); if (!n) for (const v of l.V) if (v.n[2] * frente > .7) v.n = norm(add(v.n, [0, .22, 0], Math.sin(v.p[1] * 900))); O.poe(lente, par(poe(l, M4(add(c, [0, 0, -frente * prof * .10])))));
}

// ---------- mecânica ----------
// tampa de motor vista de lado: contorno [z, y] com degrau, parafusos e junta
export const lado = (n, C, x0, x1, b = .008, o = {}) => extru(C, x0, x1, b, { macia: n > 1 ? 0 : 2, ang: 100, ...o });
export const encolhe = (C, k) => { const c = C.reduce((s, p) => [s[0] + p[0] / C.length, s[1] + p[1] / C.length], [0, 0]); return C.map(([a, b]) => [c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k]); };
export const redonda = (n, z, y, per, s) => aponta(torno(per, [44, 20, 8][n], { quebra: 25 }), [0, y, z], [s, 0, 0]);
// cilindro em pé, refrigerado a ar: base [z, y], inclinação para a frente, meia largura, meio comprimento, altura e número de aletas. Devolve M(t): matriz a t metros da base
export function cilindroAr(O, n, { b, inc, w, p, h, na = 11, mat = 'aleta', cab = 'motorC', hc = .10, tampaMat = cab, wc = w * .86, pc = p * .92, x = 0, r = .014, aletaCab = 3, vela = -1, duto = 1, tampa = .032 }) {
  const M = t => M4([x, b[1] + Math.cos(inc) * t, b[0] + Math.sin(inc) * t], [inc, 0, 0]), al = (a, c, e = .0013, q = r) => aponta(extru(g.retR(c, a, q, n ? 1 : 4).map(([u, v]) => [u, v]), -e, e, .0006), [0, 0, 0], [0, 1, 0]), Al = (a, c, e, q) => { const m = extru(g.retR(c, a, q, n ? 1 : 4), -e, e, .0006); return { V: m.V.map(v => ({ ...v, p: [v.p[1], v.p[0], v.p[2]], n: [v.n[1], v.n[0], v.n[2]] })), T: m.T }; }; void al;
  O.poe('escuro', poe(bloco(w * .72, h / 2 + .012, p * .74, .02, n ? 1 : 3), M(h / 2))); const k = [na, Math.ceil(na * .6), 0][n]; if (k) for (let i = 0; i < k; i++) { const t = .006 + (h - .012) * i / (k - 1), e = .90 + .10 * suave(0, .5, i / (k - 1)); O.poe(mat, poe(Al(w * e, p * e, .0015, r), M(t))); } else O.poe(mat, poe(bloco(w * .97, h / 2, p * .97, r, 1), M(h / 2)));
  // cabeçote: aletas largas, corpo facetado e tampa de válvulas
  for (let i = 0; i < (n > 1 ? 1 : aletaCab); i++) O.poe(mat, poe(Al(w * 1.04, p * 1.04, .0018, r), M(h + .006 + i * .0095))); const c0 = h + aletaCab * .0095 + .002, hm = hc - aletaCab * .0095 - tampa; O.poe(cab, poe(bloco(wc, hm / 2 + .004, pc, .012, n ? 1 : 3), M(c0 + hm / 2))); if (tampa) { O.poe(tampaMat, poe(bloco(wc * .96, tampa / 2, pc * .97, .011, n ? 1 : 3), M(h + hc - tampa / 2))); if (!n) { O.poe('escuro', poe(bloco(wc * 1.005, .0012, pc * 1.005, .001, 1), M(h + hc - tampa - .001))); O.poe('paraf', ...[-1, 1].flatMap(s => [-1, 1].map(z => poe(paraf([s * wc * .72, tampa / 2, z * pc * .74], [0, 1, 0], .006), M(h + hc - tampa / 2)))));  } }
  if (n < 2) { if (vela) { O.poe('fosco', poe(junta(barra([vela * wc * .9, .006, .010], [vela * (wc + .034), .012, .012], .0095, 10), barra([vela * (wc + .030), .012, .012], [vela * (wc + .034), .044, -.002], .0085, 10)), M(c0 + .012))); } if (!n) O.poe('paraf', ...[-1, 1].flatMap(s => [-.5, .5].map(z => poe(paraf([s * wc, 0, z * pc], [s, 0, 0], .0055), M(c0 + hm * .62))))); }
  void duto; return M;
}
// amortecedor com mola por fora, par: a em cima, b embaixo
export function amortecedor(O, n, { a, b, r = .024, f = .0040, vt = 10, molaMat = 'mola', copo = 'cromo', m0 = .06, m1 = .32, corpo = 'cromo', capa }) {
  const e = norm(sub(a, b)), l = len(sub(a, b)), at = t => add(b, e, l * t), Nn = N(n); O.poe(corpo, par(barra(at(.02), at(m1), r * .70, Nn))); O.poe('escuro', par(barra(at(m1 - .02), at(1 - m0), r * .50, n ? 5 : 10))); O.poe(copo, par(junta(barra(at(m1 - .015), at(m1 + .010), r + f, Nn), barra(at(1 - m0 - .02), at(1 - m0 + .012), r + f, Nn))));
  if (capa) O.poe(capa, par(barra(at(.62), at(1 - m0), r + f + .001, Nn))); if (n < 2) O.poe(molaMat, par(mola(at(m1), at(1 - m0 - .01), r, f, vt, n))); else O.poe(molaMat, par(barra(at(m1), at(1 - m0), r, 6)));
  O.poe('borracha', par(junta(...[a, b].map(p => barra(add(p, [-.013, 0, 0]), add(p, [.011, 0, 0]), .0125, n ? 8 : 14))))); if (n < 2) O.poe('cromoE', par(junta(...[a, b].map(p => paraf(add(p, [.012, 0, 0]), [1, 0, 0], .0080)))));
}
// corrente em volta da coroa [z, y, r] e do pinhão
export function corrente(O, n, { a, b, x }) {
  if (n > 1) return; const d = Math.atan2(b[1] - a[1], b[0] - a[0]), L = []; for (let i = 0; i <= 14; i++) { const t = d + PI / 2 + i / 14 * PI; L.push([a[0] + Math.cos(t) * a[2], a[1] + Math.sin(t) * a[2]]); } for (let i = 0; i <= 6; i++) { const t = d - PI / 2 + i / 6 * PI; L.push([b[0] + Math.cos(t) * b[2], b[1] + Math.sin(t) * b[2]]); }
  if (n) { const l = L.map(([z, y]) => ({ p: [x, y, z], n: [1, 0, 0] })); l.fechado = 1; return O.poe('corrente', g.varre(l, [[-.0048, -.005], [.0048, -.005], [.0048, .005], [-.0048, .005]])); }
  const s = [0], P = [...L, L[0]]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const k = Math.round(s.at(-1) / .0127 / 2) * 2, at = t => { let i = 0; while (i < s.length - 2 && s[i + 1] < t) i++; const w = (t - s[i]) / (s[i + 1] - s[i]); return [mix(P[i][0], P[i + 1][0], w), mix(P[i][1], P[i + 1][1], w)]; }; // elos de verdade
  const elo = (p, q, xx) => { const u = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...u), e = [u[0] / l, u[1] / l], v = [-e[1], e[0]], c = [[-.0042, .0036], [l * .5, .0026], [l + .0042, .0036], [l + .0042, -.0036], [l * .5, -.0026], [-.0042, -.0036]].map(([i, j]) => [p[0] + e[0] * i + v[0] * j, p[1] + e[1] * i + v[1] * j]); return extru(c, xx - .0007, xx + .0007, 0); };
  for (let i = 0; i < k; i++) { const p = at(i / k * s.at(-1)), q = at((i + 1) / k * s.at(-1) % s.at(-1)), e = i % 2 ? .0052 : .0036; O.poe('corrente', elo(p, q, x + e), elo(p, q, x - e)); O.poe('escuro', barra([x - .0036, p[1], p[0]], [x + .0036, p[1], p[0]], .0036, 5)); }
}
// ponteira: eixo de A (saída) a B (entrada), raios est [t, r]; boca escura na saída
export function ponteira(O, n, { A, B, est, mat = 'cromo', boca = .020, k = 1, tampa = mat, exp = 2 }) {
  const m = luva(A, B, est.map(([t, r]) => [t, r, r * k, exp, 0]), [44, 16, 6][n], [36, 16, 8][n]), d = mul(m.d, -1), r = est[0][1], tp = p => aponta(torno(p, [36, 16, 8][n], { quebra: 25 }), add(A, m.d, est[0][0] * len(sub(B, A))), d); O.poe(mat, m.m); if (k === 1) O.poe(tampa, tp([[boca, -.010], [boca, .002], [boca + .004, .004], [r - .006, .003], [r - .001, 0], [r, -.004]])); O.poe('fundo', tp([[0, -.012], [boca, -.012]])); return m;
}
// placa de moto presa em a (em cima) e b (embaixo), virada para trás
export function placaMoto(O, n, a, b, folga = .006) { const dz = norm(sub(b, a)), no = [0, dz[2], -dz[1]], q = no[2] > 0 ? mul(no, -1) : no, c = add(g.mix3(a, b, .5), q, folga); O.poe('fosco', aponta(bloco(.003, .083, .098, .003, 1), c, q)); O.poe('placa', chapa(.190, .162, add(c, q, .0005), q)); if (!n) O.poe('paraf', ...[-.055, .055].map(x => paraf(add(add([x, c[1], c[2]], dz, -.068), q, .003), q, .0045))); }
// pedaleira de borracha: do lado esquerdo, ponta em p (para fora +x), comprimento c
export const pedaleira = (n, p, c = .098, r = .0170) => aponta(torno([[0, c], [r * .75, c], [r, c - .006], ...(n ? [] : Array.from({ length: Math.floor((c - .02) / .012) }, (_, i) => [[r, c - .012 - i * .012], [r * .86, c - .018 - i * .012]]).flat()), [r, .004], [r * .65, 0], [0, 0]], N(n), { quebra: 40 }), p, [1, .02, 0]);
// tira a lente do farol do conjunto: ela vai no grupo dos vidros
export const separa = (p, k = 'lenteM') => { const { [k]: v, ...r } = p; return [r, v || { V: [], T: [] }]; };
// pezinho lateral que gira em volta do pino: ponta no chão, em metros a partir dele
export const descanso = (ponta, mat = 'quadro') => () => { const O = new Obra(), p = [ponta[0], ponta[1] + .008, ponta[2]]; O.poe(mat, barra([0, 0, 0], p, .0090, 10), cx(.018, .011, .018, .006, 1, [0, 0, 0]), cx(.024, .004, .017, .003, 1, add(p, [.004, -.004, 0]))); O.poe('cromoE', barra([.016, -.02, 0], g.mix3([.016, -.02, 0], p, .4), .005, 6)); return O.malhas(); };
export const MATERIAIS = { farolB: [0xc6cbcf, .16, .9, 0, 10], lenteM: [0xffffff, .04, 0, 1, 0, .10], relV: [0x0b0c0d, .35, 0, 0, 20], relG: [0x0b0c0d, .35, 0, 0, 21] };
// curva que passa pelos pontos [z, valor] sem passar do ponto (pchip): serve para as silhuetas
export function porZ(pts) {
  if (!Array.isArray(pts)) return () => pts; const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length, h = [], d = [], m = []; for (let i = 0; i < n - 1; i++) { h.push(p[i + 1][0] - p[i][0]); d.push((p[i + 1][1] - p[i][1]) / h[i]); }
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i]));
  return z => { if (z <= p[0][0]) return p[0][1]; if (z >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (p[i + 1][0] < z) i++; const t = (z - p[i][0]) / h[i], a = t * t, b = a * t; return p[i][1] * (2 * b - 3 * a + 1) + m[i] * h[i] * (b - 2 * a + t) + p[i + 1][1] * (3 * a - 2 * b) + m[i + 1] * h[i] * (b - a); };
}
// corpo pelas silhuetas: topo e base vistos de lado, meia largura vista de cima, expoente da seção (em cima e embaixo) e altura da parte mais larga. z0 é a ponta de trás
export function corpoZ(n, { z0, z1, topo, base, w, e = 2.6, eb = e, m = .4, nu = 60, nv = 48, mais }) {
  const [t, b, W, E, B, M] = [topo, base, w, e, eb, m].map(porZ), k = [1, .42, .18][n];
  const S = (u, v) => { u = clamp(u, 0, 1); const z = z0 + (z1 - z0) * (u - Math.sin(u * 2 * PI) / (2 * PI) * .75), a = v * 2 * PI - PI / 2, c = Math.cos(a), s = Math.sin(a), T0 = t(z), B0 = b(z), y0 = mix(B0, T0, M(z)), x = s > 0 ? E(z) : B(z), r = (Math.abs(c) ** x + Math.abs(s) ** x) ** (-1 / x), p = [c * r * W(z), y0 + s * r * (s > 0 ? T0 - y0 : y0 - B0), z]; return mais ? mais(p) : p; };
  return comLado(S, Math.ceil(nu * k), Math.ceil(nv * k / 4) * 4, p => [0, mix(b(p[2]), t(p[2]), M(p[2])), clamp(p[2], Math.min(z0, z1) + .03, Math.max(z0, z1) - .03)]);
}
// meia largura do corpoZ num ponto [z, y] visto de lado: serve para encostar uma chapa por cima
export function ladoZ({ topo, base, w, e = 2.6, eb = e, m = .4 }) { const [t, b, W, E, B, M] = [topo, base, w, e, eb, m].map(porZ); return (z, y) => { const T0 = t(z), B0 = b(z), y0 = mix(B0, T0, M(z)), q = clamp(y > y0 ? (y - y0) / (T0 - y0) : (y0 - y) / (y0 - B0)), x = y > y0 ? E(z) : B(z); return W(z) * (1 - q ** x) ** (1 / x); }; }
// guarda só o que está dentro (ou fora) de um contorno visto de lado, com a beirada fina
export function apara(q, cont, n, { fora = 0, fino = .006 } = {}) { const c = g.poli(g.macia(cont, 2, 50)), f = p => (fora ? -1 : 1) * c(p[2], p[1]); if (n < 2) q.m = g.refina(q.m, q.S, (p, _, l) => l > fino * (n ? 3 : 1) && Math.abs(f(p)) < l * .8, n ? 1 : 2, q.sg); q.m = g.corta(q.m, q.S, f, q.sg)[0]; return q; }
// parte a pele em faixas de cor ao longo de z: cortes em ordem, do começo do texto para o fim
export const faixas = (m, q, cortes, inc = 0) => { const R = []; let r = m; for (const [z, s] of cortes) { const [a, b] = g.corta(r, q.S, p => s * (p[2] - z - inc * p[1]), q.sg ?? 1); R.push(a); r = b; } R.push(r); for (const x of R) for (const v of x.V) v.c = 0; return R; };
// máscara do farol: seção vista de cima que se fecha na frente. zf = frente no meio, zr = beirada de trás, w = meia largura, por altura
export function mascara(n, { y0, y1, zf, zr, w, e = 2.6, nu = 40, nv = 48, mais }) {
  const [F, R, W, E] = [zf, zr, w, e].map(porZ), k = [1, .42, .2][n], S = (u, v) => { const y = mix(y0, y1, clamp(u)), a = (v - .5) * PI, x = E(y), c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** x + Math.abs(s) ** x) ** (-1 / x), p = [s * r * W(y), y, R(y) + (F(y) - R(y)) * c * r]; return mais ? mais(p) : p; };
  return comLado(S, Math.ceil(nu * k), Math.ceil(nv * k / 2) * 2, p => [p[0] * .5, p[1], R(p[1]) - .02]);
}
// recorta da máscara o contorno visto de frente [x, y]; devolve o de dentro e deixa o resto em q.m
export function recorta(q, cont, n, { fino = .004, zmin = -9 } = {}) { const c = g.poli(g.macia(cont, 2, 50)), f = p => p[2] > zmin ? c(p[0], p[1]) : 1; if (n < 2) q.m = g.refina(q.m, q.S, (p, _, l) => l > fino * (n ? 3 : 1) && Math.abs(f(p)) < l * .8, n ? 1 : 2, q.sg); const [a, r] = g.corta(q.m, q.S, f, q.sg); q.m = r; return a; }
// farol de lente recortada: refletor facetado no fundo, lâmpada e lente lisa
export function farolLente(O, n, q, m, { fundo = .030, c, r = .034 }) {
  if (n > 1) return O.poe('refletorX', m); const a = g.afunda(n ? m : g.refina(m, q.S, (p, _, l) => l > .006, 2, q.sg), -.012); for (const v of a.V) { const d = Math.hypot(v.p[0] - c[0], v.p[1] - c[1]) / r, b = Math.max(0, 1 - d * d); v.p = add(v.p, [0, 0, -1], fundo * b); v.n = norm(add(v.n, b ? [-(v.p[0] - c[0]) / r * .9, -(v.p[1] - c[1]) / r * .9, 0] : [.35 * Math.sin(v.p[0] * 240), .20 * Math.sin(v.p[1] * 150), 0])); }
  O.poe('refletorX', a); O.poe('farolB', ...g.bordas(m).map(l => g.dobra(g.passo(l, .008, 0), .016, .0006))); if (!n) O.poe('lenteM', g.afunda(m, -.0012));
  O.poe('fosco', ...g.bordas(m).map(l => g.varre(g.passo(l, .008, 0), [[-.0018, -.006], [.0030, -.006], [.0030, .0004], [-.0018, .0004]])));
}
