// Strada Working 2001 por dentro: o painel da família Palio, dois bancos e o vidro da caçamba logo atrás da cabeça.
import { norm } from './geo.js'; import { cabine } from './molde_dentro.js'; import { cria } from './palio_painel.js';
const X0 = .350, pe = x => 1.032 + .012 * (x / .6) ** 2, PA = cria({ zf: .735, y: 1.010, x: X0, w: .690, pe });
export const dentro = (F, C, X) => cabine(F, C, X, { painel: PA.painel, pe, vc: [X0, .905, .555], vn: norm([0, .42, -.90]), vr: .188, raios: [[1.70, .034], [-1.70, .034], [3.14, .040]], cubo: [.066, .078, -.008], piso: .285, lp: .750, alto: .885, pinta: .945, portas: [.930, -.170], cinto: [-.175, 1.260], braco: .665, tecidoPorta: 'tecido', manivela: [.36, .690],
  mats: ['tecido', 'plasticoB', 'tecidoE'], bancos: { x: X0, y: .440, z: .130, w: .245, f: .245, alt: .300, deita: .28 }, cz: .50, manopla: [0, .660, .430], fundo: 1.12, pz: .90, tunel: [.100, .090], fim: -.46,
  limp: [[.090, -.520], [.560, .02]], sol: .42, luz: .36, olho: [X0, 1.225, .140], espelho: { c: [0, 1.305, .470], w: .100, h: .027 }, fora: [{ c: [.884, 1.006, .688], w: .074, h: .045, s: 1 }, { c: [-.884, 1.006, .688], w: .074, h: .045, s: -1 }],
  mostradores: [...PA.mostradores('strada'), PA.luz('farol', 0), PA.luz('pisca', 1), PA.luz('freio', 2), PA.luz('oleo', 3), PA.luz('bateria', 4)] });
