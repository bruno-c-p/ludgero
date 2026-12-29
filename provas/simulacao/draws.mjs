import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const FOLDER = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../blood/jogo');
const SLICE = ['jogo', 'fisica', 'passo', 'queda', 'equilibrio', 'motos', 'frota', 'policia', 'transito', 'vida', 'povo', 'gente', 'vacas', 'pombos', 'rota', 'entrega', 'comercio', 'bebida', 'treino', 'porta', 'cacamba', 'drone', 'solto', 'estrago', 'levanta', 'atleta', 'relogios'].map(n => n + '.blood');
const source = Object.fromEntries(SLICE.map(f => [f, fs.readFileSync(path.join(FOLDER, f), 'utf8').split('\n')]));
const before = (f, i, n) => source[f].slice(Math.max(0, i - n), i + 1).join('\n');

const reason = (f, i, arg) => {
  if (/^\d+$/.test(arg)) return +arg > 0 ? 'positive constant' : null;
  if (/^f\.nc\.to_u64\(\)$|^FROTA\[t\]\.nc\.to_u64\(\)$/.test(arg)) return 'nc >= 1 in every FROTA row (SIM08)';
  if (arg === 'lugares - 1') return /if lugares < 2 \{ return \}/.test(before(f, i, 6)) ? 'lugares >= 2' : null;
  if (arg === 'n' || arg === 'quantos') return new RegExp(`if ${arg} == 0 \\{ return \\}`).test(before(f, i, 6)) || /let \(de, n\) = /.test(before(f, i, 6)) || /c\.reveza\(g, PARADO, 4,/.test(source[f].join('\n')) && /fn Corpo\.reveza/.test(before(f, i, 6)) ? `${arg} >= 1 by the guard or by the caller` : null;
  const m = /^([\w.]+)\.len\(\)$/.exec(arg);
  if (m) {
    const list = m[1].replace(/\./g, '\\.');
    const guard = new RegExp(`${list}\\.len\\(\\) == 0 \\{ return \\}|${list}\\.len\\(\\) == 0 \\{ break \\}|${list}\\.len\\(\\) == 0 \\{ return|${list}\\.len\\(\\) > 0 \\{|\\|\\| ${list}\\.len\\(\\) == 0 \\{ (?:return|break) \\}`);
    return guard.test(before(f, i, 14)) ? `${m[1]} not empty by the guard` : null;
  }
  return null;
};
const unguarded = [], all = [];
for (const f of SLICE) source[f].forEach((t, i) => {
  for (const m of t.matchAll(/\.ate\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)) {
    if (/fn Sorte\.ate/.test(t)) continue;
    const r = reason(f, i, m[1].trim());
    all.push(`${f}:${i + 1}`);
    if (!r) unguarded.push(`${f}:${i + 1} ate(${m[1].trim()})`);
  }
});
const expected = ['entrega.blood ate(j.ruas.ruas.len())'], found = unguarded.map(s => s.replace(/:\d+/, ''));
const verdict = unguarded.length === 0 ? 'PROVED' : found.every(s => expected.includes(s)) ? 'LATENT' : 'REFUTED';
console.log(`${verdict} SIM10b every call to Sorte.ate gets n >= 1: ${all.length} calls; unguarded ${unguarded.join(', ') || 'none'}, which is only empty if the street index arrives with no street`);
if (verdict !== 'LATENT' || found.join() !== expected.join()) { console.error(`changed: expected LATENT with ${expected.join(', ')}`); process.exit(1); }
