import fs from 'fs'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url'; import { medianRoads } from '../../pipeline/blood/canteiro.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8');
const k = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = k('X0'), Z0 = k('Z0'), LX = k('LADO_X'), LZ = k('LADO_Z');
const { roads, cant: MEDIANS = [] } = JSON.parse(fs.readFileSync(ROOT + 'game/blood/mundo.json', 'utf8'));
if (MUTATED) { MEDIANS[0]++; MEDIANS.push(roads.length); roads[0][6] = [...roads[0][6]]; roads[0][6][0] = X0 - 1; }
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

const onFoot = c => ['footway', 'steps', 'path', 'pedestrian', 'track'].includes(c);
const R = roads.map(q => { const c = q[0], P = onFoot(c); return { c, onFoot: P, car: !['footway', 'steps', 'path'].includes(c), service: !P && (c === 'service' || c === 'unknown'), p: q[6], name: q[5] }; });
const drivable = r => r.car && !r.service && !r.onFoot;

{ const r = []; R.forEach((q, i) => { const p = q.p; if (p.length < 4 || p.length % 2) return r.push(`${i}: ${p.length} numbers`); for (let a = 0; a < p.length; a += 2) if (!Number.isFinite(p[a]) || !Number.isFinite(p[a + 1]) || p[a] < X0 || p[a] > X0 + LX || p[a + 1] < Z0 || p[a + 1] > Z0 + LZ) return r.push(`${i}: (${p[a]}, ${p[a + 1]})`); });
  report('PROVED', 'R0', !r.length, `the ${R.length} streets have two points or more, finite and within ${LX} by ${LZ} m`, r); }
{ const r = MEDIANS.filter(i => i >= R.length); report('PROVED', 'R1', !r.length, `the ${MEDIANS.length} numbers in cant are smaller than ${R.length}`, r); }
{ const computed = medianRoads(roads), r = [...computed.filter(i => !MEDIANS.includes(i)), ...MEDIANS.filter(i => !computed.includes(i))].map(i => `${i} "${roads[i]?.[5] ?? '-'}"`); let oldMap = 'no git to redo the count on the old map', same = true;
  try { const git = (...a) => execFileSync('git', a, { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString(), V = JSON.parse(git('show', 'a12f9b27^:blood/jogo/lugares.blood').match(/CANTEIRO: \[u16; \d+\] = (\[[^\]]*\])/)[1].replace(/,\s*\]/, ']')); same = medianRoads(JSON.parse(git('show', 'a12f9b27^:game/data/world.json')).roads).join() === V.join(); oldMap = `on the old map the count gives the same ${V.length} as the JavaScript game`; } catch (x) { let shallow = true; try { shallow = execFileSync('git', ['rev-parse', '--is-shallow-repository'], { cwd: ROOT }).toString().trim() === 'true'; } catch { } if (!shallow) { same = false; oldMap = 'the commit with the old map is gone from git: correct the number here'; } }
  report('PROVED', 'R2', !r.length && same && MEDIANS.length > 0, `the ${MEDIANS.length} lanes in cant are the ${computed.length} the count finds on today's map; ${oldMap}`, r); }

const nodes = [], ends = [], places = [];
R.forEach((q, i) => { for (const e of [0, 1]) { if (q.onFoot) { nodes.push(-1); continue; } const a = e ? q.p.length - 2 : 0, x = Math.fround(q.p[a]), z = Math.fround(q.p[a + 1]); let which = -1, nearest = 1.5;
  for (let n = 0; n < ends.length; n++) { const dx = Math.abs(places[n * 2] - x); if (dx > 1.5) continue; const d = Math.hypot(dx, places[n * 2 + 1] - z); if (d < nearest) { nearest = d; which = n; } }
  if (which < 0) { which = ends.length; ends.push([]); places.push(x, z); } nodes.push(which); ends[which].push(i * 2 + e); } });
const degree = (i, e) => ends[nodes[i * 2 + e]].length;
const marked = new Set(MEDIANS.filter(i => i < R.length));
{ const r = [...marked].filter(i => !R[i].onFoot && degree(i, 1) < 2).map(i => `${i} "${R[i].name}"`); report('PROVED', 'R3', !r.length, 'every street in cant ends, at end 1, at a junction with another street', r); }
{ const parent = ends.map((_, n) => n), find = n => parent[n] === n ? n : (parent[n] = find(parent[n])); R.forEach((q, i) => { if (drivable(q)) parent[find(nodes[i * 2])] = find(nodes[i * 2 + 1]); });
  const size = new Map(); R.forEach((q, i) => { if (drivable(q)) { const c = find(nodes[i * 2]); size.set(c, (size.get(c) || 0) + 1); } });
  const l = [...size.values()].sort((a, b) => b - a), outside = l.slice(1).reduce((a, b) => a + b, 0);
  report('REFUTED', 'R4', l.length === 1, `the ${l.reduce((a, b) => a + b, 0)} car streets form ${l.length} piece(s); ${outside} are outside the largest, in ${l.length - 1} islands (largest: ${l.slice(1, 5).join(', ')})`); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
