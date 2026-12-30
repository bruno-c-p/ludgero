import fs from 'fs'; import { fileURLToPath } from 'url';
import { readVehicle } from '../../pipeline/frota/vehicle_file.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const fleet = fs.readFileSync(ROOT + 'blood/jogo/frota.blood', 'utf8'), gauges = fs.readFileSync(ROOT + 'blood/jogo/relogios.blood', 'utf8');
const NAMES = [...fleet.match(/NOMES: \[str; \d+\] = \[(.*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]);
const STARTS = gauges.match(/MOSTRADOR_DE: \[u32; \d+\] = \[(.*?)\]/)[1].split(',').map(Number);
const M = [...gauges.matchAll(/^\s*\[([-\d., e]+)\],?$/gm)].map(m => m[1].split(',').map(Number));
if (MUTATED) M.push([1]);
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 5).join('; ')})` : '') });

{ const r = []; if (STARTS.length !== NAMES.length + 1) r.push(`${STARTS.length} entries for ${NAMES.length} vehicles`); if (STARTS.at(-1) !== M.length) r.push(`end ${STARTS.at(-1)}, gauges ${M.length}`); for (let k = 0; k < NAMES.length; k++) if (STARTS[k + 1] < STARTS[k]) r.push(`${NAMES[k]} goes back`);
  report('PROVED', 'V0', !r.length, `MOSTRADOR_DE has ${NAMES.length} + 1 increasing entries and ends at ${M.length}`, r); }

const typeOf = m => m.t === 'lcd' ? 4 : m.t === 'luz' ? 3 : m.t === 'bordo' ? 2 : 1;
const today = NAMES.map(k => { for (const f of ['.perto.bin', '.bin']) { if (!fs.existsSync(ROOT + `game/data/frota/${k}${f}`)) continue; const v = readVehicle(k + f).J.vivo; if (v) return v.mostradores || []; } return []; });
if (MUTATED) { const k = today.findIndex(l => l.length); today[k] = today[k].slice(1); }
{ const r = []; NAMES.forEach((k, i) => { const t = STARTS[i + 1] - STARTS[i]; if (t !== today[i].length) r.push(`${k}: table ${t}, file ${today[i].length}`); });
  report('PROVED', 'V1', !r.length, `the ${NAMES.length} vehicles have in MOSTRADORES the same number of gauges as today's .perto.bin`, r); }
{ const r = []; NAMES.forEach((k, i) => today[i].forEach((m, v) => { const w = M[STARTS[i] + v]; if (!w || w[0] !== typeOf(m)) r.push(`${k} ${v}: ${m.t} reads style ${w?.[0]}`); }));
  report('PROVED', 'V2', !r.length, 'each gauge in the file reads a line of its own style in MOSTRADORES', r); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
