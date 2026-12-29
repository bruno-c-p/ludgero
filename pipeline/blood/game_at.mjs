// The game of any commit as the site publishes it, in a folder kept between runs. Compiles when the commit does not carry jogo.wasm.
//   node pipeline/blood/game_at.mjs <commit>   prints the folder
import { execFileSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '../..'), CACHE = path.join(os.tmpdir(), 'ludgero-games');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), carries = commit => git('ls-tree', '--name-only', commit, '--', 'game/blood/jogo.wasm') !== '';
const INPUTS = ['game', 'blood', 'pipeline/blood', '.github/actions/blood', 'servidor/src'];

/** The same for two commits only when they publish the same game. */
export const gameId = commit => carries(commit) ? git('rev-parse', commit + ':game') : createHash('sha1').update(INPUTS.map(f => git('rev-parse', `${commit}:${f}`)).join()).digest('hex');
export function gameAt(commit, build = true) {
  const folder = path.join(CACHE, gameId(commit)), game = path.join(folder, 'game'); if (fs.existsSync(folder)) return game;
  if (!build) throw Error(`The game of ${commit} is not built. Run node pipeline/blood/game_at.mjs ${commit}`);
  const built = !carries(commit), partial = `${folder}.${process.pid}`, tar = `${partial}.tar`; fs.mkdirSync(partial, { recursive: true });
  try {
    git('archive', '-o', tar, commit, ...(built ? INPUTS : ['game'])); execFileSync('tar', ['-xf', tar, '-C', partial]);
    if (built) {
      // The wasm of this folder saves a compile when the commit has the same Blood code. compila.sh checks that.
      for (const f of ['game/blood/jogo.wasm', 'pipeline/blood/built.json']) if (fs.existsSync(path.join(ROOT, f))) fs.copyFileSync(path.join(ROOT, f), path.join(partial, f));
      const run = (cmd, ...a) => execFileSync(cmd, a, { cwd: partial, stdio: ['ignore', 'ignore', 'inherit'] }); run('pipeline/blood/compila.sh'); run(process.execPath, 'pipeline/blood/versao.mjs', '--publish');
    }
    fs.renameSync(partial, folder);
  } finally { fs.rmSync(tar, { force: true }); fs.rmSync(partial, { recursive: true, force: true }); }
  return game;
}

if (process.argv[1] === import.meta.filename) console.log(gameAt(process.argv[2] || 'HEAD'));
