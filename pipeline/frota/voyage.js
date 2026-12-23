// Voyage quadrado CL 1.6 de 1991, duas portas: frente, portas e painel do Gol (bx.js); vidro de trás, porta-malas e lanternas deitadas medidos em três fotos. Pele em voyage_forma.js.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { dentro, MATERIAIS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './voyage_forma.js';
const { suave, mix } = g;
const lateral = Q.lado([[-.605, .918], [-.95, .915], [-1.290, .919], [-1.330, .930], [-1.345, .950], [-1.340, .978], [-1.225, 1.115], [-1.108, 1.232], [-1.060, 1.256], [-1.010, 1.264], [-.80, 1.271], [-.555, 1.273], [-.542, 1.262], [-.565, 1.100], [-.588, .945], [-.594, .926]], .018);
const vigia = Q.deFace(Q.sim([[0, .958], [.35, .954], [.632, .943], [.646, .954], [.566, 1.105], [.492, 1.258], [.470, 1.271], [.25, 1.280], [0, 1.283]]), .018, -1.0);
const beirada = fn([[-1.58, .652], [-1.80, .672], [-1.98, .676], [-2.03, .652]]), tampa = p => p[2] > -1.4 ? 1 : Math.max(Math.abs(p[0]) - mix(.396, beirada(p[2]), suave(.797, .803, p[1])), .612 - p[1], p[2] + 1.592);
const luz = Q.naQuina([[-1.262, .797], [-1.234, .757], [-1.221, .650], [-1.232, .636], [-1.337, .632], [-1.455, .640], [-1.680, .647], [-1.688, .655], [-1.670, .782], [-1.660, .791], [-1.443, .790], [-1.356, .786]], .005, -1.6);
const vinco = fn(PAR.vinco), calha = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.312], [-.80, 1.304], [-1.20, 1.281]]), tanque = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.72, p[1] - .690) - .044;
export { MATERIAIS };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0006, .0023, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
export function carro(nivel = 0) {
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .912, vincoMeio: .011, fundoZ: -1.66, frio: B.frio, barriga: B.barriga, vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], furos: [B.luz, B.grade, luz], portas: [B.porta, B.capo, tampa, Object.assign(tanque, { vao: .0012 })],
    vidros: [{ f: B.brisa, mat: 'vidroF', frita: .018, borr: [.0100, .0050, 0] }, { f: vigia, mat: 'vidroG', frita: .016, borr: [.0110, .0055, 0] }, { f: B.portaVidro, mat: 'vidroG', frita: .010, borr: [.0095, .0050, 0] }, { f: lateral, mat: 'vidroG', frita: .010, borr: [.0130, .0060, 0] }] }, nivel), { O, med, fino, R } = c;
  B.frente(c); B.choque(c, -1, -1.560); B.friso(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.deLado(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0065, .002, .002))); }
  // lanternas deitadas: pisca na quina, vermelho no meio e ré no canto de dentro
  Q.lente(c, { f: luz, partes: [['ambarC', p => -1.449 - Q.voltaT(p)], ['re', p => Math.max(Math.abs(Q.voltaT(p) + 1.636) - .030, Math.abs(p[1] - .700) - .036)], ['vermelhoG', null]], divide: [p => Q.voltaT(p) + 1.449], canelas: 'y', passo: .0075, fundo: .035 });
  Q.placas(c, [0, .455, c.deFrente(0, .488).p[2] + .041], [0, .705, c.deTras(0, .705).p[2] - .008], { nt: [0, .01, -1] });
  Q.porBaixo(c, EIXO, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) { const f = c.deTras(0, .838); O.poe('cromo', Pc.aponta(g.torno([[0, .006], [.010, .006], [.0135, .001], [.0135, -.002]], 18), f.p, f.n)); Q.escreve(c, 'VOYAGE', .024, (x, y) => c.deTras(-.40 - x, .812 + y), { mat: 'plasticoC' }); Q.escreve(c, 'CL 1.6', .020, (x, y) => c.deTras(.60 - x, .812 + y), { mat: 'plasticoC' });
    for (const s of [1, -1]) { const l = g.lin(R(42), .16, -1.195).map(z => c.deLado(z, calha(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0050, .006, .002))); } }
  const cab = { S, carro: 'voyage', lat: -1.24, banco2: -.80, prat: [-1.36, .925, .24, 0], giro: 0 }; B.dentroDeLonge(c, cab);
  return { ...(fino ? dentro(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.rodaAco([1, .5, .2][nivel], { r: EIXO.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: EIXO };
}
