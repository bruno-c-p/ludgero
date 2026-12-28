// Prova sobre os veículos e objetos lidos por Lendo (blood/jogo/modelo.blood): game/data/frota/*.bin e os de game/blood com "pecas" no cabeçalho.
// Para cada peça: as tabelas cabem no arquivo, o número de índices é múltiplo de 3 e todo índice, já desfeito (desfaz_indices), é menor que o número de pontos.
// Uso: node provas/dados/veiculos.mjs [--muta]  (--muta: na primeira peça uma tabela além do fim, na segunda ni que não fecha triângulo, na terceira um índice igual ao número de pontos)
import fs from 'fs'; import { fileURLToPath } from 'url'; import { abre } from './pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const arquivos = [...fs.readdirSync(RAIZ + 'game/data/frota').map(f => 'game/data/frota/' + f), ...fs.readdirSync(RAIZ + 'game/blood').filter(f => /\.bin$/.test(f) && !f.endsWith('.b.bin')).map(f => 'game/blood/' + f)];
const r = { K0: [], K1: [], K2: [], K3: [] }; let lidos = 0, pecas = 0, m = MUTA ? 0 : -1; // m: qual estrago vai na próxima peça (0 tabela, 1 ni, 2 índice)
for (const f of arquivos) {
  const { d, cortado } = abre(fs.readFileSync(RAIZ + f)); if (cortado) { r.K0.push(f); continue; }
  if (d.length < 8) continue; const n = d.readUInt32LE(0); if (n > d.length - 4 || d[4] !== 123) continue;
  let j; try { j = JSON.parse(d.subarray(4, 4 + n)); } catch { continue; } if (!Array.isArray(j.pecas)) continue;
  lidos++; const b = Buffer.from(d.subarray(4 + n)), leve = 'leve' in j;
  for (const q of j.pecas) {
    pecas++; const nv = q.n, largo = nv >= 65536, w = largo ? 4 : 2; let ni = q.ni;
    if (m === 1) ni += 3 * Math.floor(((b.length - q.i) / w - q.ni) / 3) + 1; // ainda cabe no arquivo, mas não fecha triângulo
    const fim = { p: q.p + nv * 8, q: q.q + nv * (leve ? 3 : 8), c: q.c + nv * 4, a: q.a + nv * 4, i: q.i + ni * w };
    if (m === 0) fim.a = b.length + 1;
    const passa = Object.entries(fim).filter(([, e]) => e > b.length).map(([k]) => k);
    if (passa.length) { r.K1.push(`${f}:${q.nome} ${passa.join('')}`); if (m === 0) m = 1; continue; }
    if (ni % 3) r.K2.push(`${f}:${q.nome} ni=${ni}`);
    // os índices, como Lendo.anda os vê: desfeitos quando o arquivo é leve
    const ix = new Array(ni); for (let i = 0; i < ni; i++) ix[i] = largo ? b.readUInt32LE(q.i + i * 4) : b.readUInt16LE(q.i + i * 2);
    if (leve) { let a = 0, topo = 0; for (let i = 0; i < ni; i++) { const s = ix[i], x = (topo - (largo ? (s - a) >>> 0 : (s - a) & 0xffff)) >>> 0; a = s; if (x >= topo) topo = x + 1 >>> 0; ix[i] = x; } }
    if (m === 2) ix[0] = nv;
    const mau = ix.findIndex(x => x >= nv); if (mau >= 0) r.K3.push(`${f}:${q.nome} índice ${ix[mau]} >= ${nv}`);
    if (m === 1 || m === 2) m++;
  }
}
// K0 com --muta: um PLN1 feito à mão cuja tabela passa do fim
if (MUTA) { const j = Buffer.from('[[0,4,1,2]]'), h = Buffer.alloc(8); h.write('PLN1'); h.writeUInt32LE(j.length, 4); if (abre(Buffer.concat([h, j, Buffer.alloc(5)])).cortado) r.K0.push('feito à mão'); }
const linha = (id, ok, frase, l) => ({ id, v: ok ? 'PROVED' : 'REFUTED', frase: frase + (l.length ? ` (${l.length}: ${l.slice(0, 3).join(', ')})` : '') });
const res = [
  linha('K0', !r.K0.length, 'nenhum arquivo PLN1 de malha tem tabela além do fim', r.K0),
  linha('K1', !r.K1.length, `as tabelas das ${pecas} peças de ${lidos} arquivos cabem no arquivo, com a largura de índice que nv >= 65536 escolhe`, r.K1),
  linha('K2', !r.K2.length, 'o número de índices de toda peça é múltiplo de 3', r.K2),
  linha('K3', !r.K3.length, 'todo índice de toda peça, já desfeito, é menor que o número de pontos dela', r.K3),
];
const ESPERADO = { K0: 'PROVED', K1: 'PROVED', K2: 'PROVED', K3: 'PROVED' };
let falhou = 0; for (const x of res) { const bate = x.v === ESPERADO[x.id]; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${ESPERADO[x.id]}]`}`); }
process.exit(falhou ? 1 : 0);
