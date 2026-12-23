// Gol "bolinha": montagem. A pele está em gol_forma.js, as peças comuns em pecas.js.
import * as g from './geo.js'; import * as F from './gol_forma.js'; import * as Pc from './pecas.js'; import { dentro as cabine } from './gol_dentro.js';
const { add, sub, mul, norm, mix, suave, clamp } = g, { S, SC, SR, EIXO, ARCO, LINHA } = F, poli = (p, r, v = 2) => g.poli(g.macia(p, v), r), sim = P => [...P, ...P.slice().reverse().map(p => [-p[0], p[1]]).filter(p => p[0] !== 0)];
// Recortes. Lado em (z, y); para-brisa, vigia e tampa em (x, y); capô em (x, z somado ao recuo do para-brisa); faróis, grade e lanternas em (volta da quina, y).
const lado = f => p => Math.max(f(p[2], p[1]), .45 - Math.abs(p[0]));
const vPorta = lado(poli([[-.462, .938], [.548, .915], [.50, .985], [.408, 1.085], [.29, 1.184], [.17, 1.258], [.06, 1.295], [-.10, 1.308], [-.25, 1.313], [-.425, 1.316]], .022));
const vTras = lado(poli([[-.600, .942], [-1.35, .966], [-1.408, .985], [-1.392, 1.025], [-1.30, 1.130], [-1.19, 1.225], [-1.10, 1.275], [-1.00, 1.305], [-.88, 1.316], [-.525, 1.317]], .026));
const porta = lado(poli([[.624, .330], [.624, .900], [.590, .955], [.450, 1.120], [.330, 1.215], [.200, 1.288], [.06, 1.332], [-.10, 1.350], [-.25, 1.356], [-.480, 1.358], [-.500, 1.200], [-.560, .940], [-.612, .850], [-.622, .760], [-.622, .430], [-.600, .350], [-.555, .322], [-.500, .318], [.605, .318]], .014, 2));
const zc = p => p[2] + F.recuoBrisa(p[0]);
const brisa = (() => { const f = poli(sim([[0, 1.000], [.35, .990], [.655, .968], [.640, 1.05], [.592, 1.18], [.545, 1.290], [.518, 1.338], [.30, 1.362], [0, 1.371]]), .035); return p => Math.max(f(p[0], p[1]), .15 - p[2]); })();
const vigia = (() => { const f = poli(sim([[0, 1.008], [.35, 1.010], [.575, 1.022], [.560, 1.10], [.520, 1.21], [.478, 1.298], [.30, 1.318], [0, 1.324]]), .045); return p => Math.max(f(p[0], p[1]), p[2] + .95); })();
const tampa = (() => { const f = poli(sim([[0, .650], [.545, .650], [.560, .70], [.566, .97], [.612, 1.015], [.600, 1.09], [.557, 1.21], [.510, 1.315], [.485, 1.346], [.30, 1.356], [0, 1.361]]), .018); return p => Math.max(f(p[0], p[1]), p[2] + .95); })();
const CB = 1.072, capo = (() => { const f = g.poli([[-.705, CB], [-.690, 1.45], [-.665, 1.75], [-.648, 1.90], [-.648, 2.6], [.648, 2.6], [.648, 1.90], [.665, 1.75], [.690, 1.45], [.705, CB]], .02); return p => Math.max(f(p[0], zc(p)), .766 - p[1], .3 - p[2]); })();
const cowl = p => Math.max(Math.abs(p[0]) - .685, CB + .004 - zc(p) - .16, zc(p) - CB + .004, .90 - p[1], brisaFora(p)), brisaFora = p => .97 - zc(p);
const q = p => Math.abs(p[0]) - p[2], qt = p => Math.abs(p[0]) + p[2];
const farol = (() => { const f = poli([[-1.438, .706], [-1.430, .676], [-1.402, .656], [-1.350, .650], [-1.25, .648], [-1.05, .645], [-.925, .652], [-.880, .670], [-.864, .702], [-.880, .734], [-.925, .753], [-1.03, .762], [-1.25, .764], [-1.370, .763], [-1.415, .754], [-1.434, .733]], .012); return p => p[2] < 1.2 ? 1 : f(q(p), p[1]); })(), pisca = p => -1.055 + (p[1] - .69) * .10 - q(p);
// miolo do farol: retângulo de cantos redondos, com o refletor e a lente frisada; em volta fica a moldura clara
const miolo = (() => { const f = g.poli([[-1.384, .663], [-1.082, .661], [-1.078, .749], [-1.384, .750]], .024); return p => f(q(p), p[1]); })();
const grade = (() => { const f = poli(sim([[0, .661], [.36, .661], [.386, .674], [.386, .746], [.374, .765], [0, .765]]), .010); return p => p[2] < 1.2 ? 1 : f(p[0], p[1]); })();
const boca = (() => { const f = poli(sim([[0, .362], [.50, .366], [.590, .374], [.612, .392], [.608, .424], [.580, .438], [.46, .442], [0, .442]]), .010); return p => p[2] < 1.2 ? 1 : f(p[0], p[1]); })();
const lanterna = (() => { const f = poli([[-1.205, .735], [-1.0, .728], [-.905, .738], [-.888, .77], [-.892, .90], [-.915, .955], [-.99, .972], [-1.12, .972], [-1.198, .962]], .018); return p => p[2] > -1.2 ? 1 : f(qt(p), p[1]); })();
const tanque = (() => { const f = poli([[-1.335, .695], [-1.485, .695], [-1.485, .835], [-1.335, .835]], .018); return p => p[0] > 0 ? 1 : f(p[2], p[1]); })();
const choque = p => Math.max(p[1] - LINHA, Math.min(1.2 - p[2], p[2] + 1.5));
const arcos = [ARCO.d, ARCO.t].map(a => p => Math.max(p[1] > a.y ? Math.hypot(p[2] - a.z, p[1] - a.y) - a.r : Math.abs(p[2] - a.z) - a.r, .5 - Math.abs(p[0])));
const barriga = p => p[1] - mix(mix(.262, .245, suave(.65, .75, p[2])), .285, suave(-1.10, -1.6, p[2]));
// anda pela pele: pontos lançados de fora para dentro
const deLado = (z, y, s = 1) => SR.raio([s * 1.2, y, z], [-s, 0, 0]), deFrente = (x, y) => SR.raio([x, y, 2.4], [0, 0, -1]), deTras = (x, y) => SR.raio([x, y, -2.4], [0, 0, 1]), deCima = (x, z) => S.raio([x, 1.8, z], [0, -1, 0]);

