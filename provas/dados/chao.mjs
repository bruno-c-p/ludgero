// Prova sobre os pedaços do chão (game/blood/chao/N.bin e longe.bin), do jeito que Mundo.chega e Mundo.longe (blood/jogo/mundo.blood) os leem.
// Uso: node provas/dados/chao.mjs [--muta N]  (no pedaço N: índices de ladrilho e saliência que não existem, uma altura da beira e um byte a menos; e longe.bin com um byte a menos)
import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), D = RAIZ + 'game/blood/chao/';
const fonte = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8');
const k = n => +fonte.match(new RegExp(`const ${n}: \\w+ = (\\d+)`))[1];
const CX = k('CX'), CZ = k('CZ'), BEIRA_H = k('BEIRA_H'), PONTOS_H = k('PONTOS_H'), LADRILHOS_H = k('LADRILHOS_H'), MASCARA_H = k('MASCARA_H'), LADO_CAMPO = k('LADO_CAMPO'), LADRILHO = k('LADRILHO');
const i = process.argv.indexOf('--muta'), MUTA = i > 0 ? +process.argv[i + 1] : -1;
const abre = b => b[0] === 31 && b[1] === 139 ? gunzipSync(b) : b; // o mesmo que infla em ponte.js para um gzip só
const res = [], diz = (esperado, id, ok, frase, r = []) => res.push({ esperado, id, v: ok ? 'PROVED' : 'REFUTED', frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

// C0 os arquivos são exatamente 0..CX*CZ-1 e longe
const nomes = fs.readdirSync(D).filter(f => !f.endsWith('.b.bin')), quer = new Set([...Array(CX * CZ).keys()].map(n => n + '.bin').concat('longe.bin'));
{ const r = [...nomes.filter(f => !quer.has(f)).map(f => 'sobra ' + f), ...[...quer].filter(f => !nomes.includes(f)).map(f => 'falta ' + f)]; diz('PROVED', 'C0', !r.length, `os pedaços são exatamente 0..${CX * CZ - 1} e longe`, r); }

const alturas = [], r1 = [], r2 = [], r3 = [];
for (let id = 0; id < CX * CZ; id++) {
  const d = Buffer.from(abre(fs.readFileSync(D + id + '.bin')));
  const nt = d.readUInt32LE(0), ns = d.readUInt32LE(4), mapas = 8 + PONTOS_H * 2, tipos = mapas + LADRILHOS_H * 4 + MASCARA_H * 2, campo = tipos + nt * LADRILHO + ns * 256;
  if (id === MUTA) { d.writeUInt16LE(9 + nt, mapas); d.writeUInt16LE(ns + 1, mapas + LADRILHOS_H * 2); d[8 + BEIRA_H - 1] ^= 2; }
  const tam = id === MUTA ? d.length - 1 : d.length;
  // C1 o tamanho é o que Mundo.chega pede (menor, o pedaço é jogado fora e fica pedido para sempre, sem piso)
  if (tam !== campo + LADO_CAMPO * LADO_CAMPO * 3) r1.push(`${id}: ${tam} != ${campo + LADO_CAMPO * LADO_CAMPO * 3}`);
  // C2 todo ladrilho apontado existe: os 9 lisos mais os nt do arquivo
  for (let q = 0; q < LADRILHOS_H; q++) { const v = d.readUInt16LE(mapas + q * 2); if (v >= 9 + nt) { r2.push(`${id}[${q}]=${v} nt=${nt}`); break; } }
  // C3 toda saliência apontada existe: 0 é nenhuma, q vai até ns
  for (let q = 0; q < LADRILHOS_H; q++) { const v = d.readUInt16LE(mapas + LADRILHOS_H * 2 + q * 2); if (v > ns) { r3.push(`${id}[${q}]=${v} ns=${ns}`); break; } }
  // as alturas, refeitas como Mundo.chega refaz (u16 com volta)
  const h = new Uint16Array(PONTOS_H);
  for (let y = 0; y < BEIRA_H; y++) { let q = 0; for (let x = 0; x < BEIRA_H; x++) { const o = y * BEIRA_H + x, e = d[8 + o] | d[8 + PONTOS_H + o] << 8; q = (q + ((e >> 1) ^ -(e & 1))) | 0; h[o] = ((y ? h[o - BEIRA_H] : 0) + q) & 0xffff; } }
  alturas[id] = h;
}
diz('PROVED', 'C1', !r1.length, `os ${CX * CZ} pedaços têm o tamanho exato que Mundo.chega pede`, r1);
diz('PROVED', 'C2', !r2.length, 'todo índice de ladrilho dos pedaços aponta para um ladrilho que existe', r2);
diz('PROVED', 'C3', !r3.length, 'todo índice de saliência dos pedaços aponta para uma que existe', r3);
// C4 a beira de um pedaço é a mesma altura que o começo do vizinho (BEIRA_H conta o ponto do vizinho): sem isso o chão abre uma fresta na divisa
{ const r = [], L = BEIRA_H - 1; let pior = 0;
  for (let j = 0; j < CZ; j++) for (let i = 0; i < CX; i++) { const a = alturas[j * CX + i];
    if (i + 1 < CX) { const b = alturas[j * CX + i + 1]; for (let y = 0; y < BEIRA_H; y++) { const x = Math.abs(a[y * BEIRA_H + L] - b[y * BEIRA_H]); if (x) { pior = Math.max(pior, x); r.push(`${j * CX + i}|${j * CX + i + 1} y${y}`); break; } } }
    if (j + 1 < CZ) { const b = alturas[(j + 1) * CX + i]; for (let x = 0; x < BEIRA_H; x++) { const t = Math.abs(a[L * BEIRA_H + x] - b[x]); if (t) { pior = Math.max(pior, t); r.push(`${j * CX + i}/${(j + 1) * CX + i} x${x}`); break; } } } }
  diz('PROVED', 'C4', !r.length, 'as alturas da beira de cada pedaço são iguais às do vizinho' + (r.length ? `, diferença de até ${pior} unidades` : ''), r); }
// C5 longe.bin tem o tamanho que Mundo.longe pede (menor, o mundo inteiro fica plano sem aviso)
{ const d = abre(fs.readFileSync(D + 'longe.bin')).subarray(0, MUTA >= 0 ? -1 : undefined), n = (CX * 16 + 1) * (CZ * 16 + 1), q = CX * 8 * CZ * 8, w = CX * 32, h = CZ * 32, quer = 8 + n * 2 + q * 4 + w * h * 2;
  diz('PROVED', 'C5', d.length >= quer, `longe.bin tem ${d.length} bytes, Mundo.longe pede ao menos ${quer}`); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
