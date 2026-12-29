import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { readWasm } from './wasm.mjs';
import { RAIZ } from './raiz.mjs';
import { muta } from './muta.mjs';

const args = process.argv.slice(2).filter(x => !x.startsWith('--'));
const WASM = args[0] || path.join(RAIZ, 'game/blood/jogo.wasm');
const BRIDGE = args[1] || path.join(RAIZ, 'game/blood/ponte.js');
const GL = path.join(RAIZ, 'blood/placa/gl.blood');
const GAME_JS = path.join(RAIZ, 'game/blood');
const BLOOD = path.join(RAIZ, 'blood/jogo');

const M = muta({
  A1: ['ponte.js', 'gl_u1f: (l, x) =>', 'gl_u1f_: (l, x) =>'],
  A2: ['ponte.js', 'gl_u1i: (l, x) =>', 'gl_u1i: (l) =>'],
  A3: ['gl.blood', 'fn u1f(l: i32, x: f32)', 'fn u1f(l: i32, x: i32)'],
  A5: ['painel.js', 'const $ = i => document', 'e.jogo_que_nao_ha(jogo); const $ = i => document'],
  A6: ['painel.js', 'const $ = i => document', 'e.jogo_abriu(jogo, 1); const $ = i => document'],
  A7: ['painel.js', 'const $ = i => document', 'e.jogo_abriu(0); const $ = i => document'],
  A8: ['ponte.js', "if ((qs.get('sem')", "// if ((qs.get('sem')"],
  A9: ['painel.js', 'const $ = i => document', 'e.jogo_numero(jogo, 77); const $ = i => document'],
});
const EXPECTED = M.espera({ A1: 'PROVED', A2: 'PROVED', A3: 'PROVED', A5: 'PROVED', A6: 'PROVED', A7: 'PROVED', A8: 'PROVED', A9: 'PROVED' });
const { imports: importa, exports: exporta } = readWasm(WASM);
const bridge = M.texto('ponte.js', readFileSync(BRIDGE, 'utf8')).replace('para comparar\\nif', 'para comparar\nif');
const results = [];
const report = (_, id, found, claim, details = []) => { results.push({ expected: EXPECTED[id], id, found }); console.log(`${found} ${id} ${claim}`); for (const d of details.slice(0, 12)) console.log('   ', d); };

const start = bridge.indexOf('env = {'), end = bridge.indexOf('\n};', start);
const body = bridge.slice(start, end);
const env = new Map();
for (const m of body.matchAll(/(?:^|[\s,{])((?:gl|pagina)_\w+):\s*(?:\(([^)]*)\)\s*=>|(\w+)\s*=>|(\w+)\s*[,\n}])/g)) {
  let n;
  if (m[2] !== undefined) n = m[2].split(',').map(s => s.trim()).filter(Boolean).length;
  else if (m[3]) n = 1;
  else { const f = new RegExp(`function\\s+${m[4]}\\s*\\(([^)]*)\\)`).exec(bridge); n = f ? f[1].split(',').map(s => s.trim()).filter(Boolean).length : -1; }
  env.set(m[1], n);
}

const TYPE = { u8: 'i32', u16: 'i32', u32: 'i32', i32: 'i32', u64: 'i64', i64: 'i64', f32: 'f32', f64: 'f64' };
const gl = new Map();
for (const m of M.texto('gl.blood', readFileSync(GL, 'utf8')).matchAll(/fn\s+(\w+)\s*\(([^)]*)\)\s*(?:->\s*(\w+))?\s*=\s*"(\w+)"/g)) {
  const p = [];
  for (const a of m[2].split(',').map(s => s.trim()).filter(Boolean)) { const t = a.split(':')[1].trim(); if (t.startsWith('[')) p.push('i32', 'i32'); else p.push(TYPE[t]); }
  gl.set(m[4], { p, r: m[3] ? [TYPE[m[3]]] : [], fn: m[1] });
}

const funcs = importa.filter(x => x.tipo);
const signature = t => `(${t.p.join(',')})->(${t.r.join(',')})`;

{ const missing = funcs.filter(x => x.mod !== 'env' || !env.has(x.field)).map(x => `${x.mod}.${x.field}`);
  report('PROVED', 'A1', missing.length ? 'REFUTED' : 'PROVED', `each of the ${funcs.length} jogo.wasm imports has a function in env of ponte.js`, missing); }

{ const l = funcs.filter(x => env.has(x.field) && env.get(x.field) !== x.tipo.p.length).map(x => `${x.field}: wasm passes ${x.tipo.p.length}, JS receives ${env.get(x.field)}`);
  report('PROVED', 'A2', l.length ? 'REFUTED' : 'PROVED', 'each env function receives as many parameters as the wasm passes', l); }

