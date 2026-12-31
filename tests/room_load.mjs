import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { parseArgs } from 'node:util';
import { PROTO } from '../game/js/proto.js';

const { values: o } = parseArgs({ options: { port: { type: 'string', default: '8787' }, players: { type: 'string', default: '32' }, seconds: { type: 'string', default: '25' }, layout: { type: 'string', default: 'town' }, room: { type: 'string' }, seed: { type: 'string', default: '1' }, pid: { type: 'string' }, ground: { type: 'boolean', default: false }, json: { type: 'boolean', default: false } } });
const PLAYERS = +o.players, SECONDS = +o.seconds, ROOM = o.room ?? `load-${process.pid}`, ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { hypot, min, max, floor, round, atan2, sin, cos } = Math;
let state = +o.seed >>> 0; const random = () => { state = state + 0x6D2B79F5 >>> 0; let t = Math.imul(state ^ state >>> 15, state | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const LAYOUTS = { town: n => n % 4 === 0 ? 150 : n % 4 === 3 ? 3000 : 1200, crowd: () => 120 }, radiusOf = LAYOUTS[o.layout]; if (!radiusOf) throw Error(`--layout is ${Object.keys(LAYOUTS).join(' or ')}`);
const CARS = ['gol', 'fusca', 'uno', 'corsa', 'palio', 'hilux'].map((name, n) => ({ name, n })), CAR_SPEED = 12, WALK_SPEED = 1.5, STREET = 68, STREET_VIEW = 430, two = x => round(x * 100) / 100;

const PACE = [{ within: 40, drive: 200, walk: 480 }, { within: 130, drive: 385, walk: 600 }, { within: 260, drive: 600, walk: 700 }, { within: 960, drive: 750, walk: 1000 }, { within: Infinity, drive: 1300, walk: 1500 }];
const roads = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/blood/mundo.json'), 'utf8')).roads.filter(r => r[1] >= 5).map(r => {
  const points = []; for (let k = 0; k < r[6].length; k += 2) points.push([r[6][k], r[6][k + 1]]);
  const at = [0]; for (let k = 1; k < points.length; k++) at.push(at[k - 1] + hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1])); return { points, at, length: at.at(-1), heights: null };
}).filter(r => r.length > 60);
const within = (x, z, radius) => roads.filter(r => r.points.some(p => hypot(p[0] - x, p[1] - z) < radius)), pick = l => l[floor(random() * l.length)];
function place(r, d) {
  const lap = ((d % (2 * r.length)) + 2 * r.length) % (2 * r.length), back = lap > r.length, s = back ? 2 * r.length - lap : lap; let k = 1; while (k < r.at.length - 1 && r.at[k] < s) k++;
  const [a, b] = [r.points[k - 1], r.points[k]], q = (s - r.at[k - 1]) / max(.01, r.at[k] - r.at[k - 1]), way = back ? -1 : 1, yaw = atan2((b[0] - a[0]) * way, (b[1] - a[1]) * way), side = 1.6; const h = r.heights, i = h && min(h.length - 1, s / 4), y = h ? h[floor(i)] + (h[min(h.length - 1, floor(i) + 1)] - h[floor(i)]) * (i % 1) : 50;
  return { x: a[0] + (b[0] - a[0]) * q - cos(yaw) * side, z: a[1] + (b[1] - a[1]) * q + sin(yaw) * side, y, yaw };
}
if (o.ground) {
  const { abreJogo } = await import('./propriedades/base.mjs'), g = abreJogo(), wanted = within(0, 0, 700), chunks = new Map();
  for (const r of wanted) { r.heights = []; for (let s = 0; s <= r.length + 4; s += 4) { const p = place({ ...r, heights: null }, min(s, r.length)), key = `${floor(p.x / 256)},${floor(p.z / 256)}`; if (!chunks.has(key)) chunks.set(key, []); chunks.get(key).push([r, r.heights.push(50) - 1, p.x, p.z]); } }
  for (const l of chunks.values()) { g.vai(l[0][2], l[0][3]); for (const [r, k, x, z] of l) r.heights[k] = g.e.jogo_altura(g.j, x, z); }
}

