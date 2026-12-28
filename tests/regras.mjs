// Recusa nos programas de cor (blood/**/*.blood) a conta pow(1.-max(...),n), que deu ponto preto em 64cb350c.
// Uso: node tests/regras.mjs [commit]   sem commit, olha os arquivos da pasta, inclusive os fora do git.
// Saída: 0 passou, 1 achou, 2 o git falhou.
import { spawnSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), commit = process.argv[2];
const busca = ['grep', '-n', '-I', ...(commit ? [] : ['--untracked']), '-F', 'pow(1.-max(', ...(commit ? [commit] : []), '--', 'blood/*.blood'];
const r = spawnSync('git', busca, { cwd: RAIZ, encoding: 'utf8' });
if (r.status > 1) { console.log(r.stderr); process.exit(2); }
const achados = r.stdout.split('\n').filter(Boolean).map(l => l.replace(commit + ':', '').split(':').slice(0, 2).join(':'));
for (const a of achados) console.log(a + ': pow(1.-max(...),n) pode dar valor inválido; use pow(clamp(1.-...,0.,1.),n).');
console.log(achados.length ? achados.length + ' achado(s).' : 'Regras: nada achado.');
process.exit(achados.length ? 1 : 0);
