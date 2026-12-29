export function preprocess(src, defs = {}) {
  const lines = src.replace(/\\\r?\n/g, ' ').split('\n');
  const macros = new Map(Object.entries(defs).map(([k, v]) => [k, { body: String(v) }]));
  const stack = [];
  const isActive = () => stack.every(x => x.active);
  const out = [];
  for (const raw of lines) {
    const l = raw.replace(/\/\/.*$/, '');
    const m = /^\s*#\s*(\w+)\s*(.*)$/.exec(l);
    if (!m) { if (isActive()) out.push(expand(l, macros)); continue; }
    const [, d, rest] = m;
    if (d === 'ifdef' || d === 'ifndef') { const v = macros.has(rest.trim()) === (d === 'ifdef'); stack.push({ active: v, taken: v }); }
    else if (d === 'if') { const v = isActive() && evaluate(rest, macros); stack.push({ active: v, taken: v }); }
    else if (d === 'elif') { const t = stack.at(-1); const parentActive = stack.slice(0, -1).every(x => x.active); t.active = !t.taken && parentActive && evaluate(rest, macros); t.taken ||= t.active; }
    else if (d === 'else') { const t = stack.at(-1); t.active = !t.taken; t.taken = true; }
    else if (d === 'endif') stack.pop();
    else if (!isActive()) continue;
    else if (d === 'define') {
      const f = /^(\w+)\(([^)]*)\)\s?(.*)$/.exec(rest);
      if (f) macros.set(f[1], { params: f[2].split(',').map(s => s.trim()).filter(Boolean), body: f[3] });
      else { const o = /^(\w+)\s*(.*)$/.exec(rest); macros.set(o[1], { body: o[2] }); }
    } else if (d === 'undef') macros.delete(rest.trim());
    else if (d === 'version' || d === 'extension' || d === 'pragma' || d === 'line') out.push('');
    else if (d === 'error') out.push('#error ' + rest);
  }
  return out.join('\n');
}

function evaluate(expr, macros) {
  let e = expr.replace(/defined\s*\(\s*(\w+)\s*\)|defined\s+(\w+)/g, (_, a, b) => macros.has(a || b) ? '1' : '0');
  e = e.replace(/\b[A-Za-z_]\w*\b/g, n => { const m = macros.get(n); const v = m && !m.params ? Number(m.body) : NaN; return Number.isFinite(v) ? String(v) : '0'; });
  if (!/^[\s\d!&|()<>=+\-*/.]*$/.test(e)) throw new Error('#if I cannot read: ' + expr);
  return !!Function(`return (${e});`)();
}

function expand(l, macros, depth = 0) {
  if (depth > 12 || !macros.size) return l;
  let changed = false;
  let r = '', copied = 0;
  const id = /[A-Za-z_]\w*/g;
  for (let x; (x = id.exec(l));) {
    const i = x.index;
    if (i > 0 && /\d/.test(l[i - 1])) continue;
    const n = x[0], macro = macros.get(n);
    if (!macro) continue;
    if (!macro.params) { r += l.slice(copied, i) + macro.body; copied = id.lastIndex; changed = true; continue; }
    let j = i + n.length; while (l[j] === ' ') j++;
    if (l[j] !== '(') continue;
    r += l.slice(copied, i);
    let q = 1, k = j + 1; const args = []; let from = k;
    for (; k < l.length && q; k++) { if (l[k] === '(') q++; else if (l[k] === ')') { if (!--q) { args.push(l.slice(from, k)); break; } } else if (l[k] === ',' && q === 1) { args.push(l.slice(from, k)); from = k + 1; } }
    let body = macro.body;
    macro.params.forEach((p, a) => { body = body.replace(new RegExp(`\\b${p}\\b`, 'g'), (args[a] ?? '').trim()); });
    r += body; copied = id.lastIndex = k + 1; changed = true;
  }
  return changed ? expand(r + l.slice(copied), macros, depth + 1) : l;
}

const DEFAULTS = {
  v: { float: 'highp', int: 'highp', sampler2D: 'lowp', samplerCube: 'lowp' },
  f: { int: 'mediump', sampler2D: 'lowp', samplerCube: 'lowp' },
};
const base = t => /^(vec[234]|mat[234](x[234])?|float)$/.test(t) ? 'float' : /^(ivec[234]|uvec[234]|int|uint)$/.test(t) ? 'int' : t;
export const isSampler = t => /sampler/.test(t);
export const targetOf = t => /Array/.test(t) ? 0x8C1A : /3D/.test(t) ? 0x806F : /Cube/.test(t) ? 0x8513 : 0x0DE1;
export const vectors = (t, n) => (/^mat4/.test(t) ? 4 : /^mat3/.test(t) ? 3 : /^mat2/.test(t) ? 2 : isSampler(t) ? 0 : 1) * n;

export function uniforms(s, e) {
  const prec = [], l = [];
  for (const m of s.matchAll(/\bprecision\s+(highp|mediump|lowp)\s+(\w+)\s*;/g)) prec.push({ at: m.index, p: m[1], t: m[2] });
  const without = s.replace(/\buniform\s+[^;{]+;/g, ' ');
  for (const m of s.matchAll(/\buniform\s+(?:(highp|mediump|lowp)\s+)?(\w+)\s+([^;{]+);/g)) {
    const [, p, type, names] = m;
    for (const x of names.split(',')) {
      const d = /^\s*(\w+)\s*(?:\[\s*([^\]]+)\s*\])?\s*$/.exec(x);
      if (!d) throw new Error('uniform I cannot read: ' + x);
      const b = base(type), declared = prec.filter(q => q.at < m.index && q.t === b).at(-1)?.p;
      const n = d[2] === undefined ? 1 : Number(Function(`return (${d[2]});`)());
      l.push({ nome: d[1], tipo: type, prec: p || declared || DEFAULTS[e][b] || null, n, usado: new RegExp(`\\b${d[1]}\\b`).test(without) });
    }
  }
  return l;
}

export function program({ v, f }, defs) {
  const pv = preprocess(v, defs), pf = preprocess(f, defs);
  return { pv, pf, uv: uniforms(pv, 'v'), uf: uniforms(pf, 'f') };
}

export const DEVICES = {
  computador: { CONTRARIO: 1 },
  computador_sem_recorte: { CONTRARIO: 0 },
  celular: { CONTRARIO: 1, CELULAR: '' },
  celular_fraco: { CONTRARIO: 1, CELULAR: '', FRACO: '' },
  fraco_sem_celular: { CONTRARIO: 0, FRACO: '' },
};
