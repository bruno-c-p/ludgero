import { Mundo, carrega, percorre, confere, pessoa, carro, relata, PROTO } from './mundo.mjs';

const e = (p, ...c) => ({ t: 'e', ms: 1, p, c });
export const actions = (m, big) => {
  const A = []; for (let n = 0; n < m.soq.length; n++) {
    if (m.soq[n].rs === 2) { A.push([`the connection of J${n} finishes closing`, q => q.fecha(n)]); continue; }
    if (!m.i(n)) { A.push([`J${n} joins`, q => q.manda(n, { t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0 })]); continue; }
    if (big) A.push([`J${n} sends more than 200 thousand letters`, q => q.manda(n, 'x'.repeat(200001))]);
    A.push([`J${n} leaves`, q => q.fecha(n)], [`J${n} walks`, q => q.manda(n, e(pessoa(0)))]);
    for (const id of ['a', 'b']) {
      const mine = m.cli[n].car.get(id) === m.i(n);
      for (const takes of [0, 1]) { A.push([`J${n} drives ${id}${takes ? ' and asks' : ''}`, q => q.manda(n, e(pessoa(0, id), carro(id, 1, takes)))]); if (takes || mine) A.push([`J${n} ${takes ? 'takes' : 'reports'} ${id} parked`, q => q.manda(n, e(pessoa(0), carro(id, 0, takes)))]); }
      A.push([`J${n} rides along in ${id}`, q => q.manda(n, e(pessoa(0, id, 1)))], [`J${n} deletes ${id}`, q => q.manda(n, { t: 'x', id })]);
    }
    A.push([`J${n} says they drive both`, q => q.manda(n, e(pessoa(0, 'a'), carro('a', 1, 1), carro('b', 1, 1)))]);
  } return A;
};

export const run = async (mutation, opts, big) => { const { Sala } = await carrega(mutation); return percorre(new Mundo(Sala, 3, true), m => actions(m, big), big ? () => [] : confere, opts); };
if (import.meta.main) {
  const r = await run(), g = await run(null, { para: true, segundos: 20 }, true), n = `${r.estados} states and ${r.passos} steps of the real room, three players and two cars`;
  for (const [f, c] of [...r.quebras, ...g.quebras]) console.log(`# ${f}: ${c.join(' > ')}`);
  relata([['S-CARROS', !r.quebras.size && r.completo ? 'PROVED' : r.quebras.size ? 'REFUTED' : 'OPEN', 'PROVED', `each car has at most one driver, who is its owner and is in the room, and everyone agrees whose it is (${n})`],
    ['S-FECHANDO', g.quebras.size ? 'LATENT' : 'PROVED', 'LATENT', "a player's number is only reused after everything of theirs has left"]]);
}
