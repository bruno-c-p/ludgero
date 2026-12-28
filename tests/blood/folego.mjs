// A resolução automática do celular fraco (game/blood/folego.js), com aparelhos de mentira: `placa` é o tempo do quadro que depende dos pontos, e `resto` o que não depende, em ms.
// Uso: node tests/blood/folego.mjs
import { folego, DEGRAUS, MENOR } from '../../game/blood/folego.js';
let ruins = 0; const diz = (ok, nome, mais = '') => { console.log(ok ? 'ok  ' : 'RUIM', nome, mais); if (!ok) ruins++; };
const roda = (placa, resto, seg, treme = 0) => {
  let k = 1, trocas = 0, menor = 1, s = 7919, baixo = 0; const R = () => (s = s * 16807 % 2147483647) / 2147483647, f = folego(x => { k = x; trocas++; menor = Math.min(menor, x); });
  for (let t = 0; t < seg; t += .5) { const ms = (typeof placa === 'function' ? placa(t) : placa) * k * k + resto; f(Math.min(60, 1000 / ms) * (1 + (R() - .5) * treme), .5); if (k < 1) baixo++; }
  return { k, trocas, menor, baixo: baixo / (seg * 2) };
};
let r = roda(12, 2, 300, .1); diz(r.trocas === 0, 'quem segura 60 não perde nitidez');
r = roda(20, 2, 300, .1); diz(r.trocas === 0, 'a 45 quadros por segundo também não');
r = roda(32, 3, 300, .1); diz(r.k < 1 && r.baixo > .9, 'placa lenta desce e fica', `${r.k}, ${r.trocas} trocas`);
r = roda(80, 5, 600, .1); diz(r.menor === MENOR && DEGRAUS.includes(r.k), 'nunca passa do menor degrau', r.menor);
r = roda(1, 34, 600, 0); diz(r.k === 1 && r.baixo < .1 && r.trocas <= 12, 'onde os pontos não pesam, volta e tenta cada vez menos', `${r.trocas} trocas em 10 min, ${(r.baixo * 100).toFixed(0)}% do tempo abaixo`);
r = roda(t => t < 60 ? 32 : 9, 2, 300, .1); diz(r.k === 1, 'com folga, a nitidez volta', `${r.trocas} trocas`);
r = roda(t => t % 40 < 20 ? 32 : 9, 2, 1200, .1); diz(r.trocas <= 40, 'cena que alterna não fica trocando sem parar', `${r.trocas} trocas em 20 min`);
process.exit(ruins ? 1 : 0);
