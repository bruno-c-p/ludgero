// Just enough GLSL ES 3.00 to rewrite the game's shaders: preprocessor, tokens and top-level declarations.
// It covers what the game uses. Anything else throws instead of producing a wrong shader.
const TOKEN = /\/\/[^\n]*|\/\*[^]*?\*\/|[A-Za-z_]\w*|(?:0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)[uUfF]?|<<=|>>=|\+\+|--|<=|>=|==|!=|&&|\|\||\^\^|<<|>>|[-+*/%&|^]=|[^\s\w]/g;
const isName = t => t !== undefined && /^[A-Za-z_]/.test(t);

export const tokenize = text => (text.match(TOKEN) || []).filter(t => !t.startsWith('//') && !t.startsWith('/*'));

/** Index of the token that closes the bracket at `open`. */
export function closing(tokens, open) {
  let depth = 0;
  for (let i = open; i < tokens.length; i++) {
    if ('([{'.includes(tokens[i])) depth++;
    else if (')]}'.includes(tokens[i]) && !--depth) return i;
  }
  throw new Error(`unbalanced ${tokens[open]} near ${tokens.slice(open, open + 12).join(' ')}`);
}

/** Splits at commas that are not inside brackets. */
export function splitCommas(tokens) {
  const parts = [[]];
  let depth = 0;
  for (const t of tokens) {
    if ('([{'.includes(t)) depth++;
    else if (')]}'.includes(t)) depth--;
    if (t === ',' && !depth) parts.push([]);
    else parts.at(-1).push(t);
  }
  return parts.length === 1 && !parts[0].length ? [] : parts;
}

function expand(tokens, macros, hidden = new Set()) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const name = tokens[i], macro = isName(name) && !hidden.has(name) && macros.get(name);
    if (!macro || macro.params && tokens[i + 1] !== '(') { out.push(name); continue; }
    let body = macro.body;
    if (macro.params) {
      const end = closing(tokens, i + 1), args = splitCommas(tokens.slice(i + 2, end)).map(a => expand(a, macros, hidden));
      body = body.flatMap(t => macro.params.includes(t) ? args[macro.params.indexOf(t)] ?? [] : [t]);
      i = end;
    }
    out.push(...expand(body, macros, new Set([...hidden, name])));
  }
  return out;
}

function condition(text, macros) {
  const defined = text.replace(/defined\s*(?:\(\s*(\w+)\s*\)|(\w+))/g, (_, a, b) => macros.has(a || b) ? '1' : '0');
  const tokens = expand(tokenize(defined), macros).map(t => isName(t) ? '0' : t);
  if (!tokens.every(t => /^(\d+|[()!<>+\-*/%]|&&|\|\||[=!<>]=)$/.test(t))) throw new Error(`unsupported #if ${text}`);
  return !!Function(`return (${tokens.join(' ')});`)();
}

/** Runs the preprocessor and returns the live tokens. */
export function preprocess(source) {
  const macros = new Map([['GL_ES', { body: ['1'] }], ['__VERSION__', { body: ['300'] }]]), blocks = [], out = [];
  const live = () => blocks.every(b => b.live);
  let pending = [];
  const flush = () => { out.push(...expand(pending, macros)); pending = []; };
  for (const line of source.replace(/\\\r?\n/g, ' ').replace(/\/\*[^]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).split('\n')) {
    const directive = /^\s*#\s*(\w+)\s*(.*?)\s*(?:\/\/.*)?$/.exec(line);
    if (!directive) { if (live()) pending.push(...tokenize(line)); continue; }
    flush();
    const [, kind, rest] = directive, outer = blocks.slice(0, -1).every(b => b.live), top = blocks.at(-1);
    if (kind === 'ifdef' || kind === 'ifndef') { const on = macros.has(rest) === (kind === 'ifdef'); blocks.push({ live: on, taken: on }); }
    else if (kind === 'if') { const on = live() && condition(rest, macros); blocks.push({ live: on, taken: on }); }
    else if (kind === 'elif') { top.live = outer && !top.taken && condition(rest, macros); top.taken ||= top.live; }
    else if (kind === 'else') { top.live = !top.taken; top.taken = true; }
    else if (kind === 'endif') blocks.pop();
    else if (!live()) continue;
    else if (kind === 'define') {
      const [, name, params, body] = /^(\w+)(?:\(([^)]*)\))?\s*(.*)$/.exec(rest);
      macros.set(name, { params: params === undefined ? null : params.split(',').map(s => s.trim()).filter(Boolean), body: tokenize(body) });
    } else if (kind === 'undef') macros.delete(rest);
    else if (kind !== 'version') throw new Error(`unsupported directive #${kind}`);
  }
  if (blocks.length) throw new Error('unterminated #if');
  flush();
  return out;
}

