import { execFileSync } from 'child_process'; import path from 'path';
const ROOT = path.resolve(import.meta.dirname, '..'), git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }), status = () => git('status', '--porcelain', '--', 'game', 'pipeline/blood');
if (status()) { console.log('There are uncommitted changes in game/ or pipeline/blood/. Commit them and run again.'); process.exit(2); }
const FIX = 'Generated files out of date. Run node pipeline/blood/versao.mjs and commit what it changes.';
try { execFileSync(process.execPath, ['pipeline/blood/versao.mjs', '--confere'], { cwd: ROOT, stdio: 'inherit' }); } catch { console.log(FIX); process.exit(1); }
const stale = status(); if (stale) { console.log(`${FIX}\n${stale}`); process.exit(1); }
console.log('Hashes and packs up to date');
