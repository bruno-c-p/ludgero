// Santana GLS 2000 de 1989, quatro portas: riscado em quatro fotos (uma de lado, duas de frente, uma de trás). Pele em santana_forma.js; painel de bx_dentro.js na versão larga, encaixado nesta cabine.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { encaixa } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './santana_forma.js';
const { add, norm, mix, suave } = g;
// ---------- vidros e portas ----------
const vF = Q.lado([[-.165, .937], [.662, .936], [.686, .941], [.680, .957], [.472, 1.128], [.300, 1.268], [.235, 1.310], [.165, 1.332], [-.02, 1.340], [-.196, 1.337], [-.180, 1.130]], .012);
const vT = Q.lado([[-.326, .932], [-1.030, .926], [-1.036, .936], [-.900, 1.308], [-.880, 1.318], [-.60, 1.327], [-.338, 1.332], [-.330, 1.322], [-.327, 1.13]], .010);
const vQ = Q.lado([[-1.118, .922], [-1.440, .920], [-1.468, .932], [-1.455, .968], [-1.310, 1.080], [-1.085, 1.280], [-1.045, 1.300], [-1.012, 1.296], [-1.030, 1.230]], .010);
const pF = Q.lado([[.846, .900], [.838, .740], [.830, .500], [.812, .342], [-.246, .346], [-.252, .50], [-.256, .733], [-.242, .930], [-.222, 1.348], [.09, 1.352], [.20, 1.340], [.30, 1.308], [.50, 1.158], [.70, .995], [.82, .918]], .012);
const pT = Q.lado([[-.261, .346], [-.880, .352], [-.905, .370], [-.940, .475], [-.996, .566], [-1.084, .645], [-1.112, .690], [-1.118, .760], [-1.110, .925], [-.968, 1.330], [-.935, 1.346], [-.60, 1.352], [-.237, 1.350], [-.257, .930], [-.271, .733], [-.267, .50]], .012);
const coluna = Q.lado([[-.150, .930], [-.340, .930], [-.352, 1.345], [-.185, 1.345]], .006, 0), coluna2 = Q.lado([[-1.020, .920], [-1.135, .918], [-1.026, 1.318], [-.880, 1.330]], .006, 0);
const brisa = Q.deFace(Q.sim([[0, .986], [.40, .977], [.69, .958], [.706, .968], [.652, 1.100], [.552, 1.334], [.530, 1.349], [.30, 1.361], [0, 1.364]]), .020, .10);
const vigia = Q.deFace(Q.sim([[0, 1.024], [.40, 1.021], [.650, 1.011], [.664, 1.022], [.587, 1.174], [.516, 1.326], [.496, 1.341], [.25, 1.350], [0, 1.352]]), .018, -1.0);
const capoP = g.poli([[-.728, .872], [-.717, 1.55], [-.711, 2.05], [-.72, 2.6], [.72, 2.6], [.711, 2.05], [.717, 1.55], [.728, .872], [.50, .912], [.30, .935], [0, .950], [-.30, .935], [-.50, .912]], .02), beira = fn([[-.80, .770], [-.74, .7775], [-.70, .783], [-.65, .7875], [-.60, .791], [-.50, .7945], [-.30, .797], [0, .798], [.30, .797], [.50, .7945], [.60, .791], [.65, .7875], [.70, .783], [.74, .7775], [.80, .770]]), capo = p => Math.max(capoP(p[0], p[2]), beira(p[0]) - p[1]); // a frente do capô cai nas pontas junto com a chapa
const beirada = fn([[-1.58, .674], [-1.85, .655], [-2.10, .672], [-2.20, .680]]), tampa = p => p[2] > -1.4 ? 1 : Math.max(Math.abs(p[0]) - mix(.720, beirada(p[2]), suave(.70, .80, p[1])), .52 - p[1], p[2] + 1.628);
// ---------- luzes ----------
const luz = Q.naQuina([[-1.705, .784], [-1.60, .783], [-1.50, .780], [-1.40, .775], [-1.29, .767], [-1.262, .760], [-1.250, .716], [-1.255, .632], [-1.30, .630], [-1.50, .634], [-1.705, .635]], .006, 1.6), grandeF = p => Math.max(luz(p), Q.volta(p) + 1.576), peqF = p => Math.max(luz(p), -1.570 - Q.volta(p));
const gradeF = Q.deFace(Q.sim([[0, .628], [.416, .628], [.423, .634], [.425, .774], [.418, .781], [0, .783]]), .004, 1.6);
const re = Q.naQuina([[-1.375, .836], [-1.352, .760], [-1.345, .705], [-1.362, .690], [-1.440, .685], [-1.610, .697], [-1.995, .704], [-2.002, .712], [-2.003, .812], [-1.990, .818], [-1.610, .817], [-1.440, .830], [-1.400, .840]], .005, -1.8);
const meio = Q.deFace([[-.236, .704], [.236, .704], [.230, .817], [-.230, .817]], .004, -1.8, 0), tanque = Q.lado([[-1.638, .738], [-1.471, .738], [-1.471, .868], [-1.638, .868]], .018, 1), bocal = p => p[0] > 0 ? 1 : tanque(p);
// ---------- plástico ----------
const PARA = Q.quinas([[.112, -.030], [.112, -.002], [.109, .010], [.100, .020], [.088, .025, 1], [.0865, .021, 1], [.074, .021, 1], [.0725, .026, 1], [.020, .028], [-.050, .024], [-.090, .014], [-.120, .001], [-.136, -.014], [-.140, -.040]]), FIO = [[.0745, .018], [.0745, .0275], [.080, .0290], [.0860, .0275], [.0860, .018]];
const barriga = p => p[1] - mix(mix(.292, .350, suave(1.55, 1.80, p[2])), .345, suave(-1.55, -1.80, p[2])), frio = p => p[1] < .945 ? p[2] - .985 : p[2] + .231 * p[0] ** 2 - 1.02;
const vinco = fn(PAR.vinco), calha = fn([[.40, 1.232], [.30, 1.312], [.20, 1.345], [.05, 1.358], [-.40, 1.362], [-.80, 1.358], [-1.12, 1.346]]);
const CAB = { sx: 1.05, dy: .012, dz: .27 };
export const MATERIAIS = { plasticoP: [0x37393b, .66, 0, 0, 19], ambarC: [0xf08c14, .14, 0, 1, 4], consoleC: [0x3a3c3f, .7, 0, 0, 19], tecidoC: [0x44474c, .95, 0, 0, 17], tecidoF: [0x5a5e64, .95, 0, 0, 17] };
export const ALIVIO = { solta: 1, roda: [.0013, .0042], erro: [.0006, .0027, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
export function carro(nivel = 0) {
  const vid = (f, mat, frita, w) => ({ f, mat, frita, borr: [w, .0055, 0] });
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .925, vincoMeio: .013, fundoZ: -1.74, frio, barriga, tinta: [{ f: coluna, mat: 'plastico' }, { f: coluna2, mat: 'plastico' }], linhas: [coluna, coluna2], vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .070))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] < 1.85 ? 1 : Math.abs(p[1] - .806) - .016],
    furos: [luz, gradeF, re, meio], portas: [pF, pT, capo, tampa, Object.assign(bocal, { vao: .0012 })], vidros: [{ ...vid(brisa, 'vidroF', .018, .0100), friso: 'cromo' }, { ...vid(vigia, 'vidroG', .016, .0110), friso: 'cromo' }, vid(vF, 'vidroG', .010, .0095), vid(vT, 'vidroG', .010, .0095), { ...vid(vQ, 'vidroG', .010, .0120), friso: 'cromo' }] }, nivel), { O, med, fino, R } = c;
  // ---------- frente ----------
  Q.farol(c, { f: grandeF, cx: .650, cy: .710, larg: .118, alt: .072, fundo: .052, moldura: 'plastico', lamp: .7 }); Q.farol(c, { f: peqF, cx: .482, cy: .710, larg: .050, alt: .072, fundo: .045, moldura: 'plastico', lamp: .5 });
  Q.grade(c, { f: gradeF, ys: [.6435, .6615, .6795, .6975, .7155, .7335, .7515, .7695], x: .4215, em: [], aro: null, h: .0056, incl: .7 }); if (med) { const e = c.deFrente(0, .707); Q.emblema(c, add(e.p, e.n, .002), e.n, 1.12); }
  const linha = (mat, y, x0, x1, pf, n = 48, e = 0, tras = 0) => { const l = g.lin(R(n), x0, x1).map(x => { const h = tras ? c.deTras(x, y) : c.deFrente(x, typeof y === 'function' ? y(x) : y); return h && { p: add(h.p, h.n, e), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean); if (tras) l.reverse(); O.poe(mat, g.varre(l, pf)); };
  if (med) { linha('cromo', .621, -.75, .75, Q.perfilBarra(.0055, .006, .002)); linha('cromo', x => beira(x) - .0055, -.70, .70, Q.perfilBarra(.0040, .004, .0015)); }
  B.choque(c, 1, 1.560, { y: .492, perfil: PARA, e: .012, zc: 1.35 }); B.choque(c, -1, -1.590, { y: .470, perfil: PARA, e: .012, zc: 1.35 });
  if (med) { B.choque(c, 1, 1.565, { y: .492, perfil: FIO, e: .012, zc: 1.35, mat: 'cromo' }); B.choque(c, -1, -1.595, { y: .470, perfil: FIO, e: .012, zc: 1.35, mat: 'cromo' });
    for (const s of [1, -1]) O.poe('preto', g.varre(g.lin(R(8), s * .515, s * .705).sort((a, b) => a - b).map(x => { const h = c.deFrente(x, .53); return { p: [x, .517, h.p[2]], n: norm([h.n[0], 0, h.n[2]]) }; }), Q.perfilBarra(.026, .0415, .002))).poe('ambarC', g.varre(g.lin(R(8), s * .520, s * .700).sort((a, b) => a - b).map(x => { const h = c.deFrente(x, .53); return { p: [x, .517, h.p[2]], n: norm([h.n[0], 0, h.n[2]]) }; }), Q.perfilBarra(.021, .0435, .003)));
    for (const y of [.392, .410, .428]) O.poe('fundo', g.varre(g.lin(R(20), -.50, .50).map(x => { const h = c.deFrente(x, .532); return h && { p: add([x, y, h.p[2]], h.n, .0325), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean), [[-.0048, -.010], [-.0048, .0052], [.0048, .0062], [.0048, -.010]])); }
  Q.retrovisor(c, { em: [.885, 1.005, .665], base: [.958, .735], w: .088, h: .052, f: .040, r: .020 }); Q.macaneta(c, -.100, .838, { l: .066, chave: -.092, alto: .012 }); Q.macaneta(c, -.955, .828, { l: .066, chave: 0, alto: .012 });
  Q.palhetas(c, B.PALHETAS.map(([a, b, y0, y1]) => [a * 1.05, b * 1.05, y0 + .040, y1 + .040]));
  if (med) for (const [x, z] of [[.18, .985], [-.30, .975]]) { const h = c.deCima(x, z); O.poe('preto', Pc.aponta(g.bloco(.004, .010, .007, .003, 1), h.p, h.n)); }
  // ---------- lado: divisórias, friso, calha ----------
  if (med) for (const s of [1, -1]) { for (const [z0, z1, y0, y1] of [[.322, .290, .938, 1.276], [-.872, -.868, .928, 1.316]]) { const l = g.lin(R(10)).map(t => c.deLado(mix(z0, z1, t), mix(y0, y1, t), s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0075, .002, .002))); }
    const l = g.lin(R(48), .14, -1.12).map(z => c.deLado(z, calha(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('cromo', g.varre(l, Q.perfilBarra(.0045, .006, .002))); }
  B.friso(c, [[.945, .855], [.820, -.236], [-.276, -.925]], { y: .545, h: .023, e: .012 }); if (med) for (const [a, b] of [[.945, .855], [.820, -.236], [-.276, -.925]]) Q.faixa(c, { z0: a, z1: b, y: .556, perfil: [[-.004, .008], [-.004, .0135], [.004, .0135], [.004, .008]], mat: 'cromo', n: 24 });
  // ---------- traseira ----------
  Q.lente(c, { f: re, partes: [['ambarC', p => -1.607 - Q.voltaT(p)], ['re', p => Q.voltaT(p) + 1.917], ['vermelhoG', null]], divide: [p => Q.voltaT(p) + 1.607, p => Q.voltaT(p) + 1.917], canelas: 'y', passo: .0085, fundo: .035 });
  { const [m] = g.corta(c.inteiro, S, p => meio(p) + .0010); O.poe('plastico', g.afunda(m, -.008)); if (med) for (const l of g.bordas(m, v => v.c)) O.poe('preto', g.dobra(l, .012, .001)); }
  if (med) linha('cromo', .8245, -.62, .62, Q.perfilBarra(.0045, .005, .002), 40, 0, 1);
  Q.placas(c, [0, .478, c.deFrente(0, .53).p[2] + .046], [0, .762, c.deTras(0, .762).p[2] - .002], { nt: [0, .02, -1] });
  if (med) { const f = c.deTras(0, .880); O.poe('cromo', Pc.aponta(g.torno([[0, .006], [.012, .006], [.0155, .001], [.0155, -.002]], 18), f.p, f.n)); Q.escreve(c, 'SANTANA', .022, (x, y) => c.deTras(-.38 - x, .636 + y), { mat: 'cromo' }); Q.escreve(c, 'GLS', .022, (x, y) => c.deTras(.60 - x, .636 + y), { mat: 'cromo' }); }
  Q.porBaixo(c, EIXO, { z0: -2.20, z1: 2.06, x: .72, esc: [.42, .02] });
  const cab = { S, carro: 'santana', lat: -1.75, banco2: -1.09, prat: [-1.63, .945, .24, 0], giro: 1, largo: 1, arco: [-1.525, .328] }; B.dentroDeLonge({ ...c, O: { poe: (m, ...a) => O.poe(m, ...a.map(x => ({ ...x, V: x.V.map(v => ({ ...v, p: [v.p[0] * CAB.sx, v.p[1] + CAB.dy, v.p[2] + CAB.dz] })) }))) } }, cab);
  return { ...(fino ? encaixa(cab, CAB, [.885, 1.005, .6235]) : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(Q.rodaAco([1, .5, .2][nivel], { r: EIXO.r, aro: .186, larg: .165, furos: 5, fw: .058, fh: .0095, rm: .142 })).filter(x => x[1])), eixo: EIXO };
}
