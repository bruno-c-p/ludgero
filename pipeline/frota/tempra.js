// Fiat Tempra 16V 1993, sedã de quatro portas: montagem. A pele está em tempra_forma.js, o que é comum aos carros de curvas em molde.js.
// Os contornos foram riscados em cima das fotos de fábrica e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as M from './molde.js'; import F, { EIXO, CORTES } from './tempra_forma.js'; import { dentro } from './tempra_dentro.js';
const { add, norm, mix, suave } = g, { poli, sim, lado, frontal, traseiro, visto } = M;
const vD = lado(poli([[.748, .975], [.690, .985], [.583, 1.071], [.447, 1.181], [.296, 1.285], [.184, 1.349], [.082, 1.376], [-.080, 1.390], [-.262, 1.397], [-.290, 1.388], [-.298, 1.352], [-.250, 1.203], [-.181, .972], [-.150, .960], [.258, .947], [.569, .938], [.720, .944]], .012));
const vT = lado(poli([[-.415, 1.390], [-.440, 1.396], [-.769, 1.388], [-.848, 1.368], [-.914, 1.306], [-1.032, 1.190], [-1.159, 1.054], [-1.215, .985], [-1.200, .973], [-.861, .973], [-.330, .971], [-.318, .985], [-.371, 1.203], [-.408, 1.360]], .012));
const vC = lado(poli([[-.950, 1.374], [-1.004, 1.366], [-1.128, 1.315], [-1.315, 1.224], [-1.477, 1.141], [-1.524, 1.097], [-1.530, 1.061], [-1.493, 1.028], [-1.300, .980], [-1.270, .990], [-1.184, 1.090], [-1.046, 1.234]], .010));
const porta = lado(poli([[.785, 1.010], [.803, .900], [.812, .750], [.818, .600], [.818, .460], [.808, .345], [.785, .316], [.300, .314], [-.170, .314], [-.194, .320], [-.212, .550], [-.236, .800], [-.260, .920], [-.260, .965], [-.323, 1.203], [-.357, 1.374], [-.373, 1.475], [.000, 1.480], [.180, 1.436], [.330, 1.355], [.470, 1.240], [.620, 1.112]], .010));
const portaT = lado(poli([[-.200, .320], [-.222, .314], [-.920, .312], [-.948, .335], [-.953, .430], [-1.000, .500], [-1.075, .575], [-1.190, .645], [-1.236, .700], [-1.245, .800], [-1.259, .887], [-1.263, .955], [-1.181, 1.072], [-1.044, 1.231], [-.934, 1.368], [-.870, 1.440], [-.800, 1.480], [-.379, 1.480], [-.363, 1.374], [-.329, 1.203], [-.266, .965], [-.266, .920], [-.242, .800], [-.218, .550]], .010));
const brisaF = frontal(poli(sim([[0, 1.030], [.44, 1.029], [.690, 1.028], [.718, 1.040], [.680, 1.110], [.612, 1.240], [.545, 1.372], [.520, 1.394], [.468, 1.404], [.25, 1.411], [0, 1.413]]), .010), .1), brisa = p => Math.max(brisaF(p), F.brisa(p[1]) - .060 - F.zc(p));
const vigiaF = traseiro(poli(sim([[0, 1.092], [.5, 1.092], [.616, 1.094], [.634, 1.110], [.600, 1.200], [.546, 1.342], [.520, 1.366], [.30, 1.379], [0, 1.383]]), .010), -1.0), vigia = p => Math.max(vigiaF(p), p[2] - F.vigia(p[1]) - F.recuoVigia(p[0]) - .060);
const capo = p => Math.max(Math.abs(p[0]) - .7235, .7775 - p[1], .912 - p[2]);
const tampa = traseiro(poli(sim([[0, .648], [.474, .648], [.4755, .800], [.4765, .952], [.492, .9735], [.598, .979], [.598, 1.25], [0, 1.25]]), .004), -1.700);
const tanque = p => p[0] > 0 ? 1 : Math.max(Math.abs(p[2] + 1.553) - .086, Math.abs(p[1] - .719) - .060);
const FA = poli([[.3705, .7690], [.7205, .7710], [.7228, .611], [.3400, .606]], .006), farol = frontal((x, y) => FA(Math.abs(x), y), 1.5);
const pisca = visto([.72, 0, .70], [[.7262, .7715, 1.985], [.765, .766, 1.912], [.788, .744, 1.866], [.800, .701, 1.850], [.809, .613, 1.858], [.7285, .611, 2.028]], .004, 1, 2, 1.5);
const LA = poli([[.481, .952], [.492, .9640], [.637, .969], [.684, .962], [.715, .912], [.742, .822], [.751, .763], [.742, .746], [.4800, .745], [.4795, .850]], .006), lant = traseiro((x, y) => LA(Math.abs(x), y), -1.95);
const FENDA = poli(sim([[0, .7270], [.3375, .7265], [.3250, .6225], [0, .6220]]), .004), grade = frontal(FENDA, 1.6), boca = frontal(poli(sim([[0, .397], [.700, .400], [.724, .393], [.712, .306], [.690, .299], [0, .297]]), .008), 1.8);
const barriga = p => p[1] - mix(mix(.300, .270, suave(1.45, 1.66, p[2])), .262, suave(-1.45, -1.62, p[2]));
export const C = { caixa: [[-1.0, .16, -2.32], [1.0, 1.60, 2.30]], cinta: .965, cintaF: 1.050, piso: .27, frenteI: .86, trasI: -2.06, altoC: .74, choque: CORTES.choque, barriga, portasZ: [-.21, .78], corC: p => p[2] > 0 ? Math.max(p[1] - .4690, .296 - p[1]) : Math.max(p[1] - .5040, .298 - p[1]),
  vidros: [{ f: brisa, mat: 'vidroF', beira: [.0125, .0050], folga: .004 }, { f: vigia, beira: [.0125, .0050] }, { f: vD, lado: 1, beira: [.0125, .0042], pilares: [p => .600 - p[2]] }, { f: vT, lado: 1, beira: [.0125, .0042], pilares: [p => Math.max(p[2] + .832, -.862 - p[2])] }, { f: vC, lado: 1, beira: [.0100, .0040] }],
  portas: [[porta], [portaT], [tampa, .0028], [tanque, .0020], [capo]], luzes: [farol, pisca, lant], furos: [grade], furosC: [boca], linhas: [p => p[2] > -1.9 ? 1 : Math.max(Math.abs(p[0]) - .333, Math.abs(p[1] - .824) - .117)],
  faixas: [p => Math.abs(p[0]) < .55 ? 1 : (p[1] - .745) / 3, p => p[2] < .9 || p[1] < .70 ? 1 : (Math.abs(p[0]) - .420 - (2.02 - p[2]) * .10) / 3] };
