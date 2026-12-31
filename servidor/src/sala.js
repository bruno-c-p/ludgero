// Uses the hibernation API: an idle room costs nothing and nobody is disconnected. So whatever must
// survive lives in each connection's attachment (player) or in the database (cars, time and weather).
import { DurableObject } from 'cloudflare:workers';

import { FROTA } from '../../game/js/frota/catalogo.js'; import { CAR, JOLT, LIMITS, LIVE_CAR, LIVE_PERSON, PLAYER, POSES as POSE_NAMES, PROTO } from '../../game/js/proto.js';
import { feio } from './apelido.js'; import { indice, RENOVA } from './indice.js';
export { PROTO };
export const MAX_JOGADORES = 32, MAX_CARROS = 66, MAX_VIVOS = 6400;
const VISTA = 350, LONGE = 180, ATIVO = 7000;
const ENTRA = 430, SAI = 520;
export const NEAR = 200, MIDDLE = 900, MIDDLE_GAP = 200, FAR_GAP = 900;
const gapAt = d => d <= NEAR ? 0 : d <= MIDDLE ? MIDDLE_GAP : FAR_GAP;
const MUDO = 150e3;
// What a modified client cannot exceed. Each limit is the most the game can do, measured in the engine and on a line with 300 ms of ping and 5% loss, plus a margin: docs/room-limits.md.
// A budget refills at `rate` per second up to `burst`, which covers what a stalled line delivers at once.
const MESSAGES = { rate: 30, burst: 400 }, TOO_MANY = 200;
const TRAVEL = { rate: 90, burst: 1200 }, JUMP = { rate: 1 / 3, burst: 6 };
const HIT = { rate: 5, burst: 8 }, CAR_DAMAGE = { rate: .45, burst: 2 }, HITS_PER_MESSAGE = 2;
const GUN_RANGE = 450, FIST_RANGE = 40, TAKE_RANGE = 40, PUSH = 130;
const TIPOS = new Set([...Object.keys(FROTA), 'pm', 'moto', 'bici']);
const POSES = new Set(POSE_NAMES);

const num = (v, lim = 1e4) => typeof v === 'number' && Number.isFinite(v) ? Math.max(-lim, Math.min(lim, v)) : null;
const nums = (a, i, n) => { const o = []; for (let k = i; k < i + n; k++) { const v = num(a[k]); if (v === null) return null; o.push(v); } return o; };
const wetness = v => Math.max(0, num(v, 1) ?? 0);
const texto = (s, n) => typeof s === 'string' ? s.replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n) : '';
const idCarro = s => typeof s === 'string' && /^[a-z0-9_-]{1,24}$/.test(s) ? s : null;

export function lePessoa(p) {
  if (!Array.isArray(p) || p.length !== 10 && p.length !== 15 || !POSES.has(p[PLAYER.pose])) return null;
  const a = nums(p, PLAYER.x, 4), b = nums(p, PLAYER.speed, 3); if (!a || !b) return null;
  const c = p[PLAYER.vehicle] === 0 ? 0 : idCarro(p[PLAYER.vehicle]); if (c === null) return null;
  const s = p.length > PLAYER.mount && idCarro(p[PLAYER.mount]), l = s && nums(p, PLAYER.mountX, 4);
  return [...a, p[PLAYER.pose], ...b, c, c ? Math.min(3, Math.max(0, p[PLAYER.seat] | 0)) : 0, ...(l ? [s, ...l] : [])];
}
const leDrone = d => { const v = Array.isArray(d) && d.length === 8 && nums(d, 0, 8); return v && v[0] >= 1 && v[0] <= 4 ? [v[0] | 0, ...v.slice(1)] : null; };
export function leCarro(c) {
  if (!Array.isArray(c) || (c.length !== 21 && c.length !== 24 && c.length !== 25) || !idCarro(c[CAR.id]) || !TIPOS.has(c[CAR.model])) return null;
  const n = nums(c, CAR.x, 16); if (!n) return null;
  const { color, partsA, partsB, damage } = CAR;
  return [c[CAR.id], c[CAR.model], c[color] === null ? null : (c[color] >>> 0) & 0xffffff, c[CAR.driving] ? 1 : 0, c[CAR.claims] ? 1 : 0, ...n, ...(c[damage] ? [0, c[partsA] >>> 0, c[partsB] >>> 0, c[damage] >>> 0] : c[partsA] || c[partsB] ? [0, c[partsA] >>> 0, c[partsB] >>> 0] : [])];
}

