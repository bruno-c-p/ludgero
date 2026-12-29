import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = constant('X0'), Z0 = constant('Z0'), LX = constant('LADO_X'), LZ = constant('LADO_Z');
let js = fs.readFileSync(ROOT + 'game/blood/mapa.js', 'utf8'); const landmarks = fs.readFileSync(ROOT + 'blood/jogo/marcos.blood', 'utf8');
let w = fs.readFileSync(ROOT + 'game/data/world.json'); if (w[0] === 31) w = zlib.gunzipSync(w); const W = JSON.parse(w);
let d = zlib.gunzipSync(fs.readFileSync(ROOT + 'game/blood/mapa.bin'));
const PLACES = [...landmarks.match(/LUGARES: [^=]*= \[([\s\S]*?)\n\]/)[1].matchAll(/\("([^"]+)", (-?[\d.]+), (-?[\d.]+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
const FIXED = landmarks.match(/FIXOS: \[[^\]]*; (\d+)\]/)[1];
if (MUTATED) { js = js.replace('SZ = 10240', 'SZ = 8192').replace("'b', 'b']", "'b']"); PLACES.push(['Estádio Mar Grosso', -2482.8, 4561.4]); d = Buffer.concat([d, Buffer.alloc(1)]); }
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

const J = Object.fromEntries([...js.match(/const S = .*?, COL/)[0].matchAll(/(\w+) = (-?\d+)/g)].map(m => [m[1], +m[2]]));
{ const r = []; for (const [a, b] of [['S', LX], ['SZ', LZ], ['X0', X0], ['Z0', Z0]]) if (J[a] !== b) r.push(`${a} ${J[a]}, mundo.blood ${b}`); report('PROVED', 'A0', !r.length, 'S, SZ, X0 and Z0 in mapa.js are LADO_X, LADO_Z, X0 and Z0 of mundo.blood', r); }
{ const r = [], [size, textLength, count] = [0, 4, 8].map(o => d.readUInt32LE(o)), nq = 512 * J.SZ / 16, nf = 1024 * J.SZ / 8, sum = 16 + nq * 2 + count * 128 + nf * 2 + textLength;
  if (size !== d.length) r.push(`header ${size}, opened ${d.length}`); if (sum !== d.length) r.push(`parts add up to ${sum}, opened ${d.length}`);
  else { for (let k = 0; k < nq; k++) { const v = d.readUInt16LE(16 + k * 2); if (v >= 9 && v - 9 >= count) { r.push(`which ${k} = ${v}`); break; } } try { const m = JSON.parse(d.subarray(d.length - textLength)); if (!m.ruas || !m.lugares) r.push('text without ruas or lugares'); } catch { r.push('the text is not JSON'); } }
  report('PROVED', 'A1', !r.length, `opened mapa.bin has 16 + which + ${count} squares + photo + text, exactly what abreMapa reads`, r); }
{ const L = JSON.parse(js.match(/LETRA_FIXO = (\[[^\]]*\])/)[1].replace(/'/g, '"')); report('PROVED', 'A2', L.length === +FIXED, `LETRA_FIXO has ${L.length} letters for the ${FIXED} vehicles in FIXOS`); }
{ const middle = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; }, r = [];
  for (const p of W.parks.filter(p => p[0])) { const [x, z] = middle(p[2]), l = PLACES.find(l => l[0] === p[0]); if (!l) r.push(`${p[0]} (${x.toFixed(0)}, ${z.toFixed(0)}) missing`); else if (Math.hypot(l[1] - x, l[2] - z) > 1) r.push(`${p[0]} is ${Math.hypot(l[1] - x, l[2] - z).toFixed(0)} m off`); }
  report('REFUTED', 'A3', !r.length, `the ${W.parks.filter(p => p[0]).length} named parks in world.json are in LUGARES of marcos.blood, less than 1 m away`, r); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
