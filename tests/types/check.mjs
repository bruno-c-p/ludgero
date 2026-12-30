// Checks the types of the page and the server. A run fails only on errors that the base commit does not have, so there is no list of
// old errors to keep up to date. `--all` lists every error, `--base <commit>` compares with another commit.
import { execFileSync, spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { engineTypes } from './engine.mjs'; import { messageTypes } from '../../pipeline/blood/protocol.mjs'; import { protoModule } from '../../pipeline/blood/contract.mjs'; import { readoutsModule } from '../../pipeline/blood/readouts.mjs';

const HERE = import.meta.dirname, ROOT = path.resolve(HERE, '../..'), TSC = path.join(HERE, 'node_modules/typescript/bin/tsc');
const CODE = [':(glob)game/**/*.js', ':(glob)servidor/src/*.js', ':(glob)blood/jogo/*.blood', ':(glob)blood/placa/*.blood', 'game/blood/index.html'], PROJECTS = ['page', 'server'];
/** Finished files: no error at all is accepted in them, not even an old one. Add a file here when it reaches zero. */
export const CLEAN = ['game/blood/ponte.js', 'game/blood/rede.js', 'game/blood/sala.js', 'game/blood/ajustes.js', 'servidor/src/sala.js'];
/** "Implicitly any": a parameter without a type. Not counted, because the code has thousands and they are not mistakes. */
const UNTYPED = /^TS70\d\d$/;

const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 });
const copy = (file, text, dir) => { const f = path.join(dir, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

/** The compiler does not follow `?v=` nor the import map, so it reads a copy with plain addresses. Lines and columns before the address stay the same. */
export const plain = js => js.replace(/(['"][^'"?\s]+\.js)\?v=[0-9a-f]*(?=['"])/g, '$1');
/** What pipeline/blood/compila.sh builds and git does not keep. The check needs only the types, so it does not need a build. */
const BUILT = { 'game/js/proto.js': protoModule(ROOT), 'game/js/readouts.js': readoutsModule(ROOT), 'game/blood/somas.js': "export const WASM = '', CEDO = [''], CEDO_CELULAR = [''], CEDO_COMPUTADOR = [''];\n/** @type {Record<string, string>} */\nexport const SOMAS = {};" };
function moved(html, dir) {
  const map = JSON.parse(/<script type="importmap">(.*?)<\/script>/s.exec(html)?.[1] || '{"imports":{}}').imports;
  for (const [from, to] of Object.entries(map)) { const a = path.join('game/blood', from), b = path.join('game/blood', to.split('?')[0]); if (a !== b) copy(a, `export * from '${path.relative(path.dirname(a), b)}';`, dir); }
}

function prepare(rev, dir) {
  const files = (rev ? git('ls-tree', '-r', '--name-only', rev, 'game', 'servidor/src', 'blood/jogo', 'blood/placa') : git('ls-files', '-co', '--exclude-standard', '--', ...CODE)).split('\n')
    .filter(f => /^(game\/.*\.js|servidor\/src\/[^/]+\.js|blood\/(jogo|placa)\/[^/]+\.blood|game\/blood\/index\.html)$/.test(f) && (rev || fs.existsSync(path.join(ROOT, f))));
  const read = rev ? fromCommit(rev, files) : f => fs.readFileSync(path.join(ROOT, f), 'utf8'), blood = [], errors = [];
  for (const f of files) { const s = read(f); if (f.endsWith('.blood')) blood.push(s); else if (f.endsWith('.html')) moved(s, dir); else { copy(f, plain(s), dir); errors.push(...ignored(f, s)); } }
  for (const [f, text] of Object.entries(BUILT)) if (!files.includes(f)) copy(f, text, dir);
  copy('declarations/engine.d.ts', engineTypes(blood), dir); copy('declarations/messages.d.ts', messageTypes(), dir);
  for (const f of fs.readdirSync(path.join(HERE, 'declarations'))) fs.copyFileSync(path.join(HERE, 'declarations', f), path.join(dir, 'declarations', f));
  for (const f of ['tsconfig.json', ...PROJECTS.map(p => `tsconfig.${p}.json`)]) fs.copyFileSync(path.join(HERE, f), path.join(dir, f));
  fs.symlinkSync(path.join(HERE, 'node_modules'), path.join(dir, 'node_modules')); return errors;
}
function fromCommit(rev, files) {
  const out = execFileSync('git', ['cat-file', '--batch'], { cwd: ROOT, input: files.map(f => `${rev}:${f}\n`).join(''), maxBuffer: 1 << 28 }), text = new Map(); let at = 0;
  for (const f of files) { const end = out.indexOf(10, at), size = +out.toString('utf8', at, end).split(' ')[2]; text.set(f, out.toString('utf8', end + 1, end + 1 + size)); at = end + size + 2; }
  return f => text.get(f);
}

/** The compiler ignores, without a word, a type comment that follows another statement on the same line. */
export const ignored = (file, js) => js.split('\n').flatMap((l, i) => [...l.matchAll(/[;{}]\s*\/\*\*(?:(?!\*\/).)*@(?:type|param|returns|typedef)\b/g)].map(m => ({ file, line: i + 1, column: m.index + 1, code: 'JSDOC', message: 'This type comment is ignored, because it follows another statement on the same line. Start a new line, or put it right before the name: const /** @type {X} */ name.' })));

export function parse(output) {
  const errors = [];
  for (const l of output.split('\n')) { const m = /^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(l); if (m) errors.push({ file: m[1], line: +m[2], column: +m[3], code: m[4], message: m[5] }); else if (/^error TS/.test(l)) throw new Error(l); }
  return errors;
}
const compile = (dir, project) => new Promise((ok, fail) => {
  const p = spawn(process.execPath, [TSC, '-p', `tsconfig.${project}.json`, '--pretty', 'false'], { cwd: dir }); let out = '', bad = '';
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => bad += d); p.on('error', fail);
  p.on('close', code => { try { const l = parse(out); if (code && !l.length) throw new Error(`the compiler stopped: ${bad || out}`); ok(l); } catch (x) { fail(x); } });
});
async function errorsAt(rev) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-types-'));
  try { const comments = prepare(rev, dir), seen = new Map(); for (const e of [comments, ...await Promise.all(PROJECTS.map(p => compile(dir, p)))].flat()) seen.set(`${e.file}:${e.line}:${e.column}:${e.code}`, e); return [...seen.values()].filter(e => !UNTYPED.test(e.code)); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

/** Errors of `now` that `before` does not have. Lines move, so an error is the same when file, kind and message are; `renamed` maps new file names to old ones. */
export function added(now, before, renamed = new Map(), clean = CLEAN) {
  const key = (e, file) => [file, e.code, e.message].join('\n'), left = new Map(), result = [];
  for (const e of before) left.set(key(e, e.file), (left.get(key(e, e.file)) || 0) + 1);
  for (const e of now) { const k = key(e, renamed.get(e.file) || e.file), n = left.get(k) || 0; if (n && !clean.includes(e.file)) left.set(k, n - 1); else result.push(e); }
  return result;
}

async function main(args) {
  if (!fs.existsSync(TSC)) { console.log('Installing the type checker'); execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: HERE, stdio: 'inherit' }); }
  const show = l => { for (const e of l) console.log(`${e.file}:${e.line}:${e.column}: ${e.code} ${e.message}`); };
  if (args.includes('--all')) { const l = await errorsAt(); show(l); console.log(`${l.length} errors`); return 0; }
  const base = git('merge-base', args.includes('--base') ? args[args.indexOf('--base') + 1] : 'origin/main', 'HEAD').trim();
  const [now, before] = await Promise.all([errorsAt(), errorsAt(base)]);
  const renamed = new Map(git('diff', '--name-status', '--diff-filter=R', '-M', base, '--', 'game', 'servidor/src').split('\n').filter(Boolean).map(l => l.split('\t')).map(([, from, to]) => [to, from]));
  const fresh = added(now, before, renamed); show(fresh);
  console.log(fresh.length ? `\n${fresh.length} type errors to fix: new since ${base.slice(0, 8)}, or in a file that must have none.` : `Types: no new errors. ${now.length} old ones left, ${before.length} at ${base.slice(0, 8)}.`);
  return fresh.length ? 1 : 0;
}
if (process.argv[1] === import.meta.filename) process.exitCode = await main(process.argv.slice(2));
