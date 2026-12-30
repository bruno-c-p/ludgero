import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const S = 'servidor/src/sala.js', F = 'blood/jogo/frota.blood', O = 'blood/jogo/oficina.blood';
const MUTATIONS = [
  ['tables', 'T1', F, '"focus", "gol"', '"focus", "golx"'],
  ['tables', 'T2', F, '"focus", "gol"', '"p", "gol"'],
  ['tables', 'T3', F, '"focus", "gol"', '"gol", "focus"'],
  ['tables', 'T4', 'blood/jogo/rede.blood', '"down", "sit"]', '"down", "sentado"]'],
  ['tables', 'T5', 'game/blood/sala.js', "import { PROTO } from '../js/proto.js'", 'const PROTO = 8'],
  ['tables', 'T6', 'blood/jogo/gente.blood', 'pub const CORPOS: u64 = 15', 'pub const CORPOS: u64 = 14'],
  ['tables', 'T7', 'servidor/src/index.js', '{3,24}', '{3,12}'],
  ['bits', 'B1', S, 'm.l & 0xa3000000', 'm.l & 0xa1000000'],
  ['bits', 'B2', O, 'campo(c.ka, 19, 2)', 'campo(c.ka, 19, 3)'],
  ['bits', 'B3a', O, 'c.ka & 0x3FF == 0 { return (0.0, 0.0) }', 'c.ka & 0x7FF == 0 { return (0.0, 0.0) }'],
  ['bits', 'B3b', O, '(c.ka & 0x7FFFF)', '(c.ka & 0xFFFFF)'],
  ['bits', 'B3c', O, 'c.kb >> 12 & 0x1FFFF', 'c.kb >> 12 & 0x1DFFF'],
  ['bits', 'B3d', O, 'v.kb & 0xFFF == 0 ||', 'v.kb & 0x7FF == 0 ||'],
  ['bits', 'B4', 'game/blood/oficina.js', 'const CORES = [[0xececec', 'const CORES = [[0x1ececec'],
  ['bits', 'B5', S, 'c[partsA] >>> 0, c[partsB] >>> 0, c[damage] >>> 0]', 'c[partsA] >>> 1, c[partsB] >>> 0, c[damage] >>> 0]'],
  ['server', 'S1', S, '/^[a-z0-9_-]{1,24}$/', '/^[a-z0-9_-]{1,19}$/'],
  ['server', 'S2', S, 'Math.min(3, Math.max(0, p[PLAYER.seat] | 0))', 'Math.min(2, Math.max(0, p[PLAYER.seat] | 0))'],
  ['server', 'S3', S, 'JSON.stringify(x).length > 700', 'JSON.stringify(x).length > 60'],
  ['server', 'S4', S, 'c.length !== 25', 'c.length !== 26'],
  ['server', 'S5', S, 'Math.max(0, Math.min(60, v[0]))', 'Math.max(0, Math.min(50, v[0]))'],
  ['server', 'S6', S, 'num(m.d, .2)', 'num(m.d, .08)'],
  ['server', 'S7', S, 'Math.max(0, Math.min(60, j[JOLT.force]))', 'Math.max(0, Math.min(200, j[JOLT.force]))'],
  ['server', 'S8', S, 'Math.max(0, Math.min(100, v[0]))', 'Math.max(0, Math.min(80, v[0]))'],
  ['server', 'S9', S, 'const h = num(m.h, 24)', 'const h = num(m.h, 23)'],
  ['server', 'S10', S, 'm.ev.slice(0, LIMITS.events)', 'm.ev.slice(0, 60)'],
  ['server', 'S11', S, 'm.v.slice(0, LIMITS.live)', 'm.v.slice(0, 300)'],
  ['server', 'S12', S, 'm.r.slice(0, LIMITS.gone)', 'm.r.slice(0, 500)'],
  ['server', 'S13', S, 'bruto.length > 200e3', 'bruto.length > 100e3'],
  ['server', 'S14', 'blood/jogo/rede.blood', '% 0xFFFFF0) + 9', '% 0x100000000) + 9'],
  ['server', 'M1b', S, '{ k.mot = 0; k.c[CAR.driving] = 0; this.grava(id, k); }', '{ k.mot = 0; k.c = [...k.c]; k.c[CAR.driving] = 0; }'],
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