const comDono = k => [...k.c.slice(0, CAR.owner), k.dono, ...k.c.slice(CAR.partsA)];

export function leVivo(v) {
  if (!Array.isArray(v) || !idCarro(v[0])) return null; const end = TIPOS.has(v[1]) ? LIVE_CAR.details : v[1] === 'p' || v[1] === 'v' ? LIVE_PERSON.details : 0; if (!end || v.length < end || v.length > end + 1) return null;
  const n = nums(v, LIVE_CAR.x, end - LIVE_CAR.x), x = v[end]; if (!n) return null; if (x === undefined) return [v[0], v[1], ...n]; if (!x || typeof x !== 'object' || Array.isArray(x) || JSON.stringify(x).length > 700) return null; return [v[0], v[1], ...n, x];
}
const flat = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz), carAt = k => k.c ? [k.c[CAR.x], k.c[CAR.z]] : [k.v[LIVE_CAR.x], k.v[LIVE_CAR.z]];
// The budget after paying `cost`, or null when it does not fit. A refusal leaves the old budget, so it keeps refilling past `burst` and whoever was refused can always catch up.
export function spend(b, { rate, burst }, cost, now) { const n = (b ? b.n + Math.max(0, now - b.at) / 1000 * rate : burst) - cost; return n < 0 ? null : { n: Math.min(burst, n), at: now }; }
const temExtra = v => typeof v[v.length - 1] === 'object';

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.known = new WeakMap(); this.sql = ctx.storage.sql; this.vista = 0;
    this.sql.exec('CREATE TABLE IF NOT EXISTS carros (id TEXT PRIMARY KEY, estado TEXT); CREATE TABLE IF NOT EXISTS mundo (k INTEGER PRIMARY KEY, hora REAL, chuva REAL, em INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS lista (k INTEGER PRIMARY KEY, dado TEXT); CREATE TABLE IF NOT EXISTS road (k INTEGER PRIMARY KEY, wet REAL)');
    const [l] = this.sql.exec('SELECT dado FROM lista'); this.lista = l ? JSON.parse(l.dado) : { pub: 0, fora: [] }; this.avisos = Promise.resolve();
    /** @type {Map<string, SharedCar>} */ this.carros = new Map();
    const J = this.todos.map(w => this.who(w));
    for (const r of this.sql.exec('SELECT id, estado FROM carros')) { const c = JSON.parse(r.estado), mot = c[CAR.driving] && J.some(e => e.i === c[CAR.owner] && e.p?.[PLAYER.vehicle] === r.id && e.p[PLAYER.seat] === 0) ? c[CAR.owner] : 0; c[CAR.driving] = mot ? 1 : 0; this.carros.set(r.id, { c, dono: mot, mot }); }
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.'));
    /** @type {Map<string, LiveEntity>} */ this.vivos = new Map();
    this.visto = new Map(); this.olho = new Map(); this.rev = 0;
    this.paces = new Map(); this.latest = new Map(); this.owedAt = 0; this.owing = false;
    /** @type {WeakMap<WebSocket, Budgets>} */ this.budgets = new WeakMap();
    if (this.todos.length) this.manda({ t: 'acordou' });
  }

  who(ws) { let e = this.known.get(ws); if (!e) this.known.set(ws, e = ws.deserializeAttachment()); return e; }
  keep(ws, e) { this.known.set(ws, e); ws.serializeAttachment(e); }
  get todos() { return this.ctx.getWebSockets().filter(w => w.readyState === 1 && this.who(w)?.i); }
  /** @param {RoomMessage} m @param {WebSocket} [menos] */
  manda(m, menos, skipAway = false) { const s = JSON.stringify(m); for (const w of this.todos) if (w !== menos && !(skipAway && this.who(w).away)) try { w.send(s); } catch { } }
  refresh(ws, eu, known) {
    const send = m => ws.send(JSON.stringify(m));
    for (const [id, k] of this.carros) if (k.dono !== eu.i) send({ t: 'n', id, c: comDono(k) });
    for (const w of this.todos) { const { i, p } = this.who(w); if (w !== ws && p) send({ t: 'e', i, ms: 0, p, c: [] }); }
    this.mostra(ws, eu.i, known.filter(k => k.sabe.has(eu.i)));
  }

  pace(to, from) {
    let paces = this.paces.get(to); if (!paces) this.paces.set(to, paces = new Map());
    let pace = paces.get(from); if (!pace) paces.set(from, pace = { at: 0, behind: false, owed: new Set() }); return pace;
  }
  forget(i) { this.paces.delete(i); this.latest.delete(i); for (const paces of this.paces.values()) paces.delete(i); }
  deliver(w, to, from, pace, now, cars, live, gone) {
    const { head, tail } = this.latest.get(from), c = cars.map(q => q.s ||= JSON.stringify(q.c)), v = [];
    for (const q of live) if (!pace.owed.has(q.v[0])) v.push(q.s ||= JSON.stringify(q.v));
    for (const id of pace.owed) {
      const car = this.carros.get(id), k = this.vivos.get(id);
      if (car) { if (car.dono === from && !cars.some(q => q.c[CAR.id] === id)) c.push(JSON.stringify(car.c)); }
      else if (k && k.dono === from && k.sabe.has(to)) v.push(JSON.stringify(k.v));
    }
    pace.at = now; pace.behind = false; pace.owed.clear();
    try { w.send(`${head}${c}${tail}${v.length ? `,"v":[${v}]` : ''}${gone.length ? `,"r":${JSON.stringify(gone)}` : ''}}`); } catch { }
  }
  catchUp(ws, from) {
    for (const w of this.todos) { const { i, away } = this.who(w), pace = this.paces.get(i)?.get(from); if (w !== ws && !away && pace?.behind) this.deliver(w, i, from, pace, Date.now(), [], [], []); }
  }

  deliverOwed(now) {
    this.owedAt = now; let wait = Infinity; const listeners = this.todos, places = new Map(listeners.map(w => [this.who(w).i, this.who(w).p]));
    for (const w of listeners) {
      const { i, p, away } = this.who(w); if (away || !p) continue;
      for (const [from, pace] of this.paces.get(i) ?? []) {
        const q = places.get(from); if (!pace.behind || !q || !this.latest.has(from)) continue;
        const left = pace.at + gapAt(flat(p[PLAYER.x], p[PLAYER.z], q[PLAYER.x], q[PLAYER.z])) - now; if (left <= 0) this.deliver(w, i, from, pace, now, [], [], []); else wait = Math.min(wait, left);
      }
    }
    if (wait < Infinity && !this.owing) { this.owing = true; setTimeout(() => { this.owing = false; this.deliverOwed(Date.now()); }, wait + 5); }
  }

  budget(ws) { let b = this.budgets.get(ws); if (!b) this.budgets.set(ws, b = { hits: new Map() }); return b; }
  // Every message costs 1. Past the budget they are dropped, and whoever insists is disconnected.
  flooding(ws) {
    const b = this.budget(ws), a = Date.now(), { rate, burst } = MESSAGES, n = Math.min(burst, b.messages ? b.messages.n + Math.max(0, a - b.messages.at) / 1000 * rate : burst) - 1; b.messages = { n, at: a };
    if (n < 0) b.missed = true; if (n < -TOO_MANY) { this.sai(ws); try { ws.close(4006, 'too many messages'); } catch { } } return n < 0;
  }
  // Whether a player can be at `p` by now. The client says when it jumped: the map's "Ir pra lá" and waking up after being knocked out go anywhere.
  reached(b, eu, p, jumped, a) {
    let next = eu.p ? spend(b.travel, TRAVEL, flat(p[PLAYER.x], p[PLAYER.z], eu.p[PLAYER.x], eu.p[PLAYER.z]), a) : { n: TRAVEL.burst, at: a };
    if (!next && jumped) { const jump = spend(b.jump, JUMP, 1, a); if (jump) { b.jump = jump; next = { n: TRAVEL.burst, at: a }; } }
    if (next) b.travel = next; return !!next;
  }
  within(eu, at, range) { return !!eu.p && flat(eu.p[PLAYER.x], eu.p[PLAYER.z], at[0], at[1]) <= range; }
  // Too far to take it: whoever asked goes back to seeing the car where the room has it.
  denies(ws, eu, id, k, from, asked) { if (k) { if (asked) ws.send(JSON.stringify({ t: 'n', id, c: comDono(k) })); return; } ws.send(JSON.stringify({ t: 'x', id })); if (from) this.mostra(ws, eu.i, [from]); }
  hits(ws, target, limit, cost) { const { hits } = this.budget(ws), next = spend(hits.get(target), limit, cost, Date.now()); if (next) hits.set(target, next); return !!next; }

  dista(p, k) { return Math.hypot(p[PLAYER.x] - k.v[LIVE_CAR.x], p[PLAYER.z] - k.v[LIVE_CAR.z]); }
  mostra(ws, i, L, dono) { if (!L.length) return; for (const k of L) k.sabe.add(i); ws.send(JSON.stringify({ t: 'vs', vs: L.map(k => [dono ?? k.dono, k.v]) })); }
  esquece(L) {
    for (const w of this.todos) { const { i } = this.who(w), ids = L.filter(q => q[1].has(i)).map(q => q[0]); if (ids.length) w.send(JSON.stringify({ t: 'some', ids })); }
  }
  avisaDono(i, ids) {
    const K = ids.map(id => this.vivos.get(id)); for (const w of this.todos) { const e = this.who(w); if (e.i === i) this.mostra(w, i, K.filter(k => !k.sabe.has(i)), 0); const q = ids.filter((_, n) => K[n].sabe.has(e.i)); if (q.length) w.send(JSON.stringify({ t: 'dono', i, ids: q })); }
  }
  olha(ws, eu, p, a) {
    const o = this.olho.get(eu.i); if (o && a - o.a < 400 && Math.hypot(p[PLAYER.x] - o.x, p[PLAYER.z] - o.z) < 60) return; this.olho.set(eu.i, { a, x: p[PLAYER.x], z: p[PLAYER.z] });
    const vem = [], vai = []; for (const [id, k] of this.vivos) { if (k.dono === eu.i) continue; const d = this.dista(p, k), s = k.sabe.has(eu.i); if (!s && d < ENTRA) vem.push(k); else if (s && d > SAI) { k.sabe.delete(eu.i); vai.push(id); } }
    this.mostra(ws, eu.i, vem); if (vai.length) ws.send(JSON.stringify({ t: 'some', ids: vai }));
  }

  async fetch(req) {
    const { 0: cliente, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws);
    this.keep(ws, { i: 0, sala: new URL(req.url).pathname.split('/').pop() }); return new Response(null, { status: 101, webSocket: cliente });
  }

  webSocketMessage(ws, bruto) {
    if (ws.readyState !== 1 || this.flooding(ws)) return;
    if (typeof bruto !== 'string' || bruto.length > 200e3) return ws.close(1009, 'mensagem grande demais');
    let m; try { m = JSON.parse(bruto); } catch { return; } if (!m || typeof m !== 'object') return;
    const eu = this.who(ws); if (!eu.i) return m.t === 'oi' ? this.entra(ws, m) : undefined;
    this.limpaMudos(ws); if (m.t !== 'e') return this.fato(ws, eu, m);
    const armed = !!((eu.p?.[PLAYER.hand] | m.p?.[PLAYER.hand]) & 1), count = { h: 0, d: 0 };
    if (Array.isArray(m.ev)) for (const f of m.ev.slice(0, LIMITS.events)) if (f && typeof f === 'object' && !(Object.hasOwn(count, f.t) && ++count[f.t] > HITS_PER_MESSAGE)) this.fato(ws, eu, f, armed);
    this.estado(ws, eu, m);
  }

  fato(ws, eu, m, armed = !!(eu.p?.[PLAYER.hand] & 1)) {
    switch (m.t) {
      case 'x': { const k = this.carros.get(m.id); if (k && k.dono === eu.i && !k.mot) this.tiraCarro(m.id); return; }
      case 'h': { const alvo = this.todos.find(w => this.who(w).i === m.a), v = nums([m.d, m.x, m.z], 0, 3); if (!alvo || alvo === ws || !v) return; const { p } = this.who(alvo); if (p && this.within(eu, [p[PLAYER.x], p[PLAYER.z]], armed ? GUN_RANGE : FIST_RANGE) && this.hits(ws, m.a, HIT, 1)) alvo.send(JSON.stringify({ t: 'h', i: eu.i, d: Math.max(0, Math.min(60, v[0])), x: Math.max(-6, Math.min(6, v[1])), z: Math.max(-6, Math.min(6, v[2])) })); return; }
      case 'd': { const k = this.carros.get(m.id) || this.vivos.get(m.id), d = num(m.d, .2), w = k && this.todos.find(w => this.who(w).i === k.dono); if (w && w !== ws && d && d > 0 && this.within(eu, carAt(k), GUN_RANGE) && this.hits(ws, m.id, CAR_DAMAGE, d)) w.send(JSON.stringify({ t: 'd', id: m.id, d, ...(m.l ? { l: (m.l & 0xa3000000) >>> 0 } : {}) })); return; }
      case 'bt': { const k = this.carros.get(m.id) || this.vivos.get(m.id), j = nums(m.j || [], 0, 5), w = k && j && this.todos.find(w => this.who(w).i === k.dono); if (w && w !== ws && this.within(eu, carAt(k), GUN_RANGE)) w.send(JSON.stringify({ t: 'bt', id: m.id, de: idCarro(m.de) || '', j: [...j.slice(0, 2).map(v => Math.max(-PUSH, Math.min(PUSH, v))), j[JOLT.x], j[JOLT.z], Math.max(0, Math.min(60, j[JOLT.force]))] })); return; }
      case 'pf': { const k = this.vivos.get(m.id), v = nums([m.d, m.x, m.z], 0, 3), w = k && v && this.todos.find(w => this.who(w).i === k.dono); if (w && w !== ws && this.within(eu, carAt(k), GUN_RANGE)) w.send(JSON.stringify({ t: 'pf', id: m.id, d: Math.max(0, Math.min(100, v[0])), x: Math.max(-30, Math.min(30, v[1])), z: Math.max(-30, Math.min(30, v[2])) })); return; }
      case 'fora': this.catchUp(ws, eu.i); this.paces.delete(eu.i); eu.away = 1; this.keep(ws, eu); this.olho.delete(eu.i); this.visto.set(eu.i, 0); for (const [id, k] of this.carros) if (k.dono === eu.i) this.grava(id, k); return this.revisa();
      case 's': { const p = nums(m.p || [], 0, 6); if (p) this.manda({ t: 's', i: eu.i, p }, ws, true); return; }
      case 'k': return this.manda({ t: 'k', i: eu.i, por: m.por | 0 }, ws);
      case 'b': { const k = this.carros.get(m.id) || this.vivos.get(m.id); if (k && k.dono === eu.i) this.manda({ t: 'b', id: m.id }, ws); return; }
      case 'pub': if (this.host !== eu.i) return; this.lista.pub = +(m.v === 1 && !!this.lista.sala && !feio(this.lista.sala)); this.guardaLista(); this.contaLista(); return this.avisa();
      case 'tira': { const w = this.todos.find(w => this.who(w).i === m.i); if (this.host !== eu.i || !w || w === ws) return; this.lista.fora = [...this.lista.fora, this.who(w).k].slice(-50); this.guardaLista(); return this.recusa(w, 'tirado', 4005); }
      case 'm': { if (eu.i !== this.host) return; const h = num(m.h, 24), c = num(m.c, 1); if (h === null || c === null || h < 0 || c < 0) return; const w = wetness(m.w); this.guardaMundo(h, c, w); return this.manda({ t: 'm', h, c, w, i: eu.i }, ws); }
    }
  }

  entra(ws, m) {
    const { sala } = this.who(ws); if (m.v !== PROTO) return this.recusa(ws, 'versao', 4001);
    const chave = texto(m.k, 24), velha = chave && this.todos.find(w => w !== ws && this.who(w).k === chave); const kept = velha ? this.who(velha).order : undefined; if (velha) { this.sai(velha); try { velha.close(4004, 'voltou'); } catch { } }
    this.limpaMudos(ws, true); const gente = this.todos.map(w => this.who(w));
    if (gente.length >= MAX_JOGADORES) return this.recusa(ws, 'cheia', 4002);
    if (gente.length && chave && this.lista.fora.includes(chave)) return this.recusa(ws, 'tirado', 4005);
    if (!gente.length && this.carros.size) this.zera();
    let i = 1; while (gente.some(g => g.i === i)) i++;
    const perto = nums(m.p || [], 0, 2) || gente.find(g => g.p)?.p.filter((_, n) => n === PLAYER.x || n === PLAYER.z), vs = perto ? [...this.vivos.values()].filter(k => this.dista([perto[0], 0, perto[1]], k) < ENTRA) : []; for (const k of vs) k.sabe.add(i);
    const nome = texto(m.n, 16), returned = gente.length && chave && chave === this.lista.criou, eu = { i, n: nome && !feio(nome) ? nome : 'Visitante', a: Math.max(0, Math.min(14, m.a | 0)), p: null, k: chave, order: returned ? 0 : kept ?? 1 + Math.max(0, ...gente.map(g => g.order)) }; ws.serializeAttachment(eu); // the creator comes back as the host
    this.known.set(ws, eu);
    // a room with people and no name here comes from before the public list: it woke up in this code
    if (!gente.length || !this.lista.sala) { this.lista = { sala, nasceu: Date.now(), criou: gente.length ? '' : chave, pub: +(!gente.length && m.pub === 1 && !feio(sala)), fora: [] }; this.guardaLista(); }
    if (!gente.length) this.guardaMundo(num(m.h, 24) ?? 19, Math.max(0, num(m.c, 1) ?? 0), wetness(m.w));
    const w = this.sql.exec('SELECT hora, chuva, em FROM mundo WHERE k = 1').one(), [road] = this.sql.exec('SELECT wet FROM road WHERE k = 1');
    ws.send(JSON.stringify(/** @satisfies {RoomMessage} */ ({ t: 'ola', i, n: eu.n, host: this.host, pub: this.lista.pub, g: gente.map(g => ({ i: g.i, n: g.n, a: g.a, p: g.p })), c: [...this.carros.values()].map(comDono), vs: vs.map(k => [k.dono, k.v]), h: w.hora, ch: w.chuva, w: road?.wet ?? 0, ha: (Date.now() - w.em) / 1000 })));
    this.manda({ t: 'chega', i, host: this.host, n: eu.n, a: eu.a }, ws); if (this.lista.pub) this.avisa();
  }

  estado(ws, eu, m) {
    const ms = num(m.ms, 1e12); if (ms === null) return; const p = lePessoa(m.p), sai = [], changed = []; if (!p) return;
    const a = Date.now(), b = this.budget(ws), here = this.reached(b, eu, p, m.j === 1, a); let missed = !here;
    if (!here) { p.length = PLAYER.mount; for (const k of [PLAYER.x, PLAYER.y, PLAYER.z]) p[k] = eu.p[k]; }
    for (const bruto of (here && Array.isArray(m.c) ? m.c.slice(0, LIMITS.cars) : [])) {
      const c = leCarro(bruto); if (!c) continue; const [id, , , dirige, toma] = c; let k = this.carros.get(id); const gente = this.presentes, novo = !k;
      const preso = k && k.mot && k.mot !== eu.i && gente.has(k.mot);
      if (preso || (k && k.dono !== eu.i && gente.has(k.dono) && !toma && !dirige)) { if (dirige || toma) ws.send(JSON.stringify({ t: 'n', id, c: comDono(k) })); continue; }
      const to = [c[CAR.x], c[CAR.z]]; if (k && k.dono === eu.i) { const next = spend(k.travel, TRAVEL, flat(...to, ...carAt(k)), a); if (!next) { missed = true; continue; } k.travel = next; }
      else { const from = k || this.vivos.get(id), me = { p }; if (!this.within(me, to, TAKE_RANGE) || from && !this.within(me, carAt(from), TAKE_RANGE)) { this.denies(ws, eu, id, k, from, dirige || toma); continue; } if (k) k.travel = undefined; }
      if (!k) { if (this.carros.size >= MAX_CARROS) { const velho = [...this.carros].find(([i, q]) => !q.mot && !i.startsWith('f-')); if (!velho) continue; this.tiraCarro(velho[0]); } this.carros.set(id, k = { c, dono: eu.i, mot: 0 }); }
      this.vivos.delete(id);
      if (toma) ws.send(JSON.stringify({ t: 'teu', id }));
      const trocou = k.mot !== (dirige ? eu.i : 0); if (novo || trocou || k.dono !== eu.i) changed.push(c); k.dono = eu.i; k.mot = dirige ? eu.i : 0; c[CAR.claims] = 0; k.c = c; sai.push(c);
      if (novo || trocou || !dirige && Math.hypot(c[CAR.vx], c[CAR.vz]) < .1) this.grava(id, k);
    }
    for (const [id, k] of this.carros) if (k.mot === eu.i && !(p[PLAYER.vehicle] === id && p[PLAYER.seat] === 0)) { k.mot = 0; k.c[CAR.driving] = 0; this.grava(id, k); }
    const back = eu.away, known = back ? [...this.vivos.values()].filter(k => k.dono !== eu.i && k.sabe.has(eu.i)) : []; delete eu.away;
    eu.p = p; this.keep(ws, eu); if (missed) b.missed = true; else if (b.missed) { b.missed = false; ws.send(JSON.stringify({ t: 'acordou' })); }
    this.visto.set(eu.i, a); const u = here && nums(m.u || [], 0, 3), d = leDrone(m.d), head = `${JSON.stringify({ t: 'e', i: eu.i, ms, p }).slice(0, -1)},"c":[`, tail = `]${u ? `,"u":${JSON.stringify(u)}` : ''}${d ? `,"d":${JSON.stringify(d)}` : ''}`; this.latest.set(eu.i, { head, tail });
    this.olha(ws, eu, p, a); if (back) this.refresh(ws, eu, known); const V = Array.isArray(m.v) && m.v.length ? this.cidade(ws, eu, m.v.slice(0, LIMITS.live)) : [], R = [];
    if (Array.isArray(m.r)) for (const id of m.r.slice(0, LIMITS.gone)) { const k = this.vivos.get(id); if (k && k.dono === eu.i) { this.vivos.delete(id); R.push([id, k.sabe]); } }
    let held = false; const cars = sai.map(c => ({ c })), urgent = changed.length > 0; for (const w of this.todos) {
      if (w === ws) continue; const e = this.who(w), gone = R.filter(q => q[1].has(e.i)).map(q => q[0]);
      if (e.away) { try { if (urgent) w.send(`${head}${changed.map(c => JSON.stringify(c))}${tail}}`); if (gone.length) w.send(JSON.stringify({ t: 'some', ids: gone })); } catch { } continue; }
      const pace = this.pace(e.i, eu.i), known = V.filter(q => q.k.sabe.has(e.i)), near = at => flat(e.p[PLAYER.x], e.p[PLAYER.z], at[0], at[1]);
      if (!urgent && !gone.length && e.p && a - pace.at < gapAt(near([p[PLAYER.x], p[PLAYER.z]])) && !sai.some(c => near([c[CAR.x], c[CAR.z]]) <= NEAR) && !known.some(q => near(carAt(q.k)) <= NEAR)) {
        held = true; pace.behind = true; for (const c of sai) pace.owed.add(c[CAR.id]); for (const q of known) pace.owed.add(q.v[0]); continue;
      }
      for (const q of V) if (e.p && !q.k.sabe.has(e.i) && this.dista(e.p, q.k) < ENTRA) { q.k.sabe.add(e.i); known.push({ k: q.k, v: q.k.v }); }
      this.deliver(w, e.i, eu.i, pace, a, cars, known, gone);
    }
    if (Array.isArray(m.q)) { const q = m.q.slice(0, LIMITS.asks).filter(id => { const k = this.vivos.get(id); if (!k || k.dono === eu.i || k.x?.f || a - k.em < 1200) return false; k.dono = eu.i; k.em = a; return true; }); if (q.length) this.avisaDono(eu.i, q); }
    if (a - this.owedAt > 100 || held && !this.owing) this.deliverOwed(a);
    if (a - this.rev > 1000) this.revisa();
  }

  cidade(ws, eu, lista) {
    const /** @type {{ v: LiveState, k: LiveEntity, s?: string }[]} */ sai = [], meu = [];
    for (const bruto of lista) {
      const v = leVivo(bruto); if (!v || this.carros.has(v[0])) { if (v) meu.push(v[0]); continue; } const id = v[0]; let k = this.vivos.get(id), x = temExtra(v) ? v.at(-1) : null;
      if (k && k.dono !== eu.i) { k.sabe.add(eu.i); if (x && !x.t) ws.send(JSON.stringify({ t: 'e', i: k.dono, ms: 0, c: [], v: [k.v] })); continue; }
      if (!k) { if (!x || x.t || this.vivos.size >= MAX_VIVOS) continue; this.vivos.set(id, k = { v, dono: eu.i, em: 0, sabe: new Set([eu.i]) }); }
      const fala = x?.t; if (x && !fala) k.x = x; k.v = [...(x ? v.slice(0, -1) : v), k.x]; sai.push({ v, k });
    }
    if (meu.length) ws.send(JSON.stringify({ t: 'some', ids: meu })); return sai;
  }

  revisa(saiu) {
    const a = this.rev = Date.now(), J = this.todos.map(w => this.who(w)).filter(e => e.p && a - (this.visto.get(e.i) || 0) < ATIVO), nomes = this.presentes, da = new Map(), some = [];
    for (const [id, k] of this.vivos) {
      const o = J.find(e => e.i === k.dono); if (o && k.x?.f) continue; const d = e => this.dista(e.p, k), D = o ? d(o) : Infinity; if (D < LONGE) continue;
      let b = null, bd = Math.min(VISTA, D * .6); if (!k.x?.f) for (const e of J) if (e !== o && d(e) < bd) { bd = d(e); b = e; }
      if (b) { k.dono = b.i; k.em = a; da.has(b.i) || da.set(b.i, []); da.get(b.i).push(id); } else if (!nomes.has(k.dono) || k.dono === saiu || !o && k.x?.f) { this.vivos.delete(id); some.push([id, k.sabe]); }
    }
    for (const [i, ids] of da) this.avisaDono(i, ids); if (some.length) this.esquece(some);
  }

  // Only this player may change the time and the rain: whoever created the room or, once they leave, whoever has been in it the longest.
  get host() { return this.todos.map(w => this.who(w)).reduce((a, b) => b.order < a.order ? b : a, { i: 0, order: Infinity }).i; }
  get presentes() { return new Set(this.todos.map(w => this.who(w).i)); }
  guardaMundo(h, c, w = 0) { this.sql.exec('INSERT OR REPLACE INTO mundo VALUES (1, ?, ?, ?)', h, c, Date.now()); this.sql.exec('INSERT OR REPLACE INTO road VALUES (1, ?)', w); }
  grava(id, k) { this.sql.exec('INSERT OR REPLACE INTO carros VALUES (?, ?)', id, JSON.stringify(comDono(k))); }
  tiraCarro(id) { this.carros.delete(id); this.sql.exec('DELETE FROM carros WHERE id = ?', id); this.manda({ t: 'x', id }); }
  zera() { this.carros.clear(); this.vivos.clear(); this.sql.exec('DELETE FROM carros'); }

  recusa(ws, por, codigo) { ws.send(JSON.stringify({ t: 'nao', por })); this.sai(ws); ws.close(codigo, por); }
  guardaLista() { this.sql.exec('INSERT OR REPLACE INTO lista VALUES (1, ?)', JSON.stringify(this.lista)); }
  contaLista() { this.manda({ t: 'lista', pub: this.lista.pub }); }
  // One report at a time, in order. The alarm renews a listed room, and repeats the removal if it failed: leaving the list does not cancel an alarm already set.
  avisa() {
    const { sala, pub, nasceu } = this.lista, n = pub ? this.todos.length : 0; if (n) this.ctx.storage.setAlarm(Date.now() + RENOVA);
    return this.avisos = this.avisos.then(() => indice(this.env).avisa(sala, n, nasceu)).catch(x => console.warn('the room list did not respond:', x.message));
  }
  async alarm() { this.limpaMudos(null, true); await this.avisa(); }

  limpaMudos(menos, ja) {
    const a = Date.now(); if (!ja && a - this.vista < 30e3) return; this.vista = a;
    for (const w of this.todos) { if (w === menos) continue; const e = this.who(w), u = Math.max(this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0, e.em || 0); if (!e.em) { e.em = a; this.keep(w, e); } else if (a - u > MUDO) { this.sai(w); try { w.close(4003, 'sem sinal'); } catch { } } }
  }

  sai(ws) {
    const eu = this.who(ws); if (!eu?.i) return; this.keep(ws, { i: 0 }); this.catchUp(ws, eu.i); this.forget(eu.i);
    for (const [id, k] of this.carros) { if (k.dono !== eu.i) continue; if (k.mot) { k.mot = 0; k.c[CAR.driving] = 0; for (const f of [CAR.vx, CAR.vy, CAR.vz, CAR.turn, CAR.accel, CAR.travel]) k.c[f] = 0; } k.dono = 0; this.grava(id, k); }
    this.visto.delete(eu.i); this.olho.delete(eu.i); for (const k of this.vivos.values()) k.sabe.delete(eu.i); this.manda({ t: 'tchau', i: eu.i, host: this.host }); if (!this.todos.length) this.zera(); else this.revisa(eu.i); if (this.lista.pub) this.avisa();
  }
  webSocketClose(ws, codigo) { this.sai(ws); try { ws.close(codigo === 1005 || codigo === 1006 ? 1000 : codigo); } catch { } }
  webSocketError(ws) { this.sai(ws); }
}
