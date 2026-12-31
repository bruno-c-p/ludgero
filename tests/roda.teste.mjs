import { describe, test } from 'node:test'; import assert from 'node:assert/strict'; import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';

const FALSO = `import { spawn } from 'child_process'; import fs from 'fs'; import path from 'path';
const nome = path.basename(import.meta.filename, '.mjs'), tem = v => (process.env[v] || '').split(',').includes(nome);
console.log('1 arquivos na abertura, 1 para segurar'); if (tem('DEMORA')) await new Promise(r => setTimeout(r, 60000));
if (tem('SERVE')) { const p = spawn('sleep', ['60'], { detached: true, stdio: 'ignore' }); fs.writeFileSync(process.env.PID, String(p.pid)); await new Promise(() => setInterval(() => { }, 1000)); }
if (process.env.ESPERA && tem('ESPERAM')) for (let i = 0; i < 500 && !fs.existsSync(process.env.ESPERA); i++) await new Promise(r => setTimeout(r, 20));
process.exit(tem('FALHA') ? 1 : 0);`;
const falso = f => `// ${f}\n${FALSO}`;
const VAZIOS = ['game/blood/index.html', 'game/blood/ponte.js', 'game/blood/rede.js', 'game/blood/ajudantes.js', 'game/blood/aperta.js', 'game/js/aperto.js', 'game/blood/jogo.wasm', 'blood/jogo/aperto.blood', 'servidor/src/index.js', 'servidor/wrangler.jsonc', 'servidor/package-lock.json', 'servidor/teste.mjs', 'servidor/telemetria.mjs', 'servidor/visit-lines.mjs', 'servidor/teste-telemetria.mjs', 'servidor/teste-telemetria-sessoes.mjs', 'tests/quadros/contas.mjs', 'README.md'];

function projeto(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'roda-teste-')), raiz = path.join(base, 'jogo'); t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const grava = (f, texto) => { const a = path.join(raiz, f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, texto); };
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { cwd: raiz });
  const commit = (f, texto) => { if (f) grava(f, texto); git('add', '-A'); git('commit', '-qm', 'x'); };
  for (const f of VAZIOS) grava(f, 'x\n'); for (const f of ['startup_files', 'packs']) grava(`pipeline/blood/${f}.json`, '{}'); grava('pipeline/blood/versao.mjs', "if (process.env.VELHO) { console.error('Run pipeline/blood/compila.sh'); process.exit(1); }"); grava('servidor/published.txt', 'game\nblood\nservidor/src\nservidor/wrangler.jsonc\nservidor/package-lock.json\n');
  for (const f of fs.readdirSync(path.join(import.meta.dirname, 'blood'))) grava('tests/blood/' + f, falso(f));
  for (const f of ['tests/quadros/teste.mjs', 'tests/roda.teste.mjs', 'tests/propriedades/rua.test.mjs', 'pipeline/frota/vehicle_file.mjs']) grava(f, falso(f));
  fs.copyFileSync(path.join(import.meta.dirname, 'roda.mjs'), path.join(raiz, 'tests/roda.mjs')); grava('tests/affected.test.mjs', falso('affected')); grava('pipeline/pack.mjs', 'x\n'); grava('pipeline/ground.mjs', 'x\n'); grava('pipeline/detail/yards.mjs', 'x\n'); git('init', '-q'); commit();
  const roda = (args, env = {}, aoLer = () => { }) => new Promise(r => {
    const p = spawn(process.execPath, ['tests/roda.mjs', ...args], { cwd: raiz, env: { ...process.env, VAGAS: '4', LUDGERO_TESTES: path.join(base, 'anotados'), NODE_TEST_CONTEXT: undefined, ...env } }); let texto = ''; aoLer(texto, p);
    p.stdout.on('data', d => { texto += d; aoLer(texto, p); }); p.stderr.on('data', d => { texto += d; }); p.on('close', codigo => r({ codigo, texto, rodou: [...texto.matchAll(/^(?:ok|RUIM) +(.+?), \d+ s/gm)].map(m => m[1]).sort() }));
  });
  const playwright = versao => {
    const grava = (f, texto) => { const a = path.join(base, 'mod/playwright', f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, texto); };
    grava('package.json', JSON.stringify({ name: 'playwright', version: versao })); grava('index.js', 'exports.chromium = { launch: async () => ({ newPage: async () => ({ evaluate: async () => process.env.PLACA }), close: async () => { } }) };');
    return { NODE_PATH: path.join(base, 'mod') };
  };
  return { base, raiz, grava, commit, roda, playwright };
}
const SEM_FALSO = { skip: fs.existsSync('/usr/lib/node_modules/playwright') };
const DOIS = ['horas', 'pausa'], paraDepoisDe = nome => (texto, p) => { if (texto.includes(`ok         ${nome},`)) p.kill('SIGTERM'); };