export const ALIVIO = { solta: 1, erro: [.0003, .0011, .008], peso: [.03, .02, .012] }; // ver alivia() em assa.js
export function carro(nivel = 0) {
  const k = [1, .5, .2][nivel], O = new Pc.Obra(), R = n => Math.max(4, Math.round(n * k)), fino = nivel === 0, med = nivel < 2;
  const vidros = [brisa, vigia, vPorta, vTras], luzes = [farol, lanterna], linhas = med ? [...vidros, porta, capo, tampa, tanque, ...luzes, grade, choque, pisca, ...arcos, p => Math.abs(p[0]) < .6 ? 1 : p[1] - .335, p => p[2] < .95 || p[1] < .75 ? 1 : Math.abs(p[0]) - F.vincoX(p[2]) - .009] : [...vidros, ...luzes, grade, ...arcos];
  const casca = (S, alto, L) => { let m = g.pele(S, [-.92, .18, -1.98], [.92, alto, 1.98], [.034, .055, .105][nivel]); m = g.refina(m, S, (p, _, l) => l > [.011, .026, .07][nivel] && L.some(f => (f !== pisca || farol(p) < .01) && Math.abs(f(p)) < l * .6), med ? 3 : 1); m = g.corta(m, S, barriga)[1]; for (const v of m.V) v.c = 0; return m; };
  const inteiro = casca(S, 1.48, linhas), baixo0 = casca(SC, .72, [choque, boca, ...arcos, p => p[2] < 1.1 ? 1 : p[1] - F.DEGRAU + .008]); let m = inteiro, pc = g.corta(baixo0, SC, p => choque(p) + .0008)[0]; const boca0 = pc;
  m = g.corta(m, S, p => choque(p) - .0008)[1]; for (const f of arcos) { m = g.corta(m, S, f)[1]; pc = g.corta(pc, SC, f)[1]; } if (med) pc = g.corta(pc, SC, boca)[1];
  // buracos: vidros, faróis, grade, lanternas
  for (const f of [...vidros, ...luzes, grade]) m = g.corta(m, S, f)[1];
  const vao = (x, f, l = .0021) => { const [a, r] = g.corta(x, S, p => f(p) + l); return [a, g.corta(r, S, p => f(p) - l)[1]]; }; const pecas = [];
  let ralo; [ralo, m] = g.corta(m, S, cowl); O.poe('preto', g.afunda(ralo, -.006));
  if (med) for (const f of [porta, capo, tampa, tanque]) { let a; [a, m] = vao(m, f, f === tanque ? .0014 : .0021); pecas.push(a); } pecas.push(m, pc);
  for (const p of pecas) { O.poe('pintura', p); if (med) O.poe('dobra', g.bordas(p, v => v.c).map(l => g.dobra(l, p === pc ? .042 : .013, .0022))); }
  // casca de dentro
  let c = g.refina(g.pele(S, [-.92, .18, -1.98], [.92, 1.48, 1.98], [.06, .08, .12][nivel]), S, (p, _, l) => l > .03 && vidros.some(f => Math.abs(f(p)) < l * .6), med ? 1 : 0); c = g.corta(c, S, p => Math.max(.30 - p[1], p[1] < .93 ? p[2] - .97 : zc(p) - .98, -1.60 - p[2]))[0]; for (const f of [...vidros, ...arcos]) c = g.corta(c, S, p => f(p) - .003)[1];
  const [cima, baixo] = g.corta(c, S, p => .925 - p[1]).map(x => g.afunda(x, med ? -.026 : -.05)); O.poe('forro', cima).poe('painel', baixo);
  // vidros com faixa preta na beira e borracha
  for (const [i, f] of vidros.entries()) {
    const frita = [.020, .022, .012, .016][i], [v] = g.corta(inteiro, S, p => f(p) - .005), [vi, be] = med ? g.corta(v, S, p => f(p) + frita) : [v]; let vv = vi; if (i === 2 && med) { let vela; [vv, vela] = g.corta(vi, S, p => p[2] - .432 + (p[1] - .95) * .12); O.poe('plastico', g.afunda(vela, -.001)); } O.poe(i ? 'vidroG' : 'vidroF', g.afunda(vv, -.004)); if (be) O.poe('verniz', g.afunda(be, -.004));
    const [b] = g.corta(inteiro, S, f); for (const l0 of g.bordas(b, v => v.c)) { const l = g.passo(l0, fino ? .016 : med ? .034 : .09, med ? 2 : 0); O.poe('borracha', g.varre(l, i < 2 ? g.elipse(.0085, .0045, fino ? 8 : med ? 5 : 3, -.0005) : g.elipse(.0095, .0050, fino ? 8 : med ? 5 : 3, .0))); } }
  // faróis: caçamba espelhada, lente com frisos em pé e pisca âmbar na quina
  { let [h] = g.corta(inteiro, S, p => farol(p) + .0018); if (fino) h = g.refina(h, S, (p, _, l) => l > .007, 3); const [am, cl] = med ? g.corta(h, S, p => pisca(p)) : g.corta(h, S, p => pisca(p));
    const frisa = (m, f, a) => fino ? { T: m.T, V: m.V.map(v => ({ ...v, n: norm(add(v.n, [Math.sign(v.p[0]) * .7, 0, .7], a * Math.sin(q(v.p) * f))) })) } : m;
    O.poe('lenteG', frisa(g.afunda(cl, -.0015), 620, .16)).poe('ambar', frisa(g.afunda(am, -.0015), 800, .14));
    if (med) { const [mio, mol] = g.corta(cl, S, miolo); O.poe('moldura', g.afunda(mol, -.006)); for (const l of g.bordas(g.corta(cl, S, miolo)[0], v => v.c)) O.poe('moldura', g.dobra(l, .034, .004));
      const cz = -1.235, bacia = { T: mio.T, V: mio.V.map(v => { const d = Math.hypot((q(v.p) - cz) * .60, (v.p[1] - .705) * 1.1) / .068, a = .024 * Math.sqrt(Math.max(0, 1 - Math.min(1, d) ** 2)) + .012, e = Math.sign(v.p[0]); const pp = add(v.p, v.n, -a); return { ...v, p: pp, n: norm(add([e * .25, 0, 1], [-e * (q(v.p) - cz) * 7, -(v.p[1] - .705) * 14, 0])) }; }) }; O.poe('farolG', bacia);
      for (const s of [1, -1]) { const b = deFrente(s * .530, .705); O.poe('lampada', Pc.aponta(g.torno([[0, .012], [.008, .010], [.0125, .004], [.0135, -.004], [.0135, -.02]], R(18) + 4), add(b.p, [-s * .01, 0, -.034]), [0, 0, 1])); } }
    const [bf] = g.corta(inteiro, S, farol); for (const l0 of g.bordas(bf, v => v.c)) { const l = g.passo(l0, fino ? .012 : .03, 1); if (med) O.poe('preto', g.varre(l, g.elipse(.0035, .0030, 6, -.004))); } }
  // grade: fundo escuro, três lâminas e o emblema do jogo
  { const [gr] = g.corta(inteiro, S, p => grade(p) - .002); O.poe('fundo', g.afunda(gr, med ? -.045 : -.012)); if (med) O.poe('fundo', g.bordas(gr, v => v.c).map(l => g.dobra(l, .045, .001))); const nl = [.6815, .7115, .7415];
    for (const y of nl) { const l = g.lin(R(28), -.386, .386).map(x => { const a = deFrente(x, y); return { p: a.p, n: a.n }; }); O.poe('grade', g.varre(l, [[-.0095, -.026], [-.0105, -.004], [-.0085, .000], [.0060, -.002], [.0095, -.006], [.0095, -.026]].map(a => [a[0], a[1]]))); }
    if (med) { for (const l0 of g.bordas(g.corta(inteiro, S, grade)[0], v => v.c)) O.poe('grade', g.varre(g.passo(l0, fino ? .014 : .03, 1), g.elipse(.0045, .004, 6, -.003)));
      const e = deFrente(0, .712), c0 = add(e.p, e.n, .001); O.poe('preto', Pc.aponta(g.torno([[0, -.004], [.040, -.004], [.040, -.03]], R(40)), c0, e.n)); O.poe('cromo', Pc.aponta(g.torno([[.0445, -.012], [.0445, .001], [.042, .0045], [.0385, .003], [.0375, -.004]], R(48)), c0, e.n)); // GSL: letra G vazada
      const arcoG = g.lin(R(26)).map(t => { const a = mix(.75, 6.02, t); return [.002, Math.sin(a) * .0245, -Math.cos(a) * .0245]; }).map(v => ({ p: v, n: [1, 0, 0] })), ret = [[0, .002, 0], [.002, 0, 0]]; O.poe('cromo', Pc.aponta(g.varre(arcoG, g.retR(.0048, .0028, .001, 1)), c0, e.n), Pc.aponta(g.poe(g.bloco(.0028, .0048, .0125, .001, 1), g.M4([.002, -.0065, -.0140])), c0, e.n)); } }
  if (med) { const [bo] = g.corta(boca0, SC, p => boca(p) - .002); O.poe('fundo', g.afunda(bo, -.05)); for (const y of [.397, .419]) O.poe('grade', g.varre(g.lin(R(26), -.575, .575).map(x => deFrente(x, y)).filter(Boolean), g.retR(.0040, .008, .002, 1).map(a => [a[0], a[1] - .018]))); }
  // lanternas: vermelho com faixa de ré e pisca embaixo
  { let [h] = g.corta(inteiro, S, p => lanterna(p) + .0018); O.poe('fundo', g.afunda(h, -.035)); const lisa = m => { let r = m; if (fino) { r = g.refina(m, S, (p, _, l) => l > .010, 2); r = { T: r.T, V: r.V.map(v => ({ ...v, n: norm(add(v.n, [0, 1, 0], .11 * Math.sin(v.p[1] * 700))) })) }; } return g.afunda(r, .0015); }; let [ba, ci] = g.corta(h, S, p => p[1] - .800); O.poe('vermelhoG', lisa(ci)); const [re, pi] = g.corta(ba, S, p => qt(p) + 1.055); O.poe('re', lisa(re)).poe('ambarT', lisa(pi));
    if (med) for (const l0 of g.bordas(g.corta(inteiro, S, lanterna)[0], v => v.c)) O.poe('preto', g.varre(g.passo(l0, fino ? .012 : .03, 1), g.elipse(.0030, .0030, 6, -.004))); }
  // caixas de roda
  for (const a of [ARCO.d, ARCO.t]) { const L = (u, v) => { const t = mix(-.42, Math.PI + .42, u), y = Math.max(.262, a.y + Math.sin(t) * (a.r + .002)), z = a.z + Math.cos(t) * (a.r + .002); const s = deLado(clamp(z, -1.80, 1.80), Math.max(y, .20)); return [mix((s ? s.p[0] : .78) - .003, .46, v), y, z]; }; O.poe('fundo', g.par(g.grade(L, R(48), med ? 5 : 2))); const D = (u, v) => { const t = u * Math.PI * 2; return [.462, Math.max(.262, a.y + Math.sin(t) * (a.r + .004) * v), a.z + Math.cos(t) * (a.r + .004) * v]; }; O.poe('fundo', g.par(g.grade(D, R(32), 1)));
    const l = g.lin(R(56)).map(t => { const h = mix(-.10, Math.PI + .10, t), s = deLado(a.z + Math.cos(h) * a.r, a.y + Math.sin(h) * a.r); return s; }).filter(Boolean); if (med) O.poe('pintura', g.par(g.varre(l, [[.001, -.016], [.0005, -.004], [-.002, .0008], [-.006, .0010], [-.009, -.002]], { aberto: 1 }))); }
  // assoalho, eixos, tanque, escapamento
  const cx = (a, b, c, p, r = [0, 0, 0], q = .015) => g.poe(g.bloco(a, b, c, q, med ? 2 : 1), g.M4(p, r));
  O.poe('fundo', cx(.72, .022, .86, [0, .250, -.18]), cx(.46, .03, .60, [0, .30, 1.20]), cx(.48, .02, .16, [0, .28, 1.58]), cx(.44, .06, .40, [0, .33, -1.36]), cx(.60, .03, .10, [0, .335, -1.70]), Pc.tubo([[-.62, .29, EIXO.zt], [0, .30, EIXO.zt], [.62, .29, EIXO.zt]], .035, { n: 4, up: [0, 0, 1] }), Pc.tubo([[-.62, .28, EIXO.zd], [0, .29, EIXO.zd], [.62, .28, EIXO.zd]], .028, { n: 4, up: [0, 0, 1] }));
  if (med) O.poe('fundo', Pc.tubo([[.36, .235, -1.42], [.36, .235, -1.74]], .062, { n: 3, up: [0, 1, 0] })).poe('escape', Pc.aponta(g.torno([[.019, -.16], [.019, 0], [.0165, .001], [.016, -.12]], R(22), { quebra: 60 }), [.36, .245, -1.875], norm([0, -.12, -1])));
  // placas: na frente e atrás, sobre o para-choque
  { const f = deFrente(0, .500), t = deTras(0, .505); O.poe('preto', Pc.aponta(g.bloco(.006, .070, .208, .004, 1), add(f.p, [0, 0, .004]), [0, .03, 1]), Pc.aponta(g.bloco(.006, .070, .208, .004, 1), add(t.p, [0, 0, -.004]), [0, .04, -1])).poe('placa', Pc.chapa(.40, .13, add(f.p, [0, 0, .008]), norm([0, .03, 1])), Pc.chapa(.40, .13, add(t.p, [0, 0, -.008]), norm([0, .04, -1]))); }
  // retrovisores
  for (const s of [1, -1]) { const b = deLado(.505, .985, s), M = g.M4([s * .885, .998, .475], [.04, s * .16, s * .05]), casca = g.bloco(.105, .060, .062, .056, fino ? 9 : med ? 4 : 2), forma = { T: casca.T, V: casca.V.map(v => { const t = clamp((v.p[0] * s + .105) / .21), e = mix(1, .80, t); return { ...v, p: [v.p[0], v.p[1] * e, v.p[2] > 0 ? v.p[2] : v.p[2] * .45] }; }) }; O.poe('plastico', g.poe(forma, M)); if (med) O.poe('plastico', Pc.tubo([add(b.p, b.n, -.012), add(b.p, [s * .035, -.004, -.004]), [s * .835, .972, .482]], .024, { a: .036, b: .020, n: 6, up: [0, 1, 0] }), Pc.aponta(g.bloco(.010, .045, .058, .009, 2), add(b.p, b.n, .002), b.n)).poe('espelho', g.poe({ T: forma.T, V: forma.V.map(v => ({ ...v, p: [v.p[0] * .80, v.p[1] * .76, v.p[2] * .05], n: [0, 0, v.p[2] < 0 ? -1 : 1] })) }, M.clone().multiply(g.M4([0, 0, -.0290])))); }
  if (med) {
    // maçanetas, com o rebaixo
    for (const s of [1, -1]) { const h = deLado(-.485, .782, s), a = norm([h.n[0], h.n[1], h.n[2]]); O.poe('verniz', Pc.aponta(g.bloco(.0018, .021, .098, .0018, 2), h.p, a)).poe('plastico', Pc.aponta(g.bloco(.010, .0125, .088, .009, fino ? 5 : 2), add(h.p, a, .010), a)); const f = deLado(-.592, .775, s); O.poe('cromo', Pc.aponta(g.torno([[0, .003], [.008, .003], [.0105, .0], [.0105, -.002]], 16), f.p, f.n)); }
    // limpadores: de perto vêm soltos, de gol_dentro.js
    const nb = (x, y, e) => { const z = 1.2, a = S.raio([x, y + 1.2 * .86, z + .8 * .0 + .55], norm([0, -.86, -.51])); return a ? add(a.p, a.n, e) : [x, y, .9]; }, noVidro = (x, y, e) => { const a = S.raio([x, y, 1.9], [0, 0, -1]); let p = a.p; return add(p, a.n, e); };
    if (!fino) for (const [x0, x1, y1] of [[.26, -.24, 1.030], [-.22, -.60, 1.022]]) { const b = noVidro(x0, 1.0, .012), A = noVidro(mix(x0, x1, .52), mix(1.012, y1, .6), .020), a0 = noVidro(mix(x0, x1, .12), 1.018, .007), a1 = noVidro(mix(x0, x1, .55), y1 - .002, .007), a2 = noVidro(x1, y1 + .004, .007); O.poe('preto', Pc.tubo([b, mix3(b, A, .5), A], .005, { a: .007, b: .004 }), Pc.tubo([a0, a1, a2], .0035, { a: .003, b: .007 }), Pc.aponta(g.torno([[0, .012], [.012, .010], [.015, .002], [.015, -.012]], 14), b, [0, .8, .55])); }
    { const h = deTras(0, 1.022), a = deTras(.30, 1.055); O.poe('preto', Pc.tubo([add(h.p, h.n, .012), add(deTras(.15, 1.035).p, h.n, .016), add(a.p, a.n, .010)], .005), Pc.aponta(g.torno([[0, .020], [.014, .017], [.018, .002], [.018, -.01]], 16), h.p, h.n)); }
    // emblema e fecho da tampa, nome do carro
    { const e = deTras(0, .905); O.poe('cromo', Pc.aponta(g.torno([[.036, -.002], [.036, .003], [.0335, .0055], [.0305, .003], [.030, .001]], R(40)), e.p, e.n)); O.poe('preto', Pc.aponta(g.torno([[0, .0015], [.0305, .001]], R(30)), e.p, e.n)); const f = deTras(0, .765); O.poe('preto', Pc.aponta(g.torno([[0, .006], [.012, .006], [.0155, .001], [.0155, -.002]], 18), f.p, f.n));
      const X = -.33, ls = [g.lin(14).map(t => { const a = mix(.7, 5.9, t); return [Math.cos(a) * .017, Math.sin(a) * .019]; }).concat([[.017, 0], [.004, 0]]), g.lin(18).map(t => { const a = t * 6.283; return [.046 + Math.cos(a) * .016, Math.sin(a) * .019]; }), [[.074, .020], [.074, 0], [.074, -.0185], [.088, -.0185], [.098, -.0185]]]; for (const l of ls) { const pt = l.map(([a, b]) => { const h = deTras(X - a, .845 + b); return { p: h.p, n: h.n }; }); O.poe('cromo', g.varre(pt, g.retR(.0032, .0022, .001, 1))); } }
    if (!fino) interior(O, fino, R);
  } else O.poe('banco', cx(.60, .20, .30, [0, .58, -.05]), cx(.60, .20, .25, [0, .60, -.85]));
  return { ...(fino ? cabine() : {}), corpo: O.malhas(), roda: Object.fromEntries(Object.entries(roda(k)).filter(x => x[1])), eixo: EIXO };
}
const mix3 = g.mix3;
// painel, volante, bancos, alavanca, forro das portas
function interior(O, fino, R) {
  const n = fino ? 4 : 2, bl = (a, b, c, r, p, q = [0, 0, 0]) => g.poe(g.bloco(a, b, c, r, n), g.M4(p, q));
  O.poe('painel', bl(.655, .040, .20, .035, [0, .925, .70], [.06, 0, 0]), bl(.655, .115, .10, .05, [0, .800, .665], [-.10, 0, 0]), bl(.20, .055, .13, .045, [.335, .945, .575], [.10, 0, 0]), bl(.105, .16, .11, .03, [0, .66, .625], [-.22, 0, 0]), bl(.075, .055, .36, .025, [0, .335, .16]));
  O.poe('preto', bl(.15, .042, .006, .005, [.335, .930, .446], [.32, 0, 0]), ...[.12, -.12, -.52].map(x => bl(.055, .024, .006, .006, [x, .845, .562], [-.10, 0, 0])), bl(.078, .022, .005, .004, [0, .765, .555], [-.1, 0, 0]));
  for (const x of [.265, .405]) O.poe('mostrador', Pc.aponta(g.torno([[.036, .002], [.034, .003], [.031, .001], [0, .001]], R(28)), [x, .932, .437], norm([0, .32, -1]))); for (const x of [-.036, 0, .036]) O.poe('plastico', Pc.aponta(g.torno([[0, .018], [.010, .017], [.013, 0]], 14), [x, .700, .525], norm([0, .2, -1])));
  O.poe('plastico', Pc.tubo([[0, .36, .30], [0, .46, .275], [0, .52, .255]], .007), bl(.018, .024, .018, .017, [0, .535, .25]), Pc.tubo([[.045, .39, -.12], [.045, .43, .0], [.045, .455, .08]], .012));
  const vd = norm([0, .42, -.90]), vc = VOLANTE; O.poe('plastico', Pc.aponta(Pc.volante(vc[3], 1), vc.slice(0, 3), vd), Pc.tubo([vc.slice(0, 3), [.335, .85, .60]], .03)); O.poe('plastico', Pc.aponta(g.bloco(.016, .040, .075, .014, n), add(vc.slice(0, 3), vd, .004), vd));
  const banco = (x, z, w, y) => g.poe(g.junta(bl(w / 2, .046, .250, .044, [0, .316, .02], [-.12, 0, 0]), ...[-1, 1].map(s => bl(.040, .055, .225, .038, [s * (w / 2 - .02), .325, .02], [-.12, 0, 0])), bl(w / 2 - .01, .285, .050, .048, [0, .60, -.285], [-.30, 0, 0]), ...[-1, 1].map(s => bl(.036, .22, .055, .034, [s * (w / 2 - .025), .57, -.255], [-.30, 0, 0]))), g.M4([x, y, z]));
  for (const x of [BX, -BX]) { O.poe('banco', banco(x, FZ, .48, FY)); O.poe('banco', bl(.115, .060, .038, .036, [x, FY + .935, FZ - .385], [-.22, 0, 0])); O.poe('cromo', ...[-.045, .045].map(d => Pc.tubo([[x + d, FY + .84, FZ - .36], [x + d, FY + .90, FZ - .375]], .005, { n: 2, m: 6, up: [0, 0, 1] }))); O.poe('fundo', bl(.17, .05, .20, .01, [x, .30, FZ + .02])); }
  O.poe('banco', bl(.585, .050, .245, .046, [0, TY + .310, TZ + .03], [-.10, 0, 0]), bl(.575, .270, .050, .048, [0, TY + .575, TZ - .245], [-.36, 0, 0])); O.poe('fundo', bl(.58, .10, .20, .02, [0, .32, TZ + .02])); O.poe('painel', bl(.60, .012, .235, .010, [0, .945, -1.36], [.02, 0, 0]));
  O.poe('fundo', bl(.68, .012, .66, .01, [0, .268, -.02]));
  // tampo do painel até o pé do para-brisa e a parede corta-fogo, para não se ver o cofre do motor por dentro
  { const pe = u => { const x = mix(-.672, .672, u), h = S.raio([x, .968, 2], [0, 0, -1]); return [x, .950, h.p[2] - .020]; }, nu = R(30); O.poe('painel', g.grade((u, v) => { const a = pe(u); return [a[0], mix(.940, a[1], v), mix(.60, a[2], v)]; }, nu, 3), g.grade((u, v) => { const a = pe(u); return [a[0], mix(.27, a[1], v), Math.min(a[2], .97)]; }, nu, 4)); }
  for (const s of [1, -1]) O.poe('painel', bl(.028, .035, .20, .025, [s * .735, .690, -.02]), bl(.018, .055, .26, .016, [s * .745, .42, .10])).poe('plastico', bl(.010, .014, .045, .009, [s * .728, .78, .26])); O.poe('forro', bl(.12, .008, .055, .008, [.30, 1.345, .20], [.22, 0, 0]), bl(.12, .008, .055, .008, [-.30, 1.345, .20], [.22, 0, 0])); O.poe('preto', bl(.105, .028, .010, .009, [0, 1.285, .265], [.15, 0, 0]));
}
export const VOLANTE = [.335, .905, .335, .185]; const BX = .335, FZ = -.10, FY = .0, TZ = -.86, TY = .015;
// Roda de liga: seis raios duplos, grafite. Eixo X, lado de fora em +X.
function roda(k) {
  const r = EIXO.r, aro = .188, larg = .168, h = larg / 2, base = Pc.roda({ r, aro, larg, k, calota: 0 }); if (k < .3) { return { pneu: base.pneu, liga: g.torno([[aro, h - .006], [aro - .015, h - .015], [.05, h - .012], [0, h - .006]], 16), fundo: null }; }
  const N = Math.max(24, Math.round(96 * k)), pf = g.curva([[aro + .004, h - .006], [aro + .001, h - .002], [aro - .006, h - .003], [aro - .012, h - .010], [aro - .022, h - .016], [.140, h - .014], [.110, h - .012], [.080, h - .012], [.055, h - .014], [.043, h - .012], [.036, h - .006], [.030, h - .005]]), D = (u, v) => { const [R, x] = pf(v), t = u * Math.PI * 2; return [x, Math.cos(t) * R, Math.sin(t) * R]; };
  let d = g.grade(D, N, Math.round(24 * Math.max(k, .5)), -1);
  const furo = p => { const R = Math.hypot(p[1], p[2]); let a = Math.atan2(p[2], p[1]) / (Math.PI / 3); a = (a - Math.round(a)) * Math.PI / 3; const Re = aro - .024; // a = 0 no meio do raio duplo
    const x = Math.abs(a) * R, raio = .0125, fenda = .0060 + .004 * suave(.08, .15, R), f1 = Math.max(x - fenda, .078 - R, R - Re), larga = Math.max(fenda + raio * 1.15 - x, .060 - R, R - Re); return Math.min(f1, larga); };
  d = g.refina(d, D, (p, _, l) => l > .005 / Math.max(k, .6) && Math.abs(furo(p)) < l * .6, k > .6 ? 2 : 1, -1); d = g.corta(d, D, furo, -1)[1]; const ab = g.bordas(d, v => v.c).map(l => g.dobra(l, .022, .0018));
  const tambor = g.torno([[aro - .004, -h + .02], [aro - .010, h - .02], [aro - .012, h - .075], [.05, h - .076]], N, { quebra: 60 }), disco = g.torno([[.118, h - .070], [.118, h - .058], [.062, h - .057], [.060, h - .045], [0, h - .045]], N, { quebra: 40 });
  const tampinha = g.torno([[0, h - .0015], [.026, h - .0025], [.0305, h - .006]], R2(k)), par = g.lin(4).slice(0, 4).map(t => { const a = t * Math.PI * 2 + .785; return g.poe(g.torno([[0, .004], [.0065, .004], [.0075, -.008]], 8), g.M4([h - .012, Math.cos(a) * .048, Math.sin(a) * .048])); });
  return { pneu: base.pneu, liga: g.junta(d, ab, tampinha), fundo: tambor, disco, cromoR: k > .6 ? g.junta(par) : null };
}
const R2 = k => Math.max(14, Math.round(36 * k));
