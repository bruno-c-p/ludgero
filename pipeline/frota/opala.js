// Opala cupê 1978, motor 151: montagem. A pele está em opala_forma.js, as peças comuns em pecas.js.
import * as g from './geo.js'; import * as F from './opala_forma.js'; import * as Pc from './pecas.js'; import { dentro as cabine } from './opala_dentro.js';
const { add, sub, mul, norm, mix, suave, clamp, mix3 } = g, { S, EIXO, ARCO } = F, poli = (p, r, v = 2) => g.poli(g.macia(p, v), r), sim = P => [...P, ...P.slice().reverse().map(p => [-p[0], p[1]]).filter(p => p[0] !== 0)];
const AB = p => Math.abs(p[0]);
// ---------- recortes ----------
// Lado em (z, y); para-brisa em (x, y); vigia, capô e tampa em (x, z); frente em (x, y).
const lado = f => p => Math.max(f(p[2], p[1]), .45 - AB(p));
const janela = lado(poli([[.792, .966], [.690, 1.070], [.592, 1.170], [.500, 1.262], [.452, 1.298], [.35, 1.314], [.10, 1.325], [-.15, 1.324], [-.38, 1.306], [-.56, 1.266], [-.70, 1.207], [-.800, 1.135], [-.868, 1.062], [-.886, 1.022], [-.864, .990], [-.79, .972], [-.60, .963], [.0, .958]], .020));
const zV = y => .489 - (y - .954) * .06, zD = y => -.255 - (y - .953) * .03, VELA = p => p[2] - zV(p[1]), DIV = p => p[2] - zD(p[1]); // quebra-vento e a barra entre os dois vidros
const porta = (() => { const f = poli([[.912, .300], [.934, .600], [.934, .850], [.905, .895], [.845, .935], [.812, .965], [.800, 1.02], [-.262, 1.02], [-.266, .945], [-.292, .860], [-.298, .60], [-.292, .300]], .012); return p => Math.max(f(p[2], p[1]), .752 - .3 * suave(.82, .76, p[2]) - AB(p)); })(); // por cima do ombro a folga corre junto ao pé do vidro
const zc = p => p[2] + F.recuoBrisa(p[0]);
// o pé do para-brisa segue o recuo do vidro, não a altura: no canto a pele já está virando para o ombro
const brisa = (() => { const f = poli(sim([[0, .80], [.782, .80], [.752, .95], [.722, 1.03], [.672, 1.14], [.620, 1.245], [.592, 1.298], [.545, 1.320], [.30, 1.332], [0, 1.336]]), .035), k = .055; return p => { const a = f(p[0], p[1]), b = zc(p) - 1.000, h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(Math.max(a, b) + h * h * k * .25, .20 - p[2]); }; })();
const vigia = (() => { const f = poli(sim([[0, -.948], [.36, -.938], [.520, -.930], [.555, -.965], [.588, -1.25], [.616, -1.52], [.606, -1.568], [.545, -1.590], [.30, -1.602], [0, -1.606]]), .040); return p => Math.max(f(p[0], p[2]), .90 - p[1]); })();
const CB = 1.150, CF = 2.128, capo = (() => { const f = poli([[-.722, CB], [-.722, 1.6], [-.716, CF], [.716, CF], [.722, 1.6], [.722, CB]], .035, 0); return p => Math.max(f(p[0], p[2] + .10 * p[0] * p[0] * suave(2.1, 1.3, p[2])), .78 - p[1]); })();
const testa = p => Math.max(Math.abs(AB(p) - .716) - .0018, CF - p[2], .775 - p[1]); // emenda da testa da frente, dos dois lados
const tampa = (() => { const f = poli([[-.690, -1.690], [-.705, -2.0], [-.715, -2.6], [.715, -2.6], [.705, -2.0], [.690, -1.690]], .045, 0); return p => Math.max(f(p[0], p[2]), .884 - p[1]); })();
const cowl = p => Math.max(AB(p) - .30, Math.abs(p[2] + F.recuoBrisa(p[0]) - 1.085) - .018, .9 - p[1]); // grelha de ar no pé do para-brisa
const FAROL = { x: .632, y: .672, r: .0880 }, frenteDe = p => p[2] < 1.9 ? 1 : 0;
const grade = (() => { const f = poli(sim([[0, .556], [.500, .560], [.500, .782], [0, .788]]), .008, 0); return p => frenteDe(p) || f(p[0], p[1]); })();
const caixa = (() => { const f = g.poli([[.524, .572], [.740, .572], [.740, .771], [.524, .771]], .006); return p => frenteDe(p) || f(AB(p), p[1]); })();
// pisca: dá a volta na quina; medido pela distância andada na volta
const QUINA = [[.500, .560], [.500, .782], [.524, .572], [.740, .572], [.740, .771], [.524, .771], [.750, .571], [.750, .772]];
const pisca = (() => { const f = g.poli([[.750, .571], [.910, .571], [.910, .772], [.750, .772]], .012); return p => p[2] < 1.98 ? 1 : f(Math.max(AB(p), AB(p) > .79 ? .85 + (2.216 + (p[1] - .60) * .26 - p[2]) : 0), p[1]); })();
const lamp = [.470, .634], LY = .718, LR = .0690;
const fundoL = p => p[2] > -2 ? 1 : Math.min(...lamp.map(x => Math.hypot(AB(p) - x, p[1] - LY))) - LR + .004;
const arcos = [ARCO.d, ARCO.t].map(a => p => Math.max(p[1] > a.y ? F.arco(a, p[2], p[1]) : Math.abs(p[2] - a.z) - a.r, .5 - AB(p)));
const barriga = p => p[1] - mix(mix(.268, .300, suave(1.9, 2.15, p[2])), .372, suave(-1.45, -2.25, p[2]));
const deLado = (z, y, s = 1) => S.raio([s * 1.2, y, z], [-s, 0, 0]), deFrente = (x, y) => S.raio([x, y, 2.8], [0, 0, -1]), deTras = (x, y) => S.raio([x, y, -2.8], [0, 0, 1]), deCima = (x, z) => S.raio([x, 1.8, z], [0, -1, 0]);

