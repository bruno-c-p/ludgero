import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, importa, paraTodo } from './base.mjs'; import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js'; import { CASES, Session } from '../room_motion.mjs';
import { TO_PLAYERS, problem } from '../../pipeline/blood/protocol.mjs';

const START = 1.79e12, HIDE = { t: 'fora' };
const person = (x, car = 0) => [x, 1, 0, 0, car ? 'sit' : 'walk', 0, 0, 0, car, 0];
const car = (id, x, drives = 0, takes = 0) => [id, 'gol', 1, drives, takes, x, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const walker = (id, x, details) => [id, 'p', x, 1, 0, 0, 0, 1, ...(details ? [{ r: 7, k: 0 }] : [])];
const state = (p, c = [], more = {}) => ({ t: 'e', ms: 5000, p, c, ...more });
const types = l => l.map(m => m.t);

async function room() {
  const clock = { t: START }, { sala, entra } = await abreSala(() => clock.t);
  return { clock, sala, entra };
}

class Screen {
  constructor() { this.friends = new Map(); this.cars = new Map(); this.street = new Map(); this.me = 0; }
  hear(m) {
    assert.equal(problem(m, TO_PLAYERS), null, JSON.stringify(m).slice(0, 300));
    if (m.t === 'ola') { this.me = m.i; for (const g of m.g) this.friends.set(g.i, g.p); for (const c of m.c) this.cars.set(c[0], [c[21], c[5]]); for (const [owner, v] of m.vs) this.street.set(v[0], [owner, v[2]]); }
    if (m.t === 'chega') this.friends.set(m.i, null);
    if (m.t === 'tchau') { this.friends.delete(m.i); for (const c of this.cars.values()) if (c[0] === m.i) c[0] = 0; }
    if (m.t === 'e') {
      for (const c of m.c) { this.cars.set(c[0], [m.i, c[5]]); this.street.delete(c[0]); }
      for (const v of m.v ?? []) { assert.ok(this.street.has(v[0]) || typeof v.at(-1) === 'object', 'a summary of something this player does not know'); this.street.set(v[0], [m.i, v[2]]); }
      for (const id of m.r ?? []) this.street.delete(id);
      if (m.p) this.friends.set(m.i, m.p);
    }
    if (m.t === 'vs') for (const [owner, v] of m.vs) this.street.set(v[0], [owner, v[2]]);
    if (m.t === 'dono') for (const id of m.ids) { assert.ok(this.street.has(id), 'a new owner for something this player does not know'); this.street.get(id)[0] = m.i; }
    if (m.t === 'some') for (const id of m.ids) if (this.street.get(id)?.[0] !== this.me) this.street.delete(id);
    if (m.t === 'n') this.cars.set(m.id, [m.c[21], m.c[5]]);
    if (m.t === 'teu') this.cars.set(m.id, [this.me, this.cars.get(m.id)?.[1]]);
    if (m.t === 'x') this.cars.delete(m.id);
  }
  say(m) {
    for (const c of m.c ?? []) if (c[3] || c[4] || this.cars.get(c[0])?.[0] === this.me) { this.cars.set(c[0], [this.me, c[5]]); this.street.delete(c[0]); }
    for (const v of m.v ?? []) this.street.set(v[0], [this.me, v[2]]);
    for (const id of m.r ?? []) this.street.delete(id);
  }
}

test('a minute hidden with five friends driving and shooting: nothing piles up, and whoever is looking still gets everything', async () => {
  const { clock, entra } = await room(), J = Array.from({ length: 6 }, (_, i) => entra('J' + i)), [hidden, ...friends] = J;
  const drive = (n, k, x) => friends[k].diz(state(person(x, `s${k}-1`), [car(`s${k}-1`, x, 1, +!n)], { v: [0, 1, 2, 3].map(q => walker(`s${k}-${q + 2}`, x + q, !n)), ev: n % 15 ? [] : [{ t: 's', p: [x, 1, 0, x + 9, 1, 0] }] }));
  hidden.diz(state(person(0))); for (let k = 0; k < 5; k++) drive(0, k, k * 5);
  hidden.diz(HIDE); for (const j of J) j.msgs.length = 0;
  for (let n = 1; n <= 900; n++) { clock.t += 1000 / 15; for (let k = 0; k < 5; k++) drive(n, k, k * 5 + n / 15); }
  assert.equal(friends[0].msgs.filter(m => m.t === 'e').length, 3600, 'a friend who is looking lost messages');
  assert.equal(friends[0].msgs.filter(m => m.t === 's').length, 240, 'a friend who is looking lost shots');
  assert.equal(hidden.msgs.length, 0, `${hidden.msgs.length} messages wait for the hidden tab`);
});

test('what cannot be repeated reaches a hidden tab at once and in order', async () => {
  const { entra } = await room(), host = entra('Host'), hidden = entra('Hidden'), friend = entra('Friend');
  host.diz(state(person(0))); hidden.diz(state(person(1), [car('s2-1', 1, 0, 1)])); friend.diz(state(person(2), [car('s3-1', 2, 0, 1), car('s3-2', 2, 0, 1)], { v: [walker('s3-9', 3, 1)] }));
  hidden.diz(HIDE); hidden.msgs.length = 0;
  friend.diz({ t: 'h', a: hidden.i, d: 10, x: 1, z: 0 }); friend.diz({ t: 'd', id: 's2-1', d: .1 }); friend.diz({ t: 'bt', id: 's2-1', de: 's3-1', j: [1, 1, 1, 0, 5] });
  friend.diz({ t: 'k', por: 1 }); host.diz({ t: 'm', h: 7, c: 1 }); friend.diz({ t: 'b', id: 's3-1' }); friend.diz({ t: 'x', id: 's3-2' });
  friend.diz(state(person(2, 's3-1'), [car('s3-1', 2, 1, 1)])); friend.diz(state(person(2), [], { r: ['s3-9'] })); const late = entra('Late'); host.sai();
  assert.deepEqual(types(hidden.msgs), ['h', 'd', 'bt', 'k', 'm', 'b', 'x', 'e', 'some', 'chega', 'tchau']);
  assert.deepEqual(hidden.msgs[7].c.map(c => [c[0], c[3]]), [['s3-1', 1]]); assert.deepEqual(hidden.msgs[8].ids, ['s3-9']); assert.equal(hidden.msgs[10].host, hidden.i); assert.ok(late.i);
});

test('coming back shows the friend who hid later, the car that moved and the street that changed', async () => {
  const { entra } = await room(), hidden = entra('Hidden'), friend = entra('Friend'), screen = new Screen();
  hidden.diz(state(person(0))); friend.diz(state(person(1), [car('s2-1', 1, 0, 1)], { v: [walker('s2-2', 1, 1), walker('s2-3', 1, 1)] }));
  hidden.diz(HIDE); friend.diz(state(person(30), [car('s2-1', 25)], { v: [walker('s2-2', 28), walker('s2-4', 29, 1)], r: ['s2-3'] })); friend.diz(HIDE);
  hidden.diz(state(person(0))); for (const m of hidden.msgs) screen.hear(m);
  assert.equal(screen.friends.get(friend.i)[0], 30); assert.deepEqual([...screen.cars], [['s2-1', [friend.i, 25]]]); assert.deepEqual(screen.street.get('s2-2')?.[1], 28); assert.ok(!screen.street.has('s2-3')); assert.equal(screen.street.get('s2-4')?.[1], 29);
  hidden.msgs.length = 0; friend.diz(state(person(31))); hidden.diz(state(person(0))); assert.deepEqual(types(hidden.msgs), ['e'], 'the live feed did not resume, or the return was repeated');
});

test('any sequence of hiding, returning, driving, leaving and joining: whoever is looking sees what the room has', () => paraTodo(300, s => s.lista(1, 60, s => ({ who: s.inteiro(0, 3), what: s.um(['walk', 'walk', 'hide', 'hide', 'drive', 'drive', 'push', 'street', 'street', 'drop', 'delete', 'leave']), x: s.inteiro(0, 30), id: s.inteiro(1, 3), wait: s.inteiro(0, 1500) })), async steps => {
  const { clock, sala, entra } = await room(), J = [], away = new Set(), screens = [];
  const join = n => { J[n] = entra('J' + n); screens[n] = new Screen(); away.delete(n); }, listen = () => J.forEach((j, n) => { for (const m of j.msgs.splice(0)) screens[n].hear(m); });
  for (let n = 0; n < 4; n++) join(n); listen();
  for (const { who, what, x, id, wait } of steps) {
    clock.t += wait; const j = J[who], mine = screens[who].me, shared = `s1-${id}`, street = `s2-${id}`;
    if (what === 'hide') { j.diz(HIDE); away.add(who); }
    else if (what === 'leave') { j.sai(); listen(); join(who); }
    else if (what === 'delete') { j.diz({ t: 'x', id: shared }); }
    else {
      const m = state(person(x, what === 'drive' ? shared : 0), what === 'drive' ? [car(shared, x, 1, 1)] : what === 'push' ? [car(shared, x, 0, 1)] : [], what === 'street' && [undefined, mine].includes(screens[who].street.get(street)?.[0]) ? { v: [walker(street, x, !sala.vivos.has(street))] } : what === 'drop' ? { r: [street] } : {});
      if (what !== 'drop' || screens[who].street.get(street)?.[0] === mine) { screens[who].say(m); j.diz(m); away.delete(who); }
    }
    listen();
    for (let n = 0; n < 4; n++) {
      if (away.has(n)) continue; const seen = screens[n], me = J[n].i;
      for (const w of J) if (w !== J[n]) assert.deepEqual(seen.friends.get(w.i), w.ws.deserializeAttachment().p, `J${n} sees J${J.indexOf(w)} in the wrong place`);
      assert.deepEqual([...seen.cars].sort(), [...sala.carros].map(([i, k]) => [i, [k.dono, k.c[5]]]).sort(), `J${n} sees other cars`);
      assert.deepEqual([...seen.street].sort(), [...sala.vivos].filter(([, k]) => k.sabe.has(me)).map(([i, k]) => [i, [k.dono, k.v[2]]]).sort(), `J${n} sees another street`);
    }
  }
}));

test('a room that slept still knows who is hidden', async () => {
  const { sala, entra } = await room(), hidden = entra('Hidden'), friend = entra('Friend'), real = Date.now; hidden.diz(state(person(0))); friend.diz(state(person(1))); hidden.diz(HIDE);
  Date.now = () => START;
  try {
    const woken = new sala.constructor(sala.ctx, {}); hidden.msgs.length = 0; for (let n = 0; n < 20; n++) woken.webSocketMessage(friend.ws, JSON.stringify(state(person(1 + n)))); assert.deepEqual(hidden.msgs, []);
    woken.webSocketMessage(hidden.ws, JSON.stringify(state(person(0)))); assert.equal(hidden.msgs.find(m => m.t === 'e')?.p[0], 20);
  } finally { Date.now = real; }
});

test('a tab that connects or reconnects while hidden tells the room right after joining, and coming back catches up with the clock', async () => {
  const names = ['document', 'location', 'history', 'setInterval', 'setTimeout', 'fetch', 'window', 'MutationObserver', 'WebSocket', 'TELA', 'matchMedia', 'addEventListener', 'localStorage'], before = names.map(n => Object.getOwnPropertyDescriptor(globalThis, n)), nothing = () => { }, timers = [], sockets = [], els = {}, caught = [], realNow = performance.now; let tabChanged, now = 1e5;
  const element = () => { const e = { dataset: {}, style: { setProperty: nothing }, classList: { add: nothing, remove: nothing, toggle: nothing, contains: () => false }, children: [], value: '', textContent: '', firstChild: { textContent: '', remove: nothing }, append: nothing, replaceChildren: nothing, remove: nothing, focus: nothing, click: nothing, addEventListener: nothing, setAttribute: nothing }; return e; };
  const page = { hidden: true, getElementById: i => els[i] ??= element(), createElement: element, querySelector: element, querySelectorAll: () => [], addEventListener: (n, f) => { if (n === 'visibilitychange') tabChanged = f; }, body: element(), documentElement: element() };
  const values = { document: page, location: { protocol: 'https:', host: 'x', search: '', href: 'https://x/blood/' }, history: { replaceState: nothing }, setInterval: () => 0, setTimeout: f => timers.push(f), fetch: async () => new Response('{"gtasl":1}'), window: {}, MutationObserver: class { observe() { } }, TELA: { w: 800, h: 400 }, matchMedia: () => ({ matches: false }), addEventListener: nothing, localStorage: { getItem: () => null, setItem: nothing }, WebSocket: class { constructor() { this.readyState = 1; this.sent = []; sockets.push(this); } send(s) { this.sent.push(s); } close() { this.readyState = 3; } } };
  for (const n of names) Object.defineProperty(globalThis, n, { value: values[n], configurable: true, writable: true });
  const settle = async () => { for (let i = 0; i < 20; i++) await new Promise(ok => setImmediate(ok)); }, hello = JSON.stringify({ t: 'ola', i: 1, n: 'Ana', host: 1, pub: 0, g: [], c: [], vs: [], h: 9, ch: 0, ha: 0 }), facts = w => w.sent.filter(s => s !== '.').map(s => JSON.parse(s).t);
  try {
    const { ligaSala } = await importa('game/blood/sala.js'); await ligaSala({ guarda: { get: (_, d) => d, set: nothing }, recebe: nothing, entra: nothing, joined: nothing, sai: nothing, linha: nothing, lugar: () => ({ hora: 9, chuva: 0, x: 0, z: 0 }), joga: nothing, estado: () => 'play', pronta: Promise.resolve(), toast: nothing, catchUp: s => caught.push(s) });
    els.sln.value = 'Ana'; els.slf.onsubmit({ preventDefault: nothing }); await settle(); sockets[0].onopen(); sockets[0].onmessage({ data: hello }); await settle(); assert.deepEqual(facts(sockets[0]), ['oi', 'fora']);
    timers.length = 0; sockets[0].onclose(); for (const f of timers.splice(0)) f(); await settle(); assert.equal(sockets.length, 2, 'the page did not try to come back'); sockets[1].onopen(); sockets[1].onmessage({ data: hello }); assert.deepEqual(facts(sockets[1]), ['oi', 'fora']);
    page.hidden = false; timers.length = 0; sockets[1].onclose(); for (const f of timers.splice(0)) f(); await settle(); sockets[2].onopen(); sockets[2].onmessage({ data: hello }); assert.deepEqual(facts(sockets[2]), ['oi'], 'a visible tab said it was hidden');
    performance.now = () => now; const flip = hidden => { page.hidden = hidden; tabChanged(); }; flip(true); now += 65e3; flip(false); assert.deepEqual(caught, [65]); flip(true); now += 60e3; sockets[2].onmessage({ data: '{"t":"m","h":10,"c":0,"i":2}' }); now += 5e3; flip(false); assert.deepEqual(caught, [65, 5], 'the time since the last clock heard, not since hiding');
  } finally { performance.now = realNow; names.forEach((n, i) => before[i] ? Object.defineProperty(globalThis, n, before[i]) : delete globalThis[n]); }
});

test('two real engines: whoever comes back sees the friend where they stopped, even if the friend hid too', async () => {
  const [a, b] = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }), { entra } = await abreSala(a.agora);
  for (const [i, g] of [a, b].entries()) { g.vai(30 + i * 3, 20); g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = entra('J' + i, { a: i + 6 }); }
  const step = (games, n, dt = 1 / 30) => { for (let k = 0; k < n; k++) { for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(dt); for (const s of g.sai.splice(0)) g.c.diz(s); } for (const g of games) for (const m of g.c.msgs.splice(0)) g.recado(JSON.stringify(m)); } };
  const gap = () => { const i = Array.from({ length: b.n(GAME.personCount) }, (_, i) => i).find(i => b.e.jogo_alguem(b.j, i, PERSON.friendNumber) > 0); return i === undefined ? Infinity : Math.hypot(b.e.jogo_alguem(b.j, i, PERSON.x) - a.n(GAME.x), b.e.jogo_alguem(b.j, i, PERSON.z) - a.n(GAME.z)); };
  step([a, b], 60); assert.ok(gap() < .5, `the friend is ${gap().toFixed(2)} m off before anyone hides: the case proves nothing`);
  b.c.diz(HIDE); a.vai(60, 45); step([a], 600); a.c.diz(HIDE); assert.ok(gap() > 10, 'the friend did not go anywhere: the case proves nothing');
  assert.deepEqual(b.c.msgs.filter(m => m.t === 'e' && !m.c.length), [], 'positions still reach the hidden tab');
  b.passo(20); for (const s of b.sai.splice(0)) b.c.diz(s); step([b], 10); assert.ok(gap() < .5, `after coming back the friend is ${gap().toFixed(2)} m off`);
});