export const MATERIAIS = { ...M.MATERIAIS, casca: [0x222427, .58, 0, 0, 0], tecido: [0x5b5f68, .97, 0, 0, 17], tecidoE: [0x3b3e46, .97, 0, 0, 17], plasticoP: [0x2f3237, .64, 0, 0, 19], plasticoC: [0x43464d, .70, 0, 0, 19], painel: [0x2c2f34, .7, 0, 0, 0], tapete: [0x292a2e, 1, 0, 0, 18], roda: [0xbabdc0, .30, .5, .4, 6], vermelhoG: [0xb0100e, .16, 0, .4, 3], vermelhoE: [0x9a1210, .22, 0, .4, 0], ambar: [0xe08a0c, .18, 0, .4, 4] };
export const ALIVIO = M.ALIVIO;
export function carro(nivel = 0) {
  const O = new Pc.Obra(), X = M.ferramentas(F, C), c = M.carroceria(O, F, C, nivel, X), { med, fino, R, S } = c, { deLado, deFrente, deTras, deCima } = X;
  // farol retangular largo e, na quina, o pisca âmbar com a ponta branca
  M.farol(O, c, farol, { miolo: p => farol(p) + .008, dir: [.05, .02, 1], fundo: .070, passo: .012, onda: .10, moldura: 'moldura' });
  M.lanterna(O, c, pisca, { partes: [[p => Math.abs(p[0]) - .752 - (.751 - p[1]) * .16, 'ambar', .004]], resto: 're', eixo: [0, 1, 0], passo: .0065, onda: .20, borda: .0030 });
  // lanterna vermelha com o olho partido: âmbar em cima, ré embaixo
  const olho = p => Math.hypot((Math.abs(p[0]) - .624) / 1.42, p[1] - .853) - .049;
  M.lanterna(O, c, lant, { partes: [[p => -.0070 - lant(p), 'preto', .001], [p => Math.max(olho(p), Math.abs(p[1] - .8545) - .0014), 'preto', .004], [p => Math.max(olho(p), .8545 - p[1]), 'ambar', .005], [olho, 're', .005]], eixo: [0, 1, 0], passo: .0065, onda: .16, borda: .0036 });
  // grade da cor do carro: duas fendas e cinco barras inclinadas no meio
  M.grade(O, c, grade, { ys: med ? [.642, .656, .690, .705] : [], w: .322, perfil: [[-.0016, -.034], [-.0016, -.022], [.0016, -.022], [.0016, -.034]], fundo: .052, moldura: .0034, matM: 'pintura' });
  M.grade(O, c, boca, { ys: med ? [.332, .364] : [], w: .690, casca: 1, fundo: .046, moldura: 0, mat: 'casca', perfil: [[-.0026, -.046], [-.0026, -.006], [.0026, -.006], [.0026, -.046]], colunas: med ? [-.545, -.400, -.235, -.080, .080, .235, .400, .545].map(x => [x, .302, .394]) : [], pe: .0045 });
  if (med) {
    const naFrente = (x, y) => S.raio([x, y, 2.75], [0, 0, -1]), bar = (l, pf, mat) => O.poe(mat, g.varre(l, pf));
    bar(g.lin(40, -.331, .331).map(x => { const a = naFrente(x, .6725); return { p: a.p, n: norm([a.n[0], a.n[1] * .3, a.n[2]]) }; }), [[-.0070, -.036], [-.0070, -.004], [-.0045, .0005], [.0045, .0005], [.0070, -.004], [.0070, -.036]], 'pintura');
    for (let i = -2; i <= 2; i++) bar(g.lin(8, .624, .725).map(y => { const a = naFrente(i * .0165 + (y - .674) * .28, y); return { p: a.p, n: a.n }; }), g.retR(.0052, .0060, .0014, 2), 'cromo');
    // friso claro entre a faixa preta e a parte pintada dos para-choques
    for (const [y, z, x1, s] of [[.4690, 1.60, .85, 1], [.5040, -1.60, .82, -1]]) for (const k of [1, -1]) { const l = []; for (let i = 0; i <= R(60); i++) { const a = i / R(60) * 1.25, o = [k * Math.sin(a) * .5, y, s * 1.5], q = c.SC.raio([o[0] * 0 + k * Math.sin(a) * 3, y, s * (1.2 + Math.cos(a) * 3)], norm([-k * Math.sin(a), 0, -s * Math.cos(a)])); if (q && Math.abs(q.p[2]) > Math.abs(z)) l.push({ p: q.p, n: norm([q.n[0], 0, q.n[2]]) }); } if (k * s > 0) l.reverse(); O.poe('moldura', g.varre(l, g.elipse(.0032, .0036, 6))); }
    { const P = [[.705, 1.075, .800], [.655, 1.180, .640], [.600, 1.290, .470], [.555, 1.375, .330], [.535, 1.425, .200], [.530, 1.452, 0], [.530, 1.460, -.40], [.530, 1.448, -.80], [.535, 1.415, -1.05]];
      for (const s of [1, -1]) { const G = g.curva(P), l = g.lin(R(90)).map(t => { const p = G(t), a = S.raio([s * (p[0] + .3), p[1] + .3, p[2]], [-s * .7071, -.7071, 0]); return { p: a.p, n: a.n }; }); if (s < 0) l.reverse(); O.poe('preto', g.varre(l, [[-.0045, -.004], [-.0045, .0018], [-.0024, .0034], [.0024, .0034], [.0045, .0018], [.0045, -.004]])); } }
    // friso preto largo nas portas, da roda da frente à de trás
    M.frisoLado(O, c, [[.920, .572], [.40, .571], [-.24, .572], [-1.030, .578]], [[-.0230, -.003], [-.0215, .0070], [-.0140, .0105], [.0140, .0105], [.0215, .0070], [.0230, -.003]], 'casca', 70);
    for (const [z, y] of [[-.112, .860], [-1.092, .881]]) { M.macaneta(O, c, z - .022, y, { w: .054, h: .0135, mat: 'plastico', chave: z > -.5 ? [-.046, .001] : 0 }); for (const s of [1, -1]) { const q = deLado(z + .012, y, s); O.poe('dobra', Pc.aponta(g.torno([[.0275, .0006], [.0300, .0014], [.0325, -.001]], R(36)), q.p, q.n)); } }
    // puxador em cima da placa, com a fechadura
    { const l = g.lin(R(36), -.318, .318).map(x => { const q = deTras(x, .955); return { p: [x, .934, q.p[2]], n: [0, 0, -1] }; }).reverse(); O.poe('pintura', g.varre(l, [[-.0170, -.010], [-.0170, .0060], [-.0110, .0130], [.0110, .0110], [.0170, .0030], [.0170, -.010]])); const q = deTras(0, .955); O.poe('preto', M.cx(med, .026, .013, .006, [0, .934, q.p[2] - .012], [0, 0, 0], .003)).poe('cromo', Pc.aponta(g.torno([[0, .003], [.0080, .003], [.0100, 0], [.0100, -.003]], 20), [0, .934, q.p[2] - .018], [0, 0, -1])); }
    if (fino) M.escreve(O, 'TEMPRA', .0230, .0042, (x, y) => deTras(-.275 - x, .992 + y), 'cromo', .0018, .95, 1.28, .22);
    { const q = deCima(-.30, -.98); O.poe('preto', Pc.tubo([add(q.p, q.n, .004), add(q.p, [0, .13, -.12]), add(q.p, [0, .27, -.26])], .0022, { n: 6, m: 6 }), Pc.aponta(g.torno([[0, .020], [.007, .018], [.012, .004], [.012, -.004]], 14), q.p, q.n)); }
    M.retrovisor(O, c, { co: [[.846, .980], [.858, .966], [.930, .962], [.996, .967], [1.014, .984], [1.021, 1.026], [1.012, 1.070], [.992, 1.086], [.925, 1.090], [.862, 1.086], [.846, 1.070], [.842, 1.024]], zT: .530, esp: .115, vira: .15, pe: [.625, .985], braco: [.030, .026], mat: 'plastico', cor: 'pintura' });
    M.limpadores(O, c, [[.150, -.440], [.620, .080]], 1.048);
  }
  M.caixasDeRoda(O, c, { x: .47, zl: [-1.72, 1.66] }); M.eixos(O, EIXO); M.escape(O, c, .52, .250, -2.075, .020); M.placas(O, c, .478, .800, { inF: .02, inT: .02 });
  if (med) O.poe('fundo', M.cx(med, .55, .02, 1.50, [0, .275, -.05]), M.cx(med, .45, .08, .36, [0, .30, 1.24]), M.cx(med, .46, .08, .30, [0, .315, -1.62]));
  // liga leve de cinco furos em gota
  const k = [1, .5, .2][nivel], furo = (r, a) => { const n = 5, t = (((a + .2) / 6.28319 * n % 1) + 1) % 1 - .5, x = t / n * 6.28319 * r, m = .5 + x / .096, h = mix(.0050, .0275, suave(0, .80, m)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (m - .78) / .24) ** 2)), y = r - .1500 + h; return Math.max(Math.abs(y) - h, Math.abs(x) - .050); };
  const roda = M.roda(k, { r: EIXO.r, aro: .178, larg: .180, flanco: .90, prof: .024, perfil: [[.184, -.004], [.180, .002], [.173, -.002], [.167, -.012], [.158, -.017], [.146, -.014], [.128, -.006], [.105, -.004], [.080, -.010], [.060, -.018], [.045, -.021], [.030, -.022]], furo, centro: [['preto', [[.0290, -.024], [.0290, -.015], [.024, -.011], [0, -.010]]]], extra: (Q, h) => { M.parafusos(Q, h, 4, .049, -.012, .0095, 'cromoR', .35); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28319 + .35; Q.poe('fundo', g.poe(g.torno([[.0090, .0018], [.0140, .0014], [.0145, -.002]], 18), g.M4([h - .0125, Math.cos(a) * .049, Math.sin(a) * .049]))); } } });
  const o = { corpo: O.malhas(), roda, eixo: EIXO }; return nivel ? o : { ...o, ...dentro(F, C, X) };
}
