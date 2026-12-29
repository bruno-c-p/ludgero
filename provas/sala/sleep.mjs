// Room sleep: Cloudflare discards the memory and keeps the connections, their attachments and the database. Whoever was driving has to wake up driving the same car.
import { Mundo, carrega, percorre, confere, pessoa, carro, relata, PROTO } from './mundo.mjs';
const e = (p, ...c) => ({ t: 'e', ms: 1, p, c });
const snapshot = m => JSON.stringify([...m.sala.carros].map(([id, k]) => [id, k.mot, k.c[3], k.c[5]]).sort());
const actions = m => {
  const A = []; let n = 0; for (; n < 2; n++) { const me = n;
    if (!m.i(me)) { A.push([`J${me} joins`, q => q.manda(me, { t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0 })]); continue; }
    A.push([`J${me} leaves`, q => q.fecha(me)], [`J${me} walks`, q => q.manda(me, e(pessoa(0)))], [`J${me} deletes a`, q => q.manda(me, { t: 'x', id: 'a' })]);
    for (const x of [5, 9]) A.push([`J${me} drives a at ${x}`, q => q.manda(me, e(pessoa(0, 'a'), carro('a', 1, 1, x)))], [`J${me} parks a at ${x}`, q => q.manda(me, e(pessoa(0), carro('a', 0, 1, x)))], [`J${me} pushes a at ${x}`, q => { const c = carro('a', 0, 1, x); c[11] = 5; q.manda(me, e(pessoa(0), c)); }]);
    A.push([`J${me} rides along in a`, q => q.manda(me, e(pessoa(0, 'a', 1)))]);
  }
  if (m.soq.some((_, k) => m.i(k))) {
    A.push(['everyone hides the tab and the room sleeps', q => { for (let k = 0; k < 2; k++) if (q.i(k)) q.manda(k, { t: 'fora' }); const f = snapshot(q); q.dorme(); if (snapshot(q) !== f) q.sleepError = `the room woke up with other cars: ${f} became ${snapshot(q)}`; }]);
    A.push(['the room sleeps without warning', q => { const f = [...q.sala.carros].map(([i, k]) => i + k.mot).sort().join(); q.dorme(); if ([...q.sala.carros].map(([i, k]) => i + k.mot).sort().join() !== f) q.sleepError = 'the room lost a car or a driver while sleeping without warning'; }]);
  } return A;
};
const rule = (m, before) => [...(m.sleepError ? [m.sleepError] : []), ...confere(m, before).filter(f => f !== 'o jogador erra de quem é o carro')];
export const run = async (mutation, opts) => { const { Sala } = await carrega(mutation); return percorre(new Mundo(Sala, 2, true), actions, rule, opts); };
if (import.meta.main) { const r = await run(); for (const [f, c] of r.quebras) console.log(`# ${f}: ${c.join(' > ')}`); relata([['S-SONO', r.quebras.size ? 'REFUTED' : r.completo ? 'PROVED' : 'OPEN', 'PROVED', `the room wakes up with the same cars, in the same place and with the same driver (${r.estados} states, ${r.passos} steps, two players and one car)`]]); }
