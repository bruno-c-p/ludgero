import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../..', import.meta.url)), git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const lines = s => s ? s.split('\n') : [], memo = new Map(), once = (k, f) => memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k));
const files = rev => once('ls ' + rev, () => new Set(lines(git('ls-tree', '-r', '--name-only', rev))));
const text = (rev, f) => once(rev + ':' + f, () => git('show', `${rev}:${f}`));
const matches = (rev, p) => { if (!p.includes('*')) return files(rev).has(p) ? [p] : []; const d = path.posix.dirname(p), r = new RegExp('^' + path.posix.basename(p).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$');
  return [...files(rev)].filter(f => path.posix.dirname(f) === d && r.test(path.posix.basename(f))); };
const IMPORT = /(?:^|[;\s])(?:import|export)\s[^;'"`]*?from\s*['"](\.[^'"]+)['"]|(?:^|[;\s])import\s*\(?\s*['"](\.[^'"]+)['"]/g;
const imports = (rev, f, seen = new Set()) => { if (seen.has(f) || !files(rev).has(f)) return seen; seen.add(f);
  if (/\.m?js$/.test(f)) for (const m of text(rev, f).matchAll(IMPORT)) imports(rev, path.posix.join(path.posix.dirname(f), m[1] || m[2]), seen); return seen; };
const findModule = (rev, u) => ['pipeline/gerador', 'game'].map(r => r + u).find(f => files(rev).has(f));
export const inputs = (T, rev, name) => { const g = T.generators[name];
  return new Set([...imports(rev, 'pipeline/blood/' + name), ...[...(g.reads || []), ...Object.keys(g.targets || {})].flatMap(p => matches(rev, p)), ...(g.page || []).map(u => findModule(rev, u)).filter(Boolean)]); };

export function checkTable(T, rev) {
  const e = [], scripts = [...files(rev)].filter(f => /^pipeline\/blood\/[^/]+\.(mjs|py)$/.test(f)).map(f => path.posix.basename(f));
  for (const f of scripts) if (!T.generators[f] && !T.excluded[f]) e.push(`pipeline/blood/${f} is not in pipeline/blood/origens.json. If it writes a file for the game, add it to "generators" with what it writes ("outputs", the main one first), the command that rebuilds it ("rebuild") and what it reads besides imports with a fixed path ("reads" for files, "page" for old game modules it uses in the browser). If it writes nothing, add it to "excluded" with the reason.`);
  for (const [name, g] of Object.entries(T.generators)) {
    if (!scripts.includes(name)) e.push(`origens.json names ${name}, which does not exist in pipeline/blood.`);
    for (const p of [...g.outputs, ...(g.reads || []), ...Object.entries(g.targets || {}).flat()]) if (!matches(rev, p).length) e.push(`${name}: could not find ${p}. If it was renamed or removed, update pipeline/blood/origens.json.`);
    for (const u of g.page || []) if (!findModule(rev, u)) e.push(`${name}: could not find ${u} in pipeline/gerador or game. If it was renamed or removed, update "page" in pipeline/blood/origens.json.`);
  }
  return e;
}

export function judge(T, base, head) {
  const changed = new Set(lines(git('diff', '--name-only', '--no-renames', `${base}...${head}`))), e = [], ok = new Map();
  for (const m of git('log', '--format=%B', `${base}..${head}`).matchAll(/^Gerado-ok:[ \t]*([^:\s]*)[ \t]*:?[ \t]*(.*)$/gm)) {
    if (!T.generators[m[1]]) e.push(`"Gerado-ok: ${m[1]}" names a generator that is not in origens.json. The known ones: ${Object.keys(T.generators).join(', ')}.`);
    else if (!m[2].trim()) e.push(`"Gerado-ok: ${m[1]}" needs a reason: Gerado-ok: ${m[1]}: <why the output does not need to change>.`);
    else ok.set(m[1], m[2].trim());
  }
  for (const [name, g] of Object.entries(T.generators)) {
    if (ok.has(name)) continue;
    const targets = Object.entries(g.targets || {}), missing = new Map();
    for (const f of inputs(T, head, name)) if (changed.has(f)) { const s = (targets.find(([p]) => matches(head, p).includes(f)) || [, g.outputs[0]])[1], l = matches(head, s);
      if (l.length && !l.some(x => changed.has(x))) missing.set(s, [...(missing.get(s) || []), f]); }
    for (const [s, reads] of missing) e.push(`${s} was not rebuilt, but what ${name} reads for it changed:\n${reads.slice(0, 8).map(f => '  ' + f).join('\n')}${reads.length > 8 ? `\n  and ${reads.length - 8}` : ''}\n  rebuild: ${g.rebuild}${g.warning ? `\n  warning: ${g.warning}` : ''}\n  if the change does not affect the output, or rebuilding gave the same file, add this line to a commit in this PR\n    Gerado-ok: ${name}: <why>`);
  }
  return e;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const T = JSON.parse(text('HEAD', 'pipeline/blood/origens.json')), [base] = process.argv.slice(2), e = checkTable(T, 'HEAD');
  if (base) e.push(...judge(T, base, 'HEAD'));
  if (e.length) { console.error(e.join('\n\n') + '\n\nNot detected: a change only in an old game module that the generator does not name in "page" (the rest of what the page loads), or in a file those modules download that is not in "reads".'); process.exit(1); }
  console.log(base ? `origens: no generated file is stale in ${base}...HEAD` : `origens: the table matches ${Object.keys(T.generators).length} generators`);
}
