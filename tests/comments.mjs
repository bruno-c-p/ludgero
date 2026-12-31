import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { isLabel } from '../pipeline/blood/readouts.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const LANGUAGES = {
  js: 'JavaScript', mjs: 'JavaScript', cjs: 'JavaScript', ts: 'TypeScript', blood: 'Blood', py: 'Python', sh: 'shell', css: 'CSS', html: 'HTML', jsonc: 'JSON with comments', wgsl: 'WGSL', glsl: 'GLSL',
  yml: 'configuration', yaml: 'configuration', toml: 'configuration', gitignore: 'configuration', gitattributes: 'configuration', _headers: 'configuration',
};
export const language = file => LANGUAGES[path.basename(file).split('.').pop()];

const NOT_OURS = [/^\.github\/workflows\//, /(^|\/)(vendor|node_modules)\//, /^pipeline\/simplifier\.mjs$/];
export const isOurs = file => !!language(file) && !NOT_OURS.some(r => r.test(file));

const TYPE_TAGS = ['type', 'param', 'returns', 'return', 'typedef', 'template', 'import', 'satisfies', 'callback', 'property', 'prop', 'this', 'overload', 'extends', 'implements', 'enum'];
const HAS_TYPE = new RegExp(`(^|[\\s*])@(${TYPE_TAGS.join('|')})\\b`);
const TYPE_CHECKED = /^(game\/.*\.(js|html)|servidor\/src\/[^/]+\.js)$/;
const DIRECTIVE = /^(#!|\/\/\s*@ts-(check|nocheck|expect-error)\b|\/\/\/\s*<reference\b|\/\*\s*@__(PURE|NO_SIDE_EFFECTS)__\s*\*\/|[/*#\s]*(eslint|oxlint|oxfmt|prettier|biome)-\w|#\s*-\*-\s*coding|#\s*(noqa|type:\s*ignore|shellcheck )|\/[/*][#@]\s*source(Mapping)?URL=)/;
const LICENCE = /©|\b[Cc]opyright\b|\blicen[cs]ed under\b|\bSPDX-|\bCC BY\b|\bCC0\b|\bApache-2\.0\b|\bMIT\b|\bobtained from\b/;
const PAGE_MARKER = /^<!--\/?pre-->$/;
const PRINTS_ITS_HEADER = ['tests/affected.mjs'];

const PROSE_IN_TYPES = { 'game/blood/ambiente.js': 1, 'game/blood/glremote.js': 1, 'game/blood/resolution.js': 1, 'game/js/menu.js': 1 };

export const EXCEPTIONS = {
  type: 'a JSDoc block with a type tag, which tests/types/check.mjs reads',
  label: 'the name of a readout in Blood, which pipeline/blood/readouts.mjs reads',
  marker: 'a mark that pipeline/blood/versao.mjs looks for in the page',
  usage: 'the header that a script prints as its own help',
  directive: 'an order to a tool: shebang, @ts-check, sourceMappingURL and the like',
  licence: 'a licence or the source of the data',
};

const REGEX_AFTER = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'do', 'else', 'instanceof', 'yield', 'await', 'default', 'extends']);
const lineEnd = (s, i) => { const n = s.indexOf('\n', i); return n < 0 ? s.length : n; };
const closing = (s, mark, i) => { const n = s.indexOf(mark, i); if (n < 0) throw Error(`no ${mark} after position ${i}`); return n + mark.length; };
const quoted = (s, i, q = s[i]) => { for (i++; i < s.length; i++) if (s[i] === '\\') i++; else if (s[i] === q) return i + 1; throw Error(`a string that opens with ${q} does not close`); };