// lanterna de dentro que pisca em vermelho, aro de aço prateado e a faixa do painel
export const MATERIAIS = { piscaV: [0x8c0909, .16, 0, 1, 4], rodaP: [0x9a9da0, .34, .6, .3, 6], madeira: [0x4a2814, .35, 0, .6, 0], courino: [0x2c2927, .46, 0, 0, 16], courinoC: [0x282624, .5, 0, 0, 16], courinoV: [0x121111, .5, 0, 0, 0], quebraSol: [0x8d8b85, .8, 0, 0, 19], forroV: [0x9c9a94, .85, 0, 0, 19], tecido: [0x272b36, .95, 0, 0, 17], vivoC: [0xb3a992, .5, 0, 0, 0], escovado: [0xb2b4b6, .36, .85, 0, 0], bege: [0x9c8b6c, .8, 0, 0, 0], laranja: [0xe0701a, .5, 0, 0, 0] };
export const ALIVIO = { solta: 1, erro: [.0004, .0015, .012], peso: [.024, .024, .012] }; // ver alivia() em assa.js
export function carro(nivel = 0) {
  const k = [1, .5, .2][nivel], O = new Pc.Obra(), R = n => Math.max(4, Math.round(n * k)), fino = nivel === 0, med = nivel < 2, vidros = [brisa, vigia, janela];
  const beira = p => p[1] > .86 && p[2] < -2.18 || p[1] > .77 && p[2] > 2.14 || p[2] > 1.9 && p[1] > .5 && AB(p) > .76;
  const vincos = [p => p[2] < 1.15 || p[1] < .78 ? 1 : AB(p) - F.vincoX(p[2]) - .024, p => p[2] < 1.15 || p[1] < .78 ? 1 : AB(p) - F.vincoX(p[2]) + .018, p => p[2] < 1.9 || p[1] < .85 ? 1 : p[2] - 2.135 + .6 * F.recuoFrente(AB(p)), ...arcos.flatMap(f => [p => f(p) - .022, p => f(p) - .050, p => f(p) - .085]), p => AB(p) < .6 ? 1 : p[1] - .312];
  const linhas = med ? [...vidros, porta, capo, testa, tampa, cowl, grade, caixa, pisca, ...arcos, ...vincos] : [...vidros, grade, caixa, pisca, ...arcos];
  let inteiro = g.pele(S, [-.94, .18, -2.40], [.94, 1.42, 2.40], [.036, .058, .115][nivel]); inteiro = g.refina(inteiro, S, (p, _, l) => l > [.012, .028, .075][nivel] && linhas.some(f => Math.abs(f(p)) < l * .6), med ? 3 : 1); if (med) inteiro = g.refina(inteiro, S, (p, _, l) => l > (fino ? .016 : .03) && beira(p), 2); if (med) inteiro = g.refina(inteiro, S, (p, _, l) => l > (fino ? .003 : .007) && QUINA.some(([x, y, z]) => (z ? Math.abs(p[2] - x) < l && AB(p) > .5 : Math.abs(AB(p) - x) < l && p[2] > 1.9) && Math.abs(p[1] - y) < l), 4); if (med) for (const [d, a, b] of [[.110, .020, .04], [.034, .0105, .02]]) inteiro = g.refina(inteiro, S, (p, _, l) => l > (fino ? a : b) && p[2] > 1.1 && p[1] > .78 && Math.abs(AB(p) - F.vincoX(p[2])) < d, 3); inteiro = g.corta(inteiro, S, barriga)[1]; for (const v of inteiro.V) v.c = 0;
  let m = inteiro; for (const f of [...arcos, ...vidros, grade, caixa, pisca]) m = g.corta(m, S, f)[1];
  const vao = (x, f, l = .0034) => { const [a, r] = g.corta(x, S, p => f(p) + l); return [a, g.corta(r, S, p => f(p) - l)[1]]; }, pecas = [];
  if (med) { let ralo; [ralo, m] = g.corta(m, S, cowl); O.poe('preto', g.afunda(ralo, -.007)); for (const f of [porta, capo, tampa]) { let a; [a, m] = vao(m, f); pecas.push(a); } m = g.corta(m, S, testa)[1]; } pecas.push(m);
  if (fino) for (const p of pecas) for (const v of p.V) v.firme = v.p[2] > 1.15 && v.p[1] > .80 && Math.abs(AB(v.p) - F.vincoX(v.p[2])) < .040; // o reflexo do vinco do capô quebra se a malha afinar ali
  for (const p of pecas) { O.poe('pintura', p); if (med) O.poe('dobra', g.bordas(p, v => v.c).map(l => g.dobra(l, .016, .0030))); }
  // casca de dentro
  let c = g.refina(g.pele(S, [-.94, .18, -2.40], [.94, 1.42, 2.40], [.062, .085, .125][nivel]), S, (p, _, l) => l > .032 && vidros.some(f => Math.abs(f(p)) < l * .6), med ? 1 : 0); c = g.corta(c, S, p => Math.max(.270 - p[1], p[1] < .945 ? p[2] - 1.0 : zc(p) - .985, p[1] < .95 ? -1.16 - p[2] : -1.665 - p[2]))[0]; for (const f of [...vidros, ...arcos]) c = g.corta(c, S, p => f(p) - .003)[1];
  const [cima, baixo] = g.corta(c, S, p => (fino ? .974 : .945) - p[1]).map(x => g.afunda(x, med ? -.026 : -.05)); if (!fino) O.poe('forro', cima).poe('painel', baixo); const por = fino ? cabine({ cima, baixo, emblema, deLado, deCima, deFrente }) : {}; // de perto o lado de dentro é de opala_dentro.js
  // vidros, borracha e friso cromado em volta
  for (const [i, f] of vidros.entries()) {
    const [v] = g.corta(inteiro, S, p => f(p) - .004); if (i === 2 && med) { for (const b of [VELA, DIV]) { const z = b === VELA ? zV : zD, l = g.lin(90, .940, 1.34), pt = s => l.map(y => deLado(z(y), y, s)).filter(q => q && f(q.p) < .002).filter((q, j, a) => j % (fino ? 6 : 15) === 0 || j === a.length - 1); for (const s of [1, -1]) O.poe('borracha', g.varre(pt(s), g.retR(.0125, .0025, .001, 1))).poe('cromo', g.varre(pt(s), g.retR(.0085, .0060, .003, 2))); } }
    O.poe(i ? 'vidroG' : 'vidroF', g.afunda(v, -.005));
    const [b] = g.corta(inteiro, S, f); for (const l0 of g.bordas(b, v => v.c)) { const l = g.passo(l0, fino ? .018 : med ? .038 : .10, med ? 2 : 0), n = fino ? 8 : med ? 5 : 3; if (med) O.poe('borracha', g.varre(l, g.elipse(.0100, .0045, n, -.001))); O.poe('cromo', g.varre(l.map(q => q).map((q, j, L) => q) && Object.assign(l.map(q => ({ ...q })), { fechado: l.fechado }), g.elipse(i === 2 ? .0085 : .0070, .0050, n, .0035))); } }
  frenteToda(O, inteiro, { fino, med, R, k }); trasToda(O, { fino, med, R, k });
  // para-choques: lâmina cromada que dá a volta na quina, com a barriga no meio da altura
  const LAM = [[-.052, -.022], [-.054, .004], [-.047, .020], [-.030, .034], [-.006, .043], [.014, .041], [.030, .030], [.041, .016], [.050, .004], [.052, -.022]];
  const lamina = (frente, y0, ang, tam) => { // corre a quina por raios de dentro para fora, assim a curva é uma só
    const sg = frente ? 1 : -1, o = [0, y0, sg * 1.45], P = g.lin(120, -ang, ang).map(a => { const d = [Math.sin(a), 0, sg * Math.cos(a)], q = S.raio(add(o, d, 1.6), mul(d, -1)); return { p: [q.p[0], y0, q.p[2]], n: norm([q.n[0], 0, q.n[2]]) }; });
    const M = g.passo(P, .02, 34).map(q => ({ p: add(q.p, q.n, .013), n: q.n })), r = g.passo(M, fino ? .028 : med ? .055 : .12, 0); return g.varre(r, frente ? LAM.map(a => [-a[0], a[1]]) : LAM, { escala: t => tam * (.62 + .38 * Math.sqrt(1 - (1 - Math.min(1, Math.min(t, 1 - t) * 22)) ** 2)) }); };
  O.poe('cromo', lamina(1, .500, .97, 1), lamina(0, .555, .87, 1)); if (med) for (const s of [1, -1]) for (const [x, fr, y] of [[.30, 1, .500], [.74, 1, .500], [.30, 0, .555], [.68, 0, .555]]) { const q = (fr ? deFrente : deTras)(s * x, y); O.poe('cromo', Pc.aponta(g.torno([[0, .006], [.007, .005], [.011, .001], [.011, -.003]], 12), add(q.p, [0, 0, fr ? 1 : -1], .067), [0, 0, fr ? 1 : -1])); }
  // caixas de roda e beiço
  for (const a of [ARCO.d, ARCO.t]) { const xi = a === ARCO.t ? .590 : .462, pt = (h, r) => [Math.max(.270, a.y + Math.sin(h) * r / a.k), a.z + Math.cos(h) * r], L = (u, v) => { const [y, z] = pt(mix(-.35, Math.PI + .35, u), a.r + .002), s = deLado(z, y); return [mix((s ? s.p[0] : .80) - .004, xi - .002, v), y, z]; }; O.poe('fundo', g.par(g.grade(L, R(48), med ? 5 : 2))); O.poe('fundo', g.par(g.grade((u, v) => { const [y, z] = pt(u * Math.PI * 2, (a.r + .004) * v); return [xi, y, z]; }, R(32), 1)));
    if (med) { const l = g.lin(R(56)).map(t => { const h = mix(-.06, Math.PI + .06, t); return deLado(a.z + Math.cos(h) * a.r, a.y + Math.sin(h) * a.r / a.k); }).filter(Boolean); O.poe('pintura', g.par(g.varre(l, [[.001, -.016], [.0005, -.004], [-.002, .0008], [-.006, .0010], [-.009, -.002]], { aberto: 1 }))); } }
  // assoalho, eixo rígido atrás, tanque, escapamento
  const cx = (a, b, c, p, r = [0, 0, 0], q = .015) => g.poe(g.bloco(a, b, c, q, med ? 2 : 1), g.M4(p, r));
  O.poe('fundo', cx(.74, .022, 1.02, [0, fino ? .248 : .262, .26]), cx(.46, .03, .40, [0, .33, 1.55]), cx(.50, .02, .10, [0, .36, 1.95]), cx(.46, .055, .36, [0, .42, -1.70]), cx(.62, .03, .06, [0, .45, -2.08]), Pc.tubo([[-.64, .325, EIXO.zt], [0, .325, EIXO.zt], [.64, .325, EIXO.zt]], .042, { n: 4, up: [0, 0, 1] }), Pc.tubo([[-.62, .28, EIXO.zd], [0, .29, EIXO.zd], [.62, .28, EIXO.zd]], .030, { n: 4, up: [0, 0, 1] }));
  if (med) O.poe('fundo', g.poe(g.bloco(.13, .12, .13, .10, 4), g.M4([0, .325, EIXO.zt])), Pc.tubo([[-.40, .270, -.55], [-.40, .265, .05]], .060, { n: 3, up: [0, 1, 0] })).poe('escape', Pc.tubo([[-.40, .285, -1.55], [-.44, .275, -1.95], [-.45, .262, -2.27]], .021, { n: 8, up: [0, 1, 0] }));
  // placas: a da frente na saia, a de trás pendurada embaixo do para-choque
  { const y1 = .385, y2 = .432, f = deFrente(0, y1), t = deTras(0, y2), df = norm([0, -.06, 1]), dt = norm([0, -.04, -1]), pf = [0, y1, f.p[2] + .030], pt = [0, y2, t.p[2] - .034]; O.poe('preto', Pc.aponta(g.bloco(.006, .070, .206, .004, 1), pf, df), Pc.aponta(g.bloco(.006, .070, .206, .004, 1), pt, dt)).poe('placa', Pc.chapa(.40, .13, add(pf, df, .004), df), Pc.chapa(.40, .13, add(pt, dt, .004), dt)); if (med) O.poe('fundo', cx(.16, .05, .02, [0, .40, f.p[2] + .008]), cx(.16, .05, .02, [0, .41, t.p[2] - .012])); }
  // retrovisor retangular preto, no canto do quebra-vento
  for (const s of [1, -1]) { const b = deLado(.590, .930, s), c = [s * .945, 1.035, .545], M = g.M4(c, [0, s * .16, 0]); O.poe('plastico', g.poe(g.bloco(.090, .058, .034, .020, fino ? 4 : 1), M)); if (med) O.poe('espelho', g.poe(Pc.chapa(.158, .092, [0, 0, -.0325], [0, 0, -1]), M)).poe('plastico', Pc.tubo([add(b.p, b.n, -.006), add(b.p, [s * .030, .022, 0]), add(c, [-s * .045, -.040, .004])], .013), Pc.aponta(g.torno([[0, .012], [.022, .010], [.030, .003], [.031, -.004]], 18), b.p, b.n)); }
  if (med) { detalhes(O, { fino, R }); if (!fino) interior(O, fino, R); } else O.poe('banco', cx(.62, .20, .30, [0, .52, .0]), cx(.60, .20, .22, [0, .56, -.72]));
  return { ...por, corpo: O.malhas(), roda: Object.fromEntries(Object.entries(roda(k)).filter(x => x[1])), eixo: EIXO };
}

