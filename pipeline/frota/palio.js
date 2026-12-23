// Palio EDX 1.0 (1996 a 2000), cinco portas: montagem. A pele está em palio_forma.js, o que é comum aos carros de curvas em molde.js.
// Os contornos foram riscados em cima das fotos de fábrica e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as M from './molde.js'; import F, { EIXO, CORTES } from './palio_forma.js'; import { dentro } from './palio_dentro.js';
const { add, norm, mix, suave } = g, { poli, sim, lado, frontal, traseiro, visto } = M;
const vD = lado(poli([[-.392, 1.396], [-.196, 1.391], [-.090, 1.376], [-.020, 1.350], [.135, 1.264], [.328, 1.129], [.480, 1.012], [.565, .950], [.592, .928], [.570, .920], [.450, .930], [.05, .946], [-.262, .959], [-.284, .966], [-.300, 1.030], [-.344, 1.170], [-.384, 1.330]], .012));
const vT = lado(poli([[-.520, 1.390], [-.79, 1.386], [-.945, 1.376], [-.998, 1.352], [-1.058, 1.283], [-1.132, 1.122], [-1.166, 1.036], [-1.168, 1.004], [-1.140, .992], [-.81, .981], [-.455, .965], [-.440, .974], [-.452, 1.040], [-.486, 1.167], [-.512, 1.330]], .014));
const porta = lado(poli([[.606, 1.030], [.622, .940], [.648, .860], [.660, .740], [.666, .600], [.656, .450], [.640, .384], [.610, .374], [.25, .370], [-.285, .364], [-.312, .374], [-.302, .470], [-.292, .580], [-.302, .755], [-.352, .940], [-.420, 1.180], [-.470, 1.340], [-.498, 1.440], [-.20, 1.470], [.06, 1.436], [.20, 1.345], [.40, 1.200], [.560, 1.085]], .010));
const portaT = lado(poli([[-.324, .360], [-.62, .357], [-.900, .354], [-.925, .366], [-.962, .485], [-1.030, .600], [-1.153, .735], [-1.249, .855], [-1.281, .940], [-1.278, 1.040], [-1.204, 1.214], [-1.086, 1.358], [-1.020, 1.420], [-.90, 1.470], [-.503, 1.470], [-.503, 1.440], [-.476, 1.340], [-.426, 1.180], [-.358, .940], [-.308, .755], [-.298, .580], [-.308, .470]], .010));
const brisaF = frontal(poli(sim([[0, 1.050], [.30, 1.048], [.55, 1.043], [.640, 1.044], [.660, 1.056], [.645, 1.100], [.592, 1.226], [.528, 1.352], [.506, 1.392], [.470, 1.408], [.25, 1.416], [0, 1.418]]), .010), -.05);
const brisa = p => Math.max(brisaF(p), F.brisa(p[1]) - .060 - F.zc(p)); // só o que está no plano do para-brisa, não a lateral da coluna
const vigia = traseiro(poli(sim([[0, .996], [.30, .990], [.510, .980], [.545, .986], [.600, 1.014], [.655, 1.044], [.660, 1.062], [.640, 1.120], [.598, 1.226], [.540, 1.340], [.520, 1.376], [.490, 1.390], [.25, 1.399], [0, 1.402]]), .008), -1.2);
const xT = g.spline([.66, .75, .835, .92, .985, 1.05], [[.611], [.600], [.578], [.550], [.520], [.49]]), tampa = p => Math.max(p[2] + 1.40, Math.abs(p[0]) - xT(Math.min(1.05, Math.max(.66, p[1])))[0], p[1] - 1.04);
const xCapo = g.spline([.62, .70, 1.05, 1.38, 1.58, 1.68, 1.9], [[.652], [.655], [.664], [.664], [.641], [.632], [.62]]);
const capo = p => p[2] < .5 ? 1 : Math.max(p[2] < 1.66 ? Math.abs(p[0]) - xCapo(Math.min(1.85, Math.max(.62, p[2])))[0] : Math.min(.750 - p[1], Math.abs(p[0]) - .345), .7185 - p[1], Math.min(p[1] - 1.028, .690 - p[2]));
const luz = visto([.42, .10, .90], [[.303, .715, 1.807], [.338, .744, 1.755], [.450, .763, 1.710], [.620, .769, 1.680], [.680, .762, 1.634], [.710, .738, 1.583], [.722, .692, 1.552], [.717, .652, 1.580], [.650, .650, 1.765], [.500, .650, 1.805], [.408, .654, 1.812], [.330, .690, 1.820]], .006, 1, 2, 1.3), xb = p => Math.abs(p[0]) - mix(.655, .631, (p[1] - .655) / .113);
const farol = p => Math.max(luz(p), xb(p) + .0015), pisca = p => Math.max(luz(p), .0015 - xb(p));
const lant = visto([.55, .12, -.82], [[.668, 1.044, -1.587], [.704, .960, -1.646], [.731, .860, -1.662], [.745, .740, -1.657], [.747, .655, -1.660], [.618, .655, -1.757], [.603, .750, -1.764], [.583, .835, -1.766], [.555, .920, -1.754], [.530, .972, -1.738], [.592, 1.004, -1.680]], .005, 1, 2, -1.4);
const FENDA = poli(sim([[0, .676], [.245, .674], [.262, .668], [.330, .622], [.322, .612], [0, .612]]), .004), grade = frontal(FENDA, 1.6), boca = frontal(poli(sim([[0, .425], [.330, .425], [.372, .410], [.360, .345], [0, .338]]), .008), 1.6);
const tanque = p => p[0] > 0 ? 1 : Math.hypot((p[2] + 1.424) * 1.02, p[1] - .843) - .055;
const barriga = p => p[1] - mix(mix(.258, .300, suave(1.2, 1.5, p[2])), .375, suave(-1.45, -1.62, p[2]));
export const C = { caixa: [[-.98, .16, -2.06], [.98, 1.60, 2.05]], cinta: .950, cintaF: 1.070, piso: .27, frenteI: .74, trasI: -1.95, altoC: .78, choque: CORTES.choque, barriga, portasZ: [-.30, .60],
  vidros: [{ f: brisa, mat: 'vidroF', beira: [.0125, .0050], folga: .004 }, { f: vigia, beira: [.0100, .0042], frita: .016 }, { f: vD, lado: 1, beira: [.0100, .0042], pilares: [p => .400 - p[2]] }, { f: vT, lado: 1, beira: [.0105, .0042], pilares: [p => Math.max(p[2] + 1.045, -1.065 - p[2])] }],
  portas: [[porta], [portaT], [tampa, .0028], [tanque, .0020], [capo]], luzes: [farol, pisca, lant], furos: [], furosC: [grade, boca], linhas: [p => p[2] > -1.55 || p[1] < .82 ? 1 : Math.abs(p[1] - .905 - (Math.abs(p[0]) - .605) * .50) - .034],
  faixas: [p => Math.abs(p[0]) < .55 ? 1 : (p[1] - .800) / 4, p => p[2] < .9 || p[1] < .66 ? 1 : (Math.abs(p[0]) - .300 - (1.80 - p[2]) * .26) / 3, p => Math.abs(p[2]) < 1.35 || p[1] > .6 ? 1 : (p[1] - .540) / 2] };
