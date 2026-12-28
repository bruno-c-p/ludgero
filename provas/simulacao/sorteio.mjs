// `Sorte.ate(n)` (transito.blood:20) faz `n - 1` em u64: com n == 0 o jogo para (integer_overflow, visto no VM do Blood).
// Percorre toda chamada de `.ate(` na fatia e diz o que garante n >= 1 em cada uma.
// Uso: node provas/simulacao/sorteio.mjs [pasta com os .blood]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const PASTA = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../blood/jogo');
const FATIA = ['jogo', 'fisica', 'passo', 'queda', 'equilibrio', 'motos', 'frota', 'policia', 'transito', 'vida', 'povo', 'gente', 'vacas', 'pombos', 'rota', 'entrega', 'comercio', 'bebida', 'treino', 'porta', 'cacamba', 'drone', 'solto', 'estrago', 'levanta', 'atleta', 'relogios'].map(n => n + '.blood');
const fonte = Object.fromEntries(FATIA.map(f => [f, fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')]));
const antes = (f, i, n) => fonte[f].slice(Math.max(0, i - n), i + 1).join('\n');

// o argumento de cada chamada e a guarda que o deixa positivo
const razao = (f, i, arg) => {
  if (/^\d+$/.test(arg)) return +arg > 0 ? 'constante positiva' : null;
  if (/^f\.nc\.to_u64\(\)$|^FROTA\[t\]\.nc\.to_u64\(\)$/.test(arg)) return 'nc >= 1 em toda linha de FROTA (SIM08)';
  if (arg === 'lugares - 1') return /if lugares < 2 \{ return \}/.test(antes(f, i, 6)) ? 'lugares >= 2' : null;
  if (arg === 'n' || arg === 'quantos') return new RegExp(`if ${arg} == 0 \\{ return \\}`).test(antes(f, i, 6)) || /let \(de, n\) = /.test(antes(f, i, 6)) || /c\.reveza\(g, PARADO, 4,/.test(fonte[f].join('\n')) && /fn Corpo\.reveza/.test(antes(f, i, 6)) ? `${arg} >= 1 pela guarda ou pelo chamador` : null;
  const m = /^([\w.]+)\.len\(\)$/.exec(arg);
  if (m) {
    const lista = m[1].replace(/\./g, '\\.');
    const guarda = new RegExp(`${lista}\\.len\\(\\) == 0 \\{ return \\}|${lista}\\.len\\(\\) == 0 \\{ break \\}|${lista}\\.len\\(\\) == 0 \\{ return|${lista}\\.len\\(\\) > 0 \\{|\\|\\| ${lista}\\.len\\(\\) == 0 \\{ (?:return|break) \\}`);
    return guarda.test(antes(f, i, 14)) ? `${m[1]} não vazia pela guarda` : null;
  }
  return null;
};
const sem = [], todas = [];
for (const f of FATIA) fonte[f].forEach((t, i) => {
  for (const m of t.matchAll(/\.ate\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)) {
    if (/fn Sorte\.ate/.test(t)) continue;
    const r = razao(f, i, m[1].trim());
    todas.push(`${f}:${i + 1}`);
    if (!r) sem.push(`${f}:${i + 1} ate(${m[1].trim()})`);
  }
});
const esperado = ['entrega.blood:102 ate(j.ruas.ruas.len())'];
const veredito = sem.length === 0 ? 'PROVED' : sem.every(s => esperado.includes(s)) ? 'LATENT' : 'REFUTED';
console.log(`${veredito} SIM10b toda chamada de Sorte.ate recebe n >= 1: ${todas.length} chamadas; sem guarda ${sem.join(', ') || 'nenhuma'}, que só fica vazia se o índice das ruas chegar sem rua`);
if (veredito !== 'LATENT' || sem.join() !== esperado.join()) { console.error(`mudou: esperado LATENT com ${esperado.join(', ')}`); process.exit(1); }
