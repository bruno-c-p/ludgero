// Prova sobre os glTF que le_glb (blood/jogo/modelo.blood) lê: game/arv/c, game/arv/m (jogo.blood, ABERTURA) e game/arv/pombo.bin, abertos como o jogo abre (gzip e PLN1).
// G5 compara as cópias reduzidas de c/ e m/ (pipeline/blood/modelos.py) com os originais de game/arv.
// le_glb não olha componentType nem byteStride dos atributos: posição em 12 bytes por ponto, normal e cor em 4, textura em 4 (u16) ou 8 (f32),
// índice em u32 quando componentType é 5125 e em u16 em qualquer outro caso.
// Uso: node provas/dados/glb.mjs [--muta]  (--muta, na primeira primitiva: índice u8, um atributo com passo e contagem menor, que deixa um índice além dos pontos; na segunda, índices além do bloco; e um índice trocado na cópia das mesas)
import fs from 'fs'; import { fileURLToPath } from 'url'; import { abre } from './pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), MUTA = process.argv.includes('--muta');
const pastas = ['game/arv/c', 'game/arv/m'], arquivos = ['game/arv/pombo.bin', ...pastas.flatMap(p => fs.readdirSync(RAIZ + p).filter(f => f.endsWith('.bin') && !f.endsWith('.b.bin')).map(f => `${p}/${f}`))];
const TAM = { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }, COL = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const r = { G1: [], G2: [], G3: [], G4: [], G5: [] }; let prims = 0, lidos = 0, m = MUTA ? 1 : 0; // 1: estragos da primeira primitiva; 2: da segunda, índices além do bloco
for (const f of arquivos) {
  const { d } = abre(fs.readFileSync(RAIZ + f)); if (d.toString('latin1', 0, 4) !== 'glTF') continue; lidos++;
  const n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n), A = J.accessors.map(a => ({ ...a }));
  const onde = i => { const a = A[i], v = J.bufferViews[a.bufferView]; return { o: (v.byteOffset || 0) + (a.byteOffset || 0), n: a.count, a, v }; };
  for (const no of J.nodes) { if (no.mesh === undefined) continue; for (const p of J.meshes[no.mesh].primitives) {
    prims++; const at = p.attributes, nome = `${f}:${no.name}`;
    if (m === 2) A[p.indices].count += 1e6;
    if (m === 1) { A[p.indices].componentType = 5121; A[at.POSITION].count -= 1; J.bufferViews[A[at.NORMAL].bufferView] = { ...J.bufferViews[A[at.NORMAL].bufferView], byteStride: 8 }; }
    const pos = onde(at.POSITION), nv = pos.n, largo = A[p.indices].componentType === 5125, curta = A[at.TEXCOORD_0].componentType === 5123;
    // G1 o formato de cada tabela é o que le_glb supõe
    const quer = [['POSITION', 12], ['NORMAL', 4], ['COLOR_0', 4], ['TEXCOORD_0', curta ? 4 : 8]], ruim = [];
    for (const [k, w] of quer) { if (at[k] === undefined) { ruim.push(k + ' falta'); continue; } const { a, v } = onde(at[k]); const t = TAM[a.componentType] * COL[a.type]; if ((v.byteStride || t) !== w || t > w) ruim.push(k); } // a normal é i8 x3 com passo 4: le_glb lê 4 bytes e joga fora o quarto
    {  }
    if (![5123, 5125].includes(A[p.indices].componentType)) ruim.push('índice de ' + TAM[A[p.indices].componentType] + ' byte');
    if (ruim.length) r.G1.push(`${nome} ${ruim.join('/')}`);
    // G2 todo atributo tem um valor por ponto
    const conta = quer.filter(([k]) => at[k] !== undefined && A[at[k]].count !== nv).map(([k]) => k); if (conta.length) r.G2.push(`${nome} ${conta.join('/')}`);
    // G3 toda tabela cabe no bloco binário
    const ix = onde(p.indices), w = largo ? 4 : 2, fora = quer.filter(([k, s]) => at[k] !== undefined && onde(at[k]).o + nv * s > b.length).map(([k]) => k); if (ix.o + ix.n * w > b.length) fora.push('índices'); if (fora.length) r.G3.push(`${nome} ${fora.join('/')}`);
    // G4 todo índice aponta um ponto da primitiva
    else { let mau = -1; for (let i = 0; i < ix.n; i++) { const x = largo ? b.readUInt32LE(ix.o + i * 4) : b.readUInt16LE(ix.o + i * 2); if (x >= nv) { mau = x; break; } } if (mau >= 0) r.G4.push(`${nome} ${mau} >= ${nv}`); }
    m = m && m < 2 ? m + 1 : 0;
  } }
}
// G5 a cópia reduzida tem as mesmas peças, os mesmos índices e os mesmos pontos do original: posição a 1/4096 m, textura a 1/16384, normal e cor iguais
const glb = f => { const { d } = abre(fs.readFileSync(RAIZ + f)), n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n);
  const tab = (i, w) => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), t = TAM[a.componentType], c = COL[a.type], passo = v.byteStride || t * c, l = [];
    for (let k = 0; k < a.count; k++) for (let e = 0; e < c; e++) { const at = o + k * passo + e * t; l.push(a.componentType === 5126 ? b.readFloatLE(at) : t === 4 ? b.readUInt32LE(at) : t === 2 ? (a.componentType === 5122 ? b.readInt16LE(at) : b.readUInt16LE(at)) / (a.normalized || a.componentType === 5123 && w ? 65535 : 1) : a.componentType === 5120 ? b.readInt8(at) : b[at]); } return l; };
  return J.nodes.filter(q => q.mesh !== undefined).flatMap(q => J.meshes[q.mesh].primitives.map(p => ({ nome: q.name, ix: tab(p.indices), pos: tab(p.attributes.POSITION), nor: tab(p.attributes.NORMAL), cor: tab(p.attributes.COLOR_0), uv: tab(p.attributes.TEXCOORD_0, true) }))); };
