// Receitas dos sons do jogo. Nada aqui é gravação: cada som é montado a partir de como a coisa de verdade vibra.
// R[nome] = () => Float32Array | { d, sr, laco }. Um som com variações tem nomes terminados em número (passo_grama2).
import { SR, TAU, clamp, lerp, db, rng, Bq, filtra, varre, vazio, branco, rosa, marrom, lento, soma, ganho, pico, rms, normaliza, bate, pontas, laco, satura, semDC, modal, tom, chuvisco, curva, ecos } from './dsp.js';
export const R = {};
const varia = (nome, n, fn) => { for (let i = 0; i < n; i++) R[nome + i] = () => fn(i); };
const nivel = (d, alvo = .1) => { const v = rms(d); if (v > 0) ganho(d, alvo / v); const p = pico(d); if (p > .98) ganho(d, .98 / p); return d; };   // laços: volume médio igual em todos
const mistura = (...ps) => { const d = new Float32Array(ps[0][0].length); for (const [x, g] of ps) soma(d, x, 0, g / (rms(x) || 1)); return d; };   // junta camadas pelo volume médio de cada uma
const estalo = (r, s, fc, q, t, sr = SR) => bate(filtra(branco(s, r, sr), 'bp', fc, q, 0, sr), .0004, t, sr);                                // ruído curto numa faixa
const desafina = (r, modos, k = .05, ka = .3) => modos.map(([f, t, a]) => [f * (1 + r.s() * k), t * (1 + r.s() * .2), a * (1 + r.s() * ka)]);

// ---------------- passos ----------------
// Um passo são dois toques, calcanhar e ponta. Cada piso tem: baque grave, corpo (a sola e o chão soando), chiado do atrito e grãos soltos.
const PISO = {
  calcada: { grave: [150, 70, .02, .5], corpo: [[340, .05, .5], [790, .035, .32], [1650, .02, .16]], chiado: [2400, .8, .006, .6], graos: [5, .05, 3500, 7500, .1] },
  asfalto: { grave: [130, 65, .022, .45], corpo: [[290, .04, .35], [640, .03, .2]], chiado: [3200, .6, .014, .5], graos: [14, .07, 2500, 7000, .22] },
  lajota: { grave: [170, 80, .024, .55], corpo: [[430, .07, .55], [1020, .045, .35], [2150, .02, .15]], chiado: [2000, .9, .006, .5], graos: [6, .05, 3000, 6500, .12] },
  piso: { grave: [180, 90, .016, .35], corpo: [[620, .06, .5], [1480, .05, .42], [2900, .03, .25], [4300, .015, .1]], chiado: [3800, 1, .003, .3], graos: [0, 0, 0, 0, 0] },
  terra: { grave: [110, 55, .03, .28], corpo: [[210, .03, .2]], chiado: [1800, .5, .03, .25], graos: [42, .13, 1400, 5200, .8] },
  grama: { grave: [95, 50, .035, .22], corpo: [], chiado: [4600, .45, .06, .55], graos: [26, .16, 3000, 9000, .35] },
};
function toque(r, P, forca, dur = .3) {
  const d = vazio(dur), [f0, f1, tg, ag] = P.grave;
  soma(d, tom(.14, t => f1 + (f0 - f1) * Math.exp(-t / .018), t => Math.min(1, t / .002) * Math.exp(-t / tg)), 0, ag * forca);
  if (P.corpo.length) soma(d, modal(.2, desafina(r, P.corpo, .06), bate(branco(.004, r), .0003, .0012)), 0, .5 * forca);
  const [fc, q, tc, ac] = P.chiado; soma(d, bate(filtra(branco(dur, r), 'bp', fc * r.f(.85, 1.15), q), P === PISO.grama ? .012 : .001, tc), 0, ac * forca);
  const [n, vao, fa, fb, agr] = P.graos;
  if (n) { const g = chuvisco(vao, n / vao, r); const fg = r.f(fa, fb); filtra(g, 'bp', fg, 1.2); filtra(g, 'hp', fa * .7); for (let i = 0; i < g.length; i++) g[i] *= Math.exp(-i / (vao * SR * .6)); soma(d, g, .004, agr * 5 * forca); }
  return d;
}
function passo(piso, v) {
  const r = rng(101 + v * 7 + piso.length * 131 + piso.charCodeAt(0)), P = PISO[piso], d = vazio(.46), vao = r.f(.075, .105);
  soma(d, toque(r, P, 1), 0); soma(d, toque(r, { ...P, grave: [P.grave[0] * 1.25, P.grave[1] * 1.2, P.grave[2] * .7, P.grave[3] * .45] }, .62), vao);
  filtra(d, 'hp', 45); filtra(d, 'lp', piso === 'grama' ? 11000 : 9000); return pontas(normaliza(d, .85), .0005, .03);
}
for (const p in PISO) varia('passo_' + p, 4, v => passo(p, v));
// na água: tapa na superfície, espirro e bolhas que sobem de tom
varia('passo_agua', 3, v => {
  const r = rng(700 + v), d = vazio(.6); soma(d, bate(filtra(branco(.5, r), 'lp', 900), .004, .05), 0, 1.4);
  soma(d, bate(varre(branco(.5, r), 'bp', t => 1500 + 2500 * Math.exp(-t / .08), .7), .008, .11), .01, .8);
  for (let i = 0; i < 9; i++) { const f = r.f(500, 1500), t0 = r.f(.03, .3); soma(d, tom(.05, t => f * (1 + t * 9), t => Math.exp(-t / .012)), t0, r.f(.05, .16)); }
  return pontas(normaliza(d, .8), .001, .05);
});

// ---------------- soco ----------------
// o braço corta o ar antes; a batida é um baque no corpo mais o estalo da pele
R.soco_ar = () => { const r = rng(31), d = branco(.2, r); varre(d, 'bp', curva([[0, 420], [.09, 1500], [.2, 600]]), 1.3); for (let i = 0; i < d.length; i++) d[i] *= Math.sin(Math.PI * i / d.length) ** 2.2; return normaliza(d, .5); };
varia('soco', 3, v => {
  const r = rng(40 + v), d = vazio(.3);
  soma(d, tom(.2, t => 85 + 90 * Math.exp(-t / .02), t => Math.min(1, t / .0015) * Math.exp(-t / .03)), 0, .3);
  soma(d, bate(filtra(branco(.2, r), 'lp', 700 * r.f(.85, 1.2)), .001, .022), 0, 1.6);
  soma(d, estalo(r, .1, 1700 * r.f(.8, 1.25), .7, .008), .0008, 1.5); soma(d, estalo(r, .1, 4200, .6, .012), .002, .35);
  return pontas(normaliza(satura(d, 1.3), .9), .0003, .03);
});
// corpo contra a lataria (atropelamento) e corpo no chão (queda)
varia('baque', 2, v => {
  const r = rng(50 + v), d = vazio(.5);
  soma(d, tom(.3, t => 42 + 50 * Math.exp(-t / .03), t => Math.min(1, t / .002) * Math.exp(-t / .06)), 0, .4);
  soma(d, modal(.4, desafina(r, [[165, .16, .6], [318, .12, .45], [590, .09, .3], [1240, .05, .12]], .08), bate(branco(.012, r), .001, .004)), 0, 1.6);
  soma(d, estalo(r, .1, 1500, .6, .01), .001, 1.2); soma(d, bate(filtra(branco(.2, r), 'lp', 500), .001, .03), 0, 1.2); return pontas(normaliza(satura(d, 1.2), .9), .0003, .05);
});
R.queda = () => { const r = rng(58), d = vazio(.4); soma(d, tom(.3, t => 45 + 60 * Math.exp(-t / .025), t => Math.min(1, t / .002) * Math.exp(-t / .05)), 0, .2); soma(d, bate(filtra(branco(.3, r), 'lp', 600), .002, .035), 0, 1.5); soma(d, bate(filtra(branco(.3, r), 'bp', 2600, .5), .004, .05), .01, .5); return pontas(normaliza(d, .85), .0003, .05); };

