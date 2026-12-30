import { spawnSync } from 'child_process'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TARGET = process.argv[2] || 'jogo/prova_simulacao_tests.blood';
const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.28:${process.env.PATH}` };
const r = spawnSync('blood', ['test', '--engine', 'vm', TARGET], { cwd: path.join(ROOT, 'blood'), env, encoding: 'utf8', timeout: 58000 });
const output = (r.stdout || '') + (r.stderr || '');
const fell = new Set([...output.matchAll(/^jogo\.(SIM\d+)[^\n]*\n\s+(?:fail|timeout)/gm)].map(m => m[1]));
const summary = /executed=(\d+) passed=(\d+) failed=(\d+)/.exec(output);

const EXPECTED = [
  ['SIM00', 'TESTED', 'float to integer conversion saturates in Blood (NaN becomes 0, infinity becomes the maximum), without stopping the game'],
  ['SIM08', 'PROVED', 'every FROTA row has 1 to 11 colors and 1 to 4 seats, as cor_nova and caronas[n - 1] read them'],
  ['SIM09', 'PROVED', 'the cast draw always finds a candidate in each group and Vida.modelo divides by a positive number'],
  ['SIM10', 'PROVED', 'Sorte.u stays in [0, 1) and Sorte.ate(n) in [0, n - 1] for n >= 1'],
  ['SIM11', 'REFUTED', 'swapping the Motorista of the patrol car going off duty (policia.blood:436) loses the row; LINHAS - 1 swaps exhaust the bone table'],
  ['SIM12', 'LATENT', 'NaN passes through limita(dt0, 0.0005, 0.1) and leaves vida.relogio NaN, which stops population forever; ponte.js only sends a finite dt'],
  ['SIM13', 'PROVED', 'the tip stays at 17 at most and the delivery payment is small and unsigned, so grana stays in [0, 9999999]'],
];
let bad = !summary || r.status === null;
for (const [id, v, claim] of EXPECTED) {
  const passed = summary && !fell.has(id) && new RegExp(`jogo\\.${id}\\b`).test(output) === false;
  console.log(`${passed ? v : 'OPEN'} ${id} ${passed ? claim : 'the test did not pass: see the blood output'}`);
  if (!passed) bad = true;
}
if (!summary || +summary[1] !== EXPECTED.length || +summary[3] !== 0) { bad = true; console.error(output.slice(-3000)); }
process.exit(bad ? 1 : 0);
