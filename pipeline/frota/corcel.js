// Ford Corcel II LDO 1.6 (1980 a 1983), duas portas: montagem. A pele está em corcel_forma.js e as peças comuns em oficina.js.
// Vidros, porta, farol, grade e tampa foram riscados em quatro fotos de catálogo da época e levados para a pele pela câmera de cada foto.
import * as g from './geo.js'; import * as F from './corcel_forma.js'; import * as Pc from './pecas.js'; import * as M from './oficina.js'; import { dentro } from './corcel_dentro.js';
const { add, mul, norm, mix, suave, sub } = g, { S, EIXO, ARCO } = F, { lado, visto, sim } = M;
const dlo = lado([[.747, .918], [.50, 1.112], [.225, 1.294], [-.30, 1.297], [-.792, 1.286], [-1.06, 1.112], [-1.305, .905], [-.90, .908], [-.48, .908], [.21, .912]], .018, 1), vD = lado([[.650, .932], [.370, 1.146], [.190, 1.266], [-.10, 1.272], [-.405, 1.266], [-.412, 1.088], [-.402, .930], [.15, .930]], .014, 1), vT = lado([[-1.225, .930], [-1.03, 1.100], [-.780, 1.262], [-.478, 1.272], [-.490, 1.06], [-.500, .930], [-.89, .930]], .014, 1);
const porta = lado([[.779, .92], [.848, .707], [.856, .473], [.836, .340], [-.516, .345], [-.549, .534], [-.546, .738], [-.490, .90], [-.45, 1.0], [.6, .99]], .008);
const brisa = visto([0, .78, .63], sim([[0, .955, .895], [.37, .940, .872], [.662, .922, .780], [.680, .950, .735], [.618, 1.078, .583], [.536, 1.272, .322], [.510, 1.293, .310], [.281, 1.306, .337], [0, 1.311, .355]]), .012, 0, 1), brisaF = p => Math.max(brisa(p), -p[2]);
const vigia = visto([0, .89, -.45], sim([[0, .986, -1.630], [.50, .982, -1.625], [.574, .990, -1.600], [.520, 1.130, -1.310], [.456, 1.294, -.990], [.430, 1.308, -.975], [0, 1.313, -.970]]), .012, 0, 1), vigiaF = p => Math.max(vigia(p), p[2] + .5);
const plano = M.poli(sim([[0, 1.028], [.43, 1.026], [.612, 1.000], [.632, 1.05], [.642, 1.444], [.622, 1.807], [.594, 2.050], [.590, 2.4], [0, 2.4]]), .01, 1), capo = p => Math.max(plano(p[0], p[2]), .738 - p[1]);
const tampa = p => Math.max(Math.abs(p[0]) - mix(.590, .632, suave(-1.65, -2.1, p[2])), p[2] + 1.665, .752 - p[1]);
const farol = (() => { const f = visto([.42, .05, .90], [[.442, .708, 2.092], [.682, .716, 2.031], [.736, .710, 1.970], [.741, .550, 1.902], [.686, .564, 2.032], [.446, .556, 2.090]], .008, 1, 1); return p => p[2] < 1.7 ? 1 : f(p); })(), pisca = p => .676 + .06 * (.71 - p[1]) - Math.abs(p[0]);
const grade = p => p[2] < 1.7 ? 1 : Math.max(Math.abs(p[0]) - .432, Math.abs(p[1] - .632) - .077);
const moldura = p => p[2] < 1.7 ? 1 : Math.min(farol(p) - .012, Math.max(Math.abs(p[0]) - .50, Math.abs(p[1] - .632) - .089));
const lant = p => p[2] > -1.7 ? 1 : Math.max(.405 - Math.abs(p[0]), Math.abs(p[1] - .645) - .072, p[2] + 2.075), re = p => Math.abs(p[0]) - .475, seta = p => Math.max(.622 - Math.abs(p[0]), -1);
const vinco = z => mix(mix(.546, .480, suave(-1.42, -.80, z)), mix(.461, .528, suave(1.35, 1.85, z)), suave(-.4, 1.0, z));
const barriga = p => { const z = p[2]; return p[1] - mix(mix(.285, .340, suave(1.5, 1.68, z)), .352, suave(-.9, -1.45, z)) - .08 * suave(-1.85, -2.1, z); };
const arcos = [ARCO.d, ARCO.t].map(a => p => Math.max(a.f(p[2], p[1]), .5 - Math.abs(p[0])));
export const MATERIAIS = { fundoF: [0xb9bdc2, .2, .9, 0, 2], lenteD: [0xe8ecee, .05, 0, 1, 8, .20], ambarD: [0xb54e05, .14, 0, 1, 4], vermelhoD: [0x7a0a10, .14, 0, 1, 3], plastico: [0x202124, .62, 0, 0, 0], calota: [0x9a9ea2, .20, .92, .3, 6], calotaE: [0x17181a, .5, .4, 0, 6],
  // de dentro: plástico marrom, madeira imitada, tecido caramelo de gomos e carpete
  marromP: [0x3f2a1f, .6, 0, 0, 19], marromE: [0x281a14, .62, 0, 0, 19], tetoC: [0xa39a88, .85, 0, 0, 19], caramelo: [0x9c5426, .95, 0, 0, 17], carameloV: [0x8f6526, .75, 0, 0, 19], carpeteM: [0x2f1c16, 1, 0, 0, 18], madeiraC: [0x57351f, .38, 0, .3, 19], volanteM: [0x5c3a28, .55, 0, 0, 19] };
