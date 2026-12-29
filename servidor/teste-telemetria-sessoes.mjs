// Sessions and failures with a controlled clock and database: the routes in src/telemetry.js run in this process, with Node's SQLite in place of the Durable Object.
import { test, beforeEach, after } from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite';
registerHooks({ resolve: (u, c, next) => u === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : next(u, c) });
crypto.subtle.timingSafeEqual ??= (a, b) => Buffer.from(a).equals(Buffer.from(b));
const { handleTelemetry, TelemetryStore } = await import('./src/telemetry.js'), HOUR = 3600e3, DAY = 24 * HOUR, NOON = Date.UTC(2030, 4, 20, 12), realNow = Date.now;

let now, db, alarm, store, env, n = 0; after(() => { Date.now = realNow; });
const restart = () => { const sql = { exec: (q, ...v) => { if (q.startsWith('CREATE')) return db.exec(q); const l = db.prepare(q).all(...v); return { toArray: () => l }; } }; store = new TelemetryStore({ storage: { sql, getAlarm: async () => alarm, setAlarm: async t => { alarm = t; } } }, {}); };
beforeEach(() => { now = NOON; Date.now = () => now; db = new DatabaseSync(':memory:'); alarm = null; restart(); env = { TELEMETRIA_CHAVE: 'segredo', TELEMETRIA: { idFromName: x => x, get: () => store } }; });

const id = () => (++n).toString(16).padStart(32, '0'), A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb';
const session = (extra = {}) => ({ id: id(), versao: A, atraso: 0, ...extra });
const v1 = (extra = {}) => ({ id: id(), tipo: 'js', parou: 0, versao: A, atraso: 0, etapa: 'jogando', fase: 4, seg: 90, aparelho: 'computador', q: 1, erro: 'TypeError', motivo: 'outro', onde: 'ponte.js:12', trap: null, expr: null, fps: 60, baixo: 40, wasm: 200, heap: 50, placa: null, pico: null, ...extra });
const eventOf = (s, extra = {}) => v1({ versao: s.versao, sessao: { id: s.id, atraso: s.atraso }, ...extra }), possible = s => eventOf(s, { tipo: 'encerrou', erro: null, motivo: null, onde: null }), confirmed = s => eventOf(s, { tipo: 'wasm', parou: 1 });
const request = (route, extra) => { const url = new URL('https://jogo.test/telemetria/' + route); return handleTelemetry(new Request(url, extra), env, url); };
const send = payload => { const body = JSON.stringify(payload); return request('eventos', { method: 'POST', body, headers: { Origin: 'https://jogo.test', 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(body)) } }); };
const sendBatch = async (sessions, events = []) => { const r = await send({ v: 2, sessoes: sessions, eventos: events }); assert.equal(r.status, 200); return r.json(); };
const summary = async (days = 14) => { const r = await request('resumo?dias=' + days, { headers: { Authorization: 'Bearer segredo' } }); assert.equal(r.status, 200); return r.json(); };
const sessionCounts = async days => (await summary(days)).serie.map(l => [l.dia, l.versao, l.sessoes, l.confirmadas, l.possiveis]);

