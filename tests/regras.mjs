import { spawnSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';

const ENFEITE = ['beira', 'bosque', 'capim', 'cidade', 'noite', 'sujeira'];
const CHAO = { drone: 2, jogo: 4, pombos: 5, povo: 1, relato: 2, treino: 1, vacas: 3, vida: 1 };

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [commit, base] = process.argv.slice(2);
const LEITURA = /(^|[^\w.])(j\.)?m\.(altura|chao)\(/;

function busca(padrao, onde, arquivos) {
  const r = spawnSync('git', ['grep', '-n', '-I', ...(onde ? [] : ['--untracked']), ...padrao, ...(onde ? [onde] : []), '--', arquivos], { cwd: RAIZ, encoding: 'utf8' });
  if (r.status > 1) { console.log(r.stderr.trim()); process.exit(2); }
  return r.stdout.split('\n').filter(Boolean).map(l => { const [arquivo, linha, ...t] = (onde ? l.slice(onde.length + 1) : l).split(':'); return { arquivo, linha, texto: t.join(':') }; });
}
function leituras(onde) {
  const por = {};
  for (const a of busca(['-E', '(altura|chao)\\('], onde, 'blood/jogo/*.blood')) {
    const nome = path.basename(a.arquivo, '.blood'), m = a.texto.match(LEITURA);
    if (!m || a.texto.slice(0, m.index).includes('//') || nome === 'mundo' || ENFEITE.includes(nome)) continue;
    (por[nome] ??= []).push(a);
  }
  return por;
}

const erros = [], agora = leituras(commit);
const limite = base ? Object.fromEntries(Object.entries(leituras(base)).map(([n, l]) => [n, l.length])) : CHAO;
for (const nome of new Set([...Object.keys(agora), ...Object.keys(limite)])) {
  const l = agora[nome] ?? [], n = limite[nome] ?? 0;
  if (l.length > n) {
    erros.push(`blood/jogo/${nome}.blood: ${l.length} leituras de m.altura/m.chao, a conta em CHAO é ${n}. Para pôr ou mover coisa use Mundo.pisa(x, z, y), que vê ponte e vão: y é a altura de quem pisa mais uma folga (p.y + 0.8, c.y + 0.7), ou ALTO para o piso de cima. Leitura crua de propósito ou arquivo renomeado: mude CHAO em tests/regras.mjs, com o motivo. Se for desenho, ponha o arquivo em ENFEITE.`);
    for (const a of l) erros.push(`  ${a.arquivo}:${a.linha}: ${a.texto.trim().slice(0, 120)}`);
  } else if (l.length < n && !base) erros.push(`blood/jogo/${nome}.blood: ${l.length} leituras de m.altura/m.chao, a conta em CHAO é ${n}. Baixe para ${l.length} em tests/regras.mjs, para não sobrar folga.`);
}
for (const a of busca(['-F', 'pow(1.-max('], commit, 'blood/*.blood'))
  erros.push(`${a.arquivo}:${a.linha}: pow(1.-max(...),n) pode dar valor inválido; use pow(clamp(1.-...,0.,1.),n).`);

console.log(erros.length ? erros.join('\n') : 'Regras: nada achado.');
process.exit(erros.length ? 1 : 0);
