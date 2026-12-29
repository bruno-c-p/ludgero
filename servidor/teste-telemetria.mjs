import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn, execFile } from 'node:child_process'; import { request } from 'node:http'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import path from 'node:path'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite';
const PORTA = 8797, BASE = `http://localhost:${PORTA}`, PASTA = mkdtempSync(path.join(tmpdir(), 'ludgero-tel-')), dorme = ms => new Promise(r => setTimeout(r, ms));
const sobe = async (porta, ...mais) => { const p = spawn('npx', ['wrangler', 'dev', '--port', porta, '--persist-to', path.join(PASTA, String(porta)), ...mais], { stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }); for (let i = 0; i < 160; i++) { try { if ((await fetch(`http://localhost:${porta}/sala/`)).ok) return p; } catch { } await dorme(250); } process.kill(-p.pid); throw new Error('wrangler não subiu'); };
let srv; before(async () => { srv = await sobe(PORTA, '--var', 'TELEMETRIA_CHAVE:segredo-de-teste'); }); after(() => { if (srv) process.kill(-srv.pid); rmSync(PASTA, { recursive: true, force: true }); });

let n = 0; const id = () => (++n).toString(16).padStart(32, '0');
const evento = (mais = {}) => ({ id: id(), tipo: 'js', parou: 0, versao: 'aaaaaaaaaaaa', atraso: 0, etapa: 'jogando', fase: 4, seg: 90, aparelho: 'computador', q: 1, erro: 'TypeError', motivo: 'outro', onde: 'ponte.js:12', trap: null, expr: null, fps: 60, baixo: 40, wasm: 200, heap: 50, placa: null, pico: null, ...mais });
const manda = (corpo, cab = {}, metodo = 'POST') => fetch(BASE + '/telemetria/eventos', { method: metodo, headers: { Origin: BASE, 'Content-Type': 'application/json', ...cab }, body: metodo === 'GET' ? undefined : typeof corpo === 'string' ? corpo : JSON.stringify(corpo) });
const lote = async (...eventos) => { const r = await manda({ v: 1, eventos }); assert.equal(r.status, 200); return r.json(); };
const ve = async (dias = 14, chave = 'segredo-de-teste') => fetch(`${BASE}/telemetria/resumo?dias=${dias}`, { headers: { Authorization: 'Bearer ' + chave } });
const versao = async v => (await (await ve()).json()).grupos.filter(g => g.versao === v);

