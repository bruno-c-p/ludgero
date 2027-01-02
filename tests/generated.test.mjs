import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync, spawnSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { GENERATED, blank } from '../pipeline/blood/adopt.mjs';
const ROOT = path.resolve(import.meta.dirname, '..'), PAGE = 'game/blood/index.html', BRIDGE = 'game/blood/ponte.js';
const page = (hash, more = '') => `<script type="importmap">{"imports":{"../js/menu.js":"../js/menu.js?v=${hash}"}}</script>\n<!--pre--><link rel="modulepreload" href="rede.js?v=${hash}"><!--/pre-->\n<main></main>\n${more}<script src="ponte.js?v=${hash}"></script>\n`;
const bridge = (hash, first = '1', last = '1') => `import { a } from './rede.js?v=${hash}';\nconst first = ${first};\n\n\n\n\nconst last = ${last};\n`;

function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'generated-')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
  const run = (cmd, ...a) => spawnSync(cmd, a, { cwd: root, env, encoding: 'utf8' }), git = (...a) => { const r = run('git', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  const commit = files => { for (const [f, text] of Object.entries(files)) { const at = path.join(root, f); if (text === null) { fs.rmSync(at); continue; } fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); } git('add', '-A'); git('commit', '-qm', 'x'); };
  const read = f => fs.readFileSync(path.join(root, f), 'utf8'), adopt = () => run(process.execPath, path.join(ROOT, 'pipeline/blood/adopt.mjs'), 'main');
  const old = (hash, ...parts) => ({ [PAGE]: page(hash), [BRIDGE]: bridge(hash, ...parts), ...Object.fromEntries(GENERATED.map(f => [f, `${f} ${hash}\n`])) });
  git('init', '-q', '-b', 'main'); commit({ ...old('aaaaaaaaaaaa'), 'blood/jogo/a.blood': 'a\n' });
  const branch = (name, files) => { git('switch', '-qc', name, 'main'); commit(files); git('switch', '-q', 'main'); };
  branch('one', { ...old('bbbbbbbbbbbb', '2'), 'blood/jogo/one.blood': 'one\n' }); branch('two', { ...old('cccccccccccc', '1', '2'), 'blood/jogo/two.blood': 'two\n' });
  const migrate = more => commit({ ...Object.fromEntries(GENERATED.map(f => [f, null])), [PAGE]: blank(page('d')), [BRIDGE]: blank(bridge('d')), '.gitignore': GENERATED.map(f => `/${f}\n`).join(''), ...more });
  return { root, run, git, commit, read, adopt, old, migrate };
}

test('two pull requests conflicted before, and after adopting both merge without being touched again', t => {
  const { git, run, read, adopt, migrate } = project(t);
  git('switch', '-qc', 'before', 'one'); assert.equal(run('git', 'merge', '--no-gpg-sign', 'two').status, 1); git('merge', '--abort'); git('switch', '-q', 'main');
  migrate(); for (const b of ['one', 'two']) { git('switch', '-q', b); const r = adopt(); assert.equal(r.status, 0, r.stdout + r.stderr); }
  git('switch', '-q', 'main'); git('merge', '-q', 'one'); git('merge', '-q', '--no-edit', '--no-gpg-sign', 'two');
  assert.equal(read(BRIDGE), blank(bridge('', '2', '2'))); assert.deepEqual(git('ls-files').split('\n').filter(f => GENERATED.includes(f)), []);
  git('switch', '-q', 'one'); assert.match(adopt().stdout, /Nothing to do/);
});

test('adopting leaves only the real conflicts, as an ordinary merge does', t => {
  const { git, read, adopt, commit, migrate } = project(t), main = blank(bridge('', '3')); migrate({ [BRIDGE]: main }); git('switch', '-q', 'one');
  const r = adopt(); assert.equal(r.status, 1, r.stderr); assert.match(r.stdout, /conflicts[^]*ponte\.js/); assert.doesNotMatch(r.stdout, /index\.html|jogo\.wasm/);
  assert.equal(git('diff', '--name-only', '--diff-filter=U'), BRIDGE); assert.match(read(BRIDGE), /<<<<<<<[^]*first = 2[^]*first = 3/);
  commit({ [BRIDGE]: main }); assert.equal(git('log', '-1', '--format=%P').split(' ').length, 2); assert.equal(git('merge-base', 'main', 'HEAD'), git('rev-parse', 'main'));
});

test('adopting refuses uncommitted changes and an old main', t => {
  const { root, git, adopt, migrate } = project(t); git('switch', '-q', 'one'); assert.equal(adopt().status, 2);
  git('switch', '-q', 'main'); migrate(); git('switch', '-q', 'one'); fs.appendFileSync(path.join(root, BRIDGE), 'mine\n'); const r = adopt(); assert.equal(r.status, 2); assert.match(r.stdout, /uncommitted/);
});

