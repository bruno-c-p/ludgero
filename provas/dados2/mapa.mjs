import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k_('X0'), Z0 = k_('Z0'), LX = k_('LADO_X'), LZ = k_('LADO_Z');
let js = fs.readFileSync(RAIZ + 'game/blood/mapa.js', 'utf8'); const marcos = fs.readFileSync(RAIZ + 'blood/jogo/marcos.blood', 'utf8');
let w = fs.readFileSync(RAIZ + 'game/data/world.json'); if (w[0] === 31) w = zlib.gunzipSync(w); const W = JSON.parse(w);
let d = zlib.gunzipSync(fs.readFileSync(RAIZ + 'game/blood/mapa.bin'));
const LUG = [...marcos.match(/LUGARES: [^=]*= \[([\s\S]*?)\n\]/)[1].matchAll(/\("([^"]+)", (-?[\d.]+), (-?[\d.]+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
const FIXOS = marcos.match(/FIXOS: \[[^\]]*; (\d+)\]/)[1];
if (MUTA) { js = js.replace('SZ = 10240', 'SZ = 8192').replace("'b', 'b']", "'b']"); LUG.push(['Estádio Mar Grosso', -2482.8, 4561.4]); d = Buffer.concat([d, Buffer.alloc(1)]); }
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

const J = Object.fromEntries([...js.match(/const S = .*?, COL/)[0].matchAll(/(\w+) = (-?\d+)/g)].map(m => [m[1], +m[2]]));
{ const r = []; for (const [a, b] of [['S', LX], ['SZ', LZ], ['X0', X0], ['Z0', Z0]]) if (J[a] !== b) r.push(`${a} ${J[a]}, mundo.blood ${b}`); diz('PROVED', 'A0', !r.length, 'S, SZ, X0 e Z0 de mapa.js são LADO_X, LADO_Z, X0 e Z0 de mundo.blood', r); }
{ const r = [], [tam, texto, quantos] = [0, 4, 8].map(o => d.readUInt32LE(o)), nq = 512 * J.SZ / 16, nf = 1024 * J.SZ / 8, soma = 16 + nq * 2 + quantos * 128 + nf * 2 + texto;
  if (tam !== d.length) r.push(`cabeça ${tam}, aberto ${d.length}`); if (soma !== d.length) r.push(`partes somam ${soma}, aberto ${d.length}`);
  else { for (let k = 0; k < nq; k++) { const v = d.readUInt16LE(16 + k * 2); if (v >= 9 && v - 9 >= quantos) { r.push(`qual ${k} = ${v}`); break; } } try { const m = JSON.parse(d.subarray(d.length - texto)); if (!m.ruas || !m.lugares) r.push('texto sem ruas ou lugares'); } catch { r.push('texto não é JSON'); } }
  diz('PROVED', 'A1', !r.length, `mapa.bin aberto tem 16 + qual + ${quantos} quadrados + foto + texto, exatamente o que abreMapa lê`, r); }
{ const L = JSON.parse(js.match(/LETRA_FIXO = (\[[^\]]*\])/)[1].replace(/'/g, '"')); diz('PROVED', 'A2', L.length === +FIXOS, `LETRA_FIXO tem ${L.length} letras para os ${FIXOS} veículos de FIXOS`); }
{ const meio = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; }, r = [];
  for (const p of W.parks.filter(p => p[0])) { const [x, z] = meio(p[2]), l = LUG.find(l => l[0] === p[0]); if (!l) r.push(`${p[0]} (${x.toFixed(0)}, ${z.toFixed(0)}) falta`); else if (Math.hypot(l[1] - x, l[2] - z) > 1) r.push(`${p[0]} está ${Math.hypot(l[1] - x, l[2] - z).toFixed(0)} m fora`); }
  diz('REFUTED', 'A3', !r.length, `os ${W.parks.filter(p => p[0]).length} parques com nome de world.json estão em LUGARES de marcos.blood, a menos de 1 m`, r); }

let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
