// Strada Working 2001, cabine simples: montagem. A pele está em strada_forma.js, o que é comum aos carros de curvas em molde.js.
// Os contornos foram riscados em cima das fotos de fábrica e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as M from './molde.js'; import F, { EIXO, CORTES, CACAMBA, vao, fecha } from './strada_forma.js'; import { dentro } from './strada_dentro.js';
const { add, norm, mix, suave } = g, { poli, sim, lado, frontal, traseiro, visto } = M;
const vD = lado(poli([[-.095, 1.398], [.03, 1.408], [.170, 1.408], [.300, 1.392], [.400, 1.358], [.500, 1.308], [.612, 1.232], [.720, 1.140], [.808, 1.052], [.862, .984], [.872, .958], [.852, .946], [.780, .948], [.55, .958], [.30, .970], [-.095, .990], [-.118, 1.004], [-.130, 1.080], [-.140, 1.180], [-.128, 1.330], [-.118, 1.386]], .012));
const porta = lado(poli([[.945, 1.025], [.968, .945], [.990, .830], [1.006, .660], [.992, .500], [.962, .400], [.930, .388], [.45, .386], [-.150, .388], [-.166, .400], [-.166, .520], [-.176, .700], [-.200, .860], [-.216, .960], [-.216, 1.120], [-.206, 1.260], [-.190, 1.390], [-.180, 1.440], [.10, 1.470], [.34, 1.436], [.50, 1.352], [.70, 1.208], [.850, 1.085]], .010));
const brisa = frontal(poli(sim([[0, 1.030], [.30, 1.031], [.55, 1.036], [.650, 1.042], [.668, 1.056], [.650, 1.100], [.594, 1.226], [.520, 1.352], [.492, 1.392], [.455, 1.404], [.25, 1.409], [0, 1.410]]), .010), .1);
const vigia = traseiro(poli(sim([[0, 1.045], [.42, 1.045], [.500, 1.050], [.520, 1.072], [.508, 1.170], [.470, 1.300], [.440, 1.360], [.400, 1.376], [.2, 1.380], [0, 1.381]]), .012), -.18);
const xCapo = g.spline([1.00, 1.09, 1.39, 1.68, 1.86, 1.96, 2.2], [[.690], [.675], [.657], [.611], [.584], [.578], [.560]]);
const capo = p => p[2] < .9 || p[1] < .66 ? 1 : Math.max(p[2] < 1.93 ? Math.abs(p[0]) - xCapo(Math.min(2.15, Math.max(1.0, p[2])))[0] : p[1] > .772 ? -1 : Math.abs(p[0]) - .322 + (p[1] - .67) * .10, Math.min(p[1] - 1.018, 1.055 - p[2])); // desce até o para-choque em volta da grade
const farol = visto([.45, .25, .86], [[.306, .678, 2.126], [.332, .728, 2.112], [.352, .775, 2.080], [.440, .784, 2.045], [.529, .785, 1.997], [.625, .783, 1.909], [.676, .772, 1.828], [.696, .738, 1.799], [.708, .682, 1.790], [.640, .679, 1.950], [.490, .679, 2.085]], .008, 1, 2, 1.5);
const lant = visto([.62, .05, -.78], [[.658, .884, -2.129], [.690, .880, -2.080], [.700, .866, -2.030], [.724, .800, -1.984], [.741, .720, -1.958], [.752, .634, -1.935], [.733, .634, -2.066], [.630, .634, -2.130], [.645, .760, -2.132]], .006, 1, 2, -1.7);
const xT = y => mix(.622, .660, (y - .625) / .36), tampa = p => Math.max(p[2] + 2.02, Math.abs(p[0]) - xT(p[1])); // fresta da tampa
const FENDA = poli([[.052, .708], [.060, .744], [.226, .750], [.236, .742], [.226, .706], [.208, .698], [.062, .700]], .006), grade = frontal((x, y) => FENDA(Math.abs(x), y), 1.8);
const boca = frontal(poli(sim([[0, .452], [.385, .450], [.405, .436], [.385, .372], [0, .362]]), .006), 1.8);
const tanque = lado(poli([[-1.075, .858], [-1.245, .852], [-1.245, .728], [-1.072, .732]], .014)), tq = p => p[0] < 0 ? 1 : tanque(p);
const barriga = p => p[1] - mix(mix(.282, .300, suave(1.5, 1.9, p[2])), .392, suave(-1.55, -1.75, p[2])), forro = p => Math.max(vao(p) - .013, F.cheia(p, 0) + .012);
const bola = (x, y, r) => p => Math.hypot(Math.abs(p[0]) - x, p[1] - y) - r, BO = [bola(.405, .728, .043), bola(.530, .731, .046), bola(.638, .728, .028)], bolas = p => p[2] < 1.7 ? 1 : Math.min(...BO.map(f => f(p)));
const PRETO = 'casca';
export const C = { caixa: [[-1.0, .20, -2.36], [1.0, 1.58, 2.40]], cinta: .955, cintaF: 1.060, piso: .28, frenteI: 1.10, trasI: -.62, altoC: .83, choque: CORTES.choque, barriga, portasZ: [-.16, .93], semForro: p => CACAMBA.z1 - .015 - p[2],
  vidros: [{ f: brisa, mat: 'vidroF', beira: [.0125, .0050], folga: .004 }, { f: vigia, beira: [.0125, .0050] }, { f: vD, lado: 1, beira: [.0105, .0042], pilares: [p => Math.max(.715 - p[2], p[2] - .738)] }],
  portas: [[porta], [tampa, .0030], [tq, .0022], [capo]], luzes: [farol, lant], furos: [grade], furosC: [boca], linhas: [forro, p => p[2] > -1.98 || p[1] > .8 ? 1 : Math.abs(p[1] - .728) - .037, bolas], partes: [[forro, PRETO]],
  faixas: [p => Math.abs(p[0]) < .55 ? 1 : (p[1] - .800) / 4, p => p[2] < 1.2 || p[1] < .66 ? 1 : (Math.abs(p[0]) - .262 - (2.10 - p[2]) * .24) / 3, p => p[2] > -2.0 || Math.abs(p[0]) > .64 ? 1 : Math.max(p[1] - .915, .655 - p[1], Math.abs(p[0]) - .592) / 2] };
