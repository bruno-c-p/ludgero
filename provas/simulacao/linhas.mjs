// Linhas da tabela de ossos (Povo.linhas, povo.blood:233): quem tira `pil` de um Motorista tem de soltar a linha ou passá-la adiante.
// Percorre toda troca inteira de `mots[..] = Motorista {` e todo `pil.tem = false` e diz por que cada uma não perde linha.
// Uso: node provas/simulacao/linhas.mjs [pasta com os .blood]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const PASTA = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../blood/jogo');
const arquivos = fs.readdirSync(PASTA).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const fonte = Object.fromEntries(arquivos.map(f => [f, fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')]));

// razões aceitas, olhando até 4 linhas antes
const antes = (f, i, n = 4) => fonte[f].slice(Math.max(0, i - n), i).join('\n');
const RAZOES = [
  ['mantém pil', (_f, _i, t) => /\bpil: j\.mots\[\w+\]\.pil\b/.test(t)],
  ['solta antes', (f, i) => /larga_linha\(j\.mots\[\w+\]\.pil\.lin\)/.test(antes(f, i))],
  // expulsa (povo.blood:656) dá a linha a quem sai e zera pil.tem antes de qualquer retorno
  ['expulsa antes', (f, i) => /j\.expulsa\(/.test(antes(f, i))],
  // o Fusca da praça volta novo no lugar: é carro largado, e pilotos (motos.blood:494) já soltou a linha de carro sem dono
  ['Fusca recolocado', (f, _i, t) => f === 'vida.blood' && /mots\[j\.meu\] = Motorista \{ fixo: 1 \}/.test(t)],
  // toma: o veículo vem de vai_ate, que expulsa quem estava dentro (porta.blood:291), ou estava sem dono
  ['toma depois de expulsa', (f, i) => f === 'jogo.blood' && /fn Jogo\.toma/.test(fonte[f].slice(i - 10, i).join('\n'))],
  // pil.tem = false dentro de expulsa e de pilotos: a linha foi passada ou solta na linha de cima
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
const esperado = ['policia.blood:436', 'rede.blood:320'];
const achou = sem.map(a => a.onde);
// rede.blood:320 (apeia) é da fatia da rede: entra aqui só como lugar a conferir lá
const viatura = achou.includes('policia.blood:436');
const veredito = viatura ? 'REFUTED' : 'PROVED';
console.log(`${veredito} SIM11 toda troca de Motorista solta ou passa a linha do piloto: ${achados.length} lugares, sem razão ${achou.join(', ') || 'nenhum'}; a viatura que sai de serviço (policia.blood:436) perde a linha`);
const mudou = veredito !== 'REFUTED' || achou.join() !== esperado.join();
if (mudou) { console.error(`mudou: esperado REFUTED com ${esperado.join(', ')}, deu ${veredito} com ${achou.join(', ')}`); process.exit(1); }
