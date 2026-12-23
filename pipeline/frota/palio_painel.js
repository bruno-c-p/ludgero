// Painel da família Palio (1996 em diante), que a Strada também usa: tampo claro que desce em onda do quadro até o porta-luvas, três relógios, rádio e a fileira de teclas com o pisca-alerta vermelho no meio.
// cria(p): p = { zf: face do painel, y: altura da onda em cima do quadro, x: centro do volante, w: meia largura, pe: pé do vidro por x }
import * as g from './geo.js'; import * as Pc from './pecas.js'; import { bl, gira, aro, fundoDe, botao } from './dentro.js';
const { add, norm, mix, suave } = g, P = Pc.aponta;
export function cria({ zf, y: Y, x: X0, w: W, pe }) {
  const PN = norm([0, .30, -.95]), CN = norm([0, .12, -1]), face = (x, y, e = 0) => add([x, y, zf + .070 + .316 * (y - (Y - .075))], PN, e), con = (x, y, e = 0) => add([x, y, zf + .012 - (y - (Y - .16)) * .12], CN, e);
  const onda = x => Y - .062 * suave(X0 - .16, X0 - .52, x) - .050 * suave(X0 + .13, W, x), frente = x => zf - .030 * (Math.abs(x) / W) ** 3 + .012 * suave(.12, -.1, x);
  const D1 = [[0, .049, 'vel', 220, 20, [-2.15, 2.15]], [.102, .037, 'gas', 0, 0, [-1.05, 1.05]], [-.102, .037, 'temp', 0, 0, [-1.05, 1.05]]], yq = Y - .078;
  return {
    luz: (t, i) => ({ t: 'luz', q: t, c: face(X0 + [.135, .118, -.118, -.135, -.050][i], yq - [.036, .046, .046, .036, .046][i], .0022), n: PN, r: .0040 }),
    mostradores: estilo => D1.map(([dx, r, t, max, passo, a]) => ({ t, max, passo, c: face(X0 + dx, yq, .0002), n: PN, r, a, estilo })),
    painel(h) {
      const { O, vidro } = h, topo = x => vidro(x, pe(x) + .004);
      // tampo claro e corpo escuro, separados pela onda
      h.corpo('tampo', W, x => { const t = topo(x), f = frente(x), y = onda(x), a = t.p[2] - .012, b = t.p[1] - .016; return [[b, a], [mix(b, y + .004, .55), mix(a, f + .06, .5)], [y + .002, f + .070], [y - .001, f + .030], [y - .010, f + .010], [y - .018, f + .008], [y - .022, f + .016]]; }, 72, 40);
      h.corpo('plasticoP', W, x => { const f = frente(x), y = onda(x), q = Math.max(0, 1 - ((x - X0) / .185) ** 8), m = suave(-.12, -.20, x), r = q > 0 ? .085 : .020 * (1 - m); return [[y - .018, f + .022], [y - .022, f + .022 + r], [y - .10, f + .018 + r * .9], [Y - .150, f + .014 + r * .45], [Y - .162, f - .002], [Y - .172, f - .004], [Y - .245, f + .006], [Y - .262, f + .010], [Y - .330, f + .030], [Y - .350, f + .070], [Y - .345, zf + .22]]; }, 96, 56);
      for (let i = -3; i <= 3; i++) { const x = i * .15, t = topo(x); O.poe('fundo', bl(.055, .0012, .0045, .001, [x, t.p[1] - .024, t.p[2] - .036], [.22, 0, 0], 1)); }
      for (const [x, s] of [[W - .11, 1], [-W + .11, 1], [-.02, 0]]) { const z = frente(x) + .150, t = topo(x), y = mix(onda(x), t.p[1] - .014, .33); for (let i = -1; i <= 1; i++) O.poe('fundo', bl(.030, .0010, .0036, .0010, [x + i * .004 * s, y + .003 + i * .0008, z + i * .014], [.05, s * .12, 0], 1)); } // desembaçador
      // quadro: fundo preto, aros
      O.poe('preto', g.grade((u, v) => { const x = X0 + mix(-.178, .178, u), a = Math.abs(u * 2 - 1); return face(x, mix(yq - .058 + .010 * a ** 4, yq + .060 - .030 * a ** 3, v)); }, 40, 10));
      for (const [dx, r] of D1) O.poe('plasticoB', aro(r, face(X0 + dx, yq, .004), PN, 48)).poe('preto', fundoDe(r, face(X0 + dx, yq, .004), PN));
      O.poe('plasticoP', g.varre(g.lin(40, X0 - .182, X0 + .182).map(x => { const a = Math.abs((x - X0) / .182); return { p: face(x, yq - .060 + .010 * a ** 4, .008), n: [0, .2, -1] }; }), g.elipse(.008, .014, 10)));
      // tecla da luz à esquerda do quadro
      O.poe('fundo', P(g.bloco(.001, .024, .020, .006, 3), add([X0 + .230, Y - .100, frente(X0 + .23) + .008], CN, .004), CN)); botao(O, [X0 + .230, Y - .096, frente(X0 + .23) + .004], CN, { r: .010, h: .012 });
      // rádio num vão arredondado, relógio digital em cima
      { const c = con(.02, Y - .108, -.004); O.poe('fundo', P(g.bloco(.004, .036, .122, .028, 5), c, CN)); h.aro(c, CN, .122, .036, .028, g.elipse(.0035, .0050, 8), 'plasticoP'); h.radio(add(c, CN, .004), CN, .088, .0235); O.poe('vidroR', P(g.bloco(.003, .009, .045, .005, 3), con(.05, Y - .058, -.004), CN)); }
      // console: teclas, difusores, ar, cinzeiro
      O.poe('plasticoP', bl(.128, .118, .060, .022, [0, Y - .285, zf + .075], [-.12, 0, 0], 5)); const k = (x, y, e = 0) => add([x, y, zf + .013 - (y - (Y - .285)) * .12], CN, e);
      for (const [i, x] of [.098, .060, 0, -.060, -.098].entries()) O.poe('fundo', P(g.bloco(.0012, .0105, i === 2 ? .032 : .0165, .008, 4), k(x, Y - .188, .001), CN)).poe(i === 2 ? 'vermelhoE' : 'plasticoB', P(g.bloco(.0045, .0085, i === 2 ? .029 : .0140, .007, 5), k(x, Y - .188, .003), CN));
      for (const s of [1, -1]) h.difusor(k(s * .061, Y - .238, .001), CN, .046, .029, 6, 0); O.poe('plastico', P(g.bloco(.004, .018, .0035, .003, 2), k(0, Y - .238, .003), CN));
      O.poe('plasticoB', P(g.bloco(.0025, .034, .112, .018, 4), k(0, Y - .315, .001), CN)); for (const s of [1, -1]) { botao(O, k(s * .078, Y - .318, .003), CN, { r: .019, h: .016 }); O.poe(s > 0 ? 'vermelhoE' : 'pinturaB', P(g.varre(g.lin(14).map(t => { const a = .5 + t * 2.1; return { p: [0, Math.sin(a) * .025, Math.cos(a) * .025], n: [1, 0, 0] }; }), g.elipse(.0012, .0008, 4)), k(s * .078, Y - .318, .0042), CN)); }
      O.poe('fundo', P(g.bloco(.0012, .0055, .032, .003, 2), k(0, Y - .300, .004), CN)).poe('plastico', P(g.bloco(.006, .0040, .010, .003, 3), k(.008, Y - .300, .006), CN)); for (const s of [1, -1]) botao(O, k(s * .018, Y - .330, .003), CN, { r: .0085, h: .006 });
      O.poe('plasticoB', P(g.bloco(.006, .016, .070, .008, 4), k(.012, Y - .376, .002), CN)).poe('fundo', P(g.bloco(.001, .0018, .060, .001, 1), k(.012, Y - .366, .0085), CN));
      // difusores das pontas, tampa de fusíveis, porta-luvas
      for (const s of [1, -1]) h.difusor([s * (W - .075), Y - .206, frente(W - .075) + .001], norm([-s * .10, .08, -1]), .043, .024, 5, 0);
      { const c = [-.375, Y - .292, zf + .016], n = norm([0, -.22, -1]); h.aro(c, n, .185, .050, .014, g.elipse(.0022, .0016, 6), 'fundo'); h.caixa('plasticoB', .009, .030, .005, add(c, add([0, .030, 0], n, .003)), n); }
      { const c = [X0 + .02, Y - .292, zf + .016], n = norm([0, -.22, -1]); h.aro(c, n, .160, .042, .014, g.elipse(.0022, .0016, 6), 'fundo'); }
      O.poe('cromo', gira([[.0125, 0], [.012, .0035], [.008, .004], [.008, .0005], [0, .0005]], [X0 - .085, Y - .175, zf - .060], norm([-.35, .25, -1]), 24));
    } };
}
