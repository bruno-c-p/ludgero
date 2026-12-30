import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { ROOT } from './_room.mjs';

const orig = readFileSync(ROOT + 'blood/jogo/prova_protocolo_tests.blood', 'utf8');
const start = orig.indexOf('\ntest "');
const helpers = orig.slice(0, start).replace(/prova_sorteia/g, 'm_sorteia').replace(/prova_nid_volta/g, 'm_nid_volta').replace(/fn prova_perto\(/g, 'fn m_perto(');
const blocks = orig.slice(start).split(/\n(?=test ")/).filter(b => b.startsWith('test "'));
const block = name => { const b = blocks.find(b => b.startsWith(`test "${name}`)); if (!b) throw new Error('test is gone: ' + name); return b; };
const MUTATIONS = [
  ['nid: todo nome', 'prova_nid_volta(', 'm_nid_volta_19('],
  ['nid: o contador', '== (sess << 32) | 5', '== (sess << 32) | 6'],
  ['u32:', 'assert Json.le(v).inteiro(0) == x', 'assert Json.le(v).inteiro(0) == x / 2 * 2'],
  ['modelo e estrago', 'let x = t.to_f32() + std.f32.min(dano, 0.99)', 'let x = t.to_f32() + std.f32.min(dano, 0.999)'],
  ['leitor de JSON', 'j.num(j.em(0, "a")) == 3.0', 'j.num(j.em(0, "a")) == 4.0'],
  ['oficina:', '0xFFF | 1u32 << 25', '0xFFF | 1u32 << 30'],
  ['batida de frente', 'vz: 35.0 }', 'vz: 25.0 }'],
];
const helper = orig.slice(orig.indexOf('priv fn prova_nid_volta('), orig.indexOf('\ntest "'));
if (!helper.includes('n > 24')) throw new Error('the limit of 24 is gone from the helper');
let text = '\n' + helper.slice(helper.indexOf('priv fn')).replace('fn prova_nid_volta(', 'fn m_nid_volta_19(').replace('n > 24', 'n > 19') + '\n';
for (const [name, from, to] of MUTATIONS) {
  const b = block(name);
  if (!b.includes(from)) throw new Error('snippet is gone from ' + name);
  text += '\n' + b.replace('test "', 'test "muta ').split(from).join(to)
    .replace(/prova_sorteia/g, 'm_sorteia').replace(/prova_nid_volta/g, 'm_nid_volta').replace(/\bprova_perto\(/g, 'm_perto(') + '\n';
}
const file = ROOT + 'blood/jogo/prova_protocolo_muta_tests.blood';
writeFileSync(file, helpers + text);
let r;
try {
  r = spawnSync('blood', ['test', 'jogo/prova_protocolo_muta_tests.blood', '--engine', 'vm'], { cwd: ROOT + 'blood', encoding: 'utf8', env: { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${process.env.HOME}/.blood/toolchains/v0.0.28:${process.env.PATH}` } });
} finally { rmSync(file, { force: true }); }
const output = r.stdout + r.stderr;
const summary = output.match(/executed=(\d+) passed=(\d+) failed=(\d+) skipped=(\d+) refused=(\d+)/);
const failures = [...output.matchAll(/^jogo\.muta (.*?) \(depth[^\n]*\n\s+fail /gm)].map(m => m[1]);
for (const [name] of MUTATIONS) console.log(`${failures.some(f => f.startsWith(name)) ? 'CAUGHT' : 'ESCAPED'} ${name}`);
const ok = summary && +summary[3] === MUTATIONS.length && +summary[2] === 0 && +summary[5] === 0;
if (!ok) console.log(output.split('\n').slice(-15).join('\n'));
process.exit(ok ? 0 : 1);
