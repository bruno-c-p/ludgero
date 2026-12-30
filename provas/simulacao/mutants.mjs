import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const GAME = path.join(ROOT, 'blood/jogo');
let bad = 0;
const report = (ok, name, extra = '') => { console.log(`${ok ? 'caught' : 'ESCAPED'} ${name}${extra ? ' ' + extra : ''}`); if (!ok) bad++; };

const MUTANTS = [
  ['indices.mjs', 'SIM01', 'vida.blood', '    j.carros.push(c)\n    j.mots.push(m)\n', '    j.carros.push(c)\n'],
  ['indices.mjs', 'SIM02', 'vida.blood', '    j.carros.push(c)\n    j.mots.push(m)\n', '    j.carros.push(c)\n    j.mots.push(m)\n    j.meu = j.carros.len() - 1\n'],
  ['indices.mjs', 'SIM03', 'vida.blood', 'let fora = if i == j.meu || v.sala', 'let fora = if v.sala'],
  ['indices.mjs', 'SIM04', 'rede.blood', 'if i == j.meu || c.sala || c.dono == .Jogador || (so_deles', 'if i == j.meu || c.sala || (so_deles'],
  ['indices.mjs', 'SIM03 empty street', 'vida.blood', 'if i == j.meu || j.carros[i].dono == .Jogador { i += 1 }', 'if j.carros[i].dono == .Jogador { i += 1 }'],
  ['indices.mjs', 'SIM04 empty street', 'vida.blood', 'if i == j.meu || j.carros[i].dono == .Jogador { i += 1 }', 'if i == j.meu { i += 1 }'],
  ['indices.mjs', 'SIM04b', 'cacamba.blood', '    let i = j.eu.sobre\n', '    let i = j.eu.sobre\n    match j.dirige { .Some(c) => j.carros[c].dono = .Ninguem\n .None => {} }\n'],
  ['indices.mjs', 'SIM05', 'jogo.blood', 'if !mole && !j.embarque.tem && !j.treinando() { j.fica_junto() }', 'if !j.embarque.tem { j.fica_junto() }'],
  ['indices.mjs', 'SIM03 truck', 'vida.blood', 'if v.dono != .Transito || !FROTA[v.tipo].caminhao || v.sala', 'if v.dono != .Transito || v.sala'],
  ['indices.mjs', 'SIM07 truck', 'vida.blood', '            j.vida.troca = j.tempo + DESCE_CAMINHAO\n            break\n', '            j.vida.troca = j.tempo + DESCE_CAMINHAO\n'],
  ['indices.mjs', 'SIM06', 'vida.blood', '    if j.eu.salto != NAO { j.eu.salto = NAO }\n', '    if j.eu.salto != NAO { j.eu.salto = NAO }\n    for k in 0..j.quedas.l.len() { if j.quedas.l[k].solta.0 > i { j.quedas.l[k].solta.0 -= 1 } }\n'],
  ['indices.mjs', 'SIM07', 'vida.blood', '        if c.dorme() { continue }\n', '        if c.dorme() { continue }\n        if c.morreu() { j.some(i) }\n'],
  ['indices.mjs', 'SIM14', 'rede.blood', '            if j.carona == .Some(c) { j.desce_carona() }\n', '            if j.carona == .Some(c) { j.desce_carona() }\n            j.embarca(c, 1)\n'],
  ['lines.mjs', 'SIM11', 'policia.blood', 'vmax: 9.0, gy: v.yaw, dentro: j.mots[i].dentro }', 'vmax: 9.0, gy: v.yaw, dentro: j.mots[i].dentro, pil: j.mots[i].pil }'],
  ['lines.mjs', 'SIM11 another swap', 'alvo.blood', "    let id = j.expulsa(i, if vx", "    j.mots[i] = Motorista {}\n    let id = j.expulsa(i, if vx"],
  ['draws.mjs', 'SIM10b new guard', 'entrega.blood', '    for _ in 0..400u64 {\n        if contas >= 6 { break }', '    if j.ruas.ruas.len() == 0 { return }\n    for _ in 0..400u64 {\n        if contas >= 6 { break }'],
  ['draws.mjs', 'SIM10b guard removed', 'vida.blood', 'priv fn solta_um(mut j: Jogo, x: f32, z: f32, cheio: bool, max: f32, no_transito: f32) {\n    if j.vida.ruas.len() == 0 { return }\n', 'priv fn solta_um(mut j: Jogo, x: f32, z: f32, cheio: bool, max: f32, no_transito: f32) {\n'],
];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'simulation-mutant-'));
try {
  for (const [script, name, file, from, to] of MUTANTS) {
    const folder = path.join(tmp, name.replace(/\W+/g, '_'));
    fs.mkdirSync(folder);
    for (const f of fs.readdirSync(GAME)) if (f.endsWith('.blood')) fs.copyFileSync(path.join(GAME, f), path.join(folder, f));
    const target = path.join(folder, file), t = fs.readFileSync(target, 'utf8');
    if (!t.includes(from)) { report(false, `${script} ${name}`, '(the snippet to change is gone from the code)'); continue; }
    fs.writeFileSync(target, t.replace(from, to));
    const r = spawnSync('node', [path.join(HERE, script), folder], { encoding: 'utf8' });
    const id = name.split(' ')[0], line = (r.stdout.split('\n').find(l => l.includes(id + ' ')) || '').split(' ')[0];
    report(r.status !== 0 && r.stderr.includes(script === 'indices.mjs' ? `${id} expected` : 'changed: '), `${script} ${name}`, `(exit ${r.status}, now ${line || '?'})`);
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

const original = fs.readFileSync(path.join(GAME, 'prova_simulacao_tests.blood'), 'utf8');
const SWAPS = [
  ['SIM00', '(zero / zero).to_u32() == 0', '(zero / zero).to_u32() == 1'],
  ['SIM08', '        let f = FROTA[i]\n', '        let f = Ficha { nc: 0, ..FROTA[i] }\n'],
  ['SIM09', 'assert FROTA[FUSCA].rua / carros < 1.0', 'assert FROTA[FUSCA].rua / carros < 0.0001'],
  ['SIM10', 'for n in [1u64, 2, 3, 7, 16, 75, 9000] { assert s.ate(n) < n }', 'for n in [1u64, 2, 0] { assert s.ate(n) <= n }'],
  ['SIM11', '        assert !m2.pil.tem\n', '        assert !m2.pil.tem\n        p.larga_linha(m.pil.lin)\n'],
  ['SIM12', 'let dt = limita(zero / zero, 0.0005, 0.1)', 'let dt = limita(zero, 0.0005, 0.1)'],
  ['SIM13', 'gorjeta(std.f32.min(resta, prazo), prazo, cuidado, s)', 'gorjeta(resta * 3.0 + prazo, prazo, cuidado, s)'],
];
let mutated = original.replace(/test "(SIM\d+)/g, 'test "mutante $1');
const missing = SWAPS.filter(([, from]) => !mutated.includes(from));
for (const [id] of missing) report(false, `blood ${id}`, '(the snippet to change is gone from the test)');
for (const [, from, to] of SWAPS) mutated = mutated.replace(from, to);
const MUTANT_FILE = path.join(GAME, 'prova_simulacao_mutante_tests.blood');
fs.writeFileSync(MUTANT_FILE, mutated);
try {
  const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.28:${process.env.PATH}` };
  const r = spawnSync('blood', ['test', '--engine', 'vm', 'jogo/prova_simulacao_mutante_tests.blood'], { cwd: path.join(ROOT, 'blood'), env, encoding: 'utf8', timeout: 58000 });
  const output = (r.stdout || '') + (r.stderr || '');
  for (const [id] of SWAPS) {
    const m = new RegExp(`^jogo\\.mutante ${id}[^\\n]*\\n\\s+(fail|timeout)[^:]*: ?([\\w ]*)`, 'm').exec(output);
    report(!!m, `blood ${id}`, m ? `(${m[1]}: ${m[2].trim()})` : '');
  }
  if (!/integer_overflow/.test(/jogo\.mutante SIM10[^\n]*\n[^\n]*/.exec(output)?.[0] || '')) report(false, 'blood SIM10 ate(0)', '(expected integer_overflow)');
  else console.log('caught blood SIM10 ate(0) stops the game with integer_overflow');
} finally { fs.rmSync(MUTANT_FILE, { force: true }); }
process.exit(bad ? 1 : 0);
