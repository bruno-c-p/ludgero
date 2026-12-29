// Says whether jogo.wasm was built from the Blood code in this folder. compila.sh records the build in built.json, which git ignores.
//   node pipeline/blood/built.mjs                 fails, with the command to run, when jogo.wasm is missing or out of date
//   node pipeline/blood/built.mjs --key           prints the hash of what jogo.wasm is built from
//   node pipeline/blood/built.mjs --record <key>  records that jogo.wasm was built from the code with that hash
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), WASM = path.join(ROOT, 'game/blood/jogo.wasm'), RECORD = path.join(import.meta.dirname, 'built.json');
const sha = b => createHash('sha256').update(b).digest('hex');
export const BUILD = 'Run pipeline/blood/compila.sh';

export function sourceKey() {
  const code = fs.readdirSync(path.join(ROOT, 'blood'), { recursive: true }).filter(f => /\.(blood|lock)$/.test(f) && !f.split(path.sep).includes('.blood')).map(f => 'blood/' + f.split(path.sep).join('/'));
  return sha([...code.sort(), 'pipeline/blood/compila.sh', '.github/actions/blood/action.yml'].map(f => `${f} ${sha(fs.readFileSync(path.join(ROOT, f)))}\n`).join(''));
}
/** Why jogo.wasm cannot be used, or null when it was built from this code. */
export function staleWasm() {
  if (!fs.existsSync(WASM) || !fs.existsSync(RECORD)) return `game/blood/jogo.wasm is not built. ${BUILD}`;
  const { source, wasm } = JSON.parse(fs.readFileSync(RECORD, 'utf8'));
  if (source !== sourceKey()) return `game/blood/jogo.wasm is out of date: the Blood code changed after it was built. ${BUILD}`;
  return wasm === sha(fs.readFileSync(WASM)) ? null : `game/blood/jogo.wasm is not the file the last build made. ${BUILD}`;
}

if (process.argv[1] === import.meta.filename) {
  const [option, key] = process.argv.slice(2);
  if (option === '--key') console.log(sourceKey());
  else if (option === '--record') fs.writeFileSync(RECORD, JSON.stringify({ source: key, wasm: sha(fs.readFileSync(WASM)) }) + '\n');
  else { const why = staleWasm(); if (why) { console.error(why); process.exit(1); } }
}
