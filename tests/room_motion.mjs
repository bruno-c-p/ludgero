import { parseArgs } from 'node:util'; import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import { GAME, PERSON, VEHICLE } from '../game/js/readouts.js';
import { abreJogo, abreSala, le, Sorte } from './propriedades/base.mjs';

const { min, max, hypot, floor, round, atan2, sin, cos, log, abs } = Math, wrap = a => atan2(sin(a), cos(a)), two = x => round(x * 100) / 100;
const KEY = { FORWARD: 0, BACK: 1, LEFT: 2, RIGHT: 3, RUN: 4, ENTER: 6, FIRE: 11, AIM: 12, FREE_HANDS: 19, GUN: 20 }, GOL = 37, FRIEND = 5, SPEED = 12;
export const line = (s, { ping, loss, jitter }) => { let last = 0; return t => { let sent = t, wait = ping + 200; while (s.sim(loss)) { sent += wait; wait *= 2; } return last = max(last, sent + ping / 2 - log(1 - s.u()) * jitter); }; };
const quantile = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[min(s.length - 1, floor(s.length * q))] : NaN; };

const roads = JSON.parse(le('game/blood/mundo.json')).roads.filter(r => r[1] >= 5 && r[6].length >= 4), nodes = new Map(), keyOf = (x, z) => `${round(x)},${round(z)}`;
for (const r of roads) for (let k = 0; k < r[6].length; k += 2) {
  const key = keyOf(r[6][k], r[6][k + 1]); if (!nodes.has(key)) nodes.set(key, { x: r[6][k], z: r[6][k + 1], to: new Set() });
  if (k) { const before = keyOf(r[6][k - 2], r[6][k - 1]); if (before !== key) { nodes.get(before).to.add(key); nodes.get(key).to.add(before); } }
}
const reachable = (from, inside) => { const seen = new Set([from]), l = [from]; while (l.length && seen.size < 80) for (const k of nodes.get(l.pop()).to) if (!seen.has(k) && inside(nodes.get(k))) { seen.add(k); l.push(k); } return seen.size; };

export class Session {
  constructor({ seed = 1, ping = 60, loss = 0, jitter = 5, fps = 60 } = {}) { this.s = new Sorte(seed); this.net = { ping, loss, jitter }; this.dt = 1 / fps; this.now = 0; this.players = []; this.arrived = 0; }
  async open(n) { for (let i = 0; i < n; i++) { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); this.players.push(new Player(this, g, i)); } Object.assign(this, await abreSala(this.players[0].g.agora)); }
  frame(act) {
    this.now += this.dt * 1000; act?.(); for (const p of this.players) { p.g.e.jogo_perdoa(p.g.j); p.g.passo(this.dt); if (!p.c) { p.g.sai.length = 0; continue; } for (const m of p.g.sai.splice(0)) { p.sent++; p.bytes += m.length; if (m.includes('"ev"')) p.events++; if (/"v":\[/.test(m)) p.streets++; p.out.push([p.up(this.now), m]); } }
    for (const p of this.players) if (p.c) while (p.out.length && p.out[0][0] <= this.now) { this.arrived++; p.c.diz(p.out.shift()[1]); }
    for (const p of this.players) if (p.c) { for (const m of p.c.msgs.splice(0)) p.in.push([p.down(this.now), m]); while (p.in.length && p.in[0][0] <= this.now) { const [, m] = p.in.shift(); p.onmessage?.(m); p.g.recado(JSON.stringify(m)); } }
  }
  play(seconds, act) { for (let t = 0; t < seconds; t += this.dt) this.frame(() => act?.(t)); }
}

