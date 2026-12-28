// Arquivo que chega cortado, em qualquer ponto, não para o jogo.
import { test } from 'node:test'; import { gunzipSync } from 'node:zlib'; import { abreJogo, le, paraTodo } from './base.mjs';

const d = le('game/blood/detalhe.bin'), t = d.subarray(4, 4 + d.readUInt32LE(0)), BLOCOS = JSON.parse(t[0] === 31 ? gunzipSync(t) : t).blocos.filter(q => q.l !== undefined);
const conta = {}; for (const { l } of BLOCOS) conta[l] = (conta[l] || 0) + 1;
let g, corte = 1, vieram; // um jogo só, que passa de um lugar ao outro; se ele para, o próximo caso abre outro
const passa = async caso => {
  const { l, c } = caso.b; corte = caso.corte; vieram = new Set();
  try {
    g ??= abreJogo({ troca: (u, b) => { const k = /detalhe\/(\d+)\.bin$/.exec(u)?.[1]; if (!k) return b; vieram.add(+k); return b.subarray(0, Math.ceil(b.length * corte)); } });
    g.vai((c[0] + c[1]) / 2, (c[4] + c[5]) / 2); for (let k = 0; k < 40; k++) g.passo(.05);
  } catch (e) { g = null; throw e; }
  return vieram.has(l);
};
const comVeio = async (vezes, gera) => { let n = 0; await paraTodo(vezes, gera, async c => { if (await passa(c)) n++; }); if (!n) throw new Error('nenhuma vizinhança foi pedida: o teste não provou nada'); };

test('3db907d9: vizinhança com um bloco só não para o jogo', () => comVeio(6, s => ({ b: s.um(BLOCOS.filter(q => conta[q.l] === 1)), corte: 1 })));
test('3db907d9: vizinhança cortada em qualquer ponto não para o jogo', () => comVeio(10, s => ({ b: s.um(BLOCOS), corte: s.u() })));
