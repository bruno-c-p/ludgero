// Carro de série: monta um carro inteiro a partir de uma pele (serie_forma.js) e de uma descrição. O que é igual em todo carro mora aqui; cada modelo traz as medidas, os recortes e as peças que são só dele.
// Contornos: de lado em (z, y), de frente e de trás em (x, y), por cima em (x, z). Todos são funções p => distância, negativa dentro.
import * as g from './geo.js'; import * as Pc from './pecas.js'; import * as D from './dentro.js'; import { arcoD } from './serie_forma.js';
const { add, sub, mul, norm, mix, suave, clamp } = g; const AB = p => Math.abs(p[0]);
export const sim = P => [...P, ...P.slice().reverse().filter(p => p[0] !== 0).map(p => [-p[0], ...p.slice(1)])];
export const poli = (p, r = 0, v = 2) => g.poli(g.macia(p, v), r);
// contorno por vista. r = raio dos cantos, v = quantas vezes amacia as dobras abertas
export const deLado = (P, r = .02, v = 2) => { const f = poli(P, r, v); return p => Math.max(f(p[2], p[1]), .40 - AB(p)); };
export const naFrente = (P, r = .01, v = 0, z0 = .8) => { const f = poli(P, r, v); return p => p[2] < z0 ? 1 : f(p[0], p[1]); };
export const naFrente2 = (P, r = .01, v = 0, z0 = .8) => { const f = poli(P, r, v); return p => p[2] < z0 ? 1 : f(AB(p), p[1]); }; // um contorno para cada lado
export const atras = (P, r = .01, v = 0, z0 = -.8) => { const f = poli(P, r, v); return p => p[2] > z0 ? 1 : f(p[0], p[1]); };
export const atras2 = (P, r = .01, v = 0, z0 = -.8) => { const f = poli(P, r, v); return p => p[2] > z0 ? 1 : f(AB(p), p[1]); };
export const porCima = (P, r = .03, y0 = .6, v = 0) => { const f = poli(P, r, v); return p => p[1] < y0 ? 1 : f(p[0], p[2]); };
// visto de quina: a = ângulo de quem olha (graus, 0 de frente, 90 de lado, 180 de trás); contorno em (u, y). É como se risca farol e lanterna que dão a volta
export const vies = a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return p => AB(p) * c - p[2] * s; };
export const deQuina = (a, P, r = .01, v = 0, lado = a < 90 ? 1 : -1) => { const u = vies(a), f = poli(P.map(q => q.length > 2 ? [u(q), q[1]] : q), r, v); return p => p[2] * lado < .5 || AB(p) < .02 ? 1 : f(u(p), p[1]); };
export const une = (...F) => p => Math.min(...F.map(f => f(p))), tira = (a, b) => p => Math.max(a(p), -b(p)), cruza = (a, b) => p => Math.max(a(p), b(p));

