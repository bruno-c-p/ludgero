// Quebra cada teste de blood/jogo/prova_protocolo_tests.blood uma vez: escreve uma cópia mutada de cada um num arquivo de teste
// temporário, roda tudo de uma vez na VM e confere que cada cópia falha. O arquivo some no fim. Uso: node provas/protocolo/muta_blood.mjs
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { RAIZ } from './_sala.mjs';

const orig = readFileSync(RAIZ + 'blood/jogo/prova_protocolo_tests.blood', 'utf8');
const ini = orig.indexOf('\ntest "');
const ajuda = orig.slice(0, ini).replace(/prova_sorteia/g, 'm_sorteia').replace(/prova_nid_volta/g, 'm_nid_volta').replace(/fn prova_perto\(/g, 'fn m_perto(');
const blocos = orig.slice(ini).split(/\n(?=test ")/).filter(b => b.startsWith('test "'));
const bloco = nome => { const b = blocos.find(b => b.startsWith(`test "${nome}`)); if (!b) throw new Error('teste sumiu: ' + nome); return b; };
// [começo do nome do teste, trecho, troca]
const MUTACOES = [
  ['nid: todo nome', 'prova_nid_volta(', 'm_nid_volta_19('],
  ['nid: o contador', '== (sess << 32) | 5', '== (sess << 32) | 6'],
  ['u32:', 'assert Json.le(v).inteiro(0) == x', 'assert Json.le(v).inteiro(0) == x / 2 * 2'],
  ['modelo e estrago', 'let x = t.to_f32() + std.f32.min(dano, 0.99)', 'let x = t.to_f32() + std.f32.min(dano, 0.999)'],
  ['leitor de JSON', 'j.num(j.em(0, "a")) == 3.0', 'j.num(j.em(0, "a")) == 4.0'],
  ['oficina:', '0xFFF | 1u32 << 25', '0xFFF | 1u32 << 30'],
  ['batida de frente', 'vz: 35.0 }', 'vz: 25.0 }'],
];
// a gramática da sala é checada no ajudante: a cópia dele aceita só 19 letras, e o teste mutado usa essa cópia
const ajudante = orig.slice(orig.indexOf('/// poe_nid e le_nid'), orig.indexOf('\ntest "'));
if (!ajudante.includes('n > 24')) throw new Error('limite de 24 sumiu do ajudante');
let texto = '\n' + ajudante.slice(ajudante.indexOf('priv fn')).replace('fn prova_nid_volta(', 'fn m_nid_volta_19(').replace('n > 24', 'n > 19') + '\n';
for (const [nome, de, para] of MUTACOES) {
  const b = bloco(nome);
  if (!b.includes(de)) throw new Error('trecho sumiu em ' + nome);
  texto += '\n' + b.replace('test "', 'test "muta ').split(de).join(para)
    .replace(/prova_sorteia/g, 'm_sorteia').replace(/prova_nid_volta/g, 'm_nid_volta').replace(/\bprova_perto\(/g, 'm_perto(') + '\n';
}
const arq = RAIZ + 'blood/jogo/prova_protocolo_muta_tests.blood';
writeFileSync(arq, ajuda + texto);
let r;
try {
  r = spawnSync('blood', ['test', 'jogo/prova_protocolo_muta_tests.blood', '--engine', 'vm'], { cwd: RAIZ + 'blood', encoding: 'utf8', env: { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${process.env.HOME}/.blood/toolchains/v0.0.20:${process.env.PATH}` } });
} finally { rmSync(arq, { force: true }); }
const saida = r.stdout + r.stderr;
const resumo = saida.match(/executed=(\d+) passed=(\d+) failed=(\d+) skipped=(\d+) refused=(\d+)/);
const falhas = [...saida.matchAll(/^jogo\.muta (.*?) \(depth[^\n]*\n\s+fail /gm)].map(m => m[1]);
for (const [nome] of MUTACOES) console.log(`${falhas.some(f => f.startsWith(nome)) ? 'PEGOU' : 'ESCAPOU'} ${nome}`);
const ok = resumo && +resumo[3] === MUTACOES.length && +resumo[2] === 0 && +resumo[5] === 0;
if (!ok) console.log(saida.split('\n').slice(-15).join('\n'));
process.exit(ok ? 0 : 1);