function javascript(s) {
  const found = [], open = []; let i = 0, value = false, word = '';
  const template = () => { for (; i < s.length; i++) if (s[i] === '\\') i++; else if (s[i] === '`') { i++; value = true; return; } else if (s[i] === '$' && s[i + 1] === '{') { i += 2; open.push({ mark: '`' }); value = false; return; } throw Error('a template that does not close'); };
  if (s.startsWith('#!')) { i = lineEnd(s, 0); found.push([0, i]); }
  while (i < s.length) {
    const c = s[i], from = i;
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && s[i + 1] === '/') { i = lineEnd(s, i); found.push([from, i]); continue; }
    if (c === '/' && s[i + 1] === '*') { i = closing(s, '*/', i + 2); found.push([from, i]); continue; }
    if (c === '"' || c === "'") { i = quoted(s, i); value = true; word = ''; continue; }
    if (c === '`') { i++; template(); word = ''; continue; }
    if (/[\w$#\u0080-\uffff]/.test(c)) {
      const m = /^(?:\d[\w.]*|[\w$#\u0080-\uffff]+)/.exec(s.slice(i, i + 400))[0], property = /[^.]\.$|\?\.$/.test(s.slice(Math.max(0, i - 2), i));
      i += m.length; word = property ? '' : m; value = property || !REGEX_AFTER.has(m); continue;
    }
    if (c === '/' && !value) {
      let list = false; for (i++; s[i] !== '/' || list; i++) { if (s[i] === '\n' || i >= s.length) throw Error(`a regular expression that does not close at position ${from}`); if (s[i] === '\\') i++; else if (s[i] === '[') list = true; else if (s[i] === ']') list = false; }
      i++; while (/[a-z]/.test(s[i] ?? '')) i++; value = true; word = ''; continue;
    }
    i++;
    if (c === '(' || c === '[') { open.push({ mark: c, condition: c === '(' && ['if', 'while', 'for', 'with'].includes(word) }); value = false; }
    else if (c === '{') { open.push({ mark: c, object: !value && !/=>$|[;{}]$|^$/.test(s.slice(0, from).trimEnd().slice(-2)) && word !== 'else' && word !== 'do' }); value = false; }
    else if (c === ')' || c === ']') value = !open.pop()?.condition;
    else if (c === '}') { const o = open.pop(); if (o?.mark === '`') { template(); word = ''; continue; } value = !!o?.object; }
    else if ((c === '+' || c === '-') && s[i] === c) i++;
    else value = false;
    word = '';
  }
  return found;
}

function blood(s) {
  const found = []; let i = 0;
  while (i < s.length) {
    const from = i, raw = /^r(#*)"/.exec(s.slice(i, i + 8));
    if (s.startsWith('//', i)) { i = lineEnd(s, i); found.push([from, i]); }
    else if (s.startsWith('/*', i)) { i = closing(s, '*/', i + 2); found.push([from, i]); }
    else if (raw && !/\w/.test(s[i - 1] ?? '')) i = closing(s, '"' + raw[1], i + raw[0].length);
    else if (s[i] === '"') i = quoted(s, i);
    else if (s[i] === "'") { const m = /^'(?:\\(?:x[\da-f]+|u\{[\da-f]+\}|.)|[^'\\])'/iu.exec(s.slice(i, i + 14)); i += m ? m[0].length : 1; }
    else i++;
  }
  return found;
}

function python(s) {
  const found = []; let i = 0, depth = 0, start = true;
  if (s.startsWith('#!')) { i = lineEnd(s, 0); found.push([0, i]); }
  while (i < s.length) {
    const c = s[i], from = i, m = /^[rbfut]{0,2}("""|'''|"|')/i.exec(s.slice(i, i + 5));
    if (c === '#') { i = lineEnd(s, i); found.push([from, i]); continue; }
    if (m && !/\w/.test(s[i - 1] ?? '')) {
      for (i += m[0].length; !s.startsWith(m[1], i); i++) { if (i >= s.length) throw Error('a string that does not close'); if (s[i] === '\\') i++; } i += m[1].length;
      if (start && !depth && /^[^\S\n]*(;|#|\n|$)/.test(s.slice(i, i + 200))) { const tail = /^[^\S\n]*;[^\S\n]*/.exec(s.slice(i)); if (tail) i += tail[0].length; found.push([from, i]); } else start = false; continue;
    }
    if (c === '\\' && s[i + 1] === '\n') { i += 2; continue; }
    if (c === '\n') { if (!depth) start = true; } else if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--;
    if (c === ';' && !depth || c === ':' && !depth && /^\s*(def|class)\b/.test(s.slice(s.lastIndexOf('\n', i - 1) + 1, i))) start = true; else if (!/\s/.test(c)) start = false;
    i++;
  }
  return found;
}

function shell(s) {
  const found = [], here = []; let i = 0;
  while (i < s.length) {
    const c = s[i], from = i, h = /^<<(-?)\s*(['"\\]?)(\w+)/.exec(s.slice(i, i + 60));
    if (c === '\\') i += 2;
    else if (c === "'") i = closing(s, "'", i + 1);
    else if (c === '"') i = quoted(s, i);
    else if (h && s[i - 1] !== '<' && s[i + 2] !== '<') { here.push(h[3]); i += h[0].length; }
    else if (c === '\n' && here.length) { i++; for (const end of here.splice(0)) { let line; do { const n = lineEnd(s, i); line = s.slice(i, n).trim(); i = n + 1; } while (line !== end && i < s.length); } }
    else if (c === '#' && (!i || /[\s;&|(]/.test(s[i - 1]))) { i = lineEnd(s, i); found.push([from, i]); }
    else i++;
  }
  return found;
}

function braces(s, line = true) {
  const found = []; let i = 0;
  while (i < s.length) {
    const from = i;
    if (s.startsWith('/*', i)) { i = closing(s, '*/', i + 2); found.push([from, i]); }
    else if (line && s.startsWith('//', i)) { i = lineEnd(s, i); found.push([from, i]); }
    else if (s[i] === '"' || s[i] === "'") i = quoted(s, i);
    else if (!line && /^url\(\s*[^'"\s]/i.test(s.slice(i, i + 12))) i = closing(s, ')', i);
    else i++;
  }
  return found;
}

function html(s) {
  const found = []; let i = 0;
  while (i < s.length) {
    const from = i;
    if (s.startsWith('<!--', i)) { i = closing(s, '-->', i + 4); found.push([from, i]); continue; }
    const m = /^<(script|style)\b((?:"[^"]*"|'[^']*'|[^>"'])*)>/i.exec(s.slice(i, i + 2000)); if (!m) { i++; continue; }
    i += m[0].length; const end = s.toLowerCase().indexOf(`</${m[1].toLowerCase()}`, i), inside = s.slice(i, end), type = /\btype="?([^"\s>]+)/.exec(m[2])?.[1];
    const read = m[1].toLowerCase() === 'style' ? t => braces(t, false) : !type || /module|javascript/.test(type) ? javascript : () => [];
    for (const [a, b] of read(inside)) found.push([a + i, b + i]); i = end;
  }
  return found;
}

const wholeLines = s => [...s.matchAll(/^[^\S\n]*(#.*)$/gm)].map(m => [m.index + m[0].length - m[1].length, m.index + m[0].length]);
const READERS = { JavaScript: javascript, TypeScript: javascript, Blood: blood, Python: python, shell, CSS: s => braces(s, false), HTML: html, 'JSON with comments': braces, WGSL: braces, GLSL: braces, configuration: wholeLines };

function hasProse(block) {
  let depth = 0, rest = ''; for (const c of block.slice(3, -2).replace(/^\s*\*/gm, '')) { if (c === '{') depth++; if (!depth) rest += c; if (c === '}') depth--; }
  return !/^(\s*@((param|typedef|template|property|prop|callback)\s+(\[[^\]]*\]|[\w$.]+(\s*,\s*\w+)*)|import\s*(from\s*\S+)?|\w+)(?=\s|$))*\s*$/.test(rest);
}

export function comments(file, text) {
  const kind = language(file); if (!kind) return [];
  let found; try { found = READERS[kind](text); } catch (x) { throw Error(`${file}: ${x.message}`); }
  const header = PRINTS_ITS_HEADER.includes(file) ? text.indexOf('\nimport') : 0;
  let prose = PROSE_IN_TYPES[file] ?? 0;
  return found.map(([start, end]) => {
    const raw = text.slice(start, end), line = text.slice(0, start).split('\n').length, base = { start, end, line, text: raw, language: kind };
    const exception = raw.startsWith('/**') && HAS_TYPE.test(raw) && TYPE_CHECKED.test(file) ? 'type' : DIRECTIVE.test(raw) && (!raw.startsWith('#!') || !start) ? 'directive' : PAGE_MARKER.test(raw) ? 'marker' : end <= header ? 'usage' : kind === 'Blood' && isLabel(file, text, start) ? 'label' : LICENCE.test(raw) ? 'licence' : undefined;
    return { ...base, exception, prose: exception === 'type' && hasProse(raw) && prose-- <= 0 };
  });
}

export function strip(file, text) {
  for (const c of comments(file, text).filter(c => !c.exception).reverse()) {
    let { start, end } = c; const from = text.lastIndexOf('\n', start - 1) + 1, to = lineEnd(text, end), before = text.slice(from, start), after = text.slice(end, to);
    if (!before.trim() && !after.trim()) {
      start = from; end = Math.min(to + 1, text.length);
      if ((!start || /\n[^\S\n]*\n$/.test(text.slice(0, start))) && /^[^\S\n]*\n/.test(text.slice(end))) end = lineEnd(text, end) + 1;
      text = text.slice(0, start) + text.slice(end); continue;
    }
    if (!after.trim()) { while (/[^\S\n]/.test(text[start - 1] ?? '')) start--; end = to; text = text.slice(0, start) + text.slice(end); continue; }
    while (/[^\S\n]/.test(text[end] ?? '')) end++;
    const joined = /[^\s([{]$/.test(text.slice(0, start)) && !/^[)\]},;]/.test(text.slice(end)) ? ' ' : '';
    if (!joined && /^[)\]},;]/.test(text.slice(end))) while (/[^\S\n]/.test(text[start - 1] ?? '') && before.trim()) start--;
    text = text.slice(0, start) + (c.text.includes('\n') && before.trim() ? '\n' : joined) + text.slice(end);
  }
  return text;
}

const git = (args, options) => execFileSync('git', args, { cwd: ROOT, maxBuffer: 1 << 29, ...options });
export const sources = rev => [...new Set(git(rev ? ['ls-tree', '-r', '-z', '--name-only', rev] : ['ls-files', '-z', '--cached', '--others', '--exclude-standard']).toString().split('\0'))].filter(f => f && isOurs(f) && (rev || fs.existsSync(path.join(ROOT, f))));
function texts(rev) {
  const files = sources(rev); if (!rev) return files.map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]);
  const out = git(['cat-file', '--batch'], { input: files.map(f => `${rev}:${f}\n`).join('') }); let at = 0;
  return files.map(f => { const end = out.indexOf(10, at), size = +out.toString('utf8', at, end).split(' ')[2]; at = end + size + 2; return [f, out.toString('utf8', end + 1, end + 1 + size)]; });
}

export function problems(file, text) {
  let found; try { found = comments(file, text); } catch (x) { return [`${x.message}. tests/comments.mjs could not read the file`]; }
  return found.filter(c => !c.exception || c.prose).map(c => `${file}:${c.line}: ${c.exception ? 'prose in a type comment. Keep only the tags' : 'a comment. Remove it (node tests/comments.mjs --write <file>), and say it with a name, a test or docs/'}: ${c.text.replace(/\s+/g, ' ').slice(0, 80)}`);
}
export const allProblems = rev => texts(rev).flatMap(([file, text]) => problems(file, text));

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2), write = args.includes('--write'), named = args.filter(a => !a.startsWith('--')).map(f => path.relative(ROOT, path.resolve(f)));
  const count = {}; let changed = 0;
  for (const file of named.length ? named.filter(isOurs) : sources()) {
    const at = path.join(ROOT, file), text = fs.readFileSync(at, 'utf8');
    if (/^(<{7}|>{7}) /m.test(text)) { console.error(`${file}: has conflict markers. Take one side first`); process.exitCode = 2; continue; }
    for (const c of comments(file, text)) {
      if (c.prose) console.log(`${file}:${c.line}: a type comment with prose. Keep only the tags`);
      const row = count[c.language] ??= { removed: 0 }; row[c.exception ?? 'removed'] = (row[c.exception ?? 'removed'] ?? 0) + 1;
      if (args.includes('--list')) console.log(`${file}:${c.line}: ${c.exception ?? 'remove'}: ${c.text.replace(/\s*\n\s*/g, ' ')}`);
    }
    const clean = strip(file, text); if (clean === text) continue;
    changed++; if (write) fs.writeFileSync(at, clean);
  }
  console.table(count); console.log(`${changed} files ${write ? 'changed' : 'to change. --write changes them'}`);
}
