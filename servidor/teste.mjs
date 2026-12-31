import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { spawn } from 'node:child_process'; import { request } from 'node:http'; import { PROTO } from '../game/js/proto.js'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite'; import { feio } from './src/apelido.js';
registerHooks({ resolve: (s, c, n) => s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : n(s, c) });
const PORTA = 8799, BASE = `localhost:${PORTA}`; let srv;
before(async () => { if (!process.env.SALA_PRONTA) srv = spawn('npx', ['wrangler', 'dev', '--port', PORTA, '--persist-to', `.wrangler/teste-${process.pid}`], { stdio: 'ignore', detached: true }); for (let i = 0; i < 120; i++) { try { if ((await fetch(`http://${BASE}/sala/`)).ok) return; } catch { } await dorme(250); } throw new Error('wrangler did not start'); });
const abertas = []; after(() => { for (const ws of abertas) ws.close(); if (srv) process.kill(-srv.pid); });
const dorme = ms => new Promise(r => setTimeout(r, ms)); let ns = 0; const sala = () => `teste-${process.pid}-${++ns}`;
async function entra(s, n, extra = {}) {
  const ws = new WebSocket(`ws://${BASE}/sala/${s}`), msgs = []; abertas.push(ws); ws.onmessage = e => msgs.push(e.data === '.' ? '.' : JSON.parse(e.data)); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const j = { ws, msgs, diz: m => ws.send(typeof m === 'string' ? m : JSON.stringify(m)), espera: async (t, ms = 2000) => { for (const f = Date.now() + ms; Date.now() < f; await dorme(10)) { const i = msgs.findIndex(m => m === t || m.t === t); if (i >= 0) return msgs.splice(i, 1)[0]; } throw new Error(`"${t}" never arrived: ${JSON.stringify(msgs)}`); }, nada: async t => { await dorme(150); assert.equal(msgs.some(m => m.t === t), false); }, sai: () => ws.close(1000) };
  j.diz({ t: 'oi', v: PROTO, n, a: 3, h: 19, c: 0, ...extra }); return j;
}
const pessoa = (x = 0, carro = 0, lugar = 0) => [x, 1, 2, 0, carro ? 'sit' : 'walk', 3, 0, 0, carro, lugar];
const carro = (id, dirige, toma, x = 5) => [id, 'fusca', 0x3b7f9e, dirige, toma, x, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const e = (p, ...c) => ({ t: 'e', ms: 1, p, c }), jump = x => ({ ...e(pessoa(x)), j: 1 }); const paced = () => dorme(950);

test('join, see who is there and announce who leaves', async () => {
  const s = sala(), a = await entra(s, '  Ana\u0007  Maria com nome muito comprido '), oa = await a.espera('ola'); assert.equal(oa.i, 1); assert.deepEqual(oa.g, []); assert.equal(oa.h, 19);
  a.diz(e(pessoa(7))); await dorme(60); const b = await entra(s, 'Beto'), ob = await b.espera('ola'); assert.equal(ob.i, 2); assert.equal(ob.g[0].n, 'Ana Maria com no'); assert.equal(ob.g[0].p[0], 7); assert.equal((await a.espera('chega')).n, 'Beto');
  a.sai(); assert.equal((await b.espera('tchau')).i, 1); b.sai();
});
test('state is relayed only to the others and only in the same room', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'), c = await entra(sala(), 'C'); await a.espera('ola'); await b.espera('ola'); await c.espera('ola'); a.diz(e(pessoa(1), carro('a-1', 0, 1))); const m = await b.espera('e'); assert.equal(m.i, 1); assert.equal(m.c[0][0], 'a-1'); await a.nada('e'); await c.nada('e'); for (const j of [a, b, c]) j.sai();
});
test('a dented car reaches the others intact, and whoever joins later', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await a.espera('ola'); await b.espera('ola'); a.diz(e(pessoa(1), [...carro('a-1', 0, 1), 0, 0, 0, 0x250001e9])); let m = await b.espera('e'); assert.deepEqual(m.c[0].slice(21), [0, 0, 0, 0x250001e9]);
  a.diz(e(pessoa(1), [...carro('a-1', 0, 1), 0, 7, 9, 3])); m = await b.espera('e'); assert.deepEqual(m.c[0].slice(22), [7, 9, 3]); const c = await entra(s, 'C'), o = await c.espera('ola'); assert.deepEqual(o.c[0].slice(21), [1, 7, 9, 3]); a.diz(e(pessoa(1), carro('a-1', 0, 1))); m = await b.espera('e'); assert.equal(m.c[0].length, 21); for (const j of [a, b, c]) j.sai();
});
test('nobody takes the wheel from whoever is driving; once they let go, anyone can', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); await b.espera('e');
  b.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1, 9))); const n = await b.espera('n'); assert.equal(n.c[21], 1); assert.equal(n.c[5], 5); assert.deepEqual((await a.espera('e')).c, []);
  b.diz(e(pessoa(1, 'a-1', 1))); await a.espera('e'); a.diz(e(pessoa(2), carro('a-1', 0, 0))); await b.espera('e'); b.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1, 9))); assert.equal((await a.espera('e')).c[0][5], 9); a.sai(); b.sai();
});
test('an abandoned car is still there for whoever arrives later', async () => {
  const s = sala(), a = await entra(s, 'A'); await a.espera('ola'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); a.diz(e(pessoa(1), carro('a-1', 0, 0, 42))); await dorme(80); const b = await entra(s, 'B'), o = await b.espera('ola'); assert.equal(o.c.length, 1); assert.equal(o.c[0][5], 42); assert.equal(o.c[0][21], 1); a.sai(); b.sai();
});
test('workshop parts reach the others and whoever joins later, without displacing the owner', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); const kit = [0, 4294967295, 7]; a.diz(e(pessoa(1, 'a-1'), [...carro('a-1', 1, 1), ...kit])); assert.deepEqual((await b.espera('e')).c[0].slice(21), kit);
  const c = await entra(s, 'C'); assert.deepEqual((await c.espera('ola')).c[0].slice(21), [1, 4294967295, 7]); b.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1, 9))); assert.deepEqual((await b.espera('n')).c.slice(21), [1, 4294967295, 7]);
  a.diz(e(pessoa(1, 'a-1'), [...carro('a-1', 1, 0), 0, 0, 0])); assert.equal((await b.espera('e')).c[0].length, 21); a.diz(e(pessoa(1, 'a-1'), [...carro('a-1', 1, 0), 1])); assert.deepEqual((await b.espera('e')).c, []); for (const j of [a, b, c]) j.sai();
});
test('whoever drops while driving releases the car, stopped', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); const c = carro('a-1', 1, 1); c[11] = 20; a.diz(e(pessoa(1, 'a-1'), c)); await b.espera('e'); a.sai(); await b.espera('tchau'); const d = await entra(s, 'D'), o = await d.espera('ola'); assert.deepEqual([o.c[0][3], o.c[0][11], o.c[0][21]], [0, 0, 0]); b.sai(); d.sai();
});
test('the room sleeps with every tab hidden and wakes with the driver at the wheel, where they stopped', async () => {
  const s = sala(), a = await entra(s, 'A'); await a.espera('ola'); a.diz(e(pessoa(1), carro('a-1', 0, 1))); await a.espera('teu'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1), carro('b-1', 0, 1))); await a.espera('teu'); await a.espera('teu'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 0, 900))); a.diz({ t: 'fora' });
  await dorme(14e3); const c = await entra(s, 'C'), o = await c.espera('ola'); await a.espera('acordou'); assert.deepEqual(o.c.map(k => [k[0], k[3], k[5], k[21]]), [['a-1', 1, 900, 1], ['b-1', 0, 5, 0]]);
  c.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); assert.equal((await c.espera('n')).c[21], 1); a.sai(); c.sai();
});
test('an empty room starts over from scratch', async () => {
  const s = sala(), a = await entra(s, 'A'); await a.espera('ola'); a.diz(e(pessoa(1), carro('a-1', 0, 1))); await dorme(80); a.sai(); await dorme(150); const b = await entra(s, 'B', { h: 8 }), o = await b.espera('ola'); assert.deepEqual([o.c, o.g, o.h], [[], [], 8]); b.sai();
});
test('a punch reaches only its target, with capped damage; shots and time reach everyone', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'), c = await entra(s, 'C'); await c.espera('ola'); b.diz(e(pessoa(1))); await a.espera('e'); a.diz(e(pessoa(2))); a.diz({ t: 'h', a: 2, d: 9999, x: 99, z: 0 }); const h = await b.espera('h'); assert.deepEqual([h.i, h.d, h.x], [1, 60, 6]); await c.nada('h');
  a.diz({ t: 's', p: [1, 2, 3, 4, 5, 6] }); await b.espera('s'); a.diz({ t: 'm', h: 21, c: 1 }); assert.equal((await b.espera('m')).h, 21); for (const j of [a, b, c]) j.sai();
});
test('the room refuses what the game cannot do: hits and a parked car from 5.6 km away, a teleport, 1000 messages at once', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); b.diz(e(pessoa(0), carro('b-1', 0, 1, 1))); await a.espera('e'); a.diz(e(pessoa(5600))); await b.espera('e');
  await paced(); a.diz({ ...e(pessoa(5600)), ev: Array(40).fill({ t: 'h', a: 2, d: 60, x: 6, z: 6 }) }); await b.espera('e'); await b.nada('h'); await paced(); a.diz(e(pessoa(5600), carro('b-1', 0, 1, 5600))); assert.equal((await a.espera('n')).c[5], 1); assert.deepEqual((await b.espera('e')).c, []);
  await paced(); a.diz(e(pessoa(-5600))); assert.equal((await b.espera('e')).p[0], 5600); await paced(); a.diz(jump(-5600)); assert.equal((await b.espera('e')).p[0], -5600); await a.espera('acordou');
  const closed = new Promise(ok => { a.ws.onclose = q => ok(q.code); }); for (let i = 0; i < 1000; i++) a.diz('{}'); assert.equal(await closed, 4006); await b.espera('tchau'); b.sai();
});
test('only whoever created the room changes the time and rain; when they leave, whoever has been there longest', async () => {
  const s = sala(), night = { t: 'm', h: 2, c: 1 }, refused = async (from, to) => { from.diz(night); from.diz({ t: 'e', ms: 1, p: pessoa(1), ev: [night] }); await to.nada('m'); };
  const a = await entra(s, 'A'), oa = await a.espera('ola'), b = await entra(s, 'B'), ob = await b.espera('ola'), c = await entra(s, 'C'); await c.espera('ola'); assert.deepEqual([oa.host, ob.host], [1, 1]);
  await refused(b, a); a.diz({ t: 'm', h: 21, c: 1 }); assert.equal((await b.espera('m')).h, 21); await refused(c, a);
  a.sai(); assert.equal((await b.espera('tchau')).host, 2); await c.espera('tchau');
  const d = await entra(s, 'D'), o = await d.espera('ola'); assert.deepEqual([o.i, o.host, o.h, o.ch], [1, 2, 21, 1]); // D takes the free number 1, and that does not make D the host
  await refused(d, b); b.diz({ t: 'm', h: 8, c: 0 }); assert.equal((await d.espera('m')).h, 8); for (const j of [b, c, d]) j.sai();
});
test('a creator who reconnects before the room notices the drop is still the host', async () => {
  const s = sala(), a = await entra(s, 'A', { k: 'chave-a' }), b = await entra(s, 'B'); await b.espera('ola'); const again = await entra(s, 'A', { k: 'chave-a' }); assert.equal((await again.espera('ola')).host, 1); assert.equal((await b.espera('chega')).host, 1);
  again.diz({ t: 'm', h: 5, c: 0 }); assert.equal((await b.espera('m')).h, 5); for (const j of [a, b, again]) j.sai();
});
test('garbage does not bring the room down', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); for (const m of ['', '{', 'null', '[]', '{"t":"e"}', '{"t":"e","ms":1,"p":[null]}', '{"t":"e","ms":1e999,"p":[]}', '{"t":"m","h":"x"}', '{"t":"x"}', '{"t":"d"}', '{"t":"s"}', JSON.stringify(e(pessoa(1), ['../x', 'fusca'], carro('ok-1', 0, 1).with(1, 'tanque')))]) a.diz(m); assert.deepEqual((await b.espera('e')).c, []); a.diz('.'); await a.espera('.'); a.sai(); b.sai();
});
const vivo = (id, x = 0, extra) => [id, 'p', x, 1, 2, 0, 1, 1.3, ...(extra ? [extra] : [])], cid = (x, v, mais) => ({ ...e(pessoa(x)), v, ...mais });
test('there is a single city: whoever arrives receives all of it, and the duplicate loses', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); b.diz(e(pessoa(0))); await a.espera('e'); a.diz(cid(0, [vivo('p1', 5, { l: { av: 3 } }), vivo('sem-extra', 5)])); const m = await b.espera('e'); assert.deepEqual(m.v.map(v => v[0]), ['p1']);
  a.diz(cid(0, [vivo('p1', 6)])); assert.equal((await b.espera('e')).v[0].length, 8); const c = await entra(s, 'C'), o = await c.espera('ola'); assert.deepEqual(o.vs, [[1, vivo('p1', 6, { l: { av: 3 } })]]);
  b.diz(cid(0, [vivo('p1', 99, { l: { av: 1 } })])); const n = await b.espera('e'); assert.equal(n.i, 1); assert.equal(n.v[0][2], 6); a.diz(cid(0, [], { r: ['p1'] })); await c.espera('e'); assert.deepEqual((await c.espera('e')).r, ['p1']); for (const j of [a, b, c]) j.sai();
});
test('the city changes owner when they hide the tab, move away or leave; their police vanish with them', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); b.diz(e(pessoa(20))); a.diz(cid(0, [vivo('p1', 5, { l: {} }), vivo('pm', 5, { f: 1 }), vivo('p2', 900, { l: {} })])); await b.espera('e'); a.diz({ t: 'fora' });
  assert.deepEqual(await b.espera('dono'), { t: 'dono', i: 2, ids: ['p1'] }); assert.deepEqual((await b.espera('some')).ids, ['pm']); a.diz(cid(10, [vivo('p1', 50)])); assert.equal((await b.espera('e')).v, undefined);
  b.diz(cid(400, [vivo('p1', 12)])); await dorme(1050); a.diz(e(pessoa(10))); b.diz(e(pessoa(401))); assert.deepEqual((await b.espera('dono')).ids, ['p1']); a.sai(); assert.deepEqual((await b.espera('some')).ids, ['p1']); await b.nada('some'); b.sai();
});
test('the city goes only to whoever is near: complete on arrival, with a notice when it falls behind', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); b.diz(e(pessoa(2000))); await a.espera('e'); const p1 = vivo('p1', 5, { l: { av: 3 } });
  a.diz(cid(0, [p1])); let m = await b.espera('e'); assert.equal(m.v, undefined); assert.equal(m.p[0], 0);
  await paced(); a.diz(cid(0, [vivo('p1', 6)])); await b.espera('e'); b.diz(jump(300)); assert.deepEqual((await b.espera('vs')).vs, [[1, vivo('p1', 6, { l: { av: 3 } })]]);
  await paced(); a.diz(cid(0, [vivo('p1', 7)])); assert.deepEqual((await b.espera('e')).v, [vivo('p1', 7)]); b.diz(jump(1500)); assert.deepEqual((await b.espera('some')).ids, ['p1']);
  await paced(); a.diz(cid(0, [], { r: ['p1'] })); assert.equal((await b.espera('e')).r, undefined); a.sai(); b.sai();
});
test('whoever arrives receives only the city around their spawn; whoever returns, the one around where they stopped', async () => {
  const s = sala(), a = await entra(s, 'A'); await a.espera('ola'); a.diz(cid(0, [vivo('p1', 5, { l: {} }), vivo('p2', 900, { l: {} })])); await dorme(60);
  const ids = async x => { const j = await entra(s, 'J', x), o = await j.espera('ola'); j.sai(); return o.vs.map(v => v[1][0]); }; assert.deepEqual(await ids({}), ['p1']); assert.deepEqual(await ids({ p: [1000, 0] }), ['p2']); assert.deepEqual(await ids({ p: [5000, 0] }), []); a.sai();
});
test('the new owner receives what they did not know yet before learning it is theirs', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); a.diz(cid(0, [vivo('p1', 5, { l: {} })])); b.diz(e(pessoa(440))); await a.espera('e'); await b.espera('e'); await dorme(450); await b.nada('vs');
  await paced(); a.diz(jump(-2000)); b.diz(e(pessoa(400))); await a.espera('e'); await b.espera('e'); await dorme(1050); b.diz(e(pessoa(340))); const vs = (await b.espera('vs')).vs; assert.equal(vs[0][1][0], 'p1'); assert.deepEqual((await b.espera('dono')).ids, ['p1']); a.sai(); b.sai();
});
test('whoever asks to simulate something the room never showed them receives it before learning it is theirs', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'), p1 = vivo('p1', 5, { l: {} }); await b.espera('ola'); b.diz(e(pessoa(2000))); await a.espera('e'); a.diz(cid(-2000, [p1])); assert.equal((await b.espera('e')).v, undefined); assert.deepEqual(b.msgs, []);
  b.diz({ ...e(pessoa(2000)), q: ['p1'] }); await a.espera('dono'); await paced(); a.diz(e(pessoa(-2000))); await b.espera('e'); assert.deepEqual(b.msgs, [{ t: 'vs', vs: [[0, p1]] }, { t: 'dono', i: 2, ids: ['p1'] }]); a.sai(); b.sai();
});
test('asking to simulate, hurting what belongs to another and taking a car from the street', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); const k = ['k-7', 'fusca', 5, 1, 2, ...Array(13).fill(0), { u: 'pk', c: 255 }]; a.diz(cid(0, [k, vivo('p1', 5, { l: {} })])); await b.espera('e');
  b.diz(e(pessoa(0))); b.diz({ t: 'pf', id: 'p1', d: 34, x: 2, z: 0 }); assert.equal((await a.espera('pf')).d, 34); b.diz(cid(0, [], { q: ['k-7', 'nada'] })); assert.deepEqual(await a.espera('dono'), { t: 'dono', i: 2, ids: ['k-7'] });
  a.diz({ ...e(pessoa(5, 'k-7'), carro('k-7', 1, 1)) }); await b.espera('e'); const c = await entra(s, 'C'), o = await c.espera('ola'); assert.deepEqual([o.c.map(c => c[0]), o.vs.map(v => v[1][0])], [['k-7'], ['p1']]); b.diz(cid(0, [k])); assert.deepEqual((await b.espera('some')).ids, ['k-7']); for (const j of [a, b, c]) j.sai();
});
test('a crash push reaches only whoever simulates the other car', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'), c = await entra(s, 'C'); await c.espera('ola'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); await b.espera('e'); b.diz(e(pessoa(2))); b.diz({ t: 'bt', id: 'a-1', de: 'b-1', j: [900, -20, 5, 2, 200] }); const m = await a.espera('bt'); assert.deepEqual([m.id, m.de, m.j], ['a-1', 'b-1', [130, -20, 5, 2, 60]]); await c.nada('bt');
  b.diz({ t: 'bt', id: 'a-1', de: 'b-1', j: [1, 'x', 0, 0, 0] }); a.diz({ t: 'bt', id: 'a-1', de: '', j: [1, 1, 0, 0, 0] }); await a.nada('bt'); for (const j of [a, b, c]) j.sai();
});
test('a different version and a full room are refused', async () => {
  const s = sala(), v = await entra(s, 'V', { v: 99 }); assert.equal((await v.espera('nao')).por, 'versao'); const L = []; for (let i = 0; i < 32; i++) { const j = await entra(s, 'J' + i); await j.espera('ola'); L.push(j); } const x = await entra(s, 'X'); assert.equal((await x.espera('nao')).por, 'cheia'); for (const j of L) j.sai();
});
test('another site cannot open the room', async () => {
  const pede = (caminho, origem) => new Promise((ok, no) => { const r = request({ host: 'localhost', port: PORTA, path: caminho, headers: { Upgrade: 'websocket', Connection: 'Upgrade', 'Sec-WebSocket-Version': 13, 'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==', Origin: origem } }, q => { q.resume(); ok(q.statusCode); }); r.on('upgrade', (q, k) => { k.destroy(); ok(q.statusCode); }); r.on('error', no); r.end(); });
  assert.equal(await pede('/sala/abc', 'https://outro.example'), 403); assert.equal(await pede('/sala/abc', `http://${BASE}`), 101); assert.equal(await pede('/sala/A_B', `http://${BASE}`), 404);
  assert.equal((await fetch(`http://${BASE}/sala/abc`)).status, 426);
});
test('the drone travels with the state, validated, and vanishes when put away', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); const diz = async d => { a.diz({ ...e(pessoa(1)), d }); return (await b.espera('e')).d; };
  assert.deepEqual(await diz([2, 1, 30, 3, .5, 4, 0, -2]), [2, 1, 30, 3, .5, 4, 0, -2]); for (const ruim of [undefined, 'x', [2, 1], [9, 0, 0, 0, 0, 0, 0, 0], [2, null, 0, 0, 0, 0, 0, 0]]) assert.equal(await diz(ruim), undefined); a.sai(); b.sai();
});
test('whoever takes the car learns that the room heard it, in the order the room heard it', async () => {
  const s = sala(), a = await entra(s, 'A'), b = await entra(s, 'B'); await b.espera('ola'); a.diz(e(pessoa(1), carro('a-1', 0, 1))); assert.equal((await a.espera('teu')).id, 'a-1'); await b.espera('e');
  b.diz(e(pessoa(1), carro('a-1', 0, 1))); assert.equal((await b.espera('teu')).id, 'a-1'); assert.equal((await a.espera('e')).c[0][0], 'a-1'); a.sai(); b.sai();
});
test('whoever returns with the old connection still open does not find their own ghost at the wheel', async () => {
  const s = sala(), b = await entra(s, 'B'), a = await entra(s, 'A', { k: 'chave-a' }); await a.espera('ola'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); await b.espera('e');
  const c = await entra(s, 'A', { k: 'chave-a' }), o = await c.espera('ola'); assert.equal((await b.espera('tchau')).i, 2); assert.equal(o.g.length, 1); assert.equal(o.c[0][3], 0); assert.equal(o.c[0][21], 0); b.sai(); c.sai();
});

