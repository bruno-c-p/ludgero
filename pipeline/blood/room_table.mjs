import fs from 'fs'; import { registerHooks } from 'module';
registerHooks({
  resolve: (u, c, n) => u === 'cloudflare:workers' ? { url: 'stub:cloudflare', shortCircuit: true } : n(u, c),
  load: (u, c, n) => u === 'stub:cloudflare' ? { format: 'module', source: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }', shortCircuit: true } : n(u, c),
});
globalThis.WebSocketRequestResponsePair = class { };
const { Sala, MAX_JOGADORES } = await import('../../servidor/src/sala.js'), { CAR: FIELD, PROTO } = await import('../../game/js/proto.js'); import { ANSWERS } from './protocol.mjs';
// Records what the real room answers, in two files: who gets each car (the model in blood/prova has to decide the same) and who hears each message.
// contract.mjs reads both, so a room that decides differently changes the version. Then run versao.mjs.
const OUTPUT = new URL('../../blood/prova/sala_tabela.blood', import.meta.url), RELAY = new URL('room_relay.json', import.meta.url), CAR = 'a-1', ENTERING = FIELD.marks, B = [0, 1], T = { none: 0, state: 1, tchau: 2, deny: 3, ola: 4, teu: 5 };

function openRoom() {
  const ws = [], sql = { exec: q => Object.assign([], { one: () => ({ hora: 0, chuva: 0, em: Date.now() }) }) };
  const s = new Sala({ storage: { sql }, setWebSocketAutoResponse() { }, getWebSockets: () => ws.filter(w => w.readyState === 1), getWebSocketAutoResponseTimestamp: () => new Date() }, {});
  const connect = () => { let a = JSON.stringify({ i: 0 }); const w = { readyState: 1, inbox: [], send: t => w.inbox.push(JSON.parse(t)), close() { w.readyState = 3; }, serializeAttachment: v => { a = JSON.stringify(v); }, deserializeAttachment: () => JSON.parse(a) }; ws.push(w); return w; };
  const j = [null, null], enter = p => { j[p] = connect(); s.webSocketMessage(j[p], JSON.stringify({ t: 'oi', v: PROTO, n: 'j' })); if (j[p].deserializeAttachment().i !== p + 1) throw Error('the room gave another number to the player who joined'); };
  enter(0); enter(1); return { s, j, enter };
}
const carRow = e => { const c = [CAR, 'fusca', 0, e.drives, e.takes, ...Array(FIELD.owner - FIELD.x).fill(0)]; c[ENTERING] = e.entering; return c; };
function perform(q, a) {
  for (const w of q.j) if (w) w.inbox.length = 0;
  if (a.action === 0) q.s.webSocketMessage(q.j[a.p], JSON.stringify({ t: 'e', ms: 1, p: [0, 0, 0, 0, a.person ? 'sit' : 'idle', 0, 0, 0, a.person ? CAR : 0, 0], c: a.hasCar ? [carRow(a)] : [] }));
  else if (a.action === 1) { const w = q.j[a.p]; q.j[a.p] = null; w.readyState = 3; q.s.webSocketClose(w, 1000); } else q.enter(a.p);
}
const atWheel = p => +!!(p && p[8] === CAR && p[9] === 0);
function stateOf(q) {
  const k = q.s.carros.get(CAR); if (k && !!k.c[FIELD.driving] !== !!k.mot) throw Error('the room says there is a driver but not who');
  return [+!!k, k?.dono ?? 0, k?.mot ?? 0, k?.c[ENTERING] ?? 0, ...q.j.map(w => +!!w), ...q.j.map(w => w ? atWheel(w.deserializeAttachment().p) : 0)];
}
function messageOf(w) {
  const l = (w?.inbox ?? []).filter(m => ['e', 'n', 'teu', 'tchau', 'ola'].includes(m.t)); if (l.length > 1) throw Error('two messages at once: ' + JSON.stringify(l)); const m = l[0]; if (!m) return [0, 0, 0, 0, 0, 0];
  const c = m.t === 'n' ? m.c : m.c?.[0], from = m.t === 'e' ? m.i : c?.[FIELD.owner] ?? 0;
  return { e: () => [T.state, +!!c, c?.[FIELD.driving] ?? 0, c?.[ENTERING] ?? 0, atWheel(m.p), from], n: () => [T.deny, 1, c[FIELD.driving], c[ENTERING], 0, from], teu: () => [T.teu, 0, 0, 0, 0, 0], tchau: () => [T.tchau, 0, 0, 0, 0, 0], ola: () => [T.ola, +!!c, c?.[FIELD.driving] ?? 0, c?.[ENTERING] ?? 0, atWheel(m.g[0]?.p), from] }[m.t]();
}

