// Saveiro quadrada CL 1.6 de 1991: frente, portas e painel do Gol (bx.js), e a caçamba da foto de fábrica da Summer 1995, sem os enfeites dela. Pele em saveiro_forma.js.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { dentro, MATERIAIS } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './saveiro_forma.js';
const { add, norm, mix } = g;
const vigia = Q.deFace(Q.sim([[0, .990], [.44, .990], [.468, 1.005], [.420, 1.150], [.372, 1.262], [.350, 1.278], [0, 1.284]]), .022, .05), vidroT = p => p[2] > -.45 ? 1 : vigia([p[0], p[1], 1]);
const tampa = Q.deFace(Q.sim([[0, .500], [.590, .500], [.608, .560], [.632, .737], [.640, .840], [.636, .905], [.634, .99], [0, .99]]), .006, -2.0, 1), rebaixo = Q.deFace(Q.sim([[0, .628], [.476, .628], [.486, .640], [.502, .818], [.492, .832], [0, .832]]), .018, -1.5);
const luz = Q.naQuina([[-1.436, .840], [-1.440, .740], [-1.449, .552], [-1.440, .543], [-1.300, .546], [-1.262, .556], [-1.268, .620], [-1.300, .740], [-1.330, .834], [-1.345, .842]], .006, -1.7);
const vao = p => Math.max(.86 - p[1], Math.abs(p[0]) - .640, p[2] + .745, -2.050 - p[2]), vinco = fn(PAR.vinco), calha = fn([[.16, 1.268], [.05, 1.290], [-.14, 1.312], [-.49, 1.310], [-.56, 1.305]]);
export const CACAMBA = { x: .600, z0: -2.030, z1: -.745, y: .470 }, POCO = [.445, .672, -1.575, -.875];
export { MATERIAIS };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0006, .0021, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
export function carro(nivel = 0) {
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .925, vincoMeio: .011, fundoZ: -.60, frio: B.frio, barriga: B.barriga, vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] < 1.65 ? 1 : Math.abs(p[1] - .775) - .016, p => Math.abs(rebaixo(p)) - .012],
    furos: [B.luz, B.grade, luz, vao], portas: [B.porta, B.capo, tampa],
    vidros: [{ f: B.brisa, mat: 'vidroF', frita: .018, borr: [.0100, .0050, 0] }, { f: vidroT, mat: 'vidroG', frita: .012, borr: [.0130, .0060, 0] }, { f: B.portaVidro, mat: 'vidroG', frita: .010, borr: [.0095, .0050, 0] }] }, nivel), { O, med, fino, R } = c;
  B.frente(c); B.choque(c, -1, -1.560); B.friso(c, [[.752, .668], [.650, -.525], [-.548, -.885]], { y: .515, h: .028, e: .011 });
  if (med) for (const s of [1, -1]) { const l = g.lin(R(10), .921, 1.243).map(y => c.deLado(.128, y, s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0065, .002, .002))); }
  // ---------- caçamba: chão com nervuras, laterais dobradas para dentro, caixas de roda e o lado de dentro da tampa ----------
  const { x: X, z0, z1, y: Y } = CACAMBA, topo = .915, b = Q.caixa(c), par = m => O.poe('pintura', g.par(m)), nz = R(16);
  O.poe('pintura', g.grade((u, v) => { const x = mix(-X, X, u), z = mix(z0 - .012, z1, v); return [x, Y + (med && Math.abs(x) < POCO[0] - .02 ? .006 * g.suave(.25, .75, .5 + .5 * Math.cos(x * 6.283 / .12)) : 0), z]; }, med ? R(80) : 2, 1));
  { const P = [[.645, topo + .012], [.612, topo + .004], [X + .004, topo - .02], [X, topo - .06], [X, Y]]; for (let i = 0; i < 4; i++) par(g.grade((u, v) => [mix(P[i][0], P[i + 1][0], v), mix(P[i][1], P[i + 1][1], v), mix(z0 - .02, z1 + .002, u)], nz, 1)); }
  O.poe('pintura', g.grade((u, v) => [mix(-.645, .645, u), mix(Y, topo + .012, v), z1 - .004], 2, 1), g.grade((u, v) => [mix(-.640, .640, u), mix(Y, topo + .016, v), z0 - .004 - .012 * v], 2, 1));
  { const [xp, yp, a, d] = POCO; for (const s of [1, -1]) O.poe('pintura', g.poe(g.bloco((X - xp) / 2 + .02, (yp - Y) / 2 + .03, (d - a) / 2, .045, fino ? 5 : med ? 3 : 1), g.M4([s * ((X + xp) / 2 + .02), (yp + Y) / 2 - .03, (a + d) / 2]))); }
  if (med) { for (const s of [1, -1]) { for (const z of [-1.90, -.86]) O.poe('preto', Pc.tubo([[s * (X - .002), topo - .10, z - .035], [s * (X - .030), topo - .12, z], [s * (X - .002), topo - .10, z + .035]], .006, { n: 6, m: 8, up: [0, 1, 0] })); O.poe('preto', Pc.tubo([[s * (X - .010), topo - .05, z0 + .055], [s * (X - .015), topo - .19, z0 + .03], [s * (X - .035), topo - .20, z0 + .004]], .004, { n: 6, m: 6 })); } O.poe('plastico', b(.052, .016, .010, [0, topo - .055, z0 + .004], [0, 0, 0], .006)); } // ganchos, cabos da tampa e o trinco
  // ---------- traseira ----------
  Q.lente(c, { f: luz, partes: [['ambarC', p => .742 - p[1]], ['re', p => Math.max(Math.abs(Q.voltaT(p) + 1.392) - .040, Math.abs(p[1] - .580) - .024)], ['vermelhoG', null]], canelas: 'y', passo: .0075, fundo: .035 });
  if (med) for (const l0 of g.bordas(g.corta(c.inteiro, S, rebaixo)[0], v => v.c)) O.poe('dobra', g.varre(g.passo(l0, fino ? .014 : .03, 1), g.elipse(.0035, .0022, 5, .0004)));
  Q.placas(c, [0, .455, c.deFrente(0, .488).p[2] + .041], [0, .730, c.deTras(0, .730).p[2] - .008], { nt: [0, .01, -1] });
  if (med) { const h = c.deTras(0, .884); Q.emblema(c, add(h.p, h.n, .002), h.n, .72); Q.escreve(c, 'SAVEIRO', .024, (x, y) => c.deTras(-.40 - x, .872 + y), { mat: 'plasticoC' }); Q.escreve(c, 'CL 1.6', .019, (x, y) => c.deTras(.56 - x, .872 + y), { mat: 'plasticoC' });
    for (const s of [1, -1]) { const l = g.lin(R(28), .16, -.56).map(z => c.deLado(z, calha(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0050, .006, .002))); } }
  Q.porBaixo(c, EIXO, { z0: -2.04, z1: 1.80, x: .69, esc: [.38, .01] });
  const cab = { S, carro: 'saveiro', lat: -.58, banco2: 0, prat: 0, parede: -.585, giro: 0 }; B.dentroDeLonge(c, cab);
  return { ...(fino ? dentro(cab) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.rodaAco([1, .5, .2][nivel], { r: EIXO.r, aro: .170, larg: .150 })).filter(x => x[1])), eixo: EIXO };
}