const listadas = async () => (await (await fetch(`http://${BASE}/salas`)).json()).salas, naLista = async s => (await listadas()).find(x => x.sala === s);
const ate = async (f, ms = 3000) => { for (const t = Date.now() + ms; Date.now() < t; await dorme(100)) if (await f()) return true; return false; };
test('the list shows a public room with its head count, never a private one, and nothing that identifies anyone', async () => {
  const p = sala(), q = sala(), a = await entra(p, 'Ana', { pub: 1 }), c = await entra(q, 'Caio'); assert.equal((await a.espera('ola')).pub, 1); assert.equal((await c.espera('ola')).pub, 0);
  assert.ok(await ate(() => naLista(p)), 'the public room did not show up'); const x = await naLista(p); assert.ok(x.ha >= 0 && x.ha < 10); assert.deepEqual({ ...x, ha: 0 }, { sala: p, n: 1, cheia: false, ha: 0 }); assert.equal(await naLista(q), undefined);
  const L = []; for (let i = 0; i < 31; i++) { const j = await entra(p, 'J' + i); await j.espera('ola'); L.push(j); } assert.ok(await ate(async () => (await naLista(p)).cheia), 'a full room was not marked full'); assert.equal((await naLista(p)).n, 32);
  L.pop().sai(); assert.ok(await ate(async () => { const x = await naLista(p); return x.n === 31 && !x.cheia; }), 'one left and the head count stayed'); for (const j of [a, ...L]) j.sai(); assert.ok(await ate(async () => !await naLista(p)), 'the empty room stayed in the list'); c.sai();
});
test('only the creator switches between public and private; when they leave someone else takes over, and they take it back on returning', async () => {
  const s = sala(), a = await entra(s, 'A', { k: 'chave-a' }), b = await entra(s, 'B', { k: 'chave-b', pub: 1 }); assert.equal((await a.espera('ola')).host, 1); const o = await b.espera('ola'); assert.deepEqual([o.pub, o.host], [0, 1]);
  b.diz({ t: 'pub', v: 1 }); await b.nada('lista'); assert.equal(await naLista(s), undefined); a.diz({ t: 'pub', v: 1 }); assert.deepEqual(await b.espera('lista'), { t: 'lista', pub: 1 }); assert.ok(await ate(() => naLista(s)));
  a.sai(); assert.equal((await b.espera('tchau')).host, 2); const c = await entra(s, 'C'); assert.equal((await c.espera('ola')).host, 2, 'a newcomer took over from whoever was in charge'); c.sai(); await b.espera('tchau'); await b.espera('chega');
  const d = await entra(s, 'A', { k: 'chave-a' }); assert.equal((await d.espera('ola')).host, 1); assert.equal((await b.espera('chega')).host, 1); d.diz({ t: 'm', h: 8, c: 0 }); assert.equal((await b.espera('m')).h, 8, 'the returning creator does not control the time'); b.diz({ t: 'pub', v: 0 }); await d.nada('lista'); d.diz({ t: 'pub', v: 0 }); assert.equal((await b.espera('lista')).pub, 0); assert.ok(await ate(async () => !await naLista(s)), 'it went private and stayed in the list'); d.sai(); b.sai();
});
test('only whoever is in charge removes someone, and the removed person cannot return from the same page', async () => {
  const s = sala(), a = await entra(s, 'A', { k: 'ka' }), b = await entra(s, 'B', { k: 'kb' }), c = await entra(s, 'C', { k: 'kc' }); await c.espera('ola'); b.diz({ t: 'tira', i: 3 }); await c.nada('nao'); a.diz({ t: 'tira', i: 1 }); await a.nada('nao');
  a.diz({ t: 'tira', i: 2 }); assert.equal((await b.espera('nao')).por, 'tirado'); assert.equal((await c.espera('tchau')).i, 2); const d = await entra(s, 'B', { k: 'kb' }); assert.equal((await d.espera('nao')).por, 'tirado'); const f = await entra(s, 'F', { k: 'kf' }); assert.equal((await f.espera('ola')).g.length, 2); for (const j of [a, c, f]) j.sai();
});
test('changing the body joins again with the same key, and neither the host nor the public list changes', async () => {
  const s = sala(), a = await entra(s, 'A', { k: 'ka', pub: 1 }), b = await entra(s, 'B', { k: 'kb' }), c = await entra(s, 'C', { k: 'kc' }); await c.espera('ola'); await a.espera('chega'); await a.espera('chega');
  const b2 = await entra(s, 'B', { k: 'kb', a: 7 }); assert.equal((await b2.espera('ola')).host, 1); const a2 = await entra(s, 'A', { k: 'ka', a: 9, pub: 1 }), o = await a2.espera('ola'); assert.deepEqual([o.host === o.i, o.pub], [true, 1]); assert.ok(await ate(async () => (await naLista(s))?.n === 3));
  await dorme(150); b2.msgs.length = 0; a2.sai(); assert.equal((await b2.espera('tchau')).host, 2, 'B, who has been there longer than C, does not take over'); for (const j of [b2, c]) j.sai();
});
test('a nickname with a swear word becomes Visitante for everyone', async () => {
  const s = sala(), a = await entra(s, 'A'); await a.espera('ola'); const b = await entra(s, 'C4r4lh0'); assert.equal((await b.espera('ola')).n, 'Visitante'); assert.equal((await a.espera('chega')).n, 'Visitante'); a.sai(); b.sai();
  for (const n of ['puta123', 'P U T A', 'Pütaa', 'cu', 'filho da puta', 'xCARALHOx', 'm.e.r.d.a', 'viado', 'fdp']) assert.ok(feio(n), n);
  for (const n of ['Cuca', 'Aviador', 'Deputado', 'Computador', 'Temporada', 'Nazira', 'Curitiba', 'Rolando', 'Pinto', 'Ana 1', 'fusca-4821', 'São Ludgero', '李', '']) assert.ok(!feio(n), n);
});

