import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..'), MAX_PARAMETERS = 9, MAX_DEPTH = 5;
export const KNOWN = {
  'catch-all': { 'jogo.Garra.dedo': 1, 'jogo.Gente.amassa': 1, 'jogo.movimenta': 1, 'jogo.Dono.numero': 1, 'jogo.Place.stay': 1, 'prova.passos': 1, 'prova.prova': 1 },
  parameters: { 'jogo.Ginga.passo': 11, 'jogo.telhado': 12, 'jogo.Bosque.escolhe': 10, 'jogo.escolhe_uma': 14, 'jogo.Pessoa.anda': 11, 'jogo.fios': 10, 'jogo.Search.run': 10, 'jogo.acha_borda': 10, 'jogo.marca': 10, 'jogo.ladrilha': 10, 'jogo.cano': 11, 'jogo.viga': 10, 'jogo.freia': 10, 'jogo.dirige': 14 },
  depth: { 'jogo.fios': 6, 'jogo.traz': 6, 'jogo.camera': 6, 'jogo.pilotos': 6, 'jogo.abre_oficina': 6, 'jogo.Jogo.ronda': 6, 'jogo.Pombos.no_ar': 6, 'jogo.movimenta': 7 },
};

const FUNCTION = /^(?:pub |priv )?fn ([\w.]+)(?:<[^>]*>)?\(/, MATCH = /^( *)(?:.*[^\w.])?match .+ \{$/;
function parameters(line) {
  let depth = 0, count = 0, empty = true;
  for (const c of line.slice(line.indexOf('(') + 1)) {
    if (c === ')' && !depth) break;
    if ('([{<'.includes(c)) depth++; else if (')]}>'.includes(c)) depth--; else if (c === ',' && !depth) count++;
    if (c !== ' ') empty = false;
  }
  return empty ? 0 : count + 1;
}
function hidesVariants(lines, start) {
  const indent = MATCH.exec(lines[start])[1], arm = `${indent}    `; let named = false;
  for (let i = start + 1; i < lines.length && !lines[i].startsWith(`${indent}}`); i++) {
    if (lines[i].startsWith(`${arm}.`)) named = true;
    if (named && /^_( if .*)? =>/.test(lines[i].slice(arm.length)) && lines[i].startsWith(arm)) return i;
  }
  return -1;
}
export function measure(source) {
  const found = [], lines = source.replace(/r"[^"]*"/g, text => text.replace(/[^\n]/g, '')).split('\n'); let name = '', space = '', deepest = null;
  const close = () => { if (deepest) found.push({ rule: 'depth', ...deepest }); deepest = null; };
  lines.forEach((text, i) => {
    const declared = FUNCTION.exec(text); if (/^\S/.test(text) && text !== '}') { close(); name = ''; }
    if (text.startsWith('namespace ')) space = text.slice(10).trim();
    if (declared) { name = `${space}.${declared[1]}`; found.push({ rule: 'parameters', name, line: i + 1, value: parameters(text) }); }
    if (!name) return;
    const depth = text.trim() ? (text.length - text.trimStart().length) / 4 | 0 : 0; if (depth > (deepest?.value ?? 0)) deepest = { name, line: i + 1, value: depth };
    const hidden = MATCH.test(text) ? hidesVariants(lines, i) : -1; if (hidden >= 0) found.push({ rule: 'catch-all', name, line: hidden + 1, value: 1 });
  });
  close(); return found;
}

const LIMIT = { 'catch-all': 0, parameters: MAX_PARAMETERS, depth: MAX_DEPTH };
const SAYS = {
  'catch-all': () => 'this match names variants of an enum and hides the rest behind _. Name them all, so a new variant stops the build here.',
  parameters: ({ value }) => `${value} parameters, the limit is ${MAX_PARAMETERS}. Pass a struct, or split the function.`,
  depth: ({ value }) => `nested ${value} levels deep, the limit is ${MAX_DEPTH}. Return early, or move the inside to a function.`,
};
export function shapeProblems(source, file, known = KNOWN) {
  const used = {};
  return measure(source).filter(({ rule, name, value }) => {
    if (rule === 'catch-all') { const n = used[name] = (used[name] ?? 0) + 1; return n > (known[rule][name] ?? 0); }
    return value > Math.max(LIMIT[rule], known[rule][name] ?? 0);
  }).map(f => `${file}:${f.line}: ${f.name}: ${SAYS[f.rule](f)}`);
}
export function allShapeProblems(rev) {
  const git = (...a) => spawnSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const files = (rev ? git('ls-tree', '-r', '--name-only', rev, 'blood') : git('ls-files', '--cached', '--others', '--exclude-standard', 'blood')).split('\n').filter(f => f.endsWith('.blood') && (rev || fs.existsSync(path.join(ROOT, f))));
  return files.flatMap(f => shapeProblems(rev ? git('show', `${rev}:${f}`) : fs.readFileSync(path.join(ROOT, f), 'utf8'), f));
}
