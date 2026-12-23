// Uno Mille: montagem. A pele está em uno_forma.js, o que é comum aos carros de curvas em molde.js.
// Os contornos foram riscados em cima das fotos de fábrica e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as M from './molde.js'; import F, { PAR, EIXO, CORTES } from './uno_forma.js'; import { dentro } from './uno_dentro.js';
const { add, norm, mix, suave } = g, { poli, sim, lado, frontal, traseiro, visto } = M;
const vD = lado(poli([[.090, 1.366], [.060, 1.379], [-.032, 1.384], [-.371, 1.386], [-.500, 1.386], [-.507, 1.306], [-.500, 1.158], [-.495, 1.035], [-.494, .984], [-.303, .980], [.115, .976], [.333, .975], [.480, .976], [.490, .992], [.475, 1.021], [.366, 1.115], [.208, 1.256]], .010));
const vT = lado(poli([[-.604, 1.382], [-.798, 1.385], [-1.031, 1.381], [-1.170, 1.376], [-1.204, 1.362], [-1.252, 1.310], [-1.332, 1.189], [-1.388, 1.084], [-1.404, 1.023], [-1.390, .999], [-1.347, .991], [-1.016, .986], [-.727, .982], [-.612, .982], [-.606, 1.02], [-.602, 1.158], [-.602, 1.332]], .012));
const porta = lado(poli([[.548, 1.012], [.572, .950], [.580, .874], [.589, .671], [.576, .390], [.559, .366], [.237, .362], [-.173, .362], [-.455, .364], [-.485, .379], [-.504, .490], [-.529, .603], [-.530, .640], [-.554, .789], [-.570, .887], [-.574, .961], [-.573, 1.133], [-.570, 1.307], [-.566, 1.424], [-.30, 1.440], [.06, 1.428], [.140, 1.392], [.265, 1.275], [.420, 1.128]], .010));
const base = x => 1.042 - .045 * x * x; // pé do para-brisa, que acompanha o capô
const brisa = frontal(poli(sim([[0, base(0)], [.2, base(.2)], [.4, base(.4)], [.6, base(.6)], [.690, 1.017], [.697, 1.026], [.680, 1.080], [.606, 1.262], [.556, 1.378], [.546, 1.396], [.520, 1.404], [.30, 1.412], [0, 1.416]]), .010), -.05);
const vigia = traseiro(poli(sim([[0, .991], [.45, .994], [.548, .998], [.572, 1.012], [.577, 1.034], [.566, 1.110], [.532, 1.245], [.490, 1.345], [.466, 1.372], [.430, 1.378], [.2, 1.380], [0, 1.381]]), .010), -1.25);
const zTampa = g.spline([.80, .88, .975, 1.05, 1.16, 1.255, 1.36, 1.40, 1.46], [[-1.612], [-1.608], [-1.602], [-1.560], [-1.498], [-1.432], [-1.366], [-1.352], [-1.352]]), tampa = p => Math.max(p[2] - zTampa(Math.min(1.46, Math.max(.80, p[1])))[0], Math.min(.866 - p[1], Math.abs(p[0]) - .485)); // a fresta corre pela lateral, atrás do vidro
const yCapo = g.spline([.55, .783, 1.039, 1.291, 1.632, 1.72, 1.9], [[.876], [.855], [.833], [.804], [.771], [.784], [.787]]);
const capo = p => p[2] < .3 ? 1 : Math.max(yCapo(Math.min(1.88, Math.max(.56, p[2])))[0] - p[1], Math.min(p[1] - base(p[0]) + .014, .574 - p[2]), .574 - p[2]);
const paralama = p => Math.max(.578 - p[2], .5 - Math.abs(p[0])); // junta do para-lama com a porta, até o para-brisa
const dF = [.0, .05, 1], FAR = frontal(poli([[.438, .779], [.6835, .777], [.6825, .589], [.431, .589]], .005), 1.4), farol = p => FAR([Math.abs(p[0]), p[1], p[2]]);
const pisca = visto([.72, .02, .70], [[.688, .777, 1.733], [.766, .770, 1.638], [.777, .5875, 1.646], [.687, .5885, 1.749]], .005, 1, 2, 1.4);
const lant = visto([.42, .05, -.90], [[.674, .858, -1.589], [.648, .861, -1.700], [.496, .861, -1.707], [.488, .640, -1.711], [.488, .60, -1.711], [.712, .60, -1.70], [.703, .632, -1.597]], .004, 1, 2, -1.4);
const grade = frontal(poli(sim([[0, .783], [.434, .782], [.427, .590], [0, .590]]), .004), 1.4), tanque = p => p[0] < 0 ? 1 : Math.hypot(p[2] + 1.262, p[1] - .795) - .034;
const boca = frontal(poli(sim([[0, .557], [.302, .557], [.300, .524], [0, .524]]), .004), 1.5);
const barriga = p => p[1] - mix(mix(.275, .262, suave(1.2, 1.5, p[2])), .345, suave(-1.45, -1.60, p[2]));
export const C = { caixa: [[-.96, .16, -2.0], [.96, 1.62, 2.05]], cinta: .955, cintaF: 1.055, piso: .27, frenteI: .66, trasI: -1.72, altoC: .70, choque: CORTES.choque, barriga, portasZ: [-.50, .50],
  vidros: [{ f: brisa, mat: 'vidroF', beira: [.0125, .0050], folga: .004 }, { f: vigia, beira: [.0125, .0050] }, { f: vD, lado: 1, beira: [.0100, .0042], pilares: [p => Math.max(p[2] < .30 ? 1 : p[1] - 1.090 - (.400 - p[2]) * .1, .345 - p[2])] }, { f: vT, lado: 1, beira: [.0115, .0048] }],
  portas: [[porta], [tampa, .0030], [tanque, .0022], [capo], [paralama]], luzes: [farol, pisca, lant], furos: [grade], furosC: [boca], linhas: [], linhasC: [p => p[2] < 1.5 ? 1 : (Math.abs(p[1] - .452) - .004)],
  faixas: [p => Math.abs(p[0]) < .6 ? 1 : (p[1] - .592) / 4, p => p[2] < 1.4 || p[1] > .5 ? 1 : (p[1] - .452) / 3, p => p[2] < .6 || p[1] < .7 ? 1 : (Math.abs(p[0]) - .446) / 3, p => p[2] > -1.5 || p[1] > .9 ? 1 : Math.max(p[1] - .832, Math.abs(p[0]) - .47) / 2] };
