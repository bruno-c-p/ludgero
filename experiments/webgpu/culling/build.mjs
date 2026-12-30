// Builds a copy of the engine that can also say what it knows about culling: the files in engine/ go at the end of the files with
// the same names in blood/jogo. Needs Blood 0.0.28 and LLVM 20, like pipeline/blood/compila.sh. Writes out/culling/jogo.wasm.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = import.meta.dirname, BLOOD = path.join(HERE, '../../../blood'), ADDED = path.join(HERE, 'engine');

/** blood/.blood is the compiler's own database. */
const source = f => f.split(path.sep)[0] !== '.blood';

/** Returns the path of the wasm. An earlier build of the same sources is used again. */
export function buildEngine(out) {
  const hash = createHash('sha256'); for (const root of [BLOOD, ADDED]) for (const f of fs.readdirSync(root, { recursive: true }).sort()) if (source(f) && /\.(blood|lock)$/.test(f)) hash.update(f).update(fs.readFileSync(path.join(root, f)));
  const key = hash.digest('hex'), wasm = path.join(out, 'jogo.wasm'), stamp = path.join(out, 'jogo.key');
  if (fs.existsSync(wasm) && fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') === key) return wasm;
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-culling-'));
  try {
    fs.cpSync(BLOOD, path.join(temp, 'blood'), { recursive: true, filter: f => source(path.relative(BLOOD, f)) }); fs.mkdirSync(out, { recursive: true });
    for (const f of fs.readdirSync(ADDED)) fs.appendFileSync(path.join(temp, 'blood/jogo', f), fs.readFileSync(path.join(ADDED, f)));
    execFileSync('blood', ['build', 'jogo', '--cdylib', '--target', 'wasm32-unknown-unknown', '--opt', '3', '--db', path.join(temp, 'db'), '-o', path.join(temp, 'jogo.wasm')], { cwd: path.join(temp, 'blood'), stdio: ['ignore', 'ignore', 'inherit'] });
    fs.copyFileSync(path.join(temp, 'jogo.wasm'), wasm); fs.writeFileSync(stamp, key);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
  return wasm;
}

if (process.argv[1] === import.meta.filename) console.log(buildEngine(path.join(HERE, '../out/culling')));
