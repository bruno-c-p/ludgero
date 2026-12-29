import fs from 'fs'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const { PLANTA } = await import(ROOT + 'pipeline/gerador/js/praca_planta.js');
const b = fs.readFileSync(ROOT + 'blood/jogo/praca_planta.blood', 'utf8');
const table = n => { const m = b.match(new RegExp(`const ${n}: \\[\\w+; (\\d+)\\] = \\[([^\\]]*)\\]`)); const l = m[2].split(',').map(Number); return { n: +m[1], l }; };
const OUTLINE = table('CONTORNO'), BEDS = table('CANTEIROS'), ENDS = table('FIM_CANTEIRO');
if (MUTATED) { OUTLINE.l[3] += 0.02; BEDS.l[500] -= 0.02; ENDS.l[4] += 2; }
const res = [], report = (expected, id, ok, claim, r = []) => res.push({ expected, id, v: ok ? 'PROVED' : 'REFUTED', claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });
const compare = (a, q, name) => { const r = []; if (a.length !== q.length) r.push(`${name}: ${a.length} numbers, the plan has ${q.length}`); else a.forEach((x, i) => { if (Math.abs(x - q[i]) > 0.005 + 1e-9) r.push(`${name}[${i}] ${x} != ${q[i]}`); }); return r; };

{ const r = [['CONTORNO', OUTLINE], ['CANTEIROS', BEDS], ['FIM_CANTEIRO', ENDS]].filter(([, t]) => t.n !== t.l.length).map(([n]) => n); report('PROVED', 'P0', !r.length, 'each table in praca_planta.blood has the size it declares', r); }
report('PROVED', 'P1', !compare(OUTLINE.l, PLANTA.ladrilho[0][0], 'CONTORNO').length, 'CONTORNO is the outer ring of PLANTA.ladrilho, rounded to 0.01 m', compare(OUTLINE.l, PLANTA.ladrilho[0][0], 'CONTORNO'));
{ const q = PLANTA.verde.flatMap(p => p[0]); const r = compare(BEDS.l, q, 'CANTEIROS'); report('PROVED', 'P2', !r.length, `CANTEIROS are the ${PLANTA.verde.length} outer rings of PLANTA.verde, in order, to 0.01 m`, r); }
{ let s = 0; const q = PLANTA.verde.map(p => s += p[0].length), r = compare(ENDS.l, q, 'FIM_CANTEIRO'); if (ENDS.l.at(-1) !== BEDS.l.length) r.push('the last end is not the size of CANTEIROS'); report('PROVED', 'P3', !r.length, 'FIM_CANTEIRO is the running sum of the rings and ends at the size of CANTEIROS', r); }
{ const holes = PLANTA.verde.map((p, i) => p.length > 1 ? i : -1).filter(i => i >= 0); res.push({ expected: 'OPEN', id: 'P4', v: holes.length ? 'OPEN' : 'PROVED', claim: holes.length ? `flower beds ${holes.join(', ')} of the plan have a hole, and the copy takes only the outer ring: in Blood the hole is painted as flower bed` : 'no flower bed in the plan has a hole' }); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
