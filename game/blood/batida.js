// Quatro compassos de música para o som dos carros, feitos na hora, num Worker que morre logo depois: nada para baixar e nada de ninguém.
// Recebe o número do estilo (1 funk, 2 eletrônico, 3 rap, 4 vanerão) e devolve { d, sr }, que emenda no começo.
const SR = 22050;
let d, passo, acaso = 7;
const ruido = () => { acaso = acaso * 16807 % 2147483647; return acaso / 1073741823.5 - 1; };
// soma um som que começa no passo `p` (em 16 avos) e dura `s` segundos; a cauda que passa do fim volta no começo
function bota(p, s, v, f) { const i0 = Math.round(p * passo * SR), n = s * SR | 0; for (let i = 0; i < n; i++) d[(i0 + i) % d.length] += f(i / SR, i) * v * Math.min(1, i / 40, (n - i) / 200); }
const nota = n => 440 * 2 ** ((n - 69) / 12), dente = x => 2 * (x - Math.floor(x + .5)), quadrada = x => x - Math.floor(x) < .5 ? 1 : -1;
const bumbo = (p, v = 1, s = .32, f = 46) => bota(p, s, v, t => Math.sin(6.2832 * (f * t + 5.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 7 / s * .32));
const caixa = (p, v = .5, tom = 190) => bota(p, .2, v, t => ruido() * Math.exp(-t * 22) + .6 * Math.sin(6.2832 * tom * t) * Math.exp(-t * 30));
const palma = (p, v = .45) => bota(p, .2, v, t => ruido() * (Math.exp(-((t % .011) * 220)) * (t < .033) + (t >= .033) * Math.exp(-(t - .033) * 28)));
const prato = (p, v = .16, s = .05) => { let a = 0; bota(p, s, v, t => { const r = ruido(), y = r - a; a = r; return y * Math.exp(-t * 4 / s); }); };
const tambor = (p, v, f) => bota(p, .16, v, t => Math.sin(6.2832 * (f * t + 1.1 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 20));
const grave = (p, n, s, v = .5) => bota(p, s, v, t => { const f = nota(n); return Math.tanh(1.8 * Math.sin(6.2832 * f * t) + .5 * Math.sin(12.566 * f * t)) * Math.exp(-t * 1.2); });
// filtrado por um polo, com o corte caindo
const serra = (p, n, s, v = .2, brilho = .35, onda = dente) => { let y = 0; const f = nota(n); bota(p, s, v, t => { y += (onda(f * t) + onda(f * 1.006 * t) - 2 * y) * brilho * (.35 + .65 * Math.exp(-t * 7)); return y * Math.exp(-t * 2.5); }); };
const gaita = (p, l, s, v = .13) => { for (const n of l) { const f = nota(n); let y = 0; bota(p, s, v, t => { y += (dente(f * t) + dente(f * 1.009 * t) - 2 * y) * .45; return y * (.85 + .15 * Math.sin(t * 38)); }); } };

const ESTILOS = {
  1: [130, () => {
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of [0, 8, 10]) bumbo(p + k, 1, .28, 50); for (const k of [3, 6, 12]) { palma(p + k, .55); tambor(p + k, .5, 210); } for (const k of [2, 5, 14, 15]) tambor(p + k, .4, k === 14 ? 300 : 260); for (let k = 0; k < 16; k += 2) prato(p + k, .09); grave(p, 33, .5, .5); grave(p + 8, c === 3 ? 34 : 33, .4, .5); }
    [[0, 69], [3, 69], [6, 70], [8, 69], [11, 65], [14, 64], [16, 69], [19, 69], [22, 70], [24, 72], [28, 70], [32, 69], [35, 69], [38, 70], [40, 69], [43, 65], [46, 64], [48, 62], [51, 64], [54, 65], [56, 64], [60, 64]].forEach(([p, n]) => serra(p, n, .22, .2, .3, quadrada));
  }],
  2: [128, () => {
    const ac = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], bx = [33, 29, 36, 31];
    for (let c = 0; c < 4; c++) { const p = c * 16; for (let k = 0; k < 16; k += 4) { bumbo(p + k, 1, .3, 48); prato(p + k + 2, .22, .09); } palma(p + 4, .5); palma(p + 12, .5); for (const k of [2, 3, 6, 7, 10, 11, 14, 15]) serra(p + k, bx[c], .11, .5, .18); for (const k of [0, 3, 6, 10, 13]) for (const n of ac[c]) serra(p + k, n + 12, .26, .12, .5); }
  }],
  3: [88, () => {
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of c % 2 ? [0, 7, 10] : [0, 3, 10]) bumbo(p + k, 1, .4, 44); caixa(p + 4, .7); caixa(p + 12, .7); for (let k = 0; k < 16; k += 2) prato(p + k + (k % 4 ? .25 : 0), .13); if (c === 3) for (const k of [13, 13.5, 14, 14.5, 15]) prato(p + k, .13); const b = [26, 26, 29, 25][c]; grave(p, b + 12, 1.1, .6); grave(p + 10, b + 12, .7, .6); }
    [[0, 74], [2, 77], [4, 81], [7, 80], [10, 77], [16, 74], [18, 77], [20, 81], [23, 82], [26, 81], [32, 77], [34, 81], [36, 84], [39, 82], [42, 81], [48, 73], [50, 76], [52, 79], [56, 76], [60, 73]].forEach(([p, n]) => bota(p, .9, .16, t => (Math.sin(6.2832 * nota(n) * t) + .35 * Math.sin(12.5664 * nota(n) * t)) * Math.exp(-t * 4)));
  }],
  4: [124, () => {
    // baixo no um e no contratempo, gaita na resposta
    const ac = [[60, 64, 67], [59, 62, 67], [59, 62, 65], [60, 64, 67]], bx = [36, 31, 31, 36];
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of [0, 8]) { bumbo(p + k, .8, .22, 55); grave(p + k, bx[c] + 12 - (k ? 5 : 0), .28, .5); } grave(p + 6, bx[c] + 12, .14, .4); grave(p + 14, bx[c] + 12, .14, .4); caixa(p + 4, .4, 220); caixa(p + 12, .4, 220); for (let k = 0; k < 16; k++) prato(p + k, k % 4 === 2 ? .15 : .06); for (const k of [3, 4, 7, 11, 12, 15]) gaita(p + k, ac[c], .09, .1); }
    [[0, 76], [2, 79], [3, 76], [4, 72], [6, 74], [7, 76], [8, 79], [10, 77], [12, 76], [14, 74], [16, 74], [18, 77], [19, 74], [20, 71], [22, 72], [23, 74], [24, 77], [26, 76], [28, 74], [30, 71], [32, 74], [34, 77], [35, 74], [36, 71], [38, 72], [39, 74], [40, 79], [42, 77], [44, 74], [46, 71], [48, 72], [50, 76], [52, 79], [54, 84], [56, 79], [58, 76], [60, 72]].forEach(([p, n]) => gaita(p, [n], .17, .22));
  }],
};
onmessage = m => {
  const [bpm, toca] = ESTILOS[m.data]; passo = 15 / bpm; d = new Float32Array(Math.round(64 * passo * SR)); toca();
  let q = 0; for (const x of d) q += x * x; const k = .30 / Math.sqrt(q / d.length); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k * 1.25) * .8;
  postMessage({ d, sr: SR }, [d.buffer]);
};