// emblema do jogo: disco preto com aro e a letra G
export function emblema(O, e, r, fino = 1, R = n => n) {
  const c0 = add(e.p, e.n, .007), P = m => Pc.aponta(m, c0, e.n); O.poe('preto', P(g.torno([[0, 0], [r * .9, 0], [r * .9, -.012]], R(36)))).poe('cromo', P(g.torno([[r * 1.08, -.012], [r * 1.08, .001], [r, .0042], [r * .90, .003], [r * .88, -.003]], R(44))));
  const l = g.lin(R(24)).map(t => { const a = mix(.75, 6.02, t); return { p: [.002, Math.sin(a) * r * .56, -Math.cos(a) * r * .56], n: [1, 0, 0] }; }); O.poe('cromo', P(g.varre(l, g.retR(r * .11, .0026, .001, 1))), P(g.poe(g.bloco(.0026, r * .11, r * .29, .001, 1), g.M4([.002, -r * .15, -r * .32]))));
}
// letras de forma em traço, para o nome do modelo. Cada letra cabe em 1 x 1
const LT = { A: [[[0, 0], [.42, 1], [.58, 1], [1, 0]], [[.17, .36], [.83, .36]]], B: [[[0, 0], [0, 1], [.8, 1], [.95, .78], [.8, .53], [0, .53]], [[.8, .53], [1, .27], [.8, 0], [0, 0]]], C: [[[1, .82], [.8, 1], [.2, 1], [0, .8], [0, .2], [.2, 0], [.8, 0], [1, .18]]], D: [[[0, 0], [0, 1], [.75, 1], [1, .75], [1, .25], [.75, 0], [0, 0]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .52], [.8, .52]]], G: [[[1, .82], [.8, 1], [.2, 1], [0, .8], [0, .2], [.2, 0], [.8, 0], [1, .2], [1, .48], [.55, .48]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .52], [1, .52]]], I: [[[.5, 0], [.5, 1]]], K: [[[0, 0], [0, 1]], [[.95, 1], [0, .42]], [[.3, .6], [1, 0]]], L: [[[0, 1], [0, 0], [.95, 0]]], M: [[[0, 0], [0, 1], [.5, .3], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [[[.2, 0], [0, .2], [0, .8], [.2, 1], [.8, 1], [1, .8], [1, .2], [.8, 0], [.2, 0]]], R: [[[0, 0], [0, 1], [.8, 1], [1, .77], [.8, .5], [0, .5]], [[.55, .5], [1, 0]]], S: [[[1, .84], [.8, 1], [.2, 1], [0, .8], [.1, .57], [.9, .45], [1, .2], [.8, 0], [.2, 0], [0, .16]]], T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]], V: [[[0, 1], [.5, 0], [1, 1]]], W: [[[0, 1], [.25, 0], [.5, .75], [.75, 0], [1, 1]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]], 0: [[[.2, 0], [0, .2], [0, .8], [.2, 1], [.8, 1], [1, .8], [1, .2], [.8, 0], [.2, 0]]], 1: [[[.2, .8], [.55, 1], [.55, 0]]], 2: [[[0, .8], [.2, 1], [.8, 1], [1, .75], [0, 0], [1, 0]]], 4: [[[.75, 0], [.75, 1], [0, .3], [1, .3]]], 6: [[[.9, 1], [.3, .9], [0, .5], [0, .2], [.2, 0], [.8, 0], [1, .2], [1, .4], [.8, .55], [.05, .5]]], 8: [[[.2, .53], [0, .3], [.2, 0], [.8, 0], [1, .3], [.8, .53], [.2, .53], [.05, .78], [.2, 1], [.8, 1], [.95, .78], [.8, .53]]], '-': [[[.1, .5], [.9, .5]]], '.': [[[.45, 0], [.55, .06]]], '/': [[[0, 0], [1, 1]]] };
// pt(a, b) devolve { p, n } na pele a metros do começo e da linha de base; h altura, larg largura da letra
export function letreiro(O, txt, pt, h, { mat = 'cromo', larg = .75, traco = .075, incl = 0, vao = .28, alto = .0016 } = {}) { let x = 0; for (const c of txt) { if (LT[c]) for (const t of LT[c]) O.poe(mat, g.varre(t.map(([a, b]) => pt((x + a * larg + b * incl) * h, b * h)), g.retR(h * traco, alto, .0006, 1))); x += (c === 'I' || c === '.' ? .45 : larg) + vao; } return x * h; }

// ---------- rodas ----------
// aro por perfil e recorte: pf = [[raio, x]...] de fora para dentro (x a partir do plano de fora do pneu), furo(R, ang, u) < 0 onde vaza
export function rodaDe({ r, aro, larg, k, pf, furo, mat = 'roda', prof = .012, centro, flanco, disco = 1, passos = 90 }) {
  const b = Pc.roda({ r, aro, larg, k, calota: 0, flanco }), h = larg / 2; if (k < .3) return b; const c = g.curva(pf.map(([R, x]) => [R, h + x])), S = (u, v) => { const [R, x] = c(v), t = u * Math.PI * 2; return [x, Math.cos(t) * R, Math.sin(t) * R]; };
  let d = g.grade(S, Math.round(passos * k), Math.round(30 * Math.max(k, .4)), -1); const o = [];
  if (furo) { const f = (p, q) => furo(Math.hypot(p[1], p[2]), q.u * Math.PI * 2, q.u); d = g.refina(d, S, (p, q, l) => l > (k > .6 ? .005 : .012) && Math.abs(f(p, q)) < l * .7, k > .6 ? 2 : 1, -1); d = g.corta(d, S, f, -1)[1]; o.push(...g.bordas(d, q => q.c).map(l => g.dobra(l, prof, .0018))); }
  const N = Math.round(64 * k) + 8, fundo = g.junta(b.fundo, g.torno([[aro - .006, h - .055], [aro - .010, -h + .03]], N)); // parede de dentro do aro
  return { pneu: b.pneu, [mat]: g.junta(d, o), fundo, ...(centro ? centro(h, N) : {}), ...(disco && k > .4 ? { disco: g.torno([[aro * .72, -.012], [aro * .72, -.004], [aro * .40, -.004]], N, { quebra: 60 }) } : {}) };
}