class Player {
  constructor(session, g, i) { Object.assign(this, { session, g, i, out: [], in: [], sent: 0, bytes: 0, events: 0, streets: 0, up: line(session.s, session.net), down: line(session.s, session.net) }); }
  join() { const { g, i } = this; g.sai.length = 0; g.e.jogo_sala(g.j, 1, i % 15, 1000 + i); this.c = this.session.entra(`J${i}`, { a: i % 15, h: 15 }); for (const m of this.c.msgs.splice(0)) g.recado(JSON.stringify(m)); g.e.jogo_linha(g.j, this.session.net.ping); }
  V(i, k) { return this.g.e.jogo_veiculo(this.g.j, i, k); } A(i, k) { return this.g.e.jogo_alguem(this.g.j, i, k); }
  key(k, on) { this.g.e.jogo_tecla(this.g.j, KEY[k], +on); } press(k) { this.key(k, 1); this.key(k, 0); } release() { for (const k of ['FORWARD', 'BACK', 'LEFT', 'RIGHT', 'RUN', 'FIRE', 'AIM']) this.key(k, 0); }
  get at() { return [this.g.n(GAME.x), this.g.n(GAME.z)]; }
  get cars() { return Array.from({ length: this.g.n(GAME.vehicleCount) }, (_, i) => i); } get people() { return Array.from({ length: this.g.n(GAME.personCount) }, (_, i) => i); }
  get mine() { return this.cars.find(i => this.V(i, VEHICLE.driver) === 1) ?? -1; }
  friend(number) { return this.people.find(i => { const n = this.A(i, PERSON.friendNumber); return number ? n === number : n > 0; }) ?? -1; }
  place(i) { return { x: this.V(i, VEHICLE.x), y: this.V(i, VEHICLE.y), z: this.V(i, VEHICLE.z), yaw: this.V(i, VEHICLE.heading) }; }
  spawn(x, z, yaw = 0, model = GOL) {
    this.release(); this.g.vai(x, z, yaw, 15); const had = new Set(this.cars.map(i => this.V(i, VEHICLE.id))); let n = 0; while (!this.g.e.jogo_surge(this.g.j, model)) { if (n++ > 600) throw Error('the car did not arrive'); this.g.passo(1 / 30); }
    const i = this.cars.find(i => !had.has(this.V(i, VEHICLE.id)) && this.V(i, VEHICLE.model) === model), y = this.V(i, VEHICLE.heading); this.g.vai(this.V(i, VEHICLE.x) + 1.9 * cos(y), this.V(i, VEHICLE.z) - 1.9 * sin(y), y, 15); this.g.e.jogo_carro(this.g.j);
    for (let k = 0; k < 900 && this.g.n(GAME.onFoot) !== 0; k++) this.g.passo(1 / 30); if (this.mine < 0) throw Error('did not sit'); this.g.e.jogo_poe(this.g.j, x, z, yaw); this.g.sai.length = 0;
  }
  roam(center, radius) {
    const s = this.s ?? this.session.s; this.inside = n => hypot(n.x - center[0], n.z - center[1]) < radius; const all = [...nodes].filter(([k, n]) => this.inside(n) && n.to.size); let key; for (let q = 0; q < 200; q++) { key = s.um(all)[0]; if (reachable(key, this.inside) > 12 || q > 150) break; }
    this.from = null; this.next = key; this.advance(); const a = nodes.get(this.from), b = nodes.get(this.next); return [a.x, a.z, atan2(b.x - a.x, b.z - a.z)];
  }
  advance() { const here = nodes.get(this.next), open = [...here.to].filter(k => k !== this.from && this.inside(nodes.get(k))), to = open.length ? (this.s ?? this.session.s).um(open) : [...here.to].find(k => k !== this.next) ?? this.from; this.from = this.next; this.next = to; }
  drive(speed = SPEED, sway = 0) {
    const i = this.mine; if (i < 0) return; const { x, z, yaw } = this.place(i), v = this.V(i, VEHICLE.speed), t = this.session.now / 1000;
    if (this.path) { while (hypot(this.path[this.k][0] - x, this.path[this.k][1] - z) < 6 + v * .5 && this.k + 1 < this.path.length) this.k++; } else for (let n = 0; n < 8 && hypot(nodes.get(this.next).x - x, nodes.get(this.next).z - z) < 5 + v * .45; n++) this.advance();
    this.stuck = v < .6 ? (this.stuck ?? 0) + this.session.dt : 0; if (this.stuck > 2.5) { this.backing = t + 1.6; this.stuck = 0; } const goal = this.path ? { x: this.path[this.k][0], z: this.path[this.k][1] } : nodes.get(this.next), e = wrap(atan2(goal.x - x, goal.z - z) - yaw + sway * sin(t * 2.1));
    if (this.backing > t) { this.key('FORWARD', 0); this.key('BACK', 1); this.key('LEFT', e < 0); this.key('RIGHT', e >= 0); return; }
    const want = max(5, speed * (1 - min(.75, abs(e) * 1.3))); this.key('FORWARD', v < want); this.key('BACK', v > want + 3); this.steer(e, t);
  }
  steer(e, t) { const want = e > (this.turning > 0 ? .02 : .07) ? 1 : e < (this.turning < 0 ? -.02 : -.07) ? -1 : 0; if (want !== (this.turning ?? 0) && t - (this.turned ?? 0) >= .12) { this.turning = want; this.turned = t; } this.key('LEFT', this.turning > 0); this.key('RIGHT', this.turning < 0); }
  walk(run = 0) {
    const [x, z] = this.at; for (let n = 0; n < 8 && hypot(nodes.get(this.next).x - x, nodes.get(this.next).z - z) < 3; n++) this.advance(); const { x: gx, z: gz } = nodes.get(this.next); this.look(gx, gz); this.key('FORWARD', 1); this.key('RUN', run);
    const t = this.session.now; if (t - (this.checked ?? 0) > 2500) { if (this.was && hypot(x - this.was[0], z - this.was[1]) < .5) this.advance(); this.was = [x, z]; this.checked = t; }
  }
  look(x, z) { const d = this.g.relatos[0]; if (!d) return; const [px, pz] = this.at; this.g.e.jogo_olha(this.g.j, -wrap(atan2(x - px, z - pz) - atan2(d[3], d[5])), 0); }
  aim(x, y, z) { const d = this.g.relatos[0], v = [x - d[0], y - d[1], z - d[2]]; this.g.e.jogo_olha(this.g.j, -wrap(atan2(v[0], v[2]) - atan2(d[3], d[5])), -(atan2(v[1], hypot(v[0], v[2])) - Math.asin(d[4]))); }
}

