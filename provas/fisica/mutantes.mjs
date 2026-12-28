// Quebra cada verificação de propósito, numa cópia, e confere que ela falha. O produto não é tocado:
// os scripts leem cópias em pasta temporária, e os testes Blood rodam de um arquivo de teste novo que é apagado no fim.
// Uso: node provas/fisica/mutantes.mjs
import fs from 'fs'; import path from 'path'; import os from 'os'; import zlib from 'zlib'; import { spawnSync } from 'child_process'; import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '../..');
const JOGO = path.join(RAIZ, 'blood/jogo'), SALA = path.join(RAIZ, 'servidor/src/sala.js'), GENTE = path.join(RAIZ, 'game/gente/gente.bin');
let ruins = 0;
const diz = (ok, nome, extra = '') => { console.log(`${ok ? 'pego' : 'ESCAPOU'} ${nome}${extra ? ' ' + extra : ''}`); if (!ok) ruins++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fisica-mutante-'));

// cópia de blood/jogo, sala.js e gente.bin; `muda` altera a cópia
const copia = (nome, muda) => {
  const pasta = path.join(tmp, nome.replace(/\W+/g, '_')); fs.mkdirSync(pasta);
  for (const f of fs.readdirSync(JOGO)) if (f.endsWith('.blood')) fs.copyFileSync(path.join(JOGO, f), path.join(pasta, f));
  fs.copyFileSync(SALA, path.join(pasta, 'sala.js')); fs.copyFileSync(GENTE, path.join(pasta, 'gente.bin'));
  return muda(pasta) === false ? null : pasta;
};
const troca = (arq, de, para) => pasta => { const a = path.join(pasta, arq), t = fs.readFileSync(a, 'utf8'); if (!t.includes(de)) return false; fs.writeFileSync(a, t.replace(de, para)); };
const esqueleto = muda => pasta => {
  const a = path.join(pasta, 'gente.bin'), b = zlib.gunzipSync(fs.readFileSync(a)), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n));
  muda(J); let h = Buffer.from(JSON.stringify(J)); h = Buffer.concat([h, Buffer.alloc((4 - h.length % 4) % 4, 32)]);
  const c = Buffer.alloc(4); c.writeUInt32LE(h.length); fs.writeFileSync(a, zlib.gzipSync(Buffer.concat([c, h, b.subarray(4 + n)])));
};

