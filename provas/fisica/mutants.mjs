import fs from 'fs'; import path from 'path'; import os from 'os'; import zlib from 'zlib'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const GAME = path.join(ROOT, 'blood/jogo'), SERVER = path.join(ROOT, 'blood/server'), PEOPLE = path.join(ROOT, 'game/gente/gente.bin');
let bad = 0;
const report = (ok, name, extra = '') => { console.log(`${ok ? 'caught' : 'ESCAPED'} ${name}${extra ? ' ' + extra : ''}`); if (!ok) bad++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'physics-mutant-'));

const copy = (name, change) => {
  const folder = path.join(tmp, name.replace(/\W+/g, '_')); fs.mkdirSync(folder);
  for (const f of fs.readdirSync(GAME)) if (f.endsWith('.blood')) fs.copyFileSync(path.join(GAME, f), path.join(folder, f));
  for (const f of ['update', 'street', 'room', 'join', 'events']) fs.copyFileSync(path.join(SERVER, f + '.blood'), path.join(folder, f + '.blood')); fs.copyFileSync(PEOPLE, path.join(folder, 'gente.bin'));
  return change(folder) === false ? null : folder;
};
const swap = (file, from, to) => folder => { const a = path.join(folder, file), t = fs.readFileSync(a, 'utf8'); if (!t.includes(from)) return false; fs.writeFileSync(a, t.replace(from, to)); };
const skeleton = change => folder => {
  const a = path.join(folder, 'gente.bin'), b = zlib.gunzipSync(fs.readFileSync(a)), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n));
  change(J); let h = Buffer.from(JSON.stringify(J)); h = Buffer.concat([h, Buffer.alloc((4 - h.length % 4) % 4, 32)]);
  const c = Buffer.alloc(4); c.writeUInt32LE(h.length); fs.writeFileSync(a, zlib.gzipSync(Buffer.concat([c, h, b.subarray(4 + n)])));
};

const MUTANTS = [
  ['sim03.mjs', 'SIM03 conta_rua sends the Fusca', swap('rede.blood', 'if c.sala || c.longe > 0 || i == j.meu ||', 'if c.sala || c.longe > 0 ||')],
  ['sim03.mjs', 'SIM03 chega_vivo finds the Fusca', swap('rede.blood', '    if i != NAO && (j.carros[i].sala || j.carros[i].dono == .Jogador) { return }\n', '    if i == NAO && nid == 1u64 << 32 { i = j.meu }\n    if i != NAO && (j.carros[i].sala || j.carros[i].dono == .Jogador) { return }\n')],
  ['sim03.mjs', 'SIM03 Fusca with vaga', swap('vida.blood', 'j.mots[j.meu] = Motorista { fixo: 1 }', 'j.mots[j.meu] = Motorista { fixo: 1, vaga: DA_PRACA }')],
  ['sim03.mjs', 'SIM03 new vehicle nid', swap('policia.blood', '        j.entra_carro(c, Motorista { dentro: 2 })', '        j.entra_carro(Carrinho { nid: 1u64 << 32, ..c }, Motorista { dentro: 2 })')],
  ['sim03.mjs', 'SIM03 room creates a live entity outside the v list', swap('street.blood', '    r.show(k, comes, false)\n', '    r.live.insert("x", r.live.values_view()[0].clone())\n    r.show(k, comes, false)\n')],
  ['data.mjs', 'FIS07 parent after the child', skeleton(J => { J.pai[5] = 30; })],
  ['data.mjs', 'FIS07 chain too deep', skeleton(J => { J.pai = J.pai.map((_, k) => k === 0 ? -1 : k - 1); })],
  ['data.mjs', 'FIS08 act without a frame', skeleton(J => { J.ac[2].n = 0; })],
  ['data.mjs', 'FIS08 levanta reads past the act', swap('levanta.blood', 'const DO_CHAO: [f32; 2] = [10.0, 3.0]', 'const DO_CHAO: [f32; 2] = [200.0, 3.0]')],
  ['data.mjs', 'FIS06 curve with a step', swap('equilibrio.blood', '(6.0, 0.4), (9.0, 0.44)', '(6.0, 0.4), (6.0, 0.44)')],
];
try {
  for (const [script, name, change] of MUTANTS) {
    const folder = copy(name, change);
    if (!folder) { report(false, `${script} ${name}`, '(the snippet to change is gone from the code)'); continue; }
    const args = script === 'sim03.mjs' ? [folder, folder] : [path.join(folder, 'gente.bin'), folder];
    const r = spawnSync('node', [path.join(HERE, script), ...args], { encoding: 'utf8' });
    const id = name.split(' ')[0], line = (r.stdout.split('\n').find(l => l.includes(` ${id} `)) || '').split(' ')[0];
    report(r.status !== 0, `${script} ${name}`, `(exit ${r.status}, now ${line || '?'})`);
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

const original = fs.readFileSync(path.join(GAME, 'fisica_tests.blood'), 'utf8');
const SWAPS = [
  ['FIS01', '            let f = FROTA[i]\n', '            let f = Ficha { tras: 0.0, ..FROTA[i] }\n'],
  ['FIS02', 'let h: f32 = 0.1 / std.f32.ceil(0.1 / 0.02)', 'let h: f32 = 0.5'],
  ['FIS03', 'let af = (f - f0) / zero', 'let af = (f - f0) / 0.0005f32'],
  ['FIS04', 'let dt = limita(0.0004 + k.to_f32() * 0.000005, 0.0005, 0.1)', 'let dt = 0.0004 + k.to_f32() * 0.000005'],
  ['FIS05', 'perna_ate(0.0, 0.0, 0.0, 0.45, 0.45)', 'perna_ate(0.0, 0.0, 0.0, 0.45, 0.44)'],
];
let mutated = original.replace(/test "(FIS\d+)/g, 'test "mutante $1');
for (const [id, from, to] of SWAPS) { if (!mutated.includes(from)) report(false, `blood ${id}`, '(the snippet to change is gone from the test)'); mutated = mutated.replace(from, to); }
const MUTANT_FILE = path.join(GAME, 'fisica_mutante_tests.blood');
fs.writeFileSync(MUTANT_FILE, mutated);
try {
  const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.28:${process.env.PATH}` };
  const r = spawnSync('blood', ['test', '--engine', 'vm', 'jogo/fisica_mutante_tests.blood'], { cwd: path.join(ROOT, 'blood'), env, encoding: 'utf8', timeout: 58000 });
  const output = (r.stdout || '') + (r.stderr || '');
  for (const [id] of SWAPS) {
    const m = new RegExp(`^jogo\\.mutante ${id}[^\\n]*\\n\\s+(fail|timeout)`, 'm').exec(output);
    report(!!m, `blood ${id}`, m ? `(${m[1]})` : '');
  }
} finally { fs.rmSync(MUTANT_FILE, { force: true }); }
console.log(bad ? `${bad} mutants escaped` : 'all mutants were caught');
process.exit(bad ? 1 : 0);
