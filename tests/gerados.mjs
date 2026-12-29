import { execFileSync } from 'child_process'; import fs from 'fs'; import path from 'path'; import { GENERATED, blank, isStamped } from '../pipeline/blood/adopt.mjs';
// Generated files in git make every open pull request conflict with every merge, so this refuses them. The publish step builds them.
const ROOT = path.resolve(import.meta.dirname, '..'), files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\0'), errors = [];
const kept = files.filter(f => GENERATED.includes(f) || f === 'pipeline/blood/built.json');
if (kept.length) errors.push(`Generated files committed: ${kept.join(', ')}.\n  Fix: git rm --cached ${kept.join(' ')}`);
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), filled = files.filter(f => isStamped(f) && fs.existsSync(path.join(ROOT, f)) && blank(read(f)) !== read(f));
if (filled.length) errors.push(`Hashes, import map or preload list filled in: ${filled.join(', ')}.\n  Fix: pipeline/blood/compila.sh, then commit those files. git keeps ?v= empty.`);
try { execFileSync(process.execPath, ['pipeline/blood/versao.mjs', '--confere', '--no-wasm'], { cwd: ROOT, stdio: 'inherit' }); } catch { errors.push('A file that compila.sh writes and git keeps is out of date. The lines above name it.\n  Fix: pipeline/blood/compila.sh, then commit what it changes.'); }
if (errors.length) { console.log(errors.join('\n')); process.exit(1); }
console.log('No generated file or filled-in hash in git, and what git keeps is up to date');
