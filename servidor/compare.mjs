import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { registerHooks } from 'node:module'; import { DatabaseSync } from 'node:sqlite'; import { pathToFileURL } from 'node:url'; import { parseArgs } from 'node:util';
import { PROTO } from '../game/js/proto.js';

const { values: o } = parseArgs({ options: { base: { type: 'string', default: 'f665f16b8' }, runs: { type: 'string', default: '300' }, steps: { type: 'string', default: '120' }, seed: { type: 'string', default: '1' } } }), ROOT = path.resolve(import.meta.dirname, '..');
registerHooks({ resolve: (s, c, next) => s === 'cloudflare:workers' ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}', shortCircuit: true } : next(s, c) }); globalThis.WebSocketRequestResponsePair = class { };
const old = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-old-server-')); process.on('exit', () => fs.rmSync(old, { recursive: true, force: true }));
execFileSync('tar', ['-x', '-C', old], { input: execFileSync('git', ['archive', o.base, 'servidor/src', 'game/js', 'game/blood/ambiente.js'], { cwd: ROOT, maxBuffer: 1 << 28 }) }); fs.copyFileSync(path.join(ROOT, 'game/js/proto.js'), path.join(old, 'game/js/proto.js'));
const servers = await Promise.all([old, ROOT].map(async dir => (await import(pathToFileURL(path.join(dir, 'servidor/src/sala.js')).href)).Sala));

let state = 0, now = 0; const random = () => { state = state + 0x6D2B79F5 >>> 0; let t = Math.imul(state ^ state >>> 15, state | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const whole = n => Math.floor(random() * n), pick = l => l[whole(l.length)], chance = p => random() < p, times = (n, f) => Array.from({ length: n }, (_, i) => f(i)); Date.now = () => now;

class Side {
  constructor(Sala) { this.Sala = Sala; this.sockets = []; this.timers = []; this.listed = []; this.alarms = []; this.db = new DatabaseSync(':memory:'); this.open(); }
  open() {
    const { db } = this, exec = (q, ...v) => { if (q.includes(';')) { db.exec(q); return []; } const c = db.prepare(q), rows = /^select/i.test(q) ? c.all(...v) : (c.run(...v), []); rows.one = () => rows[0]; rows.toArray = () => rows; return rows; };
    const ctx = { storage: { sql: { exec }, setAlarm: t => { this.alarms.push(t); } }, setWebSocketAutoResponse() { }, getWebSockets: () => this.sockets.filter(w => w.readyState === 1), getWebSocketAutoResponseTimestamp: w => w.seen ? new Date(w.seen) : null };
    this.within(() => { this.sala = new this.Sala(ctx, { INDICE: { idFromName: n => n, get: () => ({ avisa: (...l) => { this.listed.push(l); } }) } }); });
  }
  within(f) { const real = globalThis.setTimeout; Object.assign(globalThis, { setTimeout: g => { this.timers.push(g); } }); try { f(); } finally { globalThis.setTimeout = real; } }
  connect(room) { let kept = JSON.stringify({ i: 0, sala: room }); const w = { readyState: 1, seen: 0, inbox: [], send: t => { if (w.readyState !== 1) throw Error('closed'); w.inbox.push(t); }, close: (c, why) => { if (w.readyState === 1) w.inbox.push(`closed ${c} ${why ?? ''}`); w.readyState = 3; }, serializeAttachment: v => { kept = typeof v === 'string' ? v : JSON.stringify(v); }, deserializeAttachment: () => JSON.parse(kept), kept: () => JSON.parse(kept) }; this.sockets.push(w); }
  take() { const t = this.timers.splice(0); this.within(() => t.forEach(f => f())); }
  say(k, m) { const w = this.sockets[k]; if (w.readyState === 1) this.within(() => this.sala.webSocketMessage(w, m)); }
  leave(k) { const w = this.sockets[k]; if (w.gone) return; w.gone = true; w.readyState = 3; this.within(() => this.sala.webSocketClose(w, 1000)); }
  tables() { return ['carros', 'mundo', 'lista', 'road'].map(t => this.db.prepare(`SELECT * FROM ${t} ORDER BY 1`).all().map(r => ({ ...r }))); }
  heard() { return this.sockets.map(w => w.inbox.splice(0)); }
}

const ODD = [null, 0, -0, 1, -1, '', 'x', 'a-1', true, false, [], {}, 1e999, 1e300, -1e5, 1e-7, 0.000001, 123456.789012345, 1.5, 2 ** 32, 33, 'constructor', { t: 1 }, { f: 1 }, [1, 2]], IDS = ['a-1', 'a-2', 'f-1', 's9-1', 's9-2', 'v-3', 'p-4', 'c-5'], WORLD = [0, 0, 5, 12, 150, 300, 420, 480, 700, 1500, 4000, -9999, 20000];
const number = at => chance(.03) ? pick(ODD) : chance(.5) ? Math.round((at + random() * 30) * 100) / 100 : at + random() * 10, odd = v => chance(.02) ? pick(ODD) : v;
const pose = (at, vehicle) => { const l = [number(at), number(1), number(0), number(0), odd(pick(['walk', 'sit', 'aim', 'idle', 'dance'])), number(1), 0, odd(whole(4)), odd(vehicle), odd(whole(5)), ...(chance(.2) ? [odd(pick(IDS)), 1, 2, .25, 4] : [])]; if (chance(.02)) l.pop(); return l; };
const car = (id, at) => { const l = [odd(id), odd(pick(['gol', 'fusca', 'pm', 'moto', 'tank'])), odd(pick([null, 255, 0x3b7f9e, -1])), odd(whole(2)), odd(whole(2)), number(at), ...times(15, () => number(0)), ...(chance(.3) ? [0, whole(3), odd(whole(9)), ...(chance(.5) ? [odd(0x250001e9)] : [])] : [])]; if (chance(.02)) l.push(1); return l; };
const live = (id, at) => { const person = chance(.6), l = [odd(id), person ? pick(['p', 'v']) : odd('gol'), number(at), ...times(person ? 5 : 15, () => number(0))]; if (chance(.6)) l.push(odd(pick([{ r: 7, k: 0 }, { r: 1.5, f: 1 }, { l: { av: 3 }, u: 'pk"\\\n', w: [1, 'é', null] }, { t: 'oi' }, { big: 'x'.repeat(690) }, { big: 'é'.repeat(695) }]))); return l; };
const ids = n => times(whole(n), () => odd(pick(IDS)));
function event(at) {
  const t = pick(['x', 'h', 'd', 'bt', 'pf', 'fora', 's', 'k', 'b', 'pub', 'tira', 'm', 'none', 'e', 'oi']), id = odd(pick(IDS));
  return { t, id, a: odd(1 + whole(5)), d: odd(random() * 90), x: number(0), z: number(0), l: odd(pick([undefined, 0xffffffff, 1])), de: odd(pick(IDS)), j: odd(times(5, () => number(0) * 9)), p: odd(times(6, () => number(at))), por: odd(whole(3)), v: odd(whole(2)), i: odd(1 + whole(5)), h: odd(random() * 26 - 1), c: odd(random()), w: odd(pick([undefined, .5, 2])) };
}
function message(at) {
  if (chance(.05)) return pick(['', '{', 'null', '[]', '1', '{"t":"e"}', '{"t":"oi"}', '{"t":"e","ms":1,"p":[null]}', ' {"t" : "k" , "por":1.0 }', 'x'.repeat(200001)]); if (chance(.25)) return JSON.stringify(event(at));
  const driving = chance(.4) ? pick(IDS) : 0, m = { t: 'e', ms: odd(1000 + whole(1e6) / 8), p: pose(at, driving), c: times(whole(3), () => car(chance(.7) && driving ? driving : pick(IDS), at)) };
  if (chance(.4)) m.v = times(whole(5), () => live(pick(IDS), at)); if (chance(.1)) m.r = ids(3).filter(id => !m.v?.some(v => v[0] === id)); if (chance(.1)) m.q = ids(4); if (chance(.2)) m.u = times(3, () => number(0)); if (chance(.1)) m.d = [odd(whole(6)), ...times(7, () => number(0))]; if (chance(.3)) m.j = 1; if (chance(.15)) m.ev = times(whole(6), () => event(at)); return JSON.stringify(m);
}
const hello = () => JSON.stringify({ t: 'oi', v: chance(.03) ? 1 : PROTO, k: odd(pick(['', 'ka', 'kb', 'kc', ' k\u0007d '])), n: odd(pick(['Ana', 'Beto', 'C4r4lh0', '  A\u200b  "b" \\ é 🚗 long name here', ''])), a: odd(whole(18)), h: odd(random() * 24), c: odd(random()), w: odd(pick([undefined, .3])), pub: whole(2), ...(chance(.3) ? { p: [number(0), number(0)] } : {}) });

const normal = side => side.sockets.map(w => { const k = w.kept(); delete k.sala; return k; }), count = {};
for (let run = 0; run < +o.runs; run++) {
  state = +o.seed * 1e6 + run; now = 1.79e12 + whole(1e6); const sides = servers.map(S => new Side(S)), log = [], places = [], both = f => sides.forEach(f), room = pick(['fusca-4821', 'puta-1']);
  for (let step = 0; step < +o.steps; step++) {
    now += pick([0, 1, 16, 60, 60, 250, 900, 1300, 5000, chance(.1) ? 40e3 : 3]); both(s => s.sockets.forEach((w, k) => { if (w.readyState === 3) s.leave(k); })); const open = sides[0].sockets.flatMap((w, k) => w.readyState === 1 ? [k] : []), act = !open.length || chance(.06) ? 'join' : pick(['say', 'say', 'say', 'say', 'say', 'say', 'say', 'say', 'timers', 'move', chance(.4) ? 'leave' : 'say', chance(.2) ? 'sleep' : 'say', chance(.2) ? 'alarm' : 'say', chance(.05) ? 'flood' : 'say', 'pinged']);
    const k = open.length ? pick(open) : 0; let m = ''; if (act === 'join') { places.push(pick(WORLD)); m = hello(); } else if (act === 'say') m = message(places[k]); else if (act === 'move') { places[k] = pick(WORLD); m = JSON.stringify({ t: 'e', ms: 5, p: pose(places[k], 0), c: [], j: 1 }); } log.push([now, act, k, m]); count[act] = (count[act] ?? 0) + 1;
    both(s => { if (act === 'join') { s.connect(room); s.say(s.sockets.length - 1, m); } else if (m) s.say(k, m); else if (act === 'timers') s.take(); else if (act === 'leave') s.leave(k); else if (act === 'sleep') { s.timers.length = 0; s.open(); } else if (act === 'alarm') s.within(() => { void s.sala.alarm(); }); else if (act === 'flood') for (let n = 0; n < 700; n++) s.say(k, '{}'); else if (act === 'pinged') s.sockets[k].seen = now; });
    await null; await null; await null; const [a, b] = sides; try {
      assert.deepEqual(b.heard(), a.heard()); assert.deepEqual(normal(b), normal(a)); assert.deepEqual(b.tables(), a.tables()); assert.equal(b.timers.length, a.timers.length); assert.deepEqual(b.alarms, a.alarms); assert.deepEqual(b.listed.map(l => JSON.stringify(l)), a.listed.map(l => JSON.stringify(l)));
    } catch (x) { console.log(`run ${run}, step ${step}: the two servers disagree (actual is the new one)`); for (const l of log.slice(-3)) console.log(JSON.stringify(l).slice(0, 1500)); console.log(x.message.slice(0, 3000)); process.exit(1); }
  }
}
console.log(`${o.runs} runs of ${o.steps} steps: every message, close, stored row, timer and list report is the same`, count);
