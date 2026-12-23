// Del Rey Ghia por dentro: painel cinza-azulado de tampo largo, seis relógios num quadro preto retangular, volante de miolo em trapézio, console alto e veludo de gomos.
import * as g from './geo.js'; import * as F from './delrey_forma.js'; import * as D from './dentro.js'; import { cabine } from './oficina_dentro.js';
const { add, mix } = g, x = .345;
export const dentro = () => cabine(F, {
  cores: { topo: 'cinzaP', baixo: 'cinzaE', capela: 'cinzaP', porta: 'cinzaP', pano: 'veludo', lado: 'veludoE', volante: 'plasticoB', chao: 'carpete', forro: 'cinzaC' },
  painel: { y: .905, w: .660, z: .500, curva: .030, alt: .245, corte: .50 }, piso: .285, zF: .80, zT: -.98, larg: .74, cinta: .905,
  capela: { x, w: .210, y0: .868, y1: .978, z: .405, q: 9, zf: .4400, yr: .905, yb: .825, mat: 'plasticoB' }, estilo: 'delrey',
  relogios: [['vel', x + .055, .905, .0455, 220, 20, [-2.25, 2.25], 0], ['giro', x - .055, .905, .0455, 8, 1, [-2.25, 2.25], 0], ['temp', x + .142, .883, .0215, 0, 0, undefined, 0], ['gas', x - .142, .883, .0215, 0, 0, undefined, 0]],
  luzes: [['pisca', x + .02, .850], ['farol', x, .850], ['oleo', x - .02, .850], ['bateria', x - .04, .850], ['freio', x + .04, .850]],
  saidas: [[.590, .800, .046, .026], [-.595, .820, .042, .024], [.055, .822, .044, .022], [-.050, .822, .044, .022]],
  volante: { c: [x, .880, .345], n: [0, .42, -.90], r: .190, grosso: .0135, emblema: .012, ex: .0066, desenha: T => { // dois braços largos que descem do miolo em trapézio
    const V = m => T.W.poe('plasticoB', T.V(m)); const pf = [[-.052, .036], [-.075, -.058], [.075, -.058], [.052, .036]], A = [.003, .0055].map((h, i) => pf.map(([z, y]) => [h - (i ? 0 : .030), y * (1 - i * .05), z * (1 - i * .05)])); V(g.poe(g.bloco(.018, .044, .058, .014, 6), g.M4([-.014, -.012, 0]))); T.W.poe('volanteD', T.V(g.poe(g.bloco(.004, .036, .049, .004, 3), g.M4([.0035, -.010, 0]))));
    for (const s of [1, -1]) { const l = [[.0, -.020, s * .045], [-.004, -.055, s * .080], [-.002, -.095, s * .115], [0, -.128, s * .140]]; V(g.varre(g.lin(16).map(t => ({ p: g.curva(l)(t), n: [1, 0, 0] })), g.retR(.024, .008, .006, 4), { escala: t => mix(1.15, .85, t) })); } } },
  cambio: { base: [0, .420, .150], topo: [0, .590, .115], bola: .022 }, freio: [[0, .400, -.20], [0, .465, 0]],
  portas: [[.62, -.50, .640, .845], [-.53, -1.08, .640, .845, 0]], cinto: [-.52, 1.20], sol: .12,
  banco: { x, y: .345, z: -.10, w: .245, f: .245, alt: .285, deita: .32, sobe: .12, cabeca: { w: .125, h: .055, f: .040 } }, atras: { y: .335, z: -.83, w: .575, f: .220, alt: .295, deita: .38, cabeca: 1 }, tampao: { y: .915, z0: -1.05, z1: -1.36, w: .60 },
  espelho: [0, 1.195, .335], olho: [x, 1.150, -.115], retrovisor: { c: [.868, .985, .455], w: .074, h: .043, vira: .14 }, limpadores: [[.10, .58, 1.000, 1.016, -1.55], [-.44, .06, .998, 1.018, -1.55]],
  extra: T => { const { O, P, CN, bl, frente } = T;
    // faixa escura na altura das saídas de ar, teclas embaixo dos relógios, rádio, comandos de correr e porta-luvas
    for (const [a, b] of [[-.640, -.110], [.545, .640]]) O.poe('plasticoB', g.grade((u, v) => { const q = mix(a, b, u); return [q, mix(.788, .852, v), frente(q) + .001 + (.855 - mix(.788, .852, v)) * .10]; }, 24, 4, -1)); O.poe('plasticoB', bl(.105, .135, .016, .010, [0, .740, .520], [-.10, 0, 0], 4), bl(.095, .10, .06, .012, [0, .540, .520], [-.16, 0, 0], 4));
    for (const i of [-3, -2, -1, 1, 2, 3]) { const c = T.face(x + i * .045, .8385 - .014, .008); O.poe('fundo', P(g.bloco(.004, .0085, .0115, .002, 2), c, T.PN)).poe(i === -1 ? 'vermelhoP' : 'plastico', P(g.bloco(.004, .0065, .0092, .002, 2), add(c, T.PN, .003), T.PN)); }
    T.radio([0, .700, .497]); for (const [i, y] of [.775, .752].entries()) { O.poe('fundo', P(g.bloco(.001, .0025, .070, .001, 1), [0, y, .503], CN)).poe('pinturaB', P(g.bloco(.005, .006, .0045, .002, 2), [i ? .03 : -.03, y, .499], CN)); }
    T.portaLuvas(-.545, -.165, .770, .850); O.poe('cromo', D.gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [x - .08, .800, .440], g.norm([-.35, .25, -1]), 24)); // chave
  } });
