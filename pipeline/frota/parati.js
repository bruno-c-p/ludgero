// Parati quadrada GL 1.8 de 1991: frente, portas e painel do Gol (bx.js); teto comprido, vidro lateral grande e tampa inclinada medidos em duas fotos. Pele em parati_forma.js.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { dentro, MATERIAIS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './parati_forma.js';
const { add } = g;
const lateral = Q.lado([[-.700, .922], [-1.10, .920], [-1.55, .921], [-1.830, .926], [-1.855, .936], [-1.850, .962], [-1.828, 1.000], [-1.735, 1.075], [-1.575, 1.190], [-1.490, 1.246], [-1.440, 1.262], [-1.30, 1.268], [-1.00, 1.270], [-.590, 1.266], [-.578, 1.255], [-.612, 1.120], [-.660, .955], [-.676, .932]], .018);
const vigia = Q.deFace(Q.sim([[0, .952], [.40, .951], [.545, .950], [.566, .962], [.532, 1.080], [.500, 1.195], [.474, 1.272], [.455, 1.284], [.25, 1.294], [0, 1.297]]), .022, -1.4);
const tampa = Q.deFace(Q.sim([[0, .500], [.625, .500], [.645, .560], [.654, .685], [.658, .812], [.640, .909], [.600, 1.060], [.552, 1.200], [.520, 1.292], [.502, 1.310], [.30, 1.322], [0, 1.328]]), .012, -1.4);
const faixa = Q.deFace(Q.sim([[0, .788], [.647, .788], [.650, .828], [0, .828]]), .003, -1.9), coluna = Q.lado([[-.600, .926], [-.470, .924], [-.466, 1.262], [-.560, 1.262]], .006, 0);
const luz = Q.naQuina([[-1.436, .828], [-1.440, .740], [-1.449, .550], [-1.440, .541], [-1.300, .544], [-1.262, .553], [-1.268, .620], [-1.300, .740], [-1.328, .822], [-1.343, .830]], .006, -1.7);
const vinco = fn(PAR.vinco), calha = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.314], [-1.10, 1.314], [-1.585, 1.302]]), tanque = p => p[0] > 0 ? 1 : Math.hypot(p[2] + 1.70, p[1] - .700) - .044;
export { MATERIAIS };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0006, .0023, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
export function carro(nivel = 0) {
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .912, vincoMeio: .011, fundoZ: -2.10, frio: B.frio, barriga: B.barriga, tinta: [{ f: faixa, mat: 'plasticoC' }], linhas: [faixa], vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016], furos: [B.luz, B.grade, luz], portas: [B.porta, B.capo, tampa, Object.assign(tanque, { vao: .0012 })],
    vidros: [{ f: B.brisa, mat: 'vidroF', frita: .018, borr: [.0100, .0050, 0] }, { f: vigia, mat: 'vidroG', frita: .016, borr: [.0110, .0055, 0] }, { f: B.portaVidro, mat: 'vidroG', frita: .010, borr: [.0095, .0050, 0] }, { f: lateral, mat: 'vidroG', frita: .010, borr: [.0130, .0060, 0] }] }, nivel), { O, med, fino, R } = c;
  B.frente(c); B.choque(c, -1, -1.560); B.friso(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.deLado(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0065, .002, .002))); }
  Q.lente(c, { f: luz, partes: [['ambarC', p => .722 - p[1]], ['re', p => Math.max(Math.abs(Q.voltaT(p) + 1.392) - .040, Math.abs(p[1] - .578) - .022)], ['vermelhoG', null]], canelas: 'y', passo: .0075, fundo: .035 });
  Q.placas(c, [0, .455, c.deFrente(0, .488).p[2] + .041], [0, .700, c.deTras(0, .700).p[2] - .008], { nt: [0, .01, -1] });
  Q.porBaixo(c, EIXO, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  if (med) { // emblema, nome, limpador da tampa, calha do teto
    const h = c.deTras(0, .872); Q.emblema(c, add(h.p, h.n, .002), h.n, .72); Q.escreve(c, 'PARATI', .024, (x, y) => c.deTras(-.38 - x, .862 + y), { mat: 'cromo' }); Q.escreve(c, 'GL 1.8', .020, (x, y) => c.deTras(.56 - x, .862 + y), { mat: 'cromo' });
    const V = (x, y, e) => { const a = c.deTras(x, y); return add(a.p, a.n, e); }; O.poe('preto', Pc.tubo([V(.02, .915, .012), V(.02, .960, .022), V(-.05, 1.030, .016)], .005), Pc.tubo([V(.17, 1.010, .009), V(-.05, 1.032, .009), V(-.25, 1.030, .009)], .0035, { a: .003, b: .007 }));
    for (const s of [1, -1]) { const l = g.lin(R(48), .16, -1.585).map(z => c.deLado(z, calha(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0050, .006, .002))); } }
  const cab = { S, carro: 'parati', lat: -1.72, banco2: -.80, prat: [-1.50, .895, .42, 0], giro: 0 }; B.dentroDeLonge(c, cab);
  return { ...(fino ? dentro(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.rodaAco([1, .5, .2][nivel], { r: EIXO.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: EIXO };
}