// ---------------- porta do Fusca ----------------
// fechar: o trinco bate duas vezes (clac-clac), a chapa da porta dá o baque oco e o vidro treme na canaleta
R.porta_fecha = () => {
  const r = rng(61), d = vazio(.7), bat = bate(branco(.006, r), .0004, .0018);
  soma(d, modal(.5, [[58, .2, .4], [92, .24, .8], [141, .17, .6], [208, .12, .4], [330, .1, .4], [470, .09, .32], [735, .07, .22], [1160, .05, .1], [1730, .04, .08]], bate(branco(.02, r), .002, .006)), .004, .1);
  soma(d, bate(filtra(branco(.3, r), 'lp', 190), .004, .045), .003, .35); soma(d, estalo(r, .1, 1300, .5, .012), .004, .6);                                                                   // ar da cabine fechando
  for (const [em, g] of [[0, .5], [.027, .8]]) soma(d, modal(.12, desafina(r, [[2150, .02, 1], [3420, .016, .8], [5150, .012, .5], [7300, .008, .3]], .04), bat), em, g * .3);
  const vid = chuvisco(.09, 55, r); for (let i = 0; i < vid.length; i++) vid[i] *= Math.exp(-i / (.03 * SR)); soma(d, modal(.2, [[910, .035, 1], [1390, .03, .7], [2480, .02, .4]], vid), .03, .2);
  filtra(d, 'hp', 35); return pontas(normaliza(d, .9), .0005, .08);
};
// abrir: botão da maçaneta, trinco soltando e a dobradiça seca rangendo de leve
R.porta_abre = () => {
  const r = rng(62), d = vazio(.6), bat = bate(branco(.005, r), .0004, .0015);
  soma(d, modal(.1, [[2850, .012, 1], [4600, .009, .7], [6900, .006, .4]], bat), 0, .035);
  soma(d, modal(.3, [[176, .07, 1], [415, .05, .6], [960, .035, .35], [2050, .02, .2]], bate(branco(.012, r), .001, .004)), .055, .07);
  soma(d, bate(filtra(branco(.2, r), 'lp', 260), .004, .03), .055, .35);
  const g = tom(.28, t => 640 + 260 * t / .28 + 14 * Math.sin(TAU * 31 * t), t => Math.sin(Math.PI * t / .28) ** 2 * (.5 + .5 * Math.abs(Math.sin(TAU * 47 * t))), [.5, .3, .15]); soma(d, filtra(g, 'bp', 1900, 1.2), .12, .022);
  filtra(d, 'hp', 60); return pontas(normaliza(d, .7), .0005, .05);
};

// ---------------- batida ----------------
// Lataria amassando: várias pancadas pequenas em chapas que soam em tons sem relação entre si, mais o ronco do amassado.
// O vidro só aparece nas fortes: muitos cacos agudos e curtos caindo depois.
function batida(forca, v) {
  const r = rng(800 + forca * 31 + v), k = forca / 2, dur = .7 + k * 1.1, d = vazio(dur);
  soma(d, tom(.4, t => 36 + 34 * Math.exp(-t / .04), t => Math.min(1, t / .002) * Math.exp(-t / (.05 + k * .05))), 0, .1 + k * .1);
  soma(d, bate(filtra(branco(.4, r), 'lp', 300 + k * 200), .002, .05 + k * .03), 0, 1);
  const chapas = []; for (let i = 0; i < 16 + forca * 6; i++) chapas.push([r.f(170, 300) * 1.32 ** r.f(0, 11), r.f(.04, .12 + k * .16), r() ** 1.5]);
  const exc = chuvisco(.06 + k * .32, 70 + k * 50, r, SR, 1.2); for (let i = 0; i < exc.length; i++) exc[i] *= Math.exp(-i / ((.03 + k * .12) * SR)); exc[0] = 1; filtra(exc, 'lp', 5000);
  soma(d, filtra(modal(dur, chapas, exc), 'hp', 180), .001, .22 + k * .05);
  const am = branco(.12 + k * .4, r), tr = lento(.12 + k * .4, 140, r); filtra(am, 'bp', 1300, .5); for (let i = 0; i < am.length; i++) am[i] *= (tr[i] > .55 ? 1 : .15) * Math.exp(-i / ((.05 + k * .14) * SR)); soma(d, am, .004, 1.2 + k * .5);
  if (forca === 2) {
    soma(d, bate(filtra(branco(.3, r), 'hp', 3500), .001, .03), .012, .45);
    for (let i = 0; i < 46; i++) { const f = r.f(3200, 11000), t0 = .03 + r() ** 1.7 * .9; soma(d, modal(.12, [[f, r.f(.02, .09), 1], [f * 1.47, .03, .5]]), t0, r.f(.01, .05) * (1 - t0 * .6)); }
  }
  if (forca) for (let i = 0; i < 3 + forca * 2; i++) soma(d, modal(.1, desafina(r, [[620, .03, 1], [1480, .02, .6], [3100, .012, .3]], .3)), r.f(.2, .5 + k * .5), r.f(.004, .014));   // pedaços caindo
  filtra(d, 'hp', 30); return pontas(normaliza(satura(d, 1.4), .92), .0003, .1);
}
for (const [n, f] of [['leve', 0], ['media', 1], ['forte', 2]]) varia('batida_' + n, 2, v => batida(f, v));

// vidro de carro que estoura: um estalo seco e os cacos pequenos caindo no chão
varia('vidro', 2, v => { const r = rng(870 + v * 13), d = vazio(1.1); soma(d, bate(filtra(branco(.3, r), 'hp', 3000), .001, .035), 0, .7); soma(d, bate(filtra(branco(.1, r), 'bp', 1900, .8), .001, .012), 0, .5);
  for (let i = 0; i < 60; i++) { const f = r.f(3000, 11000), t0 = .02 + r() ** 1.6 * .8; soma(d, modal(.12, [[f, r.f(.02, .07), 1], [f * 1.47, .025, .5]]), t0, r.f(.02, .07) * (1 - t0 * .7)); }
  filtra(d, 'hp', 300); return pontas(normaliza(d, .8), .0003, .1); });

