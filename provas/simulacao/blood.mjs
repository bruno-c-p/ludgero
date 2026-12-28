// Roda blood/jogo/prova_simulacao_tests.blood no VM do Blood (o pacote jogo liga com a placa e não monta nativo) e diz um veredito por teste.
// Uso: node provas/simulacao/blood.mjs [arquivo de teste relativo a blood/]
import { spawnSync } from 'child_process'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ALVO = process.argv[2] || 'jogo/prova_simulacao_tests.blood';
const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.20:${process.env.PATH}` };
const r = spawnSync('blood', ['test', '--engine', 'vm', ALVO], { cwd: path.join(RAIZ, 'blood'), env, encoding: 'utf8', timeout: 58000 });
const saida = (r.stdout || '') + (r.stderr || '');
const caiu = new Set([...saida.matchAll(/^jogo\.(SIM\d+)[^\n]*\n\s+(?:fail|timeout)/gm)].map(m => m[1]));
const resumo = /executed=(\d+) passed=(\d+) failed=(\d+)/.exec(saida);

// o que cada teste afirma, quando passa
const ESPERADO = [
  ['SIM00', 'TESTED', 'conversão de float para inteiro satura no Blood (NaN vira 0, infinito vira o máximo), sem parar o jogo'],
  ['SIM08', 'PROVED', 'toda linha de FROTA tem 1 a 11 cores e 1 a 4 lugares, como leem cor_nova e caronas[n - 1]'],
  ['SIM09', 'PROVED', 'o sorteio do elenco sempre acha candidato em cada grupo e Vida.modelo divide por número positivo'],
  ['SIM10', 'PROVED', 'Sorte.u fica em [0, 1) e Sorte.ate(n) em [0, n - 1] para n >= 1'],
  ['SIM11', 'REFUTED', 'a troca de Motorista da viatura que sai de serviço (policia.blood:436) perde a linha; LINHAS - 1 trocas esgotam a tabela de ossos'],
  ['SIM12', 'LATENT', 'NaN passa por limita(dt0, 0.0005, 0.1) e deixa vida.relogio NaN, o que para o povoamento para sempre; ponte.js só manda dt finito'],
  ['SIM13', 'PROVED', 'gorjeta fica em no máximo 17 e o pagamento da entrega é pequeno e sem sinal, então grana fica em [0, 9999999]'],
];
let ruim = !resumo || r.status === null;
for (const [id, v, frase] of ESPERADO) {
  const passou = resumo && !caiu.has(id) && new RegExp(`jogo\\.${id}\\b`).test(saida) === false;
  console.log(`${passou ? v : 'OPEN'} ${id} ${passou ? frase : 'o teste não passou: ver a saída do blood'}`);
  if (!passou) ruim = true;
}
if (!resumo || +resumo[1] !== ESPERADO.length || +resumo[3] !== 0) { ruim = true; console.error(saida.slice(-3000)); }
process.exit(ruim ? 1 : 0);