export function serie(C) {
  const { forma, EIXO, ARCO } = C, { S } = forma, L2 = C.comp / 2 + .12, topo = C.alt + .06;
  const lat = (z, y, s = 1) => S.raio([s * 1.3, y, z], [-s, 0, 0]), fr = (x, y) => S.raio([x, y, L2 + .3], [0, 0, -1]), tr = (x, y) => S.raio([x, y, -L2 - .3], [0, 0, 1]), ci = (x, z) => S.raio([x, topo + .4, z], [0, -1, 0]);
  const arcos = [ARCO.d, ARCO.t].map(a => p => Math.max(p[1] > a.y ? arcoD(a, p[2], p[1]) : Math.abs(p[2] - a.z) - a.r, .45 - AB(p)));
  const barriga = p => p[1] - C.barriga(p[2]);
  const vidros = [...C.janelas, C.brisa, C.vigia].filter(Boolean), nj = C.janelas.length, furos = C.furos || [], zonas = C.zonas || [], paineis = C.paineis || [];
  function carro(nivel = 0) {
    const k = [1, .5, .2][nivel], O = new Pc.Obra(), R = n => Math.max(4, Math.round(n * k)), fino = nivel === 0, med = nivel < 2;
    const linhas = med ? [...vidros, ...paineis, ...furos, ...zonas.map(z => z[0]), ...arcos, ...(C.vincos || []), ...arcos.flatMap(f => [p => f(p) - .02, p => f(p) - .05])] : [...vidros, ...furos, ...zonas.map(z => z[0]), ...arcos], finos = [...furos, ...zonas.map(z => z[0]), ...(C.finos || [])];
    let inteiro = g.pele(S, [-.98, .16, -L2], [.98, topo, L2], [.038, .060, .115][nivel]);
    inteiro = g.refina(inteiro, S, (p, _, l) => l > [.013, .030, .075][nivel] && linhas.some(f => Math.abs(f(p)) < l * .6), med ? 3 : 1); if (med) inteiro = g.refina(inteiro, S, (p, _, l) => l > (fino ? .0055 : .016) && finos.some(f => Math.abs(f(p)) < l * .6), 2);
    inteiro = g.corta(inteiro, S, barriga)[1]; if (C.fora) inteiro = g.corta(inteiro, S, C.fora)[1]; for (const v of inteiro.V) v.c = 0;
    const porZona = l => { const M = l.map(q => zonas.find(z => z[0](q.p) < .001)?.[1] || 'dobra'), i0 = M.findIndex((m, i) => m !== M[(i + M.length - 1) % M.length]); if (i0 < 0) return [[M[0], l]]; const n = l.length, o = []; for (let j = 0; j < (l.fechado ? n : n - 1); j++) { const i = l.fechado ? (i0 + j) % n : j, r = o.at(-1), q = l[(i + 1) % n]; if (r && r[0] === M[i]) r[1].push(q); else o.push([M[i], [l[i], q]]); } return o; }; // a dobra da chapa tem a cor da zona: plástico no para-choque, tinta no resto
    let m = inteiro; for (const f of [...arcos, ...vidros, ...furos]) m = g.corta(m, S, f)[1];
    const vao = (x, f, l) => { const [a, r] = g.corta(x, S, p => f(p) + l); return [a, g.corta(r, S, p => f(p) - l)[1]]; }; let pecas = [m]; const meio = C.vao || .0030;
    if (med) for (const f of paineis) pecas = pecas.flatMap(q => vao(q, f, meio)).filter(q => q.T.length);
    for (const q0 of pecas) { let q = q0; for (const [f, mat] of zonas) { const [a, r] = g.corta(q, S, f); O.poe(mat, a); q = r; } O.poe('pintura', q); if (med) for (const l of g.bordas(q0, v => v.c)) for (const [mat, r] of porZona(l)) O.poe(mat, g.dobra(r, .013, .0024)); }
    // casca de dentro
    let c = g.refina(g.pele(S, [-.98, .16, -L2], [.98, topo, L2], [.062, .085, .125][nivel]), S, (p, _, l) => l > .034 && vidros.some(f => Math.abs(f(p)) < l * .6), med ? 1 : 0), zc = p => p[2] + forma.recuoBrisa(p[0]);
    c = g.corta(c, S, p => Math.max(C.barriga(p[2]) + .012 - p[1], p[1] < C.cintura ? p[2] - C.fogo : zc(p) - forma.brisa(C.cintura - .02) - .03, C.costas(p[1]) - p[2]))[0]; for (const f of [...vidros, ...arcos]) c = g.corta(c, S, p => f(p) - .003)[1];
    const [cima, baixo] = g.corta(c, S, p => C.cintura + .035 - p[1]).map(x => g.afunda(x, med ? -.026 : -.05)); const emb = (o, e, r) => emblema(o, e, r, fino, R), T = { O, k, R, fino, med, nivel, inteiro, S, C, lat, fr, tr, ci, forma, EIXO, ARCO, emb };
    let por = {}; if (!fino || !C.dentro) O.poe('forro', cima).poe('painel', baixo, g.poe(g.bloco(C.larg - .20, .12, .14, .04, 2), g.M4([0, C.cintura - .14, C.fogo - .32])), g.poe(g.bloco(C.larg - .16, .30, .01, .008, 1), g.M4([0, C.cintura - .33, C.fogo - .12]))); else por = C.dentro({ ...T, cima, baixo });
    // vidros: borracha preta e o friso por fora
    for (const [i, f] of vidros.entries()) { const janela = i < nj, [v] = g.corta(inteiro, S, p => f(p) - .004); O.poe(f === C.brisa ? 'vidroF' : 'vidroG', g.afunda(v, -.005)); const [b] = g.corta(inteiro, S, f), st = janela ? C.frisoJ || {} : C.frisoB || {}, lb = st.borracha ?? .009;
      for (const l0 of g.bordas(b, v => v.c)) { const l = g.passo(l0, fino ? .020 : med ? .045 : .12, med ? 1 : 0), n = fino ? 8 : med ? 5 : 3; if (lb) O.poe(st.matB || 'borracha', g.varre(l, g.elipse(lb, .0042, n, -.0005))); if (st.friso) O.poe(st.friso, g.varre(st.fora ? Object.assign(l.map((q, j, A) => { const a = l.fechado ? A[(j + 1) % A.length] : A[Math.min(j + 1, A.length - 1)], z = l.fechado ? A[(j + A.length - 1) % A.length] : A[Math.max(0, j - 1)], t = norm(sub(a.p, z.p)), o = g.cross(t, q.n); return { p: add(q.p, norm(o), st.fora), n: q.n }; }), { fechado: l.fechado }) : l, g.elipse(st.larg || .005, .0045, n, .0025))); } }
    if (med) for (const q of C.divisas || []) for (const s of [1, -1]) { const pt = g.lin(60).map(t => { const z = mix(q.a[0], q.b[0], t), y = mix(q.a[1], q.b[1], t); return lat(z, y, s); }).filter(h => h && q.f(h.p) < .004).filter((h, j, a) => j % (fino ? 6 : 15) === 0 || j === a.length - 1); if (pt.length > 1) O.poe(q.mat || 'borracha', g.varre(pt, g.retR(q.larg || .011, .0035, .001, 1))); }
    // caixas de roda e o beiço do arco
    for (const a of [ARCO.d, ARCO.t]) { const xi = (a === ARCO.t ? EIXO.xt : EIXO.xd) - .16, yb = C.barriga(a.z) - .01, pt = (h, r) => [Math.max(yb, a.y + Math.sin(h) * r / (a.k || 1)), a.z + Math.cos(h) * r], Lx = (u, v) => { const [y, z] = pt(mix(-.35, Math.PI + .35, u), a.r + .002), s = lat(z, y); return [mix((s ? s.p[0] : .75) - .004, xi, v), y, z]; };
      O.poe('fundo', g.par(g.grade(Lx, R(48), med ? 5 : 2)), g.par(g.grade((u, v) => { const [y, z] = pt(u * Math.PI * 2, (a.r + .004) * v); return [xi, y, z]; }, R(32), 1)));
      if (med) { const l = g.lin(R(56)).map(t => { const h = mix(-.10, Math.PI + .10, t); return lat(a.z + Math.cos(h) * a.r, Math.max(yb + .012, a.y + Math.sin(h) * a.r / (a.k || 1))); }).filter(Boolean); O.poe(C.beico || 'pintura', g.par(g.varre(l, [[.001, -.016], [.0005, -.004], [-.002, .0008], [-.006, .0010], [-.009, -.002]], { aberto: 1 }))); } }
    // por baixo
    const cx = (a, b, c, p, q = [0, 0, 0], r = .015) => g.poe(g.bloco(a, b, c, r, med ? 2 : 1), g.M4(p, q)), yb = C.barriga(0), zr = Math.max(EIXO.zt - .84, tr(.40, .45).p[2] + .08); O.poe('fundo', cx(.70, .022, (EIXO.zd - EIXO.zt) / 2 - .32, [0, yb - .006, (EIXO.zd + EIXO.zt) / 2]), cx(.46, .035, .40, [0, yb + .06, EIXO.zd - .02]), cx(.46, .06, (EIXO.zt - .16 - zr) / 2, [0, yb + .14, (EIXO.zt - .16 + zr) / 2]), cx(.44, .03, .18, [0, yb + .10, EIXO.zt]), Pc.tubo([[-EIXO.xt + .06, EIXO.r, EIXO.zt], [0, EIXO.r, EIXO.zt], [EIXO.xt - .06, EIXO.r, EIXO.zt]], C.rigido ? .040 : .026, { n: 4, up: [0, 0, 1] }), Pc.tubo([[-EIXO.xd + .06, EIXO.r - .04, EIXO.zd], [0, EIXO.r - .03, EIXO.zd], [EIXO.xd - .06, EIXO.r - .04, EIXO.zd]], .028, { n: 4, up: [0, 0, 1] }));
    if (C.rigido && med) O.poe('fundo', g.poe(g.bloco(.12, .11, .12, .10, 4), g.M4([0, EIXO.r, EIXO.zt]))); if (med && C.escape) { const [x, y, z] = C.escape; O.poe('escape', Pc.tubo([[x, y + .02, EIXO.zt - .3], [x, y + .01, (EIXO.zt - .3 + z) / 2], [x, y, z]], C.escape[3] || .019, { n: 8, up: [0, 1, 0] })).poe('fundo', g.poe(g.bloco(.11, .065, .20, .06, 3), g.M4([x * .8, yb + (C.abafador || .02), Math.max(EIXO.zt - .42, zr + .16)]))); }
    C.pecas(T); if (!med) O.poe('banco', cx(.60, .20, .28, [0, .52, .10]), cx(.58, .20, .20, [0, .56, -.70]));
    if (med && !fino && C.limpa) limpaFixos(T);
    return { ...por, corpo: O.malhas(), roda: Object.fromEntries(Object.entries(C.roda(k)).filter(x => x[1])), eixo: EIXO };
  }
  return carro;
}

