import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const PASTA = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../blood/jogo');
const arquivos = fs.readdirSync(PASTA).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const fonte = Object.fromEntries(arquivos.map(f => [f, fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')]));

const antes = (f, i, n = 4) => fonte[f].slice(Math.max(0, i - n), i).join('\n');
const RAZOES = [
  ['mantém pil', (_f, _i, t) => /\bpil: j\.mots\[\w+\]\.pil\b/.test(t)],
  ['solta antes', (f, i) => /larga_linha\(j\.mots\[\w+\]\.pil\.lin\)/.test(antes(f, i))],
  ['expulsa antes', (f, i) => /j\.expulsa\(/.test(antes(f, i))],
  ['Fusca recolocado', (f, _i, t) => f === 'vida.blood' && /mots\[j\.meu\] = Motorista \{ fixo: 1 \}/.test(t)],
  ['toma depois de expulsa', (f, i) => f === 'jogo.blood' && /fn Jogo\.toma/.test(fonte[f].slice(i - 10, i).join('\n'))],
  ['dentro de expulsa', (f, i, t) => f === 'povo.blood' && /pil\.tem = false/.test(t) && /fn Jogo\.expulsa/.test(fonte[f].slice(i - 8, i).join('\n'))],
];
const achados = [];
for (const f of arquivos) fonte[f].forEach((t, i) => {
  if (!/mots\[[\w.()]+\] = Motorista \{|mots\[\w+\]\.pil\.tem = false/.test(t)) return;
  const r = RAZOES.find(([, ok]) => ok(f, i, t));
  achados.push({ onde: `${f}:${i + 1}`, razao: r ? r[0] : null, t: t.trim() });
});
const sem = achados.filter(a => !a.razao);
for (const a of achados) if (a.razao) console.error(`  ${a.onde}: ${a.razao}`);
const esperado = ['policia.blood', 'rede.blood'];
const achou = sem.map(a => a.onde), arqs = achou.map(a => a.split(':')[0]);
const viatura = arqs.includes('policia.blood');
const veredito = viatura ? 'REFUTED' : 'PROVED';
console.log(`${veredito} SIM11 toda troca de Motorista solta ou passa a linha do piloto: ${achados.length} lugares, sem razão ${achou.join(', ') || 'nenhum'}; a viatura que sai de serviço (policia.blood) perde a linha`);
const mudou = veredito !== 'REFUTED' || arqs.join() !== esperado.join();
if (mudou) { console.error(`mudou: esperado REFUTED com ${esperado.join(', ')}, deu ${veredito} com ${achou.join(', ')}`); process.exit(1); }
