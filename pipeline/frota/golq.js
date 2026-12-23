// Gol quadrado: CL 1.6 de 1991, o mais comum na rua. A pele está em golq_forma.js, a frente em bx.js, as peças em quadrado.js.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { dentro, MATERIAIS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './golq_forma.js';
const { add, norm } = g;
const lateral = Q.lado([[-.649, .934], [-.90, .936], [-1.155, .941], [-1.37, .952], [-1.455, .960], [-1.472, .978], [-1.385, 1.040], [-1.27, 1.108], [-1.14, 1.187], [-1.06, 1.226], [-.93, 1.250], [-.80, 1.260], [-.617, 1.262]], .018);
const vigia = Q.deFace(Q.sim([[0, .980], [.37, .978], [.528, .975], [.542, .990], [.500, 1.10], [.450, 1.222], [.432, 1.240], [.20, 1.254], [0, 1.257]]), .022, -1.0);
const tampa = Q.deFace(Q.sim([[0, .758], [.638, .758], [.645, .84], [.632, .945], [.588, 1.05], [.545, 1.155], [.503, 1.262], [.485, 1.284], [.30, 1.303], [0, 1.310]]), .014, -1.0);
const luz = Q.naQuina([[-1.005, .752], [-1.003, .612], [-1.02, .606], [-1.16, .605], [-1.494, .605], [-1.499, .612], [-1.499, .748], [-1.494, .755], [-1.16, .756], [-1.02, .757]], .005, -1.0);
const meio = Q.deFace([[-.311, .605], [.311, .605], [.311, .755], [-.311, .755]], .004, -1.2, 0), tanque = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.559, p[1] - .681) - .044;
const vinco = fn(PAR.vinco), calha = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.312], [-.92, 1.283], [-1.19, 1.250]]), coluna = Q.lado([[-.600, .926], [-.470, .924], [-.466, 1.262], [-.605, 1.262]], .006, 0);
export { MATERIAIS };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0006, .0023, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
export function carro(nivel = 0) {
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .925, fundoZ: -1.95, frio: B.frio, barriga: B.barriga, tinta: [{ f: coluna, mat: 'plastico' }], linhas: [coluna], vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .061))) - .010, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] > -1.6 ? 1 : Math.abs(p[1] - .950) - .010, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], furos: [B.luz, B.grade, luz, meio], portas: [B.porta, B.capo, tampa, Object.assign(tanque, { vao: .0012 })],
    vidros: [{ f: B.brisa, mat: 'vidroF', frita: .018, borr: [.0100, .0050, 0] }, { f: vigia, mat: 'vidroG', frita: .016, borr: [.0110, .0055, 0] }, { f: B.portaVidro, mat: 'vidroG', frita: .010, borr: [.0095, .0050, 0] }, { f: lateral, mat: 'vidroG', frita: .010, borr: [.0130, .0060, 0] }] }, nivel), { O, med, fino, R } = c;
  B.frente(c); B.choque(c, -1, -1.545);
  // divisória do vidro da porta e a coluna preta entre a porta e o vidro de trás
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.deLado(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0065, .002, .002))); }
  // lanternas de fora a fora, com o miolo de plástico da placa
  Q.lente(c, { f: luz, partes: [['vermelhoG', p => p[1] - .682], ['re', p => Q.voltaT(p) + 1.376], ['ambar', null]], divide: [p => Q.voltaT(p) + 1.155, p => Q.voltaT(p) + 1.376], canelas: 'y', passo: .0075, fundo: .035 });
  { const [m] = g.corta(c.inteiro, S, p => meio(p) + .0010); O.poe('plasticoC', g.afunda(m, -.008)); if (med) for (const l of g.bordas(m, v => v.c)) O.poe('preto', g.dobra(l, .012, .001)); }
  Q.placas(c, [0, .455, c.deFrente(0, .488).p[2] + .041], [0, .678, c.deTras(0, .678).p[2] + .004], { nt: [0, .03, -1] });
  Q.porBaixo(c, EIXO, { z0: -1.80, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) { // fecho da tampa, nome e emblema do jogo, calha do teto
    const f = c.deTras(0, .842); O.poe('cromo', Pc.aponta(g.torno([[0, .006], [.010, .006], [.0135, .001], [.0135, -.002]], 18), f.p, f.n)); Q.escreve(c, 'GOL', .026, (x, y) => c.deTras(-.43 - x, .800 + y), { mat: 'cromo' }); Q.escreve(c, 'CL 1.6', .020, (x, y) => c.deTras(.53 - x, .800 + y), { mat: 'cromo' });
    for (const s of [1, -1]) { const l = g.lin(R(40), .16, -1.19).map(z => { return c.deLado(z, calha(z), s); }).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0050, .006, .002))); } }
  const cab = { S, carro: 'golq', lat: -1.30, banco2: -.80, prat: [-1.33, .945, .22, .02], giro: 0 }; B.dentroDeLonge(c, cab);
  return { ...(fino ? dentro(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.rodaAco([1, .5, .2][nivel], { r: EIXO.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: EIXO };
}
