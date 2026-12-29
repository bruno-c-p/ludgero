import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { compare, range, limitOf, percentile, pValue } from './contas.mjs';

const COMMAND = path.join(import.meta.dirname, 'quadros.mjs'), run = (...a) => spawnSync(process.execPath, [COMMAND, ...a], { encoding: 'utf8' });
const frames = (ms, n = 200) => Array.from({ length: n }, () => ms);
const scene = (ms, extra = {}) => ({ ritmo: 'livre', tela: '1280×720', cena: '1280×720', intervalos: frames(ms), processador: frames(2), processoDaPlaca: 3, ...extra });
function measurement(times, extra = {}) {
  return { formato: 2, commit: { pedido: 'x', sha: 'a'.repeat(40), jogo: 'j' }, rodada: { id: 'mesma' }, ambiente: { processador: 'M1', placa: 'Metal M1', simulada: false, ...extra.ambiente }, ajuste: { regua: 'r', qualidade: 1, largura: 1280, ...extra.ajuste },
    repeticoes: times.map(ms => ({ falhas: [], disputada: false, telaVazia: 16.7, abertura: { quando: { aberto: ms * 1000 } }, memoria: { fim: { js: ms * 10, wasm: 200, pagina: 900, placa: 1000 } }, cenas: { praça: scene(ms, extra.cena) }, ...extra.repeticao })), ...extra.raiz };
}
const A = [10, 10.1, 10.2, 10.3, 10.4], SLOW = [12, 12.1, 12.2, 12.3, 12.4], row = (c, metric) => c.linhas.find(l => l.metrica === metric);