const BODY_LAG = 210, CAR_JOLT = .12, BODY_JOLT = .06;
class Watch {
  constructor(lag = 0) { this.lag = lag; this.past = []; this.truth = []; this.seen = []; this.off = []; this.close = [];  this.turn = []; this.jolts = 0; this.worst = 0; this.frames = 0; this.missing = 0; }
  note(now, real, view, distance = Infinity) {
    this.past.push([now, real]); while (this.past.length > 1 && this.past[1][0] <= now - this.lag + 1e-6) this.past.shift(); const truth = this.past[0][1];
    this.frames++; if (!view) { this.missing++; this.before = this.step = undefined; return; }
    this.truth.push([now, real.x, real.z]); this.seen.push([now, view.x, view.z]); this.off.push(hypot(view.x - truth.x, view.z - truth.z)); if (distance < 40) this.close.push(this.off.at(-1)); this.turn.push(abs(wrap(view.yaw - truth.yaw)) * 180 / Math.PI);
    const step = this.before && [view.x - this.before[0], view.z - this.before[1]], due = this.last && [truth.x - this.last[0], truth.z - this.last[1]];
    if (step && due) { const jolt = hypot(step[0] - due[0], step[1] - due[1]); this.worst = max(this.worst, jolt); if (jolt > (this.lag ? BODY_JOLT : CAR_JOLT)) this.jolts++; } this.before = [view.x, view.z]; this.last = [truth.x, truth.z];
  }
  delay() {
    if (this.truth.length < 60) return NaN; let best = Infinity, at = 0;
    for (let d = -100; d <= 500; d += 10) { let sum = 0, n = 0, k = 0; for (const [t, x, z] of this.seen) { while (k + 1 < this.truth.length && this.truth[k + 1][0] <= t - d) k++; const a = this.truth[k], b = this.truth[k + 1]; if (!b || a[0] > t - d || b[0] - a[0] > 100) continue; const q = (t - d - a[0]) / (b[0] - a[0]); sum += hypot(a[1] + (b[1] - a[1]) * q - x, a[2] + (b[2] - a[2]) * q - z); n++; } if (n && sum / n < best) { best = sum / n; at = d; } } return at;
  }
  get report() { return { medianM: two(quantile(this.off, .5)), p95M: two(quantile(this.off, .95)), maxM: two(max(...this.off)), closeP95M: two(quantile(this.close, .95)), closeMaxM: this.close.length ? two(max(...this.close)) : null, p95deg: two(quantile(this.turn, .95)), delayMs: this.delay(), joltsPerMin: two(this.jolts / max(1, this.frames) / (1 / 60) * 60), worstStepM: two(this.worst), missing: this.missing }; }
}

