// Roda blood/jogo/fisica_tests.blood no VM do Blood (o pacote jogo liga com a placa e não monta nativo) e diz um veredito por teste.
// Uso: node provas/fisica/blood.mjs [arquivo de teste relativo a blood/]
import { spawnSync } from 'child_process'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ALVO = process.argv[2] || 'jogo/fisica_tests.blood';
const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.20:${process.env.PATH}` };
const r = spawnSync('blood', ['test', '--engine', 'vm', ALVO], { cwd: path.join(RAIZ, 'blood'), env, encoding: 'utf8', timeout: 58000 });
const saida = (r.stdout || '') + (r.stderr || '');
const resumo = /executed=(\d+) passed=(\d+) failed=(\d+)[^\n]*refused=(\d+)/.exec(saida);
const caiu = id => new RegExp(`^(?:refused )?jogo\\.${id}\\b[^\\n]*\\n\\s+(?:fail|timeout)|^refused jogo\\.${id}\\b`, 'm').test(saida);

// o que cada teste afirma, quando passa
const ESPERADO = [
  ['FIS01', 'PROVED', 'toda linha de FROTA, também com a ficha de viatura, divide por número positivo em rodar, motor, giro, sofre e passo, e as cargas por eixo ficam positivas'],
  ['FIS02', 'PROVED', 'a mola da carroceria (Euler semi-implícito) é estável para toda linha de FROTA no maior passo, 0,02 s'],
  ['FIS03', 'LATENT', 'um passo com dt = 0 (só pelo gancho jogo_simula, que nada chama) deixa eixo NaN, e o carro fica NaN para sempre'],
  ['FIS04', 'PROVED', 'no jogo o passo de física fica em [0,0005, 0,02], então as divisões por dt não veem zero'],
  ['FIS05', 'LATENT', 'perna_ate com o tornozelo no quadril e coxa igual à canela sai NaN; com ossos diferentes fica finita'],
];
let ruim = !resumo || r.status === null;
for (const [id, v, frase] of ESPERADO) {
  const passou = resumo && !caiu(id) && saida.length > 0;
  console.log(`${passou ? v : 'OPEN'} ${id} ${passou ? frase : 'o teste não passou: ver a saída do blood'}`);
  if (!passou) ruim = true;
}
if (!resumo || +resumo[1] !== ESPERADO.length || +resumo[3] !== 0 || +resumo[4] !== 0) { ruim = true; console.error(saida.slice(-3000)); }
process.exit(ruim ? 1 : 0);