// ---------- peças ----------
const rec = (l, d) => Object.assign(l.map(q => ({ p: add(q.p, q.n, d), n: q.n })), { fechado: l.fechado });
// moldura: perfil varrido na beira de um recorte. larg para fora, alt acima da pele, d desloca
export function moldura(T, f, larg, alt, mat, { d = 0, r = .0018, passo = .010, dentro = 0, vezes = 1 } = {}) { const [b] = g.corta(T.inteiro, T.S, p => f(p) + dentro); for (const l of g.bordas(b, v => v.c)) T.O.poe(mat, g.varre(rec(g.passo(l, T.fino ? passo : T.med ? passo * 2.6 : .10, T.med ? vezes : 0), d), T.med ? g.retR(larg, alt, Math.min(r, larg, alt), T.fino ? 2 : 1) : g.elipse(larg, alt, 4))); }
// pedaço da pele afundado, com a parede em volta
export function nicho(T, f, prof, mat, matParede = mat) { const [q] = g.corta(T.inteiro, T.S, f); T.O.poe(mat, g.afunda(q, T.med ? -prof : -prof * .4)); if (T.med) T.O.poe(matParede, g.bordas(q, v => v.c).map(l => g.dobra(l, prof, .001))); return q; }
// farol de lente larga: caixa funda espelhada, refletor em concha, lâmpada e lente com frisos verticais
export function farolDe(T, f, { prof = .055, friso = 230, alto = .0009, lente = 'lente', fundo = 'refletor', parede = 'cromoR', conchas = [], lampada = [], d = -.003, liso } = {}) {
  const { O, S, fino, med } = T; let [q] = g.corta(T.inteiro, S, p => f(p) + .0008); if (!med) { O.poe('refletor', g.afunda(q, -.004)); return; } if (fino) q = g.refina(q, S, (p, _, l) => l > .011, 2);
  O.poe(fundo, g.afunda(g.corta(T.inteiro, S, f)[0], -prof)); O.poe(parede, g.bordas(g.corta(T.inteiro, S, f)[0], v => v.c).map(l => g.dobra(l, prof, .0012)));
  if (fino && !liso) q = g.refina(q, S, (p, _, l, A, B) => l > .0035 && Math.abs(A.p[0] - B.p[0]) > .003, 2);
  O.poe(lente, { T: q.T, V: q.V.map(v => { const e = d + (fino && !liso ? alto * Math.sin(v.p[0] * friso) : 0); return { ...v, p: add(v.p, v.n, e), n: fino && !liso ? norm(add(v.n, [1, 0, 0], -alto * friso * .5 * Math.cos(v.p[0] * friso))) : v.n }; }) });
  for (const [x, y] of lampada) for (const s of [1, -1]) { const h = T.fr(s * x, y), c = add(h.p, [0, 0, -1], prof * .9); O.poe('lampada', Pc.aponta(g.torno([[0, .030], [.007, .028], [.010, .020], [.010, 0]], 18), c, [0, 0, 1])).poe('cromoR', Pc.aponta(g.torno([[.010, .006], [.030, .004], [.034, -.002]], 28), c, [0, 0, 1])); }
  for (const [x, y, r] of conchas) for (const s of [1, -1]) { const h = T.fr(s * x, y); if (!h) continue; const n = norm([s * .08, 0, 1]), c = add(h.p, [0, 0, -1], prof * .55), P = m => Pc.aponta(m, c, n), N = T.R(48) + 6; O.poe('refletor', P(g.torno([[r, .008], [r * .92, -.006], [r * .7, -.020], [r * .4, -.031], [.012, -.036]], N, { inverte: 0 }))).poe('cromoR', P(g.torno([[r + .004, .002], [r + .003, .010], [r, .008]], N))).poe('lampada', P(g.torno([[0, -.006], [.007, -.008], [.010, -.016], [.010, -.036]], 18))); }
}
// lente de lanterna: casca colorida com frisos por dentro. eixo 0 = frisos em pé, 1 = deitados
export function lente(T, f, mat, { d = -.002, friso = 330, alto = .0008, eixo = 1, fundo = 1 } = {}) { const { O, S, fino, med } = T; let [q] = g.corta(T.inteiro, S, p => f(p) + (med ? .0010 : 0)); if (fino) { q = g.refina(q, S, (p, _, l, A, B) => l > .0045 && Math.abs(A.p[eixo] - B.p[eixo]) > .004, 3); const e = eixo ? [0, 1, 0] : [1, 0, 0]; q = { T: q.T, V: q.V.map(v => ({ ...v, p: add(v.p, v.n, d + alto * Math.sin(v.p[eixo] * friso)), n: norm(add(v.n, e, -alto * friso * .6 * Math.cos(v.p[eixo] * friso))) })) }; O.poe(mat, q); if (fundo) O.poe('fundo', g.bordas(g.corta(T.inteiro, S, f)[0], v => v.c).map(l => g.dobra(l, .010, .001))); } else O.poe(mat, g.afunda(q, d)); }
// barras deitadas de grade, seguindo a pele e parando na beira do recorte
export function barras(T, f, ys, { larg = .004, fundo = .010, d = -.012, mat = 'grade', x0 = -.8, x1 = .8, n = 60, lado = T.fr, r = .0015, eixo } = {}) { for (const y of ys) { let l = []; const solta = () => { if (l.length > 1) T.O.poe(mat, g.varre(l, g.retR(larg, fundo, r, T.fino ? 2 : 1))); l = []; }; for (const x of g.lin(T.R(n), x0, x1)) { const h = eixo ? lado(y, x) : lado(x, y); if (h && f(h.p) < 0) l.push({ p: add(h.p, h.n, d), n: h.n }); else solta(); } solta(); } }
// lâmina que dá a volta na frente ou na traseira por raios de dentro para fora, paralela à pele a `fora` metros. pf = perfil [para cima, para fora]; ang = até onde vai na lateral
export function lamina(T, { frente = 1, y, ang = .95, fora = .02, pf, mat, zc = 1.1, curva = 14, escala, de = -1, ate = 1 }) {
  const sg = frente ? 1 : -1, o = [0, y, sg * zc], P = g.lin(140, de * ang, ate * ang).map(a => { const d = [Math.sin(a), 0, sg * Math.cos(a)], q = T.S.raio(add(o, d, 1.7), mul(d, -1)); return q && { p: [q.p[0], y, q.p[2]], n: norm([q.n[0], 0, q.n[2]]) }; }).filter(Boolean);
  const M = g.passo(P, .02, curva).map(q => ({ p: add(q.p, q.n, fora), n: q.n })), l = g.passo(M, T.fino ? .026 : T.med ? .06 : .13, 0); T.O.poe(mat, g.varre(l, frente ? pf.map(a => [-a[0], a[1]]) : pf, { escala })); return M;
}
// friso de lado a lado, dos dois lados do carro. ys = altura fixa ou função de z
export function friso(T, z0, z1, ys, pf, mat, { d = 0, n = 40, um } = {}) { const Y = typeof ys === 'function' ? ys : () => ys; for (const s of um ? [um] : [1, -1]) { const l = g.lin(T.R(n), z0, z1).map(z => T.lat(z, Y(z), s)).filter(Boolean).map(q => ({ p: add(q.p, q.n, d), n: q.n })); T.O.poe(mat, g.varre(l, pf.map(a => [a[0] * s, a[1]]))); } }
export const perfilFriso = (h, e, r = .3) => [[-h, -.003], [-h, e * .5], [-h * (1 - r), e], [h * (1 - r), e], [h, e * .5], [h, -.003]];
export function espelhos(T, { c, w = .085, h = .050, f = .032, base, giro = .16, mat = 'plastico', r = .018, haste = .013, aro }) { const { O, fino, med } = T; for (const s of [1, -1]) { const p = [s * c[0], c[1], c[2]], M = g.M4(p, [0, s * giro, 0]), b = T.lat(base[0], base[1], s); O.poe(mat, g.poe(g.bloco(w, h, f, r, fino ? 5 : 1), M)); if (med) O.poe('espelho', g.poe(Pc.chapa(w * 1.76, h * 1.62, [0, 0, -f - .0005], [0, 0, -1]), M)).poe(aro || mat, Pc.tubo([add(b.p, b.n, -.006), g.mix3(b.p, [p[0] - s * w * .7, p[1] - h * .4, p[2]], .55), [p[0] - s * w * .6, p[1] - h * .35, p[2]]], haste), Pc.aponta(g.bloco(.010, .030, .036, .009, 3), b.p, b.n)); } }
// maçaneta. tipo 'puxa' = concha com aba; 'barra' = barra em cima de dois pés
export function macaneta(T, z, y, { w = .060, h = .013, tipo = 'puxa', mat = 'preto', fundo = 'preto' } = {}) { const { O, fino } = T; for (const s of [1, -1]) { const a = T.lat(z, y, s), P = (m, q = [0, 0, 0], d = 0) => Pc.aponta(m, add(add(a.p, a.n, d), q), a.n);
  if (tipo === 'puxa') O.poe(fundo, P(g.bloco(.004, h + .009, w + .009, .003, fino ? 3 : 1))).poe(mat, P(g.bloco(.0075, h, w * .92, .006, fino ? 4 : 1), [0, .003, 0], .004));
  else { const l = g.lin(12).map(t => { const q = T.lat(z + mix(-w, w, t), y, s); return { p: add(q.p, q.n, .005 + .022 * Math.min(1, Math.sin(Math.PI * clamp(t * .96 + .02)) * 1.7)), n: q.n }; }); O.poe(mat, g.varre(l, g.elipse(h * .75, .0065, fino ? 10 : 5))); }
  O.poe('cromo', P(g.torno([[0, .008], [.007, .0075], [.0085, .003], [.009, -.002]], 14), [0, tipo === 'puxa' ? 0 : -.004, -s * 0 + -(w + .026)])); } }