test('o mesmo evento mandado de novo, ou por duas abas ao mesmo tempo, conta uma vez', async () => {
  const e = evento({ versao: 'bbbbbbbbbbbb' }), r = await Promise.all([lote(e), lote(e), lote(e, e)]); assert.equal(r.reduce((a, x) => a + x.aceitos, 0), 1); assert.equal(r.reduce((a, x) => a + x.repetidos, 0), 3);
  assert.deepEqual((await versao('bbbbbbbbbbbb')).map(g => g.vezes), [1]);
});
test('possível encerramento, falha confirmada, erro sem parar e placa em segundo plano ficam separados', async () => {
  const v = 'cccccccccccc', nulos = { erro: null, motivo: null, onde: null }; const antes = (await (await ve()).json()).situacoes;
  await lote(evento({ versao: v, tipo: 'encerrou', ...nulos }), evento({ versao: v, tipo: 'placa', parou: 1, ...nulos }), evento({ versao: v, tipo: 'placa_fundo', ...nulos }), evento({ versao: v, tipo: 'wasm', parou: 1, erro: 'RuntimeError', motivo: 'limites', onde: 'jogo.wasm:812<40<7', trap: 3, expr: 77 }), evento({ versao: v }));
  assert.deepEqual(Object.fromEntries((await versao(v)).map(g => [g.tipo, g.situacao])), { encerrou: 'possivel', placa: 'confirmada', placa_fundo: 'fundo', wasm: 'confirmada', js: 'erro' });
  const s = (await (await ve()).json()).situacoes; assert.deepEqual([s.possivel - antes.possivel, s.confirmada - antes.confirmada, s.erro - antes.erro, s.fundo - antes.fundo], [1, 2, 1, 1]);
});
test('junta os iguais e dá a mediana só do que foi medido', async () => {
  const v = 'dddddddddddd'; await lote(...[20, null, 60, 40].map(fps => evento({ versao: v, fps }))); const [g, ...resto] = await versao(v); assert.equal(resto.length, 0); assert.equal(g.vezes, 4); assert.equal(g.mediana.fps, 40); assert.equal(g.mediana.placa, null);
});
test('campo a mais, texto livre e valor fora da faixa são recusados sem levar os bons junto', async () => {
  const v = 'eeeeeeeeeeee', ruim = [{ mensagem: 'texto livre' }, { onde: 'https://x.test/?sala=abc' }, { onde: 'jogo.wasm:1<2<3<4<5' }, { erro: 'Falhou para Fulano' }, { versao: '../../x' }, { etapa: 'outra' }, { fps: 1e9 }, { wasm: '200' }, { id: 'curto' }].map(m => evento({ versao: v, ...m }));
  const r = await lote(evento({ versao: v }), ...ruim); assert.deepEqual(r, { aceitos: 1, repetidos: 0, recusados: 9 }); const falta = evento({ versao: v }); delete falta.fps;
  assert.equal((await lote(falta, null, [], 'x', evento({ tipo: 'constructor' }), evento({ tipo: '__proto__' }))).recusados, 6); assert.equal((await versao(v))[0].vezes, 1);
});
test('pedido malfeito é recusado na porta', async () => {
  const bom = { v: 1, eventos: [evento()] };
  assert.equal((await manda('{')).status, 400); for (const c of ['null', '[]', { v: 2, eventos: [evento()] }, { v: 1, eventos: [] }, { v: 1, eventos: Array.from({ length: 11 }, () => ({})) }]) assert.equal((await manda(c)).status, 400);
  assert.equal((await manda(bom, { Origin: 'https://outro.test' })).status, 403); assert.equal((await manda(bom, { Origin: 'null' })).status, 403); assert.equal((await manda(bom, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await manda({ ...bom, enche: 'x'.repeat(9000) })).status, 413); assert.equal((await manda(null, {}, 'GET')).status, 405); assert.equal((await fetch(BASE + '/telemetria/outra')).status, 404);
  const semTamanho = await new Promise((ok, no) => { const q = request(BASE + '/telemetria/eventos', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' } }, r => { r.resume(); ok(r.statusCode); }); q.on('error', no); q.write('{"v":1,'); q.end('"eventos":[]}'); }); assert.equal(semTamanho, 411);
});
test('a consulta pede a chave e não mostra identificador nenhum', async () => {
  assert.equal((await ve(7, 'errada')).status, 401); assert.equal((await fetch(BASE + '/telemetria/resumo')).status, 401); for (const d of [0, 15, 'x', '1.5']) assert.equal((await ve(d)).status, 400);
  const e = evento(); await lote(e); assert.ok(!(await (await ve()).text()).includes(e.id));
});
test('evento atrasado entra na hora em que aconteceu e sai do período pedido', async () => {
  const v = 'ffffffffffff'; await lote(evento({ versao: v, atraso: 72 })); assert.equal((await (await ve(2)).json()).grupos.filter(g => g.versao === v).length, 0); const [g] = await versao(v); assert.ok(Math.abs(Date.now() - 72 * 3600e3 - Date.parse(g.ultima)) < 2 * 3600e3);
});
test('o comando de consulta mostra o que caiu, e diz quando a chave está errada', async () => {
  const roda = chave => new Promise(ok => execFile(process.execPath, ['telemetria.mjs', '14', BASE], { env: { ...process.env, TELEMETRIA_CHAVE: chave } }, (x, saida, erro) => ok([x?.code || 0, saida, erro])));
  const [c, saida] = await roda('segredo-de-teste'); assert.equal(c, 0); assert.match(saida, /1x FALHA CONFIRMADA · wasm · jogando/); assert.match(saida, /RuntimeError · limites · jogo\.wasm:812<40<7 · trap 3, expr 77/); assert.match(saida, /POSSÍVEL ENCERRAMENTO/); const [d, , erro] = await roda('x'); assert.equal(d, 1); assert.match(erro, /chave está errada/);
});
test('no servidor de verdade, a taxa conta sessões, e o comando a mostra', async () => {
  const s = Array.from({ length: 4 }, () => ({ id: id(), versao: '777777777777', atraso: 0 })), cai = (d, mais) => evento({ versao: d.versao, sessao: { id: d.id, atraso: 0 }, ...mais }), corpo = { v: 2, sessoes: s, eventos: [cai(s[0], { parou: 1 }), cai(s[1], { tipo: 'encerrou' }), cai(s[0], { tipo: 'encerrou' })] };
  for (let i = 0; i < 2; i++) assert.equal((await manda(corpo)).status, 200); const [l, ...resto] = (await (await ve()).json()).serie; assert.equal(resto.length, 0); assert.deepEqual([l.versao, l.sessoes, l.confirmadas, l.possiveis], ['777777777777', 4, 1, 1]);
  const saida = await new Promise(ok => execFile(process.execPath, ['telemetria.mjs', '14', BASE], { env: { ...process.env, TELEMETRIA_CHAVE: 'segredo-de-teste' } }, (x, t) => ok(t))); assert.match(saida, /4 sessões, 1 \(25,0%\) com falha confirmada, 1 \(25,0%\) só com possível encerramento/);
});
test('sem chave no servidor, a telemetria não existe', async () => {
  const p = await sobe(PORTA - 1); try { const b = `http://localhost:${PORTA - 1}`; assert.equal((await fetch(b + '/telemetria/resumo', { headers: { Authorization: 'Bearer undefined' } })).status, 404); assert.equal((await fetch(b + '/telemetria/eventos', { method: 'POST', headers: { Origin: b, 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 1, eventos: [evento()] }) })).status, 404); } finally { process.kill(-p.pid); }
});
test('o que passou de 14 dias some mesmo sem evento novo, e nunca ficam mais de 5000', async () => {
  registerHooks({ resolve: (u, c, segue) => u === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : segue(u, c) });
  const { Telemetria } = await import('./src/telemetria.js'), db = new DatabaseSync(':memory:'); let alarme = null;
  const sql = { exec: (q, ...v) => { if (q.startsWith('CREATE')) return db.exec(q); const l = db.prepare(q).all(...v); return { toArray: () => l }; } }, d = new Telemetria({ storage: { sql, getAlarm: async () => alarme, setAlarm: async t => { alarme = t; } } }, {}), quantos = () => db.prepare('SELECT COUNT(*) n FROM eventos').get().n;
  const relogio = Date.now, dia = 864e5; try {
    let agora = relogio(); Date.now = () => agora; for (let i = 0; i < 520; i++) { await d.guarda(Array.from({ length: 10 }, () => evento())); if (i % 10 === 9) agora += 60e3; } assert.equal(quantos(), 5000); assert.ok(alarme > agora);
    agora += 13 * dia; alarme = null; await d.alarm(); assert.equal(quantos(), 5000); assert.ok(alarme > agora); agora += 2 * dia; alarme = null; await d.alarm(); assert.equal(quantos(), 0); assert.equal(alarme, null);
  } finally { Date.now = relogio; }
});
test('enxurrada é cortada no minuto e a sala continua respondendo', async () => {
  let cortou = 0; for (let i = 0; i < 30 && !cortou; i++) { const r = await manda({ v: 1, eventos: Array.from({ length: 10 }, () => evento({ versao: '999999999999' })) }); if (r.status === 429) { cortou = i + 1; assert.equal(r.headers.get('Retry-After'), '60'); } else assert.equal(r.status, 200); }
  assert.ok(cortou > 0 && cortou <= 25, `cortou no lote ${cortou}`); assert.deepEqual(await (await fetch(BASE + '/sala/')).json(), { gtasl: 1 });
});