const banco = () => { const db = new DatabaseSync(':memory:'); return { exec: (q, ...v) => { if (/^\s*create/i.test(q)) { db.exec(q); return []; } const r = /^\s*select/i.test(q) ? db.prepare(q).all(...v) : (db.prepare(q).run(...v), []); r.one = () => r[0]; r.toArray = () => r; return r; } }; };
test('a room that dies without reporting drops out by itself; an open but idle one stays in the list', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: 1e12 }); globalThis.WebSocketRequestResponsePair ??= class { }; const [{ Indice, RENOVA }, { Sala }] = [await import('./src/indice.js'), await import('./src/sala.js')];
  const i = new Indice({ storage: { sql: banco() } }, {}), env = { INDICE: { idFromName: n => n, get: () => i } }; let alarme = 0, pingou = new Date(); const ws = [];
  const s = new Sala({ storage: { sql: banco(), setAlarm: t => { alarme = t; } }, getWebSockets: () => ws, setWebSocketAutoResponse() { }, getWebSocketAutoResponseTimestamp: () => pingou }, env);
  let anexo = { i: 0, sala: 'fusca-4821' }; const w = { readyState: 1, send() { }, close() { w.readyState = 3; }, serializeAttachment: a => { anexo = structuredClone(a); }, deserializeAttachment: () => structuredClone(anexo) }; ws.push(w);
  s.webSocketMessage(w, JSON.stringify({ t: 'oi', v: PROTO, k: 'k', n: 'A', pub: 1 })); await s.avisos; const lista = () => i.lista('ip', 6).map(x => x.sala), passa = async () => { t.mock.timers.setTime(alarme); await s.alarm(); };
  for (let v = 0; v < 10; v++) { pingou = new Date(alarme); await passa(); assert.deepEqual(lista(), ['fusca-4821'], 'a room with idle people disappeared'); }
  await passa(); await passa(); assert.deepEqual(lista(), [], 'only silent connections are left, and the room is still in the list');
  i.avisa('morta-1000', 3, Date.now()); t.mock.timers.setTime(Date.now() + 2 * RENOVA); assert.deepEqual(lista(), ['morta-1000'], 'it disappeared before it could renew'); t.mock.timers.setTime(Date.now() + 2 * RENOVA); assert.deepEqual(lista(), []);
});
test('a room that slept through the deploy that added the list can still become public', async () => {
  globalThis.WebSocketRequestResponsePair ??= class { }; const { Sala } = await import('./src/sala.js'), listed = [], ws = [], connect = first => { let a = first; const w = { readyState: 1, sent: [], send: t => w.sent.push(JSON.parse(t)), close() { w.readyState = 3; }, serializeAttachment: v => { a = structuredClone(v); }, deserializeAttachment: () => structuredClone(a) }; ws.push(w); return w; };
  const old = connect({ i: 1, n: 'A', a: 3, p: null, k: 'a', order: 1 }), env = { INDICE: { idFromName: n => n, get: () => ({ avisa: (...l) => { listed.push(l.slice(0, 2)); } }) } }, s = new Sala({ storage: { sql: banco(), setAlarm() { } }, getWebSockets: () => ws.filter(w => w.readyState === 1), setWebSocketAutoResponse() { }, getWebSocketAutoResponseTimestamp: () => new Date() }, env), say = (w, m) => s.webSocketMessage(w, JSON.stringify(m));
  s.guardaMundo(9, 0); say(old, { t: 'pub', v: 1 }); assert.equal(s.lista.pub, 0, 'it has no name to list yet'); const b = connect({ i: 0, sala: 'fusca-4821' }); say(b, { t: 'oi', v: PROTO, k: 'b', n: 'B', a: 1, h: 9, c: 0, pub: 1 }); const hello = b.sent.find(m => m.t === 'ola'); assert.deepEqual([hello.host, hello.pub], [1, 0], 'the newcomer neither takes over nor opens the room');
  old.readyState = 3; s.webSocketClose(old, 1000); say(b, { t: 'pub', v: 1 }); await s.avisos; assert.deepEqual(listed.at(-1), ['fusca-4821', 1]);
});
test('whoever asks for the list too often is blocked until the minute turns, without blocking others', async () => {
  const de = (ip, n) => Promise.all(Array.from({ length: n }, () => fetch(`http://${BASE}/salas`, { headers: { 'CF-Connecting-IP': ip } }).then(r => r.status)));
  const falta = 60e3 - Date.now() % 60e3; if (falta < 5000) await dorme(falta + 50); const r = await de('203.0.113.7', 70); assert.equal(r.filter(c => c === 200).length, 60); assert.equal(r.filter(c => c === 429).length, 10); assert.deepEqual(await de('203.0.113.8', 1), [200]);
  const v6 = await Promise.all(Array.from({ length: 61 }, (_, i) => de(`2001:db8:1:2::${i + 1}`, 1))); assert.equal(v6.flat().filter(c => c === 429).length, 1, 'changing the end of the IPv6 address escapes the limit');
});
