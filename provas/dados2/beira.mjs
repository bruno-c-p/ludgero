// Prova sobre game/blood/beira.bin (Beira.le, Beira.marca, Beira.brota) e game/blood/guias.bin com o índice mesh.curb de mundo.json
// (Guias.de, Guias.no_bloco), em blood/jogo/beira.blood. A grama do sul teve a linha dos blocos somada por pipeline/blood/emenda_sul.mjs.
// Uso: node provas/dados2/beira.mjs [--muta]  (--muta estraga uma cópia na memória para ver cada linha falhar; --sem-corte tira os pontos cortados, para ver U2 mudar)
import fs from 'fs'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/blood/', MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const LX = k_('LADO_X'), LZ = k_('LADO_Z');
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

// beira.bin: u32 n, n vezes (u16 i, u16 j, u32 at, u32 t), e cada bloco de 64 m abre em 256 x 256 bytes (Beira.marca lê d[j*256+i])
let d = fs.readFileSync(G + 'beira.bin'); const nb = d.readUInt32LE(0), B = [];
for (let k = 0; k < nb; k++) { const o = 4 + k * 12; B.push({ i: d.readUInt16LE(o), j: d.readUInt16LE(o + 2), at: d.readUInt32LE(o + 4), t: d.readUInt32LE(o + 8) }); }
const W = JSON.parse(fs.readFileSync(G + 'mundo.json', 'utf8')), curb = W.mesh.curb.map(q => [...q]); let g = abre(fs.readFileSync(G + 'guias.bin')).d;
if (MUTA) { B[0].t += 1; B.push({ ...B[1] }); B[2].j = 999; curb[0][3] += 1; curb[1][1] += 3; g = g.subarray(0, g.length - 8); }
const ZERA = process.argv.includes('--sem-corte'); if (ZERA) { g = Buffer.from(g); for (let o = 0; o < g.length; o += 2) if (g.readUInt16LE(o) === 0) g.writeUInt16LE(1, o); }

{ const r = []; let fim = 4 + nb * 12; for (const q of B) { if (q.at + q.t > d.length) r.push(`(${q.i}, ${q.j}) passa do fim`); fim = Math.max(fim, q.at + q.t); } const usado = new Uint8Array(d.length); usado.fill(1, 0, 4 + nb * 12); for (const q of B) usado.fill(1, q.at, Math.min(d.length, q.at + q.t)); const s = usado.indexOf(0); if (s >= 0) r.push(`byte ${s} sem dono`);
  diz('PROVED', 'E0', !r.length, `os ${nb} blocos de beira.bin caem dentro do arquivo e cobrem tudo depois do índice`, r); }
{ const r = [], viu = new Set(); for (const q of B) { const k = q.i + ',' + q.j; if (viu.has(k)) r.push(`(${k}) repetido`); viu.add(k); if (q.i >= LX / 64 || q.j >= LZ / 64) r.push(`(${k}) fora do mundo de ${LX / 64} x ${LZ / 64} blocos`); }
  diz('PROVED', 'E1', !r.length, `cada bloco de 64 m aparece uma vez (Beira.brota pega o primeiro) e está dentro do mundo`, r); }
{ const r = []; for (const q of B) { if (q.at + q.t > d.length) continue; let n; try { n = abre(d.subarray(q.at, q.at + q.t)).d.length; } catch { n = -1; } if (n !== 65536) r.push(`(${q.i}, ${q.j}): ${n} bytes`); }
  diz('PROVED', 'E2', !r.length, 'todo bloco abre em exatamente 65536 bytes, o que Beira.marca indexa', r); }

// guias.bin: o índice diz, de cada bloco de 256 m, de onde a quantos trechos de 8 bytes (quatro u16 em 1/200 m, menos 1 m, do canto do bloco)
{ const r = []; let at = 0; for (const [i, j, o, n] of curb) { if (o !== at) r.push(`(${i}, ${j}) começa em ${o}, o anterior acabou em ${at}`); at = o + n * 8; } if (at !== g.length) r.push(`acaba em ${at}, guias.bin tem ${g.length}`);
  diz('PROVED', 'U0', !r.length, `os ${curb.length} blocos de mesh.curb são seguidos e cobrem os ${g.length} bytes de guias.bin (Guias.de corta calado o que passa)`, r); }
{ const r = [], viu = new Set(); for (const [i, j] of curb) { const k = i + ',' + j; if (viu.has(k)) r.push(`(${k}) repetido`); viu.add(k); if (i < 0 || j < 0 || i >= LX / 256 || j >= LZ / 256) r.push(`(${k}) fora do mundo`); }
  diz('PROVED', 'U1', !r.length, 'cada bloco de meio-fio aparece uma vez e está no mundo', r); }
// U2 nenhum ponto foi cortado no limite do u16: build.py põe o trecho (até 8 m) no bloco do meio dele e corta em -1 m o que passa do canto de baixo
{ let zero = 0, cheio = 0, faixa = 0; for (const [, , o, n] of curb) for (let q = 0; q < n * 4 && o + q * 2 + 2 <= g.length; q++) { const v = g.readUInt16LE(o + q * 2); if (v === 0) zero++; else if (v === 65535) cheio++; else if (v <= 20) faixa++; }
  diz('REFUTED', 'U2', !zero && !cheio, `nenhum ponto de meio-fio está grudado em -1 m ou no topo do u16 (em -1 m exatos: ${zero}; entre -1 e -0,9 m: ${faixa}; no topo: ${cheio})`); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