let everyone = [];
class Bot {
  constructor(n) {
    this.n = n; this.drives = n % 3 !== 1; const radius = radiusOf(n); let near = within(0, 0, o.ground ? min(radius, 600) : radius); if (radius > 1000) { const outer = near.filter(r => hypot(...r.points[0]) > radius / 3); if (outer.length) near = outer; }
    this.road = pick(near.filter(r => r.length > 150 || radius < 200)); this.d = random() * this.road.length; this.model = pick(CARS); this.car = `s${2000 + n}-1`; this.next = 2; this.street = new Map(); this.gone = []; this.sentAt = 0; this.streetAt = 0; this.turn = 0; this.claimed = false;
    this.in = { n: 0, bytes: 0 }; this.out = { n: 0, bytes: 0 }; this.pings = []; this.gaps = []; this.last = new Map(); this.move(0);
  }
  move(dt) { this.d += dt * (this.drives ? CAR_SPEED : WALK_SPEED); this.at = place(this.road, this.d); }
  join() {
    return new Promise((ok, no) => {
      const ws = this.ws = new WebSocket(`ws://localhost:${o.port}/sala/${ROOM}`); ws.onerror = () => no(Error('could not connect')); ws.onclose = e => { if (!done) { console.error(`player ${this.n} was disconnected: ${e.code} ${e.reason}`); process.exitCode = 1; } };
      ws.onopen = () => ws.send(JSON.stringify({ t: 'oi', v: PROTO, k: `load-${process.pid}-${this.n}`, n: `Robo ${this.n + 1}`, a: this.n % 15, h: 15, c: 0, p: [this.at.x, this.at.z], pub: 0 }));
      ws.onmessage = ({ data }) => {
        if (data === '.') { this.pings.push(performance.now() - this.pinged); return; } this.in.n++; this.in.bytes += data.length;
        if (data.startsWith('{"t":"e"')) { const from = +data.slice(13, 16).split(',')[0]; this.heard(from); return; }
        const m = JSON.parse(data); if (m.t === 'ola') { this.i = m.i; ok(); } else if (m.t === 'nao') no(Error(`refused: ${m.por}`));
        else if (m.t === 'dono') for (const id of m.ids) { if (m.i !== this.i) this.street.delete(id); else if (!this.street.has(id)) this.street.set(id, this.thing(id)); } else if (m.t === 'some') for (const id of m.ids) this.street.delete(id);
      };
    });
  }
  heard(from) { const now = performance.now(), other = everyone.find(b => b.i === from); if (other && other !== this && other.reach(this) < 150) { const last = this.last.get(from); if (last) this.gaps.push(now - last); this.last.set(from, now); } else this.last.delete(from); }
  reach(b) { return hypot(b.at.x - this.at.x, b.at.z - this.at.z); }
  thing(id) { const car = +id.split('-')[1] % 2 === 0; return { id, car, road: pick(this.nearRoads ??= within(this.at.x, this.at.z, 200).concat(this.road)), d: random() * 400, model: pick(CARS), known: false, at: performance.now() }; }
  row(q, now) {
    q.d += (now - q.at) / 1000 * (q.car ? 8 : 1.3); q.at = now; const p = place(q.road, q.d), fresh = !q.known; q.known = true;
    return q.car ? [q.id, q.model.name, two(p.x), two(p.y), two(p.z), two(p.yaw), 0, 0, two(sin(p.yaw) * 8), 0, two(cos(p.yaw) * 8), 0, .4, q.model.n, 4, 0, 0, 0, ...(fresh ? [{ c: floor(random() * 0xffffff), g: 1 + floor(random() * 30000), d: 2 }] : [])] : [q.id, 'p', two(p.x), two(p.y), two(p.z), two(p.yaw), 0, 1.3, ...(fresh ? [{ r: floor(random() * 60000), k: 0 }] : [])];
  }
  step(now) {
    let nearest = Infinity, around = 1; for (const b of everyone) if (b !== this) { const d = this.reach(b); nearest = min(nearest, d); if (d < STREET_VIEW) around++; }
    const floor_ = PACE.find(q => nearest < q.within)[this.drives ? 'drive' : 'walk']; if (now - this.sentAt < floor_ - 8) return;
    const { x, y, z, yaw } = this.at, m = { t: 'e', ms: round(Date.now()), p: [two(x), two(y), two(z), two(yaw), this.drives ? 'sit' : 'walk', this.drives ? 0 : WALK_SPEED, 0, 0, this.drives ? this.car : 0, 0], c: [] };
    if (this.drives) m.c.push([this.car, this.model.name, 0x3b7f9e + this.n * 4099, 1, +!this.claimed, two(x), two(y), two(z), two(yaw), 0, 0, two(sin(yaw) * CAR_SPEED), 0, two(cos(yaw) * CAR_SPEED), 0, .5, this.model.n, 4, 0, 0, 0]); else m.u = [two(sin(yaw) * WALK_SPEED), 0, two(cos(yaw) * WALK_SPEED)]; this.claimed = true;
    const streetFloor = nearest < 120 ? 250 : 0, since = now - this.streetAt;
    if (since >= streetFloor) {
      this.streetAt = now; const target = Math.ceil(STREET / around); if (this.street.size > target || random() < since / 1000 * 2) { const [old] = this.street.keys(); if (old) { this.street.delete(old); this.gone.push(old); } }
      for (let k = 0; this.street.size < target && k < 12; k++) { const id = `s${2000 + this.n}-${this.next++}`; if (k === 0) this.nearRoads = null; this.street.set(id, this.thing(id)); }
      const all = [...this.street.values()], count = min(all.length, round((nearest < 120 ? 30 : nearest < 900 ? 20 : 10) / around * since / 1000)), send = new Set(all.filter(q => !q.known)); for (let k = 0; k < count; k++) send.add(all[this.turn++ % all.length]);
      if (send.size) m.v = [...send].map(q => this.row(q, now)); if (this.gone.length) m.r = this.gone.splice(0);
    }
    const text = JSON.stringify(m); this.sentAt = now; this.out.n++; this.out.bytes += text.length; this.ws.send(text);
  }
}