const DROPPED = new Set(['highp', 'mediump', 'lowp', 'smooth', 'centroid']);

/**
 * Top-level declarations: { kind: 'function', name, type, params, body } or
 * { kind: 'uniform' | 'in' | 'out' | 'const' | 'global', name, type, size, init, flat, location }.
 */
export function parse(tokens) {
  const found = [], t = tokens.filter(x => !DROPPED.has(x));
  for (let i = 0; i < t.length;) {
    if (t[i] === ';') { i++; continue; }
    if (t[i] === 'precision') { i = t.indexOf(';', i) + 1; continue; }
    let location = null, flat = false, kind = 'global';
    for (;; i++) {
      if (t[i] === 'layout') { const end = closing(t, i + 1), at = t.indexOf('location', i); if (at < 0 || at > end) throw new Error('unsupported layout'); location = Number(t[at + 2]); i = end; }
      else if (t[i] === 'flat') flat = true;
      else if (['uniform', 'in', 'out', 'const'].includes(t[i])) kind = t[i];
      else break;
    }
    if (t[i] === 'struct' || t[i] === 'invariant') throw new Error(`unsupported ${t[i]}`);
    const type = t[i];
    if (t[i + 2] === '(' && kind === 'global') {
      const end = closing(t, i + 2), params = splitCommas(t.slice(i + 3, end)).filter(p => p[0] !== 'void').map(param), name = t[i + 1];
      if (t[end + 1] === ';') { i = end + 2; continue; }
      const last = closing(t, end + 1);
      found.push({ kind: 'function', name, type, params, body: t.slice(end + 1, last + 1) });
      i = last + 1; continue;
    }
    let end = i, depth = 0;
    for (; t[end] !== ';' || depth; end++) { if ('([{'.includes(t[end])) depth++; else if (')]}'.includes(t[end])) depth--; if (end >= t.length) throw new Error(`unterminated declaration of ${t[i + 1]}`); }
    let start = i + 1, size = null;
    if (t[start] === '[') { const e = closing(t, start); size = t.slice(start + 1, e); start = e + 1; }
    for (const d of splitCommas(t.slice(start, end))) {
      let own = size, rest = 1;
      if (d[1] === '[') { const e = closing(d, 1); own = d.slice(2, e); rest = e + 1; }
      found.push({ kind, name: d[0], type, size: own, init: d[rest] === '=' ? d.slice(rest + 1) : null, flat, location });
    }
    i = end + 1;
  }
  return found;
}

function param(tokens) {
  const t = tokens.filter(x => x !== 'const' && x !== 'in'), mode = ['out', 'inout'].includes(t[0]) ? t.shift() : '';
  return { mode, type: t[0], name: t[1], size: t[2] === '[' ? t.slice(3, -1) : null };
}

/** Drops what main() never reaches, as the driver would. `extra` names globals to keep. */
export function reachable(declarations, extra = []) {
  const byName = new Map(), kept = new Set(), queue = ['main', ...extra];
  for (const d of declarations) byName.set(d.name, [...byName.get(d.name) || [], d]);
  while (queue.length) for (const d of byName.get(queue.pop()) || []) {
    if (kept.has(d)) continue;
    kept.add(d); queue.push(...d.body || [], ...d.size || [], ...d.init || []);
  }
  return declarations.filter(d => kept.has(d));
}

/** Tokens back to text, with a space only where two tokens would merge. */
export function print(tokens) {
  let text = '';
  for (const t of tokens) {
    if (/[\w.]$/.test(text) && /^[\w.]/.test(t) && !(t === '.' ) && !(text.endsWith('.') && isName(t)) || /[-+&|<>=!*/%^]$/.test(text) && /^[-+&|<>=!*/%^]/.test(t)) text += ' ';
    text += t;
    if (t === ';' || t === '{' || t === '}') text += '\n';
  }
  return text;
}