export const MATERIAIS = { ...M.MATERIAIS, casca: [0x232528, .58, 0, 0, 0], tecido: [0x9a9ca0, .95, 0, 0, 17], tecidoE: [0x36383d, .95, 0, 0, 17], plasticoP: [0x3e4145, .60, 0, 0, 19], plasticoC: [0x3a3c40, .66, 0, 0, 19], painel: [0x33353a, .7, 0, 0, 0], tapete: [0x2a2a2b, 1, 0, 0, 18], roda: [0x9da2a6, .36, .45, .4, 6], vermelhoG: [0x4e0507, .16, 0, .4, 3], ambar: [0xc4600a, .18, 0, .4, 4], vermelhoE: [0x8d0a0c, .18, 0, .4, 3], extintor: [0xa8120f, .3, 0, .6, 0] };
export const ALIVIO = M.ALIVIO;
export function carro(nivel = 0) {
  const O = new Pc.Obra(), X = M.ferramentas(F, C), c = M.carroceria(O, F, C, nivel, X), { med, fino, R, S } = c, { deLado, deFrente, deTras } = X;
  // frente: farol retangular frisado, pisca na quina, grade de lâminas com os cinco riscos cromados
  M.farol(O, c, farol, { miolo: p => farol(p) + .010, dir: [.02, .02, 1], fundo: .062, passo: .0095, onda: .11, moldura: 'preto' });
  M.lanterna(O, c, pisca, { resto: 'ambarT', eixo: [0, 1, 0], passo: .0065, onda: .20 });
  M.grade(O, c, grade, { ys: med ? [.604, .625, .646, .667, .688, .709, .730, .751, .772] : [], w: .424, perfil: [[-.0070, -.040], [-.0072, -.012], [-.0050, -.008], [.0045, -.010], [.0068, -.016], [.0068, -.040]], fundo: .046, moldura: .004, colunas: [[-.22, .598, .778], [.22, .598, .778]], pe: .0015 });
  for (const i of med ? [-2, -1, 0, 1, 2] : []) { const l = g.lin(8).map(t => { const y = mix(.601, .774, t), x = -.039 + i * .0407 + (y - .601) * .345, a = S.raio([x, y, 2.75], [0, 0, -1]); return { p: add(a.p, [0, 0, -.004]), n: [0, 0, 1] }; }); O.poe('cromo', g.varre(l, g.retR(.0052, .0035, .0015, 2))); }
  // traseira, com moldura preta: ré e pisca em cima, vermelho embaixo; a peça passa da quina e vira a lateral
  const dentroR = p => Math.max(Math.abs(p[0]) - .566, .748 - p[1]), dentroA = p => .748 - p[1];
  M.lanterna(O, c, lant, { partes: [[p => -.0085 - lant(p), 'preto', .001], [p => Math.abs(p[1] - .748) - .0022, 'preto', .003], [dentroR, 're', .006], [dentroA, 'ambar', .005]], eixo: [1, 0, 0], passo: .0060, onda: .18, borda: .0042 });
  if (med) { // calha preta que sobe a coluna e corre o teto até a tampa
    const P = [[.712, 1.022, .546], [.655, 1.160, .398], [.600, 1.290, .258], [.560, 1.378, .165], [.542, 1.420, .095], [.541, 1.440, -.05], [.540, 1.447, -.30], [.525, 1.447, -.60], [.500, 1.436, -1.0], [.486, 1.406, -1.325]];
    for (const s of [1, -1]) { const G = g.curva(P), l = g.lin(R(90)).map(t => { const p = G(t), a = S.raio([s * (p[0] + .3), p[1] + .3, p[2]], [-s * .7071, -.7071, 0]); return { p: a.p, n: a.n }; }); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, [[-.0055, -.004], [-.0055, .0030], [-.0030, .0050], [.0030, .0050], [.0055, .0030], [.0055, -.004]])); }
    // três frisos fundos nas pontas do para-choque
    for (const s of [1, -1]) for (const y of [.420, .398, .376]) O.poe('fundo', g.varre(g.lin(R(24)).map(t => { const a = deFrente(s * mix(.385, .700, t), y); return { p: a.p, n: a.n }; }), [[-.0036, -.003], [-.0036, .0007], [.0036, .0007], [.0036, -.003]]));
    // fechadura e puxador em pé na beira da porta, tampa do tanque com chave
    for (const s of [1, -1]) { const b = deLado(-.571, .826, s), q = deLado(-.522, .892, s); O.poe('plastico', Pc.aponta(g.bloco(.010, .038, .0115, .006, fino ? 5 : 2), b.p, b.n)); O.poe('preto', Pc.aponta(g.torno([[.0120, .0015], [.0135, 0], [.0135, -.002]], 20), q.p, q.n)).poe('cromo', Pc.aponta(g.torno([[0, .0035], [.0095, .0035], [.0120, .001], [.0120, -.002]], 20), q.p, q.n)); }
    { const q = deLado(-1.262, .795, 1); O.poe('borracha', Pc.aponta(g.torno([[0, -.004], [.022, -.004], [.026, .0035], [.031, .0040], [.0345, .001], [.0345, -.006]], R(40)), q.p, q.n)).poe('cromo', Pc.aponta(g.torno([[0, .0045], [.0095, .0045], [.0115, .002], [.0115, -.004]], 20), q.p, q.n)); }
    // tampa: puxador com chave, nome; tomadas de ar do capô
    { const h = deTras(-.355, .728); O.poe('plastico', Pc.aponta(g.bloco(.010, .016, .062, .005, fino ? 4 : 2), add(h.p, h.n, .003), h.n)); const q = deTras(-.398, .728); O.poe('cromo', Pc.aponta(g.torno([[0, .016], [.0090, .016], [.0105, .013], [.0105, .002]], 20), q.p, q.n)); }
    if (fino) M.escreve(O, 'UNO MILLE', .0185, .0040, (x, y) => deTras(-.360 - x, .900 + y), 'cromo', .0018, .95, 1.30, .22);
    for (let i = -12; i <= 12; i++) { const x = i * .0165, q = X.deCima(x, .735); O.poe('fundo', Pc.aponta(g.bloco(.0010, .0032, .0125, .0008, 1), add(q.p, q.n, .0004), q.n, 0)); }
    M.retrovisor(O, c, { co: [[.846, .966], [.856, .958], [.910, .957], [.976, .958], [.987, .967], [.989, 1.010], [.987, 1.050], [.976, 1.060], [.910, 1.061], [.856, 1.060], [.846, 1.052], [.845, 1.010]], zT: .395, esp: .058, vira: .16, pe: [.440, 1.006], braco: [.022, .020], mat: 'preto', lados: [1] });
  }
  if (med) M.limpadores(O, c, [[.060, -.560], [.520, -.02]], 1.060); if (med) M.limpadorTras(O, c, -.30, .955, .02, 1.055);
  M.caixasDeRoda(O, c, { x: .46, zl: [-1.62, 1.60] }); M.eixos(O, EIXO); M.escape(O, c, .52, .290, -1.735, .017); M.placas(O, c, .440, .728, { inF: .03, inT: .02 });
  if (med) O.poe('fundo', M.cx(med, .52, .02, 1.35, [0, .270, -.10]), M.cx(med, .42, .09, .28, [0, .30, 1.12]), M.cx(med, .40, .08, .20, [.05, .345, -1.40]));
  const k = [1, .5, .2][nivel], roda = M.roda(k, { r: EIXO.r, aro: .170, larg: .160, flanco: .92, perfil: [[.176, -.004], [.172, .001], [.166, -.003], [.160, -.012], [.150, -.016], [.112, -.012], [.100, -.012], [.088, -.024], [.074, -.036], [.052, -.036], [.046, -.032], [.030, -.034]], furo: (r, a) => { const n = 16, t = ((a / 6.28319 * n % 1) + 1) % 1 - .5, x = Math.abs(t / n * 6.28319 * r), y = Math.abs(r - .129); return Math.hypot(Math.max(0, x - .0060), Math.max(0, y - .0070)) - .0058; },
    centro: [['preto', [[.0305, -.036], [.0305, -.026], [.024, -.022], [0, -.022]]]], extra: (Q, h) => M.parafusos(Q, h, 4, .049, -.034, .0095, 'cromoR', .785) });
  const o = { corpo: O.malhas(), roda, eixo: EIXO }; return nivel ? o : { ...o, ...dentro(F, C, X) };
}
