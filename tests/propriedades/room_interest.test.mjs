import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreSala, importa, paraTodo } from './base.mjs';
const { NEAR, MIDDLE, FAR_GAP, MAX_JOGADORES } = await importa('servidor/src/sala.js');

const START = 1.79e12, HIDE = { t: 'fora' };
const person = (x, car = 0) => [x, 1, 0, 0, car ? 'sit' : 'walk', 0, 0, 0, car, 0];
const car = (id, x, drives = 0, takes = 0) => [id, 'gol', 1, drives, takes, x, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const walker = (id, x, details) => [id, 'p', x, 1, 0, 0, 0, 1, ...(details ? [{ r: 7, k: 0 }] : [])];
const state = (p, c = [], more = {}) => ({ t: 'e', ms: 5000, p, c, ...more });
const states = (j, from) => j.msgs.filter(m => m.t === 'e' && m.i === from.i);
async function room(places) {
  const clock = { t: START }, { sala, entra } = await abreSala(() => clock.t), J = places.map((_, n) => entra('J' + n));
  J.forEach((j, n) => j.diz(state(person(places[n]), [], { j: 1 }))); clock.t += 5000; for (const j of J) j.msgs.length = 0; return { clock, sala, entra, J };
}

test('a full room: whoever is near hears every update, the middle about five a second, and the rest one a second', async () => {
  const places = Array.from({ length: MAX_JOGADORES }, (_, n) => n < 10 ? n * 10 : n < 20 ? NEAR + 100 + n * 10 : MIDDLE + 200 + n * 50), { clock, J } = await room(places), [driver] = J;
  for (let n = 0; n < 300; n++) { clock.t += 1000 / 15; driver.diz(state(person(n / 30))); }
  J.forEach((j, n) => { if (!n) return; const heard = states(j, driver).length; if (n < 10) assert.equal(heard, 300); else if (n < 20) assert.ok(heard >= 70 && heard <= 100, `${heard} in the middle`); else assert.ok(heard >= 18 && heard <= 22, `${heard} far away`); });
});

test('a car near me whose owner is far away arrives at full rate', async () => {
  const { clock, J: [me, owner] } = await room([0, NEAR + 100]);
  owner.diz(state(person(NEAR + 100), [], { v: [[...walker('s1-1', 20), { r: 7, k: 1, f: 1 }]] })); me.diz(state(person(0))); clock.t += 1000; me.diz(state(person(0))); me.msgs.length = 0;
  for (let n = 0; n < 20; n++) { clock.t += 66; owner.diz(state(person(NEAR + 100), [], { v: [walker('s1-1', 20 + n, 0)] })); } assert.equal(states(me, owner).filter(m => m.v?.length).length, 20);
});

test('what cannot be repeated reaches the other end of the map at once', async () => {
  const { clock, J: [host, friend, far] } = await room([0, 5, 5000]); host.diz(state(person(0), [car('s1-1', 1, 0, 1), car('s1-2', 2, 0, 1)])); friend.diz(state(person(1))); far.msgs.length = 0; clock.t += 10;
  const hear = t => { const l = far.msgs.splice(0); assert.ok(l.some(m => m.t === t), `${t} did not arrive: ${JSON.stringify(l)}`); return l.find(m => m.t === t); };
  friend.diz(state(person(1, 's1-1'), [car('s1-1', 1, 1, 1)])); assert.deepEqual(hear('e').c.map(c => [c[0], c[3]]), [['s1-1', 1]]);
  friend.diz({ t: 'k', por: 0 }); hear('k'); host.diz({ t: 'm', h: 3, c: 1 }); hear('m'); friend.diz({ t: 'b', id: 's1-1' }); hear('b'); host.diz({ t: 'x', id: 's1-2' }); hear('x'); host.diz({ t: 'tira', i: friend.i }); hear('tchau');
});

test('a player who leaves or hides right after moving is not left behind for whoever is far', async () => {
  for (const end of ['leave', 'hide']) {
    const { clock, J: [me, friend, far] } = await room([0, 5, 3000]); friend.diz(state(person(5, 's1-1'), [car('s1-1', 5, 1, 1)])); clock.t += 66; friend.diz(state(person(30, 's1-1'), [car('s1-1', 30, 1)])); far.msgs.length = 0; const { i } = friend;
    if (end === 'hide') friend.diz(HIDE); else friend.sai(); assert.equal(states(far, { i }).at(-1)?.c[0][5], 30, end); assert.ok(me.i);
  }
});

test('what the room held back arrives even if whoever sent it goes quiet', async () => {
  for (const other of [true, false]) {
    const { clock, J: [me, friend, third] } = await room([0, NEAR + 200, 5]); friend.diz(state(person(NEAR + 201))); clock.t += 20; friend.diz(state(person(NEAR + 230))); assert.notEqual(states(me, friend).at(-1)?.p[0], NEAR + 230, 'it was not held back: the case proves nothing');
    if (other) { clock.t += 250; third.diz(state(person(5))); } else await new Promise(ok => setTimeout(ok, 300)); assert.equal(states(me, friend).at(-1).p[0], NEAR + 230, other ? 'when someone else speaks' : 'in a silent room');
  }
});

class Screen {
  constructor(me) { this.me = me; this.friends = new Map(); this.cars = new Map(); this.street = new Map(); this.taken = new Set(); }
  hear(m) {
    if (m.t === 'e') {
      for (const c of m.c) { this.cars.set(c[0], [m.i, c[5]]); this.street.delete(c[0]); }
      for (const v of m.v ?? []) { assert.ok(this.street.has(v[0]) || typeof v.at(-1) === 'object', 'a summary of something this player does not know'); this.street.set(v[0], [m.i, v[2]]); }
      for (const id of m.r ?? []) this.street.delete(id); if (m.p) this.friends.set(m.i, m.p);
    }
    if (m.t === 'vs') for (const [owner, v] of m.vs) this.street.set(v[0], [owner, v[2]]);
    if (m.t === 'dono') for (const id of m.ids) { assert.ok(this.street.has(id), 'a new owner for something this player does not know'); this.street.get(id)[0] = m.i; if (m.i === this.me) this.taken.add(id); }
    if (m.t === 'some') for (const id of m.ids) if (this.street.get(id)?.[0] !== this.me) this.street.delete(id);
    if (m.t === 'n') this.cars.set(m.id, [m.c[21], m.c[5]]); if (m.t === 'teu') this.cars.set(m.id, [this.me, this.cars.get(m.id)?.[1]]); if (m.t === 'x') this.cars.delete(m.id);
  }
}

test('any driving, parking, taking and walking across the map: a second later everyone sees what the room has', () => paraTodo(300, s => s.lista(1, 60, s => ({ who: s.inteiro(0, 4), what: s.um(['walk', 'drive', 'drive', 'park', 'street', 'street', 'drop', 'cross', 'hide']), step: s.inteiro(-15, 15), id: s.inteiro(1, 3), wait: s.um([0, 40, 66, 66, 250, 1000]) })), async steps => {
  const at = [0, 10, 300, 600, 3000], { clock, sala, J } = await room(at), screens = J.map(j => new Screen(j.i)), hidden = new Set(), listen = () => J.forEach((j, n) => { for (const m of j.msgs.splice(0)) screens[n].hear(m); });
  const say = (n, m) => { const again = [...screens[n].taken].filter(id => screens[n].street.get(id)?.[0] === J[n].i && !m.v?.some(v => v[0] === id) && !m.r?.includes(id)).map(id => walker(id, screens[n].street.get(id)[1], 1)); screens[n].taken.clear(); if (again.length) m.v = [...m.v ?? [], ...again]; for (const c of m.c) screens[n].cars.set(c[0], [J[n].i, c[5]]); for (const v of m.v ?? []) screens[n].street.set(v[0], [J[n].i, v[2]]); for (const id of m.r ?? []) screens[n].street.delete(id); J[n].diz(m); hidden.delete(n); listen(); };
  for (const { who, what, step, id, wait } of steps) {
    clock.t += wait; const mine = J[who].i, shared = `s${who + 1}-${id}`, walkerId = `s${who + 1}-${id + 10}`, known = screens[who].street.get(walkerId); if (what === 'hide') { J[who].diz(HIDE); hidden.add(who); listen(); continue; } at[who] += step;
    const taken = sala.carros.get(shared), free = !taken || Math.abs(taken.c[5] - at[who]) <= 35 && (!taken.mot || taken.mot === mine), sit = what === 'drive' && free, c = sit || what === 'park' && free ? [car(shared, at[who], +sit, +(taken?.dono !== mine))] : [];
    const more = what === 'cross' ? { j: 1 } : what === 'street' && (!known && !sala.vivos.has(walkerId) || known?.[0] === mine) ? { v: [walker(walkerId, at[who] + step, !known)] } : what === 'drop' && known?.[0] === mine ? { r: [walkerId] } : {}; if (what === 'cross') at[who] = [0, 300, 600, 3000][id];
    say(who, state(person(at[who], sit ? shared : 0), c, more));
  }
  for (let round = 0; round < 2; round++) { clock.t += FAR_GAP + 100; J.forEach((_, n) => say(n, state(person(at[n])))); }
  J.forEach((j, n) => {
    for (const w of J) if (w !== j) assert.equal(screens[n].friends.get(w.i)?.[0], w.ws.deserializeAttachment().p[0], `J${n} sees another player in the wrong place`);
    assert.deepEqual([...screens[n].cars].sort(), [...sala.carros].map(([i, k]) => [i, [k.dono, k.c[5]]]).sort(), `J${n} sees other cars`);
    assert.deepEqual([...screens[n].street].sort(), [...sala.vivos].filter(([, k]) => k.sabe.has(j.i)).map(([i, k]) => [i, [k.dono, k.v[2]]]).sort(), `J${n} sees another street`);
  });
}));