test('refuses a generated file and a filled-in hash in git', t => {
  const { root, run, commit } = project(t), check = () => run(process.execPath, 'tests/gerados.mjs');
  for (const f of ['tests/gerados.mjs', 'pipeline/blood/adopt.mjs']) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(root, f)); }
  const clean = { 'pipeline/blood/versao.mjs': '', [PAGE]: blank(page('a')), [BRIDGE]: blank(bridge('a')) };
  commit(clean); assert.match(check().stdout, /committed: .*jogo\.wasm/);
  commit(Object.fromEntries(GENERATED.map(f => [f, null]))); assert.equal(check().status, 0, check().stdout);
  commit({ [BRIDGE]: bridge('aaaaaaaaaaaa') }); let r = check(); assert.equal(r.status, 1); assert.match(r.stdout, /filled in: game\/blood\/ponte\.js/);
  commit({ [BRIDGE]: clean[BRIDGE], [PAGE]: page('') }); r = check(); assert.equal(r.status, 1); assert.match(r.stdout, /filled in: game\/blood\/index\.html/);
  commit({ [PAGE]: clean[PAGE], 'pipeline/blood/versao.mjs': 'process.exit(1)' }); assert.match(check().stdout, /git keeps is out of date/);
});

test('servidor/published.txt names every file the build runs or imports', () => {
  const listed = fs.readFileSync(path.join(ROOT, 'servidor/published.txt'), 'utf8').trim().split('\n'), seen = new Set(), dir = path.join(ROOT, 'pipeline/blood');
  const visit = f => { if (seen.has(f)) return; seen.add(f); for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/(?:from\s|new URL\()'(?:\.\/)?([\w.]+\.(?:mjs|json))'/g)) visit(m[1]); };
  visit('versao.mjs'); visit('built.mjs'); assert.ok(seen.has('packs.json') && seen.has('contract.mjs'));
  for (const f of seen) assert.ok(listed.includes('pipeline/blood/' + f), `${f} is missing`);
  for (const f of listed) assert.ok(execFileSync('git', ['ls-files', '--', f], { cwd: ROOT, encoding: 'utf8' }), `${f} does not exist`);
});

test('without jogo.wasm, the check still sees a kept file that versao.mjs would change', () => {
  const run = () => spawnSync(process.execPath, ['pipeline/blood/versao.mjs', '--confere', '--no-wasm'], { cwd: ROOT, encoding: 'utf8' }), file = path.join(ROOT, 'game/blood/painel.js'), text = fs.readFileSync(file, 'utf8');
  assert.equal(run().status, 0, run().stderr);
  try { fs.writeFileSync(file, text.replace('?v=', '?v=aaaaaaaaaaaa')); const r = run(); assert.equal(r.status, 1); assert.match(r.stderr, /Out of date: game\/blood\/painel\.js/); } finally { fs.writeFileSync(file, text); }
});

const REBUILD = 'cd blood/site && blood run, then commit what it changes', site = () => fs.readFileSync(path.join(ROOT, 'game/index.html'), 'utf8');

test('nobody edited the site by hand: it is what blood/site wrote last', () => {
  const sums = fs.readFileSync(path.join(ROOT, 'blood/pages/sums.txt'), 'utf8').trim().split('\n').map(l => l.split('  ')); assert.ok(sums.length >= 2);
  for (const [sum, file] of sums) assert.equal(createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'game', file))).digest('hex'), sum, `game/${file}: ${REBUILD}`);
});

test('the site only asks for files that exist, on its own address, and knows the size of each photo', () => {
  const html = site(), local = [...html.matchAll(/(?:src|href)="(?!https?:|#)([^"]+)"|url\(([^)]+)\)/g)].map(m => m[1] ?? m[2]), sets = [...html.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(', ').map(x => x.split(' ')));
  for (const f of [...local, ...sets.map(([f]) => f)]) assert.ok(fs.existsSync(path.join(ROOT, 'game', f)), `${f} does not exist`);
  assert.doesNotMatch(html, /(?:src|srcset|url\()=?"?https?:/); const width = f => fs.readFileSync(path.join(ROOT, 'game', f)).readUIntLE(24, 3) + 1;
  for (const [f, w] of sets) if (w) assert.equal(`${width(f)}w`, w, `${f}: ${REBUILD}`);
  for (const [, f, w] of html.matchAll(/<img src="([^"]+)"[^>]*? width="(\d+)"/g)) assert.equal(width(f), +w, `${f}: ${REBUILD}`);
});

test('the root still sends invites and old addresses to the game, and shows the site to everyone else', () => {
  const script = /<script>(.*?)<\/script>/.exec(site())[1];
  const goes = (search, hash = '') => { let to = null; new Function('location', script)({ search, hash, replace: u => { to = u; } }); return to; };
  for (const [search, hash] of [['?sala=praca-10', ''], ['?medir', ''], ['?utm_source=x&sala=praca-10', ''], ['', '#mudanca=%7B%7D'], ['?toque', '#a']]) assert.equal(goes(search, hash), `blood/${search}${hash}`);
  for (const [search, hash] of [['', ''], ['?fbclid=a1', ''], ['?utm_source=x&utm_medium=y', ''], ['', '#devices']]) assert.equal(goes(search, hash), null);
});