// ---------------- tiros ----------------
// Pistola na rua: o estouro da boca do cano (muito curto), o corpo grave do estampido, o ferrolho,
// e depois a cidade respondendo: ecos das fachadas e uma cauda que escurece.
varia('tiro', 3, v => {
  const r = rng(900 + v), dur = 1.7, seco = vazio(.3);
  const e = branco(.25, r); for (let i = 0; i < e.length; i++) { const t = i / SR; e[i] *= .75 * Math.exp(-t / .0028) + .25 * Math.exp(-t / .026); }
  filtra(e, 'lp', 9500); filtra(e, 'pk', 1100 * r.f(.9, 1.1), .7, 6); filtra(e, 'pk', 3200, .8, 5); filtra(e, 'hp', 160); ganho(e, 1.8); soma(seco, e, 0, 1);
  soma(seco, tom(.2, t => 62 + 110 * Math.exp(-t / .012), t => Math.exp(-t / .034)), 0, .22);
  soma(seco, modal(.08, desafina(r, [[1850, .014, 1], [3300, .011, .7], [5200, .008, .4]], .05)), .021, .02);
  satura(seco, 2.2);
  const d = vazio(dur); soma(d, seco, 0, 1);
  const lista = []; for (let i = 0; i < 7; i++) { const at = r.f(.05, .34); lista.push([at, db(-11 - at * 34 - r() * 5) * (r() < .5 ? -1 : 1), 4200 - at * 8500]); }
  for (const [at, g, c] of lista) soma(d, filtra(Float32Array.from(seco), 'lp', c), at, g);
  const cauda = rosa(dur, r); varre(cauda, 'lp', t => 2600 * Math.exp(-t / .5) + 450, .6); filtra(cauda, 'hp', 200); for (let i = 0; i < cauda.length; i++) { const t = i / SR; cauda[i] *= Math.min(1, t / .04) * Math.exp(-t / .3); } soma(d, cauda, .03, .07 / (pico(cauda) || 1));
  return pontas(normaliza(d, .97), .0001, .15);
});
// arma vazia: o cão bate no ferro e nada acontece
R.tiro_seco = () => { const r = rng(930), d = vazio(.2), b = bate(branco(.003, r), .0003, .001); soma(d, modal(.1, [[2600, .012, 1], [4100, .01, .8], [6300, .006, .5]], b), 0, .5); soma(d, modal(.15, [[420, .03, 1], [1150, .02, .6], [3300, .012, .5], [5200, .01, .3]], b), .034, 1); return pontas(normaliza(d, .6), .0003, .03); };
// três goles: a garganta fecha num estalo mole e o ar borbulha no gargalo, cada vez mais agudo porque a garrafa esvazia
R.gole = () => { const r = rng(970), d = vazio(1.3); for (let i = 0; i < 3; i++) { const t0 = .04 + i * .36, f = 210 + i * 35; soma(d, tom(.16, t => f + 260 * (t / .16) ** 1.6, t => Math.sin(Math.PI * Math.min(1, t / .16)) ** 1.5, [.25, .1]), t0, .8); soma(d, estalo(r, .06, 900, 2, .012), t0 + .13, .5); soma(d, bate(filtra(branco(.12, r), 'lp', 520, .8), .01, .03), t0 + .02, .35); } return pontas(normaliza(d, .7), .003, .05); };
// soluço: o ar entra num tranco e a voz corta no meio
R.soluco = () => { const r = rng(971), d = vazio(.34), voz = tom(.13, t => 250 + 330 * Math.min(1, t / .07), t => Math.min(1, t / .008) * (t < .09 ? 1 : Math.exp(-(t - .09) / .008)), [.6, .45, .3, .2, .12]); filtra(voz, 'bp', 760, .8); soma(d, voz, .02, 1); soma(d, bate(filtra(branco(.05, r), 'bp', 1500, 1), .002, .01), .11, .25); return pontas(normaliza(d, .6), .003, .03); };
// a cápsula de latão pulando no chão duro
varia('capsula', 2, v => { const r = rng(940 + v), d = vazio(.6); let t = 0, g = 1; for (let i = 0; i < 4; i++) { soma(d, modal(.15, desafina(r, [[4150, .05, 1], [6800, .04, .7], [9400, .03, .4], [12100, .02, .2]], .03), bate(branco(.002, r), .0002, .0006)), t, g); t += r.f(.07, .11) * (1 - i * .2); g *= r.f(.4, .6); } return pontas(normaliza(d, .5), .0003, .05); });
// bala na parede (estalo seco e farelo) e na lataria (tinido)
varia('impacto', 2, v => { const r = rng(950 + v), d = vazio(.35); soma(d, estalo(r, .2, 1600 * r.f(.8, 1.3), .6, .012), 0, 1); soma(d, bate(filtra(branco(.2, r), 'lp', 350), .001, .02), 0, .8); const g = chuvisco(.25, 90, r); filtra(g, 'bp', 3800, .8); for (let i = 0; i < g.length; i++) g[i] *= Math.exp(-i / (.07 * SR)); soma(d, g, .01, 1.2); return pontas(normaliza(d, .8), .0003, .04); });
varia('impacto_lata', 2, v => { const r = rng(960 + v), d = vazio(.45); soma(d, modal(.4, desafina(r, [[1240, .12, 1], [2150, .16, .8], [3380, .1, .7], [5100, .08, .5], [7700, .05, .3], [410, .06, .6]], .12), bate(branco(.002, r), .0002, .0006)), 0, 1); soma(d, estalo(r, .05, 3000, .5, .004), 0, .25); return pontas(normaliza(d, .8), .0003, .06); });
// ricochete: a bala sai girando e o tom cai
R.ricochete = () => { const r = rng(970), d = tom(.55, t => 1500 + 3300 * Math.exp(-t / .16) + 60 * Math.sin(TAU * 38 * t), t => Math.min(1, t / .004) * Math.exp(-t / .16), [.3, .12]); soma(d, bate(filtra(branco(.5, r), 'bp', 3500, 2), .002, .1), 0, .15); return pontas(normaliza(d, .5), .001, .1); };