const ORIG = Object.fromEntries(eval(fs.readFileSync(RAIZ + 'pipeline/blood/modelos.py', 'utf8').match(/^MODELOS = (\[.*\])/m)[1]).map(m => [m.split('/').pop() + '.bin', `game/${m}.bin`])); // de onde modelos.py tira cada um
const perto = (a, b, e) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e);
for (const p of pastas) for (const f of fs.readdirSync(RAIZ + p).filter(f => f.endsWith('.bin') && !f.endsWith('.b.bin'))) {
  const c = glb(`${p}/${f}`), o = glb(ORIG[f]); if (MUTA && p.endsWith('c') && f === 'mesas.bin') c[0].ix[0] ^= 1;
  if (c.length !== o.length) { r.G5.push(`${p}/${f}: ${c.length} peças, original ${o.length}`); continue; }
  c.forEach((q, i) => { const e = []; if (q.nome !== o[i].nome) e.push('nome'); if (!perto(q.ix, o[i].ix, 0)) e.push('índices'); if (!perto(q.pos, o[i].pos, 1 / 8192 + 1e-6)) e.push('posição'); if (!perto(q.nor, o[i].nor, 0)) e.push('normal'); if (!perto(q.cor, o[i].cor, 0)) e.push('cor'); if (!perto(q.uv, o[i].uv, 1 / 32768 + 1e-6)) e.push('textura');
    if (e.length) r.G5.push(`${p}/${f}:${q.nome} ${e.join('/')}`); });
}
const linha = (id, frase, l) => ({ id, v: l.length ? 'REFUTED' : 'PROVED', frase: frase + (l.length ? ` (${l.length}: ${l.slice(0, 3).join(', ')})` : '') });
const res = [
  linha('G1', `as ${prims} primitivas de ${lidos} glTF têm posição, normal, cor e textura no tamanho e sem passo, e índice u16 ou u32, como le_glb supõe`, r.G1),
  linha('G2', 'todo atributo tem tantos valores quanto a posição', r.G2),
  linha('G3', 'toda tabela cabe no bloco binário do glTF', r.G3),
  linha('G4', 'todo índice é menor que o número de pontos da primitiva', r.G4),
  linha('G5', 'as cópias de arv/c e arv/m têm as peças, os índices, as normais e as cores do original, e posição e textura dentro do arredondamento de modelos.py', r.G5),
];
let falhou = 0; for (const x of res) { const bate = x.v === 'PROVED'; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ' [esperado PROVED]'}`); }
process.exit(falhou ? 1 : 0);