const MESSAGES = B.flatMap(p => [...B.map(person => ({ action: 0, p, hasCar: 0, takes: 0, drives: 0, entering: 0, person })), ...B.flatMap(takes => B.flatMap(drives => B.map(entering => ({ action: 0, p, hasCar: 1, takes, drives, entering, person: drives })))), { action: 1, p }, { action: 2, p }]);
const rows = [], seen = new Set(), queue = [[]];
while (queue.length) {
  const path = queue.shift(), replay = () => { const q = openRoom(); for (const a of path) perform(q, a); return q; }, before = stateOf(replay()); if (seen.has(before.join())) continue; seen.add(before.join());
  for (const a of MESSAGES) {
    const here = before[4 + a.p], other = before[5 - a.p]; if (a.action === 2 ? here || a.p === 1 && !other : !here) continue;
    const q = replay(); perform(q, a); rows.push([...before, a.action, a.p, a.hasCar ?? 0, a.takes ?? 0, a.drives ?? 0, a.entering ?? 0, a.person ?? 0, ...stateOf(q), ...messageOf(q.j[a.p]), ...messageOf(q.j[1 - a.p])]); queue.push([...path, a]);
  }
}
const text = `namespace prova

pub const SALA: [[u8; 35]; ${rows.length}] = [
${rows.map(l => `    [${l.join(', ')}],`).join('\n')}
]

pub const RESPOSTAS: [u8; ${ANSWERS.length}] = [${[...ANSWERS].map(c => `'${c}'`).join(', ')}]
`;