// ---------- frente: grade de quatro quadros, faróis redondos na moldura quadrada e pisca na quina ----------
function frenteToda(O, pele, { fino, med, R, k }) {
  const face = (x, y) => { const a = deFrente(x, y); return { p: a.p, n: a.n }; }, tira = (pts, a, b, r = .002) => g.varre(pts, g.retR(a, b, r, fino ? 2 : 1));
  const quadro = (x0, x1, y0, y1, a, b) => O.poe('cromo', ...[y0, y1].map(y => tira(g.lin(R(24), x0 - a, x1 + a).map(x => face(x, y)), a, b, .003)), ...[x0, x1].map(x => tira(g.lin(R(8), y0 + a * .8, y1 - a * .8).map(y => face(x, y)), a, b - .0002, .003)));
  // grade
  { const [q] = g.corta(pele, S, p => grade(p) - .002), fundo = g.afunda(q, med ? -.040 : -.014); O.poe('fundo', fundo); if (med) O.poe('fundo', g.bordas(q, v => v.c).map(l => g.dobra(l, .040, .001)));
    quadro(-.499, .499, .560, .784, .0100, .0120);
    const Y = [.556, .786], ym = .671; O.poe('cromo', tira(g.lin(R(30), -.492, .492).map(x => face(x, ym)), .0075, .0085, .003), tira(g.lin(R(8), Y[0] + .006, Y[1] - .006).map(y => face(0, y)), .0085, .0090, .003));
    if (med) { const rec = (pts, d) => pts.map(q => ({ p: add(q.p, q.n, -d), n: q.n })); for (const [a, b] of [[Y[0], ym], [ym, Y[1]]]) for (let i = 1; i < 6; i++) { const y = mix(a, b, i / 6); O.poe('preto', tira(rec(g.lin(R(24), -.492, .492).map(x => face(x, y)), .012), .0036, .012, .0015)); }
      const nv = fino ? 11 : 6; for (const s of [1, -1]) for (let i = 1; i < nv; i++) { const x = s * .490 * i / nv; O.poe('preto', tira(rec(g.lin(6, Y[0] + .006, Y[1] - .006).map(y => face(x, y)), .023), .0020, .008, .0008)); }
      letras(O, 'Opala', (a, b) => { const q = face(-.400 + a, .592 + b); return { p: add(q.p, q.n, .001), n: q.n }; }, .034, fino); { const e = deCima(.335, 2.205); emblema(O, e, .017, fino, R); }; } }
  // farol fundo numa concha cromada: a moldura fica na pele e a chapa desce até o aro
  { const X = [.526, .738], Y = [.574, .769], fr = Pc.farol(FAROL.r, k), a = face(FAROL.x, FAROL.y), d = norm([.02, .0, 1]), PR = .046, c0 = [FAROL.x, FAROL.y, a.p[2] - PR], [q] = g.corta(pele, S, p => caixa(p) - .001), rf = FAROL.r + .013;
    const concha = (u, v) => { const t = u * Math.PI * 2, cx = Math.cos(t), cy = Math.sin(t), e = 1 / (Math.abs(cx) ** 40 + Math.abs(cy) ** 40) ** (1 / 40), bx = mix(X[0], X[1], .5 + cx * e * .5), by = mix(Y[0], Y[1], .5 + cy * e * .5), x = mix(bx, FAROL.x + cx * rf, v), y = mix(by, FAROL.y + cy * rf, v); return [x, y, mix(face(bx, by).p[2] - .004, c0[2] - .004, v ** .75)]; };
    O.poe('cromoR', g.par(g.grade(concha, R(72) + 8, fino ? 8 : med ? 4 : 1))); if (med) for (const l of g.bordas(q, v => v.c)) O.poe('cromoR', g.dobra(l, .016, .001));
    if (med) for (const s of [1, -1]) quadro(...(s > 0 ? X : [-X[1], -X[0]]), ...Y, .0050, .0050);
    for (const n in fr) if (med || n !== 'lampada') O.poe(n, g.par(Pc.aponta(fr[n], c0, d))); O.poe('fundo', g.par(Pc.aponta(g.torno([[.106, -.050], [0, -.078]], R(24)), c0, d))); }
  // piscas: lente âmbar, moldura e a travessa cromada no meio
  { let [q] = g.corta(pele, S, p => pisca(p) + .001); O.poe('ambar', g.afunda(q, -.004)); for (const l0 of g.bordas(g.corta(pele, S, pisca)[0], v => v.c)) O.poe('cromo', g.varre(g.passo(l0, fino ? .007 : med ? .02 : .09, 1), g.retR(.0075, .0060, .003, med ? 2 : 1)));
    if (med) for (const s of [1, -1]) { const l = []; for (let i = 0; i <= 26; i++) { const a = mix(0, Math.PI / 2, i / 26), o = [s * .74, .671, 2.12], q = S.raio(add(o, [s * Math.sin(a), 0, Math.cos(a)], .7), [-s * Math.sin(a), 0, -Math.cos(a)]); if (q && pisca(q.p) < .004) l.push(q); } if (l.length > 2) O.poe('cromo', g.varre(g.passo(l, .014, 1), g.retR(.0065, .0055, .003, 2))); } }
}
// ---------- traseira: quatro lanternas redondas ----------
function trasToda(O, { fino, med, R }) {
  const N = R(44) + 6; for (const s of [1, -1]) for (const [i, x] of lamp.entries()) {
    const q = deTras(s * x, LY), d = norm([s * .05, .03, -1]), c = add(q.p, d, -.002), P = m => Pc.aponta(m, c, d), r = LR;
    O.poe('cromo', P(g.torno([[r + .001, -.012], [r + .0015, .006], [r - .001, .0125], [r - .006, .0150], [r - .0095, .0125], [r - .010, .002]], N, { quebra: 70 }))); const ri = r - .0095, anel = t => .010 + .016 * Math.sqrt(Math.max(0, 1 - (t / ri) ** 2)) + (fino ? .0011 * Math.cos(t * 900) : 0), n = fino ? 26 : med ? 10 : 4, m0 = .0225, pf = g.lin(n, ri, m0).map(t => [t, anel(t)]);
    O.poe('vermelhoG', P(g.torno(pf, N, { quebra: 80 }))); O.poe(i ? 'piscaV' : 're', P(g.torno([[m0, anel(m0) + .001], [m0 - .002, anel(m0) + .0045], [m0 - .008, anel(m0) + .0060], [0, anel(m0) + .0066]], R(24) + 4, { quebra: 60 }))); }
  if (med) { const e = deTras(0, .735); emblema(O, e, .036, fino, R); const f = deTras(0, .825); O.poe('cromo', Pc.aponta(g.torno([[0, .008], [.009, .007], [.0125, .002], [.0125, -.002]], 18), f.p, f.n)); }
}
// emblema do jogo: disco preto com aro e a letra G
function emblema(O, e, r, fino, R) {
  const c0 = add(e.p, e.n, .009), P = m => Pc.aponta(m, c0, e.n); O.poe('preto', P(g.torno([[0, 0], [r * .9, 0], [r * .9, -.012]], R(36)))).poe('cromo', P(g.torno([[r * 1.08, -.012], [r * 1.08, .001], [r, .0042], [r * .90, .003], [r * .88, -.003]], R(44))));
  const l = g.lin(R(24)).map(t => { const a = mix(.75, 6.02, t); return { p: [.002, Math.sin(a) * r * .56, -Math.cos(a) * r * .56], n: [1, 0, 0] }; }); O.poe('cromo', P(g.varre(l, g.retR(r * .11, .0026, .001, 1))), P(g.poe(g.bloco(.0026, r * .11, r * .29, .001, 1), g.M4([.002, -r * .15, -r * .32]))));
}
// letra cursiva "Opala": traços em arame cromado. pt(a, b) devolve o ponto da pele a metros do começo e da linha de base; h = altura
const arcoL = (cx, cy, rx, ry, a0, a1, n = 12) => g.lin(n, a0, a1).map(a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]), PI = Math.PI;
const TRACO = [arcoL(.42, .5, .40, .50, 1.9, 1.9 + 2 * PI, 22).concat([[.40, .86], [.62, .98]]), [[.98, .56], [.90, -.36]], arcoL(1.17, .27, .22, .28, 2.6, -2.7, 14), arcoL(1.72, .27, .22, .28, .6, 5.6, 14).concat([[1.95, .5], [1.90, .1], [2.02, .0], [2.16, .14]]), [[2.16, .14], [2.36, .72], [2.36, .98], [2.26, .92], [2.20, .30], [2.26, .02], [2.42, .08]], arcoL(2.72, .27, .22, .28, .6, 5.6, 14).concat([[2.95, .5], [2.90, .1], [3.02, .0], [3.18, .16]])];
function letras(O, _, pt, h, fino) { for (const t of TRACO) O.poe('cromo', g.varre(t.map(([a, b]) => pt((a + b * .22) * h, b * h)), g.retR(h * .055, .0020, .0008, 1))); }

