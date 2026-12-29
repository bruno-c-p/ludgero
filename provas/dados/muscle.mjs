import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/gente/', MUTATED = process.argv.includes('--muta');
const res = [], report = (expected, id, ok, claim, r = []) => res.push({ expected, id, v: ok ? 'PROVED' : 'REFUTED', claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

{ const py = +fs.readFileSync(ROOT + 'pipeline/musculo.py', 'utf8').match(/^ALCANCE = ([\d.]+)/m)[1];
  let sh = +fs.readFileSync(ROOT + 'blood/jogo/sombreado.blood', 'utf8').match(/if\(aT>1\.5\)p\+=aX\.xyz\*\(ch\.w\*([\d.]+)\)/)[1]; if (MUTATED) sh *= 2;
  report('PROVED', 'M1', py === sh, `ALCANCE in musculo.py (${py}) is the one in VS_GENTE (${sh})`); }

const c = gunzipSync(fs.readFileSync(G + 'gente.bin')), nj = c.readUInt32LE(0), J = JSON.parse(c.subarray(4, 4 + nj)), B = c.subarray(4 + nj);
const unpack = (o, n, cc) => { const r = new Array(n * cc), k = n * cc; for (let ci = 0; ci < cc; ci++) { let s = 0; for (let i = 0; i < n; i++) { const z = B[o + ci * n + i] | B[o + k + ci * n + i] << 8; s += (z >> 1) ^ -(z & 1); r[i * cc + ci] = s; } } return r; };

{ const r = [], names = fs.readdirSync(G + 'musculo').filter(f => f.endsWith('.bin')).sort();
  if (names.length !== J.av.length || names.some(f => !(+f.split('.')[0] < J.av.length))) r.push(`files ${names.join(' ')} for ${J.av.length} bodies`);
  J.av.forEach((a, k) => {
    if (!fs.existsSync(`${G}musculo/${k}.bin`)) return r.push(`${k} missing`);
    const d = gunzipSync(fs.readFileSync(`${G}musculo/${k}.bin`)), n = d.readUInt32LE(0), tp = unpack(a.tp, a.n, 1), want = [];
    for (let i = 0; i < a.n; i++) if (tp[i] >= 2 && tp[i] <= 4 && !(i && tp[i - 1] >= 2 && tp[i - 1] <= 4)) { let m = i; while (m < a.n && tp[m] >= 2 && tp[m] <= 4) m++; want.push([i, m - i]); }
    const has = []; let sum = 0; for (let t = 0; t < n; t++) { has.push([d.readUInt32LE(4 + t * 8), d.readUInt32LE(8 + t * 8)]); sum += has.at(-1)[1]; }
    if (MUTATED && k === 3) has.pop();
    if (d.length !== 4 + 8 * n + 16 * sum) r.push(`${k}: ${d.length} bytes, the stretches ask for ${4 + 8 * n + 16 * sum}`);
    if (has.some(([i, m]) => i + m > a.n)) r.push(`${k}: stretch goes past ${a.n} points`);
    if (JSON.stringify(has) !== JSON.stringify(want)) r.push(`${k}: ${has.length} stretches, today's gente.bin has ${want.length}`);
  });
  report('PROVED', 'M2', !r.length, `the ${J.av.length} muscle files have the right size and the same body stretches as today's gente.bin`, r); }
{ const r = []; J.av.forEach((a, k) => { const tp = unpack(a.tp, a.n, 1), q = unpack(a.xi[1], a.xi[0], 1); if (MUTATED && k === 0) q.push(tp.findIndex(t => t === 5));
    for (const i of q) if (tp[i] >= 2) { r.push(`${k}: point ${i} type ${tp[i]}`); break; } });
  report('PROVED', 'M3', !r.length, 'no point with a facial expression has a body, hand or foot type', r); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