test('two real engines: someone who joined while the tab was hidden shows up where they are, and nowhere before that', async () => {
  const [a, b] = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }), { entra } = await abreSala(a.agora);
  const join = (g, i) => { g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = entra('J' + i, { a: i + 6 }); }, frame = (g, dt = 1 / 30) => { g.e.jogo_perdoa(g.j); g.passo(dt); for (const s of g.sai.splice(0)) g.c.diz(s); }, hear = g => { for (const m of g.c.msgs.splice(0)) g.recado(JSON.stringify(m)); };
  const seen = () => { const l = b.relatos[5] ?? [], marks = []; for (let k = 4; k + 2 < l.length; k += 3) if (l[k + 2] === 102) marks.push([l[k], l[k + 1]]); const bodies = Array.from({ length: b.n(GAME.personCount) }, (_, i) => i).filter(i => b.e.jogo_alguem(b.j, i, PERSON.friendNumber) > 0).map(i => [b.e.jogo_alguem(b.j, i, PERSON.x), b.e.jogo_alguem(b.j, i, PERSON.z)]); return { marks, bodies }; };
  b.vai(30, 20); join(b, 1); for (let k = 0; k < 30; k++) { frame(b); hear(b); } b.c.diz(HIDE); a.vai(60, 45); join(a, 0); hear(a); for (let k = 0; k < 90; k++) { frame(a); hear(a); }
  hear(b); b.passo(1 / 30); b.passo(1 / 30); const early = seen(); for (const p of [...early.marks, ...early.bodies]) assert.ok(Math.hypot(p[0] - a.n(GAME.x), p[1] - a.n(GAME.z)) < 1, `before their position arrives, the friend is shown at ${p}`);
  for (const s of b.sai.splice(0)) b.c.diz(s); for (let k = 0; k < 10; k++) { frame(a); frame(b); hear(a); hear(b); } const { marks, bodies } = seen(); assert.equal(marks.length, 1, 'the friend is not on the map'); assert.equal(bodies.length, 1);
  for (const p of [...marks, ...bodies]) assert.ok(Math.hypot(p[0] - a.n(GAME.x), p[1] - a.n(GAME.z)) < 1, `the friend is shown at ${p}`);
  a.c.sai(); hear(b); b.passo(1 / 30); b.passo(1 / 30); assert.deepEqual(seen(), { marks: [], bodies: [] });
});