export function placas(T, { yf, zf, yt, zt, incF = -.05, incT = -.05, luz = 1 }) { const { O } = T; for (const [y, z, d] of [[yf, zf, norm([0, incF, 1])], [yt, zt, norm([0, incT, -1])]]) { const c = [0, y, z]; O.poe('preto', Pc.aponta(g.bloco(.004, .069, .204, .003, 1), c, d)).poe('placa', Pc.chapa(.40, .13, add(c, d, .002), d)); if (T.med) O.poe('fundo', g.poe(g.bloco(.14, .045, .03, .008, 1), g.M4([0, y, z - Math.sign(z) * .03]))); } }
const eixoLimpa = (T, L) => { const pt = (x, y, e) => { const q = T.fr(x, y); return add(q.p, q.n, e); }, b = pt(L.x0, L.y0, .002), a = pt(mix(L.x0, L.x1, .14), mix(L.y0, L.y1, .4) + .012, .008), m = pt(mix(L.x0, L.x1, .56), mix(L.y0, L.y1, .8) + .012, .008), f = pt(L.x1, L.y1 + .014, .008), e = norm(sub(m, b)), sobe = norm(sub(T.fr(L.x0, L.y0 + .22).p, T.fr(L.x0, L.y0 + .02).p)); let n = norm(g.cross(e, sobe)); if (n[2] < 0) n = mul(n, -1); return { b, a, m, f, e, n }; };
const umLimpa = (Q, { b, a, m, f, n }) => Q.poe('preto', D.gira([[0, .020], [.010, .018], [.0135, .006], [.0145, -.008]], b, n, 18), Pc.tubo([add(b, n, .015), add(g.mix3(b, m, .5), n, .021), add(m, n, .010)], .004, { a: .0062, b: .0034 }), Pc.tubo([add(a, n, .004), add(m, n, .007), add(f, n, .004)], .002, { a: .0034, b: .0022 })).poe('borracha', Pc.tubo([a, m, f], .003, { a: .0026, b: .0058 }));
function limpaFixos(T) { for (const L of T.C.limpa) umLimpa(T.O, eixoLimpa(T, L)); }
// limpadores soltos, do jeito que cabine.js pede
export function limpadores(T) { const limpadores = [], vivo = []; for (const L of T.C.limpa) { const e = eixoLimpa(T, L), Q = new Pc.Obra(); umLimpa(Q, e); limpadores.push(Q.malhas()); vivo.push({ p: e.b, n: e.n, e: e.e, r: [g.len(sub(e.a, e.b)), g.len(sub(e.f, e.b))], ang: L.ang || 1.5 }); } return { limpadores, vivo }; }
