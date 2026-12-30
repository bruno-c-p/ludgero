import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
export const GERADOR = path.resolve(new URL('.', import.meta.url).pathname); const JOGO = path.resolve(GERADOR, '../../game');
const WINDOWED = /^\/data\/(world\.json|height\.bin|surf\.bin|ground\.jpg|mask\.webp)$/; let cut;
// The old game loads a square map and the published one is longer. Whole-map recordings need both windows, joined by blood/join_south.mjs, so the choice is never made silently.
function mapWindow() {
  if (cut !== undefined) return cut; const w = JSON.parse(fs.readFileSync(path.join(JOGO, 'data/world.json'))), side = process.env.MAP_WINDOW; if (!w.NZ || w.NZ === w.N) return cut = null;
  if (side !== 'north' && side !== 'south') throw Error('The published map is larger than the old game can load. Set MAP_WINDOW=north or MAP_WINDOW=south. beira, detalhe, mato and pele record the whole map: run each window in its own copy of the repository and join them with pipeline/blood/join_south.mjs.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-window-')); process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true })); execFileSync('python3', ['-I', path.join(GERADOR, 'window.py'), side, dir], { stdio: 'inherit' }); return cut = dir;
}
export const acha = u => { const dir = WINDOWED.test(u) && mapWindow(); return dir ? path.join(dir, path.basename(u)) : [GERADOR, JOGO].map(r => [r, path.join(r, u)]).find(([r, f]) => f.startsWith(r + path.sep) && fs.existsSync(f))?.[1]; };
