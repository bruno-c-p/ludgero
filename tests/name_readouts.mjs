import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { readouts } from '../pipeline/blood/readouts.mjs';
// Replaces the numbers of the readouts with their names: g.n(48) becomes g.n(GAME.nearVehicle). Safe to run again:
//   node tests/name_readouts.mjs            every file of the page and of the tests
//   node tests/name_readouts.mjs --confere  writes nothing and counts the numbers that are left
// A branch from before the names merges main in two steps, because what the commit of the names did to these files is only the output of this script:
//   git fetch origin; X=$(git log --diff-filter=A --format=%H origin/main -- tests/name_readouts.mjs)
//   git merge $X^      as always
//   git merge $X       and, if it conflicts: git diff --name-only --diff-filter=U -- tests 'game/blood/*.js' | xargs git checkout --ours --
//   resolve blood/jogo, if it conflicts: the arms of this branch need names too
//   node tests/name_readouts.mjs; pipeline/blood/compila.sh; git add -A; git commit
// Code that runs in the browser (tests/blood) takes the names from window.T. The rest imports them.
const ROOT = path.resolve(import.meta.dirname, '..'), CHECK = process.argv.includes('--confere'), MODULE = 'game/js/readouts.js';
// quadros/pagina.js also measures commits from before readouts.js existed
const SKIP = ['game/blood/oficina.js', 'tests/quadros/pagina.js', 'tests/name_readouts.mjs', 'tests/readouts.test.mjs'];
const FUNCTIONS = { n: 'GAME', jogo_numero: 'GAME', V: 'VEHICLE', jogo_veiculo: 'VEHICLE', A: 'PERSON', G: 'PERSON', jogo_alguem: 'PERSON' };
// helpers that pass their argument on, and lists of numbers
const HELPERS = { 'tests/propriedades/herdadas.test.mjs': { todos: 'GAME' }, 'tests/propriedades/parkour.test.mjs': { ve: 'PERSON' }, 'tests/blood/academia.mjs': { amigo: 'PERSON' } };
const LISTS = { 'tests/propriedades/abertura.test.mjs': { NUMEROS: 'GAME', DO_CARRO: 'VEHICLE', DA_PESSOA: 'PERSON' } };
const HOOK = 'get lojas() { return lojas; }, ', HOOK_NAMES = 'GAME, VEHICLE, PERSON, ';
const TABLES = readouts(f => fs.readFileSync(path.join(ROOT, f), 'utf8')), byNumber = Object.fromEntries(Object.entries(TABLES).map(([t, { names }]) => [t, new Map([...names].map(([name, { k }]) => [k, name]))]));

function lastArgument(s, from) {
  let depth = 1, start = from;
  for (let i = from; i < s.length; i++) { if ('([{'.includes(s[i])) depth++; else if (')]}'.includes(s[i])) { if (!--depth) return [start, i]; } else if (s[i] === ',' && depth === 1) start = i + 1; }
  return [from, from];
}
function rename(file, s) {
  const functions = { ...FUNCTIONS, ...HELPERS[file] }, spots = [], unknown = [], used = new Set(), any = Object.keys(functions).join('|');
  const take = (from, to, table, page) => { for (const m of s.slice(from, to).matchAll(/\d+/g)) spots.push([from + m.index, m[0], table, page]); };
  const inPage = (prefix, f) => file.startsWith('tests/blood/') && (prefix.includes('T.') || /^[VAG]$/.test(f));
  for (const m of s.matchAll(RegExp(`(?<![\\w$.])((?:\\w+\\.)*)(${any})\\(`, 'g'))) { const [a, b] = lastArgument(s, m.index + m[0].length); if (/^\s*\d+\s*$/.test(s.slice(a, b))) take(a, b, functions[m[2]], inPage(m[1], m[2])); }
  // [0, 1, 2].map(k => V(i, k)) and [20, 21].map(n)
  for (const m of s.matchAll(RegExp(`(\\[\\d+(?:, ?\\d+)*\\])\\.\\w+\\((?:n\\)|k => [^;{}[\\]]*?\\b(${any})\\((?:[^()]*, ?)?k\\))`, 'g'))) take(m.index, m.index + m[1].length, functions[m[2] ?? 'n'], inPage('', m[2] ?? ''));
  for (const [list, table] of Object.entries(LISTS[file] ?? {})) { const m = RegExp(`\\b${list} = (\\[[\\d, ]+\\])`).exec(s); if (m) take(m.index + m[0].length - m[1].length, m.index + m[0].length, table, false); }
  let out = '', at = 0; for (const [i, digits, table, page] of spots.sort((a, b) => a[0] - b[0])) {
    const name = byNumber[table].get(+digits); if (!name) { unknown.push(`${file}:${s.slice(0, i).split('\n').length}: ${TABLES[table].export} ${digits} is not declared in Blood`); continue; }
    out += `${s.slice(at, i)}${page ? 'T.' : ''}${table}.${name}`; at = i + digits.length; if (!page) used.add(table);
  }
  out += s.slice(at);
  const back = out.replace(/(?:\bT\.)?\b(GAME|VEHICLE|PERSON)\.(\w+)/g, (_, t, name) => TABLES[t].names.get(name).k), before = s.replace(/(?:\bT\.)?\b(GAME|VEHICLE|PERSON)\.(\w+)/g, (_, t, name) => TABLES[t].names.get(name).k);
  if (back !== before) throw Error(`${file}: the names do not turn back into the same numbers`);
  if (file === 'game/blood/ponte.js') { if (!out.includes(HOOK)) throw Error(`${file}: window.T moved. Point to the new place`); if (!out.includes(HOOK + HOOK_NAMES)) out = out.replace(HOOK, HOOK + HOOK_NAMES); for (const t in TABLES) used.add(t); }
  return { text: imports(file, out, used), count: spots.length - unknown.length, unknown };
}
function imports(file, s, used) {
  const rel = path.posix.relative(path.posix.dirname(file), MODULE), now = RegExp(`^import \\{ ([\\w, ]+) \\} from '${rel.replaceAll('.', '\\.')}';\\n`, 'm'), old = now.exec(s)?.[1].split(', ') ?? [], names = Object.keys(TABLES).filter(t => used.has(t) || old.includes(t));
  if (names.length === old.length) return s;
  const line = `import { ${names.join(', ')} } from '${rel}';\n`; if (old.length) return s.replace(now, () => line);
  const first = Math.max(0, s.search(/^import /m)); return s.slice(0, first) + line + s.slice(first);
}

const files = execFileSync('git', ['ls-files', 'game/blood/*.js', 'tests'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => /\.m?js$/.test(f) && !SKIP.includes(f)), missing = []; let total = 0;
for (const f of files) {
  const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), r = rename(f, s); missing.push(...r.unknown); if (r.text === s) continue; total += r.count; console.log(`${f}: ${r.count}`); if (!CHECK) fs.writeFileSync(path.join(ROOT, f), r.text);
}
console.log(`${total} numbers ${CHECK ? 'left' : 'replaced'}`); if (missing.length) { console.log(missing.join('\n')); process.exitCode = 1; }
