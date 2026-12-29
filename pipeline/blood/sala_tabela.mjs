import fs from 'fs'; import { registerHooks } from 'module';
registerHooks({
  resolve: (u, c, n) => u === 'cloudflare:workers' ? { url: 'stub:cloudflare', shortCircuit: true } : n(u, c),
  load: (u, c, n) => u === 'stub:cloudflare' ? { format: 'module', source: 'export class DurableObject { constructor(ctx) { this.ctx = ctx; } }', shortCircuit: true } : n(u, c),
});
globalThis.WebSocketRequestResponsePair = class { };
const { Sala } = await import('../../servidor/src/sala.js'), { PROTO } = await import('../../game/js/proto.js');
const OUTPUT = new URL('../../blood/prova/sala_tabela.blood', import.meta.url), CAR = 'a-1', ENTERING = 17, B = [0, 1], T = { none: 0, state: 1, tchau: 2, deny: 3, ola: 4, teu: 5 };

function openRoom() {
  const ws = [], sql = { exec: q => Object.assign([], { one: () => ({ hora: 0, chuva: 0, em: Date.now() }) }) };
  const s = new Sala({ storage: { sql }, setWebSocketAutoResponse() { }, getWebSockets: () => ws.filter(w => w.readyState === 1), getWebSocketAutoResponseTimestamp: () => new Date() }, {});
  const connect = () => { let a = JSON.stringify({ i: 0 }); const w = { readyState: 1, inbox: [], send: t => w.inbox.push(JSON.parse(t)), close() { w.readyState = 3; }, serializeAttachment: v => { a = JSON.stringify(v); }, deserializeAttachment: () => JSON.parse(a) }; ws.push(w); return w; };
  const j = [null, null], enter = p => { j[p] = connect(); s.webSocketMessage(j[p], JSON.stringify({ t: 'oi', v: PROTO, n: 'j' })); if (j[p].deserializeAttachment().i !== p + 1) throw Error('the room gave another number to the player who joined'); };
  enter(0); enter(1); return { s, j, enter };
}
const carRow = e => { const c = [CAR, 'fusca', 0, e.drives, e.takes, ...Array(16).fill(0)]; c[ENTERING] = e.entering; return c; };
function perform(q, a) {
  for (const w of q.j) if (w) w.inbox.length = 0;
  if (a.action === 0) q.s.webSocketMessage(q.j[a.p], JSON.stringify({ t: 'e', ms: 1, p: [0, 0, 0, 0, a.person ? 'sit' : 'idle', 0, 0, 0, a.person ? CAR : 0, 0], c: a.hasCar ? [carRow(a)] : [] }));
  else if (a.action === 1) { const w = q.j[a.p]; q.j[a.p] = null; w.readyState = 3; q.s.webSocketClose(w, 1000); } else q.enter(a.p);
}
const atWheel = p => +!!(p && p[8] === CAR && p[9] === 0);
function stateOf(q) {
  const k = q.s.carros.get(CAR); if (k && !!k.c[3] !== !!k.mot) throw Error('the room says there is a driver but not who');
  return [+!!k, k?.dono ?? 0, k?.mot ?? 0, k?.c[ENTERING] ?? 0, ...q.j.map(w => +!!w), ...q.j.map(w => w ? atWheel(w.deserializeAttachment().p) : 0)];
}
function messageOf(w) {
  const l = (w?.inbox ?? []).filter(m => ['e', 'n', 'teu', 'tchau', 'ola'].includes(m.t)); if (l.length > 1) throw Error('two messages at once: ' + JSON.stringify(l)); const m = l[0]; if (!m) return [0, 0, 0, 0, 0, 0];
  const c = m.t === 'n' ? m.c : m.c?.[0], from = m.t === 'e' ? m.i : c?.[21] ?? 0;
  return { e: () => [T.state, +!!c, c?.[3] ?? 0, c?.[ENTERING] ?? 0, atWheel(m.p), from], n: () => [T.deny, 1, c[3], c[ENTERING], 0, from], teu: () => [T.teu, 0, 0, 0, 0, 0], tchau: () => [T.tchau, 0, 0, 0, 0, 0], ola: () => [T.ola, +!!c, c?.[3] ?? 0, c?.[ENTERING] ?? 0, atWheel(m.g[0]?.p), from] }[m.t]();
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
`;
if (process.argv.includes('--confere')) { if (!fs.existsSync(OUTPUT) || fs.readFileSync(OUTPUT, 'utf8') !== text) { console.log('servidor/src/sala.js decides differently from what the model knows. Run node pipeline/blood/sala_tabela.mjs and blood test prova: the model has to follow.'); process.exit(1); } } else fs.writeFileSync(OUTPUT, text);
console.log(`${seen.size} states, ${rows.length} steps of the real room`);
