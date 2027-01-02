import path from 'node:path'; import { DatabaseSync } from 'node:sqlite'; import { parseArgs } from 'node:util'; import { bothRooms } from './old_server.mjs';
const { values: o } = parseArgs({ options: { base: { type: 'string', default: 'f665f16b8' }, layout: { type: 'string', default: 'town' }, seconds: { type: 'string', default: '20' }, rounds: { type: 'string', default: '12' } } }), [Old, New] = await bothRooms(o.base), realNow = Date.now, encoder = new TextEncoder(), wire = new Uint8Array(1 << 20);

function open(Sala, heard) {
  const all = [], db = new DatabaseSync(':memory:'), exec = (q, ...v) => { if (q.includes(';')) { db.exec(q); return []; } const c = db.prepare(q), rows = /^select/i.test(q) ? c.all(...v) : (c.run(...v), []); return Object.assign(rows, { one: () => rows[0], toArray: () => rows }); };
  const ctx = { storage: { sql: { exec }, setAlarm() { } }, setWebSocketAutoResponse() { }, getWebSockets: () => all, getWebSocketAutoResponseTimestamp: () => new Date() }, room = new Sala(ctx, {});
  const connect = () => { const n = all.length; let kept = { i: 0, sala: 'load' }; const ws = { readyState: 1, send: t => heard(n, t), close() { ws.readyState = 3; }, serializeAttachment: v => { kept = structuredClone(v); }, deserializeAttachment: () => kept }; all.push(ws); return ws; }; return { room, connect };
}

const trace = [], live = [], { room, connect } = open(New, (n, t) => setTimeout(() => live[n].onmessage?.({ data: t })));
Object.assign(globalThis, { WebSocket: class { constructor() { this.n = live.length; live.push(this); this.ws = connect(); setTimeout(() => this.onopen()); } close() { } send(t) { if (t === '.') return setTimeout(() => this.onmessage({ data: '.' })); trace.push([Date.now(), this.n, t]); room.webSocketMessage(this.ws, t); } } });
const exit = process.exit, log = console.log; process.argv.splice(2, Infinity, '--seconds', o.seconds, '--layout', o.layout); console.log = () => { };
await new Promise(ok => { Object.assign(process, { exit: ok }); import(path.resolve(import.meta.dirname, '../tests/room_load.mjs')); }); Object.assign(process, { exit }); console.log = log;

const timers = globalThis.setTimeout;
function replay(Sala) {
  let now = trace[0][0], sent = 0, bytes = 0; Date.now = () => now; const queue = []; Object.assign(globalThis, { setTimeout: (f, wait) => { queue.push([now + wait, f]); } });
  const { room, connect } = open(Sala, (_, t) => { sent++; bytes += encoder.encodeInto(t, wire).written; }), sockets = []; const start = process.cpuUsage();
  for (const [at, n, text] of trace) { while (queue.length && queue[0][0] <= at) { const [when, f] = queue.shift(); now = when; f(); } now = at; while (sockets.length <= n) sockets.push(connect()); room.webSocketMessage(sockets[n], text); }
  const { user, system } = process.cpuUsage(start); Date.now = realNow; Object.assign(globalThis, { setTimeout: timers }); return { us: (user + system) / trace.length, sent, bytes };
}
const hello = trace.find(t => t[2].includes('"oi"'))[2], opening = Sala => { const start = performance.now(), { room, connect } = open(Sala, () => { }), ws = connect(); room.webSocketMessage(ws, hello); return (performance.now() - start) * 1000; };
const middle = l => [...l].sort((a, b) => a - b)[l.length >> 1], results = [[], []], rounds = +o.rounds; const first = [replay(Old), replay(New)], openings = [[], []]; for (let k = 0; k < 200; k++) for (const s of k % 2 ? [1, 0] : [0, 1]) openings[s].push(opening([Old, New][s]));
for (let k = 0; k < rounds; k++) for (const s of k % 2 ? [1, 0] : [0, 1]) results[s].push(replay([Old, New][s]));
const report = s => ({ 'median, us per message': +middle(results[s].map(r => r.us)).toFixed(1), least: +Math.min(...results[s].map(r => r.us)).toFixed(1), 'opening a room, median us': Math.round(middle(openings[s])), 'messages out': first[s].sent, 'bytes out': first[s].bytes });
console.log(`${o.layout}: ${trace.length} messages in, ${rounds} alternating rounds`); console.table({ JavaScript: report(0), Blood: report(1) }); process.exit(0);
