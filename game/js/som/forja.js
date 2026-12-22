// Worker: gera os sons fora da linha principal, para não segurar o carregamento do jogo.
import { R } from './sons.js'; import { SR } from './dsp.js';
onmessage = () => { for (const n in R) { const o = R[n](), d = o.d || o, m = { n, d, d2: o.d2, sr: o.sr || SR, laco: o.laco }; postMessage(m, o.d2 ? [d.buffer, o.d2.buffer] : [d.buffer]); } postMessage({ fim: 1 }); };
