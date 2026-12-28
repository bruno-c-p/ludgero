// Prova sobre game/blood/mato.bin, como Bosque.le e plantadas_em (blood/jogo/bosque.blood) o leem, e sobre os números de espécie
// escritos à mão em bosque.blood, que têm de cair nas espécies certas da lista `tipos` do arquivo.
// Uso: node provas/dados2/mato.mjs [--muta]  (--muta estraga uma cópia na memória para ver cada linha falhar)
import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { abre } from '../dados/pln.mjs';
const RAIZ = fileURLToPath(new URL('../../', import.meta.url)), G = RAIZ + 'game/blood/', MUTA = process.argv.includes('--muta');
const mundo = fs.readFileSync(RAIZ + 'blood/jogo/mundo.blood', 'utf8'), k_ = n => +mundo.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k_('X0'), Z0 = k_('Z0'), LX = k_('LADO_X'), LZ = k_('LADO_Z'), dentro = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
const B = fs.readFileSync(RAIZ + 'blood/jogo/bosque.blood', 'utf8'), c_ = n => +B.match(new RegExp(`const ${n}: \\w+ = ([\\d.]+)`))[1];
const LADO = c_('LADO_BOSQUE'), PRIMEIRA = c_('PRIMEIRA_DO_CANTEIRO'), TIPOS_MATO = c_('TIPOS_MATO');
const MODELADAS = [...B.match(/MODELADAS: \[[^\]]*\] = \[(.*)\]$/m)[1].matchAll(/\((\d+), (\d+), "(\w*)"/g)].map(m => [+m[1], +m[2], m[3]]);
const PRACA = fs.readFileSync(RAIZ + 'pipeline/gerador/js/praca.js', 'utf8');
const MOITAS = [...B.match(/MOITAS_DA_PRACA: \[[^\]]*\] = \[(.*)\]$/m)[1].matchAll(/\("(\w+)"/g)].map(m => m[1]);
const BALDIO = B.match(/TERRENO_BALDIO: \[u64; \d+\] = \[(.*?)\]/)[1].split(',').map(Number);
// as constantes de espécie e o nome que a espécie tem em mato.bin (o mesmo de veg.js)
const NOMES = { RUA: 'rua', PINHEIRO: 'pin', BANANEIRA: 'bana', ARBUSTO: 'arb', JERIVA: 'jeriva', MATA2: 'mata2', TOUCEIRA: 'touceira', SAMAMBAIA: 'samambaia' };
// os modelos na ordem de ABERTURA em jogo.blood: 7 arvores, 8 sibipiruna, 9 jeriva
const MODELO = ['arvores', 'sibipiruna', 'jeriva'];

