// Prova sobre blood/jogo/relogios.blood (gravado por pipeline/blood/relogios.mjs) contra os arquivos dos veículos de hoje.
// quadro.blood:1679 lê MOSTRADORES[MOSTRADOR_DE[tipo] + r.vez], com r.vez a ordem do mostrador em vivo.mostradores do .perto.bin (modelo.blood:153).
// Uso: node provas/dados2/relogios.mjs [--muta]  (--muta põe uma linha a mais no fim de MOSTRADORES e tira um mostrador do primeiro veículo que tem algum, para ver V0, V1 e V2 falharem)
import fs from 'fs'; import { fileURLToPath } from 'url';
import { le } from '../../pipeline/frota/arquivo.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const frota = fs.readFileSync(RAIZ + 'blood/jogo/frota.blood', 'utf8'), rel = fs.readFileSync(RAIZ + 'blood/jogo/relogios.blood', 'utf8');
const NOMES = [...frota.match(/NOMES: \[str; \d+\] = \[(.*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
const DE = rel.match(/MOSTRADOR_DE: \[u32; \d+\] = \[(.*?)\]/)[1].split(',').map(Number);
const M = [...rel.matchAll(/^\s*\[([-\d., e]+)\],?$/gm)].map(m => m[1].split(',').map(Number));
if (MUTA) M.push([1]);
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 5).join('; ')})` : '') });

// V0 a tabela tem uma entrada por veículo e mais o fim, e o fim é o total
{ const r = []; if (DE.length !== NOMES.length + 1) r.push(`${DE.length} entradas para ${NOMES.length} veículos`); if (DE.at(-1) !== M.length) r.push(`fim ${DE.at(-1)}, mostradores ${M.length}`); for (let k = 0; k < NOMES.length; k++) if (DE[k + 1] < DE[k]) r.push(`${NOMES[k]} volta`);
  diz('PROVED', 'V0', !r.length, `MOSTRADOR_DE tem ${NOMES.length} + 1 entradas crescentes e termina em ${M.length}`, r); }

// o que cada veículo diz hoje, como Carro.le_painel lê (só o .perto.bin traz `vivo`)
const tipo = m => m.t === 'lcd' ? 4 : m.t === 'luz' ? 3 : m.t === 'bordo' ? 2 : 1;
const hoje = NOMES.map(k => { for (const f of ['.perto.bin', '.bin']) { if (!fs.existsSync(RAIZ + `game/data/frota/${k}${f}`)) continue; const v = le(k + f).J.vivo; if (v) return v.mostradores || []; } return []; });
if (MUTA) { const k = hoje.findIndex(l => l.length); hoje[k] = hoje[k].slice(1); }
// V1 cada veículo tem em MOSTRADORES tantas linhas quantos mostradores o arquivo dele tem: com mais no arquivo, r.vez lê a linha do veículo seguinte
{ const r = []; NOMES.forEach((k, i) => { const t = DE[i + 1] - DE[i]; if (t !== hoje[i].length) r.push(`${k}: tabela ${t}, arquivo ${hoje[i].length}`); });
  diz('PROVED', 'V1', !r.length, `os ${NOMES.length} veículos têm em MOSTRADORES o mesmo número de mostradores que o .perto.bin de hoje`, r); }
// V2 cada linha é do jeito do mostrador que ela pinta (1 ponteiro, 2 bordo, 3 luz, 4 visor)
{ const r = []; NOMES.forEach((k, i) => hoje[i].forEach((m, v) => { const w = M[DE[i] + v]; if (!w || w[0] !== tipo(m)) r.push(`${k} ${v}: ${m.t} lê jeito ${w?.[0]}`); }));
  diz('PROVED', 'V2', !r.length, 'cada mostrador do arquivo lê em MOSTRADORES uma linha do jeito dele', r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
