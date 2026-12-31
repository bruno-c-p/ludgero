import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta'), read = f => fs.readFileSync(ROOT + f, 'utf8');
let world = read('blood/jogo/mundo.blood'), generate = read('pipeline/generate.sh'), build = read('pipeline/build.py');
if (MUTATED) { world = world.replace('const CZ: i32 = 24', 'const CZ: i32 = 23'); generate += '\npython3 ../south.py\npython3 ../gullies.py\npython3 ../embankments.py\n'; build = build.replace('json.dump(dict(X0=X0,Z0=Z0,N=N,', 'json.dump(dict(X0=X0,Z0=Z0,N=N,NZ=NZ,'); }
const k = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const M = { X0: k('X0'), Z0: k('Z0'), CX: k('CX'), CZ: k('CZ'), NORTH: k('NORTH'), LX: k('LADO_X'), LZ: k('LADO_Z'), L: k('LADO_CHUNK'), BEIRA_H: k('BEIRA_H'), PONTOS_H: k('PONTOS_H'), LADRILHOS_H: k('LADRILHOS_H'), MASCARA_H: k('MASCARA_H'), LADO_CAMPO: k('LADO_CAMPO') };
const W = JSON.parse(read('game/data/world.json')), P = read('pipeline/blood/ground_tiles.py').match(/^A, M, Q, V, C = (\d+), (\d+), (\d+), (\d+), (\d+)/m).slice(1).map(Number);
const res = [], report = (expected, id, v, claim) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim });

{ const r = []; if (W.X0 !== M.X0 || W.Z0 !== M.Z0) r.push('origin'); if ((W.N - 1) * W.C !== M.LX || M.CX * M.L !== M.LX) r.push(`east-west ${(W.N - 1) * W.C} ${M.CX * M.L} ${M.LX}`); if (((W.NZ ?? W.N) - 1) * W.C !== M.LZ || M.CZ * M.L !== M.LZ) r.push(`north-south ${((W.NZ ?? W.N) - 1) * W.C} ${M.CZ * M.L} ${M.LZ}`);
  report('PROVED', 'O1', !r.length, `world.json (X0 ${W.X0}, Z0 ${W.Z0}, ${W.N} by ${W.NZ} points at ${W.C} m) is the world in mundo.blood (${M.CX} by ${M.CZ} chunks of ${M.L} m)` + (r.length ? `; differs in ${r.join(', ')}` : '')); }
{ const [A, Mm, Q, V, C] = P, l = gunzipSync(fs.readFileSync(ROOT + 'game/blood/chao/longe.bin')), r = [];
  if (A + 1 !== M.BEIRA_H || (A + 1) ** 2 !== M.PONTOS_H || Q * Q !== M.LADRILHOS_H || V * V !== M.MASCARA_H || C !== M.LADO_CAMPO || Mm !== M.L) r.push('sizes per chunk');
  if (l.readUInt32LE(0) !== M.CX || l.readUInt32LE(4) !== M.CZ - M.NORTH) r.push(`longe.bin says ${l.readUInt32LE(0)} by ${l.readUInt32LE(4)}`);
  report('PROVED', 'O2', !r.length, 'A, M, Q, V and C in ground_tiles.py match BEIRA_H, PONTOS_H, LADRILHOS_H, MASCARA_H, LADO_CAMPO and LADO_CHUNK, and longe.bin says CX by CZ - NORTH' + (r.length ? `; differs in ${r.join(', ')}` : '')); }
{ const h = gunzipSync(fs.readFileSync(ROOT + 'game/data/height.bin')), want = W.N * (W.NZ ?? W.N) * 2 + (MUTATED ? 2 : 0); report('PROVED', 'O3', h.length === want, `height.bin has ${h.length} bytes, world.json asks for ${want}`); }
{ const callsSul = /south\.py/.test(generate), buildWritesNZ = /json\.dump\(dict\([^)]*\bNZ=/.test(build), publishedNZ = W.NZ !== undefined && W.NZ !== W.N;
  report('REFUTED', 'O4', callsSul || buildWritesNZ || !publishedNZ, `generate.sh ${callsSul ? 'calls' : 'does not call'} south.py, the json.dump in build.py ${buildWritesNZ ? 'writes' : 'does not write'} NZ, and the published world.json has NZ = ${W.NZ}: running generate.sh gives back a world of ${(W.N - 1) * W.C} m north-south, while mundo.blood still asks for ${M.LZ}`); }
{ const rewrites = /mask\.webp/.test(build), callsGrotas = /gullies\.py/.test(generate);
  report('REFUTED', 'O5', callsGrotas || !rewrites, `build.py ${rewrites ? 'rewrites' : 'does not rewrite'} mask.webp and generate.sh ${callsGrotas ? 'calls' : 'does not call'} gullies.py: after generate.sh the ravine woods disappear without warning`); }
{ const bar = read('pipeline/embankments.py'), marks = /já rodou|ja_rodou|marca|exists/.test(bar), lines = generate.split('\n'), ib = lines.findIndex(l => /build\.py/.test(l)), ir = lines.findIndex(l => /embankments\.py/.test(l)), count = lines.filter(l => /embankments\.py/.test(l)).length;
  report('LATENT', 'O6', marks ? true : ib >= 0 && ir > ib && count === 1 ? 'LATENT' : false, `embankments.py does not mark that it ran; generate.sh calls it ${count} time(s) after build.py, so a repeat only comes from someone running it by hand`); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
