import { describe, test } from 'node:test'; import assert from 'node:assert/strict'; import { spawn, execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const FALSO = `import fs from 'fs'; import path from 'path';
const nome = path.basename(import.meta.filename, '.mjs'), tem = v => (process.env[v] || '').split(',').includes(nome);
console.log('1 arquivos na abertura, 1 para segurar'); if (tem('DEMORA')) await new Promise(r => setTimeout(r, 60000));
if (process.env.ESPERA && tem('ESPERAM')) for (let i = 0; i < 500 && !fs.existsSync(process.env.ESPERA); i++) await new Promise(r => setTimeout(r, 20));
process.exit(tem('FALHA') ? 1 : 0);`;
const falso = f => `// ${f}\n${FALSO}`;
const VAZIOS = ['game/blood/index.html', 'game/blood/ponte.js', 'game/blood/rede.js', 'game/blood/ajudantes.js', 'game/blood/aperta.js', 'game/js/aperto.js', 'game/blood/jogo.wasm', 'blood/jogo/aperto.blood', 'servidor/src/index.js', 'servidor/wrangler.jsonc', 'servidor/package-lock.json', 'servidor/teste.mjs', 'README.md'];

function projeto(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'roda-teste-')), raiz = path.join(base, 'jogo'); t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const grava = (f, texto) => { const a = path.join(raiz, f); fs.mkdirSync(path.dirname(a), { recursive: true }); fs.writeFileSync(a, texto); };
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { cwd: raiz });
  const commit = (f, texto) => { if (f) grava(f, texto); git('add', '-A'); git('commit', '-qm', 'x'); };
  for (const f of VAZIOS) grava(f, 'x\n'); for (const f of ['cedo', 'pacotes']) grava(`pipeline/blood/${f}.json`, '{}');
  for (const f of fs.readdirSync(path.join(import.meta.dirname, 'blood'))) grava('tests/blood/' + f, falso(f));
  fs.copyFileSync(path.join(import.meta.dirname, 'roda.mjs'), path.join(raiz, 'tests/roda.mjs')); git('init', '-q'); commit();
  const roda = (args, env = {}, aoLer = () => { }) => new Promise(r => {
    const p = spawn(process.execPath, ['tests/roda.mjs', ...args], { cwd: raiz, env: { ...process.env, VAGAS: '4', LUDGERO_TESTES: path.join(base, 'anotados'), ...env } }); let texto = '';
    p.stdout.on('data', d => { texto += d; aoLer(texto, p); }); p.stderr.on('data', d => { texto += d; }); p.on('close', codigo => r({ codigo, texto, rodou: [...texto.matchAll(/^(?:ok|RUIM) +(.+?), \d+ s/gm)].map(m => m[1]).sort() }));
  });
  return { base, grava, commit, roda };
}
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
    grava('game/blood/jogo.wasm', 'fora do commit\n'); assert.deepEqual((await roda(DOIS)).rodou, DOIS); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
    commit(); assert.deepEqual((await roda(DOIS)).rodou, DOIS);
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

  test('abertura completa vale assim que as quatro passam, e volta quando falha ou o carregamento muda', async t => {
    const { roda, commit } = projeto(t), lista = async () => (await roda(['--lista'])).texto;
    assert.match(await lista(), /Abertura completa/);
    let texto = ''; await roda(['abertura', 'horas'], { DEMORA: 'horas' }, (s, p) => { texto = s; if ((s.match(/^ok +abertura completa/gm) || []).length === 4) p.kill('SIGTERM'); });
    commit('game/blood/jogo.wasm', 'outro\n'); assert.match(await lista(), /Abertura curta/, texto);
    commit('game/blood/ponte.js', 'outro\n'); assert.match(await lista(), /Abertura completa/);
    await roda(['abertura']); assert.match(await lista(), /Abertura curta/);
    assert.equal((await roda(['abertura', '--tudo', '--de-novo'], { FALHA: 'abertura' })).codigo, 1); assert.match(await lista(), /Abertura completa/);
  });

  test('sem LUDGERO_TESTES guarda na pasta da pessoa', { skip: fs.existsSync('/mnt/project-files') }, async t => {
    const { base, roda } = projeto(t), env = { HOME: base, LUDGERO_TESTES: '' };
    assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']); assert.deepEqual((await roda(['horas'], env)).rodou, []);
    assert.equal(fs.readdirSync(path.join(base, '.cache/ludgero-testes')).length, 1);
  });

  test('outra versão do Playwright repete', { skip: fs.existsSync('/usr/lib/node_modules/playwright') }, async t => {
    const { base, roda } = projeto(t), versao = v => { fs.mkdirSync(path.join(base, 'mod/playwright'), { recursive: true }); fs.writeFileSync(path.join(base, 'mod/playwright/package.json'), JSON.stringify({ name: 'playwright', version: v })); }, env = { NODE_PATH: path.join(base, 'mod') };
    versao('1.0.0'); assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']); assert.deepEqual((await roda(['horas'], env)).rodou, []);
    versao('2.0.0'); assert.deepEqual((await roda(['horas'], env)).rodou, ['horas']);
  });
});