export const MATERIAIS = { ...M.MATERIAIS, casca: [0x26282b, .60, 0, 0, 0], tecido: [0x565a66, .95, 0, 0, 17], tecidoE: [0x33363d, .95, 0, 0, 17], tampo: [0x5c5f64, .72, 0, 0, 19], plasticoP: [0x3d4045, .62, 0, 0, 19], plasticoC: [0x4c4f55, .68, 0, 0, 19], painel: [0x34363b, .7, 0, 0, 0], tapete: [0x26272a, 1, 0, 0, 18], roda: [0xb4b8bb, .34, .45, .4, 6], vermelhoG: [0x5e0709, .16, 0, .4, 3], vermelhoE: [0x9a1210, .22, 0, .4, 0], ambar: [0xd0640c, .18, 0, .4, 4] };
export const ALIVIO = M.ALIVIO;
export function carro(nivel = 0) {
  const O = new Pc.Obra(), X = M.ferramentas(F, C), c = M.carroceria(O, F, C, nivel, X), { med, fino, R, S } = c, { deLado, deFrente, deTras, deCima } = X;
  // farol amendoado de vidro frisado com o pisca branco na ponta
  M.farol(O, c, farol, { miolo: p => farol(p) + .007, dir: [.12, .03, 1], fundo: .062, passo: .012, onda: .10, moldura: 'moldura' });
  M.lanterna(O, c, pisca, { resto: 'farolG', eixo: [0, 1, 0], passo: .0065, onda: .26, borda: .0026, recuo: .010 });
  // lanterna: ré redonda, pisca âmbar que sai dela para fora, vermelho no resto
  const re = p => Math.hypot(Math.abs(p[0]) - .605, p[1] - .905, (p[2] + 1.745) * .6) - .030, am = p => { const x = Math.abs(p[0]); return Math.max(Math.abs(p[1] - .905 - (x - .605) * .50) - .034, .612 - x); };
  M.lanterna(O, c, lant, { partes: [[p => -.0085 - lant(p), 'preto', .001], [re, 're', .006], [am, 'ambar', .005]], eixo: [0, 1, 0], passo: .0065, onda: .16, borda: .0034 });
  // grade de cima com quatro travessas em pé, boca de baixo com uma lâmina
  M.grade(O, c, grade, { ys: [], casca: 1, fundo: .046, moldura: 0, colunas: med ? [-.20, -.068, .068, .20].map(x => [x, .612, .676]) : [], pe: .0050, mat: 'casca' }); M.grade(O, c, boca, { ys: med ? [.382] : [], w: .372, casca: 1, fundo: .046, moldura: 0, mat: 'casca', perfil: [[-.0070, -.046], [-.0070, -.008], [.0070, -.008], [.0070, -.046]] });
  if (med) {
    // cinco risquinhos no bico do capô
    for (let i = -2; i <= 2; i++) { const l = g.lin(6).map(t => { const y = mix(.742, .786, t), x = i * .0125 - .008 + (y - .742) * .30, a = S.raio([x, y, 2.75], [0, 0, -1]); return { p: a.p, n: a.n }; }); O.poe('cromo', g.varre(l, g.retR(.0036, .0030, .0010, 2))); }
    { const P = [[.672, 1.064, .640], [.640, 1.150, .500], [.592, 1.262, .320], [.552, 1.350, .165], [.530, 1.405, .040], [.520, 1.440, -.12], [.520, 1.452, -.40], [.525, 1.446, -.80], [.535, 1.420, -1.10], [.530, 1.396, -1.26]];
      for (const s of [1, -1]) { const G = g.curva(P), l = g.lin(R(90)).map(t => { const p = G(t), a = S.raio([s * (p[0] + .3), p[1] + .3, p[2]], [-s * .7071, -.7071, 0]); return { p: a.p, n: a.n }; }); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, [[-.0050, -.004], [-.0050, .0022], [-.0028, .0042], [.0028, .0042], [.0050, .0022], [.0050, -.004]])); } }
    // friso preto grosso nas portas
    M.frisoLado(O, c, [[.800, .566], [.285, .561], [-.24, .560], [-1.005, .570]], [[-.0150, -.003], [-.0140, .0060], [-.0080, .0088], [.0080, .0088], [.0140, .0060], [.0150, -.003]], 'casca', 60);
    M.macaneta(O, c, -.166, .855, { w: .056, h: .019, mat: 'plastico', chave: [-.056, -.094] }); M.macaneta(O, c, -1.082, .876, { w: .056, h: .019, mat: 'plastico' });
    { const q = deLado(-1.424, .843, -1); O.poe('fundo', Pc.aponta(g.torno([[.0085, .0010], [.0100, 0], [.0100, -.002]], 20), q.p, q.n)).poe('cromo', Pc.aponta(g.torno([[0, .002], [.0075, .002], [.0085, 0], [.0085, -.002]], 20), q.p, q.n)); }
    { const q = deTras(-.02, .735); O.poe('preto', Pc.aponta(g.torno([[.0120, .0015], [.0145, 0], [.0145, -.002]], 20), q.p, q.n)).poe('cromo', Pc.aponta(g.torno([[0, .0035], [.0100, .0035], [.0120, .001], [.0120, -.002]], 20), q.p, q.n)); }
    if (fino) M.escreve(O, 'PALIO', .0210, .0040, (x, y) => deTras(-.345 - x, .925 + y), 'cromo', .0018, .95, 1.30, .22);
    for (const s of [1, -1]) O.poe('preto', Pc.aponta(g.bloco(.0040, .0045, .010, .003, 2), deCima(s * .295, 1.06).p, [0, 1, .3]));
    { const q = deCima(0, .02); O.poe('preto', Pc.tubo([add(q.p, q.n, .004), add(q.p, [0, .13, -.20]), add(q.p, [0, .20, -.32])], .0022, { n: 6, m: 6 }), Pc.aponta(g.torno([[0, .022], [.007, .020], [.013, .004], [.013, -.004]], 14), q.p, q.n)); }
    M.retrovisor(O, c, { co: [[.795, .980], [.806, .966], [.862, .960], [.930, .963], [.956, .980], [.962, 1.018], [.950, 1.050], [.912, 1.066], [.846, 1.066], [.806, 1.056], [.793, 1.028]], zT: .400, esp: .085, vira: .16, pe: [.490, .985], braco: [.026, .024], mat: 'plastico' });
    M.limpadores(O, c, [[.090, -.520], [.560, .02]], 1.062); M.limpadorTras(O, c, .10, 1.005, -.24, 1.030);
  }
  M.caixasDeRoda(O, c, { x: .46, zl: [-1.72, 1.60] }); M.eixos(O, EIXO); M.escape(O, c, -.42, .270, -1.80, .017); M.placas(O, c, .500, .530, { inF: .04, inT: .02 });
  if (med) O.poe('fundo', M.cx(med, .52, .02, 1.35, [0, .262, -.10]), M.cx(med, .42, .09, .28, [0, .30, 1.10]), M.cx(med, .42, .08, .22, [.05, .355, -1.45]));
  const k = [1, .5, .2][nivel], roda = M.roda(k, { r: EIXO.r, aro: .170, larg: .160, flanco: .92, perfil: [[.176, -.004], [.172, .001], [.166, -.003], [.160, -.012], [.150, -.016], [.112, -.010], [.096, -.010], [.086, -.022], [.074, -.032], [.052, -.032], [.046, -.028], [.030, -.030]], furo: (r, a) => { const n = 12, t = ((a / 6.28319 * n % 1) + 1) % 1 - .5, x = Math.abs(t / n * 6.28319 * r), y = Math.abs(r - .131); return Math.hypot(Math.max(0, x - .0085), Math.max(0, y - .0060)) - .0072; },
    centro: [['preto', [[.0305, -.032], [.0305, -.022], [.024, -.018], [0, -.018]]]], extra: (Q, h) => M.parafusos(Q, h, 4, .049, -.030, .0095, 'cromoR', .785) });
  const o = { corpo: O.malhas(), roda, eixo: EIXO }; return nivel ? o : { ...o, ...dentro(F, C, X) };
}
