import { spawnSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url'; import { allProblems } from './comments.mjs';

const DECORATION = ['beira', 'bosque', 'capim', 'cidade', 'noite', 'sujeira'];
const GROUND_READS = { atleta: 1, drone: 2, jogo: 4, pombos: 5, povo: 1, relato: 2, treino: 1, vacas: 3, vida: 1 };

const BANNED = [
  ['@ts-(ignore|nocheck|expect-error)|(eslint|oxlint|biome)-(disable|ignore)', 'fix the code instead of silencing the checker.'],
  ['(^|[^.[:alnum:]_$])(eval|new Function)[(]', 'code built from text hides its callers and cannot be checked.'],
  ['(^|[;{}[:space:]])(debugger;|var [[:alnum:]_$]+( =|;|,))', 'no debugger, and const or let instead of var.'],
  ["export [*] from", 'name what the module exports, so a search finds it.'],
];

const STARTUP = ['abertura', 'rede_ruim'];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [commit, base] = process.argv.slice(2);
const READ = /(^|[^\w.])(j\.)?m\.(altura|chao)\(/;

function search(pattern, rev, files) {
  const r = spawnSync('git', ['grep', '-n', '-I', ...(rev ? [] : ['--untracked']), ...pattern, ...(rev ? [rev] : []), '--', files], { cwd: ROOT, encoding: 'utf8' });
  if (r.status > 1) { console.log(r.stderr.trim()); process.exit(2); }
  return r.stdout.split('\n').filter(Boolean).map(l => { const [file, line, ...t] = (rev ? l.slice(rev.length + 1) : l).split(':'); return { file, line, text: t.join(':') }; });
}
function readsPerFile(rev) {
  const reads = {};
  for (const a of search(['-E', '(altura|chao)\\('], rev, 'blood/jogo/*.blood')) {
    const name = path.basename(a.file, '.blood'), m = a.text.match(READ);
    if (!m || a.text.slice(0, m.index).includes('//') || name === 'mundo' || DECORATION.includes(name)) continue;
    (reads[name] ??= []).push(a);
  }
  return reads;
}

const errors = [], current = readsPerFile(commit);
const limits = base ? Object.fromEntries(Object.entries(readsPerFile(base)).map(([n, l]) => [n, l.length])) : GROUND_READS;
for (const name of new Set([...Object.keys(current), ...Object.keys(limits)])) {
  const l = current[name] ?? [], n = limits[name] ?? 0;
  if (l.length > n) {
    errors.push(`blood/jogo/${name}.blood: ${l.length} reads of m.altura/m.chao, the count in GROUND_READS is ${n}. To place or move things use Mundo.pisa(x, z, y), which sees bridges and gaps: y is the height of whoever steps there plus some slack (p.y + 0.8, c.y + 0.7), or ALTO for the upper floor. Raw read on purpose, or renamed file: change GROUND_READS in tests/regras.mjs, with the reason. If it only draws, put the file in DECORATION.`);
    for (const a of l) errors.push(`  ${a.file}:${a.line}: ${a.text.trim().slice(0, 120)}`);
  } else if (l.length < n && !base) errors.push(`blood/jogo/${name}.blood: ${l.length} reads of m.altura/m.chao, the count in GROUND_READS is ${n}. Lower it to ${l.length} in tests/regras.mjs, so no slack is left.`);
}
for (const a of search(['-F', 'pow(1.-max('], commit, 'blood/*.blood'))
  errors.push(`${a.file}:${a.line}: pow(1.-max(...),n) can give an invalid value; use pow(clamp(1.-...,0.,1.),n).`);

const testsMatching = p => search(p, commit, 'tests/blood/*.mjs').filter(a => !STARTUP.includes(path.basename(a.file, '.mjs'))), waiting = new Set(testsMatching(['-F', 'T.pronto(']).map(a => a.file));
for (const a of testsMatching(['-E', 'while ?\\(.*(T\\.n\\((9|T\\.GAME\\.phase)\\)|window\\.READY)'])) errors.push(`${a.file}:${a.line}: waits for startup on its own; use await T.pronto(), which knows everything still missing.`);
for (const f of new Set(testsMatching(['-F', '?teste']).map(a => a.file))) if (!waiting.has(f)) errors.push(`${f}: opens the game with ?teste and does not wait until it is ready; call await T.pronto() before touching it.`);
for (const [pattern, why] of BANNED) for (const dir of ['game/*.js', 'servidor/src/*.js']) for (const a of search(['-E', pattern], commit, dir)) errors.push(`${a.file}:${a.line}: ${why}`);
errors.push(...allProblems(commit));

console.log(errors.length ? errors.join('\n') : 'Rules: nothing found.');
process.exit(errors.length ? 1 : 0);
