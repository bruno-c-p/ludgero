import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { changesLoading, dependencies, groups, meaningful, select } from './affected.mjs';

const ROOT = path.resolve(import.meta.dirname, '..'), kept = new Map();
const read = f => { if (!kept.has(f)) { let s = null; try { s = fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { } kept.set(f, s); } return kept.get(f); };
const TESTS = JSON.parse(execFileSync(process.execPath, ['tests/roda.mjs', '--json'], { cwd: ROOT, encoding: 'utf8' }));
const names = (...changed) => [...select(changed, TESTS, read).keys()].map(t => t.nome), everything = TESTS.map(t => t.nome);

test('a file that no rule knows selects everything', () => assert.deepEqual(names('new-folder/thing.js'), everything));

test('the selector, the runner, CI and the shared property helpers select everything', () => {
  for (const f of ['tests/affected.mjs', 'tests/roda.mjs', '.github/workflows/testes.yml', 'tests/propriedades/base.mjs', 'tests/propriedades/new_helper.mjs']) assert.deepEqual(names('README.md', f), everything, f);
});

test('documentation, proofs and experiments select nothing', () => assert.deepEqual(names('README.md', 'blood/README.md', 'docs/english-migration.md', 'provas/run.mjs', 'experiments/webgpu/replay.mjs', 'pipeline/actions.py'), []));

test('any Blood change selects every test that runs the engine', () => {
  const picked = names('blood/jogo/queda.blood'), left = TESTS.filter(t => !picked.includes(t.nome) && !t.nome.startsWith('executor'));
  for (const t of left) assert.doesNotMatch(read(t.arquivo), /playwright|abreJogo|cidade\.mjs|pista\.mjs|jogo\.wasm/, t.nome);
  assert.ok(left.length);
});

test('a build script selects what depends on the file it builds', () => {
  const built = names('pipeline/blood/compila.sh', 'pipeline/blood/contract.mjs'); for (const n of names('blood/jogo/queda.blood')) assert.ok(built.includes(n), n);
});

test('every test is selected by its own file and by each file it imports', () => {
  const files = new Map(TESTS.map(t => [t, dependencies(t, read).filter(f => typeof f === 'string' && fs.statSync(path.join(ROOT, f), { throwIfNoEntry: false })?.isFile())]));
  const picked = select(new Set([...files.values()].flat()), TESTS, read);
  for (const [t, l] of files) for (const f of l) assert.ok(picked.get(t).some(why => why.startsWith(f)), `${f} does not select ${t.nome}`);
});

// Real failures: what each branch had changed when the test failed.
for (const [what, failed, ...changed] of [
  ['#342: the body slid on a friend\'s screen', 'propriedades: sobras', 'blood/jogo/queda.blood', 'game/blood/jogo.wasm'],
  ['wheel weight, before #358', 'propriedades: herdadas', 'blood/jogo/fisica.blood'],
  ['the world waits after a jump', 'propriedades: transito', 'blood/jogo/jogo.blood'],
  ['the world waits after a jump', 'roubo', 'blood/jogo/jogo.blood'],
  ['room code in the pause screen', 'roubo em sala', 'game/blood/sala.js', 'game/sala.css', 'game/js/menu.js'],
  ['explained options', 'destruição', 'game/blood/ajustes.js', 'game/menu.css'],
  ['English page modules', 'sessões no navegador', 'game/blood/telemetria.js', 'game/blood/ambiente.js'],
  ['programs linked without waiting', 'android', 'game/blood/aperta.js'],
]) test(`${what}: selects "${failed}"`, () => assert.ok(names(...changed).includes(failed)));

test('a page file with only new hashes is left out, unless nothing else explains it', () => {
  const old = f => `import './mapa.js?v=aaa111'; ${f}`, now = f => f.endsWith('mapa.js') ? 'changed' : `import './mapa.js?v=bbb222'; ${f}`;
  assert.deepEqual(meaningful(['game/blood/mapa.js', 'game/blood/sala.js'], old, now), ['game/blood/mapa.js']);
  assert.deepEqual(meaningful(['game/blood/sala.js', 'README.md'], old, now), ['game/blood/sala.js', 'README.md']);
});

test('the long startup runs for a change in what the engine asks for, and not in its comments', () => {
  const f = 'blood/jogo/cidade.blood', at = s => () => s;
  assert.equal(changesLoading([f], at('Pagina.pede(1)'), at('Pagina.pede(2)')), true); assert.equal(changesLoading([f], at('let a = 1'), at('let a = 2')), false); assert.equal(changesLoading([f], at('// Pagina.pede(1)'), at('// Pagina.pede(2)')), false);
});

test('port tests go in their own run, and no run reads as the full suite to ludgero-mini', () => {
  const all = groups(new Map(TESTS.map(t => [t, []])), true); assert.equal(all.flatMap(g => g.tests).length, TESTS.length);
  assert.ok(TESTS.filter(t => t.sala).every(t => all.find(g => g.title.startsWith('Room port')).tests.includes(t)));
  for (const g of all.filter(g => g.command[1] === 'tests/roda.mjs')) assert.doesNotMatch(g.command.join(' '), /roda\.mjs(?!\s+(?!--)[^\s;&|<>])/);
});

test('the runner repeats a test when a file it imports changes', () => {
  const always = read('servidor/published.txt').trim().split('\n'); // in the key of every result
  for (const t of TESTS) for (const f of dependencies({ ...t, usa: [], sala: false }, read)) if (/^(tests|pipeline)\/.*\.mjs$/.test(f) && !/^pipeline\/blood\/(contract|protocol|versao|pacotes)\.mjs$/.test(f)) assert.ok([t.arquivo, ...(t.usa ?? []), ...always].some(d => f === d || f.startsWith(d + '/')), `${t.nome}: ${f}`);
});