export const MATERIAIS = { ...M.MATERIAIS, casca: [0x222427, .60, 0, 0, 0], tecido: [0x4a4f58, .95, 0, 0, 17], tecidoE: [0x2e3136, .95, 0, 0, 17], tampo: [0x55585d, .72, 0, 0, 19], plasticoP: [0x3a3d42, .62, 0, 0, 19], plasticoC: [0x484b50, .68, 0, 0, 19], painel: [0x303237, .7, 0, 0, 0], tapete: [0x232425, 1, 0, 0, 18], roda: [0xb2b6b9, .34, .45, .4, 6], vermelhoG: [0x8e0a0c, .16, 0, .4, 3], vermelhoE: [0x9a1210, .22, 0, .4, 0], farolG: [0xc9cdd0, .16, .94, 0, 4] };
export const ALIVIO = M.ALIVIO;
export function carro(nivel = 0) {
  const O = new Pc.Obra(), X = M.ferramentas(F, C), c = M.carroceria(O, F, C, nivel, X), { med, fino, R, S } = c, { deLado, deFrente, deTras, deCima } = X;
  // farol liso: dois refletores redondos e o pisca na ponta, em caixa espelhada
  M.farol(O, c, farol, { miolo: bolas, dir: [.25, .03, 1], fundo: .050, passo: .03, onda: .015, moldura: 'cromoE', lampada: .010 });
  // lanterna vermelha com uma faixa transparente no meio: aro da ré e pisca
  const faixa = p => Math.max(Math.abs(p[1] - .728) - .037, p[2] + 1.985, lant(p) + .010), aroR = p => Math.max(faixa(p), Math.abs(Math.hypot(p[1] - .728, (p[2] + 2.093) * 1.1) - .031) - .0035);
  M.lanterna(O, c, lant, { partes: [[p => -.006 - lant(p), 'preto', .001], [aroR, 'moldura', .003], [faixa, 're', .008]], eixo: [0, 1, 0], passo: .0070, onda: .14, borda: .0036 });
  M.grade(O, c, grade, { ys: med ? [.714, .732] : [], w: .222, perfil: [[-.0040, -.030], [-.0042, -.008], [.0030, -.008], [.0042, -.012], [.0042, -.030]], fundo: .034, moldura: .0035 });
  { const q = deFrente(0, .724); if (med) M.emblema(O, add(q.p, q.n, .0045), q.n, .60, R, 'preto'); }
  M.grade(O, c, boca, { ys: med ? [.385, .407, .429] : [], w: .385, casca: 1, fundo: .040, moldura: 0, mat: 'preto' });
  if (med) { // friso preto que sobe a coluna e corre o teto
    const P = [[.690, 1.050, .925], [.650, 1.150, .760], [.600, 1.262, .570], [.560, 1.345, .420], [.535, 1.400, .280], [.528, 1.430, .10], [.520, 1.430, -.08], [.505, 1.410, -.235]];
    for (const s of [1, -1]) { const G = g.curva(P), l = g.lin(R(80)).map(t => { const p = G(t), a = S.raio([s * (p[0] + .3), p[1] + .3, p[2]], [-s * .7071, -.7071, 0]); return { p: a.p, n: a.n }; }); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, [[-.0050, -.004], [-.0050, .0025], [-.0028, .0045], [.0028, .0045], [.0050, .0025], [.0050, -.004]])); }
    M.macaneta(O, c, -.085, .868, { w: .058, h: .019, mat: 'plastico', chave: [-.050, -.062] });
    // parafusos dos alargadores
    for (const s of [1, -1]) for (const [a, r, n] of [[F.P.arcos.d, .425, 7], [F.P.arcos.t, .394, 7]]) for (let i = 0; i < n; i++) { const t = mix(.30, Math.PI - .30, i / (n - 1)), q = deLado(a.z + Math.cos(t) * r, a.y + .012 + Math.sin(t) * r, s); if (q && fino) O.poe('fundo', Pc.aponta(g.torno([[0, .0012], [.0055, .0012], [.0075, 0], [.0075, -.002]], 12), q.p, q.n)); }
    // rasgo entre as duas partes do para-choque
    O.poe('fundo', g.varre(g.lin(R(60), -.700, .700).map(x => { const a = deFrente(x, .566); return { p: a.p, n: a.n }; }), [[-.0042, -.003], [-.0042, .0022], [.0042, .0022], [.0042, -.003]]), g.varre(g.lin(R(40), -.68, .68).map(x => { const a = deTras(x, .522); return { p: a.p, n: a.n }; }), [[-.0036, -.003], [-.0036, .0022], [.0036, .0022], [.0036, -.003]]));
    // borda da caçamba: capa preta com ganchos, e a peça de aletas que encosta na cabine
    const yb = z => F.capo(z) + .004; for (const s of [1, -1]) { const l = g.lin(R(40), -.600, -2.110).map(z => ({ p: [s * (.704 - fecha(z)), yb(z), z], n: [0, 1, 0] })); O.poe(PRETO, g.varre(s > 0 ? l : l.reverse(), g.retR(.036, .012, .006, 3))); for (let i = 0; i < 6; i++) { const z = mix(-.70, -2.02, i / 5); O.poe('plastico', Pc.tubo([[-.040, .008], [-.022, .026], [.022, .026], [.040, .008]].map(([a, b]) => [s * (.704 - fecha(z)), yb(z) + b, z + a]), .006, { n: 8, m: 8 })); }
      const T = [[-.560, .985], [-.640, 1.000], [-.560, 1.022], [-.500, 1.070], [-.462, 1.130], [-.436, 1.195], [-.405, 1.200], [-.360, 1.170], [-.330, 1.080], [-.318, .985]], K = g.curva([...T, T[0]]), pt = g.lin(R(60)).slice(0, -1).map(t => K(t)), xf = y => mix(.752, .686, suave(.96, 1.20, y)), an = (e, k) => pt.map(([z, y]) => { const cz = -.44, cy = 1.05; return [s * (xf(y) + e), cy + (y - cy) * k, cz + (z - cz) * k]; });
      O.poe(PRETO, M.aneis([an(-.085, 1), an(-.004, 1), an(.004, .975), an(.005, .6), an(.005, .02)], p => [s, (p[1] - 1.05) * 4, (p[2] + .44) * 4])); for (let i = 0; i < 5; i++) { const y = 1.028 + i * .030, z = -.420 + i * .004, w = .062 - i * .009; O.poe('fundo', g.poe(g.bloco(.0012, .0060, w, .001, 1), g.M4([s * (xf(y) + .0056), y, z], [.35, 0, 0]))); } }
    O.poe(PRETO, g.varre(g.lin(R(30), -.630, .630).map(x => ({ p: [x, yb(-2.13) - .010, -2.128 + .04 * x * x], n: [0, 1, 0] })), g.retR(.031, .018, .006, 3)));
    // grade que protege o vidro de trás e as alças do teto
    const zg = y => F.vigia(y) - .045; for (const x of [-.24, 0, .24]) O.poe('preto', Pc.tubo([1.012, 1.13, 1.25, 1.385].map(y => [x, y, zg(y)]), .0075, { n: 12, m: 8 })); O.poe('preto', Pc.tubo([[-.55, 1.030, zg(1.03) + .02], [-.3, 1.030, zg(1.03)], [.3, 1.030, zg(1.03)], [.55, 1.030, zg(1.03) + .02]], .010, { n: 12, m: 8 }), Pc.tubo([[-.455, 1.345, zg(1.345) + .02], [-.25, 1.345, zg(1.345)], [.25, 1.345, zg(1.345)], [.455, 1.345, zg(1.345) + .02]], .009, { n: 12, m: 8 }));
    for (const s of [1, -1]) O.poe('preto', Pc.tubo([[s * .560, 1.000, -.480], [s * .530, 1.150, -.450], [s * .485, 1.300, -.395], [s * .458, 1.420, -.330]], .015, { n: 16, m: 10 }));
    { const y = x => deCima(x, -.22).p[1]; O.poe('preto', Pc.tubo([-.44, -.22, 0, .22, .44].map(x => [x, y(x) + .016, -.245 + .04 * x * x]), .012, { n: 24, m: 10, a: .010, b: .018 })); for (const s of [1, -1]) O.poe('preto', Pc.tubo([[s * .455, y(.45) - .006, -.130], [s * .457, y(.45) + .062, -.160], [s * .458, y(.45) + .086, -.205], [s * .457, y(.45) + .062, -.252], [s * .455, y(.45) - .010, -.285]], .0105, { n: 26, m: 10 })); }
    { const q = deCima(0, .30); O.poe('preto', Pc.tubo([add(q.p, q.n, .004), add(q.p, [0, .20, -.30]), add(q.p, [0, .30, -.47])], .0022, { n: 6, m: 6 }), Pc.aponta(g.torno([[0, .022], [.007, .020], [.013, .004], [.013, -.004]], 14), q.p, q.n)); }
    // fundo da caçamba nervurado e chapa da frente
    for (let i = -6; i <= 6; i++) O.poe('plastico', M.cx(med, .020, .005, .770, [i * .078, CACAMBA.y + .003, -1.300], [0, 0, 0], .004)); for (let i = -4; i <= 4; i++) O.poe('plastico', M.cx(med, .024, .165, .005, [i * .130, .775, CACAMBA.z1 - .002], [0, 0, 0], .004)); for (const s of [1, -1]) for (const z of [-.62, -.74, -1.86, -1.98]) O.poe('plastico', M.cx(med, .005, .165, .022, [s * (CACAMBA.x - .002), .775, z], [0, 0, 0], .004));
    // tampa: puxador preto no meio, nome, estribo do para-choque
    { const h = deTras(.018, .948); O.poe('preto', Pc.aponta(g.bloco(.0030, .030, .066, .005, fino ? 4 : 2), add(h.p, h.n, .001), h.n)).poe('plastico', Pc.aponta(g.bloco(.006, .012, .050, .005, fino ? 4 : 2), add(add(h.p, h.n, .004), [0, .010, 0]), h.n)); }
    if (fino) M.escreve(O, 'STRADA', .0200, .0040, (x, y) => deTras(-.415 - x, .955 + y), 'cromo', .0018, .95, 1.30, .22);
    for (const s of [1, -1]) O.poe('plastico', M.cx(med, .240, .020, .055, [s * .430, .385, -2.200], [0, 0, 0], .010)).poe('cromoE', M.cx(med, .150, .002, .042, [s * .430, .406, -2.203], [0, 0, 0], .001)); O.poe('fundo', M.cx(med, .50, .02, .05, [0, .375, -2.14]));
    for (const s of [1, -1]) O.poe('preto', Pc.aponta(g.bloco(.0040, .0045, .010, .003, 2), deCima(s * .235, 1.32).p, [0, 1, .3])); // bicos do lavador
    M.retrovisor(O, c, { co: [[.800, .972], [.812, .958], [.870, .952], [.940, .955], [.966, .972], [.972, 1.012], [.960, 1.044], [.920, 1.060], [.850, 1.060], [.812, 1.050], [.798, 1.020]], zT: .700, esp: .085, vira: .16, pe: [.770, .990], braco: [.026, .024], mat: 'plastico' });
    M.limpadores(O, c, [[.090, -.520], [.560, .02]], 1.048);
  }
  M.caixasDeRoda(O, c, { x: .46, zl: [-2.05, 1.95] }); M.eixos(O, EIXO); M.escape(O, c, -.44, .270, -2.10, .018); M.placas(O, c, .520, .500, { inF: .05, inT: .02 });
  if (med) O.poe('fundo', M.cx(med, .52, .02, 1.60, [0, .285, .10]), M.cx(med, .42, .09, .30, [0, .31, 1.42]), M.cx(med, .52, .06, .70, [0, .440, -1.35]), M.cx(med, .30, .07, .26, [0, .33, -1.80]));
  const k = [1, .5, .2][nivel], roda = M.roda(k, { r: EIXO.r, aro: .172, larg: .165, flanco: .92, perfil: [[.177, -.004], [.172, .001], [.166, -.004], [.158, -.014], [.148, -.018], [.120, -.010], [.100, -.010], [.090, -.020], [.080, -.030], [.056, -.032], [.048, -.026], [.030, -.026]], furo: (r, a) => { const n = 8, t = ((a / 6.28319 * n % 1) + 1) % 1 - .5, x = Math.abs(t / n * 6.28319 * r), y = Math.abs(r - .130); return Math.hypot(Math.max(0, x - .0130 - (r - .130) * .25), Math.max(0, y - .0050)) - .0095; },
    centro: [['preto', [[.0305, -.028], [.0305, -.016], [.024, -.012], [0, -.012]]]], extra: (Q, h) => M.parafusos(Q, h, 4, .049, -.028, .0095, 'cromoR', .785) });
  const o = { corpo: O.malhas(), roda, eixo: EIXO }; return nivel ? o : { ...o, ...dentro(F, C, X) };
}
