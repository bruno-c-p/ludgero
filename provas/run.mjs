import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(HERE), SLOTS = 3, filter = process.argv.slice(2).find(a => !a.startsWith('--')) || '', MUTANTS = process.argv.includes('--mutants');
const SUPPORT = new Set(['sala/world.mjs', 'dados/pln.mjs', ...['banca', 'frame_digests', 'frame_times', 'glsl', 'raiz', 'wasm', 'muta'].map(f => `desenho/${f}.mjs`)]), CASES = { 'sala/street.mjs': ['gente', 'policia', 'pega', 'trio'], 'desenho/programs.mjs': ['computador', 'celular'], 'desenho/state.mjs': ['computador', 'celular'] };
const mutates = f => /\/muta/.test(f);
const queue = fs.readdirSync(HERE, { withFileTypes: true }).filter(d => d.isDirectory()).flatMap(d => fs.readdirSync(path.join(HERE, d.name)).filter(f => /\.(mjs|py)$/.test(f)).map(f => `${d.name}/${f}`)).filter(f => !SUPPORT.has(f) && !f.includes('/_') && mutates(f) === MUTANTS && f.includes(filter)).flatMap(f => (CASES[f] || [null]).map(c => [f, c]));
let failed = 0, skipped = 0; const counts = {};
const runOne = ([f, c]) => new Promise(ok => {
  if (f === 'sala/live.mjs' && !fs.existsSync(path.join(ROOT, 'servidor/node_modules'))) { skipped++; console.log(`SKIPPED ${f}: run npm ci in servidor/`); return ok(); }
  const target = path.join(HERE, f), p = f.endsWith('.py') ? spawn('uv', ['run', '-q', '--with', 'z3-solver==4.13.4.0', '--with', 'numpy', '--with', 'scipy', '--with', 'pillow', '--with', 'pyproj', 'python', target], { cwd: ROOT }) : spawn(process.execPath, [target, ...(c ? [c] : [])], { cwd: ROOT });
  let s = ''; p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('error', e => { failed++; console.log(`FAILED ${f}: ${e.message}`); ok(); });
  p.on('close', q => { for (const l of s.split('\n')) { const v = l.match(/^(PROVED|REFUTED|LATENT|TESTED|OPEN)\s+\S/); if (v) { counts[v[1]] = (counts[v[1]] || 0) + 1; console.log(l); } } if (q) { failed++; console.log(`FAILED ${f}${c ? ' ' + c : ''} (exit ${q})\n${s.trim().split('\n').slice(-6).join('\n')}`); } ok(); });
});
await Promise.all(Array.from({ length: SLOTS }, async () => { while (queue.length) await runOne(queue.shift()); }));
console.log(`\n${Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(', ')}. ${failed ? `${failed} proofs changed or did not run.` : 'No verdict changed.'}`); process.exitCode = failed ? 1 : skipped ? 2 : 0;