function detalhes(O, { fino, R }) {
  const n = fino ? 10 : 5; // nome atrás, na anca
  for (const s of [1, -1]) { letras(O, 'Opala', (a, b) => { const q = deLado(-2.02 + (s > 0 ? -a + .062 : a - .062), .815 + b, s); return { p: q.p, n: q.n }; }, .034, fino);
    // maçaneta: puxador fino cromado com o botão na ponta
    const l = g.lin(14).map(t => { const z = mix(-.235, -.075, t), a = deLado(z, .818, s); return { p: add(a.p, a.n, .006 + .024 * Math.min(1, Math.sin(Math.PI * clamp(t * .96 + .02)) * 1.6)), n: a.n }; }); O.poe('cromo', g.varre(l, g.elipse(.0085, .0060, n))); for (const z of [-.225, -.085]) { const a = deLado(z, .818, s); O.poe('cromo', Pc.aponta(g.torno([[0, .024], [.010, .022], [.0125, .010], [.0155, .003], [.016, -.002]], 16), a.p, a.n)); }
    // frisos: soleira cromada e fio na linha de cintura
    O.poe('cromo', g.varre(g.lin(R(40), -.655, 1.215).map(z => deLado(z, .322, s)), [[.021, -.004], [.0205, .003], [.012, .0075], [-.012, .0075], [-.0205, .003], [-.021, -.004]].map(a => [a[0], a[1]]))); }
  // limpadores: de perto são peças soltas
  const noV = (x, y, e) => { const a = S.raio([x, y, 2.2], [0, 0, -1]); return add(a.p, a.n, e); };
  if (!fino) for (const [x0, x1, y1] of [[.40, -.13, 1.022], [-.10, -.60, 1.016]]) { const b = noV(x0, .985, .012), A = noV(mix(x0, x1, .52), mix(1.0, y1, .6), .019), a0 = noV(mix(x0, x1, .12), 1.004, .008), a1 = noV(mix(x0, x1, .55), y1, .008), a2 = noV(x1, y1 + .008, .008); O.poe('preto', Pc.tubo([b, mix3(b, A, .5), A], .005, { a: .007, b: .004 }), Pc.tubo([a0, a1, a2], .0035, { a: .003, b: .007 }), Pc.aponta(g.torno([[0, .014], [.012, .012], [.015, .002], [.015, -.012]], 14), b, [0, .8, .55])); }
}
// ---------- interior ----------
export const VOLANTE = [.355, .885, .420, .200]; const BX = .355, FZ = -.02, TZ = -.69, FY = -.065, TY = -.085;
function interior(O, fino, R) {
  const n = fino ? 4 : 2, bl = (a, b, c, r, p, q = [0, 0, 0]) => g.poe(g.bloco(a, b, c, r, n), g.M4(p, q));
  // painel reto de época: capelinha larga, três mostradores, faixa de madeira
  O.poe('painel', bl(.690, .035, .13, .030, [0, .905, .770], [.05, 0, 0]), bl(.760, .085, .08, .04, [0, .815, .745], [-.08, 0, 0]), bl(.760, .030, .10, .025, [0, .715, .775]), bl(.255, .024, .085, .022, [.355, .935, .665], [.06, 0, 0]));
  O.poe('madeira', bl(.650, .050, .006, .005, [0, .835, .660], [-.08, 0, 0])); O.poe('cromo', bl(.655, .0035, .004, .003, [0, .892, .656]), bl(.655, .0035, .004, .003, [0, .778, .664])); O.poe('preto', bl(.235, .055, .008, .006, [.355, .845, .650], [.14, 0, 0]));
  for (const x of [.355 - .115, .355, .355 + .115]) { const c = [x, .848, .640], d = norm([0, .14, -1]); O.poe('mostrador', Pc.aponta(g.torno([[.044, .001], [0, .001]], R(30)), c, d)); O.poe('cromo', Pc.aponta(g.torno([[.0480, -.003], [.0480, .004], [.0455, .006], [.0435, .002]], R(30)), c, d)); }
  O.poe('preto', bl(.095, .030, .006, .005, [-.02, .835, .650], [-.08, 0, 0])); O.poe('cromo', ...[-.095, .055].map(x => Pc.aponta(g.torno([[0, .020], [.010, .018], [.012, 0]], 14), [x, .835, .650], [0, .05, -1])), bl(.055, .006, .008, .005, [-.42, .805, .655]));
  // alavanca no assoalho, pedais, túnel
  O.poe('painel', bl(.085, .060, .62, .05, [0, .305, .25])).poe('cromo', Pc.tubo([[0, .36, .36], [0, .50, .32], [0, .60, .27]], .0065)).poe('preto', g.poe(g.bloco(.022, .024, .022, .021, n), g.M4([0, .615, .262])), ...[.27, .37].map(x => bl(.030, .022, .008, .006, [x, .40, .86], [-.6, 0, 0])), bl(.022, .055, .008, .006, [.47, .37, .86], [-.7, 0, 0]));
  const vd = norm([0, .44, -.90]), vc = VOLANTE.slice(0, 3); O.poe('plastico', Pc.aponta(Pc.volante(VOLANTE[3], 1), vc, vd), Pc.tubo([vc, [.355, .815, .70]], .026), Pc.aponta(g.bloco(.014, .022, .110, .012, n), add(vc, vd, .002), vd));
  // bancos: gomos costurados
  const gomos = (w, h, e, m) => fino ? { T: m.T, V: m.V.map(v => { const a = Math.abs(v.p[0]) < w * .72 ? 1 : 0; return { ...v, n: norm(add(v.n, [1, 0, 0], a * .32 * Math.sin(v.p[0] * 105))) }; }) } : m;
  const banco = (x, z, w, y, enc = .27) => { const as = bl(w / 2, .060, .245, .055, [0, .305, .02], [-.10, 0, 0]), en = bl(w / 2 - .01, enc, .055, .052, [0, .335 + enc, -.275], [-.30, 0, 0]); return g.poe(g.junta(gomos(w / 2, 0, 0, as), gomos(w / 2, 0, 0, en)), g.M4([x, y, z])); };
  for (const x of [BX, -BX]) { O.poe('banco', banco(x, FZ, .52, FY)); O.poe('fundo', bl(.18, .04, .20, .01, [x, .27, FZ + .02])); }
  O.poe('banco', banco(0, TZ, 1.20, TY, .235)); O.poe('fundo', bl(.58, .09, .20, .02, [0, .28, TZ + .02])); O.poe('painel', bl(.68, .012, .25, .010, [0, .948, -1.40], [.0, 0, 0]), bl(.46, .24, .02, .01, [0, .50, -1.150]), bl(.800, .134, .02, .01, [0, .800, -1.150]));
  O.poe('fundo', bl(.800, .012, .92, .01, [0, .262, .10]));
  { const pe = u => { const x = mix(-.70, .70, u), h = S.raio([x, .958, 2.4], [0, 0, -1]); return [x, .945, h.p[2] - .022]; }, nu = R(30); O.poe('painel', g.grade((u, v) => { const a = pe(u); return [a[0], mix(.925, a[1], v), mix(.72, a[2], v)]; }, nu, 3), g.grade((u, v) => { const a = pe(u); return [a[0] / .70 * (deLado(.985, mix(.27, .840, v)).p[0] - .022), mix(.27, .840, v), .985]; }, nu, 4)); }
  for (const s of [1, -1]) O.poe('painel', bl(.030, .030, .19, .022, [s * .775, .660, .08])).poe('cromo', bl(.008, .010, .045, .007, [s * .795, .78, .38]), Pc.tubo([[s * .79, .60, .47], [s * .765, .60, .47], [s * .76, .55, .43]], .006)).poe('forro', bl(.13, .008, .055, .008, [s * .30, 1.300, .30], [.30, 0, 0])); O.poe('preto', bl(.105, .026, .010, .009, [0, 1.245, .42], [.15, 0, 0]));
}
// roda de aço prata com calota cromada pequena
function roda(k) { const r = Pc.roda({ r: EIXO.r, aro: .190, larg: .165, k, furos: 0, calota: 1 }); r.rodaP = r.roda; delete r.roda; if (r.cromo) r.cromo = { T: r.cromo.T, V: r.cromo.V.map(v => ({ ...v, p: [v.p[0] + .004, v.p[1] * 1.13, v.p[2] * 1.13] })) }; if (k > .3) r.cromoR = g.torno([[.2035, .0745], [.2050, .0775], [.2010, .0800], [.1960, .0775], [.1945, .0720]], Math.round(80 * k), { quebra: 80 }); return r; }
