// Ford Del Rey Ghia 1.8, duas portas (1989 a 1991): montagem. A pele está em delrey_forma.js e as peças comuns em oficina.js.
// Vidros, porta, farol, grade e lanterna foram riscados em seis fotos do mesmo carro e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as F from './delrey_forma.js'; import * as Pc from './pecas.js'; import * as M from './oficina.js'; import { dentro } from './delrey_dentro.js';
const { add, mul, norm, mix, suave, sub } = g, { S, EIXO, ARCO } = F, { lado, visto, sim } = M;
const DLO = [[.739, .944], [.450, 1.140], [.161, 1.320], [-.380, 1.325], [-.898, 1.323], [-1.012, 1.124], [-1.130, .911], [-.519, .911], [.145, .908], [.634, .908]].map(([z, y]) => [z, y]);
const dlo = lado(DLO, .018, 1), vD = lado([[.600, .930], [.380, 1.118], [.133, 1.291], [-.140, 1.302], [-.415, 1.302], [-.443, 1.117], [-.468, .928], [.075, .926]], .014, 1), vT = lado([[-.499, 1.300], [-.691, 1.302], [-.883, 1.300], [-.988, 1.123], [-1.094, .934], [-.825, .930], [-.563, .928]], .014, 1);
const portaD = lado([[.765, .939], [.818, .845], [.849, .754], [.862, .614], [.853, .521], [.824, .425], [.775, .338], [-.538, .338], [-.545, .495], [-.542, .638], [-.533, .778], [-.516, .914], [-.45, 1.0], [.6, .99]], .008);
const brisa = visto([0, .75, .66], sim([[0, .984, .893], [.30, .982, .884], [.676, .972, .805], [.690, 1.000, .765], [.612, 1.150, .555], [.527, 1.318, .305], [.505, 1.332, .300], [0, 1.343, .335]]), .012, 0, 1), brisaF = p => Math.max(brisa(p), -p[2]);
const vigia = visto([0, .72, -.69], sim([[0, .954, -1.362], [.40, .955, -1.361], [.655, .960, -1.352], [.660, .985, -1.330], [.536, 1.318, -.992], [.515, 1.330, -.982], [0, 1.341, -.983]]), .012, 0, 1), vigiaF = p => Math.max(vigia(p), p[2] + .5);
const capo = (() => { const f = g.poli(sim([[0, .925], [.36, .912], [.610, .862], [.655, .905], [.672, 1.09], [.686, 1.36], [.676, 1.687], [.632, 1.922], [.602, 2.045], [.600, 2.3], [0, 2.3]]), .01); return p => Math.max(f(p[0], p[2]), .792 - p[1]); })();
const tampa = p => Math.max(Math.abs(p[0]) - .650, p[2] + 1.400, .747 - p[1]);
const FAROL = [[.385, .737, 2.112], [.560, .755, 2.095], [.690, .768, 2.070], [.768, .770, 2.030], [.765, .690, 1.985], [.765, .600, 1.950], [.735, .592, 2.040], [.660, .575, 2.094], [.327, .556, 2.119]], farol = (() => { const f = visto([.42, .05, .90], FAROL, .010, 1, 1); return p => p[2] < 1.7 ? 1 : f(p); })();
const pisca = p => .688 - .02 * (p[1] - .66) - Math.abs(p[0]); // divisa entre o farol e a seta da quina
const grade = (() => { const f = M.poli(sim([[0, .553], [.300, .553], [.348, .733], [0, .737]]), .008, 1); return p => p[2] < 1.7 ? 1 : f(p[0], p[1]); })();
const neblina = p => p[2] < 1.7 ? 1 : Math.max(Math.abs(Math.abs(p[0]) - .490) - .075, Math.abs(p[1] - .372) - .026);
const LANT = [[.306, .737, -2.115], [.560, .742, -2.103], [.700, .738, -2.055], [.722, .735, -2.018], [.722, .670, -1.996], [.722, .597, -1.972], [.708, .592, -2.056], [.548, .598, -2.098], [.262, .598, -2.110]], lant = (() => { const f = visto([.45, 0, -.89], LANT, .008, 1, 1); return p => p[2] > -1.7 ? 1 : f(p); })();
const meiaL = p => .660 - p[1], re = p => Math.max(Math.abs(Math.abs(p[0]) - .362) - .050, Math.abs(p[1] - .6985) - .0215);
const barriga = p => { const z = p[2]; return p[1] - mix(mix(.272, .330, suave(1.5, 1.68, z)), .352, suave(-.9, -1.45, z)) - .10 * suave(-1.78, -1.95, z); };
const arcos = [ARCO.d, ARCO.t].map(a => p => Math.max(a.f(p[2], p[1]), .5 - Math.abs(p[0])));
export const MATERIAIS = { barraG: [0x5d646e, .34, .55, .4, 0], fundoF: [0xb9bdc2, .2, .9, 0, 2], lenteD: [0xe8ecee, .05, 0, 1, 8, .20], ambarD: [0xcc5f08, .14, 0, 1, 4], vermelhoD: [0x6a0a10, .14, 0, 1, 3], plastico: [0x2c2d31, .62, 0, 0, 0], calota: [0x9fa3a7, .34, .55, .4, 6], calotaE: [0x3c3f43, .5, .4, 0, 6],
  // de dentro: plásticos cinza-azulados, veludo de gomos e carpete
  cinzaP: [0x5b6069, .62, 0, 0, 19], cinzaE: [0x3d4148, .62, 0, 0, 19], cinzaC: [0x8f9298, .85, 0, 0, 19], veludo: [0x59606c, .95, 0, 0, 17], veludoE: [0x6d7480, .95, 0, 0, 17], carpete: [0x363a42, 1, 0, 0, 18], volanteD: [0x26272a, .7, 0, 0, 19] };