// ---------------- menu ----------------
// madeira e ferro pequenos em vez de bipe: toque de dedo, toco de madeira, chave
const toco = (sem, modos, g = 1, dur = .16) => { const r = rng(sem), d = modal(dur, modos, bate(filtra(branco(.004, r), 'lp', 6000), .0004, .0012)); filtra(d, 'hp', 150); return pontas(normaliza(d, g), .0003, .03); };
R.ui_foco = () => toco(71, [[1350, .028, 1], [2900, .018, .45], [4700, .01, .2]], .32, .08);
R.ui_ok = () => toco(72, [[640, .07, 1], [1490, .045, .6], [2750, .03, .32], [4300, .016, .15]], .62);
R.ui_volta = () => toco(73, [[430, .075, 1], [1010, .05, .55], [1900, .03, .25]], .55);
R.ui_troca = () => toco(74, [[880, .05, 1], [2050, .03, .5], [3600, .016, .22]], .45, .12);
// Jogar: a chave entrando e girando no contato
R.ui_jogar = () => { const r = rng(75), d = vazio(.55), b = bate(branco(.003, r), .0003, .001); for (const [t, g] of [[0, .5], [.05, .35], [.085, .6]]) soma(d, modal(.1, desafina(r, [[3100, .02, 1], [5200, .014, .7], [7900, .009, .4]], .06), b), t, g * .12); soma(d, modal(.3, [[310, .09, 1], [720, .07, .6], [1650, .04, .35], [2900, .03, .2]], bate(branco(.01, r), .001, .003)), .23, .16); soma(d, bate(filtra(branco(.2, r), 'lp', 300), .003, .03), .23, .6); return pontas(normaliza(d, .6), .0003, .06); };

// ---------------- buzina e campainha ----------------
// Buzina de disco do Fusca: um diafragma de aço zumbindo em 415 Hz, anasalado, com o disco reforçando os agudos em torno de 3 kHz.
// É um laço de 2 s exatos; quem toca dá o ataque e o corte.
R.buzina = () => {
  const r = rng(201), n = SR * 2, d = new Float32Array(n), f0 = 415, K = Math.floor(9500 / f0), A = [], P = [];
  for (let k = 1; k <= K; k++) { const f = k * f0, g = 1 / k ** .7 * (1 + 2.2 * Math.exp(-(((f - 1250) / 420) ** 2)) + 5.5 * Math.exp(-(((f - 3100) / 620) ** 2)) + 1.6 * Math.exp(-(((f - 5200) / 900) ** 2))); A.push(g); P.push(r() * TAU); }
  for (let i = 0; i < n; i++) { const t = i / SR, ph = TAU * f0 * t + 1.1 * Math.sin(TAU * 5 * t) + .5 * Math.sin(TAU * 11 * t + 1), am = 1 + .07 * Math.sin(TAU * 207.5 * t) + .03 * Math.sin(TAU * 83 * t); let y = 0; for (let k = 0; k < K; k++) y += A[k] * Math.sin(ph * (k + 1) + P[k]); d[i] = y * am; }
  return { d: nivel(satura(normaliza(d, 1), 1.6), .2), laco: 1 };
};
// campainha de bicicleta: martelinho girando numa cúpula de aço, trrim-trrim
R.campainha = () => { const r = rng(205), d = vazio(1.5), cup = [[2180, 1.1, 1], [2196, .9, .6], [5650, .6, .5], [5694, .5, .3], [10300, .3, .22], [14100, .15, .1]]; for (const t of [0, .043, .088, .135, .36, .402, .447, .49]) soma(d, modal(1, desafina(r, cup, .001, .2), bate(branco(.002, r), .0002, .0005)), t, r.f(.6, 1)); return pontas(normaliza(d, .6), .0003, .1); };

// ---------------- pneus ----------------
const LACO = (d, x = .4) => ({ d: nivel(laco(d, x)), laco: 1 });
// rodando: chiado largo do asfalto, tambor das juntas da lajota, cascalho da estrada de chão
R.rola_asfalto = () => { const r = rng(211), s = 4.4, d = mistura([filtra(rosa(s, r), 'bp', 850, .5), 1], [filtra(rosa(s, r), 'bp', 2400, .8), .35], [filtra(filtra(marrom(s, r), 'lp', 140), 'hp', 45), .5]); const m = lento(s, 9, r); for (let i = 0; i < d.length; i++) d[i] *= .85 + .3 * m[i]; return LACO(d); };
R.rola_lajota = () => { const r = rng(212), s = 4.4, d = ganho(filtra(rosa(s, r), 'bp', 700, .5), 1 / .012), j = filtra(chuvisco(s, 30, r, SR, 1), 'lp', 1200); const o = vazio(s); for (const [f, q, g] of [[92, 3, 1], [228, 4, .7], [470, 2.5, .35], [1300, 2, .12]]) soma(o, filtra(Float32Array.from(j), 'bp', f, q), 0, g); soma(d, o, 0, 9); return LACO(d); };
R.rola_terra = () => { const r = rng(213), s = 4.4, d = filtra(chuvisco(s, 520, r), 'bp', 1700, .5), m = lento(s, 6, r); for (let i = 0; i < d.length; i++) d[i] *= .6 + .8 * m[i]; return LACO(mistura([d, 1], [filtra(rosa(s, r), 'lp', 420), .5], [filtra(filtra(marrom(s, r), 'lp', 110), 'hp', 40), .3])); };
// derrapando: a borracha gruda e solta mil vezes por segundo, o que dá um uivo quase afinado que treme, mais o chiado do arrasto
R.derrapa = () => {
  const r = rng(214), s = 3.4, d = vazio(s), anda = lento(s, 2.5, r), tr = lento(s, 12, r);
  for (const [f, g, q] of [[985, 1, 14], [1470, .5, 16], [2160, .28, 16], [2950, .12, 14]]) { const b = branco(s, r); varre(b, 'bp', t => f * (1 + .07 * (anda[Math.min(anda.length - 1, t * SR | 0)] - .5)), q); varre(b, 'bp', t => f * (1 + .07 * (anda[Math.min(anda.length - 1, t * SR | 0)] - .5)), q * .6); soma(d, b, 0, g * 30); }
  for (let i = 0; i < d.length; i++) d[i] *= .65 + .6 * tr[i]; soma(d, filtra(rosa(s, r), 'bp', 3000, .5), 0, pico(d) * .6); return LACO(satura(normaliza(d, 1), 1.4), .3);
};
R.derrapa_terra = () => { const r = rng(215), s = 3.4, d = filtra(chuvisco(s, 1100, r), 'bp', 1400, .4), m = lento(s, 8, r); for (let i = 0; i < d.length; i++) d[i] *= .7 + .6 * m[i]; return LACO(mistura([d, 1], [filtra(rosa(s, r), 'bp', 600, .5), .5]), .3); };
// rabeta raspando no chão num grau: chapa e plástico arranhando, com o metal cantando por baixo e tranco em cada emenda da lajota
R.raspa = () => { const r = rng(216), s = 3.2, g = chuvisco(s, 900, r), m = lento(s, 14, r), o = vazio(s); for (const [f, q, a] of [[620, 5, .7], [1480, 9, 1], [2350, 12, .8], [3900, 10, .5], [6100, 6, .3]]) { const b = filtra(Float32Array.from(g), 'bp', f, q); soma(o, b, 0, a / (rms(b) || 1)); } for (let i = 0; i < o.length; i++) o[i] *= .45 + .9 * m[i]; return LACO(satura(normaliza(mistura([o, 1], [filtra(rosa(s, r), 'bp', 2600, .5), .55]), 1), 1.6), .3); };

