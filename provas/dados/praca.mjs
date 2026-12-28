// Prova sobre blood/jogo/praca_planta.blood, copiado de pipeline/gerador/js/praca_planta.js (gravado por pipeline/praca.py) sem nada que confira.
// Uso: node provas/dados/praca.mjs [--muta]  (--muta mexe num número de cada tabela da cópia, para ver P1, P2 e P3 falharem)
import fs from 'fs'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const { PLANTA } = await import(RAIZ + 'pipeline/gerador/js/praca_planta.js');
const b = fs.readFileSync(RAIZ + 'blood/jogo/praca_planta.blood', 'utf8');
const tab = n => { const m = b.match(new RegExp(`const ${n}: \\[\\w+; (\\d+)\\] = \\[([^\\]]*)\\]`)); const l = m[2].split(',').map(Number); return { n: +m[1], l }; };
const CONTORNO = tab('CONTORNO'), CANTEIROS = tab('CANTEIROS'), FIM = tab('FIM_CANTEIRO');
if (MUTA) { CONTORNO.l[3] += 0.02; CANTEIROS.l[500] -= 0.02; FIM.l[4] += 2; }
const res = [], diz = (esperado, id, ok, frase, r = []) => res.push({ esperado, id, v: ok ? 'PROVED' : 'REFUTED', frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });
const igual = (a, q, nome) => { const r = []; if (a.length !== q.length) r.push(`${nome}: ${a.length} números, a planta tem ${q.length}`); else a.forEach((x, i) => { if (Math.abs(x - q[i]) > 0.005 + 1e-9) r.push(`${nome}[${i}] ${x} != ${q[i]}`); }); return r; };

// P0 o tamanho declarado de cada tabela é o que ela tem
{ const r = [['CONTORNO', CONTORNO], ['CANTEIROS', CANTEIROS], ['FIM_CANTEIRO', FIM]].filter(([, t]) => t.n !== t.l.length).map(([n]) => n); diz('PROVED', 'P0', !r.length, 'cada tabela de praca_planta.blood tem o tamanho que declara', r); }
// P1 CONTORNO é o anel de fora do ladrilho da planta, a 0,01 m
diz('PROVED', 'P1', !igual(CONTORNO.l, PLANTA.ladrilho[0][0], 'CONTORNO').length, 'CONTORNO é o anel de fora de PLANTA.ladrilho, arredondado a 0,01 m', igual(CONTORNO.l, PLANTA.ladrilho[0][0], 'CONTORNO'));
// P2 CANTEIROS são os anéis de fora de PLANTA.verde, em ordem
{ const q = PLANTA.verde.flatMap(p => p[0]); const r = igual(CANTEIROS.l, q, 'CANTEIROS'); diz('PROVED', 'P2', !r.length, `CANTEIROS são os ${PLANTA.verde.length} anéis de fora de PLANTA.verde, em ordem, a 0,01 m`, r); }
// P3 FIM_CANTEIRO é a soma corrida dos anéis: cada canteiro acaba onde o seu anel acaba
{ let s = 0; const q = PLANTA.verde.map(p => s += p[0].length), r = igual(FIM.l, q, 'FIM_CANTEIRO'); if (FIM.l.at(-1) !== CANTEIROS.l.length) r.push('o último fim não é o tamanho de CANTEIROS'); diz('PROVED', 'P3', !r.length, 'FIM_CANTEIRO é a soma corrida dos anéis e acaba no tamanho de CANTEIROS', r); }
// P4 os furos dos canteiros ficam de fora da cópia (só o anel de fora vai para o Blood): no Blood o furo vira canteiro.
// Nenhum outro polígono da planta cobre o furo, e não vi a praça para dizer o que ele é: fica OPEN enquanto houver furo
{ const furos = PLANTA.verde.map((p, i) => p.length > 1 ? i : -1).filter(i => i >= 0); res.push({ esperado: 'OPEN', id: 'P4', v: furos.length ? 'OPEN' : 'PROVED', frase: furos.length ? `os canteiros ${furos.join(', ')} da planta têm furo, e a cópia leva só o anel de fora: no Blood o furo é pintado como canteiro` : 'nenhum canteiro da planta tem furo' }); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
