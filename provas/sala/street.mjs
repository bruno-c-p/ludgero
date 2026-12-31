import { Mundo, carrega, percorre, confere, pessoa, carro, relata, PROTO } from './mundo.mjs';

export const CASES = {
  gente: { n: 2, places: [0, 300, 600], thing: [0, 600], x: { r: 1 } },
  policia: { n: 2, places: [0, 600], thing: [0], x: { r: 1, f: 1 } },
  pega: { n: 2, places: [0, 600], thing: [0], x: { r: 1 }, pega: true },
  trio: { n: 3, places: [0, 600], thing: [0], x: { r: 1 }, times: [1500] },
};
const live = (y, x) => ['r', 'fusca', y, ...Array(15).fill(0), ...(x ? [x] : [])];
const actions = C => m => {
  const A = []; for (let n = 0; n < C.n; n++) {
    if (!m.i(n)) { A.push([`J${n} joins`, q => q.manda(n, { t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0 })]); if (C.n < 3) A.push([`J${n} comes back at 600`, q => q.manda(n, { t: 'oi', v: PROTO, n: 'J', a: 0, h: 9, c: 0, p: [600, 0] })]); continue; }
    const c = m.cli[n], mine = c.viv.get('r') === c.i, known = c.viv.has('r'), has = c.car.has('r'); A.push([`J${n} leaves`, q => q.fecha(n)], [`J${n} hides the tab`, q => q.manda(n, { t: 'fora' })]);
    for (const dt of C.times || [0, 1500]) for (const x of C.places) {
      const say = (label, extra, p = pessoa(x)) => A.push([`${dt ? '1.5 s later, ' : ''}J${n} at ${x}${label}`, q => { q.t += dt; q.manda(n, { t: 'e', ms: 1, p, c: [], ...extra }); }]);
      say('', {}); if (mine) { for (const y of C.thing) say(` reports r at ${y}`, { v: [live(y)] }); say(' drops r', { r: ['r'] }); } else if (known) say(' asks for r', { q: ['r'] }); else if (!has) for (const y of C.thing) say(` creates r at ${y}`, { v: [live(y, C.x)] });
      if (known && C.pega && !dt) say(' gets into r', { c: [carro('r', 1, 1)] }, pessoa(x, 'r'));
    }
    if (has) A.push([`J${n} deletes r`, q => q.manda(n, { t: 'x', id: 'r' })]);
  } return A;
};
export const run = async (caseName, mutation, opts) => { const { Sala } = await carrega(mutation), C = CASES[caseName]; return percorre(new Mundo(Sala, C.n, false, Math.min(...C.times ?? [0])), actions(C), confere, opts); };
if (import.meta.main) {
  const caseName = process.argv[2] || 'gente', r = await run(caseName), police = caseName === 'policia'; for (const [f, c] of r.quebras) console.log(`# ${f}: ${c.join(' > ')}`);
  relata([[`S-RUA-${caseName.toUpperCase()}`, r.quebras.size ? 'REFUTED' : r.completo ? 'PROVED' : 'OPEN', police ? 'REFUTED' : 'PROVED', `each street thing has a single, present owner, and the room knows exactly who knows it (${r.estados} states and ${r.passos} steps of the real room${r.completo ? '' : ', INCOMPLETE'})`]]);
}
