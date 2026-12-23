// Uno Mille por dentro: prateleira funda em cima do rolo do painel, quadro baixo com um relógio só e as luzes em xadrez, e as duas torres de teclas ao lado do volante.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import { bl, gira, aro, fundoDe } from './dentro.js'; import { cabine } from './molde_dentro.js';
const { add, norm, mix } = g, P = Pc.aponta, VC = [.335, .935, .320], PN = norm([0, .34, -.94]), CN = norm([0, .10, -1]);
const face = (x, y, e = 0) => add([x, y, .455 + .36 * (y - .93)], PN, e), pe = x => 1.042 - .045 * x * x;
function painel(h) {
  const { O, vidro } = h, topo = x => vidro(x, pe(x) + .004), frente = x => .505 - .055 * (Math.abs(x) / .69) ** 4;
  h.corpo('plasticoP', .690, x => { const t = topo(x), f = frente(x), a = t.p[2] - .012, y = t.p[1] - .016; return [[y, a], [mix(y, .935, .75), mix(a, f + .10, .55)], [.925, f + .085], [.921, f + .045], [.930, f + .022], [.922, f + .002], [.890, f - .012], [.850, f - .008], [.826, f + .010], [.812, f + .020], [.700, f + .055], [.690, f + .085], [.700, .68]]; }, 64, 60);
  O.poe('fundo', g.varre(g.lin(60, -.66, .66).map(x => ({ p: [x, .819, frente(x) + .0125], n: [0, 0, -1] })), g.elipse(.0024, .0024, 6)));
  for (let i = -4; i <= 4; i++) { const x = i * .13 - .02, t = topo(x); O.poe('fundo', bl(.045, .0012, .0045, .001, [x, t.p[1] - .028, t.p[2] - .034], [.25, 0, 0], 1)); } // saídas para o vidro
  // quadro: caixa baixa com telhado, fundo inclinado
  { const T = (u, v) => { const a = mix(-1, 1, u), x = .335 + a * .172, y = .905 + .098 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 6)), .5), z = mix(.415, .64, v); return [x, y - v * .012, z + .015 * a * a]; }; O.poe('plasticoP', g.grade(T, 48, 8)); O.poe('plasticoP', g.varre(g.lin(48).map(u => ({ p: T(u, 0), n: [0, .2, -1] })), g.elipse(.0075, .0085, 10)));
    O.poe('plasticoB', g.grade((u, v) => { const p = T(u, 0), y = mix(.862, p[1], v); return face(p[0], y); }, 40, 8)); O.poe('plasticoP', bl(.176, .012, .034, .009, [.335, .856, .432], [-.10, 0, 0], 3)); }
  O.poe('plasticoB', aro(.0445, face(.392, .926, .005), PN, 48)).poe('preto', fundoDe(.0445, face(.392, .926, .005), PN)); O.poe('plasticoB', aro(.0180, face(.268, .896, .004), PN, 36)).poe('preto', fundoDe(.0180, face(.268, .896, .004), PN));
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) O.poe((i + j) % 5 === 2 ? 'vermelhoP' : 'preto', P(g.bloco(.0010, .0072, .0088, .0012, 1), face(.226 + i * .0215, .977 - j * .0185, .0008), PN)); // xadrez das luzes
  // torres de teclas dos dois lados do quadro
  for (const s of [1, -1]) { const c = [.335 + s * .206, .915, .402], n = norm([-s * .22, .16, -1]); O.poe('plasticoP', P(g.bloco(.045, .064, .032, .010, 5), add(c, n, -.045), n)); for (let i = 0; i < 3; i++) { const q = add(c, [0, .038 - i * .038, .038 * .16 * (1 - i)]); O.poe('fundo', P(g.bloco(.0010, .0165, .0235, .002, 2), add(q, n, .0004), n)).poe('plasticoB', P(g.bloco(.0045, .0145, .0210, .003, 3), add(q, n, .002), n)).poe('pinturaB', P(g.bloco(.0004, .0012, .0050, .0003, 1), add(q, n, .0066), n)); } }
  // cinzeiro em cima do rolo, porta-luvas, alça
  O.poe('plasticoP', bl(.052, .016, .032, .007, [-.100, .912, .492], [-.10, 0, 0], 4)).poe('fundo', bl(.046, .0010, .0010, .0008, [-.100, .916, .4585], [0, 0, 0], 1));
  { const c = [-.335, .757, .530], n = norm([0, -.32, -1]); h.aro(c, n, .180, .046, .010, g.elipse(.0022, .0016, 6), 'fundo'); h.caixa('plasticoB', .009, .020, .004, add(c, add([0, .026, 0], n, .003)), n); }
  // console: dois difusores, comandos do ar, porta-objetos
  O.poe('plasticoP', bl(.090, .135, .050, .010, [0, .705, .540], [-.10, 0, 0], 4)); const cz = y => .4885 + (.705 - y) * .10, con = (x, y, e = 0) => add([x, y, cz(y)], CN, e);
  for (const s of [1, -1]) h.difusor(con(s * .042, .795, .001), CN, .036, .027, 5, 6); O.poe('plasticoB', P(g.bloco(.0025, .024, .078, .003, 2), con(0, .732, .001), CN)); for (const [i, x] of [-.045, -.012, .020, .050].entries()) O.poe('pinturaB', P(g.bloco(.0004, .0009, .010, .0003, 1), con(x, .742, .0038), CN)).poe('plastico', P(g.bloco(.006, .0055, .0032, .002, 2), con(x + .004 * i, .728, .006), CN));
  O.poe('fundo', P(g.bloco(.002, .040, .078, .004, 2), con(0, .640, .0005), CN)); h.aro(con(0, .640, .001), CN, .080, .042, .006, g.elipse(.0035, .0045, 8), 'plasticoP'); h.radio(con(0, .660, .001), CN, .074, .020);
  // difusores das pontas e o extintor do lado do carona
  for (const s of [1, -1]) h.difusor([s * .632, .880, frente(.632) - .016], norm([-s * .12, .05, -1]), .028, .024, 4, 3);
  { const c = [-.500, .400, .560], a = norm([0, 1, .12]); O.poe('extintor', gira([[0, .085], [.012, .084], [.030, .072], [.036, .055], [.036, -.085], [.030, -.095], [0, -.096]], c, a, 32)).poe('cromo', gira([[0, .112], [.010, .111], [.011, .084]], c, a, 18)).poe('plasticoB', bl(.007, .006, .036, .003, add(c, [0, .117, -.012]), [.25, 0, 0], 2)).poe('pinturaB', P(g.bloco(.0006, .030, .018, .0004, 2), add(c, [0, 0, -.0362]), [0, 0, -1])).poe('plasticoB', gira([[.0368, .020], [.0385, .020], [.0385, .008], [.0368, .008]], c, a, 32)); }
  O.poe('cromo', gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [.262, .835, .425], norm([-.35, .25, -1]), 24));
}
const M4 = (t, max, passo, a, x, y, r) => ({ t, max, passo, c: face(x, y, .0002), n: PN, r, a, estilo: 'uno' }), LUZ = (q, i, j) => ({ t: 'luz', q, c: face(.226 + i * .0215, .977 - j * .0185, .0022), n: PN, r: .0040 });
export const dentro = (F, C, X) => cabine(F, C, X, { painel, pe, vc: VC, vn: [0, .46, -.89], vr: .187, raios: [[2.02, .032], [-2.02, .032]], cubo: [.050, .062, -.012], piso: .272, lp: .735, alto: .872, pinta: .955, portas: [.560, -.545], laterais: [-.570, -1.30], cinto: [-.535, 1.225], braco: .650,
  mats: ['tecido', 'plasticoB', 'tecidoE'], bancos: { x: .335, y: .425, z: -.110, w: .245, f: .245, alt: .300, deita: .30 }, tras: { y: .425, z: -.860, w: .560, f: .220, alt: .275 }, bagagito: [.935, -1.10, -1.55, .575], cz: .26, manopla: [0, .640, .180], fundo: .74, pz: .57, tunel: [.095, .085],
  limp: [[.060, -.560], [.520, -.02]], olho: [.335, 1.225, -.100], espelho: { c: [0, 1.300, .165], w: .098, h: .026 }, fora: [{ c: [.916, 1.009, .3815], w: .058, h: .043, s: 1 }],
  mostradores: [M4('vel', 180, 20, [-2.15, 2.15], .392, .926, .0445), M4('gas', 0, 0, [-1.05, 1.05], .268, .896, .0180), LUZ('oleo', 0, 1), LUZ('bateria', 1, 1), LUZ('freio', 2, 0), LUZ('pisca', 3, 0), LUZ('farol', 4, 0)] });