const MUTANTES = [
  ['sim03.mjs', 'SIM03 conta_rua manda o Fusca', troca('rede.blood', 'if c.sala || c.longe > 0 || i == j.meu ||', 'if c.sala || c.longe > 0 ||')],
  ['sim03.mjs', 'SIM03 chega_vivo acha o Fusca', troca('rede.blood', '    if i != NAO && (j.carros[i].sala || j.carros[i].dono == .Jogador) { return }\n', '    if i == NAO && nid == 1u64 << 32 { i = j.meu }\n    if i != NAO && (j.carros[i].sala || j.carros[i].dono == .Jogador) { return }\n')],
  ['sim03.mjs', 'SIM03 Fusca com vaga', troca('vida.blood', 'j.mots[j.meu] = Motorista { fixo: 1 }', 'j.mots[j.meu] = Motorista { fixo: 1, vaga: DA_PRACA }')],
  ['sim03.mjs', 'SIM03 nid novo de veículo', troca('policia.blood', '        j.entra_carro(c, Motorista { dentro: 2 })', '        j.entra_carro(Carrinho { nid: 1u64 << 32, ..c }, Motorista { dentro: 2 })')],
  ['sim03.mjs', 'SIM03 sala cria vivo fora da lista v', troca('sala.js', "    this.mostra(ws, eu.i, vem);", "    this.vivos.set('x', { dono: eu.i, em: 0, sabe: new Set() }); this.mostra(ws, eu.i, vem);")],
  ['dados.mjs', 'FIS07 pai depois do filho', esqueleto(J => { J.pai[5] = 30; })],
  ['dados.mjs', 'FIS07 cadeia funda demais', esqueleto(J => { J.pai = J.pai.map((_, k) => k === 0 ? -1 : k - 1); })],
  ['dados.mjs', 'FIS08 ato sem quadro', esqueleto(J => { J.ac[2].n = 0; })],
  ['dados.mjs', 'FIS08 levanta lê além do ato', troca('levanta.blood', 'const DO_CHAO: [f32; 2] = [10.0, 3.0]', 'const DO_CHAO: [f32; 2] = [200.0, 3.0]')],
  ['dados.mjs', 'FIS06 curva com degrau', troca('equilibrio.blood', '(6.0, 0.4), (9.0, 0.44)', '(6.0, 0.4), (6.0, 0.44)')],
];
try {
  for (const [script, nome, muda] of MUTANTES) {
    const pasta = copia(nome, muda);
    if (!pasta) { diz(false, `${script} ${nome}`, '(o trecho a mudar sumiu do código)'); continue; }
    const args = script === 'sim03.mjs' ? [pasta, path.join(pasta, 'sala.js')] : [path.join(pasta, 'gente.bin'), pasta];
    const r = spawnSync('node', [path.join(AQUI, script), ...args], { encoding: 'utf8' });
    const id = nome.split(' ')[0], linha = (r.stdout.split('\n').find(l => l.includes(` ${id} `)) || '').split(' ')[0];
    diz(r.status !== 0, `${script} ${nome}`, `(sai ${r.status}, agora ${linha || '?'})`);
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

// ---------- mutantes do teste Blood: cada um muda uma conta para o lado errado e precisa cair ----------
const original = fs.readFileSync(path.join(JOGO, 'fisica_tests.blood'), 'utf8');
const TROCAS = [
  ['FIS01', '            let f = FROTA[i]\n', '            let f = Ficha { tras: 0.0, ..FROTA[i] }\n'],
  ['FIS02', 'let h: f32 = 0.1 / std.f32.ceil(0.1 / 0.02)', 'let h: f32 = 0.5'],
  ['FIS03', 'let af = (f - f0) / zero', 'let af = (f - f0) / 0.0005f32'],
  ['FIS04', 'let dt = limita(0.0004 + k.to_f32() * 0.000005, 0.0005, 0.1)', 'let dt = 0.0004 + k.to_f32() * 0.000005'],
  ['FIS05', 'perna_ate(0.0, 0.0, 0.0, 0.45, 0.45)', 'perna_ate(0.0, 0.0, 0.0, 0.45, 0.44)'],
];
let mutado = original.replace(/test "(FIS\d+)/g, 'test "mutante $1');
for (const [id, de, para] of TROCAS) { if (!mutado.includes(de)) diz(false, `blood ${id}`, '(o trecho a mudar sumiu do teste)'); mutado = mutado.replace(de, para); }
const ARQ = path.join(JOGO, 'fisica_mutante_tests.blood');
fs.writeFileSync(ARQ, mutado);
try {
  const env = { ...process.env, BLOOD_CC: '/opt/homebrew/opt/llvm@20/bin/clang', PATH: `${os.homedir()}/.blood/toolchains/v0.0.20:${process.env.PATH}` };
  const r = spawnSync('blood', ['test', '--engine', 'vm', 'jogo/fisica_mutante_tests.blood'], { cwd: path.join(RAIZ, 'blood'), env, encoding: 'utf8', timeout: 58000 });
  const saida = (r.stdout || '') + (r.stderr || '');
  for (const [id] of TROCAS) {
    const m = new RegExp(`^jogo\\.mutante ${id}[^\\n]*\\n\\s+(fail|timeout)`, 'm').exec(saida);
    diz(!!m, `blood ${id}`, m ? `(${m[1]})` : '');
  }
} finally { fs.rmSync(ARQ, { force: true }); }
console.log(ruins ? `${ruins} mutantes escaparam` : 'todos os mutantes foram pegos');
process.exit(ruins ? 1 : 0);