// ---------------- sinos da Matriz ----------------
// Um sino de igreja não soa uma nota só: soa o zumbido uma oitava abaixo, a nota, a terça menor, a quinta, a oitava (que é o que
// o ouvido chama de "a nota") e os parciais de cima, cada um morrendo no seu tempo. Bronze nunca é perfeito, então cada parcial
// é um par quase igual que bate devagar: é a ondulação que se ouve no fim. O badalo dá o estalo de ferro no começo.
const PARCIAIS = [[.5, 15, .5], [1, 9, .62], [1.183, 6.5, .8], [1.506, 4.2, .26], [2, 3.8, 1], [2.51, 2.4, .32], [2.66, 2.1, .2], [3.01, 1.9, .7], [3.67, 1.3, .25], [4.17, 1.2, .55], [5.43, .8, .32], [6.8, .55, .22], [8.2, .4, .14], [9.8, .3, .08]];
function sino(nota, sem, dur) {
  const sr = 22050, r = rng(sem), f1 = nota, modos = [], k = (392 / nota) ** .7;   // sino menor morre mais depressa
  for (const [m, t, a] of PARCIAIS) { const f = f1 * m * (1 + r.s() * .004), dd = r.f(.0006, .0028), a2 = r.f(.35, .9); modos.push([f * (1 - dd), t * k * r.f(.9, 1.1), a], [f * (1 + dd), t * k * r.f(.8, 1), a * a2]); }
  const d = modal(dur, modos, bate(filtra(branco(.012, r, sr), 'lp', 5000, .707, 0, sr), .0005, .0025, sr), sr);
  soma(d, bate(filtra(branco(.06, r, sr), 'bp', 3200, .6, 0, sr), .0003, .008, sr), 0, pico(d) * .35, sr);   // o badalo
  filtra(d, 'hp', 60, .707, 0, sr); return { d: pontas(normaliza(d, .9), .0003, .6, sr), sr };
}
R.sino0 = () => sino(329.63, 301, 12);   // mi: o grande, que bate as horas
R.sino1 = () => sino(415.3, 302, 10);    // sol sustenido
R.sino2 = () => sino(493.88, 303, 9);    // si
R.lascou = () => { const r = rng(310), d = vazio(1.4); soma(d, tom(1.2, t => 36 + 40 * Math.exp(-t / .05), t => Math.min(1, t / .004) * Math.exp(-t / .3)), 0, 1); soma(d, bate(filtra(marrom(1, r), 'lp', 160), .004, .15), 0, .5); return pontas(normaliza(d, .9), .001, .2); };

// ---------------- pássaros ----------------
// Cada canto é um assobio que desliza: nota = [início, duração, [[t, Hz]...] com t de 0 a 1, volume]. h são os harmônicos
// (assobio limpo tem pouco; grito áspero tem muito) e am é o tremor rápido que deixa o som rouco.
function pio(dur, pts, { h = [.05], am = 0, amd = 0, sopro = 0, r, vib = 0 } = {}) {
  const c = curva(pts.map(([t, f]) => [t * dur, f])), d = tom(dur, t => c(t) * (1 + vib * Math.sin(TAU * 27 * t)), t => { const x = t / dur; return Math.min(1, x / .12, (1 - x) / .2) ** .8 * (1 - amd + amd * (.5 + .5 * Math.sin(TAU * am * t))); }, h);
  if (sopro && r) soma(d, bate(filtra(branco(dur, r), 'bp', c(dur / 2), 3), dur * .2, dur * .4), 0, sopro); return d;
}
function canto(notas, o = {}, alvo = .7) { let fim = 0; for (const n of notas) fim = Math.max(fim, n[0] + n[1]); const d = vazio(fim + .05); for (const [t, du, pts, v = 1] of notas) soma(d, pio(du, pts, o), t, v); return pontas(normaliza(d, alvo), .002, .02); }
// sabiá-laranjeira: flauta mansa, motivos de três ou quatro notas que se repetem, de 2 a 3 kHz
varia('sabia', 3, v => {
  const r = rng(400 + v), M = [[[0, 2150], [.6, 2700], [1, 2550]], [[0, 2950], [.5, 2500], [1, 2250]], [[0, 2350], [.4, 3150], [1, 2650]], [[0, 1950], [1, 2300]], [[0, 2750], [.5, 2850], [1, 2400]], [[0, 3050], [.3, 2600], [1, 2800]]];
  const mot = [0, 1, 2, 3].map(() => r.de(M)), notas = []; let t = 0;
  for (let rep = 0; rep < 3 + (v & 1); rep++) { for (let i = 0; i < mot.length; i++) { const du = r.f(.17, .27); notas.push([t, du, mot[i].map(([a, f]) => [a, f * (1 + r.s() * .015)]), r.f(.7, 1)]); t += du + r.f(.07, .13); } t += r.f(.18, .35); if (r() < .4) mot[r() * 4 | 0] = r.de(M); }
  return canto(notas, { h: [.05, .015], vib: .006 });
});
// bem-te-vi: três sílabas, a última comprida, caindo e rouca
R.bemtevi0 = () => canto([[0, .07, [[0, 2250], [1, 2500]], .7], [.13, .075, [[0, 2750], [1, 2550]], .8], [.25, .34, [[0, 2600], [.12, 3350], [1, 2450]], 1]], { h: [.6, .35, .2, .1], am: 143, amd: .4 });
R.bemtevi1 = () => canto([[0, .42, [[0, 2700], [.1, 3450], [1, 2350]], 1]], { h: [.6, .35, .2, .1], am: 151, amd: .45 });
// pardal: pios curtos em rajada, sem ordem
varia('pardal', 3, v => { const r = rng(420 + v), notas = []; let t = 0; for (let i = 0, n = 3 + (r() * 5 | 0); i < n; i++) { const a = r.f(2700, 3300), b = r.f(4300, 5200), c = r.f(3200, 3900); notas.push([t, r.f(.07, .11), r() < .5 ? [[0, a], [.4, b], [1, c]] : [[0, b], [.5, c], [1, a]], r.f(.5, 1)]); t += r.f(.14, .42); } return canto(notas, { h: [.35, .15, .05], am: 90, amd: .15 }); });
// rolinha: arrulho grave e redondo, cu-úu, cu-úu
R.rolinha = () => { const notas = []; for (let i = 0; i < 6; i++) { const t = i * .98; notas.push([t, .12, [[0, 555], [1, 600]], .7], [t + .2, .26, [[0, 610], [.3, 600], [1, 540]], 1]); } return canto(notas, { h: [.1, .03] }, .5); };
// joão-de-barro: gargalhada que acelera e depois desacelera
R.joaodebarro = () => { const r = rng(440), notas = []; let t = 0; for (let i = 0; i < 30; i++) { const x = i / 29, vao = .085 + .15 * Math.abs(x - .45) ** 1.3 * 2.2; notas.push([t, .065, [[0, 3500 * (1 + r.s() * .03)], [1, 2450]], .45 + .55 * Math.sin(Math.PI * x)]); t += vao; } return canto(notas, { h: [.35, .12, .04] }); };
// quero-quero: grito estridente e repetido
R.queroquero = () => { const r = rng(450), notas = []; let t = 0; for (let i = 0; i < 7; i++) { notas.push([t, .15, [[0, 2550], [.3, 3150], [1, 2250]], r.f(.7, 1)]); t += .27 - i * .012; } return canto(notas, { h: [.7, .5, .3, .2, .1], am: 190, amd: .5 }); };
// tico-tico: dois assobios finos e um trinado
R.ticotico = () => { const notas = [[0, .28, [[0, 4500], [1, 4550]], .9], [.4, .26, [[0, 5250], [1, 4200]], 1]]; for (let i = 0; i < 9; i++) notas.push([.78 + i * .07, .05, [[0, i & 1 ? 4000 : 5100], [1, i & 1 ? 4700 : 4300]], .7]); return canto(notas, { h: [.03] }, .6); };
// corruíra: borbulho rápido que sobe e desce
R.corruira = () => { const r = rng(470), notas = []; let t = 0, f = 3500; for (let i = 0; i < 26; i++) { const g = clamp(f * r.f(.72, 1.42), 2400, 6600); notas.push([t, .055, [[0, f], [1, g]], r.f(.5, 1)]); f = g; t += r.f(.07, .095); } return canto(notas, { h: [.1, .03] }, .6); };