const cpuOf = () => { if (!o.pid) return 0; const [m, s] = execFileSync('ps', ['-o', 'time=', '-p', o.pid], { encoding: 'utf8' }).trim().split(/:(?=[\d.]+$)/); return m.split(':').reduce((t, v) => t * 60 + +v, 0) * 60 + +s; };
const spread = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[min(s.length - 1, floor(s.length * q))] : 0; };
let done = false; const bots = Array.from({ length: PLAYERS }, (_, n) => new Bot(n)); for (const b of bots) { await b.join(); everyone.push(b); } console.error(`${PLAYERS} players in ${ROOM}`);
let last = performance.now(); const timer = setInterval(() => { const now = performance.now(), dt = (now - last) / 1000; last = now; for (const b of bots) b.move(dt); for (const b of bots) b.step(now); }, 11), pinger = setInterval(() => { for (const b of bots) { b.pinged = performance.now(); b.ws.send('.'); } }, 1000);
await new Promise(r => setTimeout(r, 5000)); for (const b of bots) { b.in = { n: 0, bytes: 0 }; b.out = { n: 0, bytes: 0 }; b.pings = []; b.gaps = []; } const start = performance.now(), cpu = cpuOf();
await new Promise(r => setTimeout(r, SECONDS * 1000)); const seconds = (performance.now() - start) / 1000, busy = cpuOf() - cpu; done = true; clearInterval(timer); clearInterval(pinger);
const sum = f => bots.reduce((t, b) => t + f(b), 0), received = bots.map(b => b.in.n / seconds), messagesIn = sum(b => b.out.n) / seconds;
const report = {
  players: PLAYERS, layout: o.layout, seconds: round(seconds),
  serverInPerSecond: round(messagesIn), serverInKBps: round(sum(b => b.out.bytes) / seconds / 1000), serverOutPerSecond: round(sum(b => b.in.n) / seconds), serverOutKBps: round(sum(b => b.in.bytes) / seconds / 1000),
  clientOutPerSecond: two(messagesIn / PLAYERS), clientInPerSecond: { median: round(spread(received, .5)), most: round(max(...received)) }, clientInKBps: { median: round(spread(bots.map(b => b.in.bytes / seconds / 1000), .5)), most: round(max(...bots.map(b => b.in.bytes / seconds / 1000))) },
  nearUpdateGapMs: { median: round(spread(bots.flatMap(b => b.gaps), .5)), p95: round(spread(bots.flatMap(b => b.gaps), .95)) }, pingMs: { median: two(spread(bots.flatMap(b => b.pings), .5)), p95: two(spread(bots.flatMap(b => b.pings), .95)) },
  ...(o.pid ? { serverCpuPercent: two(busy / seconds * 100), cpuMsPerMessage: two(busy * 1000 / seconds / messagesIn) } : {}), requestsPerHour: round(messagesIn * 3600 / 20 + PLAYERS),
};
console.log(o.json ? JSON.stringify(report) : report); for (const b of bots) b.ws.close(1000); setTimeout(() => process.exit(), 300);
