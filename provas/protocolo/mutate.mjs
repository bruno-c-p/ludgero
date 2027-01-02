import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const [STATE, EVENTS, UPDATE, ROOM] = ['state', 'events', 'update', 'room'].map(f => `blood/server/${f}.blood`), F = 'blood/jogo/frota.blood', O = 'blood/jogo/oficina.blood';
const MUTATIONS = [
  ['tables', 'T1', F, '"focus", "gol"', '"focus", "golx"'],
  ['tables', 'T2', F, '"focus", "gol"', '"p", "gol"'],
  ['tables', 'T3', F, '"focus", "gol"', '"gol", "focus"'],
  ['tables', 'T4', 'blood/jogo/rede.blood', '"down", "sit"]', '"down", "sentado"]'],
  ['tables', 'T5', 'game/blood/sala.js', "import { PROTO } from '../js/proto.js'", 'const PROTO = 8'],
  ['tables', 'T6', 'blood/jogo/gente.blood', 'pub const CORPOS: u64 = 15', 'pub const CORPOS: u64 = 14'],
  ['tables', 'T7', 'blood/server/gate.blood', 's.len() > 24', 's.len() > 12'],
  ['bits', 'B1', EVENTS, '0xA3000000', '0xA1000000'],
  ['bits', 'B2', O, 'campo(c.ka, 19, 2)', 'campo(c.ka, 19, 3)'],
  ['bits', 'B3a', O, 'c.ka & 0x3FF == 0 { return (0.0, 0.0) }', 'c.ka & 0x7FF == 0 { return (0.0, 0.0) }'],
  ['bits', 'B3b', O, '(c.ka & 0x7FFFF)', '(c.ka & 0xFFFFF)'],
  ['bits', 'B3c', O, 'c.kb >> 12 & 0x1FFFF', 'c.kb >> 12 & 0x1DFFF'],
  ['bits', 'B3d', O, 'v.kb & 0xFFF == 0 ||', 'v.kb & 0x7FF == 0 ||'],
  ['bits', 'B4', 'game/blood/oficina.js', 'const CORES = [[0xececec', 'const CORES = [[0x1ececec'],
  ['bits', 'B5', STATE, 'parts.push_u64(j.bits(at[k]).to_u64())', 'parts.push_u64((j.bits(at[k]) >> 1).to_u64())'],
  ['server', 'S1', STATE, 's.len() > 24 {', 's.len() > 19 {'],
  ['server', 'S2', STATE, 'if wanted > 3 { 3 }', 'if wanted > 2 { 2 }'],
  ['server', 'S3', STATE, 'DETAILS_LIMIT: u64 = 700', 'DETAILS_LIMIT: u64 = 60'],
  ['server', 'S4', STATE, 'n == CAR_DAMAGE + 1 ||', 'n == CAR_DAMAGE + 2 ||'],
  ['server', 'S5', EVENTS, 'clamp(d, 0.0, 60.0)', 'clamp(d, 0.0, 50.0)'],
  ['server', 'S6', EVENTS, 'j.within(j.field(e, "d"), 0.2)', 'j.within(j.field(e, "d"), 0.08)'],
  ['server', 'S7', EVENTS, 'clamp(v[JOLT_FORCE], 0.0, 60.0)', 'clamp(v[JOLT_FORCE], 0.0, 200.0)'],
  ['server', 'S8', EVENTS, 'clamp(d, 0.0, 100.0)', 'clamp(d, 0.0, 80.0)'],
  ['server', 'S9', EVENTS, 'j.within(j.field(e, "h"), 24.0)', 'j.within(j.field(e, "h"), 23.0)'],
  ['server', 'S10', ROOM, 'j.count(events), MOST_EVENTS', 'j.count(events), 60'],
  ['server', 'S11', UPDATE, 'j.count(list), MOST_LIVE', 'j.count(list), 300'],
  ['server', 'S12', UPDATE, 'j.count(list), MOST_GONE', 'j.count(list), 500'],
  ['server', 'S13', ROOM, 'LONGEST_MESSAGE: u32 = 200_000', 'LONGEST_MESSAGE: u32 = 100_000'],
  ['server', 'S14', 'blood/jogo/rede.blood', '% 0xFFFFF0) + 9', '% 0x100000000) + 9'],
  ['server', 'M1b', UPDATE, '            m.cars[u].text = std.bytes.Bytes.into_str_lossy(move text)\n', ''],
];

const run = (script, mutation = []) => new Promise(ok => {
  const r = spawn('node', [here + script + '.mjs'], { env: { ...process.env, MUTATION: mutation.join('\x1f') } });
  let out = '', err = ''; r.stdout.on('data', d => out += d); r.stderr.on('data', d => err += d); r.on('close', status => ok({ status, out, err }));
});
const verdicts = out => new Map([...out.matchAll(/^(PROVED|REFUTED|LATENT) (\S+) .*$/gm)].map(([line, verdict, id]) => [id, { verdict, line }]));
const clean = {};
for (const script of new Set(MUTATIONS.map(([script]) => script))) {
  const r = await run(script); clean[script] = verdicts(r.out);
  if (r.status !== 0) { console.log(`FAILED ${script}.mjs without any mutation, so its mutants prove nothing\n${r.out}${r.err}`); process.exit(1); }
}
const res = []; let next = 0;
await Promise.all([0, 1].map(async () => { while (next < MUTATIONS.length) { const k = next++; const [script, , ...mutation] = MUTATIONS[k]; res[k] = await run(script, mutation); } }));
let escaped = 0;
MUTATIONS.forEach(([script, id, file, from, to], k) => {
  const r = res[k], got = verdicts(r.out), before = clean[script], line = got.get(id)?.line;
  const crashed = r.status !== 1 || [...before.keys()].some(i => !got.has(i));
  const caught = !crashed && before.has(id) && got.get(id).verdict !== before.get(id).verdict;
  if (!caught) escaped++;
  console.log(`${caught ? 'CAUGHT' : crashed && r.status !== 0 ? 'CRASHED' : 'ESCAPED'} ${id} ${file}: ${from} -> ${to || '(nothing)'}${caught ? '' : ` | status ${r.status} ${line || r.err.match(/^\w*Error.*$/m)?.[0] || r.err.trim()}`}`);
});
process.exit(escaped ? 1 : 0);