// ---------------- noite: grilos e sapos ----------------
// grilo: cada cricri são três ou quatro raspadas da asa, uns 25 por segundo, num tom quase puro perto de 4,5 kHz
function grilo(sem, fc, taxa, dur = 5) {
  const r = rng(sem), d = vazio(dur); let t = r.f(.05, .3);
  while (t < dur - .2) { if (r() < .06) { t += r.f(.6, 1.5); continue; } const n = r() < .25 ? 4 : 3; for (let k = 0; k < n; k++) soma(d, tom(.017, x => fc * (1 - .035 * x / .017), x => Math.sin(Math.PI * x / .017) ** .8 * (.7 + .3 * k / n), [.04]), t + k * .027, 1); t += 1 / taxa * r.f(.93, 1.08); }
  return { d: normaliza(d, .5), laco: 1 };
}
R.grilo0 = () => grilo(501, 4350, 2.1); R.grilo1 = () => grilo(502, 4720, 2.6); R.grilo2 = () => grilo(503, 5080, 1.8);
// o fundo da noite: muitos grilos longe e um trinado contínuo de grilo de árvore
R.grilos = () => {
  const r = rng(510), s = 6.5, d = vazio(s);
  for (let g = 0; g < 16; g++) { const fc = r.f(3800, 5600), taxa = r.f(1.6, 3), a = r.f(.15, .5); let t = r() / taxa; while (t < s - .1) { for (let k = 0; k < 3; k++) soma(d, tom(.017, x => fc * (1 - .03 * x / .017), x => Math.sin(Math.PI * x / .017)), t + k * .027, a); t += 1 / taxa * r.f(.95, 1.06); } }
  const tri = tom(s, () => 3120, t => Math.sin(Math.PI * ((t * 43) % 1)) ** 2, [.03]), m = lento(s, .4, r); for (let i = 0; i < tri.length; i++) tri[i] *= .12 + .2 * m[i]; soma(d, tri); filtra(d, 'lp', 7500); return LACO(d, .5);
};
// perereca: estalinhos secos; sapo: trinado grave e ondulado
R.ra = () => { const r = rng(520), d = vazio(1.2); for (const t of [0, .3, .42, .82]) soma(d, tom(.03, x => 2300 - 9000 * x, x => Math.sin(Math.PI * x / .03) ** .5, [.4, .2]), t, r.f(.6, 1)); return pontas(normaliza(d, .5), .001, .01); };
R.sapo = () => { const d = tom(1.7, t => 690 + 30 * Math.sin(TAU * 1.5 * t), t => Math.sin(Math.PI * t / 1.7) ** .6 * Math.sin(Math.PI * ((t * 22) % 1)) ** 1.5, [.45, .25, .1]); return pontas(normaliza(d, .5), .002, .02); };

// ---------------- drone ----------------
// quatro motores quase no mesmo tom, que batem entre si, com o ar que as pás cortam por cima
R.drone = () => { const r = rng(733), s = 3.4, n = vazio(s), ar = filtra(rosa(s, r), 'bp', 2300, .7); for (const f of [184, 189.3, 193.1, 199.6]) { const w = lento(s, 5, r); let p = r(); const F = Array.from({ length: 16 }, (_, h) => [h + 1, r() * TAU, (h % 2 ? 1 : .62) / (h + 1) ** .85]); for (let i = 0; i < n.length; i++) { p += f * (1 + (w[i] - .5) * .012) / SR; let v = 0; for (const [h, a, g] of F) v += Math.sin(TAU * p * h + a) * g; n[i] += v; } } filtra(n, 'hp', 160); filtra(n, 'pk', 1500, 1.1, 5); return LACO(mistura([n, 1], [ar, .42]), .5); };

// ---------------- vento ----------------
// folhas: milhares de batidinhas, um chiado de 2 a 9 kHz que treme depressa e respira devagar
R.folhas = () => { const r = rng(601), s = 8.6, d = filtra(rosa(s, r), 'hp', 1700, .7, 0, SR, 2); filtra(d, 'pk', 5200, .6, 5); filtra(d, 'lp', 10500); soma(d, filtra(rosa(s, r), 'bp', 750, .5), 0, .22); const a = lento(s, 15, r), b = lento(s, 1.4, r); for (let i = 0; i < d.length; i++) d[i] *= (.75 + .5 * a[i]) * (.65 + .7 * b[i]); return LACO(d, .6); };
// o vento em si: sopro grave cujo tom passeia
R.vento = () => { const r = rng(602), s = 8.6, d = rosa(s, r), w = lento(s, .35, r); varre(d, 'bp', t => 210 + 330 * w[Math.min(w.length - 1, t * SR | 0)], 1.1); filtra(d, 'lp', 1100); return LACO(mistura([d, 1], [filtra(filtra(marrom(s, r), 'lp', 140), 'hp', 40), .3]), .6); };

