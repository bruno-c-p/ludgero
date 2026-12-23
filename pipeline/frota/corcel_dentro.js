// Corcel II LDO por dentro: tudo marrom, painel de madeira imitada com três relógios de aro cromado, volante fino de dois braços largos e bancos caramelo de gomos.
import * as g from './geo.js'; import * as F from './corcel_forma.js'; import * as D from './dentro.js'; import { cabine } from './oficina_dentro.js';
const { add, mix } = g, x = .345;
export const dentro = () => cabine(F, {
  cores: { topo: 'marromP', baixo: 'marromE', capela: 'marromP', porta: 'marromP', pano: 'caramelo', lado: 'carameloV', volante: 'volanteM', chao: 'carpeteM', forro: 'tetoC' },
  painel: { y: .905, w: .660, z: .500, curva: .030, alt: .245, corte: .50 }, piso: .330, corta: 1, zF: .80, zT: -.98, larg: .74, cinta: .905,
  capela: { x, w: .210, y0: .868, y1: .978, z: .405, q: 9, zf: .4400, yr: .905, yb: .825, mat: 'madeiraC' }, estilo: 'corcel',
  relogios: [['vel', x + .098, .900, .0500, 180, 20, [-2.25, 2.25], 2], ['temp', x + .004, .915, .0310, 0, 0, undefined, 2], ['gas', x - .092, .900, .0500, 0, 0, undefined, 2]],
  luzes: [['pisca', x + .024, .858], ['farol', x + .012, .858], ['oleo', x, .858], ['bateria', x - .012, .858], ['freio', x - .024, .858]],
  saidas: [[.590, .800, .046, .026], [-.595, .820, .042, .024], [.055, .822, .044, .022], [-.050, .822, .044, .022]],
  volante: { c: [x, .880, .345], n: [0, .42, -.90], r: .200, grosso: .0115, emblema: -.004, ex: .0125, desenha: T => { // peça única em bumerangue, de aro a aro, com dois filetes claros
    const V = (m, q) => T.W.poe(m, T.V(q)), meio = t => { const a = Math.abs(t); return -.004 - .052 * g.suave(.28, 1.05, a); }, l = g.lin(40, -1, 1).map(t => ({ p: [mix(.002, -.004, t * t), meio(t), t * .186], n: [1, 0, 0] })); V('volanteM', g.varre(l, g.retR(.030, .010, .006, 4), { escala: t => mix(1.10, .72, Math.abs(t * 2 - 1)) }));
    for (const k of [.72, -.72]) V('carameloV', g.varre(g.lin(40, -.92, .92).map(t => ({ p: [mix(.002, -.004, t * t) + .0104, meio(t) + k * .030 * mix(1.10, .72, Math.abs(t)), t * .186], n: [1, 0, 0] })), g.elipse(.0012, .0008, 5))); V('marromP', g.poe(g.bloco(.020, .034, .050, .014, 5), g.M4([-.020, -.004, 0]))); } },
  cambio: { base: [0, .420, .150], topo: [0, .590, .115], bola: .022 }, freio: [[0, .400, -.20], [0, .465, 0]],
  portas: [[.62, -.50, .640, .845], [-.53, -1.08, .640, .845, 0]], cinto: [-.52, 1.20], sol: .12,
  banco: { x, y: .372, z: -.09, w: .245, f: .245, alt: .285, deita: .32, sobe: .12, cabeca: 0 }, atras: { y: .335, z: -.83, w: .575, f: .220, alt: .295, deita: .38 }, tampao: { y: .915, z0: -1.05, z1: -1.60, w: .56 },
  espelho: [0, 1.195, .335], olho: [x, 1.150, -.115], retrovisor: { c: [.855, .985, .500], w: .067, h: .042, vira: .14 }, limpadores: [[.10, .58, .968, .984, -1.55], [-.44, .06, .966, .986, -1.55]],
  extra: T => { const { O, P, CN, bl, frente } = T;
    // madeira na frente do porta-luvas com friso claro, grelha do alto-falante, rádio, comandos de correr, afogador e a tira de madeira das portas
    O.poe('madeiraC', g.grade((u, v) => { const q = mix(-.640, -.105, u), y = mix(.715, .860, v); return [q, y, frente(q) - .001 + (.855 - y) * .13]; }, 24, 6, -1)); for (const y of [.713, .862]) O.poe('cromoE', g.varre(g.lin(24, -.642, -.103).map(q => ({ p: [q, y, frente(q) - .002 + (.855 - y) * .13], n: [0, 0, -1] })), g.elipse(.0024, .0020, 6)));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 22; j++) O.poe('fundo', P(g.bloco(.0004, .0026, .0026, .0003, 1), [-.44 + j * .0095, .9135 - i * .0002, .600 + i * .0095], [0, 1, -.02]));
    O.poe('marromE', bl(.105, .135, .016, .010, [0, .740, .520], [-.10, 0, 0], 4), bl(.095, .10, .06, .012, [0, .540, .520], [-.16, 0, 0], 4)); T.radio([0, .790, .492]); for (const [i, y] of [.735, .712].entries()) { O.poe('fundo', P(g.bloco(.001, .0025, .070, .001, 1), [0, y, .501], CN)).poe('pinturaB', P(g.bloco(.005, .006, .0045, .002, 2), [i ? .03 : -.03, y, .497], CN)); }
    for (const [q, y] of [[x + .150, .780], [x + .110, .770], [x - .155, .775]]) O.poe('cromo', D.gira([[0, .020], [.009, .019], [.011, .012], [.005, .008], [.005, -.004]], [q, y, frente(q) + .006], CN, 20));
    for (const s of [1, -1]) { const q = (z, y, e) => { const h = T.lado(z, Math.min(y, .90), s), p = add(h.p, h.n, -.030 - e); return [p[0], y, z]; }; O.poe('madeiraC', g.grade((u, v) => q(mix(.42, -.36, u), mix(.735, .800, v), .0235), 30, 5, s)); for (const y of [.733, .802]) O.poe('cromoE', g.varre(g.lin(30, .42, -.36).map(z => ({ p: q(z, y, .0240), n: [-s, 0, 0] })), g.elipse(.0022, .0020, 6))); }
    O.poe('cromo', D.gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .08, .800, .440], g.norm([-.35, .25, -1]), 24)); // chave
  } });