test('a percentile is a frame that happened, whatever the order', () => {
  const l = Array.from({ length: 100 }, (_, i) => 100 - i);
  assert.deepEqual(['p50', 'p95', 'p99'].map(p => percentile(l, p)), [50, 95, 99]);
});
test('without enough frames there is no p95 or p99', () => {
  assert.equal(percentile(frames(5, 19), 'p95'), null); assert.equal(percentile(frames(5, 99), 'p99'), null); assert.equal(percentile(frames(5, 100), 'p99'), 5);
  assert.equal(row(compare(measurement(A, { cena: { intervalos: frames(10, 50) } }), measurement(A)), 'p99').veredito, 'not measured');
});
test('range gives the median and the extremes', () => { assert.deepEqual(range([9, 1, 5]), { meio: 5, de: 1, ate: 9 }); assert.deepEqual(range([4, 2]), { meio: 3, de: 2, ate: 4 }); });
test('exact p-value of the rank sum', () => {
  assert.ok(Math.abs(pValue([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]) - 2 / 252) < 1e-12); assert.ok(Math.abs(pValue([1, 2, 3], [4, 5, 6]) - 2 / 20) < 1e-12); assert.equal(pValue([3, 3, 3], [3, 3, 3]), 1);
});
test('reports the slower and the faster commit, and not the noise', () => {
  const slow = row(compare(measurement(A), measurement(SLOW)), 'p50'); assert.equal(slow.veredito, 'slower'); assert.ok(Math.abs(slow.muda - 2 / 10.2) < 1e-9);
  assert.equal(row(compare(measurement(SLOW), measurement(A)), 'p95').veredito, 'faster'); assert.equal(row(compare(measurement(SLOW), measurement(A)), 'open').veredito, 'faster');
  assert.equal(row(compare(measurement(A), measurement([10.05, 10.15, 10.25, 10.35, 10.45])), 'p50').veredito, 'no measured difference');
});
test('compares GPU time and memory, and does not invent what was not measured', () => {
  const c = compare(measurement(A), measurement(SLOW)); assert.equal(row(c, 'GPU wait p50').veredito, 'slower'); assert.equal(row(c, 'GPU wait p50').a.meio.toFixed(1), '8.2'); assert.equal(row(c, 'GPU process').parte, 'execution');
  const memory = Object.fromEntries(c.linhas.filter(l => l.parte === 'memory').map(l => [l.metrica, l.veredito])); assert.deepEqual(memory, { JavaScript: 'slower', WebAssembly: 'no measured difference', 'page process': 'no measured difference', 'GPU process': 'no measured difference' });
  const withoutFootprint = measurement(A); for (const r of withoutFootprint.repeticoes) r.memoria.fim.placa = null; assert.equal(compare(withoutFootprint, measurement(A)).linhas.at(-1).veredito, 'not measured');
  assert.equal(row(compare(measurement(A, { cena: { ritmo: 'tela' } }), measurement(A, { cena: { ritmo: 'tela' } })), 'GPU wait p50').veredito, 'not measured');
});
test('refuses measurements from a different machine, GPU, ruler, quality or resolution', () => {
  const cases = [[{ ambiente: { processador: 'M4' } }, 'ambiente.processador'], [{ ambiente: { placa: 'SwiftShader' } }, 'ambiente.placa'], [{ ambiente: { simulada: true } }, 'ambiente.simulada'], [{ ajuste: { qualidade: 2 } }, 'ajuste.qualidade'], [{ ajuste: { regua: 'outra' } }, 'ajuste.regua'], [{ cena: { cena: '640×360' } }, 'painted resolution'], [{ raiz: { formato: 1 } }, 'formato']];
  for (const [extra, field] of cases) { const c = compare(measurement(A), measurement(A, extra)); assert.deepEqual(c.incompativel.map(l => l[0]), [field]); assert.equal(c.linhas, undefined); }
  const withoutField = measurement(A); delete withoutField.ambiente.placa; assert.deepEqual(compare(measurement(A), withoutField).incompativel, [['ambiente.placa', 'Metal M1', undefined]]);
});
test('gives no verdict when the measurement does not support one', () => {
  const simulated = { ambiente: { simulada: true } }, cases = [[measurement(A, simulated), measurement(SLOW, simulated)], [measurement(A), measurement(SLOW, { raiz: { rodada: { id: 'outra' } } })], [measurement(A.slice(1)), measurement(SLOW)], [measurement(A), measurement(SLOW, { repeticao: { falhas: ['erro'] } })], [measurement(A), measurement(SLOW, { repeticao: { disputada: true } })]];
  for (const [a, b] of cases) { const c = compare(a, b); assert.ok(c.avisos.length); assert.ok(c.linhas.every(l => l.veredito === 'inconclusive')); }
});
test('a run that did not open shows up as a failure and does not break the comparison', () => {
  const b = measurement(SLOW); Object.assign(b.repeticoes[0], { falhas: ['a página fechou sozinha'], abertura: null, cenas: {} });
  for (const c of [compare(measurement(A), b), compare(b, measurement(A))]) { assert.match(c.avisos.join(), /1 failed runs/); assert.equal(row(c, 'p50').veredito, 'inconclusive'); assert.ok(row(c, 'p50').a && row(c, 'open').b); }
});
test('the display pace does not become a cost of the game', () => {
  const held = { cena: { ritmo: 'tela' } }, c = compare(measurement([16.6, 16.6, 16.7, 16.7, 16.7], held), measurement([17, 17, 17, 17.1, 17.1], held));
  assert.equal(row(c, 'p50').veredito, 'held to the display'); assert.equal(row(c, 'CPU p50').veredito, 'no measured difference');
  assert.equal(limitOf(scene(16.7, { ritmo: 'tela' }), 16.7), 'display'); assert.equal(limitOf(scene(16.7), 16.7), 'GPU'); assert.equal(limitOf(scene(3), 16.7), 'CPU');
});
test('the command compares files and exits with 5 when they are incompatible', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-test-')), save = (n, m) => { const f = path.join(folder, n); fs.writeFileSync(f, JSON.stringify(m)); return f; };
  try {
    const a = save('a.json', measurement(A)), b = save('b.json', measurement(SLOW)), c = save('c.json', measurement(A, { ambiente: { placa: 'outra' } })), output = path.join(folder, 'c-saida.json');
    const good = run('compara', a, b, `--json=${output}`); assert.equal(good.status, 0); assert.match(good.stdout, /praça, p50.*slower/); assert.equal(row(JSON.parse(fs.readFileSync(output)), 'p50').veredito, 'slower');
    const bad = run('compara', a, c); assert.equal(bad.status, 5); assert.match(bad.stdout, /INCOMPATIBLE[\s\S]*ambiente\.placa/); assert.doesNotMatch(bad.stdout, /slower|faster/);
  } finally { fs.rmSync(folder, { recursive: true }); }
});
test('refuses a wrong request before opening the browser', () => {
  for (const a of [['mede', '--commits=nao-existe'], ['mede', '--vezes=0'], ['mede', '--vezes=2.5'], ['mede', '--tela=grande'], ['mede', '--cenas=lua'], ['mede', '--ritmo=rapido'], ['mede', '--espera=muito'], ['mede', '--outra'], ['compara', 'so-um.json'], []]) { const r = run(...a); assert.equal(r.status, 2, a.join(' ')); assert.ok(r.stderr.trim()); }
});

test('the display pace does not hide lost frames', () => {
  const display = { cena: { ritmo: 'tela' } }, base = measurement(Array(5).fill(16.7), display), slowRun = measurement(Array(5).fill(33.4), display);
  assert.equal(row(compare(base, slowRun), 'p50').veredito, 'slower');
  for (const r of slowRun.repeticoes) r.cenas.praça.intervalos = [...frames(16.7, 197), ...frames(200, 3)];
  const c = compare(base, slowRun);
  assert.equal(row(c, 'p50').veredito, 'held to the display');
  assert.equal(row(c, 'p99').veredito, 'slower');
});