export const ALIVIO = { solta: 1, roda: [.00025, .0015], erro: [.0006, .0021, .010], peso: [.012, .012, .012], miudo: { erro: [.0005, .0012], peso: [.20, .14], de: ['pintura'] }, grosso: { erro: [.0015, .004], peso: .001, de: ['fundo'] } };
export function carro(nivel = 0) {
  const E = M.oficina(F, nivel, { A0: [-.95, .16, -2.30], B0: [.95, 1.44, 2.30] }), { O, R, fino, med, P, deLado, deFrente, deTras, deCima } = E, vidros = [brisaF, vigiaF, dlo], luzes = [farol, lant];
  const inteiro = E.casca([...vidros, ...luzes, grade, ...arcos, ...(med ? [vD, vT, porta, capo, tampa] : [])], med ? [p => Math.abs(p[0]) < .6 || p[1] > .8 ? 1 : Math.max(0, Math.min(...[ARCO.d, ARCO.t].map(a => Math.abs(a.f(p[2], p[1]) - .045))) - .012)] : [], barriga);
  E.lataria(inteiro, { buracos: [...vidros, ...luzes, grade, ...arcos], portas: [porta, capo, tampa] });
  // caixilho preto dos vidros de lado, com o friso cromado em volta de tudo
  { let [q] = g.corta(inteiro, S, dlo); for (const f of [vD, vT]) q = g.corta(q, S, f)[1]; O.poe('preto', g.afunda(q, -.003)); for (const l of E.risco(inteiro, dlo, .016)) O.poe('cromo', g.varre(l, g.elipse(.0085, .0055, fino ? 8 : 4, .001))); E.vidro(inteiro, vD, { borracha: [.006, .004, -.001] }); E.vidro(inteiro, vT, { borracha: [.006, .004, -.001] });
    O.poe('preto', ...[1, -1].map(s => { const l = g.lin(R(10), .915, 1.156).map(y => { const a = deLado(mix(.46, .37, (y - .915) / .241), y, s); return { p: add(a.p, a.n, -.002), n: a.n }; }); return g.varre(s > 0 ? l : l.reverse(), g.retR(.009, .006, .002, 1)); })); }
  E.vidro(inteiro, brisaF, { mat: 'vidroF', borracha: [.012, .0040, -.001], friso: [.0060, .0050, .001, .007] }); E.vidro(inteiro, vigiaF, { mat: 'vidroG', borracha: [.012, .0040, -.001], friso: [.0060, .0050, .001, .007] });
  E.forro([brisaF, vigiaF, vD, vT], arcos, { cinta: .90, zF: .82, zT: -1.62, y0: .30, cor: 'tetoC' });
  { let [q] = g.corta(inteiro, S, moldura); for (const f of [farol, grade]) q = g.corta(q, S, f)[1]; O.poe('preto', g.afunda(q, -.003)); }
  // faróis: refletor retangular fundo, seta âmbar na quina e lente frisada
  { const [h] = g.corta(inteiro, S, p => farol(p) + .002); if (!med) O.poe('refletor', g.afunda(h, -.006)); else {
      for (const l of E.risco(inteiro, farol, .012)) O.poe('preto', g.varre(l, g.elipse(.0045, .0035, 6, -.002))); const [sq, fr] = g.corta(h, S, pisca);
      for (const l0 of g.bordas(fr, v => v.c)) { const l = g.passo(l0, fino ? .008 : .02, 0), s = Math.sign(l[0].p[0]), d = norm([s * .10, 0, 1]), c = M.meio(l); O.poe('fundoF', M.tigela(l, c, d, .010, .075, fino ? 14 : 5, 2.4, .003, 14)).poe('lampada', P(g.torno([[0, .012], [.008, .009], [.011, 0], [.011, -.02]], R(18) + 4), add(c, d, -.050), d)); }
      O.poe('ambarD', g.afunda(sq, -.002));
      // lente com frisos verticais
      const L = fino ? g.refina(fr, S, (p, _, l) => l > .007, 3) : fr, on = fino ? { T: L.T, V: L.V.map(v => { const t = Math.sin(v.p[0] * 420), e = Math.cos(v.p[0] * 420); return { ...v, p: add(v.p, v.n, -.0006 + t * .0006), n: norm(add(v.n, [-e * .26, 0, 0])) }; }) } : L; O.poe('lenteD', on); for (const s of [1, -1]) { const l = g.lin(R(8), .566, .712).map(y => { const a = S.raio([s * (.676 + .06 * (.71 - y)), y, 2.6], [0, 0, -1]); return { p: a.p, n: a.n }; }); O.poe('preto', g.varre(l, g.elipse(.0022, .0018, 5))); } } }
  // grade preta de réguas finas, e o friso cromado que emoldura a frente toda
  { E.chapa(inteiro, grade, 'fundo', med ? -.045 : -.010, 'preto'); for (let i = 0; i < 7; i++) { const y = .572 + i * .0205, l = g.lin(R(40), -.430, .430).map(x => ({ p: [x, y, deFrente(x, y).p[2]], n: [0, 0, 1] })); O.poe('plastico', g.varre(l, med ? [[-.0045, -.036], [-.0050, -.006], [-.0025, -.0020], [.0025, -.0020], [.0045, -.006], [.0045, -.036]] : [[-.006, -.02], [0, -.002], [.006, -.02]])); if (med) O.poe('cromoE', g.varre(l.map(v => ({ ...v, p: add(v.p, [0, 0, -.0015]) })), g.elipse(.0011, .0012, 4))); }
    for (const l of E.risco(inteiro, moldura, .02)) O.poe('cromo', g.varre(l, g.elipse(.0065, .0055, fino ? 8 : 4, .001)));
    if (med) { const e = deFrente(0, .650); M.emblema(O, [0, .650, e.p[2] + .004], [0, 0, 1], .58, R, { largo: 1.8, fundo: 'verniz' }); } }
  // para-choques cromados com faixa de borracha, garras pretas e ponteiras; friso cromado no vinco baixo da lateral
  const PF = [[-.012, -.02], [-.012, .058], [-.004, .062], [.014, .061], [.030, .054], [.040, .040], [.043, .024], [.043, -.02]], PB = [[-.045, -.02], [-.045, .026], [-.041, .044], [-.028, .056], [-.012, .060], [-.011, -.02]];
  for (const [y, z0, fr] of [[.478, 1.872, 1], [.506, -1.985, 0]]) { const l = E.volta(y, fr ? 1.4 : -1.3, fr, .022).filter(v => fr ? v.p[2] > z0 : v.p[2] < z0).map(v => ({ ...v, p: add(v.p, v.n, .028 * suave(.735, .60, Math.abs(v.p[0])) + .006) })); O.poe('cromo', g.varre(l, med ? PF : [[-.045, -.02], [-.035, .055], [.032, .055], [.043, -.02]])); if (med) { O.poe('plastico', g.varre(l, PB));
      for (const v of [l[0], l.at(-1)]) O.poe('plastico', P(g.bloco(.036, .047, .012, .010, 3), add(v.p, v.n, .030), v.n)); for (const s of [1, -1]) { const v = l.reduce((a, q) => Math.abs(q.p[0] - s * .345) < Math.abs(a.p[0] - s * .345) ? q : a); O.poe('plastico', P(g.bloco(.036, .066, .026, .010, 4), add(v.p, v.n, .046), v.n)); } } }
  for (const [a, b] of [[-.745, .955], [-1.99, -1.475]]) E.faixaLado(a, b, vinco, [[-.0085, -.002], [-.0075, .0045], [-.003, .0070], [.003, .0070], [.0075, .0045], [.0085, -.002]], 'cromo', {}, b - a > 1 ? 60 : 14);
  // lanternas retangulares que dobram a quina: ré por dentro, vermelho no meio e seta âmbar por fora, frisadas ao comprido
  { const [h] = g.corta(inteiro, S, p => lant(p) + .0025); if (med) for (const l of E.risco(inteiro, lant, .012)) O.poe('cromo', g.varre(l, g.elipse(.0045, .0045, 6, .001))); const fr = m => { if (!fino) return m; const q = g.refina(m, S, (p, _, l) => l > .0065, 3); return { T: q.T, V: q.V.map(v => { const t = Math.sin(v.p[1] * 420), e = Math.cos(v.p[1] * 420); return { ...v, p: add(v.p, v.n, .002 + t * .0007), n: norm(add(v.n, [0, -e * .30, 0])) }; }) }; };
    const [r, r1] = g.corta(h, S, re), [a, v] = g.corta(r1, S, p => seta(p)); O.poe('re', fr(r)).poe('ambarD', fr(v)).poe('vermelhoD', fr(a)); if (med) for (const q of [r, v]) for (const l of g.bordas(q, v => v.c)) O.poe('preto', g.varre(l, g.elipse(.0018, .0030, 5))); }
  for (const [k, a] of [['d', ARCO.d], ['t', ARCO.t]]) E.caixaRoda(g.macia([[a.l[0][0], .315], ...a.l, [a.l.at(-1)[0], .315]], 2).slice(0, -1), a, .47);
  E.embaixo({ y: .315, zF: 1.0, zT: -.85, w: .64, yT: .36, cano: [-.40, .345, -2.10] }); E.placa(.366, 1, { e: .100 }); E.placa(.648, 0, { e: .012 });
  E.retrovisor({ c: [.855, .985, .500], w: .080, h: .050, f: .062, q: 5, vira: .14, base: [.555, .945], braco: [.026, .020] }); if (med) O.poe('preto', ...[1, -1].map(s => { const b = deLado(.560, .950, s); return P(g.bloco(.006, .026, .050, .006, 2), b.p, b.n); }));
  if (med) {
    // maçanetas cromadas, grelha do ar, nome na tampa, fecho, antena no para-lama
    E.macaneta([-.342, .808], { w: .072, h: .0125, chave: [-.460, .803] }); const no = x0 => (a, b) => { const h = deTras(x0 - a, .785 + b); return { p: h.p, n: h.n }; }; M.escreve(O, 'CORCEL II', .026, .0050, no(.600), 'cromo', .0020, 1.05); M.escreve(O, 'LDO', .026, .0050, no(-.440), 'cromo', .0020, 1.05);
    for (let i = 0; i < 36; i++) { const x = mix(-.305, .305, i / 35), l = [.930, .960, .990, 1.012].map(z => { const a = deCima(x, z - .10 * x * x); return { p: add(a.p, a.n, .0008), n: a.n }; }); O.poe('fundo', g.varre(l, g.elipse(.0042, .0010, 6))); }
    { const f = deTras(0, .785); O.poe('cromo', P(g.torno([[0, .006], [.012, .006], [.015, .002], [.015, -.002]], 20), f.p, f.n)); const a = deCima(.690, .970); E.antena(a.p, norm([0, 1, -.10]), .78); }
    E.limpadores([[.10, .58, .968, .978], [-.44, .06, .966, .980]]);
  }
  if (!fino) O.poe('banco', E.cx(.58, .22, .28, [0, .56, -.12]), E.cx(.58, .24, .22, [0, .58, -.86]), E.cx(.60, .02, .30, [0, .895, -1.12])).poe('painel', E.cx(.60, .09, .14, [0, .83, .62]));
  return { ...(fino ? dentro() : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(roda(nivel === 0 ? 1 : E.k)).filter(x => x[1])), eixo: EIXO };
}
// Roda esportiva de aço aro 13, cromada: cinco braços largos que afinam para o miolo e dez recortes na beira
const roda = k => M.rodaDe({ r: EIXO.r, aro: .182, larg: .175, mat: 'calota', tambor: 'calotaE', cubo: 0, prof: .014, furo: (R, a) => { const f = n => { const t = a / (Math.PI * 2) * n; return Math.abs(t - Math.round(t)) / n * Math.PI * 2 * R; }, x = f(5), y = f(10); return Math.min(Math.hypot(Math.max(0, Math.abs(R - .093) - .017), Math.max(0, x - .628 * R + .031)) - .010, Math.hypot(Math.max(0, Math.abs(R - .153) - .003), y) - .010); }, perfil: [[.188, -.004], [.185, .004], [.178, .005], [.170, -.002], [.163, -.016], [.140, -.020], [.126, -.010], [.110, -.004], [.098, -.002], [.082, -.002], [.066, .004], [.050, .006], [.036, .004], [.033, .012], [.020, .016], [.0006, .017]] }, k);