test('each session counts once, failed or not, and resending changes nothing', async () => {
  const l = [session(), session(), session(), session({ versao: B })], e = [possible(l[1]), confirmed(l[2])];
  for (let i = 0; i < 3; i++) await sendBatch(l, e);
  assert.deepEqual((await summary()).serie, [
    { dia: '2030-05-20', versao: A, navegador: 'outro', sistema: 'outro', gpu: 'outro', sessoes: 3, confirmadas: 1, possiveis: 1 },
    { dia: '2030-05-20', versao: B, navegador: 'outro', sistema: 'outro', gpu: 'outro', sessoes: 1, confirmadas: 0, possiveis: 0 },
  ]); assert.equal((await summary()).total, 2);
});
test('confirmed outranks possible, whichever comes first, and several failures are one failed session', async () => {
  const a = session(), b = session({ versao: B }); await sendBatch([a, b]);
  await sendBatch([], [possible(a)]); await sendBatch([], [confirmed(a), confirmed(a)]); await sendBatch([], [confirmed(b)]); await sendBatch([], [possible(b), possible(b)]);
  assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 1, 0], ['2030-05-20', B, 1, 1, 0]]);
});
test('an isolated error and background GPU loss do not mark the session', async () => {
  const s = session(); await sendBatch([s], [eventOf(s), eventOf(s, { tipo: 'placa_fundo', erro: null, motivo: null, onde: null })]); assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 0, 0]]);
});
test('a failure that arrives without the start, or before it, counts a single session', async () => {
  const s = session(); await sendBatch([], [possible(s)]); assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 0, 1]]); await sendBatch([s]); assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 0, 1]]);
});
test('a failure sent days later lands on the day and version in which the session began', async () => {
  const s = session(); await sendBatch([s]); now += 3 * DAY; const newer = session({ versao: B }); await sendBatch([newer], [{ ...possible(s), atraso: 70, sessao: { id: s.id, atraso: 72 } }]);
  assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 0, 1], ['2030-05-23', B, 1, 0, 0]]);
  const neverSeen = session({ atraso: 13 }); await sendBatch([], [{ ...confirmed(neverSeen), atraso: 1 }]); assert.deepEqual((await sessionCounts())[1], ['2030-05-22', A, 1, 1, 0]);
});
test('the old format is still valid and stays out of the session count', async () => {
  const e = v1({ tipo: 'encerrou', erro: null, motivo: null, onde: null }), r = await send({ v: 1, eventos: [e, e, v1({ sessao: null }), v1({ navegador: 'chrome' })] }); assert.deepEqual(await r.json(), { aceitos: 1, repetidos: 1, recusados: 2 });
  assert.deepEqual(await sendBatch([], [v1({ sessao: null })]), { aceitos: 1, repetidos: 0, recusados: 0 }); const m = await summary(); assert.deepEqual(m.serie, []); assert.equal(m.total, 2); assert.deepEqual(m.situacoes, { confirmada: 0, possivel: 1, erro: 1, fundo: 0 });
  for (const g of m.grupos) assert.deepEqual([g.navegador, g.sistema, g.gpu], ['outro', 'outro', 'outro']);
});
test('a malformed session or origin is refused without taking the good ones along', async () => {
  const good = session(), bad = [{ id: 'curto' }, { atraso: -1 }, { atraso: 337 }, { atraso: 1.5 }, { versao: '../x' }, { apelido: 'Fulano' }, { navegador: 'Mozilla/5.0 (texto livre)' }, { gpu: null }].map(m => session(m));
  assert.deepEqual(await sendBatch([good, ...bad, null]), { aceitos: 0, repetidos: 0, recusados: 9 });
  const s = session(), without = possible(s); delete without.sessao;
  assert.deepEqual(await sendBatch([], [without, ...['x', [], {}, { id: s.id }, { id: s.id, atraso: 0, sala: 'x' }, { id: s.id, atraso: 400 }].map(x => ({ ...possible(s), sessao: x })), { ...possible(s), sistema: 'Fulano OS' }, null]), { aceitos: 0, repetidos: 0, recusados: 9 });
  assert.deepEqual(await sessionCounts(), [['2030-05-20', A, 1, 0, 0]]);
});
test('a batch that is shapeless, empty or has more than 10 items in total is refused whole', async () => {
  for (const m of [{ v: 2, eventos: [v1()] }, { v: 2, sessoes: [session()] }, { v: 2, sessoes: [], eventos: [] }, { v: 2, sessoes: 'x', eventos: [] }, { v: 3, sessoes: [session()], eventos: [] }, { v: 2, sessoes: Array.from({ length: 6 }, () => session()), eventos: Array.from({ length: 5 }, () => v1({ sessao: null })) }]) assert.equal((await send(m)).status, 400);
  assert.deepEqual(await sessionCounts(), []);
});
test('the session number comes back in no response and is not stored with the event', async () => {
  const s = session(), e = possible(s), r = await send({ v: 2, sessoes: [s], eventos: [e] }); assert.ok(!(await r.text()).includes(s.id)); const m = JSON.stringify(await summary()); assert.ok(!m.includes(s.id) && !m.includes(e.id));
  assert.ok(!JSON.stringify(db.prepare('SELECT * FROM eventos').all()).includes(s.id)); env.TELEMETRIA_CHAVE = ''; assert.equal((await send({ v: 2, sessoes: [s], eventos: [] })).status, 404);
});
test('each day keeps 2000 sessions, and the failure of one left out does not enter the rate', async () => {
  const l = Array.from({ length: 2005 }, () => session()); for (let i = 0; i < l.length; i += 10) { if (i % 100 === 0) now += 60e3; if (i === 1500) restart(); await sendBatch(l.slice(i, i + 10)); }
  now += 60e3; await sendBatch([], [possible(l[0]), possible(l[2004])]); await sendBatch([session({ atraso: 24 })]); assert.deepEqual(await sessionCounts(), [['2030-05-19', A, 1, 0, 0], ['2030-05-20', A, 2000, 0, 1]]);
});
test('sessions vanish after 14 days, even without a new event, and the alarm stops', async () => {
  await sendBatch([session()]); assert.equal(alarm, now + DAY); now += 13 * DAY; alarm = null; await store.alarm(); assert.equal((await sessionCounts()).length, 1); assert.ok(alarm > now);
  now += DAY; alarm = null; await store.alarm(); assert.equal(db.prepare('SELECT COUNT(*) n FROM sessoes').get().n, 0); assert.equal(alarm, null); await sendBatch([session({ atraso: 336 })]); assert.deepEqual(await sessionCounts(), []);
});
test('the period covers whole UTC days, counting today', async () => {
  await sendBatch([session({ atraso: 12 }), session({ atraso: 13 }), session({ atraso: 36 }), session({ atraso: 37 })]);
  assert.deepEqual(await sessionCounts(1), [['2030-05-20', A, 1, 0, 0]]); assert.deepEqual(await sessionCounts(2), [['2030-05-19', A, 2, 0, 0], ['2030-05-20', A, 1, 0, 0]]);
});
test('starts and events share the same per-minute limit', async () => {
  for (let i = 0; i < 12; i++) await sendBatch(Array.from({ length: 5 }, () => session()), Array.from({ length: 5 }, () => v1({ sessao: null }))); assert.equal((await send({ v: 2, sessoes: [session()], eventos: [] })).status, 429); now += 60e3; await sendBatch([session()]);
});
test('browser, system and GPU split the series and the groups', { skip: !existsSync(new URL('./src/environment.js', import.meta.url)) && 'src/environment.js does not exist yet' }, async () => {
  const a = { navegador: 'chrome', sistema: 'android', gpu: 'adreno' }, s = session(a), other = session({ navegador: 'firefox' }); await sendBatch([s, other], [{ ...possible(s), ...a }]); await sendBatch([], [{ ...confirmed(session()), ...a }]); const m = await summary();
  assert.deepEqual(m.serie.map(({ navegador, sistema, gpu, sessoes, confirmadas, possiveis }) => [navegador, sistema, gpu, sessoes, confirmadas, possiveis]), [['chrome', 'android', 'adreno', 2, 1, 1], ['firefox', 'outro', 'outro', 1, 0, 0]]);
  assert.deepEqual(m.grupos.map(g => [g.situacao, g.navegador, g.sistema, g.gpu]).sort(), [['confirmada', 'chrome', 'android', 'adreno'], ['possivel', 'chrome', 'android', 'adreno']]);
});
