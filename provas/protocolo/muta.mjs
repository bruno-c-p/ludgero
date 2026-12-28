// Quebra cada prova uma vez, numa cópia mutada do arquivo que ela lê (MUTA, ver _sala.mjs), e confere que ela acusa.
// Nenhum arquivo do produto muda. Uso: node provas/protocolo/muta.mjs
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = fileURLToPath(new URL('.', import.meta.url));
const S = 'servidor/src/sala.js', F = 'blood/jogo/frota.blood', O = 'blood/jogo/oficina.blood';
// [script, id que tem de mudar, arquivo, trecho, troca]
const MUTACOES = [
  ['tabelas', 'T1', F, '"focus", "gol"', '"focus", "golx"'],
  ['tabelas', 'T2', F, '"focus", "gol"', '"p", "gol"'],
  ['tabelas', 'T3', F, '"focus", "gol"', '"gol", "focus"'],
  ['tabelas', 'T4', 'blood/jogo/rede.blood', '"down", "sit"]', '"down", "sentado"]'],
  ['tabelas', 'T5', 'game/blood/sala.js', 'const PROTO = 7', 'const PROTO = 8'],
  ['tabelas', 'T6', 'blood/jogo/gente.blood', 'pub const CORPOS: u64 = 15', 'pub const CORPOS: u64 = 14'],
  ['tabelas', 'T7', 'servidor/src/index.js', '{3,24}', '{3,12}'],
  ['bits', 'B1', S, 'm.l & 0xa3000000', 'm.l & 0xa1000000'],
  ['bits', 'B2', O, 'campo(c.ka, 19, 2)', 'campo(c.ka, 19, 3)'],
  ['bits', 'B3a', O, 'c.ka & 0x3FF == 0 { return (0.0, 0.0) }', 'c.ka & 0x7FF == 0 { return (0.0, 0.0) }'],
  ['bits', 'B3b', O, '(c.ka & 0x7FFFF)', '(c.ka & 0xFFFFF)'],
  ['bits', 'B3c', O, 'c.kb >> 12 & 0x1FFFF', 'c.kb >> 12 & 0x1DFFF'],
  ['bits', 'B3d', O, 'v.kb & 0xFFF == 0 ||', 'v.kb & 0x7FF == 0 ||'],
  ['bits', 'B4', 'game/blood/oficina.js', 'const CORES = [0xececec', 'const CORES = [0x1ececec'],
  ['bits', 'B5', S, 'c[22] >>> 0, c[23] >>> 0, c[24] >>> 0]', 'c[22] >>> 1, c[23] >>> 0, c[24] >>> 0]'],
  ['servidor', 'S1', S, '/^[a-z0-9_-]{1,24}$/', '/^[a-z0-9_-]{1,19}$/'],
  ['servidor', 'S2', S, 'Math.min(3, Math.max(0, p[9] | 0))', 'Math.min(2, Math.max(0, p[9] | 0))'],
  ['servidor', 'S3', S, 'JSON.stringify(x).length > 700', 'JSON.stringify(x).length > 60'],
  ['servidor', 'S4', S, 'c.length !== 25', 'c.length !== 26'],
  ['servidor', 'S5', S, 'Math.max(0, Math.min(60, v[0]))', 'Math.max(0, Math.min(50, v[0]))'],
  ['servidor', 'S6', S, 'num(m.d, .2)', 'num(m.d, .08)'],
  ['servidor', 'S7', S, 'Math.max(0, Math.min(60, j[4]))', 'Math.max(0, Math.min(200, j[4]))'],
  ['servidor', 'S8', S, 'Math.max(0, Math.min(100, v[0]))', 'Math.max(0, Math.min(80, v[0]))'],
  ['servidor', 'S9', S, 'const h = num(m.h, 24)', 'const h = num(m.h, 23)'],
  ['servidor', 'S10', S, 'm.ev.slice(0, 40)', 'm.ev.slice(0, 60)'],
  ['servidor', 'S11', S, 'm.v.slice(0, 400)', 'm.v.slice(0, 300)'],
  ['servidor', 'S12', S, 'm.r.slice(0, 400)', 'm.r.slice(0, 500)'],
  ['servidor', 'S13', S, 'bruto.length > 200e3', 'bruto.length > 100e3'],
  ['servidor', 'S14', 'blood/jogo/rede.blood', '% 0xFFFFF0) + 9', '% 0x100000000) + 9'],
  ['modelo', 'M0', 'blood/prova/roubo_tests.blood', 'if s.dono == p + 1 { n.dono = 0 }', 'if s.dono == p + 1 { n.dono = 3 }'],
  ['modelo', 'M1', S, "if (toma) ws.send(JSON.stringify({ t: 'teu', id }));", ''],
  ['modelo', 'M2', S, 'k.dono = 0; this.grava(id, k); }', 'k.dono = eu.i; this.grava(id, k); }'],
  ['modelo', 'M3', S, 'gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: g.p }))', 'gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: null }))'],
  ['modelo', 'M1b', S, '{ k.mot = 0; k.c[3] = 0; this.grava(id, k); }', '{ k.mot = 0; k.c = [...k.c]; k.c[3] = 0; }'],
];

// duas de cada vez: o contrato deixa no máximo dois processos pesados
const roda = ([script, , arq, de, para]) => new Promise(ok => {
  const r = spawn('node', [aqui + script + '.mjs'], { env: { ...process.env, MUTA: [arq, de, para].join('\x1f') } });
  let out = '', err = ''; r.stdout.on('data', d => out += d); r.stderr.on('data', d => err += d); r.on('close', status => ok({ status, out, err }));
});
const res = []; let prox = 0;
await Promise.all([0, 1].map(async () => { while (prox < MUTACOES.length) { const k = prox++; res[k] = await roda(MUTACOES[k]); } }));
let escapou = 0;
MUTACOES.forEach(([, id, arq, de, para], k) => {
  const r = res[k], linha = r.out.split('\n').find(l => l.split(' ')[1] === id) || '';
  const pegou = r.status !== 0 && linha.includes('(esperado');
  if (!pegou) escapou++;
  console.log(`${pegou ? 'PEGOU' : 'ESCAPOU'} ${id} ${arq}: ${de} -> ${para || '(nada)'}${pegou ? '' : ` | status ${r.status} ${linha || r.err.split('\n')[0]}`}`);
});
process.exit(escapou ? 1 : 0);