describe('roda.mjs', { concurrency: 4 }, () => {
  test('rodada interrompida guarda o que já passou', async t => {
    const { roda } = projeto(t), r = await roda(DOIS, { DEMORA: 'pausa' }, paraDepoisDe('horas'));
    assert.equal(r.codigo, 143); assert.deepEqual((await roda(DOIS)).rodou, ['pausa']);
  });

  test('só repete o que a mudança alcança', async t => {
    const { roda, commit, grava } = projeto(t);
    assert.deepEqual((await roda(DOIS)).rodou, DOIS); assert.deepEqual((await roda(DOIS)).rodou, []);
    commit('README.md', 'outro\n'); assert.deepEqual((await roda(DOIS)).rodou, []);
    commit('tests/blood/pausa.mjs', falso('pausa.mjs') + '\n'); assert.deepEqual((await roda(DOIS)).rodou, ['pausa']);
    commit('game/blood/jogo.wasm', 'outro\n'); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
    commit('blood/jogo/aperto.blood', 'outro\n'); assert.deepEqual((await roda(DOIS)).rodou, DOIS); assert.deepEqual((await roda(DOIS)).rodou, []);
    grava('game/blood/jogo.wasm', 'fora do commit\n'); assert.deepEqual((await roda(DOIS)).rodou, DOIS); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
    commit(); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
  });

  test('does not run the game with an old jogo.wasm, and says what to run', async t => {
    const { roda } = projeto(t), r = await roda(DOIS, { VELHO: '1' });
    assert.equal(r.codigo, 2); assert.deepEqual(r.rodou, []); assert.match(r.texto, /Run pipeline\/blood\/compila\.sh/); assert.deepEqual((await roda(['executor', '--exato'], { VELHO: '1' })).rodou, ['executor']);
  });

  test('falha não é guardada e apaga o que tinha passado', async t => {
    const { roda } = projeto(t), ruim = await roda(DOIS, { FALHA: 'horas' });
    assert.equal(ruim.codigo, 1); assert.match(ruim.texto, /FALHOU {2}horas/); assert.deepEqual((await roda(DOIS)).rodou, ['horas']);
    assert.equal((await roda(['horas', '--de-novo'], { FALHA: 'horas' })).codigo, 1); assert.deepEqual((await roda(DOIS)).rodou, ['horas']);
  });

  test('arquivo mudado durante a rodada não vale para quem ainda rodava', async t => {
    const { base, roda, commit } = projeto(t), solta = path.join(base, 'solta'); const anotados = path.join(base, 'anotados');
    const vigia = setInterval(() => { if (!fs.existsSync(anotados) || !fs.readdirSync(anotados).some(f => f.endsWith('.json'))) return; clearInterval(vigia); commit('game/blood/jogo.wasm', 'outro\n'); fs.writeFileSync(solta, ''); }, 20);
    t.after(() => clearInterval(vigia)); const r = await roda(DOIS, { ESPERA: solta, ESPERAM: 'pausa' });
    assert.match(r.texto, /mudaram durante a rodada/); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
    commit('game/blood/jogo.wasm', 'x\n'); assert.deepEqual((await roda(DOIS)).rodou, ['pausa']);
  });

  test('the full startup, the longest test, starts before a test of the same size', async t => {
    const { roda } = projeto(t), r = await roda(['abertura completa em pacotes no celular', 'pausa', '--exato', '--tudo'], { VAGAS: '2' });
    assert.equal(r.codigo, 0); assert.match(r.texto, /ok +abertura completa em pacotes no celular,[\s\S]*ok +pausa,/);
  });

  test('abertura completa vale assim que as quatro passam, e volta quando falha ou o carregamento muda', async t => {
    const { roda, commit } = projeto(t), lista = async () => (await roda(['--lista'])).texto;
    assert.match(await lista(), /Abertura completa/);
    let texto = ''; await roda(['abertura', 'horas'], { DEMORA: 'horas' }, (s, p) => { texto = s; if ((s.match(/^ok +abertura completa/gm) || []).length === 4) p.kill('SIGTERM'); });
    commit('game/blood/jogo.wasm', 'outro\n'); assert.match(await lista(), /Abertura curta/, texto);
    commit('game/blood/ponte.js', 'outro\n'); assert.match(await lista(), /Abertura completa/);
    await roda(['abertura']); assert.match(await lista(), /Abertura curta/);
    assert.equal((await roda(['abertura', '--tudo', '--de-novo'], { FALHA: 'abertura' })).codigo, 1); assert.match(await lista(), /Abertura completa/);
  });

  describe('second pass of a complete startup', () => {
    // Holds nine made-up files, or the ones named in the arguments, and writes down how it was called. FIRST and SECOND say which files fail in each pass.
    const STARTUP = `import fs from 'fs'; const args = process.argv.slice(2), calls = process.env.CALLS, only = args.filter(a => !a.startsWith('--') && a !== 'pac/');
const again = fs.existsSync(calls), list = v => (process.env[v] || '').split(',').filter(Boolean); fs.appendFileSync(calls, args.join(' ') + '\\n');
const held = Array.from({ length: 9 }, (_, i) => '/f' + i).filter(f => (!only.length || only.includes(f)) && !(again && only.length && list('MISSING').includes(f))), bad = list(again ? 'SECOND' : 'FIRST');
console.log('9 arquivos na abertura,', held.length, 'para segurar'); let n = 0; for (const f of held) { const b = bad.includes(f); n += b; console.log(b ? 'RUIM' : 'ok', f, '1 s '); }
if (!again && process.env.DIES) process.exit(1); console.log(n ? n + ' travaram' : 'todos abriram'); process.exit(n ? 1 : 0);`;
    const calls = async (t, env, name = 'abertura completa') => { const { base, roda, commit } = projeto(t), f = path.join(base, 'calls'); commit('tests/blood/abertura.mjs', STARTUP); const r = await roda([name, '--exato'], { CALLS: f, ...env }); return { ...r, calls: fs.readFileSync(f, 'utf8').split('\n').slice(0, -1) }; };

    test('repeats only the files that failed, with the same options', async t => {
      const r = await calls(t, { FIRST: '/f2,/f7' }, 'abertura completa no celular'); assert.deepEqual(r.calls, ['--toque', '--toque /f2 /f7']); assert.equal(r.codigo, 3); assert.match(r.texto, /INSTÁVEL {2}abertura completa no celular/);
    });
    test('holds every file that failed, four at a time', async t => {
      const r = await calls(t, { FIRST: '/f0,/f1,/f2,/f3,/f4,/f5' }); assert.deepEqual(r.calls, ['', '/f0 /f1 /f2 /f3', '/f4 /f5']); assert.equal(r.codigo, 3);
    });
    test('fails when a file fails again, and stops there', async t => {
      const r = await calls(t, { FIRST: '/f0,/f1,/f2,/f3,/f4,/f5', SECOND: '/f3' }); assert.deepEqual(r.calls, ['', '/f0 /f1 /f2 /f3']); assert.equal(r.codigo, 1); assert.match(r.texto, /FALHOU {2}abertura completa/);
    });
    test('fails when only the last group fails again', async t => {
      const r = await calls(t, { FIRST: '/f0,/f1,/f2,/f3,/f4,/f5', SECOND: '/f5' }); assert.equal(r.calls.length, 3); assert.equal(r.codigo, 1);
    });
    test('repeats everything when a file was not held again', async t => {
      for (const FIRST of ['/f2', '/f2,/f7']) { const r = await calls(t, { FIRST, MISSING: '/f2' }); assert.deepEqual(r.calls, ['', FIRST.replace(',', ' '), '']); assert.equal(r.codigo, 3); }
    });
    test('repeats everything when the first pass did not get to the end', async t => {
      assert.deepEqual((await calls(t, { FIRST: '/f2', DIES: '1' })).calls, ['', '']);
    });
  });

  test('sem LUDGERO_TESTES guarda na pasta da pessoa', { skip: fs.existsSync('/mnt/project-files') }, async t => {
    const { base, roda } = projeto(t), env = { HOME: base, LUDGERO_TESTES: '' };
    assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']); assert.deepEqual((await roda(['horas'], env)).rodou, []);
    assert.equal(fs.readdirSync(path.join(base, '.cache/ludgero-testes')).length, 1);
  });

  test('outra versão do Playwright repete', SEM_FALSO, async t => {
    const { roda, playwright } = projeto(t), env = playwright('1.0.0');
    assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']); assert.deepEqual((await roda(['horas'], env)).rodou, []);
    playwright('2.0.0'); assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']);
  });

  test('outra versão do sistema repete os testes e a abertura completa', async t => {
    const { base, roda } = projeto(t), f = path.join(base, 'sistema.mjs'); fs.writeFileSync(f, "import os from 'node:os'; os.release = () => '99.0.0';"); const env = { NODE_OPTIONS: `--import=${pathToFileURL(f)}` };
    await roda(['abertura', 'horas']); assert.match((await roda(['--lista'])).texto, /Abertura curta[\s\S]*já passou  horas/);
    assert.match((await roda(['--lista'], env)).texto, /Abertura completa[\s\S]*rodaria    horas/);
  });

  test('outra versão do Playwright repete a abertura completa', SEM_FALSO, async t => {
    const { roda, playwright } = projeto(t), env = playwright('1.0.0'); await roda(['abertura'], env); assert.match((await roda(['--lista'], env)).texto, /Abertura curta/);
    playwright('2.0.0'); assert.match((await roda(['--lista'], env)).texto, /Abertura completa/);
  });

  test('o que um teste usa fora dele também o repete', async t => {
    const { raiz, roda, commit } = projeto(t), dois = ['comparação de quadros', 'executor'], so = l => roda([...l, '--exato']), le = f => fs.readFileSync(path.join(raiz, f), 'utf8');
    assert.deepEqual((await so(dois)).rodou, dois); assert.deepEqual((await so(dois)).rodou, []);
    commit('tests/quadros/contas.mjs', 'outro\n'); assert.deepEqual((await so(dois)).rodou, ['comparação de quadros']);
    commit('tests/roda.mjs', le('tests/roda.mjs') + '\n'); assert.deepEqual((await so(dois)).rodou, ['executor']);
  });

  test('propriedade repete quando muda a base dela, o código em Blood ou a esteira', async t => {
    const { roda, commit } = projeto(t), dela = ['propriedades'], rua = ['propriedades: rua'];
    assert.deepEqual((await roda(dela)).rodou, rua); assert.deepEqual((await roda(dela)).rodou, []);
    for (const f of ['tests/propriedades/base.mjs', 'blood/jogo/rua.blood', 'pipeline/blood/packs.json', 'pipeline/frota/vehicle_file.mjs', 'pipeline/pack.mjs', 'pipeline/ground.mjs', 'pipeline/detail/yards.mjs']) { commit(f, '{ }\n'); assert.deepEqual((await roda(dela)).rodou, rua, f); }
  });

  test('--exato takes whole names only, and "abertura" for the startup', async t => {
    const { roda } = projeto(t);
    assert.deepEqual((await roda(['roubo', 'abertura', '--exato'])).rodou, ['abertura completa', 'abertura completa em pacotes', 'abertura completa em pacotes no celular', 'abertura completa no celular', 'roubo']);
  });

  test('a run with a fixed seed neither records nor reuses a result', async t => {
    const { roda } = projeto(t), rua = ['propriedades: rua'];
    assert.deepEqual((await roda(rua, { SEMENTE: '1' })).rodou, rua); assert.deepEqual((await roda(rua)).rodou, rua);
    assert.deepEqual((await roda(rua, { SEMENTE: '1' })).rodou, rua); assert.deepEqual((await roda(rua)).rodou, []);
  });

  test('sem Metal não roda o teste que pede Metal', SEM_FALSO, async t => {
    const { roda, commit, playwright } = projeto(t), env = playwright('1.0.0'), simulada = { ...env, PLACA: 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)' }; commit('tests/blood/horas.mjs', falso('horas.mjs') + '// --use-angle=metal');
    const ruim = await roda(DOIS, simulada); assert.equal(ruim.codigo, 2); assert.deepEqual(ruim.rodou, []); assert.match(ruim.texto, /SwiftShader/); assert.deepEqual((await roda(['pausa'], simulada)).rodou, ['pausa']);
    assert.deepEqual((await roda(['horas'], { ...env, PLACA: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)' })).rodou, ['horas']);
  });

  test('rodada interrompida não deixa aberto o servidor que um teste abriu', async t => {
    const { base, roda } = projeto(t), arquivo = path.join(base, 'pid'), vivo = pid => { try { process.kill(pid, 0); return true; } catch { return false; } }; let pid, parar;
    const vigia = setInterval(() => { if (!fs.existsSync(arquivo) || !(pid = +fs.readFileSync(arquivo, 'utf8'))) return; clearInterval(vigia); assert.ok(vivo(pid)); parar.kill('SIGTERM'); }, 20);
    t.after(() => { clearInterval(vigia); try { process.kill(pid, 'SIGKILL'); } catch { } }); const r = await roda(['horas'], { SERVE: 'horas', PID: arquivo }, (texto, p) => { parar = p; });
    assert.equal(r.codigo, 143); for (let i = 0; i < 50 && vivo(pid); i++) await new Promise(r => setTimeout(r, 20)); assert.equal(vivo(pid), false);
  });
});
