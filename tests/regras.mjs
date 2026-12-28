// Regras do código, que pegam erros que já aconteceram:
// - chão: em blood/jogo/, quem põe ou move coisa não ganha leitura nova de m.altura( nem m.chao(, que só veem o relevo e
//   deixam a ponte e o vão de fora (8c7d9298). Use Mundo.pisa. As leituras que já existem estão contadas em CHAO, por arquivo,
//   e a conta tem de bater: a mais ou a menos, corrija CHAO.
// - pow: nos programas de cor (blood/**/*.blood), nada de pow(1.-max(...),n): o arredondamento deixa a base abaixo de zero
//   e a potência dá valor inválido, o ponto preto de 64cb350c.
// - pronto: teste de navegador espera o jogo abrir por T.pronto(), e não por uma conta própria. Cada um tinha a sua, e as que esqueciam
//   uma parte começavam com a abertura no meio (443c0499).
// Uso: node tests/regras.mjs [commit [commit-base]]
//   sem commit, olha os arquivos da pasta, inclusive os fora do git; com commit-base, as contas de CHAO vêm dele e só a mais é erro.
// Saída: 0 passou, 1 achou, 2 o git falhou.
import { spawnSync } from 'child_process'; import path from 'path'; import { fileURLToPath } from 'url';

// Desenho e enfeite: assentam malha e planta no relevo de propósito.
const ENFEITE = ['beira', 'bosque', 'capim', 'cidade', 'noite', 'sujeira'];
// Leituras de relevo em cada arquivo que põe ou move coisa. Leitura crua de propósito ou arquivo renomeado: mude aqui, com o motivo no commit.
const CHAO = { drone: 2, jogo: 5, pombos: 5, povo: 1, relato: 2, treino: 1, vacas: 3, vida: 1 };

// Testes da própria abertura: olham o que acontece antes de o jogo ficar pronto.
const ABERTURA = ['abertura', 'rede_ruim'];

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

const testes = p => busca(p, commit, 'tests/blood/*.mjs').filter(a => !ABERTURA.includes(path.basename(a.arquivo, '.mjs'))), esperam = new Set(testes(['-F', 'T.pronto(']).map(a => a.arquivo));
for (const a of testes(['-E', 'while ?\\(.*(T\\.n\\(9\\)|window\\.READY)'])) erros.push(`${a.arquivo}:${a.linha}: espera a abertura por conta própria; use await T.pronto(), que sabe tudo o que falta.`);
for (const f of new Set(testes(['-F', '?teste']).map(a => a.arquivo))) if (!esperam.has(f)) erros.push(`${f}: abre o jogo com ?teste e não espera ficar pronto; chame await T.pronto() antes de mexer nele.`);

console.log(erros.length ? erros.join('\n') : 'Regras: nada achado.');
process.exit(erros.length ? 1 : 0);