const STRAIGHT = (() => { const r = JSON.parse(le('game/blood/mundo.json')).roads.find(r => r[5] === 'Estrada Geral Três Divisas')[6]; return Array.from({ length: floor(r.length / 2) }, (_, i) => r.slice(2 * i, 2 * i + 2)); })(), TOWN = [0, 0];
const carOf = (viewer, driver) => { const i = driver.mine; if (i < 0) return [null, null]; const id = driver.V(i, VEHICLE.roomId), k = id && viewer.cars.find(k => viewer.V(k, VEHICLE.roomId) === id && viewer.V(k, VEHICLE.simulatedBy) > 0); return [driver.place(i), k === undefined || !id ? null : viewer.place(k)]; };
const bodyOf = (viewer, other) => { const [x, z] = other.at, i = hypot(x - viewer.at[0], z - viewer.at[1]) < 150 ? viewer.friend(other.c.i) : -1; return [{ x, z, yaw: other.g.n(GAME.heading) }, i < 0 ? null : { x: viewer.A(i, PERSON.x), z: viewer.A(i, PERSON.z), yaw: viewer.A(i, PERSON.heading) }]; };
const lengthOf = p => p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1]));

export const CASES = {
  async pass(o) {
    const w = new Watch(), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(...STRAIGHT[3], 0); p.g.e.jogo_rua_vazia(p.g.j); }
    let best = [0, 0]; for (let i = 0; i < STRAIGHT.length - 12; i++) { let turn = 0, l = 0, k = i; while (k + 2 < STRAIGHT.length && l < 500) { const [p, q, r] = STRAIGHT.slice(k, k + 3); turn += abs(wrap(atan2(r[0] - q[0], r[1] - q[1]) - atan2(q[0] - p[0], q[1] - p[1]))); l += hypot(q[0] - p[0], q[1] - p[1]); k++; } if (l >= 500 && (!best[1] || turn < best[1])) best = [i, turn]; }
    const path = STRAIGHT.slice(best[0]), side = path[min(path.length - 1, lengthOf(path).reduce((s, l, i) => s.l < 300 ? { l: s.l + l, i } : s, { l: 0, i: 0 }).i + 1)], start = [path[0][0], path[0][1], atan2(path[1][0] - path[0][0], path[1][1] - path[0][1])];
    a.spawn(...start); b.g.vai(side[0] + 5, side[1] + 3, 0); for (const p of t.players) p.join(); t.play(2); a.sent = b.sent = 0; let time = 0, top = 0;
    for (let lap = 0; lap < o.laps; lap++) { a.release(); a.g.e.jogo_poe(a.g.j, ...start); a.g.e.jogo_empurra(a.g.j, a.mine, 28); a.path = path; a.k = 1; t.play(1); t.play(17, () => { a.drive(28); }); const before = w.frames; a.release(); a.g.e.jogo_poe(a.g.j, ...start); a.g.e.jogo_empurra(a.g.j, a.mine, 28); a.k = 1; a.sent = lap ? a.sent : 0; time = lap ? time : 0; t.play(17, () => { a.drive(28); time += t.dt; const [x, y] = carOf(b, a); top = max(top, a.g.n(GAME.speed)); const d = x && hypot(x.x - b.at[0], x.z - b.at[1]); if (d < 180) { w.note(t.now, x, y, d); } else w.before = w.last = undefined; }); if (w.frames === before) throw Error('never passed'); }
    return { sentPerSecond: two(a.sent / (o.laps * 18 + (o.laps - 1) * 17)), topKmh: round(top * 3.6), ...w.report };
  },
  async chase(o) {
    const w = new Watch(), v = new Watch(), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); }
    const start = a.roam(TOWN, 450); a.spawn(...start); b.spawn(start[0] - sin(start[2]) * 9, start[1] - cos(start[2]) * 9, start[2]); for (const p of t.players) p.join(); const trail = []; b.path = trail; b.k = 0; t.play(1); a.sent = b.sent = 0;
    t.play(o.seconds, () => { a.drive(20, .05); const p = a.place(a.mine), l = trail.at(-1); if (!l || hypot(l[0] - p.x, l[1] - p.z) > 3) trail.push([p.x, p.z]); b.drive(20); w.note(t.now, ...carOf(b, a)); v.note(t.now, ...carOf(a, b)); });
    return { sentPerSecond: two(a.sent / o.seconds), chaserSentPerSecond: two(b.sent / o.seconds), ...w.report, seenByTheOther: v.report };
  },
  async drive(o) {
    const w = new Watch(), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); }
    const start = a.roam(TOWN, 140); a.spawn(...start); b.g.vai(5, -12, 0); for (const p of t.players) p.join(); t.play(1); a.sent = b.sent = 0; t.play(o.seconds, () => { a.drive(); const [x, y] = carOf(b, a); w.note(t.now, x, y, x ? hypot(x.x - b.at[0], x.z - b.at[1]) : Infinity); }); return { sentPerSecond: two(a.sent / o.seconds), idleViewerSends: two(b.sent / o.seconds), ...w.report };
  },
  async foot(o) {
    const w = new Watch(BODY_LAG), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); }
    a.g.vai(...a.roam(TOWN, 60)); b.g.vai(5, -12, 0); for (const p of t.players) p.join(); t.play(1); a.sent = 0; t.play(o.seconds, s => { if (s % 9 < 6) a.walk(s % 18 < 9); else a.release(); w.note(t.now, ...bodyOf(b, a)); }); return { sentPerSecond: two(a.sent / o.seconds), ...w.report };
  },
  async fists(o) {
    const w = new Watch(BODY_LAG), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); } a.g.vai(5, -12, 0); b.g.vai(7, -12, 0); for (const p of t.players) p.join(); const { up, hits } = listen(t, 'h'); t.play(2); a.sent = b.sent = 0;
    const fight = (p, q, s) => { const i = p.friend(q.c.i); if (i < 0) return; const x = p.A(i, PERSON.x), z = p.A(i, PERSON.z), d = hypot(x - p.at[0], z - p.at[1]); p.aim(x, p.A(i, PERSON.y) + 1.2, z); p.key('FORWARD', d > 1.1); p.key('LEFT', s % 3 < .8); p.key('BACK', s % 4 > 3.6); p.key('FIRE', s % .5 < .1); };
    t.play(o.seconds, s => { for (const p of t.players) if (p.g.n(GAME.health) < 50) p.g.e.jogo_perdoa(p.g.j); fight(a, b, s); fight(b, a, s + 1.7); w.note(t.now, ...bodyOf(b, a)); }); return { sentPerSecond: two((a.sent + b.sent) / 2 / o.seconds), blows: hits.length, blowDelayMs: round(quantile(hits, .5)), blowDelayMostMs: round(max(...hits)), ...w.report };
  },
  async shots(o) {
    const w = new Watch(BODY_LAG), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); } a.g.vai(...a.roam(TOWN, 60)); b.g.vai(5, -12, 0); for (const p of t.players) p.join(); const { hits } = listen(t, 's'); a.press('GUN'); b.press('GUN'); t.play(2); a.sent = b.sent = 0;
    t.play(o.seconds, s => { a.walk(1); const i = b.friend(a.c.i); if (i >= 0) b.aim(b.A(i, PERSON.x), b.A(i, PERSON.y) + 1.1, b.A(i, PERSON.z)); b.key('AIM', 1); b.key('FIRE', s % .3 < .15); w.note(t.now, ...bodyOf(b, a)); }); return { gunnerSentPerSecond: two(b.sent / o.seconds), runnerSentPerSecond: two(a.sent / o.seconds), shots: hits.length, shotDelayMs: round(quantile(hits, .5)), shotDelayMostMs: round(max(...hits)), ...w.report };
  },
  async theft(o) {
    const took = [], shown = [], t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); } const start = a.roam(TOWN, 100); a.spawn(...start); b.g.vai(start[0] + 4, start[1] + 4, 0); for (const p of t.players) p.join(); t.play(2); let from = a, to = b;
    for (let round_ = 0; round_ < (o.thefts ?? 6); round_++) {
      const car = from.mine, id = from.V(car, VEHICLE.id); from.release(); from.g.e.jogo_carro(from.g.j); t.play(4); const own = from.cars.find(i => from.V(i, VEHICLE.id) === id), name = own === undefined ? 0 : from.V(own, VEHICLE.roomId), twin = to.cars.find(k => name && to.V(k, VEHICLE.roomId) === name); if (twin === undefined) break; const y = to.V(twin, VEHICLE.heading);
      const x = to.V(twin, VEHICLE.x) + 1.9 * cos(y), z = to.V(twin, VEHICLE.z) - 1.9 * sin(y); to.g.e.jogo_enfia(to.g.j, x, to.g.e.jogo_altura(to.g.j, x, z), z); t.play(.4); const began = t.now; let mine = 0, seen = 0; to.g.e.jogo_carro(to.g.j); for (let k = 0; k < 600 && !(mine && seen); k++) { t.frame(); if (!mine && to.mine >= 0) mine = t.now; const q = from.cars.find(i => from.V(i, VEHICLE.roomId) === name); if (mine && q !== undefined && from.V(q, VEHICLE.driver) === FRIEND) seen = t.now; } if (!mine || !seen) break; took.push(mine - began); shown.push(seen - mine); [from, to] = [to, from];
    } return { thefts: took.length, seconds: two(quantile(took, .5) / 1000), seenByOwnerAfterMs: round(quantile(shown, .5)), mostMs: round(max(...shown)) };
  },
  async ride(o) {
    const w = new Watch(), t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); } const start = a.roam(TOWN, 200); a.spawn(...start); const { x, z, yaw } = a.place(a.mine), px = x - 2.1 * cos(yaw), pz = z + 2.1 * sin(yaw); b.g.vai(px, pz, yaw); for (const p of t.players) p.join(); t.play(3);
    const began = t.now; b.press('ENTER'); let sat = 0; for (let k = 0; k < 600 && !sat; k++) { t.frame(); if (b.g.n(GAME.passengerSeat) > 0) sat = t.now; } if (!sat) throw Error('the passenger did not sit'); let known = 0; for (let k = 0; k < 120 && !known; k++) { t.frame(); if (JSON.stringify([...t.sala.todos].map(w => t.sala.who(w).p?.[9])).includes('1')) known = t.now; } a.sent = b.sent = 0; let fell = 0;
    t.play(o.seconds, () => { a.drive(); if (!b.g.n(GAME.passengerSeat)) fell++; w.note(t.now, ...carOf(b, a)); }); return { boardedAfterS: two((sat - began) / 1000), roomKnowsAfterMs: known - sat, outOfSeatFrames: fell, sentPerSecond: two(a.sent / o.seconds), passengerSends: two(b.sent / o.seconds), ...w.report };
  },
  async still(o) {
    const t = new Session(o); await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(0, 0, 0); p.g.e.jogo_rua_vazia(p.g.j); } const start = a.roam(TOWN, 60); a.spawn(...start); b.g.vai(5, -12, 0); for (const p of t.players) p.join(); t.play(4); a.sent = b.sent = 0; t.play(o.seconds); return { parkedSends: two(a.sent / o.seconds), standingSends: two(b.sent / o.seconds) };
  },
  async street(o) {
    const cars = new Watch(), people = new Watch(), per = new Map(), t = new Session(o); await t.open(2); const [a, b] = t.players; a.g.vai(5, -12, 0); b.g.vai(45, -12, 0); for (const p of t.players) p.join(); t.play(12); a.sent = b.sent = 0;
    t.play(o.seconds, () => { for (const [x, y] of [[a, b], [b, a]]) for (const [kind, list, id, owner, at] of [[cars, 'cars', VEHICLE.roomId, VEHICLE.simulatedBy, (p, i) => p.place(i)], [people, 'people', null, null, null]]) { if (!at) continue; const truth = new Map(x[list].filter(i => x.V(i, owner) === 0 && x.V(i, id) && x.V(i, VEHICLE.speed) > .5).map(i => [x.V(i, id), at(x, i)])); for (const k of y[list]) { const n = y.V(k, id), real = truth.get(n); if (!real || y.V(k, owner) === 0 || hypot(real.x - y.at[0], real.z - y.at[1]) > 120) continue; if (!per.has(n)) per.set(n, new Watch()); per.get(n).note(t.now, real, at(y, k)); } } });
    const all = [...per.values()], off = all.flatMap(w => w.off); return { sentPerSecond: two((a.sent + b.sent) / 2 / o.seconds), carsWatched: all.length, medianM: two(quantile(off, .5)), p95M: two(quantile(off, .95)), p99M: two(quantile(off, .99)), joltsPerCarMin: two(all.reduce((n, w) => n + w.jolts, 0) / max(1, off.length) * 3600), worstStepM: two(max(...all.map(w => w.worst))) };
  },
  async routine(o) {
    const t = new Session(o); await t.open(2); const [a, b] = t.players, near = [], gone = [], out = {}; for (const [k, p] of t.players.entries()) { p.g.vai(5 + k * 8, -12, 0, o.hour); p.join(); } t.play(1); for (const p of t.players) p.g.e.jogo_tempo(p.g.j, -1, o.hour); t.play(25); for (const p of t.players) p.sent = 0; const ghosts = new Map(), here = p => new Map(p.people.filter(i => !p.A(i, PERSON.friendNumber) && hypot(p.A(i, PERSON.x) - p.at[0], p.A(i, PERSON.z) - p.at[1]) < 70).map(i => [p.A(i, PERSON.seed), { x: p.A(i, PERSON.x), z: p.A(i, PERSON.z), mine: !p.A(i, PERSON.simulatedBy) }]));
    t.play(o.seconds, () => { for (const [x, y] of [[a, b], [b, a]]) { const own = new Map(x.people.filter(i => !x.A(i, PERSON.simulatedBy)).map(i => [x.A(i, PERSON.seed), { x: x.A(i, PERSON.x), z: x.A(i, PERSON.z) }])), all = new Set(x.people.map(i => x.A(i, PERSON.seed))); for (const [seed, p] of here(y)) { if (p.mine) continue; const real = own.get(seed), id = `${y.i}/${seed}`; if (real) { near.push(hypot(real.x - p.x, real.z - p.z)); ghosts.delete(id); } else if (!all.has(seed)) { if (!ghosts.has(id)) ghosts.set(id, t.now); gone.push(t.now - ghosts.get(id)); } } } }); Object.assign(out, { hour: two(a.g.n(GAME.hour)), otherHour: two(b.g.n(GAME.hour)), sentPerSecond: two((a.sent + b.sent) / 2 / o.seconds), peopleNear: here(b).size, medianM: two(quantile(near, .5)), p95M: two(quantile(near, .95)), maxM: two(max(...near)), stayedAfterLeavingMs: gone.length ? round(max(...gone)) : 0 }); return out;
  },
  async crowd(o) {
    const hosts = min(o.workers, o.players), room = await abreSala(() => 1.79e12 + clock), of = Array.from({ length: hosts }, () => []), seats = []; let clock = 0; for (let i = 0; i < o.players; i++) of[i % hosts].push(i);
    const threads = of.map(who => new Worker(fileURLToPath(import.meta.url), { workerData: { crowd: true, who, o } })), ask = m => Promise.all(threads.map((w, k) => new Promise(ok => { w.once('message', ok); w.postMessage(typeof m === 'function' ? m(k) : m); })));
    for (const w of threads) w.on('error', e => { throw e; }); await ask({ open: 1 }); const dt = 1000 / 30, inbox = new Map(), tally = { n: 0, bytes: 0, events: 0, streets: 0 }, sent = Array(o.players).fill(0); const lastAt = []; let counting = false, heard = 0, rushed = 0;
    const settle = said => { for (const [i, m] of said.flat().sort((a, b) => a[0] - b[0])) { seats[i].diz(m); const at = clock, gap = at - (lastAt[i] ?? -1e9); lastAt[i] = at; if (counting) { sent[i]++; rushed += gap < 101; tally.n++; tally.bytes += m.length; tally.events += m.includes('"ev"'); tally.streets += /"v":\[/.test(m); } } for (const [i, c] of seats.entries()) if (c.msgs.length) { if (counting) heard += c.msgs.length; inbox.set(i, c.msgs.splice(0)); } };
    const frames = async n => { for (let k = 0; k < n; k++) { clock += dt; const mail = w => of[w].filter(i => inbox.has(i)).map(i => [i, inbox.get(i)]), post = of.map((_, w) => mail(w)); inbox.clear(); settle(await ask(w => ({ mail: post[w] }))); } };
    for (let i = 0; i < o.players; i++) { seats.push(room.entra(`J${i}`, { a: i % 15, h: 15 })); for (const [n, c] of seats.entries()) if (c.msgs.length) inbox.set(n, [...inbox.get(n) ?? [], ...c.msgs.splice(0)]); if (i % 4 === 3) await frames(4); } await frames(240); counting = true; await frames(round(o.seconds * 30)); for (const w of threads) w.terminate();
    const mean = kind => { const l = sent.filter((_, i) => kindOf(i, o.mix) === kind); return l.length ? two(l.reduce((a, b) => a + b, 0) / l.length / o.seconds) : undefined; }, total = tally.n / o.seconds;
    return { players: o.players, layout: o.layout, mix: o.mix, inPerSecond: two(total), perPlayer: two(total / o.players), drive: mean('drive'), walk: mean('walk'), still: mean('still'), inKBps: two(tally.bytes / o.seconds / 1000), outPerSecond: round(heard / o.seconds), withEvents: two(tally.events / o.seconds), withStreet: two(tally.streets / o.seconds), within100ms: two(rushed / o.seconds), requestsPerHour: round(total * 180), hoursPerDay: two(1e5 / (total * 180)) };
  },
};
const kindOf = (i, mix) => mix === 'evening' ? ['drive', 'walk', 'still'][i % 3] : i % 3 === 1 ? 'walk' : 'drive', radiusOf = (i, layout) => layout === 'crowd' ? 120 : i % 4 === 0 ? 150 : i % 4 === 3 ? 3000 : 1200;
async function crowdThread({ who, o }) {
  const t = new Session({ ...o, ping: max(10, o.ping - 33), fps: 30 }), said = [];
  parentPort.on('message', m => {
    if (m.open) {
      for (const i of who) {
        const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); const p = new Player(t, g, i); p.s = new Sorte(o.seed * 104729 + i * 7919); t.players.push(p); p.kind = kindOf(i, o.mix); const r = radiusOf(i, o.layout); let start = p.roam(TOWN, r); for (let q = 0; r > 1000 && q < 40 && hypot(start[0], start[1]) < r / 3; q++) start = p.roam(TOWN, r);
        if (p.kind === 'drive') p.spawn(...start); else g.vai(...start);
      }
      return parentPort.postMessage([]);
    }
    for (const [i, mail] of m.mail) { const p = t.players.find(p => p.i === i); if (!p.c) { p.g.sai.length = 0; p.g.e.jogo_sala(p.g.j, 1, i % 15, 1000 + i); p.g.e.jogo_linha(p.g.j, o.ping); p.c = { msgs: [], diz: s => said.push([i, s]) }; } p.c.msgs.push(...mail); }
    t.frame(() => { for (const p of t.players) if (p.c) { if (p.kind === 'drive') p.drive(); else if (p.kind === 'walk') p.walk(); } }); parentPort.postMessage(said.splice(0));
  });
}
function listen(t, kind) { const hits = [], fired = []; for (const p of t.players) { const push = p.g.sai.push; p.g.sai.push = m => { if (m.includes(`"t":"${kind}"`)) fired.push(t.now); return push.call(p.g.sai, m); }; p.onmessage = m => { if (m.t === kind && fired.length) hits.push(t.now - fired.shift()); }; } return { up: fired, hits }; }

if (!isMainThread) { if (workerData?.crowd) crowdThread(workerData); } else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values: o } = parseArgs({ options: { case: { type: 'string', default: 'pass,chase,drive,foot,fists,shots,theft,ride,still,street' }, seconds: { type: 'string', default: '40' }, laps: { type: 'string', default: '3' }, ping: { type: 'string', default: '60' }, loss: { type: 'string', default: '0' }, jitter: { type: 'string', default: '5' }, seed: { type: 'string', default: '1' }, players: { type: 'string', default: '6' }, layout: { type: 'string', default: 'crowd' }, mix: { type: 'string', default: 'busy' }, workers: { type: 'string', default: '5' }, hour: { type: 'string', default: '12' } } });
  for (const name of o.case.split(',')) { const began = performance.now(), r = await CASES[name]({ seconds: +o.seconds, laps: +o.laps, ping: +o.ping, loss: +o.loss, jitter: +o.jitter, seed: +o.seed, players: +o.players, layout: o.layout, mix: o.mix, workers: +o.workers, hour: +o.hour }); console.log(name, JSON.stringify(r), `(${round((performance.now() - began) / 1000)} s)`); }
}
