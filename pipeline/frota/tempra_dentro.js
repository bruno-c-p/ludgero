// Tempra por dentro: painel comprido com o quadro alto na frente do volante, console virado para o motorista e bancos altos de veludo cinza. Sem foto do painel: a disposição segue a descrição do Tipo e do Tempra italianos.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import { bl, gira, aro, fundoDe, botao } from './dentro.js'; import { cabine } from './molde_dentro.js';
const { add, norm, mix, suave } = g, P = Pc.aponta, X0 = .365, W = .705, ZF = .545, Y = 1.000, YQ = .925, PN = norm([0, .28, -.96]), CN = norm([.10, .10, -1]), pe = () => 1.030, face = (x, y, e = 0) => add([x, y, ZF + .070 + .29 * (y - YQ)], PN, e), con = (x, y, e = 0) => add([x, y, ZF + .006 + .10 * x - (y - .84) * .12], CN, e);
const D1 = [[.070, .050, 'vel', 220, 20, [-2.15, 2.15]], [-.062, .050, 'giro', 7, 1, [-2.15, 2.15]], [-.146, .027, 'gas', 0, 0, [-1.05, 1.05]], [.154, .027, 'temp', 0, 0, [-1.05, 1.05]]];
function painel(h) {
  const { O, vidro } = h, topo = x => vidro(x, 1.034), frente = x => ZF - .026 * (Math.abs(x) / W) ** 3;
  // corpo: tampo macio, capela do quadro e prateleira do passageiro
  h.corpo('plasticoP', W, x => { const t = topo(x), f = frente(x), a = t.p[2] - .012, b = t.p[1] - .014, q = Math.max(0, 1 - ((x - X0) / .215) ** 10), y = Y - .030 + .034 * q, r = .092 * q; return [[b, a], [mix(b, y + .004, .6), mix(a, f + .06, .6)], [y + .002, f + .050], [y - .004, f + .012], [y - .014, f + .002], [y - .022, f + .012], [y - .026, f + .024 + r], [y - .105, f + .018 + r * .75], [.868, f + .012 + r * .35], [.852, f - .004], [.838, f - .006], [.790, f + .006], [.735, f + .014], [.715, f + .016], [.665, f + .040], [.650, f + .080], [.655, ZF + .24]]; }, 100, 60);
  for (let i = -3; i <= 3; i++) { const x = i * .16, t = topo(x); O.poe('fundo', bl(.060, .0012, .0045, .001, [x, t.p[1] - .022, t.p[2] - .036], [.20, 0, 0], 1)); }
  // quadro de instrumentos: chapa preta com quatro relógios
  O.poe('preto', P(g.bloco(.003, .060, .198, .012, 3), face(X0 + .004, YQ, -.006), PN)); for (const [dx, r] of D1) O.poe('plasticoB', aro(r, face(X0 + dx, YQ - (r < .04 ? .012 : 0), .004), PN, 48)).poe('preto', fundoDe(r, face(X0 + dx, YQ - (r < .04 ? .012 : 0), .004), PN));
  // fileiras de teclas dos dois lados do quadro
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x = X0 + s * .242, y = .945 - i * .029; if (x > W - .06) continue; O.poe('plasticoB', P(g.bloco(.0045, .0110, .0185, .003, 3), [x, y, frente(x) + .010], [0, .1, -1])); }
  // console virado para o motorista: difusores, computador, rádio, ar
  O.poe('plasticoP', bl(.138, .150, .058, .014, [-.005, .812, ZF + .066], [-.10, .10, 0], 5));
  for (const s of [1, -1]) h.difusor(con(-.005 + s * .062, .925, .003), CN, .053, .024, 5, 5); O.poe('fundo', P(g.bloco(.0015, .012, .112, .003, 2), con(-.005, .884, .002), CN)); for (let i = 0; i < 5; i++) O.poe(i === 2 ? 'vermelhoE' : 'plasticoB', P(g.bloco(.0045, .0095, .0195, .003, 3), con(-.005 + (i - 2) * .043, .884, .004), CN));
  O.poe('vidroR', P(g.bloco(.003, .0115, .105, .003, 2), con(-.005, .856, .002), CN)); h.radio(con(-.005, .815, .002), CN, .092, .0245);
  O.poe('plasticoB', P(g.bloco(.0025, .033, .112, .006, 3), con(-.005, .748, .001), CN)); for (const i of [-1, 0, 1]) botao(O, con(-.005 + i * .068, .748, .003), CN, { r: .0195, h: .017 }); O.poe('plasticoB', P(g.bloco(.006, .017, .080, .006, 4), con(-.005, .692, .003), CN)).poe('fundo', P(g.bloco(.001, .0018, .066, .001, 1), con(-.005, .702, .0095), CN));
  // console baixo até o câmbio
  O.poe('plasticoP', bl(.105, .058, .19, .020, [0, .395, ZF - .10], [0, 0, 0], 4));
  for (const s of [1, -1]) h.difusor([s * (W - .070), .915, frente(W - .07) + .004], norm([-s * .10, .08, -1]), .042, .025, 5, 0);
  { const c = [-.400, .765, ZF + .004], n = norm([0, -.06, -1]); h.aro(c, n, .200, .058, .012, g.elipse(.0022, .0016, 6), 'fundo'); h.caixa('plasticoB', .010, .032, .005, add(c, add([0, .036, 0], n, .003)), n); O.poe('plasticoC', P(g.bloco(.004, .012, .215, .005, 3), [-.395, .858, ZF - .004], [0, .1, -1])); }
  O.poe('cromo', gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [X0 - .085, .832, ZF - .062], norm([-.35, .25, -1]), 24));
}
const LUZ = (q, i) => ({ t: 'luz', q, c: face(X0 + .004 + (i - 2) * .021, YQ - .055, .0012), n: PN, r: .0036 });
export const dentro = (F, C, X) => cabine(F, C, X, { painel, pe, vc: [X0, .900, .345], vn: norm([0, .42, -.90]), vr: .188, grosso: .0145, raios: [[1.68, .036], [-1.68, .036], [2.70, .024], [-2.70, .024]], cubo: [.058, .082, -.010], piso: .285, lp: .780, alto: .895, pinta: .948, portas: [.780, -.205], laterais: [-.225, -1.02], cinto: [-.315, 1.250], braco: .670, tecidoPorta: 'tecido', manivela: [.20, .690], manivelaT: [-.52, .700],
  mats: ['tecido', 'plasticoB', 'tecidoE'], bancos: { x: X0, y: .435, z: -.085, w: .252, f: .250, alt: .310, deita: .28 }, tras: { y: .440, z: -.900, w: .600, f: .235, alt: .290 }, bagagito: [1.005, -1.15, -1.62, .620], cz: .28, manopla: [0, .650, .215], fundo: .92, pz: .68, tunel: [.105, .095],
  limp: [[.150, -.440], [.620, .080]], sol: .22, luz: .14, olho: [X0, 1.205, -.075], espelho: { c: [0, 1.312, .290], w: .105, h: .028 }, fora: [{ c: [.932, 1.026, .518], w: .080, h: .054, s: 1 }, { c: [-.932, 1.026, .518], w: .080, h: .054, s: -1 }],
  mostradores: [...D1.map(([dx, r, t, max, passo, a]) => ({ t, max, passo, c: face(X0 + dx, YQ - (r < .04 ? .012 : 0), .0002), n: PN, r, a, estilo: 'tempra' })), LUZ('farol', 0), LUZ('pisca', 1), LUZ('freio', 2), LUZ('oleo', 3), LUZ('bateria', 4)] });