test('two real engines: after a minute hidden the clock is the one of whoever stayed', () => {
  for (const hour of [12, 17, 23.9]) {
    const [a, b] = [0, 1].map(() => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.vai(30, 20, 0, hour); g.e.jogo_sala(g.j, 1, 7, 1000); g.recado(JSON.stringify({ t: 'ola', i: 1, n: 'A', host: 1, pub: 0, g: [], c: [], vs: [], h: hour, ch: 0, ha: 0 })); g.passo(.05); return g; });
    for (let k = 0; k < 1300; k++) { a.e.jogo_perdoa(a.j); a.passo(.05); } const apart = () => { const d = Math.abs(a.n(GAME.hour) - b.n(GAME.hour)); return Math.min(d, 24 - d); }; assert.ok(apart() > .1, 'the clock did not move: the case proves nothing'); b.e.jogo_catch_up(b.j, 65); assert.ok(apart() < .01, `${apart().toFixed(3)} hours apart, from ${hour}`);
  }
});

const LINE = { seed: 1, ping: 60, loss: 0, jitter: 5, laps: 1 };

test('whoever stands still or sits in a parked car says so less than once a second', async () => {
  const { parkedSends, standingSends } = await CASES.still({ ...LINE, seconds: 9 }); assert.ok(parkedSends < .6, `${parkedSends} a second from a parked car`); assert.ok(standingSends < 1, `${standingSends} a second standing`);
});
test('someone walking and running beside me stays within 25 cm of their path', async () => {
  const { sentPerSecond, p95M, maxM } = await CASES.foot({ ...LINE, seconds: 20 }); assert.ok(sentPerSecond < 4, `${sentPerSecond} messages a second`); assert.ok(p95M < .13 && maxM < .3, `${p95M} m off, and ${maxM} at most`);
});
test('a friend passing at 100 km/h is where I see them', async () => {
  const { topKmh, closeP95M, worstStepM, missing } = await CASES.pass({ ...LINE, seconds: 20 }); assert.ok(topKmh > 90, 'too slow: the case proves nothing'); assert.equal(missing, 0); assert.ok(closeP95M < .45, `${closeP95M} m off`); assert.ok(worstStepM < .12, `jumped ${worstStepM} m in a frame`);
});
test('a shot is heard at once, and a stolen car changes hands at once', async () => {
  const shots = await CASES.shots({ ...LINE, seconds: 5 }); assert.ok(shots.shots > 10, 'too few shots: the case proves nothing'); assert.ok(shots.shotDelayMostMs < 170, `${shots.shotDelayMostMs} ms`);
  const theft = await CASES.theft({ ...LINE, thefts: 2 }); assert.equal(theft.thefts, 2); assert.ok(theft.mostMs < 200, `${theft.mostMs} ms`);
});
test('two drivers against the same parked car do not take it from each other many times a second', async () => {
  const t = new Session(LINE), field = [-512, -593]; await t.open(2); const [a, b] = t.players; for (const p of t.players) { p.g.vai(...field, 0, 15); p.g.e.jogo_rua_vazia(p.g.j); } a.spawn(field[0], field[1], 0); a.join(); b.join(); t.play(1); const parked = a.V(a.mine, VEHICLE.id); a.g.e.jogo_carro(a.g.j); t.play(4);
  a.spawn(field[0], field[1] - 7, 0); b.spawn(field[0], field[1] + 7, Math.PI); assert.ok(a.cars.some(i => a.V(i, VEHICLE.id) === parked), 'the parked car is gone: the case proves nothing'); let claims = 0; const count = m => { if (m.includes('"t":"e"')) for (const c of JSON.parse(m).c) if (c[4] && !c[3]) claims++; };
  for (const p of t.players) { const push = p.g.sai.push; p.g.sai.push = m => { count(m); return push.call(p.g.sai, m); }; } t.play(8, () => { for (const p of t.players) p.key('FORWARD', p.g.n(GAME.speed) < 4); });
  assert.ok(claims > 0, 'nobody pushed it: the case proves nothing'); assert.ok(claims <= 16, `${claims} claims in 8 s`);
});
test('someone from the street who is knocked down near a friend is reported within half a second', async () => {
  const t = new Session(LINE), told = new Map(), delays = []; await t.open(2); const [a, b] = t.players, FALLEN = 4, WALKING = 0; a.g.vai(5, -12, 0); b.g.vai(12, -12, 0); a.join(); b.join(); b.onmessage = m => { for (const v of m.v ?? []) if (v[1] === 'p' && v[6] >= 3 && v[6] < 4 && !told.has(v[0])) told.set(v[0], [t.now, v[2], v[4]]); }; t.play(8);
  const mine = i => !a.A(i, PERSON.simulatedBy) && a.A(i, PERSON.friendNumber) === 0, at = i => [a.A(i, PERSON.x), a.A(i, PERSON.z)], fallen = () => new Map(a.people.filter(i => mine(i) && a.A(i, PERSON.activity) === FALLEN).map(i => [a.A(i, PERSON.id), at(i)]));
  for (let round = 0; round < 8 && delays.length < 2; round++) {
    const i = a.people.find(i => mine(i) && a.A(i, PERSON.activity) === WALKING); if (i === undefined) { t.play(2); continue; } const [x, z] = at(i); a.g.vai(x, z - 1, 0, 15); b.g.vai(x + 4, z, 0, 15); t.play(1); const had = fallen(), fresh = () => [...fallen()].find(([id]) => !had.has(id));
    for (let k = 0; k < 240 && !fresh(); k++) { const q = a.people.find(q => mine(q) && a.A(q, PERSON.activity) !== FALLEN && Math.hypot(at(q)[0] - a.at[0], at(q)[1] - a.at[1]) < 6); if (q !== undefined) { a.aim(...at(q).toSpliced(1, 0, a.A(q, PERSON.y) + 1.2)); a.key('FORWARD', 1); a.key('RUN', 1); a.key('FIRE', k % 24 < 6); } t.frame(); }
    a.release(); const down = fresh(); if (!down) continue; const began = t.now, heard = () => [...told.values()].find(([when, px, pz]) => when >= began && Math.hypot(px - down[1][0], pz - down[1][1]) < 4); for (let k = 0; k < 240 && !heard(); k++) t.frame(); delays.push((heard()?.[0] ?? Infinity) - began); t.play(1);
  }
  assert.ok(delays.length, 'nobody fell: the case proves nothing'); assert.ok(Math.max(...delays) < 500, `${delays.map(Math.round)} ms`);
});
