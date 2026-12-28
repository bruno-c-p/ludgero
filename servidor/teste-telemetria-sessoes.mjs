// Sessões e falhas com o relógio e o banco na mão: as rotas de src/telemetria.js rodam aqui dentro, com o SQLite do Node no lugar do Durable Object.
import { test, beforeEach, after } from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite';
registerHooks({ resolve: (u, c, segue) => u === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(c,e){this.ctx=c;this.env=e}}', shortCircuit: true } : segue(u, c) });
crypto.subtle.timingSafeEqual ??= (a, b) => Buffer.from(a).equals(Buffer.from(b));
const { telemetria, Telemetria } = await import('./src/telemetria.js'), HORA = 3600e3, DIA = 24 * HORA, MEIO_DIA = Date.UTC(2030, 4, 20, 12), relogio = Date.now;

let agora, db, alarme, caixa, env, n = 0; after(() => { Date.now = relogio; });
const acorda = () => { const sql = { exec: (q, ...v) => { if (q.startsWith('CREATE')) return db.exec(q); const l = db.prepare(q).all(...v); return { toArray: () => l }; } }; caixa = new Telemetria({ storage: { sql, getAlarm: async () => alarme, setAlarm: async t => { alarme = t; } } }, {}); };
beforeEach(() => { agora = MEIO_DIA; Date.now = () => agora; db = new DatabaseSync(':memory:'); alarme = null; acorda(); env = { TELEMETRIA_CHAVE: 'segredo', TELEMETRIA: { idFromName: x => x, get: () => caixa } }; });

const id = () => (++n).toString(16).padStart(32, '0'), A = 'aaaaaaaaaaaa', B = 'bbbbbbbbbbbb';
const sessao = (mais = {}) => ({ id: id(), versao: A, atraso: 0, ...mais });
const v1 = (mais = {}) => ({ id: id(), tipo: 'js', parou: 0, versao: A, atraso: 0, etapa: 'jogando', fase: 4, seg: 90, aparelho: 'computador', q: 1, erro: 'TypeError', motivo: 'outro', onde: 'ponte.js:12', trap: null, expr: null, fps: 60, baixo: 40, wasm: 200, heap: 50, placa: null, pico: null, ...mais });
const de = (s, mais = {}) => v1({ versao: s.versao, sessao: { id: s.id, atraso: s.atraso }, ...mais }), possivel = s => de(s, { tipo: 'encerrou', erro: null, motivo: null, onde: null }), confirmada = s => de(s, { tipo: 'wasm', parou: 1 });
const pede = (rota, mais) => { const url = new URL('https://jogo.test/telemetria/' + rota); return telemetria(new Request(url, mais), env, url); };
const manda = corpo => { const body = JSON.stringify(corpo); return pede('eventos', { method: 'POST', body, headers: { Origin: 'https://jogo.test', 'Content-Type': 'application/json', 'Content-Length': String(Buffer.byteLength(body)) } }); };
const lote = async (sessoes, eventos = []) => { const r = await manda({ v: 2, sessoes, eventos }); assert.equal(r.status, 200); return r.json(); };
const resumo = async (dias = 14) => { const r = await pede('resumo?dias=' + dias, { headers: { Authorization: 'Bearer segredo' } }); assert.equal(r.status, 200); return r.json(); };
const conta = async dias => (await resumo(dias)).serie.map(l => [l.dia, l.versao, l.sessoes, l.confirmadas, l.possiveis]);

test('cada sessão conta uma vez, com falha ou sem, e reenviar não muda nada', async () => {
  const l = [sessao(), sessao(), sessao(), sessao({ versao: B })], e = [possivel(l[1]), confirmada(l[2])];
  for (let i = 0; i < 3; i++) await lote(l, e);
  assert.deepEqual((await resumo()).serie, [
    { dia: '2030-05-20', versao: A, navegador: 'outro', sistema: 'outro', gpu: 'outro', sessoes: 3, confirmadas: 1, possiveis: 1 },
    { dia: '2030-05-20', versao: B, navegador: 'outro', sistema: 'outro', gpu: 'outro', sessoes: 1, confirmadas: 0, possiveis: 0 },
  ]); assert.equal((await resumo()).total, 2);
});
test('a confirmada vale mais que a possível, venha antes ou depois, e várias falhas são uma sessão com falha', async () => {
  const a = sessao(), b = sessao({ versao: B }); await lote([a, b]);
  await lote([], [possivel(a)]); await lote([], [confirmada(a), confirmada(a)]); await lote([], [confirmada(b)]); await lote([], [possivel(b), possivel(b)]);
  assert.deepEqual(await conta(), [['2030-05-20', A, 1, 1, 0], ['2030-05-20', B, 1, 1, 0]]);
});
test('erro solto e placa em segundo plano não marcam a sessão', async () => {
  const s = sessao(); await lote([s], [de(s), de(s, { tipo: 'placa_fundo', erro: null, motivo: null, onde: null })]); assert.deepEqual(await conta(), [['2030-05-20', A, 1, 0, 0]]);
});
test('falha que chega sem o início, ou antes dele, conta uma sessão só', async () => {
  const s = sessao(); await lote([], [possivel(s)]); assert.deepEqual(await conta(), [['2030-05-20', A, 1, 0, 1]]); await lote([s]); assert.deepEqual(await conta(), [['2030-05-20', A, 1, 0, 1]]);
});
test('falha mandada dias depois cai no dia e na versão em que a sessão começou', async () => {
  const s = sessao(); await lote([s]); agora += 3 * DIA; const nova = sessao({ versao: B }); await lote([nova], [{ ...possivel(s), atraso: 70, sessao: { id: s.id, atraso: 72 } }]);
  assert.deepEqual(await conta(), [['2030-05-20', A, 1, 0, 1], ['2030-05-23', B, 1, 0, 0]]);
  const nuncaVista = sessao({ atraso: 13 }); await lote([], [{ ...confirmada(nuncaVista), atraso: 1 }]); assert.deepEqual((await conta())[1], ['2030-05-22', A, 1, 1, 0]);
});
test('o formato antigo continua valendo e fica fora da conta de sessões', async () => {
  const e = v1({ tipo: 'encerrou', erro: null, motivo: null, onde: null }), r = await manda({ v: 1, eventos: [e, e, v1({ sessao: null }), v1({ navegador: 'chrome' })] }); assert.deepEqual(await r.json(), { aceitos: 1, repetidos: 1, recusados: 2 });
  assert.deepEqual(await lote([], [v1({ sessao: null })]), { aceitos: 1, repetidos: 0, recusados: 0 }); const m = await resumo(); assert.deepEqual(m.serie, []); assert.equal(m.total, 2); assert.deepEqual(m.situacoes, { confirmada: 0, possivel: 1, erro: 1, fundo: 0 });
  for (const g of m.grupos) assert.deepEqual([g.navegador, g.sistema, g.gpu], ['outro', 'outro', 'outro']);
});
test('sessão ou origem malfeita é recusada sem levar as boas junto', async () => {
  const boa = sessao(), ruins = [{ id: 'curto' }, { atraso: -1 }, { atraso: 337 }, { atraso: 1.5 }, { versao: '../x' }, { apelido: 'Fulano' }, { navegador: 'Mozilla/5.0 (texto livre)' }, { gpu: null }].map(m => sessao(m));
  assert.deepEqual(await lote([boa, ...ruins, null]), { aceitos: 0, repetidos: 0, recusados: 9 });
  const s = sessao(), sem = possivel(s); delete sem.sessao;
  assert.deepEqual(await lote([], [sem, ...['x', [], {}, { id: s.id }, { id: s.id, atraso: 0, sala: 'x' }, { id: s.id, atraso: 400 }].map(sessao => ({ ...possivel(s), sessao })), { ...possivel(s), sistema: 'Fulano OS' }, null]), { aceitos: 0, repetidos: 0, recusados: 9 });
  assert.deepEqual(await conta(), [['2030-05-20', A, 1, 0, 0]]);
});
test('lote sem forma, vazio ou com mais de 10 itens somados é recusado inteiro', async () => {
  for (const m of [{ v: 2, eventos: [v1()] }, { v: 2, sessoes: [sessao()] }, { v: 2, sessoes: [], eventos: [] }, { v: 2, sessoes: 'x', eventos: [] }, { v: 3, sessoes: [sessao()], eventos: [] }, { v: 2, sessoes: Array.from({ length: 6 }, () => sessao()), eventos: Array.from({ length: 5 }, () => v1({ sessao: null })) }]) assert.equal((await manda(m)).status, 400);
  assert.deepEqual(await conta(), []);
});
test('o número da sessão não volta em resposta nenhuma nem fica guardado junto do evento', async () => {
  const s = sessao(), e = possivel(s), r = await manda({ v: 2, sessoes: [s], eventos: [e] }); assert.ok(!(await r.text()).includes(s.id)); const m = JSON.stringify(await resumo()); assert.ok(!m.includes(s.id) && !m.includes(e.id));
  assert.ok(!JSON.stringify(db.prepare('SELECT * FROM eventos').all()).includes(s.id)); env.TELEMETRIA_CHAVE = ''; assert.equal((await manda({ v: 2, sessoes: [s], eventos: [] })).status, 404);
});
test('cada dia guarda 2000 sessões, e a falha de uma que ficou de fora não entra na taxa', async () => {
  const l = Array.from({ length: 2005 }, () => sessao()); for (let i = 0; i < l.length; i += 10) { if (i % 100 === 0) agora += 60e3; if (i === 1500) acorda(); await lote(l.slice(i, i + 10)); }
  agora += 60e3; await lote([], [possivel(l[0]), possivel(l[2004])]); await lote([sessao({ atraso: 24 })]); assert.deepEqual(await conta(), [['2030-05-19', A, 1, 0, 0], ['2030-05-20', A, 2000, 0, 1]]);
});
test('sessões somem depois de 14 dias, mesmo sem evento novo, e o alarme para', async () => {
  await lote([sessao()]); assert.equal(alarme, agora + DIA); agora += 13 * DIA; alarme = null; await caixa.alarm(); assert.equal((await conta()).length, 1); assert.ok(alarme > agora);
  agora += DIA; alarme = null; await caixa.alarm(); assert.equal(db.prepare('SELECT COUNT(*) n FROM sessoes').get().n, 0); assert.equal(alarme, null); await lote([sessao({ atraso: 336 })]); assert.deepEqual(await conta(), []);
});
test('o período traz dias UTC inteiros, contando hoje', async () => {
  await lote([sessao({ atraso: 12 }), sessao({ atraso: 13 }), sessao({ atraso: 36 }), sessao({ atraso: 37 })]);
  assert.deepEqual(await conta(1), [['2030-05-20', A, 1, 0, 0]]); assert.deepEqual(await conta(2), [['2030-05-19', A, 2, 0, 0], ['2030-05-20', A, 1, 0, 0]]);
});
test('inícios e eventos dividem o mesmo limite por minuto', async () => {
  for (let i = 0; i < 12; i++) await lote(Array.from({ length: 5 }, () => sessao()), Array.from({ length: 5 }, () => v1({ sessao: null }))); assert.equal((await manda({ v: 2, sessoes: [sessao()], eventos: [] })).status, 429); agora += 60e3; await lote([sessao()]);
});
test('navegador, sistema e placa separam a série e os grupos', { skip: !existsSync(new URL('./src/ambiente.js', import.meta.url)) && 'src/ambiente.js ainda não existe' }, async () => {
  const a = { navegador: 'chrome', sistema: 'android', gpu: 'adreno' }, s = sessao(a), so = sessao({ navegador: 'firefox' }); await lote([s, so], [{ ...possivel(s), ...a }]); await lote([], [{ ...confirmada(sessao()), ...a }]); const m = await resumo();
  assert.deepEqual(m.serie.map(({ navegador, sistema, gpu, sessoes, confirmadas, possiveis }) => [navegador, sistema, gpu, sessoes, confirmadas, possiveis]), [['chrome', 'android', 'adreno', 2, 1, 1], ['firefox', 'outro', 'outro', 1, 0, 0]]);
  assert.deepEqual(m.grupos.map(g => [g.situacao, g.navegador, g.sistema, g.gpu]).sort(), [['confirmada', 'chrome', 'android', 'adreno'], ['possivel', 'chrome', 'android', 'adreno']]);
});