export const ALIVIO = { solta: 1, roda: [.00025, .0015], erro: [.0006, .0021, .010], peso: [.012, .012, .012], miudo: { erro: [.0005, .0012], peso: [.20, .14], de: ['pintura'] }, grosso: { erro: [.0015, .004], peso: .001, de: ['fundo'] } };
export function carro(nivel = 0) {
  const E = M.oficina(F, nivel, { A0: [-.95, .16, -2.30], B0: [.95, 1.44, 2.30] }), { O, R, fino, med, P, deLado, deFrente, deTras, deCima } = E, vidros = [brisaF, vigiaF, dlo], luzes = [farol, lant];
  const inteiro = E.casca([...vidros, ...luzes, grade, ...arcos, ...(med ? [vD, vT, portaD, capo, tampa, neblina] : [])], med ? [p => Math.abs(p[0]) < .6 || p[1] > .8 ? 1 : Math.max(0, Math.min(...[ARCO.d, ARCO.t].map(a => Math.abs(a.f(p[2], p[1]) - .045))) - .012)] : [], barriga);
  E.lataria(inteiro, { buracos: [...vidros, ...luzes, grade, ...arcos, ...(med ? [neblina] : [])], portas: [portaD, capo, tampa] });
  // caixilho preto dos vidros de lado, com o friso cromado em volta de tudo
  { let [q] = g.corta(inteiro, S, dlo); for (const f of [vD, vT]) q = g.corta(q, S, f)[1]; O.poe('preto', g.afunda(q, -.003)); for (const l of E.risco(inteiro, dlo, .016)) O.poe('cromo', g.varre(l, g.elipse(.0085, .0055, fino ? 8 : 4, .001))); E.vidro(inteiro, vD, { borracha: [.006, .004, -.001] }); E.vidro(inteiro, vT, { borracha: [.006, .004, -.001] });
    O.poe('preto', ...[1, -1].map(s => { const l = g.lin(R(10), .915, 1.180).map(y => { const a = deLado(.366, y, s); return { p: add(a.p, a.n, -.002), n: a.n }; }); return g.varre(s > 0 ? l : l.reverse(), g.retR(.009, .006, .002, 1)); })); }
  E.vidro(inteiro, brisaF, { mat: 'vidroF', borracha: [.012, .0040, -.001], friso: [.0060, .0050, .001, .007] }); E.vidro(inteiro, vigiaF, { mat: 'vidroG', borracha: [.012, .0040, -.001], friso: [.0060, .0050, .001, .007] });
  E.forro([brisaF, vigiaF, vD, vT], arcos, { cinta: .90, zF: .80, zT: -1.42, y0: .30, cor: 'cinzaC' });
  // faróis: refletor retangular fundo, seta âmbar na quina e lente frisada
  { const [h] = g.corta(inteiro, S, p => farol(p) + .002); if (!med) O.poe('refletor', g.afunda(h, -.006)); else {
      for (const l of E.risco(inteiro, farol, .012)) O.poe('preto', g.varre(l, g.elipse(.0045, .0035, 6, -.002))); const [sq, fr] = g.corta(h, S, pisca);
      for (const l0 of g.bordas(fr, v => v.c)) { const l = g.passo(l0, fino ? .008 : .02, 0), s = Math.sign(l[0].p[0]), d = norm([s * .10, 0, 1]), c = M.meio(l); O.poe('fundoF', M.tigela(l, c, d, .010, .075, fino ? 14 : 5, 2.4, .003, 14)).poe('lampada', P(g.torno([[0, .012], [.008, .009], [.011, 0], [.011, -.02]], R(18) + 4), add(c, d, -.050), d)); }
      O.poe('fundoF', g.afunda(sq, -.020)); for (const l of g.bordas(sq, v => v.c)) O.poe('fundoF', g.dobra(l, .020, .001)); for (const s of [1, -1]) { const a = S.raio([s * 1.3, .70, 2.6], norm([-s * .55, -.01, -.60])); O.poe('ambarD', P(g.bloco(.010, .030, .026, .009, 3), add(a.p, a.n, -.016), a.n)); }
      // lente com frisos verticais
      const L = fino ? g.refina(h, S, (p, _, l) => l > .007, 3) : h, on = fino ? { T: L.T, V: L.V.map(v => { const t = Math.sin(v.p[0] * 420), e = Math.cos(v.p[0] * 420); return { ...v, p: add(v.p, v.n, -.0006 + t * .0006), n: norm(add(v.n, [-e * .26, 0, 0])) }; }) } : L; O.poe('lenteD', on); for (const s of [1, -1]) { const l = g.lin(R(8), .585, .764).map(y => { const a = S.raio([s * .690, y, 2.6], [0, 0, -1]); return { p: a.p, n: a.n }; }); O.poe('preto', g.varre(l, g.elipse(.0022, .0018, 5))); } } }
  // grade: três lâminas grossas da cor grafite num vão escuro
  { const b = E.chapa(inteiro, grade, 'fundo', med ? -.050 : -.010, 'preto'); if (med) for (const l of E.risco(inteiro, grade, .014)) O.poe('preto', g.varre(l, g.elipse(.005, .004, 6, -.002)));
    for (const [y, w] of [[.703, .336], [.647, .322], [.591, .307]]) { const l = g.lin(R(40), -w, w).map(x => { const a = deFrente(x, y); return { p: [x, y, a.p[2]], n: [0, 0, 1] }; }); O.poe('barraG', g.varre(l, med ? [[-.0185, -.040], [-.0195, -.012], [-.012, -.0035], [.004, -.0005], [.0150, -.003], [.0185, -.010], [.0185, -.040]] : [[-.019, -.02], [-.012, -.003], [.016, -.003], [.018, -.02]])); }
    if (med) { const e = deFrente(0, .647); M.emblema(O, [0, .647, e.p[2] + .004], [0, 0, 1], .62, R, { largo: 1.7, fundo: 'verniz' }); } }
  // para-choques pretos com friso cromado no meio, e o borrachão que corre entre os arcos
  const PF = h => [[-h, -.030], [-h, .030], [-h + .010, .046], [-h * .3, .054], [h - .022, .054], [h - .006, .046], [h, .034], [h, -.030]];
  const pc = (y, h, z0, fr, ate) => { const l = E.volta(y, z0, fr, .022); O.poe('plastico', g.varre(l, med ? PF(h) : [[-h, -.02], [-h, .045], [h, .045], [h, -.02]])); if (med) { const c = l.filter(v => Math.abs(v.p[0]) < ate); O.poe('cromo', g.varre(c.map(v => ({ p: add(add(v.p, v.n, .048), [0, h - .008, 0]), n: v.n })), g.retR(.0095, .0050, .004, 2))); } };
  pc(.508, .064, 1.80, 1, .60); pc(.524, .062, -1.80, 0, .665);
  for (const [a, b] of [[1.655, 1.86], [-.735, .945], [-1.86, -1.45]]) { const n = a < -.7 && b > 0 ? 60 : 14; E.faixaLado(a, b, .503, [[-.040, -.006], [-.038, .010], [-.030, .0145], [.030, .0145], [.038, .010], [.040, -.006]], 'plastico', {}, n); E.faixaLado(a + .004, b - .004, .5455, [[-.0065, -.002], [-.0065, .0125], [-.003, .0155], [.004, .0155], [.0075, .0125], [.0075, -.002]], 'cromo', {}, n); }
  // lanternas: seta âmbar em cima com a ré no meio, vermelho embaixo, frisadas ao comprido
  { const [h] = g.corta(inteiro, S, p => lant(p) + .0025); if (med) for (const l of E.risco(inteiro, lant, .012)) O.poe('preto', g.varre(l, g.elipse(.0045, .0040, 6, -.001))); const fr = m => { if (!fino) return m; const q = g.refina(m, S, (p, _, l) => l > .0065, 3); return { T: q.T, V: q.V.map(v => { const t = Math.sin(v.p[1] * 520), e = Math.cos(v.p[1] * 520); return { ...v, p: add(v.p, v.n, .002 + t * .0007), n: norm(add(v.n, [0, -e * .30, 0])) }; }) }; };
    const [em, de] = g.corta(h, S, meiaL); O.poe('vermelhoD', fr(g.corta(de, S, p => meiaL(p) - .003)[1])); const [r, a] = g.corta(em, S, re); O.poe('ambarD', fr(a)).poe('re', med ? fr(r) : r); O.poe('preto', g.corta(de, S, p => meiaL(p) - .003)[0]); if (med) for (const l of g.bordas(r, v => v.c)) O.poe('preto', g.varre(l, g.elipse(.0018, .0030, 5))); }
  for (const [k, a] of [['d', ARCO.d], ['t', ARCO.t]]) E.caixaRoda(g.macia([[a.l[0][0], .315], ...a.l, [a.l.at(-1)[0], .315]], 2).slice(0, -1), a, .47);
  E.embaixo({ y: .285, zF: 1.0, zT: -.85, w: .64, yT: .36, cano: [-.40, .355, -2.03] }); E.placa(.440, 1, { e: .062 }); E.placa(.672, 0, { e: .012 });
  E.retrovisor({ c: [.868, .985, .455], w: .088, h: .052, f: .070, q: 5, vira: .14, base: [.520, .945], braco: [.030, .022] }); if (med) O.poe('preto', ...[1, -1].map(s => { const b = deLado(.560, .950, s); return P(g.bloco(.006, .026, .050, .006, 2), b.p, b.n); }));
  if (med) {
    // faróis de neblina na saia, maçanetas, nome na tampa, fecho, antena no para-lama
    E.chapa(inteiro, neblina, 'fundoF', -.030, 'preto'); E.chapa(inteiro, p => neblina(p) + .003, 'lenteD', -.003);
    E.macaneta([-.342, .814], { w: .070, h: .0125, chave: [-.460, .811] }); M.escreve(O, 'DEL REY', .026, .0050, (a, b) => { const h = deTras(.630 - a, .790 + b); return { p: h.p, n: h.n }; }, 'cromo', .0020, 1.15); M.escreve(O, '1.8', .026, .0050, (a, b) => { const h = deTras(.318 - a, .790 + b); return { p: h.p, n: h.n }; }, 'cromo', .0020, .9);
    { const f = deTras(0, .812); O.poe('cromo', P(g.torno([[0, .006], [.012, .006], [.015, .002], [.015, -.002]], 20), f.p, f.n)); const e = deTras(-.562, .796); M.emblema(O, add(e.p, e.n, .003), e.n, .50, R, { largo: 1.8, fundo: 'verniz' }); const a = deCima(.705, .985); E.antena(a.p, norm([0, 1, -.10]), .78); }
    E.limpadores([[.10, .58, 1.000, 1.010], [-.44, .06, .998, 1.012]]); O.poe('preto', g.varre(g.lin(R(40), -.60, .60).map(x => { const a = S.raio([x, 1.4, .915 - .11 * x * x], [0, -1, 0]); return { p: a.p, n: a.n }; }), g.retR(.012, .0015, .001, 1)));
  }
  if (!fino) O.poe('banco', E.cx(.58, .22, .28, [0, .56, -.12]), E.cx(.58, .24, .22, [0, .58, -.86]), E.cx(.60, .02, .30, [0, .895, -1.12])).poe('painel', E.cx(.60, .09, .14, [0, .83, .62]));
  return { ...(fino ? dentro() : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(roda(nivel === 0 ? 1 : E.k)).filter(x => x[1])), eixo: EIXO };
}
// Calota do Ghia, aro 13: disco liso no meio e uma coroa de vinte e duas aletas
const roda = k => M.rodaDe({ r: EIXO.r, aro: .182, larg: .180, mat: 'calota', tambor: 'calotaE', cubo: 0, prof: .010, furo: (R, a) => { const n = 22, t = a / (Math.PI * 2) * n, x = Math.abs(t - Math.round(t)) / n * Math.PI * 2 * R; return Math.max(Math.hypot(Math.max(0, Math.abs(R - .131) - .018), x) - .0078, 0 * R - 1); }, perfil: [[.188, -.010], [.185, -.002], [.178, .001], [.170, -.004], [.162, -.009], [.150, -.010], [.128, -.004], [.110, .003], [.102, .001], [.0985, -.004], [.095, .001], [.088, .007], [.060, .011], [.030, .012], [.0006, .012]] }, k);
