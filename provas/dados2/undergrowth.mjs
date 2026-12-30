import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/blood/', MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = constant('X0'), Z0 = constant('Z0'), LX = constant('LADO_X'), LZ = constant('LADO_Z'), inside = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
const B = fs.readFileSync(ROOT + 'blood/jogo/bosque.blood', 'utf8'), woodsConstant = n => +B.match(new RegExp(`const ${n}: \\w+ = ([\\d.]+)`))[1];
const SIDE = woodsConstant('LADO_BOSQUE'), FIRST = woodsConstant('PRIMEIRA_DO_CANTEIRO'), PLANT_TYPES = woodsConstant('TIPOS_MATO');
const MODELED = [...B.match(/MODELADAS: \[[^\]]*\] = \[(.*)\]$/m)[1].matchAll(/\((\d+), (\d+), "(\w*)"/g)].map(m => [+m[1], +m[2], m[3]]);
const SQUARE = fs.readFileSync(ROOT + 'pipeline/gerador/js/square.js', 'utf8');
const SHRUBS = [...B.match(/MOITAS_DA_PRACA: \[[^\]]*\] = \[(.*)\]$/m)[1].matchAll(/\("(\w+)"/g)].map(m => m[1]);
const VACANT_LOT = B.match(/TERRENO_BALDIO: \[u64; \d+\] = \[(.*?)\]/)[1].split(',').map(Number);
const NAMES = { RUA: 'rua', PINHEIRO: 'pin', BANANEIRA: 'bana', ARBUSTO: 'arb', JERIVA: 'jeriva', MATA2: 'mata2', TOUCEIRA: 'touceira', SAMAMBAIA: 'samambaia' };
const MODEL = ['arvores', 'sibipiruna', 'jeriva'];

const d = fs.readFileSync(G + 'mato.bin'), n = d.readUInt32LE(0), J = JSON.parse(d.subarray(4, 4 + n)), v = Buffer.from(open(d.subarray(4 + n)).d);
const det = fs.readFileSync(G + 'detalhe.bin'), nd = det.readUInt32LE(0); let td = det.subarray(4, 4 + nd); if (td[0] === 31) td = zlib.gunzipSync(td); const OBJ = JSON.parse(td).obj;
if (MUTATED) { J.tipos.splice(3, 1); J.quadros[0][0] += 1; J.quadros.push([...J.quadros[1]]); v.writeUInt32LE(J.nv, J.nv * 28); J.tipos[0].partes[3][1] += 10 ** 6; delete OBJ.azaleia; }
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const start = J.nv * 28 + J.ni * 4, sum = J.quadros.reduce((s, q) => s + q[2], 0);

{ const r = []; if (v.length !== start + sum * 14) r.push(`${v.length} bytes, expected ${start} + ${sum} * 14`); if (sum !== J.plantas) r.push(`cells add up to ${sum}, plants ${J.plantas}`);
  report('PROVED', 'B0', !r.length, `mato.bin has nv*28 + ni*4 + 14 per plant, and the ${J.quadros.length} cells count the ${J.plantas} plants`, r); }
{ const r = []; for (let k = 0; k < J.ni; k++) if (v.readUInt32LE(J.nv * 28 + k * 4) >= J.nv) { r.push(`index ${k}`); break; }
  J.tipos.forEach((t, i) => t.partes.forEach(([a, c], k) => { if (a + c > J.ni || a % 3 || c % 3) r.push(`${t.nome} part ${k}: [${a}, ${a + c})`); }));
  report('PROVED', 'B1', !r.length, `the ${J.ni} indices are smaller than ${J.nv} and the parts of the ${J.tipos.length} species are stretches of triangles inside them`, r); }
{ const r = [], seen = new Set(); let at = start; for (const [i, j, c] of J.quadros) { const k = [i, j].join(); if (seen.has(k)) r.push(`cell ${k} repeated`); seen.add(k);
    for (let p = 0; p < c; p++, at += 14) { const x = v.readFloatLE(at), z = v.readFloatLE(at + 4); if (Math.floor(x / SIDE) !== i || Math.floor(z / SIDE) !== j || !inside(x, z)) { r.push(`(${x.toFixed(1)}, ${z.toFixed(1)}) in cell ${k}`); break; } } }
  report('PROVED', 'B2', !r.length, `the cells are unique and each plant is in the ${SIDE} m square of its cell, inside the world`, r); }
{ const r = []; for (let k = 0; k < sum; k++) { const t = v[start + k * 14 + 10]; if (t >= J.tipos.length) { r.push(`plant ${k}: type ${t}`); break; } } report('PROVED', 'B3', !r.length, `every plant has a type smaller than ${J.tipos.length}`, r); }
{ const r = []; const nameOf = i => J.tipos[i]?.nome;
  for (const [k, s] of Object.entries(NAMES)) if (nameOf(woodsConstant(k)) !== s) r.push(`${k} = ${woodsConstant(k)} is ${nameOf(woodsConstant(k))}, not ${s}`);
  for (const [t, m, p] of MODELED) { const want = m === 0 ? p.replace(/_$/, '') : MODEL[m] === 'sibipiruna' ? 'rua' : MODEL[m]; if (nameOf(t) !== want) r.push(`MODELADAS ${t} is ${nameOf(t)}, the model is ${want}`); }
  for (const t of VACANT_LOT) if (t >= FIRST) r.push(`TERRENO_BALDIO ${t}`);
  if (FIRST !== J.tipos.length) r.push(`PRIMEIRA_DO_CANTEIRO ${FIRST}, species ${J.tipos.length}`); if (PLANT_TYPES !== FIRST + SHRUBS.length) r.push(`TIPOS_MATO ${PLANT_TYPES}, ${FIRST} + ${SHRUBS.length}`);
  report('PROVED', 'B4', !r.length, `the ${Object.keys(NAMES).length} constants, the ${MODELED.length} MODELADAS and TERRENO_BALDIO point to the right species, and the square's shrubs start right after the ${J.tipos.length} in the file`, r); }
{ const r = [], generated = JSON.parse(SQUARE.match(/OBJ\.push\(\[(\[[^\]]*\])\[k\]/)[1].replace(/'/g, '"'));
  for (const m of generated) { if (!SHRUBS.includes(m)) r.push(`${m} outside MOITAS_DA_PRACA`); if (!Array.isArray(OBJ[m]) || !OBJ[m].length) r.push(`${m} without a list`); }
  const extra = SHRUBS.filter(m => !generated.includes(m));
  report('PROVED', 'B5', !r.length, `the ${generated.length} shrubs square.js plants are in MOITAS_DA_PRACA and have a list in detalhe.bin` + (extra.length ? `; ${extra.join(', ')} has a place but the generator plants none` : ''), r); }
let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
