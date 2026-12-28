// Prova sobre os modelos pequenos que o jogo lê sem conferir: game/blood/pecinhas.bin e nave.bin (le_pecinhas, modelo.blood), serra.bin
// (Malha.montanhas, serra.blood) e game/data/vaca.bin (Vacas.le, vacas.blood); e sobre os nomes de peça que quadro.blood pede a pecinhas.bin
// (Carro.acha devolve n = 0 quando não acha: a peça some sem aviso).
// Uso: node provas/dados2/miudos.mjs [--muta]  (--muta estraga cópias na memória para ver cada linha falhar)
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/blood/', MUTA = process.argv.includes('--muta');
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const peca = f => { const d = fs.readFileSync(G + f), n = d.readUInt32LE(0); return { j: JSON.parse(d.subarray(4, 4 + n)), b: Buffer.from(abre(d.subarray(4 + n)).d) }; };
const P = peca('pecinhas.bin'), N = peca('nave.bin');
let serra = fs.readFileSync(G + 'serra.bin'), vaca = zlib.gunzipSync(fs.readFileSync(RAIZ + 'game/data/vaca.bin'));
// os nomes pedidos em quadro.blood: miudo(mut j, "x", ...), os braços de adereco, acha("x") de miudos e as sirenes
const Q = fs.readFileSync(RAIZ + 'blood/jogo/quadro.blood', 'utf8'), pedidos = new Set([...Q.matchAll(/miudo\(mut j, "(\w+)"/g), ...Q.matchAll(/miudos\.acha\("(\w+)"\)/g), ...Q.matchAll(/(?:\.\w+|_) => "(\w+)"/g), ...Q.matchAll(/\("(sirene_\w+)", /g)].map(m => m[1]));
for (const m of Q.matchAll(/if v\.oculos == 2 \{ "(\w+)" \} else \{ "(\w+)" \}/g)) pedidos.add(m[1]).add(m[2]);
if (MUTA) { P.j.ni += 3; N.b.writeUInt32LE(N.j.nv, N.j.nv * 28); P.j.partes[0].nome = 'chapeu'; serra = serra.subarray(0, serra.length - 1); vaca = Buffer.from(vaca); const k = vaca.readUInt32LE(0), j = JSON.parse(vaca.subarray(4, 4 + k)); vaca.writeUInt16LE(j.n, 4 + k + j.ix); }

for (const [nome, { j, b }, id] of [['pecinhas.bin', P, 'M0'], ['nave.bin', N, 'M1']]) {
  const r = []; if (b.length !== j.nv * 28 + j.ni * 4) r.push(`${b.length} bytes, nv*28+ni*4 = ${j.nv * 28 + j.ni * 4}`);
  else for (let k = 0; k < j.ni; k++) if (b.readUInt32LE(j.nv * 28 + k * 4) >= j.nv) { r.push(`índice ${k}`); break; }
  if (j.ni % 3) r.push(`ni ${j.ni}`); for (const p of j.partes || []) if (p.ini + p.n > j.ni || p.ini % 3 || p.n % 3) r.push(`${p.nome} [${p.ini}, ${p.ini + p.n})`);
  for (let k = 0; k < j.nv * 3 && r.length === 0; k++) { const x = b.readFloatLE(((k / 3 | 0) * 7 + k % 3) * 4); if (!Number.isFinite(x)) r.push(`ponto ${k / 3 | 0}`); }
  diz('PROVED', id, !r.length, `${nome} tem exatamente nv*28 + ni*4 bytes, pontos finitos, índices menores que nv e as partes dentro dos ${j.ni} índices`, r);
}
{ const tem = new Set(P.j.partes.map(p => p.nome)), r = [...pedidos].filter(n => !tem.has(n)), sobra = [...tem].filter(n => !pedidos.has(n));
  diz('PROVED', 'M2', !r.length, `os ${pedidos.size} nomes que quadro.blood pede estão em pecinhas.bin` + (sobra.length ? `; ninguém pede ${sobra.join(', ')}` : ''), r.map(n => n + ' falta')); }
{ const r = [], a = serra.readUInt32LE(0), per = serra.readUInt32LE(4); if (per === 0 || a < 2) r.push(`${a} anéis de ${per}`); if (serra.length !== 8 + a * (per + 1) * 3) r.push(`${serra.length} bytes, 8 + ${a} * ${per + 1} * 3 = ${8 + a * (per + 1) * 3}`);
  diz('PROVED', 'M3', !r.length, `serra.bin tem ${a} anéis de ${per} + 1 pontos de 3 bytes, sem sobra (Malha.montanhas divide por per)`, r); }
{ const r = [], k = vaca.readUInt32LE(0), j = JSON.parse(vaca.subarray(4, 4 + k)), b = 4 + k, L = vaca.length - b;
  for (const [nome, at, tam] of [['pontos', 0, j.n * 12], ['nr', j.nr, j.n * 4], ['r', j.r, j.n], ['ix', j.ix, j.t * 2]]) if (at + tam > L) r.push(`${nome} [${at}, ${at + tam}) de ${L}`);
  if (j.n > 65536 || j.t % 3) r.push(`n ${j.n}, t ${j.t}`); if (!r.length) { for (let i = 0; i < j.t; i++) if (vaca.readUInt16LE(b + j.ix + i * 2) >= j.n) { r.push(`índice ${i}`); break; } for (let i = 0; i < j.n * 3; i++) if (!Number.isFinite(vaca.readFloatLE(b + i * 4))) { r.push(`ponto ${i / 3 | 0}`); break; } }
  diz('PROVED', 'M4', !r.length, `vaca.bin tem as quatro tabelas de Vacas.le dentro do arquivo, ${j.n} pontos finitos e índices u16 menores que n`, r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
