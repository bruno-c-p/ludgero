import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { compara, faixa, limite, percentil, valorP } from './contas.mjs';

const COMANDO = path.join(import.meta.dirname, 'quadros.mjs'), roda = (...a) => spawnSync(process.execPath, [COMANDO, ...a], { encoding: 'utf8' });
const quadros = (ms, n = 200) => Array.from({ length: n }, () => ms);
const cena = (ms, mais = {}) => ({ ritmo: 'livre', tela: '1280×720', cena: '1280×720', intervalos: quadros(ms), processador: quadros(2), processoDaPlaca: 3, ...mais });
function medida(tempos, mais = {}) {
  return { formato: 2, commit: { pedido: 'x', sha: 'a'.repeat(40), jogo: 'j' }, rodada: { id: 'mesma' }, ambiente: { processador: 'M1', placa: 'Metal M1', simulada: false, ...mais.ambiente }, ajuste: { regua: 'r', qualidade: 1, largura: 1280, ...mais.ajuste },
    repeticoes: tempos.map(ms => ({ falhas: [], disputada: false, telaVazia: 16.7, abertura: { quando: { aberto: ms * 1000 } }, memoria: { fim: { js: ms * 10, wasm: 200, pagina: 900, placa: 1000 } }, cenas: { praça: cena(ms, mais.cena) }, ...mais.repeticao })), ...mais.raiz };
}
const A = [10, 10.1, 10.2, 10.3, 10.4], LENTO = [12, 12.1, 12.2, 12.3, 12.4], linha = (c, metrica) => c.linhas.find(l => l.metrica === metrica);

