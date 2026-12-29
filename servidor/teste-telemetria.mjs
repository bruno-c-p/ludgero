import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn, execFile } from 'node:child_process'; import { request } from 'node:http'; import { mkdtempSync, rmSync } from 'node:fs'; import { tmpdir } from 'node:os'; import path from 'node:path'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite';
const PORT = 8797, BASE = `http://localhost:${PORT}`, DIR = mkdtempSync(path.join(tmpdir(), 'ludgero-tel-')), sleep = ms => new Promise(r => setTimeout(r, ms));
const start = async (port, ...extra) => { const p = spawn('npx', ['wrangler', 'dev', '--port', port, '--persist-to', path.join(DIR, String(port)), ...extra], { stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }); for (let i = 0; i < 160; i++) { try { if ((await fetch(`http://localhost:${port}/sala/`)).ok) return p; } catch { } await sleep(250); } process.kill(-p.pid); throw new Error('wrangler did not start'); };
let srv; before(async () => { srv = await start(PORT, '--var', 'TELEMETRIA_CHAVE:segredo-de-teste'); }); after(() => { if (srv) process.kill(-srv.pid); rmSync(DIR, { recursive: true, force: true }); });

let n = 0; const id = () => (++n).toString(16).padStart(32, '0');
const event = (extra = {}) => ({ id: id(), tipo: 'js', parou: 0, versao: 'aaaaaaaaaaaa', atraso: 0, etapa: 'jogando', fase: 4, seg: 90, aparelho: 'computador', q: 1, erro: 'TypeError', motivo: 'outro', onde: 'ponte.js:12', trap: null, expr: null, fps: 60, baixo: 40, wasm: 200, heap: 50, placa: null, pico: null, ...extra });
const send = (body, headers = {}, method = 'POST') => fetch(BASE + '/telemetria/eventos', { method, headers: { Origin: BASE, 'Content-Type': 'application/json', ...headers }, body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
const sendBatch = async (...events) => { const r = await send({ v: 1, eventos: events }); assert.equal(r.status, 200); return r.json(); };
const query = async (days = 14, key = 'segredo-de-teste') => fetch(`${BASE}/telemetria/resumo?dias=${days}`, { headers: { Authorization: 'Bearer ' + key } });
const groupsOf = async v => (await (await query()).json()).grupos.filter(g => g.versao === v);

test('the same event sent again, or by two tabs at once, counts once', async () => {
  const e = event({ versao: 'bbbbbbbbbbbb' }), r = await Promise.all([sendBatch(e), sendBatch(e), sendBatch(e, e)]); assert.equal(r.reduce((a, x) => a + x.aceitos, 0), 1); assert.equal(r.reduce((a, x) => a + x.repetidos, 0), 3);
  assert.deepEqual((await groupsOf('bbbbbbbbbbbb')).map(g => g.vezes), [1]);
});
test('possible crash, confirmed failure, isolated error and background GPU loss stay separate', async () => {
  const v = 'cccccccccccc', nulls = { erro: null, motivo: null, onde: null }; const before = (await (await query()).json()).situacoes;
  await sendBatch(event({ versao: v, tipo: 'encerrou', ...nulls }), event({ versao: v, tipo: 'placa', parou: 1, ...nulls }), event({ versao: v, tipo: 'placa_fundo', ...nulls }), event({ versao: v, tipo: 'wasm', parou: 1, erro: 'RuntimeError', motivo: 'limites', onde: 'jogo.wasm:812<40<7', trap: 3, expr: 77 }), event({ versao: v }));
  assert.deepEqual(Object.fromEntries((await groupsOf(v)).map(g => [g.tipo, g.situacao])), { encerrou: 'possivel', placa: 'confirmada', placa_fundo: 'fundo', wasm: 'confirmada', js: 'erro' });
  const s = (await (await query()).json()).situacoes; assert.deepEqual([s.possivel - before.possivel, s.confirmada - before.confirmada, s.erro - before.erro, s.fundo - before.fundo], [1, 2, 1, 1]);
});
test('groups equal events and takes the median only of what was measured', async () => {
  const v = 'dddddddddddd'; await sendBatch(...[20, null, 60, 40].map(fps => event({ versao: v, fps }))); const [g, ...rest] = await groupsOf(v); assert.equal(rest.length, 0); assert.equal(g.vezes, 4); assert.equal(g.mediana.fps, 40); assert.equal(g.mediana.placa, null);
});
test('extra field, free text and out-of-range value are refused without taking the good ones along', async () => {
  const v = 'eeeeeeeeeeee', bad = [{ mensagem: 'texto livre' }, { onde: 'https://x.test/?sala=abc' }, { onde: 'jogo.wasm:1<2<3<4<5' }, { erro: 'Falhou para Fulano' }, { versao: '../../x' }, { etapa: 'outra' }, { fps: 1e9 }, { wasm: '200' }, { id: 'curto' }].map(m => event({ versao: v, ...m }));
  const r = await sendBatch(event({ versao: v }), ...bad); assert.deepEqual(r, { aceitos: 1, repetidos: 0, recusados: 9 }); const missing = event({ versao: v }); delete missing.fps;
  assert.equal((await sendBatch(missing, null, [], 'x', event({ tipo: 'constructor' }), event({ tipo: '__proto__' }))).recusados, 6); assert.equal((await groupsOf(v))[0].vezes, 1);
});
test('a malformed request is refused at the door', async () => {
  const good = { v: 1, eventos: [event()] };
  assert.equal((await send('{')).status, 400); for (const c of ['null', '[]', { v: 2, eventos: [event()] }, { v: 1, eventos: [] }, { v: 1, eventos: Array.from({ length: 11 }, () => ({})) }]) assert.equal((await send(c)).status, 400);
  assert.equal((await send(good, { Origin: 'https://outro.test' })).status, 403); assert.equal((await send(good, { Origin: 'null' })).status, 403); assert.equal((await send(good, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await send({ ...good, enche: 'x'.repeat(9000) })).status, 413); assert.equal((await send(null, {}, 'GET')).status, 405); assert.equal((await fetch(BASE + '/telemetria/outra')).status, 404);
  const withoutLength = await new Promise((ok, no) => { const q = request(BASE + '/telemetria/eventos', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json', 'Transfer-Encoding': 'chunked' } }, r => { r.resume(); ok(r.statusCode); }); q.on('error', no); q.write('{"v":1,'); q.end('"eventos":[]}'); }); assert.equal(withoutLength, 411);
});
test('the query requires the key and shows no identifier', async () => {
  assert.equal((await query(7, 'errada')).status, 401); assert.equal((await fetch(BASE + '/telemetria/resumo')).status, 401); for (const d of [0, 15, 'x', '1.5']) assert.equal((await query(d)).status, 400);
  const e = event(); await sendBatch(e); assert.ok(!(await (await query()).text()).includes(e.id));
});
test('a late event lands in the hour it happened and is left out of a shorter period', async () => {
  const v = 'ffffffffffff'; await sendBatch(event({ versao: v, atraso: 72 })); assert.equal((await (await query(2)).json()).grupos.filter(g => g.versao === v).length, 0); const [g] = await groupsOf(v); assert.ok(Math.abs(Date.now() - 72 * 3600e3 - Date.parse(g.ultima)) < 2 * 3600e3);
});
test('the query command shows what crashed, and says when the key is wrong', async () => {
  const run = key => new Promise(ok => execFile(process.execPath, ['telemetria.mjs', '14', BASE], { env: { ...process.env, TELEMETRIA_CHAVE: key } }, (x, output, errors) => ok([x?.code || 0, output, errors])));
  const [c, output] = await run('segredo-de-teste'); assert.equal(c, 0); assert.match(output, /1x CONFIRMED FAILURE · wasm · jogando/); assert.match(output, /RuntimeError · limites · jogo\.wasm:812<40<7 · trap 3, expr 77/); assert.match(output, /POSSIBLE CRASH/); const [d, , errors] = await run('x'); assert.equal(d, 1); assert.match(errors, /key is wrong/);
});
test('on the real server, the rate counts sessions, and the command shows it', async () => {
  const s = Array.from({ length: 4 }, () => ({ id: id(), versao: '777777777777', atraso: 0 })), fail = (d, extra) => event({ versao: d.versao, sessao: { id: d.id, atraso: 0 }, ...extra }), body = { v: 2, sessoes: s, eventos: [fail(s[0], { parou: 1 }), fail(s[1], { tipo: 'encerrou' }), fail(s[0], { tipo: 'encerrou' })] };
  for (let i = 0; i < 2; i++) assert.equal((await send(body)).status, 200); const [l, ...rest] = (await (await query()).json()).serie; assert.equal(rest.length, 0); assert.deepEqual([l.versao, l.sessoes, l.confirmadas, l.possiveis], ['777777777777', 4, 1, 1]);
  const output = await new Promise(ok => execFile(process.execPath, ['telemetria.mjs', '14', BASE], { env: { ...process.env, TELEMETRIA_CHAVE: 'segredo-de-teste' } }, (x, t) => ok(t))); assert.match(output, /4 sessions, 1 \(25\.0%\) with a confirmed failure, 1 \(25\.0%\) with only a possible crash/);
});
const WIN_FIREFOX = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0';
const visit = (extra = {}) => ({ v: 1, id: id(), ms: 300000, versao: 'aaaaaaaaaaaa', touch: 0, installed: 0, gpu: 'intel', model: 'intel hd 4xx', memory: null, stages: [90, 2100, 9400, 9600, 61000, 182000, 240000, 291000], away: 0, frozen: 0, freezes: [3, 14200, 0, 0], lost: 0, late: 0, play: null, ...extra });
const sendVisit = (d, headers = {}) => fetch(BASE + '/telemetria/visita', { method: 'POST', headers: { Origin: BASE, 'Content-Type': 'application/json', 'User-Agent': WIN_FIREFOX, ...headers }, body: JSON.stringify(d) });
test('visits: the newest report wins, and the command shows stages, frame rate and freezes by browser, system and GPU', async () => {
  const played = visit(), play = { q: 0, scale: 50, auto: 100, limit: 0, eased: 0, fold: 0, seconds: 400, fps: 6, low: 3, engine: 31.5, js: 1.2, draws: 840, gpu: null }, stuck = { gpu: null, model: null, stages: [120, 2500, null, null, null, null, null, null], frozen: 1 };
  for (const d of [{ ...played, ms: 900000, play, freezes: [3, 14200, 2, 1800] }, played, visit(), visit({ ...stuck, ms: 74000, late: 1 })]) assert.equal((await sendVisit(d)).status, 204);
  const { visits } = await (await query()).json(), g = visits.find(x => x.gpu === 'intel'); assert.deepEqual([g.navegador, g.sistema, g.visits, g.playable, g.load.median], ['firefox', 'windows', 2, 2, 291]); assert.deepEqual(g.play, [{ q: 0, scale: 50, auto: 100, limit: 0, eased: 0, fold: 0, visits: 1, fps: 6, low: 3, engine: 31.5, js: 1.2, draws: 840, gpu: null }]);
  assert.deepEqual(visits.find(x => x.gpu === 'unknown').stopped, { page: { visits: 1, after: 74 } }); assert.ok(!JSON.stringify(visits).includes(played.id));
  const output = await new Promise(ok => execFile(process.execPath, ['telemetria.mjs', '14', BASE], { env: { ...process.env, TELEMETRIA_CHAVE: 'segredo-de-teste' } }, (x, t) => ok(t)));
  for (const r of [/firefox, windows, GPU intel: 2 visits, 2 playable, median 291 s/, /playing on Leve at 50%: 6 fps, slowest tenth 3 fps/, /each frame: engine 31\.5 ms, other JavaScript 1\.2 ms, 840 draw calls, GPU not measured/, /STOPPED after "page": 1 visits, last heard 74 s/, /1 STILL FROZEN/, /1 ended before the first notice/]) assert.match(output, r); if (process.env.SHOW) console.log(output.slice(output.indexOf('\nVisits')));
});
test('visits: another site, free text and a malformed report are refused', async () => {
  assert.equal((await sendVisit(visit(), { Origin: 'https://outro.test' })).status, 403); assert.equal((await sendVisit(visit(), { 'Content-Type': 'text/plain' })).status, 415); for (const d of [null, [], {}, visit({ note: 'x' }), visit({ model: 'Fulano (R)' }), visit({ stages: [1] })]) assert.equal((await sendVisit(d)).status, 400);
});
test('without a key on the server, telemetry does not exist', async () => {
  const p = await start(PORT - 1); try { const b = `http://localhost:${PORT - 1}`; assert.equal((await fetch(b + '/telemetria/resumo', { headers: { Authorization: 'Bearer undefined' } })).status, 404); assert.equal((await fetch(b + '/telemetria/eventos', { method: 'POST', headers: { Origin: b, 'Content-Type': 'application/json' }, body: JSON.stringify({ v: 1, eventos: [event()] }) })).status, 404); } finally { process.kill(-p.pid); }
});
test('what is older than 14 days vanishes even without a new event, and never more than 5000 remain', async () => {
  registerHooks({ resolve: (u, c, next) => u === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : next(u, c) });
  const { TelemetryStore } = await import('./src/telemetry.js'), db = new DatabaseSync(':memory:'); let alarm = null;
  const sql = { exec: (q, ...v) => { if (q.startsWith('CREATE')) return db.exec(q); const l = db.prepare(q).all(...v); return { toArray: () => l }; } }, store = new TelemetryStore({ storage: { sql, getAlarm: async () => alarm, setAlarm: async t => { alarm = t; } } }, {}), count = () => db.prepare('SELECT COUNT(*) n FROM eventos').get().n;
  const realNow = Date.now, day = 864e5; try {
    let now = realNow(); Date.now = () => now; for (let i = 0; i < 520; i++) { await store.guarda(Array.from({ length: 10 }, () => event())); if (i % 10 === 9) now += 60e3; } assert.equal(count(), 5000); assert.ok(alarm > now);
    await store.keepVisit({ id: id(), ms: 1, data: {} }); const kept = () => db.prepare('SELECT COUNT(*) n FROM visits').get().n;
    now += 13 * day; alarm = null; await store.alarm(); assert.equal(count(), 5000); assert.equal(kept(), 1); assert.ok(alarm > now); now += 2 * day; alarm = null; await store.alarm(); assert.equal(count(), 0); assert.equal(kept(), 0); assert.equal(alarm, null);
    for (let i = 0; i < 2010; i++) { if (i % 300 === 0) now += 60e3; await store.keepVisit({ id: id(), ms: 1, data: {} }); } assert.equal(kept(), 2000); now += 60e3; const answers = []; for (let i = 0; i < 301; i++) answers.push(await store.keepVisit({ id: id(), ms: 1, data: {} })); assert.deepEqual([answers[299], answers[300]], [true, false]);
  } finally { Date.now = realNow; }
});
test('a flood is cut off within the minute and the room keeps answering', async () => {
  let cutAt = 0; for (let i = 0; i < 30 && !cutAt; i++) { const r = await send({ v: 1, eventos: Array.from({ length: 10 }, () => event({ versao: '999999999999' })) }); if (r.status === 429) { cutAt = i + 1; assert.equal(r.headers.get('Retry-After'), '60'); } else assert.equal(r.status, 200); }
  assert.ok(cutAt > 0 && cutAt <= 25, `cut off at batch ${cutAt}`); assert.deepEqual(await (await fetch(BASE + '/sala/')).json(), { gtasl: 1 });
});
