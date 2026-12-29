import fs from 'node:fs'; import path from 'node:path';
const [, , address, source] = process.argv, protoFile = path.resolve(path.dirname(source), '../../game/js/proto.js'), V = +/PROTO = (\d+)/.exec(fs.readFileSync(fs.existsSync(protoFile) ? protoFile : source, 'utf8'))[1], ROOM = 'conferir-' + (1000 + Math.random() * 9000 | 0);
setTimeout(() => { console.error('The room did not answer in time'); process.exit(1); }, 30e3).unref();
const join = (n, v = V) => new Promise((ok, no) => {
  const ws = new WebSocket(address.replace(/^http/, 'ws') + '/sala/' + ROOM), received = [], waiting = [];
  ws.onopen = () => ws.send(JSON.stringify({ t: 'oi', v, n, a: 3, h: 19, c: 0 })); ws.onerror = () => no(Error('no connection to the room'));
  ws.onmessage = e => { if (e.data === '.') return; const m = JSON.parse(e.data); received.push(m); for (const q of waiting) q(); if (m.t === 'ola' || m.t === 'nao') ok(j); };
  const j = { ws, first: () => received.find(m => m.t === 'ola' || m.t === 'nao'), waitFor: f => new Promise(r => { const q = () => { const m = received.find(f); if (m) r(m); }; waiting.push(q); q(); }) };
});
const check = (c, t) => { if (!c) throw Error('failed: ' + t); console.log('ok:', t); };
const a = await join('Ana'), b = await join('Beto');
check(b.first().g?.[0]?.n === 'Ana', 'whoever joins sees who was already there');
await a.waitFor(m => m.t === 'chega' && m.n === 'Beto'); check(true, 'whoever was there sees the other arrive');
a.ws.send(JSON.stringify({ t: 'e', ms: 1, p: [7, 1, 2, 0, 'walk', 3, 0, 0, 0, 0], c: [] }));
const m = await b.waitFor(m => m.t === 'e' && m.p); check(m.p[0] === 7, "one player's position reaches the other");
if (/c\.length !== 24/.test(fs.readFileSync(source, 'utf8'))) {
  const kit = [0, 4294967295, 7]; a.ws.send(JSON.stringify({ t: 'e', ms: 2, p: [7, 1, 2, 0, 'walk', 3, 0, 0, 0, 0], c: [['a-1', 'gol', null, 1, 1, ...Array(16).fill(0), ...kit]] }));
  const k = await b.waitFor(m => m.t === 'e' && m.c?.length); check(String(k.c[0].slice(21)) === String(kit), 'the car parts reach the other player');
}
const old = await join('Velho', V - 1); check(old.first().por === 'versao', 'the previous version is refused');
for (const j of [a, b, old]) j.ws.close(); console.log(`Room is correct at ${address}, version ${V}`); process.exit(0);