// ---------------- vozes ----------------
// Voz de mentira com anatomia de verdade: as pregas vocais dão um pulso por ciclo e a boca filtra com três ou quatro formantes.
// c = trilhas de controle a cada 64 amostras: f0 (Hz), amp, f1, f2, f3; o ruído de consoante vem à parte.
const VOGAL = { a: [760, 1380, 2550], e: [450, 1950, 2600], E: [590, 1800, 2500], i: [300, 2250, 3000], o: [460, 900, 2500], O: [600, 1050, 2500], u: [330, 820, 2400], A: [620, 1250, 2400] };
function vocal(n, c, { sopro = .04, aspero = 0, r, esforco = 0 }) {
  const d = new Float32Array(n), F = [new Bq('bp', 500, 6), new Bq('bp', 1500, 9), new Bq('bp', 2500, 11), new Bq('bp', 3600, 9)]; let ph = 0, g0 = 0, sub = 0, a = 0, f0 = c.f0[0];
  for (let i = 0; i < n; i++) {
    const k = i >> 6, x = (i & 63) / 64, k1 = Math.min(k + 1, c.f0.length - 1);
    if (!(i & 63)) { F[0].set('bp', c.f1[k], 5); F[1].set('bp', c.f2[k], 9); F[2].set('bp', c.f3[k], 11); F[3].set('bp', c.f3[k] * 1.38, 9); }
    f0 = lerp(c.f0[k], c.f0[k1], x); a = lerp(c.amp[k], c.amp[k1], x); ph += f0 / SR; if (ph >= 1) { ph -= 1; sub = 1 - sub; }
    const ab = .42 - esforco * .1, g = ph < ab ? .5 - .5 * Math.cos(Math.PI * ph / ab) : ph < ab + .14 ? Math.cos(Math.PI / 2 * (ph - ab) / .14) : 0, dg = (g - g0) * SR / (f0 * 28); g0 = g;
    const s = dg * (1 - aspero * .5 * sub) + r.s() * sopro * (.4 + g);
    d[i] = (F[0].p(s) + F[1].p(s) * (.55 + esforco * .5) + F[2].p(s) * (.3 + esforco * .5) + F[3].p(s) * (.12 + esforco * .3)) * a;
  }
  return d;
}
const trilhas = n => { const m = (n >> 6) + 2; return { f0: new Float32Array(m).fill(120), amp: new Float32Array(m), f1: new Float32Array(m).fill(500), f2: new Float32Array(m).fill(1500), f3: new Float32Array(m).fill(2500) }; };
const alisa = (v, ms) => { const k = 1 - Math.exp(-64 / SR / (ms / 1000)); let a = v[0]; for (let i = 0; i < v.length; i++) { a += (v[i] - a) * k; v[i] = a; } a = v[v.length - 1]; for (let i = v.length - 1; i >= 0; i--) { a += (v[i] - a) * k; v[i] = a; } };
// uma pessoa falando: frases de sílabas com consoante e vogal, a melodia caindo no fim (ou subindo, se for pergunta)
function falante(r, dur, f0, esc, turnos) {
  const n = Math.round(dur * SR), c = trilhas(n), ru = vazio(dur), K = t => Math.min(c.f0.length - 1, Math.round(t * SR / 64)), vg = Object.keys(VOGAL);
  for (const [ini, fim] of turnos) {
    let t = ini; const perg = r() < .25, nf = fim - ini;
    while (t < fim - .15) {
      const x = (t - ini) / nf, cons = r.de(['p', 'p', 'm', 's', 'l', 'l', 'x', '']), dc = cons ? r.f(.04, .08) : 0, dv = r.f(.08, .17) * (r() < .15 ? 1.6 : 1), V = VOGAL[r.de(vg)], forte = r.f(.55, 1), ac = 1 + r.s() * .07;
      const tom0 = f0 * (1.16 - .3 * x + (perg && x > .8 ? .5 * (x - .8) / .2 : 0)) * ac;
      for (let k = K(t); k < K(t + dc + dv); k++) {
        const tk = k * 64 / SR, emc = tk < t + dc; c.f0[k] = tom0;
        if (emc) { if (cons === 'm') { c.amp[k] = .3; c.f1[k] = 260 * esc; c.f2[k] = 1100 * esc; c.f3[k] = 2300 * esc; } else if (cons === 'l') { c.amp[k] = .45; c.f1[k] = 400 * esc; c.f2[k] = 1300 * esc; c.f3[k] = 2500 * esc; } else c.amp[k] = 0; }
        else { c.amp[k] = forte; c.f1[k] = V[0] * esc; c.f2[k] = V[1] * esc; c.f3[k] = V[2] * esc; }
      }
      if (cons === 's' || cons === 'x') soma(ru, bate(filtra(branco(dc + .02, r), 'hp', cons === 's' ? 4200 : 2300, .8), .01, dc * .6), t, .1); else if (cons === 'p') soma(ru, estalo(r, .03, 1800, .6, .004), t + dc - .008, .12);
      t += dc + dv; if (r() < .12) t += r.f(.08, .25);
    }
  }
  alisa(c.amp, 14); alisa(c.f1, 22); alisa(c.f2, 22); alisa(c.f3, 22); alisa(c.f0, 30);
  const d = vocal(n, c, { sopro: .05, r }); soma(d, ru); return d;
}
// conversa: gente se revezando, às vezes um por cima do outro; de longe vira só o murmúrio
function conversa(sem, gente) {
  const r = rng(sem), dur = 13, tur = gente.map(() => []); let t = .2, q = 0;
  while (t < dur - 1.6) { const d = r.f(1, 2.6); tur[q].push([t, Math.min(dur - .5, t + d)]); t += d + r.f(-.25, .7); q = (q + 1 + (r() < .3 ? 1 : 0)) % gente.length; }
  const d = vazio(dur); gente.forEach(([f0, esc, g], i) => soma(d, falante(r, dur, f0, esc, tur[i]), 0, g));
  filtra(d, 'hp', 110); filtra(d, 'lp', 3000); return { d: nivel(pontas(d, .05, .3)), laco: 1 };
}
R.conversa0 = () => conversa(701, [[118, 1, 1], [208, 1.16, .9]]);
R.conversa1 = () => conversa(702, [[196, 1.15, 1], [132, 1.02, .9], [228, 1.2, .8]]);
// susto: "ai!" de homem e de mulher
varia('grito', 4, v => {
  const r = rng(720 + v), mulher = v & 1, dur = r.f(.38, .55), n = Math.round(dur * SR), c = trilhas(n), f0 = mulher ? r.f(330, 400) : r.f(190, 240), esc = mulher ? 1.17 : 1, [A, B] = v < 2 ? [VOGAL.a, VOGAL.i] : [VOGAL.O, VOGAL.u];
  for (let k = 0; k < c.f0.length; k++) { const x = k / (c.f0.length - 1), m = clamp((x - .45) / .3); c.f0[k] = f0 * (1 + .55 * Math.sin(Math.PI * Math.min(1, x * 1.6)) ** 2 - .25 * x); c.amp[k] = Math.min(1, x / .06, (1 - x) / .25); for (const [j, nm] of [[0, 'f1'], [1, 'f2'], [2, 'f3']]) c[nm][k] = lerp(A[j], B[j], m) * esc * 1.08; }
  return pontas(normaliza(vocal(n, c, { sopro: .1, aspero: .25, esforco: 1, r }), .8), .003, .03);
});
// vaca: boca fechada no "mmm", abre no "uuuó" e fecha; garganta comprida, tom que sobe e cai, rouquidão
varia('vaca', 2, v => {
  const r = rng(740 + v), dur = r.f(1.5, 2), n = Math.round(dur * SR), c = trilhas(n), f0 = r.f(88, 104);
  for (let k = 0; k < c.f0.length; k++) { const x = k / (c.f0.length - 1), ab = clamp((x - .12) / .2) * clamp((1 - x) / .25); c.f0[k] = f0 * (1 + .45 * Math.sin(Math.PI * clamp(x * 1.25)) ** 1.5 - .2 * x) * (1 + .02 * Math.sin(k * .9)); c.amp[k] = Math.min(1, x / .1, (1 - x) / .2) * (.45 + .55 * ab); c.f1[k] = lerp(240, 520, ab); c.f2[k] = lerp(820, 980, ab); c.f3[k] = lerp(2000, 2250, ab); }
  const d = vocal(n, c, { sopro: .12, aspero: .5, esforco: .3, r }); filtra(d, 'lp', 3000); return pontas(normaliza(d, .8), .01, .1);
});