const d = fs.readFileSync(G + 'mato.bin'), n = d.readUInt32LE(0), J = JSON.parse(d.subarray(4, 4 + n)), v = Buffer.from(abre(d.subarray(4 + n)).d);
const det = fs.readFileSync(G + 'detalhe.bin'), nd = det.readUInt32LE(0); let td = det.subarray(4, 4 + nd); if (td[0] === 31) td = zlib.gunzipSync(td); const OBJ = JSON.parse(td).obj;
if (MUTA) { J.tipos.splice(3, 1); J.quadros[0][0] += 1; J.quadros.push([...J.quadros[1]]); v.writeUInt32LE(J.nv, J.nv * 28); J.tipos[0].partes[3][1] += 10 ** 6; delete OBJ.azaleia; }
const res = [], diz = (esperado, id, v, frase, r = []) => res.push({ esperado, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, frase: frase + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const ini = J.nv * 28 + J.ni * 4, soma = J.quadros.reduce((s, q) => s + q[2], 0);

// B0 o arquivo tem a malha, os índices e uma planta de 14 bytes para cada uma que os quadros contam, sem sobra
{ const r = []; if (v.length !== ini + soma * 14) r.push(`${v.length} bytes, esperado ${ini} + ${soma} * 14`); if (soma !== J.plantas) r.push(`quadros somam ${soma}, plantas ${J.plantas}`);
  diz('PROVED', 'B0', !r.length, `mato.bin tem nv*28 + ni*4 + 14 por planta, e os ${J.quadros.length} quadros contam as ${J.plantas} plantas`, r); }
// B1 nenhum índice passa de nv, e as partes de cada espécie ficam dentro dos índices
{ const r = []; for (let k = 0; k < J.ni; k++) if (v.readUInt32LE(J.nv * 28 + k * 4) >= J.nv) { r.push(`índice ${k}`); break; }
  J.tipos.forEach((t, i) => t.partes.forEach(([a, c], k) => { if (a + c > J.ni || a % 3 || c % 3) r.push(`${t.nome} parte ${k}: [${a}, ${a + c})`); }));
  diz('PROVED', 'B1', !r.length, `os ${J.ni} índices são menores que ${J.nv} e as partes das ${J.tipos.length} espécies são trechos de triângulos dentro deles`, r); }
// B2 cada quadro aparece uma vez e toda planta dele cai no quadrado de LADO_BOSQUE que ele diz (plantadas_em junta por quadro, Bosque.troncos conta k desde o começo dele)
{ const r = [], viu = new Set(); let at = ini; for (const [i, j, c] of J.quadros) { const k = [i, j].join(); if (viu.has(k)) r.push(`quadro ${k} repetido`); viu.add(k);
    for (let p = 0; p < c; p++, at += 14) { const x = v.readFloatLE(at), z = v.readFloatLE(at + 4); if (Math.floor(x / LADO) !== i || Math.floor(z / LADO) !== j || !dentro(x, z)) { r.push(`(${x.toFixed(1)}, ${z.toFixed(1)}) no quadro ${k}`); break; } } }
  diz('PROVED', 'B2', !r.length, `os quadros são únicos e cada planta está no quadrado de ${LADO} m do quadro dela, dentro do mundo`, r); }
// B3 o tipo de cada planta é uma espécie do arquivo (Bosque.tronco lê especies[t] sem conferir)
{ const r = []; for (let k = 0; k < soma; k++) { const t = v[ini + k * 14 + 10]; if (t >= J.tipos.length) { r.push(`planta ${k}: tipo ${t}`); break; } } diz('PROVED', 'B3', !r.length, `toda planta tem tipo menor que ${J.tipos.length}`, r); }
// B4 os números de espécie escritos em bosque.blood são as espécies de mato.bin com o nome certo
{ const r = []; const nome = i => J.tipos[i]?.nome;
  for (const [k, s] of Object.entries(NOMES)) if (nome(c_(k)) !== s) r.push(`${k} = ${c_(k)} é ${nome(c_(k))}, não ${s}`);
  for (const [t, m, p] of MODELADAS) { const quer = m === 0 ? p.replace(/_$/, '') : MODELO[m] === 'sibipiruna' ? 'rua' : MODELO[m]; if (nome(t) !== quer) r.push(`MODELADAS ${t} é ${nome(t)}, o modelo é ${quer}`); }
  for (const t of BALDIO) if (t >= PRIMEIRA) r.push(`TERRENO_BALDIO ${t}`);
  if (PRIMEIRA !== J.tipos.length) r.push(`PRIMEIRA_DO_CANTEIRO ${PRIMEIRA}, espécies ${J.tipos.length}`); if (TIPOS_MATO !== PRIMEIRA + MOITAS.length) r.push(`TIPOS_MATO ${TIPOS_MATO}, ${PRIMEIRA} + ${MOITAS.length}`);
  diz('PROVED', 'B4', !r.length, `as ${Object.keys(NOMES).length} constantes, as ${MODELADAS.length} MODELADAS e TERRENO_BALDIO apontam as espécies certas, e as moitas da praça começam logo depois das ${J.tipos.length} do arquivo`, r); }
// B5 toda moita que o gerador planta na praça (praca.js, MOI) tem lista em detalhe.bin e um lugar em MOITAS_DA_PRACA: Detalhe.finca procura obj só pelos nomes de lá
{ const r = [], ger = JSON.parse(PRACA.match(/OBJ\.push\(\[(\[[^\]]*\])\[k\]/)[1].replace(/'/g, '"'));
  for (const m of ger) { if (!MOITAS.includes(m)) r.push(`${m} fora de MOITAS_DA_PRACA`); if (!Array.isArray(OBJ[m]) || !OBJ[m].length) r.push(`${m} sem lista`); }
  const sobra = MOITAS.filter(m => !ger.includes(m));
  diz('PROVED', 'B5', !r.length, `as ${ger.length} moitas que praca.js planta estão em MOITAS_DA_PRACA e têm lista em detalhe.bin` + (sobra.length ? `; ${sobra.join(', ')} tem lugar mas o gerador não planta nenhuma` : ''), r); }
let falhou = 0; for (const x of res) { const bate = x.v === x.esperado; if (!bate) falhou++; console.log(`${x.v} ${x.id} ${x.frase}${bate ? '' : ` [esperado ${x.esperado}]`}`); }
process.exit(falhou ? 1 : 0);
