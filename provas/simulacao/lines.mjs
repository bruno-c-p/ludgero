import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const FOLDER = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../blood/jogo');
const files = fs.readdirSync(FOLDER).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const source = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(FOLDER, f), 'utf8').split('\n')]));

const before = (f, i, n = 4) => source[f].slice(Math.max(0, i - n), i).join('\n');
const REASONS = [
  ['keeps pil', (_f, _i, t) => /\bpil: j\.mots\[\w+\]\.pil\b/.test(t)],
  ['drops it before', (f, i) => /larga_linha\(j\.mots\[\w+\]\.pil\.lin\)/.test(before(f, i))],
  ['expels before', (f, i) => /j\.expulsa\(/.test(before(f, i))],
  ['Fusca put back', (f, _i, t) => f === 'vida.blood' && /mots\[j\.meu\] = Motorista \{ fixo: 1 \}/.test(t)],
  ['toma after expulsa', (f, i) => f === 'jogo.blood' && /fn Jogo\.toma/.test(source[f].slice(i - 10, i).join('\n'))],
  ['inside expulsa', (f, i, t) => f === 'povo.blood' && /pil\.tem = false/.test(t) && /fn Jogo\.expulsa/.test(source[f].slice(i - 8, i).join('\n'))],
];
const findings = [];
for (const f of files) source[f].forEach((t, i) => {
  if (!/mots\[[\w.()]+\] = Motorista \{|mots\[\w+\]\.pil\.tem = false/.test(t)) return;
  const r = REASONS.find(([, ok]) => ok(f, i, t));
  findings.push({ where: `${f}:${i + 1}`, reason: r ? r[0] : null, t: t.trim() });
});
const unexplained = findings.filter(a => !a.reason);
for (const a of findings) if (a.reason) console.error(`  ${a.where}: ${a.reason}`);
const expected = ['policia.blood', 'rede.blood'];
const found = unexplained.map(a => a.where), foundFiles = found.map(a => a.split(':')[0]);
const patrolCar = foundFiles.includes('policia.blood');
const verdict = patrolCar ? 'REFUTED' : 'PROVED';
console.log(`${verdict} SIM11 every Motorista swap drops or passes on the rider's row: ${findings.length} places, no reason at ${found.join(', ') || 'none'}; the patrol car going off duty (policia.blood) loses the row`);
const changed = verdict !== 'REFUTED' || foundFiles.join() !== expected.join();
if (changed) { console.error(`changed: expected REFUTED with ${expected.join(', ')}, got ${verdict} with ${found.join(', ')}`); process.exit(1); }