// ---------------- chuva e trovão ----------------
// chuva: milhares de pingos por segundo viram um chiado; por baixo, o ronco da água no telhado e no chão
R.chuva = () => { const r = rng(801), s = 6.6, d = filtra(chuvisco(s, 2600, r), 'bp', 3200, .45); filtra(d, 'hp', 700); return LACO(mistura([d, 1], [filtra(filtra(rosa(s, r), 'hp', 500), 'lp', 9000), .7], [filtra(filtra(marrom(s, r), 'lp', 220), 'hp', 50), .18]), .5); };
// pingos de perto no chão duro: cada um um estalinho com tom
R.pingos = () => { const r = rng(802), s = 5.3, e = chuvisco(s, 38, r, SR, 2.5), d = ganho(filtra(Float32Array.from(e), 'hp', 2000), .3); for (const [f, q] of [[2250, 6], [3700, 8], [5600, 8], [1350, 5]]) soma(d, filtra(Float32Array.from(e), 'bp', f * r.f(.9, 1.1), q), 0, 1); return LACO(d, .3); };
// dentro do carro: os pingos tocam o teto de chapa como um tambor
R.teto = () => { const r = rng(803), s = 5.3, e = filtra(chuvisco(s, 230, r, SR, 2), 'lp', 2500), d = vazio(s); for (const [f, q, g] of [[190, 5, 1], [330, 6, .8], [510, 7, .6], [760, 7, .4], [1150, 6, .25], [1900, 4, .1]]) soma(d, filtra(Float32Array.from(e), 'bp', f, q), 0, g); soma(d, filtra(rosa(s, r), 'lp', 700), 0, pico(d) * .06); return LACO(d, .3); };
// trovão: o estalo (se for perto) e o ronco que rola e escurece enquanto os ecos chegam de mais longe
varia('trovao', 2, v => {
  const sr = 22050, r = rng(810 + v), s = 7.5, d = marrom(s, r, sr), n = d.length; varre(d, 'lp', t => 90 + 520 * Math.exp(-t / 1.2), .7, sr);
  const env = new Float32Array(n); for (let k = 0; k < 7; k++) { const c = k ? r.f(.3, 5) : .15, w = r.f(.15, .5), a = Math.exp(-c / 2.2) * r.f(.5, 1); for (let i = 0; i < n; i++) { const x = (i / sr - c) / w; env[i] += a * Math.exp(-x * x); } }
  for (let i = 0; i < n; i++) d[i] *= env[i] + .08 * Math.exp(-i / sr / 2.5); normaliza(d, 1);
  const cr = vazio(.6, sr); for (let k = 0; k < 8; k++) soma(cr, bate(branco(.06, r, sr), .001, r.f(.008, .03), sr), r.f(0, .4), r.f(.3, 1) * Math.exp(-k * .2), sr); filtra(cr, 'hp', 180, .7, 0, sr); filtra(cr, 'lp', 4000, .7, 0, sr); soma(d, cr, .05, (v ? .1 : 1.6) / (pico(cr) || 1), sr);
  filtra(d, 'hp', 28, .7, 0, sr); return { d: pontas(normaliza(d, .9), .002, 1, sr), sr };
});

// ---------------- rio, sirene, salas ----------------
R.rio = () => { const r = rng(901), s = 6.6, d = filtra(rosa(s, r), 'bp', 900, .4); soma(d, filtra(rosa(s, r), 'bp', 2600, .6), 0, .4); const m = lento(s, 5, r); for (let i = 0; i < d.length; i++) d[i] *= .8 + .4 * m[i]; const p = rms(d); for (let i = 0; i < 300; i++) { const f = r.f(450, 1700); soma(d, tom(.045, t => f * (1 + t * 7), t => Math.exp(-t / .012)), r.f(0, s - .1), p * r.f(.5, 2.5)); } return LACO(d, .5); };
// sirene da PM: corneta elétrica subindo e descendo. Aqui o som de verdade já é eletrônico.
R.sirene = () => {
  const s = 4.4, n = Math.round(s * SR), d = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = t < 2.4 ? 640 + 780 * (1 - Math.exp(-t / .9)) / (1 - Math.exp(-2.4 / .9)) : 640 + 780 * Math.exp(-(t - 2.4) / .55); ph += f / SR; let y = 0; for (let k = 1; k * f < 7000; k++) y += Math.sin(TAU * ph * k) / k; d[i] = y; }
  filtra(d, 'hp', 600); filtra(d, 'pk', 1500, 2, 8); filtra(d, 'pk', 2800, 2, 6); filtra(d, 'lp', 5000); return { d: nivel(pontas(filtra(satura(normaliza(d, 1), 2), 'hp', 300), .004, .004), .15), laco: 1 };
};
// Resposta do lugar, para o reverberador: a praça (fachadas devolvem ecos soltos e uma cauda curta) e a nave da igreja (cauda longa).
function sala(sem, dur, t60, pre, taps, c0, c1) {
  const r = rng(sem), ch = [];
  for (let k = 0; k < 2; k++) { const d = branco(dur, r); varre(d, 'lp', t => c1 + (c0 - c1) * Math.exp(-t / (t60 * .25)), .6); const p = Math.round(pre * SR); for (let i = 0; i < d.length; i++) d[i] = i < p ? 0 : d[i] * Math.min(1, (i - p) / (.02 * SR)) * Math.exp(-6.9 * (i - p) / SR / t60); for (let j = 0; j < taps; j++) { const at = r.f(pre, pre + .19), e = estalo(r, .01, r.f(1200, 3500), .5, .0015); soma(d, e, at, r.f(.25, .6) * Math.exp(-at * 6) * 12 * rms(d)); } ch.push(pontas(d, 0, .1)); }
  return { d: ch[0], d2: ch[1] };
}
R.ir_rua = () => sala(951, 1.3, 1.1, .03, 9, 5200, 1000);
R.ir_igreja = () => sala(952, 3.6, 3.4, .02, 6, 4800, 700);