// Three players: A made the room and has the city, B is near and C is 5 km away. Numbers far from every limit, so that tuning a limit changes nothing here.
function relay() {
  const real = Date.now; let now = 1.79e12; Date.now = () => now;
  try {
    const sockets = [], sql = { exec: () => Object.assign([], { one: () => ({ hora: 9, chuva: 0, em: now }) }) }, ctx = { storage: { sql, setAlarm() { } }, setWebSocketAutoResponse() { }, getWebSockets: () => sockets.filter(w => w.readyState === 1), getWebSocketAutoResponseTimestamp: () => new Date(now) }, env = { INDICE: { idFromName: n => n, get: () => ({ avisa() { } }) } }; let s = new Sala(ctx, env);
    const J = {}, heard = () => Object.fromEntries(Object.entries(J).map(([n, w]) => [n, w.inbox.splice(0)]).filter(([, l]) => l.length)), steps = [];
    const join = (n, extra) => { let a = '{"i":0,"sala":"fusca-4821"}'; const w = J[n] = { readyState: 1, inbox: [], send: t => w.inbox.push(JSON.parse(t)), close(code) { w.readyState = 3; w.inbox.push({ closed: code }); }, serializeAttachment: v => { a = JSON.stringify(v); }, deserializeAttachment: () => JSON.parse(a) }; sockets.push(w); s.webSocketMessage(w, JSON.stringify({ t: 'oi', v: PROTO, k: 'key' + n, n, a: 3, h: 9, c: 0, ...extra })); };
    const step = (what, f) => { s.paces.clear(); f(); steps.push({ what, heard: heard() }); }, say = (n, m) => s.webSocketMessage(J[n], JSON.stringify(m)), at = { A: 0, B: 20, C: 5000 };
    const state = (n, more = {}) => ({ t: 'e', ms: 5, p: [at[n], 1, 2, .5, 'walk', 1.5, 0, 0, 0, 0], c: [], ...more }), car = (id, driving, claims, x) => [id, 'fusca', 255, driving, claims, x, 1, 2, .5, .1, .2, 3, 0, 4, .3, 900, 2.25, 1, .4, .5, .6, 0, 7, 8, 9];
    const liveCar = (id, x, d) => [id, 'gol', x, 1, 2, .5, .1, .2, 3, 0, 4, .3, 900, 1.25, 1, .4, .5, .6, ...(d ? [d] : [])], person = (id, x, d) => [id, 'p', x, 1, 2, .5, 0, 1.2, ...(d ? [d] : [])], cow = (id, x, d) => [id, 'v', x, 1, 2, .5, 0, 0, ...(d ? [d] : [])];
    step('a page of another version', () => join('old', { v: 1 })); delete J.old; for (const n of 'ABC') step(`${n} joins`, () => join(n)); for (const n of 'BCA') step(`${n} says where they are`, () => say(n, state(n)));
    step('A shows a car and the city', () => say('A', state('A', { u: [1, 0, 1], c: [car('s9-1', 0, 1, 3), car('s9-3', 0, 1, 8)], v: [liveCar('v-1', 4, { c: 1, g: 2, d: 2 }), person('p-1', 5, { r: 7, k: 0 }), person('s9-2', 6, { r: 8, k: 1, f: 1 }), cow('c-1', 7, { k: 1 })] })));
    const events = { x: { id: 's9-3' }, b: { id: 's9-1' }, k: { por: 1 }, s: { p: [1, 2, 3, 4, 5, 6] }, m: { h: 10, c: .5 }, pf: { id: 'p-1', d: 9, x: 1, z: 2 }, d: { id: 's9-1', d: .1, l: 0xffffffff }, bt: { id: 'v-1', j: [1, 2, 3, 4, 5] } };
    for (const n of 'BA') for (const [t, m] of Object.entries(events)) step(`${n} sends ${t}`, () => say(n, { t, ...m })); step('A hits B', () => say('A', { t: 'h', a: 2, d: 9, x: 1, z: 2 })); step('B hits nobody', () => say('B', { t: 'h', a: 5, d: 9, x: 1, z: 2 }));
    step('B sends an event with the state', () => say('B', state('B', { ev: [{ t: 'k', por: 0 }] }))); step('B says what A has', () => say('B', state('B', { v: [liveCar('v-1', 9, { c: 3 }), liveCar('s9-1', 9, { c: 3 })] }))); step('A takes away a cow', () => say('A', state('A', { r: ['c-1'] })));
    now += 1000; at.C = 100; step('C comes to see the city', () => say('C', state('C', { j: 1 }))); now += 1000; at.C = 5000; step('C goes back', () => say('C', state('C', { j: 1 }))); now += 5000;
    step('B asks for the car, the person and the officer of A', () => say('B', state('B', { q: ['v-1', 'p-1', 's9-2'] })));
    step('B takes the car of A', () => say('B', { ...state('B', { c: [car('s9-1', 1, 1, 3)] }), p: [20, 1, 2, .5, 'sit', 0, 0, 0, 's9-1', 0] })); step('A wants it back', () => say('A', state('A', { c: [car('s9-1', 1, 1, 3)] })));
    step('B removes the car they drive', () => say('B', { t: 'x', id: 's9-1' })); at.B = 9000; step('B goes far away', () => say('B', state('B', { j: 1 }))); now += 2000; step('C hears of nothing new', () => say('C', state('C'))); at.A = 5010; now += 2000; step('A gets near C', () => say('A', state('A', { j: 1 })));
    step('A hides the page', () => say('A', { t: 'fora' })); step('A leaves, and the time passes to someone else', () => s.webSocketClose(J.A, 1000)); delete J.A; step('B changes the time', () => say('B', { t: 'm', h: 11, c: 0 })); step('C changes the time', () => say('C', { t: 'm', h: 12, c: 0 }));
    step('A returns, and is the host again', () => join('A')); step('B makes the room public', () => say('B', { t: 'pub', v: 1 })); step('A makes the room public', () => say('A', { t: 'pub', v: 1 })); step('Z joins', () => join('Z')); step('B removes Z', () => say('B', { t: 'tira', i: 4 })); step('A removes Z', () => say('A', { t: 'tira', i: 4 })); step('Z tries to return', () => join('Z')); delete J.Z;
    step('A makes the room private', () => say('A', { t: 'pub', v: 0 })); step('A leaves again', () => s.webSocketClose(J.A, 1000)); delete J.A;
    for (const n of 'DEFG') step(`${n} joins`, () => join(n)); const crowd = Array.from({ length: MAX_JOGADORES - 6 }, (_, k) => `extra${k}`); for (const n of crowd) join(n); heard(); for (const n of crowd) delete J[n]; step('H does not fit', () => join('H')); step('the room sleeps and wakes up', () => { s = new Sala(ctx, env); }); return steps;
  } finally { Date.now = real; }
}
const relayed = `[\n${relay().map(l => JSON.stringify(l)).join(',\n')}\n]\n`, outputs = [[OUTPUT, text], [RELAY, relayed]];
if (process.argv.includes('--confere')) {
  const stale = outputs.filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t); for (const [f] of stale) console.log(`servidor/src/sala.js no longer answers what ${f.pathname.split('/').pop()} says.`);
  if (stale.length) { console.log('Run node pipeline/blood/room_table.mjs, node pipeline/blood/versao.mjs and blood test prova: the model has to follow, and the version of the room changes.'); process.exit(1); }
} else for (const [f, t] of outputs) fs.writeFileSync(f, t);
console.log(`${seen.size} states, ${rows.length} steps of the real room`);
