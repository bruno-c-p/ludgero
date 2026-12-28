// Carros e jogadores: três jogadores, dois carros, toda ordem de entrar, sair, dirigir, tomar, largar, ir de carona e apagar.
import { Mundo, carrega, percorre, confere, pessoa, carro, relata } from './mundo.mjs';

const e = (p, ...c) => ({ t: 'e', ms: 1, p, c });
export const acoes = (m, grande) => {
  const A = []; for (let n = 0; n < m.soq.length; n++) {
    if (m.soq[n].rs === 2) { A.push([`a conexão de J${n} termina de fechar`, q => q.fecha(n)]); continue; }
    if (!m.i(n)) { A.push([`J${n} entra`, q => q.manda(n, { t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0 })]); continue; }
    if (grande) A.push([`J${n} manda mais de 200 mil letras`, q => q.manda(n, 'x'.repeat(200001))]);
    A.push([`J${n} sai`, q => q.fecha(n)], [`J${n} anda a pé`, q => q.manda(n, e(pessoa(0)))]);
    for (const id of ['a', 'b']) {
      const meu = m.cli[n].car.get(id) === m.i(n);
      for (const toma of [0, 1]) { A.push([`J${n} dirige ${id}${toma ? ' e pede' : ''}`, q => q.manda(n, e(pessoa(0, id), carro(id, 1, toma)))]); if (toma || meu) A.push([`J${n} ${toma ? 'pega' : 'conta'} ${id} parado`, q => q.manda(n, e(pessoa(0), carro(id, 0, toma)))]); }
      A.push([`J${n} vai de carona em ${id}`, q => q.manda(n, e(pessoa(0, id, 1)))], [`J${n} apaga ${id}`, q => q.manda(n, { t: 'x', id })]);
    }
    A.push([`J${n} diz que dirige os dois`, q => q.manda(n, e(pessoa(0, 'a'), carro('a', 1, 1), carro('b', 1, 1)))]);
  } return A;
};

export const roda = async (defeito, op, grande) => { const { Sala } = await carrega(defeito); return percorre(new Mundo(Sala, 3, true), m => acoes(m, grande), grande ? () => [] : confere, op); };
if (import.meta.main) {
  const r = await roda(), g = await roda(null, { para: true, segundos: 20 }, true), n = `${r.estados} estados e ${r.passos} passos da sala de verdade, três jogadores e dois carros`;
  for (const [f, c] of [...r.quebras, ...g.quebras]) console.log(`# ${f}: ${c.join(' > ')}`);
  relata([['S-CARROS', !r.quebras.size && r.completo ? 'PROVED' : r.quebras.size ? 'REFUTED' : 'OPEN', 'PROVED', `cada carro tem no máximo um motorista, que é o dono e está na sala, e todos concordam de quem ele é (${n})`],
    ['S-FECHANDO', g.quebras.size ? 'LATENT' : 'PROVED', 'LATENT', 'o número de um jogador só volta a ser usado depois que tudo dele saiu']]);
}
