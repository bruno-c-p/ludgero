// Passat GTS Pointer 1.8 de 1987, duas portas: riscado em cinco fotos (uma de lado, três de frente e uma de trás). Pele em passat_forma.js; painel do Gol (bx_dentro.js) encaixado nesta cabine.
import * as g from './geo.js'; import * as Q from './quadrado.js'; import * as B from './bx.js'; import * as Pc from './pecas.js'; import { encaixa } from './bx_dentro.js'; import { fn } from './quadrado_forma.js'; import { S, EIXO, ARCO, CAIXA, PAR } from './passat_forma.js';
const { add, norm, mix, suave } = g;
// ---------- vidros, portas, tampa ----------
const vP = Q.lado([[-.322, .928], [.612, .928], [.622, .936], [.576, .986], [.276, 1.246], [.222, 1.286], [.150, 1.301], [-.312, 1.300], [-.326, 1.286], [-.328, 1.12]], .012);
const vL = Q.lado([[-.372, .930], [-1.255, .927], [-1.275, .934], [-1.392, 1.018], [-1.390, 1.034], [-.985, 1.232], [-.830, 1.300], [-.795, 1.305], [-.394, 1.303], [-.382, 1.290], [-.376, 1.12]], .010);
const porta = Q.lado([[.690, .922], [.738, .852], [.762, .772], [.761, .664], [.754, .476], [.726, .354], [-.318, .354], [-.345, .440], [-.362, .530], [-.379, .709], [-.376, .843], [-.345, .914], [-.358, 1.328], [.10, 1.326], [.20, 1.302], [.30, 1.252], [.605, .990]], .012);
const brisa = Q.deFace(Q.sim([[0, .962], [.30, .961], [.590, .952], [.652, .946], [.667, .958], [.528, 1.304], [.505, 1.318], [.404, 1.323], [0, 1.326]]), .020, .10);
const vigia = Q.deFace(Q.sim([[0, 1.044], [.40, 1.040], [.555, 1.034], [.570, 1.046], [.470, 1.316], [.450, 1.330], [.38, 1.340], [0, 1.345]]), .018, -.95);
const beiraT = fn([[-2.06, .800], [-2.045, .828], [-2.020, .868], [-1.985, .892], [-1.835, .958], [-1.673, 1.026], [-1.400, 1.146], [-1.045, 1.302]]); // a tampa começa logo abaixo da quina e leva junto o vidro e a coluna
const tampa = p => p[2] > -.9 ? 1 : Math.max(p[2] + 1.062, .755 - p[1], Math.abs(p[0]) < .45 ? -1 : p[2] < -2.05 ? -.01 : beiraT(p[2]) - p[1]);
const capoP = g.poli([[-.655, .770], [-.645, 1.598], [-.636, 1.907], [-.636, 2.4], [.636, 2.4], [.636, 1.907], [.645, 1.598], [.655, .770]], .02);
const topoP = fn([[-.80, .738], [-.72, .748], [-.70, .752], [-.51, .763], [-.33, .770], [0, .775], [.33, .770], [.51, .763], [.70, .752], [.72, .748], [.80, .738]]), capo = p => Math.max(capoP(p[0], p[2]), topoP(p[0]) + .0045 - p[1]);
// ---------- máscara preta da frente ----------
const mascP = Q.naQuina([[-2.4, .578], [-1.110, .578], [-1.080, .588], [-1.078, .610], [-1.140, .740], [-1.150, .80], [-2.4, .80]], .008, 1.6), mascara = p => Math.max(mascP(p), p[1] - topoP(p[0])); // em cima acompanha a beira do capô
const par = (a, b) => Q.naQuina([[a, .607], [b, .607], [b, .726], [a, .726]], .003, 1.6), far1 = par(-1.216, -1.402), far2 = par(-1.420, -1.612), pisca = Q.naQuina([[-1.184, .722], [-1.137, .722], [-1.085, .610], [-1.088, .606], [-1.180, .606]], .004, 1.6);
const gradeF = Q.deFace(Q.sim([[0, .597], [.326, .597], [.330, .602], [.330, .744], [.326, .749], [0, .752]]), .003, 1.6);
// ---------- traseira: faixa preta de fora a fora com as lanternas e a placa ----------
const preta = Q.naQuina([[-1.250, .598], [-1.288, .742], [-1.300, .748], [-1.42, .743], [-1.72, .738], [-2.4, .738], [-2.4, .598]], .003, -1.8), lant = Q.naQuina([[-1.258, .604], [-1.291, .718], [-1.300, .722], [-1.42, .709], [-1.72, .704], [-1.845, .704], [-1.765, .608], [-1.67, .606]], .003, -1.8), claro = p => Q.voltaT(p) + 1.745 - (.704 - p[1]) * .80;
const tanque = Q.lado([[-1.615, .690], [-1.500, .690], [-1.500, .815], [-1.615, .815]], .014, -1), bocal = p => p[0] > 0 ? 1 : tanque(p);
// ---------- plásticos ----------
const PARA = Q.quinas([[.126, -.034], [.126, -.002], [.122, .012], [.110, .022], [.092, .027, 1], [.0905, .0235, 1], [.0855, .0235, 1], [.084, .028, 1], [.030, .032], [.026, .0295, 1], [-.010, .030], [-.080, .022], [-.118, .008], [-.134, -.008], [-.138, -.040]]), FIO = [[.0855, .018], [.0855, .0262], [.0905, .0262], [.0905, .018]];
const PARAT = PARA.map(([h, d]) => [h < 0 ? h * .45 : h, d]); // atrás a saia é mais curta
const barriga = p => p[1] - mix(mix(.278, .335, suave(1.50, 1.75, p[2])), .376, suave(-1.50, -1.62, p[2])), frio = p => p[1] < .925 ? p[2] - .735 : p[2] + .231 * p[0] ** 2 - .765;
const vinco = fn(PAR.vinco), goteira = fn([[.13, 1.318], [0, 1.332], [-.30, 1.336], [-.80, 1.334], [-1.03, 1.322]]);
const janela = Q.lado([[.560, .940], [.572, .884], [-1.268, .882], [-1.420, 1.012], [-1.402, 1.040], [-1.30, .950]], .008, 0), soleira = p => Math.abs(p[0]) < .55 ? 1 : Math.max(p[1] - .343, Math.abs(p[2]) - 1.05);
const CAB = { sx: 1.02, dy: .010, dz: .055 };
export const MATERIAIS = { ambarC: [0xf08c14, .14, 0, 1, 4], fioV: [0xb3221c, .5, 0, 0, 0], consoleC: [0x2c2d30, .7, 0, 0, 19], tecidoC: [0x3b3d42, .95, 0, 0, 17], tecidoF: [0x55585e, .95, 0, 0, 17] };
export const ALIVIO = { solta: 1, roda: [.0011, .0042], erro: [.0006, .0030, .0110], peso: [.05, .45, .012], lisa: { pintura: .6 } };
// roda de liga do GTS: dois aros ligados por seis pares de raios paralelos, miolo fundo e escuro
function liga(k) {
  const r = EIXO.r, aro = .184, larg = .165, h = larg / 2, base = Pc.roda({ r, aro, larg, k: Math.max(k, .3), calota: 0, flanco: (r - aro) / .132 }); if (k < .3) return { pneu: Pc.roda({ r, aro, larg, k, calota: 0, flanco: (r - aro) / .132 }).pneu, roda: g.torno([[aro, h - .006], [aro - .020, h - .010], [aro - .024, h - .050], [.095, h - .050], [.093, h - .008], [.070, h - .008], [.066, h - .034], [0, h - .034]], 18) };
  const N = Math.max(24, Math.round(108 * k)), pf = [[aro + .010, h - .012], [aro + .0125, h - .006], [aro + .009, h - .002], [aro, h - .003], [aro - .014, h - .005], [aro - .021, h - .009], [.112, h - .010], [.097, h - .009], [.092, h - .005], [.074, h - .005], [.070, h - .009], [.067, h - .036]], D = (u, v) => { const j = Math.max(0, Math.min(pf.length - 2, Math.floor(v * (pf.length - 1)))), w = v * (pf.length - 1) - j, R = mix(pf[j][0], pf[j + 1][0], w), x = mix(pf[j][1], pf[j + 1][1], w), t = u * Math.PI * 2; return [x, Math.cos(t) * R, Math.sin(t) * R]; };
  const furo = p => { const R = Math.hypot(p[1], p[2]), s = Math.PI / 3; let a = Math.atan2(p[2], p[1]) + .22; a -= Math.round(a / s) * s; const v = Math.abs(R * Math.sin(a)); return Math.max(R - (aro - .020), .0945 - R, .0058 - Math.abs(v - .0365)); };
  let d = g.grade(D, N, (pf.length - 1) * (k > .6 ? 2 : 1), -1); d = g.refina(d, D, (p, _, l) => l > .0045 / Math.max(k, .5) && Math.abs(furo(p)) < l * .6, k > .6 ? 3 : 2, -1); d = g.corta(d, D, furo, -1)[1];
  const ab = g.bordas(d, v => v.c).map(l => g.dobra(l, .018, .0012)), tras = g.torno([[aro - .014, h - .012], [aro - .018, h - .058], [.03, h - .060]], N, { quebra: 30 }), miolo = g.torno([[.069, h - .030], [.044, h - .032], [.040, h - .020], [.018, h - .018], [0, h - .018]], N, { quebra: 40 });
  return { pneu: base.pneu, roda: g.junta(d, ...ab), fundo: tras, preto: miolo };
}
export function carro(nivel = 0) {
  const vid = (f, mat, frita, w, o = {}) => ({ f, mat, frita, borr: [w, .0055, 0], ...o });
  const c = Q.obra({ S, caixa: CAIXA, arcos: ARCO, cintura: .918, vincoMeio: .012, fundoZ: -1.72, frio, barriga, tinta: [{ f: janela, mat: 'plastico' }, { f: soleira, mat: 'plastico' }], linhas: [janela, soleira, far1, far2], vincos: [p => Math.abs(p[0]) < .6 || p[1] < .3 ? 1 : Math.min(...ARCO.map(a => Math.abs(Math.hypot(p[2] - a.z, p[1] - a.y) - a.r - .066))) - .018, p => Math.abs(p[0]) < .6 ? 1 : Math.abs(p[1] - vinco(p[2])) - .012, p => p[2] < 1.75 ? 1 : Math.abs(p[1] - .780) - .014],
    furos: [mascara, preta], portas: [porta, capo, tampa, Object.assign(bocal, { vao: .0012 })], vidros: [vid(brisa, 'vidroF', .018, .0105), vid(vigia, 'vidroG', .016, .0110), vid(vP, 'vidroG', .010, .0100), vid(vL, 'vidroG', .010, .0130)] }, nivel), { O, med, fino, R } = c;
  const chapa = (f, buracos, mat, fundo) => { let [m] = g.corta(c.inteiro, S, p => f(p) + .0010); for (const b of buracos) m = g.corta(m, S, b)[1]; O.poe(mat, g.afunda(m, -fundo)); if (med) for (const l of g.bordas(m, v => v.c)) O.poe(mat, g.dobra(Q.desce(l, -fundo), .010, .0012)); };
  const linha = (mat, y, x0, x1, pf, n = 48, tras = 0, e = 0) => { const l = g.lin(R(n), x0, x1).map(x => { const Y = typeof y === 'function' ? y(x) : y, h = tras ? c.deTras(x, Y) : c.deFrente(x, Y); return h && { p: add(h.p, h.n, e), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean); if (tras) l.reverse(); O.poe(mat, g.varre(l, pf)); };
  // ---------- frente ----------
  chapa(mascara, [far1, far2, pisca, gradeF], 'plastico', .0035);
  Q.farol(c, { f: far1, cx: .606, cy: .667, larg: .100, alt: .066, fundo: .048, moldura: 'plastico', lamp: .6 }); Q.farol(c, { f: far2, cx: .427, cy: .667, larg: .100, alt: .066, fundo: .048, moldura: 'plastico', lamp: .6 });
  Q.lente(c, { f: pisca, partes: [['ambarC', null]], canelas: 'x', passo: .009, alto: .001 });
  Q.grade(c, { f: gradeF, ys: [.609, .626, .643, .660, .677, .694, .711, .728, .742], x: .3275, em: [], aro: null, h: .0050, incl: .7 }); if (med) { const e = c.deFrente(0, .672); Q.emblema(c, add(e.p, e.n, .001), e.n, 1.0); Q.escreve(c, '1.8', .026, (x, y) => c.deFrente(-.275 + x, .653 + y), { mat: 'cromo', gros: .2 }); linha('cromo', x => topoP(x) - .001, -.70, .70, Q.perfilBarra(.0030, .004, .0012)); }
  B.choque(c, 1, 1.560, { y: .430, perfil: PARA, e: .014, zc: 1.20 }); B.choque(c, -1, -1.555, { y: .430, perfil: PARAT, e: .014, zc: 1.20 });
  if (med) { B.choque(c, 1, 1.562, { y: .430, perfil: FIO, e: .014, zc: 1.20, mat: 'fioV' }); B.choque(c, -1, -1.557, { y: .430, perfil: FIO, e: .014, zc: 1.20, mat: 'fioV' });
    const naBarra = (s0, s1, pf, mat, y, e) => { const l = g.lin(R(10), s0, s1).map(x => { const h = c.deFrente(x, .47); return h && { p: add([x, y, h.p[2]], norm([h.n[0], 0, h.n[2]]), e), n: norm([h.n[0], 0, h.n[2]]) }; }).filter(Boolean); O.poe(mat, g.varre(l, pf)); };
    for (const s of [1, -1]) { const a = Math.min(s * .425, s * .615), b = Math.max(s * .425, s * .615); naBarra(a, b, Q.perfilBarra(.030, .0385, .002), 'preto', .380, 0); naBarra(a + .005, b - .005, Q.perfilBarra(.025, .0405, .003), 'ambarC', .380, 0); }
    for (const y of [.358, .374, .390, .406]) naBarra(-.415, .415, [[-.0045, -.010], [-.0045, .0052], [.0045, .0062], [.0045, -.010]], 'fundo', y, .036); }
  Q.retrovisor(c, { em: [.822, .996, .520], base: [.950, .560], w: .080, h: .050, f: .038, r: .014 }); Q.macaneta(c, -.215, .830, { l: .068, chave: -.095, alto: .012 });
  Q.palhetas(c, B.PALHETAS.map(([a, b, y0, y1]) => [a * 1.0, b * 1.0, y0 + .022, y1 + .022]));
  // ---------- lado ----------
  const T = [[.945, .762], [.734, -.346], [-.378, -.905]]; B.friso(c, T, { y: .505, h: .038, e: .012 });
  if (med) { for (const y of [.447, .428, .409, .390]) for (const [a, b] of [[.918, .752], [.724, -.330], [-.362, -.872]]) Q.faixa(c, { z0: a, z1: b, y, perfil: [[-.0052, -.002], [-.0052, .0008], [.0052, .0008], [.0052, -.002]], mat: 'plastico', n: 5 });
    for (const s of [1, -1]) { let l = g.lin(R(10)).map(t => c.deLado(mix(.282, .254, t), mix(.930, 1.250, t), s)).filter(Boolean); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0080, .002, .002)));
      l = g.lin(R(40), .13, -1.03).map(z => c.deLado(z, goteira(z), s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0060, .007, .002)));
      l = g.lin(R(20), -1.06, -1.665).map(z => c.deLado(z, beiraT(z) - .010, s)).filter(Boolean); if (s > 0) l.reverse(); O.poe('preto', g.varre(l, Q.perfilBarra(.0055, .005, .002))); } }
  // ---------- traseira ----------
  chapa(preta, [lant], 'plastico', .0030);
  Q.lente(c, { f: lant, partes: [['re', claro], ['ambarC', p => .657 - p[1]], ['vermelhoG', null]], canelas: 'y', passo: .0080, fundo: .035 });
  Q.placas(c, [0, .440, c.deFrente(0, .47).p[2] + .046], [0, .664, c.deTras(0, .664).p[2] - .002], { nt: [0, .02, -1] });
  if (med) { const f = c.deTras(0, .800); O.poe('cromo', Pc.aponta(g.torno([[0, .006], [.012, .006], [.0155, .001], [.0155, -.002]], 18), f.p, f.n)); Q.escreve(c, 'PASSAT', .024, (x, y) => c.deTras(-.40 - x, .775 + y), { mat: 'preto' }); Q.escreve(c, 'GTS 1.8', .022, (x, y) => c.deTras(.62 - x, .775 + y), { mat: 'preto' }); }
  Q.porBaixo(c, EIXO, { z0: -2.08, z1: 1.90, x: .70, esc: [.40, .02] });
  const cab = { S, carro: 'passat', lat: -1.45, banco2: -.86, prat: [-1.46, .925, .27, .02], giro: 1, arco: [ARCO[1].z - CAB.dz, ARCO[1].y - CAB.dy] }; B.dentroDeLonge({ ...c, O: { poe: (m, ...a) => O.poe(m, ...a.map(x => ({ ...x, V: x.V.map(v => ({ ...v, p: [v.p[0] * CAB.sx, v.p[1] + CAB.dy, v.p[2] + CAB.dz] })) }))) } }, cab);
  const den = fino ? encaixa(cab, CAB, [.822, .996, .4815]) : {}; if (fino) { // forro do canto dos pés, entre a porta e a parede do motor
    const P = [1, -1].map(s => { const m = g.grade((u, v) => { const z = mix(.625, .775, u), y = mix(.29, .895, v), h = c.deLado(z, y, s); return [s * ((h ? Math.abs(h.p[0]) : .74) - .030), y, z]; }, 6, 10); return { V: m.V.map(v => ({ ...v, n: [-s, 0, 0] })), T: m.T }; }); den.interior.tapete = g.junta(...[den.interior.tapete].filter(Boolean), ...P.map(m => ({ V: [...m.V, ...m.V], T: [...m.T, ...m.T.map((_, i) => m.V.length + m.T[i - i % 3 + 2 - i % 3])] }))); }
  return { ...den, corpo: O.malhas(), roda: Object.fromEntries(Object.entries(liga([1, .5, .2][nivel])).filter(x => x[1])), eixo: EIXO };
}
