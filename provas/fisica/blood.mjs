import { spawnSync } from 'child_process'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TARGET = process.argv[2] || 'jogo/fisica_tests.blood';
const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.20:${process.env.PATH}` };
const r = spawnSync('blood', ['test', '--engine', 'vm', TARGET], { cwd: path.join(ROOT, 'blood'), env, encoding: 'utf8', timeout: 58000 });
const output = (r.stdout || '') + (r.stderr || '');
const summary = /executed=(\d+) passed=(\d+) failed=(\d+)[^\n]*refused=(\d+)/.exec(output);
const fell = id => new RegExp(`^(?:refused )?jogo\\.${id}\\b[^\\n]*\\n\\s+(?:fail|timeout)|^refused jogo\\.${id}\\b`, 'm').test(output);

const EXPECTED = [
  ['FIS01', 'PROVED', 'every FROTA row, also with the patrol car spec, divides by a positive number in rodar, motor, giro, sofre and passo, and the axle loads stay positive'],
  ['FIS02', 'PROVED', 'the body spring (semi-implicit Euler) is stable for every FROTA row at the largest step, 0.02 s'],
  ['FIS03', 'LATENT', 'a step with dt = 0 (only through the jogo_simula hook, which nothing calls) leaves eixo NaN, and the car stays NaN forever'],
  ['FIS04', 'PROVED', 'in the game the physics step stays in [0.0005, 0.02], so the divisions by dt never see zero'],
  ['FIS05', 'LATENT', 'perna_ate with the ankle at the hip and thigh equal to shin comes out NaN; with different bones it stays finite'],
];
let bad = !summary || r.status === null;
for (const [id, v, claim] of EXPECTED) {
  const passed = summary && !fell(id) && output.length > 0;
  console.log(`${passed ? v : 'OPEN'} ${id} ${passed ? claim : 'the test did not pass: see the blood output'}`);
  if (!passed) bad = true;
}
if (!summary || +summary[1] !== EXPECTED.length || +summary[3] !== 0 || +summary[4] !== 0) { bad = true; console.error(output.slice(-3000)); }
process.exit(bad ? 1 : 0);
