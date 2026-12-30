// Prints the tests that a change can affect, and why. With --run, runs them through ludgero-mini. CONTRIBUTING.md says when to use it.
//   node tests/affected.mjs --changed [base]      the worktree, new files included, against where it left base (origin/main)
//     --run            runs them in order and stops at the first group that fails
//     --head <commit>  looks at a commit instead of the worktree. Only prints
//     --json           prints the plan as JSON
//   node tests/affected.mjs --times <folder>...   rewrites affected.json from the results that roda.mjs recorded there
import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..'), TIMES = path.join(import.meta.dirname, 'affected.json');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });

// A change here can alter any result.
const EVERYTHING = [/^tests\/(affected|roda)\./, /^\.github\//, /^tests\/propriedades\/(?!.*\.test\.mjs$|defeitos\.tsv$)/];
// No test reads these, unless its own source names one. What pipeline/ makes lands in game/, as a change of its own.
const NOTHING = [/\.md$/, /^LICENSE$/, /^(docs|experiments|provas|pipeline|tests\/startup)\//, /^tests\/(regras|gerados|generated\.test)\.mjs$/];
const DATA = /^game\/.*\.(?!(js|css|html)$)[^./]+$/, CODE = /\.(js|mjs)$/;
// Built files, and what they are built from. A change there counts even when git does not keep the built file.
const STAMP = 'pipeline/blood/versao.mjs', KEPT = 'pipeline/blood/adopt.mjs', BUILT = { 'game/blood/jogo.wasm': ['blood/', 'pipeline/blood/compila.sh', 'pipeline/blood/built.mjs'], 'game/js/proto.js': ['blood/', 'pipeline/blood/contract.mjs', 'pipeline/blood/protocol.mjs', 'pipeline/blood/room_relay.json', STAMP], 'game/js/readouts.js': ['blood/jogo/jogo.blood', 'blood/jogo/entrega.blood', 'pipeline/blood/readouts.mjs', STAMP], 'game/blood/somas.js': ['game/', 'pipeline/blood/packs.mjs', STAMP, KEPT] };
// The only part of ponte.js that tests/propriedades/base.mjs uses.
const RULE = /pagina_pede: .*?busca\(u\)\.then\(b => \/(.+?)\/\.test\(u\)/, RULE_CHANGED = 'game/blood/ponte.js: pagina_pede';
// Folders that a test lists without naming them in full.
const LISTS = { 'propriedades: defeitos': ['tests/propriedades/'], 'propriedades: placa': ['game/'] };

/** The files that `files` import, themselves included. */
function imports(files, read) {
  const seen = new Set(files);
  for (const f of seen) if (CODE.test(f)) for (const [, u] of (read(f) ?? '').matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|new URL\(\s*)['"`](\.{1,2}\/[^'"`?$]+)/g)) seen.add(path.posix.join(path.posix.dirname(f), u));
  return [...seen];
}

/** What one test depends on: files, folders that end in "/", and patterns. */
export function dependencies(test, read) {
  if (test.nome.startsWith('executor')) return [test.arquivo, ...test.usa]; // the paths in these two are made-up cases
  const own = read(test.arquivo) ?? '', property = test.arquivo.startsWith('tests/propriedades/'), deps = new Set([test.arquivo, ...(property ? [] : test.usa ?? []), ...(LISTS[test.nome] ?? [])]);
  if (own.includes('playwright')) deps.add('game/').add('blood/');
  if (test.sala || /servidor/.test(own) && !property || test.arquivo.startsWith('servidor/')) for (const f of ['servidor/', ...imports(['servidor/src/index.js'], read)]) deps.add(f);
  const helper = f => property && EVERYTHING.some(r => r.test(f)), files = imports([test.arquivo], f => helper(f) ? '' : read(f)), shared = imports(files.filter(helper), read);
  // A test names what it reads in its own text: 'game/blood/sala.js', `game/blood/portas/${name}`
  const named = files.filter(f => !helper(f)).flatMap(f => [...(read(f) ?? '').matchAll(/['"`](?:\.{1,2}\/)*((?:game|blood|servidor|pipeline)(?:\/[\w./-]*|(?=['"`])))/g)].map(m => m[1].includes('/') ? m[1] : m[1] + '/'));
  if (property && (/abreJogo|\.blood\b/.test(own) || shared.filter(helper).length > 1)) for (const d of ['blood/', DATA, RULE_CHANGED]) deps.add(d);
  if (property && /abreSala/.test(own)) named.push('servidor/src/sala.js');
  for (const f of [...files, ...shared, ...imports(named.filter(f => CODE.test(f)), read), ...named]) deps.add(f);
  for (const [f, sources] of Object.entries(BUILT)) if ([...deps].some(d => reaches(d, f))) for (const s of sources) deps.add(s);
  return [...deps];
}
const reaches = (d, f) => d instanceof RegExp ? d.test(f) : d === f || f.startsWith(d) && !CODE.test(d);

/** Which tests a list of changed files can affect: a Map from the test to its reasons. */
export function select(changed, tests, read) {
  const picked = new Map(), pick = (t, why) => picked.has(t) ? picked.get(t).push(why) : picked.set(t, [why]);
  const deps = new Map(tests.map(t => [t, dependencies(t, read)]));
  for (const f of changed) {
    const everything = EVERYTHING.some(r => r.test(f)), hit = everything || f.endsWith('.md') ? [] : tests.filter(t => deps.get(t).some(d => reaches(d, f)));
    if (everything || !hit.length && f !== RULE_CHANGED && !NOTHING.some(r => r.test(f))) for (const t of tests) pick(t, everything ? `${f} can alter any test` : `${f} is not in the map`);
    else for (const t of hit) pick(t, f);
  }
  return picked;
}

const blank = s => s?.replace(/\?v=[0-9a-f]*/g, '').replace(/ [0-9a-f]{8}(?=[|"])|(?<=WASM = ')[0-9a-f]*/g, '');
/** The changed files that count. A page file where only the hashes of other files changed does not, as long as one of those is in the list too. */
export function meaningful(changed, before, after) {
  const only = new Set(changed.filter(f => /^game\/blood\/[\w.]+\.(js|css|html)$/.test(f) && before(f) != null && blank(before(f)) === blank(after(f))));
  const real = changed.filter(f => !only.has(f)); if (!real.some(f => /^(game|blood)\//.test(f))) return changed;
  const ponte = 'game/blood/ponte.js', rule = read => RULE.exec(read(ponte) ?? '')?.[1];
  return real.includes(ponte) && (!rule(after) || rule(before) !== rule(after)) ? [...real, RULE_CHANGED] : real;
}

/** Whether the long startup test has to run. roda.mjs decides it again where the tests run, by what already passed there. */
export function changesLoading(changed, before, after) {
  const requests = s => (s ?? '').split('\n').filter(l => !/^\s*\/\//.test(l) && /Pagina\.(pede|abre|fotos|cabe)|chegada|jogo_chegou|jogo_foto/.test(l)).map(l => l.trim()).join('\n');
  return changed.some(f => /^(game\/(blood\/(index\.html|(ponte|rede|ajudantes|aperta)\.js)|js\/aperto\.js)|blood\/jogo\/aperto\.blood|pipeline\/blood\/(startup_files|packs)\.json|tests\/blood\/abertura\.mjs)$/.test(f)
    || /^blood\/jogo\/[^/]+\.blood$/.test(f) && requests(before(f)) !== requests(after(f)));
}

const STARTUP = t => t.nome.startsWith('abertura'), PURE = /^tests\/(propriedades\/[\w-]+\.test|quadros\/teste|blood\/ambiente)\.mjs$/;
// ludgero-mini sends a run to the queue of port 8799 by the names in it, and "roubo" is part of "roubo em sala".
const PORT = t => t.sala || t.nome === 'roubo';
/** The runs, in order: seconds without a browser, then the browser, then the room port, then the long startup. */
export function groups(picked, longStartup) {
  const tests = [...picked.keys()], long = t => STARTUP(t) && longStartup, pure = tests.filter(t => PURE.test(t.arquivo)), rest = tests.filter(t => !pure.includes(t) && !long(t));
  const named = l => ['node', 'tests/roda.mjs', ...new Set(l.map(t => STARTUP(t) ? 'abertura' : t.nome)), '--exato']; // names first: ludgero-mini takes roda.mjs with no name after it for the full suite
  return [
    { title: 'Without a browser', tests: pure, command: ['node', '--test', ...pure.map(t => t.arquivo)] },
    { title: 'Browser', tests: rest.filter(t => !PORT(t)), command: named(rest.filter(t => !PORT(t))) },
    { title: 'Room port, one run at a time', tests: rest.filter(PORT), command: named(rest.filter(PORT)) },
    { title: 'Complete startup', tests: tests.filter(long), command: named(tests.filter(long)) },
  ].filter(g => g.tests.length);
}

/** Expected seconds of running, without the time in line. A test with no record counts as one minute. */
export function expected(tests, seconds) {
  const lanes = 3, cost = t => seconds[t.nome] ?? 60;
  return Math.max(...tests.map(cost), Math.round(tests.reduce((s, t) => s + cost(t) * Math.min(t.vagas, lanes), 0) / lanes));
}

function saveTimes(folders) {
  const runs = {}; for (const d of folders) for (const f of fs.readdirSync(d).filter(f => f.endsWith('.json'))) { const { teste, segundos } = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); if (teste) (runs[teste] ??= []).push(segundos); }
  const median = l => l.sort((a, b) => a - b)[l.length >> 1];
  fs.writeFileSync(TIMES, JSON.stringify(Object.fromEntries(Object.keys(runs).sort().map(k => [k, median(runs[k])])), null, 1) + '\n'); console.log(`${Object.keys(runs).length} tests`);
}

function main(args) {
  const value = o => { const v = args[args.indexOf(o) + 1]; return args.includes(o) && v && !v.startsWith('--') ? v : undefined; };
  if (args.includes('--times')) return saveTimes(args.slice(args.indexOf('--times') + 1));
  if (!args.includes('--changed')) { console.log(fs.readFileSync(import.meta.filename, 'utf8').split('\nimport')[0].replaceAll('// ', '')); process.exit(2); }
  const head = value('--head'), from = value('--changed') ?? 'origin/main', list = s => s.split('\0').filter(Boolean); git('rev-parse', '--verify', from);
  let base = null; try { base = git('merge-base', from, head ?? 'HEAD').trim(); } catch { }
  const changed = !base ? [`the history, which shares no commit with ${from},`] : head ? list(git('diff', '-z', '--name-only', '--no-renames', base, head)) : [...new Set([...list(git('diff', '-z', '--name-only', '--no-renames', base)), ...list(git('ls-files', '-z', '--others', '--exclude-standard'))])];
  const show = commit => { const kept = new Map(); return f => { if (!kept.has(f)) { let s = null; try { s = git('show', `${commit}:${f}`); } catch { } kept.set(f, s); } return kept.get(f); }; };
  const before = show(base), after = head ? show(head) : f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return null; } };
  const table = JSON.parse(execFileSync(process.execPath, ['tests/roda.mjs', '--json'], { cwd: ROOT, encoding: 'utf8' })).filter(t => !head || after(t.arquivo) != null);
  const real = meaningful(changed, before, after), long = changesLoading(real, before, after), tests = table.filter(t => !STARTUP(t) || t.nome.startsWith(long ? 'abertura completa' : 'abertura curta'));
  const picked = select(real, tests, after), seconds = JSON.parse(fs.readFileSync(TIMES, 'utf8')), plan = groups(picked, long).map(g => ({ ...g, seconds: expected(g.tests, seconds) }));
  if (args.includes('--json')) return console.log(JSON.stringify({ base, changed: changed.length, total: tests.length, groups: plan.map(g => ({ ...g, tests: g.tests.map(t => ({ name: t.nome, seconds: seconds[t.nome], why: picked.get(t) })) })) }, null, 1));

  const minutes = s => s < 60 ? `${s} s` : `${Math.round(s / 60)} min`, why = l => l.slice(0, 2).join(', ') + (l.length > 2 ? ` and ${l.length - 2} more` : '');
  console.log(`${changed.length} files changed since ${base?.slice(0, 8) ?? from}: ${picked.size} of ${tests.length} tests can be affected.`);
  const all = [...new Set([...picked.values()].flat())].filter(w => [...picked.values()].every(l => l.includes(w))); if (all.length) console.log(`All of them, because ${why(all)}.`);
  for (const g of plan) { console.log(`\n${g.title}, about ${minutes(g.seconds)}`); if (all.length) { console.log(`  ${g.tests.map(t => t.nome).join(', ')}`); continue; } for (const t of g.tests) console.log(`  ${t.nome} (${t.nome in seconds ? minutes(seconds[t.nome]) : 'no time recorded'}): ${why(picked.get(t))}`); }
  if (!plan.length) return console.log('Nothing to run.');
  console.log(`\nAbout ${minutes(plan.reduce((s, g) => s + g.seconds, 0))} of running, plus the time in line.`);
  if (!args.includes('--run') || head) return console.log('Add --run to run them.');
  const mini = spawnSync('which', ['ludgero-mini']).status === 0 ? ['ludgero-mini'] : [];
  for (const g of plan) {
    const [command, ...rest] = [...mini, ...g.command]; console.log(`\n${g.title}: ${[command, ...rest].join(' ')}`);
    const { status } = spawnSync(command, rest, { cwd: ROOT, stdio: 'inherit' }); if (status !== 0) { console.log(`\n${g.title} failed. What comes after it did not run.`); process.exit(status ?? 1); }
  }
}
if (process.argv[1] === import.meta.filename) main(process.argv.slice(2));
