// Uso: node tests/gerados.mjs. Refaz as somas e os pacotes e sai com erro se algum arquivo de game/ ou pipeline/blood/ mudar.
import { execFileSync } from 'child_process'; import path from 'path';
const RAIZ = path.resolve(import.meta.dirname, '..'), git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 }), estado = () => git('status', '--porcelain', '--', 'game', 'pipeline/blood');
if (estado()) { console.log('Há mudança fora do commit em game/ ou pipeline/blood/. Grava no commit e roda de novo.'); process.exit(2); }
const CONSERTO = 'Gerados fora de dia. Roda node pipeline/blood/versao.mjs e grava no commit o que ele mudar.';
// --confere para no primeiro pacote velho, sem comprimir de novo
try { execFileSync(process.execPath, ['pipeline/blood/versao.mjs', '--confere'], { cwd: RAIZ, stdio: 'inherit' }); } catch { console.log(CONSERTO); process.exit(1); }
const velhos = estado(); if (velhos) { console.log(`${CONSERTO}\n${velhos}`); process.exit(1); }
console.log('Somas e pacotes em dia');
