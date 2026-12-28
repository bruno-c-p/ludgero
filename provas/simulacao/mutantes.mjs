// Quebra cada verificação de propósito, numa cópia, e confere que ela falha. O produto não é tocado:
// os scripts leem uma cópia de blood/jogo em pasta temporária, e os testes Blood rodam de um arquivo de teste novo que é apagado no fim.
// Uso: node provas/simulacao/mutantes.mjs
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '../..');
const JOGO = path.join(RAIZ, 'blood/jogo');
let ruins = 0;
const diz = (ok, nome, extra = '') => { console.log(`${ok ? 'pego' : 'ESCAPOU'} ${nome}${extra ? ' ' + extra : ''}`); if (!ok) ruins++; };

// ---------- mutantes do código, para os scripts ----------
const MUTANTES = [
  ['indices.mjs', 'SIM01', 'vida.blood', '    j.carros.push(c)\n    j.mots.push(m)\n', '    j.carros.push(c)\n'],
  ['indices.mjs', 'SIM02', 'vida.blood', '    j.carros.push(c)\n    j.mots.push(m)\n', '    j.carros.push(c)\n    j.mots.push(m)\n    j.meu = j.carros.len() - 1\n'],
  ['indices.mjs', 'SIM03', 'vida.blood', 'let fora = if i == j.meu || v.sala', 'let fora = if v.sala'],
  ['indices.mjs', 'SIM04', 'rede.blood', 'if i == j.meu || c.sala || c.dono == .Jogador || (so_deles', 'if i == j.meu || c.sala || (so_deles'],
  ['indices.mjs', 'SIM04b', 'cacamba.blood', '    let i = j.eu.sobre\n', '    let i = j.eu.sobre\n    match j.dirige { .Some(c) => j.carros[c].dono = .Ninguem\n .None => {} }\n'],
  ['indices.mjs', 'SIM05', 'jogo.blood', 'if !mole && !j.embarque.tem && !j.treinando() { j.fica_junto() }', 'if !j.embarque.tem { j.fica_junto() }'],
  ['indices.mjs', 'SIM03 caminhao', 'vida.blood', 'if v.dono != .Transito || !FROTA[v.tipo].caminhao || v.sala', 'if v.dono != .Transito || v.sala'],
  ['indices.mjs', 'SIM07 caminhao', 'vida.blood', '            j.vida.troca = j.tempo + DESCE_CAMINHAO\n            break\n', '            j.vida.troca = j.tempo + DESCE_CAMINHAO\n'],
  ['indices.mjs', 'SIM06', 'vida.blood', '    if j.eu.salto != NAO { j.eu.salto = NAO }\n', '    if j.eu.salto != NAO { j.eu.salto = NAO }\n    for k in 0..j.quedas.l.len() { if j.quedas.l[k].solta.0 > i { j.quedas.l[k].solta.0 -= 1 } }\n'],
  ['indices.mjs', 'SIM07', 'vida.blood', '        if c.dorme() { continue }\n', '        if c.dorme() { continue }\n        if c.morreu() { j.some(i) }\n'],
  ['indices.mjs', 'SIM14', 'rede.blood', '            if j.carona == .Some(c) { j.desce_carona() }\n', '            if j.carona == .Some(c) { j.desce_carona() }\n            j.embarca(c, 1)\n'],
  ['linhas.mjs', 'SIM11', 'policia.blood', 'vmax: 9.0, gy: v.yaw, dentro: j.mots[i].dentro }', 'vmax: 9.0, gy: v.yaw, dentro: j.mots[i].dentro, pil: j.mots[i].pil }'],
  ['linhas.mjs', 'SIM11 outra troca', 'alvo.blood', "    let id = j.expulsa(i, if vx", "    j.mots[i] = Motorista {}\n    let id = j.expulsa(i, if vx"],
  ['sorteio.mjs', 'SIM10b guarda nova', 'entrega.blood', '    for _ in 0..400u64 {\n        if contas >= 6 { break }', '    if j.ruas.ruas.len() == 0 { return }\n    for _ in 0..400u64 {\n        if contas >= 6 { break }'],
  ['sorteio.mjs', 'SIM10b guarda tirada', 'vida.blood', 'priv fn solta_um(mut j: Jogo, x: f32, z: f32, cheio: bool, max: f32, no_transito: f32) {\n    if j.vida.ruas.len() == 0 { return }\n', 'priv fn solta_um(mut j: Jogo, x: f32, z: f32, cheio: bool, max: f32, no_transito: f32) {\n'],
];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'simulacao-mutante-'));
try {
  for (const [script, nome, arq, de, para] of MUTANTES) {
    const pasta = path.join(tmp, nome.replace(/\W+/g, '_'));
    fs.mkdirSync(pasta);
    for (const f of fs.readdirSync(JOGO)) if (f.endsWith('.blood')) fs.copyFileSync(path.join(JOGO, f), path.join(pasta, f));
    const alvo = path.join(pasta, arq), t = fs.readFileSync(alvo, 'utf8');
    if (!t.includes(de)) { diz(false, `${script} ${nome}`, '(o trecho a mudar sumiu do código)'); continue; }
    fs.writeFileSync(alvo, t.replace(de, para));
    const r = spawnSync('node', [path.join(AQUI, script), pasta], { encoding: 'utf8' });
    const linha = (r.stdout.split('\n').find(l => l.includes(nome.split(' ')[0] + ' ')) || '').split(' ')[0];
    diz(r.status !== 0, `${script} ${nome}`, `(sai ${r.status}, agora ${linha || '?'})`);
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

// ---------- mutantes dos testes Blood ----------
// Cada um muda uma conta do teste para o lado errado e precisa cair. O último mostra o que SIM10b supõe: ate(0) para o jogo.
const original = fs.readFileSync(path.join(JOGO, 'prova_simulacao_tests.blood'), 'utf8');
const TROCAS = [
  ['SIM00', '(zero / zero).to_u32() == 0', '(zero / zero).to_u32() == 1'],
  ['SIM08', '        let f = FROTA[i]\n', '        let f = Ficha { nc: 0, ..FROTA[i] }\n'],
  ['SIM09', 'assert FROTA[FUSCA].rua / carros < 1.0', 'assert FROTA[FUSCA].rua / carros < 0.0001'],
  ['SIM10', 'for n in [1u64, 2, 3, 7, 16, 75, 9000] { assert s.ate(n) < n }', 'for n in [1u64, 2, 0] { assert s.ate(n) <= n }'],
  ['SIM11', '        assert !m2.pil.tem\n', '        assert !m2.pil.tem\n        p.larga_linha(m.pil.lin)\n'],
  ['SIM12', 'let dt = limita(zero / zero, 0.0005, 0.1)', 'let dt = limita(zero, 0.0005, 0.1)'],
  ['SIM13', 'gorjeta(std.f32.min(resta, prazo), prazo, cuidado, s)', 'gorjeta(resta * 3.0 + prazo, prazo, cuidado, s)'],
];
let mutado = original.replace(/test "(SIM\d+)/g, 'test "mutante $1');
const faltou = TROCAS.filter(([, de]) => !mutado.includes(de));
for (const [id] of faltou) diz(false, `blood ${id}`, '(o trecho a mudar sumiu do teste)');
for (const [, de, para] of TROCAS) mutado = mutado.replace(de, para);
const ARQ = path.join(JOGO, 'prova_simulacao_mutante_tests.blood');
fs.writeFileSync(ARQ, mutado);
try {
  const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.20:${process.env.PATH}` };
  const r = spawnSync('blood', ['test', '--engine', 'vm', 'jogo/prova_simulacao_mutante_tests.blood'], { cwd: path.join(RAIZ, 'blood'), env, encoding: 'utf8', timeout: 58000 });
  const saida = (r.stdout || '') + (r.stderr || '');
  for (const [id] of TROCAS) {
    const m = new RegExp(`^jogo\\.mutante ${id}[^\\n]*\\n\\s+(fail|timeout)[^:]*: ?([\\w ]*)`, 'm').exec(saida);
    diz(!!m, `blood ${id}`, m ? `(${m[1]}: ${m[2].trim()})` : '');
  }
  if (!/integer_overflow/.test(/jogo\.mutante SIM10[^\n]*\n[^\n]*/.exec(saida)?.[0] || '')) diz(false, 'blood SIM10 ate(0)', '(esperava integer_overflow)');
  else console.log('pego blood SIM10 ate(0) para o jogo com integer_overflow');
} finally { fs.rmSync(ARQ, { force: true }); }
process.exit(ruins ? 1 : 0);
