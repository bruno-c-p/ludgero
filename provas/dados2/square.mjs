import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const { PLANTA } = await import(ROOT + 'pipeline/gerador/js/praca_planta.js');
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.slice(0, 4).join('; ')})` : '') });
const insidePolygon = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const [xi, zi, xj, zj] = [p[i], p[i + 1], p[j], p[j + 1]]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
let w = fs.readFileSync(ROOT + 'game/data/world.json'); if (w[0] === 31) w = zlib.gunzipSync(w); const W = JSON.parse(w);
const AV = fs.readFileSync(ROOT + 'blood/jogo/avulsas.blood', 'utf8'), [, ax, az, ar] = AV.match(/hip\(x \+ ([\d.]+), z - ([\d.]+)\) < ([\d.]+) \{ continue \}/).map(Number);
const UM = fs.readFileSync(ROOT + 'blood/jogo/quadro.blood', 'utf8').match(/let um: \[f32; 8\] = \[([^\]]*)\]/)[1].split(',').map(Number);
const corners = b => { const [x, z] = b[3], c = Math.cos(b[4]), s = Math.sin(b[4]); return b[7] || !(b[8]?.length >= 8) ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => [x + c * b[5] * i - s * b[6] * j, z + s * b[5] * i + c * b[6] * j]) : b[8]; };
const holes = PLANTA.verde.flatMap((p, k) => p.slice(1).map(f => [k, f]));
if (MUTATED) { UM[4] += Math.PI; holes.push([0, holes[0][1].map((v, i) => i % 2 ? v : v + 500)]); }

const owners = holes.map(([k, f]) => { let x = 0, z = 0; for (let i = 0; i < f.length; i += 2) { x += f[i]; z += f[i + 1]; } x /= f.length / 2; z /= f.length / 2; const i = W.bld.findIndex(b => insidePolygon(corners(b), x, z)); return { k, f, x, z, i, b: W.bld[i] }; });
report('PROVED', 'H0', owners.length > 0 && owners.every(d => d.b), `${owners.length} hole(s) in the plan, and the middle of each one falls on a building in world.json`, owners.map(d => `flower bed ${d.k}: (${d.x.toFixed(1)}, ${d.z.toFixed(1)}) in building ${d.i}, ${(d.b?.[5] * 2).toFixed(1)} x ${(d.b?.[6] * 2).toFixed(1)} m`));
report('PROVED', 'H1', owners.every(d => d.b && Math.hypot(d.b[3][0] + ax, d.b[3][1] - az) < ar), `the buildings of the holes are less than ${ar} m de (-${ax}, ${az}), where avulsas.blood skips everything because it belongs to the church`, owners.map(d => d.b ? `${Math.hypot(d.b[3][0] + ax, d.b[3][1] - az).toFixed(1)} m` : '-'));
{ const d = open(fs.readFileSync(ROOT + 'game/arv/m/igreja.bin')).d, n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n), c = Math.cos(UM[4]), s = Math.sin(UM[4]), counts = owners.map(() => 0);
  for (const m of J.meshes) for (const p of m.primitives) { const a = J.accessors[p.attributes.POSITION], v = J.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), st = v.byteStride || 12;
    for (let i = 0; i < a.count; i++) { const x = b.readFloatLE(o + i * st), z = b.readFloatLE(o + i * st + 8), X = UM[0] + c * x + s * z, Z = UM[2] + c * z - s * x; owners.forEach((q, k) => { if (insidePolygon(q.f, X, Z)) counts[k]++; }); } }
  report('PROVED', 'H2', counts.every(k => k > 100), 'the church model has more than 100 points inside each hole: the hole is the footprint of an annex the church draws', counts.map((k, i) => `flower bed ${owners[i].k}: ${k} points`)); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
