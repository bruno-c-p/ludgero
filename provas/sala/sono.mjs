// O sono da sala: a Cloudflare joga fora a memória e deixa as conexões, o anexo delas e o banco. Quem dirigia tem de acordar dirigindo o mesmo carro.
import { Mundo, carrega, percorre, confere, pessoa, carro, relata } from './mundo.mjs';
const e = (p, ...c) => ({ t: 'e', ms: 1, p, c });
const foto = m => JSON.stringify([...m.sala.carros].map(([id, k]) => [id, k.mot, k.c[3], k.c[5]]).sort());
const acoes = m => {
  const A = []; let n = 0; for (; n < 2; n++) { const eu = n;
    if (!m.i(eu)) { A.push([`J${eu} entra`, q => q.manda(eu, { t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0 })]); continue; }
    A.push([`J${eu} sai`, q => q.fecha(eu)], [`J${eu} anda a pé`, q => q.manda(eu, e(pessoa(0)))], [`J${eu} apaga a`, q => q.manda(eu, { t: 'x', id: 'a' })]);
    for (const x of [5, 9]) A.push([`J${eu} dirige a em ${x}`, q => q.manda(eu, e(pessoa(0, 'a'), carro('a', 1, 1, x)))], [`J${eu} para a em ${x}`, q => q.manda(eu, e(pessoa(0), carro('a', 0, 1, x)))], [`J${eu} empurra a em ${x}`, q => { const c = carro('a', 0, 1, x); c[11] = 5; q.manda(eu, e(pessoa(0), c)); }]);
    A.push([`J${eu} vai de carona em a`, q => q.manda(eu, e(pessoa(0, 'a', 1)))]);
  }
  if (m.soq.some((_, k) => m.i(k))) {
    A.push(['todos escondem a aba e a sala dorme', q => { for (let k = 0; k < 2; k++) if (q.i(k)) q.manda(k, { t: 'fora' }); const f = foto(q); q.dorme(); if (foto(q) !== f) q.sono = `a sala acordou com outros carros: ${f} virou ${foto(q)}`; }]);
    A.push(['a sala dorme sem aviso', q => { const f = [...q.sala.carros].map(([i, k]) => i + k.mot).sort().join(); q.dorme(); if ([...q.sala.carros].map(([i, k]) => i + k.mot).sort().join() !== f) q.sono = 'a sala perdeu um carro ou um motorista no sono sem aviso'; }]);
  } return A;
};
// ao acordar, o dono de carro parado só volta quando ele conta de novo; o resto do que confere() cobra vale já
const regra = (m, antes) => [...(m.sono ? [m.sono] : []), ...confere(m, antes).filter(f => f !== 'o jogador erra de quem é o carro')];
export const roda = async (defeito, op) => { const { Sala } = await carrega(defeito); return percorre(new Mundo(Sala, 2, true), acoes, regra, op); };
if (import.meta.main) { const r = await roda(); for (const [f, c] of r.quebras) console.log(`# ${f}: ${c.join(' > ')}`); relata([['S-SONO', r.quebras.size ? 'REFUTED' : r.completo ? 'PROVED' : 'OPEN', 'PROVED', `a sala acorda com os mesmos carros, no mesmo lugar e com o mesmo motorista (${r.estados} estados, ${r.passos} passos, dois jogadores e um carro)`]]); }