{ const l = [];
  for (const x of funcs) { const g = gl.get(x.field); if (!g) l.push(`${x.field}: wasm imports it, gl.blood does not declare it`); else if (signature(g) !== signature(x.tipo)) l.push(`${x.field}: gl.blood ${signature(g)}, wasm ${signature(x.tipo)}`); }
  report('PROVED', 'A3', l.length ? 'REFUTED' : 'PROVED', 'the signature of each import in the wasm is the one gl.blood declares (lists become pointer and size)', l); }

{ const l = [...gl.keys()].filter(k => !funcs.some(x => x.field === k)), unused = [...env.keys()].filter(k => !funcs.some(x => x.field === k));
  console.log(`    note: gl.blood declares and env has, but the wasm does not import: ${[...new Set([...l, ...unused])].join(', ') || 'nothing'}`); }

const exp = new Map(exporta.filter(x => x.k === 0).map(x => [x.field, x.tipo]));
function afterSlashes(l) {
  let q = null;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '/' && l[i + 1] === '/') return true;
  }
  return false;
}
const calls = [];
for (const f of readdirSync(GAME_JS).filter(f => f.endsWith('.js'))) {
  const s = M.texto(f, readFileSync(path.join(GAME_JS, f), 'utf8'));
  for (const m of s.matchAll(/\be\.((?:jogo|blood)_\w+)\(/g)) {
    let q = 1, i = m.index + m[0].length, from = i; const args = [];
    for (; i < s.length && q; i++) { const c = s[i]; if ('([{'.includes(c)) q++; else if (')]}'.includes(c)) { if (!--q) { if (s.slice(from, i).trim()) args.push(s.slice(from, i).trim()); break; } } else if (c === ',' && q === 1) { args.push(s.slice(from, i).trim()); from = i + 1; } }
    const line = s.slice(0, m.index).split('\n').length;
    const commented = afterSlashes(s.slice(s.lastIndexOf('\n', m.index) + 1, m.index));
    calls.push({ f, line, name: m[1], args, commented });
  }
}
{ const l = calls.filter(c => !exp.has(c.name)).map(c => `${c.f}:${c.line} ${c.name}`);
  report('PROVED', 'A5', l.length ? 'REFUTED' : 'PROVED', `the ${new Set(calls.map(c => c.name)).size} exports the .js files call exist in the wasm`, l); }
{ const l = calls.filter(c => exp.has(c.name) && !c.args.some(a => a.startsWith('...')) && c.args.length !== exp.get(c.name).p.length).map(c => `${c.f}:${c.line} ${c.name}: ${c.args.length} arguments, wasm wants ${exp.get(c.name).p.length}`);
  report('PROVED', 'A6', l.length ? 'REFUTED' : 'PROVED', 'each call passes as many arguments as the export receives', l); }
{ const l = calls.filter(c => exp.get(c.name)?.p[0] === 'i64' && c.args[0] !== 'jogo').map(c => `${c.f}:${c.line} ${c.name}(${c.args[0]})`);
  report('PROVED', 'A7', l.length ? 'REFUTED' : 'PROVED', 'every export with i64 first receives `jogo`, the BigInt from jogo_novo', l); }
{ const l = calls.filter(c => c.commented).map(c => `${c.f}:${c.line} ${c.name}`);
  const never = [...exp.keys()].filter(n => /^jogo_/.test(n) && calls.some(c => c.name === n) && calls.filter(c => c.name === n).every(c => c.commented));
  report('PROVED', 'A8', never.length ? 'REFUTED' : 'PROVED', `no export is called only from inside a comment (${never.join(', ') || 'none'})`, l); }

{ const j = readFileSync(path.join(BLOOD, 'jogo.blood'), 'utf8'), m = j.slice(j.indexOf('priv fn mede('));
  const measureBody = m.slice(0, m.indexOf('\n}\n'));
  const arms = new Set([...measureBody.matchAll(/^\s{8}(\d+)\s*=>/gm)].map(x => +x[1]));
  for (const x of measureBody.matchAll(/^\s{8}\w+ if \w+ >= (\d+) && \w+ <= (\d+)\s*=>/gm)) for (let k = +x[1]; k <= +x[2]; k++) arms.add(k);
  const requested = new Set();
  for (const c of calls.filter(c => c.name === 'jogo_numero' && /^\d+$/.test(c.args[1] ?? ''))) requested.add(+c.args[1]);
  for (const f of ['ponte.js', 'medir.js', 'partes.js']) for (const x of (f === 'ponte.js' ? bridge : readFileSync(path.join(GAME_JS, f), 'utf8')).matchAll(/\bn\((\d+)\)/g)) requested.add(+x[1]);
  const l = [...requested].filter(k => !arms.has(k)).map(k => `jogo_numero ${k} without an arm in mede()`);
  report('PROVED', 'A9', l.length ? 'REFUTED' : 'PROVED', `the ${requested.size} jogo_numero keys read by the .js files have an arm in mede()`, l); }

process.exit(results.every(r => r.expected === r.found) && M.aplicada() ? 0 : 1);