test('percentil é um quadro que aconteceu, sem depender da ordem', () => {
  const l = Array.from({ length: 100 }, (_, i) => 100 - i);
  assert.deepEqual(['p50', 'p95', 'p99'].map(p => percentil(l, p)), [50, 95, 99]);
});
test('sem quadros bastantes não há p95 nem p99', () => {
  assert.equal(percentil(quadros(5, 19), 'p95'), null); assert.equal(percentil(quadros(5, 99), 'p99'), null); assert.equal(percentil(quadros(5, 100), 'p99'), 5);
  assert.equal(linha(compara(medida(A, { cena: { intervalos: quadros(10, 50) } }), medida(A)), 'p99').veredito, 'não medido');
});
test('faixa dá a mediana e os extremos', () => { assert.deepEqual(faixa([9, 1, 5]), { meio: 5, de: 1, ate: 9 }); assert.deepEqual(faixa([4, 2]), { meio: 3, de: 2, ate: 4 }); });
test('valor p exato da soma dos postos', () => {
  assert.ok(Math.abs(valorP([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]) - 2 / 252) < 1e-12); assert.ok(Math.abs(valorP([1, 2, 3], [4, 5, 6]) - 2 / 20) < 1e-12); assert.equal(valorP([3, 3, 3], [3, 3, 3]), 1);
});
test('acusa o commit mais lento e o mais rápido, e não o ruído', () => {
  const lento = linha(compara(medida(A), medida(LENTO)), 'p50'); assert.equal(lento.veredito, 'mais lento'); assert.ok(Math.abs(lento.muda - 2 / 10.2) < 1e-9);
  assert.equal(linha(compara(medida(LENTO), medida(A)), 'p95').veredito, 'mais rápido'); assert.equal(linha(compara(medida(LENTO), medida(A)), 'aberto').veredito, 'mais rápido');
  assert.equal(linha(compara(medida(A), medida([10.05, 10.15, 10.25, 10.35, 10.45])), 'p50').veredito, 'sem diferença medida');
});
test('compara o tempo da placa e a memória, e não inventa o que não foi medido', () => {
  const c = compara(medida(A), medida(LENTO)); assert.equal(linha(c, 'espera da placa p50').veredito, 'mais lento'); assert.equal(linha(c, 'espera da placa p50').a.meio.toFixed(1), '8.2'); assert.equal(linha(c, 'processo da placa').parte, 'execução');
  const memoria = Object.fromEntries(c.linhas.filter(l => l.parte === 'memória').map(l => [l.metrica, l.veredito])); assert.deepEqual(memoria, { JavaScript: 'mais lento', WebAssembly: 'sem diferença medida', 'processo da página': 'sem diferença medida', 'processo da placa': 'sem diferença medida' });
  const semPegada = medida(A); for (const r of semPegada.repeticoes) r.memoria.fim.placa = null; assert.equal(compara(semPegada, medida(A)).linhas.at(-1).veredito, 'não medido');
  assert.equal(linha(compara(medida(A, { cena: { ritmo: 'tela' } }), medida(A, { cena: { ritmo: 'tela' } })), 'espera da placa p50').veredito, 'não medido');
});
test('recusa medidas de máquina, placa, régua, qualidade ou resolução diferente', () => {
  const casos = [[{ ambiente: { processador: 'M4' } }, 'ambiente.processador'], [{ ambiente: { placa: 'SwiftShader' } }, 'ambiente.placa'], [{ ambiente: { simulada: true } }, 'ambiente.simulada'], [{ ajuste: { qualidade: 2 } }, 'ajuste.qualidade'], [{ ajuste: { regua: 'outra' } }, 'ajuste.regua'], [{ cena: { cena: '640×360' } }, 'resolução pintada'], [{ raiz: { formato: 1 } }, 'formato']];
  for (const [mais, campo] of casos) { const c = compara(medida(A), medida(A, mais)); assert.deepEqual(c.incompativel.map(l => l[0]), [campo]); assert.equal(c.linhas, undefined); }
  const semCampo = medida(A); delete semCampo.ambiente.placa; assert.deepEqual(compara(medida(A), semCampo).incompativel, [['ambiente.placa', 'Metal M1', undefined]]);
});
test('não dá veredito quando a medida não o sustenta', () => {
  const simulada = { ambiente: { simulada: true } }, casos = [[medida(A, simulada), medida(LENTO, simulada)], [medida(A), medida(LENTO, { raiz: { rodada: { id: 'outra' } } })], [medida(A.slice(1)), medida(LENTO)], [medida(A), medida(LENTO, { repeticao: { falhas: ['erro'] } })], [medida(A), medida(LENTO, { repeticao: { disputada: true } })]];
  for (const [a, b] of casos) { const c = compara(a, b); assert.ok(c.avisos.length); assert.ok(c.linhas.every(l => l.veredito === 'inconclusivo')); }
});
test('uma repetição que não abriu aparece como falha e não derruba a comparação', () => {
  const b = medida(LENTO); Object.assign(b.repeticoes[0], { falhas: ['a página fechou sozinha'], abertura: null, cenas: {} });
  for (const c of [compara(medida(A), b), compara(b, medida(A))]) { assert.match(c.avisos.join(), /1 repetições com falha/); assert.equal(linha(c, 'p50').veredito, 'inconclusivo'); assert.ok(linha(c, 'p50').a && linha(c, 'aberto').b); }
});
test('ritmo da tela não vira custo do jogo', () => {
  const presa = { cena: { ritmo: 'tela' } }, c = compara(medida([16.6, 16.6, 16.7, 16.7, 16.7], presa), medida([17, 17, 17, 17.1, 17.1], presa));
  assert.equal(linha(c, 'p50').veredito, 'preso à tela'); assert.equal(linha(c, 'processador p50').veredito, 'sem diferença medida');
  assert.equal(limite(cena(16.7, { ritmo: 'tela' }), 16.7), 'tela'); assert.equal(limite(cena(16.7), 16.7), 'placa'); assert.equal(limite(cena(3), 16.7), 'processador');
});
test('o comando compara arquivos e sai com 5 quando são incompatíveis', () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'quadros-teste-')), grava = (n, m) => { const f = path.join(pasta, n); fs.writeFileSync(f, JSON.stringify(m)); return f; };
  try {
    const a = grava('a.json', medida(A)), b = grava('b.json', medida(LENTO)), c = grava('c.json', medida(A, { ambiente: { placa: 'outra' } })), saida = path.join(pasta, 'c-saida.json');
    const boa = roda('compara', a, b, `--json=${saida}`); assert.equal(boa.status, 0); assert.match(boa.stdout, /praça, p50.*mais lento/); assert.equal(linha(JSON.parse(fs.readFileSync(saida)), 'p50').veredito, 'mais lento');
    const ruim = roda('compara', a, c); assert.equal(ruim.status, 5); assert.match(ruim.stdout, /INCOMPATÍVEIS[\s\S]*ambiente\.placa/); assert.doesNotMatch(ruim.stdout, /mais (lento|rápido)/);
  } finally { fs.rmSync(pasta, { recursive: true }); }
});
test('recusa pedido errado antes de abrir o navegador', () => {
  for (const a of [['mede', '--commits=nao-existe'], ['mede', '--vezes=0'], ['mede', '--vezes=2.5'], ['mede', '--tela=grande'], ['mede', '--cenas=lua'], ['mede', '--ritmo=rapido'], ['mede', '--espera=muito'], ['mede', '--outra'], ['compara', 'so-um.json'], []]) { const r = roda(...a); assert.equal(r.status, 2, a.join(' ')); assert.ok(r.stderr.trim()); }
});

test('o ritmo da tela não esconde quadros perdidos', () => {
  const tela = { cena: { ritmo: 'tela' } }, base = medida(Array(5).fill(16.7), tela), lenta = medida(Array(5).fill(33.4), tela);
  assert.equal(linha(compara(base, lenta), 'p50').veredito, 'mais lento');
  for (const r of lenta.repeticoes) r.cenas.praça.intervalos = [...quadros(16.7, 197), ...quadros(200, 3)];
  const c = compara(base, lenta);
  assert.equal(linha(c, 'p50').veredito, 'preso à tela');
  assert.equal(linha(c, 'p99').veredito, 'mais lento');
});
