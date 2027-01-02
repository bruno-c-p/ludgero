import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), sha = b => createHash('sha256').update(b).digest('hex');
const OURS = /^blood\/(server|worker)\//, SHARED = /^blood\/[^/]+$/;
const BUILDS = {
  game: { wasm: 'game/blood/jogo.wasm', record: 'pipeline/blood/built.json', reads: f => !OURS.test(f) },
  server: { wasm: 'servidor/src/server.wasm', record: 'servidor/src/server.json', reads: f => OURS.test(f) && !f.endsWith('_tests.blood') || SHARED.test(f) },
};
export const BUILD = 'Run pipeline/blood/compila.sh';

export function sourceKey(name = 'game') {
  const code = fs.readdirSync(path.join(ROOT, 'blood'), { recursive: true }).filter(f => /\.(blood|lock)$/.test(f) && !f.split(path.sep).includes('.blood')).map(f => 'blood/' + f.split(path.sep).join('/')).filter(BUILDS[name].reads);
  return sha([...code.sort(), 'pipeline/blood/compila.sh', '.github/actions/blood/action.yml'].map(f => `${f} ${sha(fs.readFileSync(path.join(ROOT, f)))}\n`).join(''));
}
export function staleWasm(name = 'game') {
  const { wasm: file, record } = BUILDS[name], read = f => fs.readFileSync(path.join(ROOT, f)); if (![file, record].every(f => fs.existsSync(path.join(ROOT, f)))) return `${file} is not built. ${BUILD}`;
  const { source, wasm } = JSON.parse(read(record).toString()); if (source !== sourceKey(name)) return `${file} is out of date: the Blood code changed after it was built. ${BUILD}`;
  return wasm === sha(read(file)) ? null : `${file} is not the file the last build made. ${BUILD}`;
}

if (process.argv[1] === import.meta.filename) {
  const words = process.argv.slice(2), name = words[0] in BUILDS ? words.shift() : 'game', [option, key] = words, { wasm, record } = BUILDS[name];
  if (option === '--key') console.log(sourceKey(name));
  else if (option === '--record') fs.writeFileSync(path.join(ROOT, record), JSON.stringify({ source: key, wasm: sha(fs.readFileSync(path.join(ROOT, wasm))) }) + '\n');
  else { const why = staleWasm(name); if (why) { console.error(why); process.exit(1); } }
}
