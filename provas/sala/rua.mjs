// Cidade viva: quem simula, quem conhece e quem recebe cada coisa da rua. Uso: node rua.mjs [gente|policia|pega|trio]
import { Mundo, carrega, percorre, confere, pessoa, carro, relata } from './mundo.mjs';

export const CASOS = {
  gente: { n: 2, lugares: [0, 300, 600], coisa: [0, 600], x: { r: 1 } },
  policia: { n: 2, lugares: [0, 600], coisa: [0], x: { r: 1, f: 1 } },
  pega: { n: 2, lugares: [0, 600], coisa: [0], x: { r: 1 }, pega: true },
  trio: { n: 3, lugares: [0, 600], coisa: [0], x: { r: 1 }, tempos: [1500] },
};
// carro da rua, para poder virar carro de jogador
const vivo = (y, x) => ['r', 'fusca', y, ...Array(15).fill(0), ...(x ? [x] : [])];
const acoes = C => m => {
  const A = []; for (let n = 0; n < C.n; n++) {
    if (!m.i(n)) { A.push([`J${n} entra`, q => q.manda(n, { t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0 })]); if (C.n < 3) A.push([`J${n} volta em 600`, q => q.manda(n, { t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0, p: [600, 0] })]); continue; }
    const c = m.cli[n], meu = c.viv.get('r') === c.i, sei = c.viv.has('r'), tem = c.car.has('r'); A.push([`J${n} sai`, q => q.fecha(n)], [`J${n} esconde a aba`, q => q.manda(n, { t: 'fora' })]);
    for (const dt of C.tempos || [0, 1500]) for (const x of C.lugares) {
      const diz = (nome, mais, p = pessoa(x)) => A.push([`${dt ? '1,5 s depois, ' : ''}J${n} em ${x}${nome}`, q => { q.t += dt; q.manda(n, { t: 'e', ms: 1, p, c: [], ...mais }); }]);
      diz('', {}); if (meu) { for (const y of C.coisa) diz(` conta r em ${y}`, { v: [vivo(y)] }); diz(' tira r', { r: ['r'] }); } else if (sei) diz(' pede r', { q: ['r'] }); else if (!tem) for (const y of C.coisa) diz(` cria r em ${y}`, { v: [vivo(y, C.x)] });
      if (sei && C.pega && !dt) diz(' entra em r', { c: [carro('r', 1, 1)] }, pessoa(x, 'r'));
    }
    if (tem) A.push([`J${n} apaga r`, q => q.manda(n, { t: 'x', id: 'r' })]);
  } return A;
};
export const roda = async (caso, defeito, op) => { const { Sala } = await carrega(defeito), C = CASOS[caso]; return percorre(new Mundo(Sala, C.n), acoes(C), confere, op); };
if (import.meta.main) {
  const caso = process.argv[2] || 'gente', r = await roda(caso), policia = caso === 'policia'; for (const [f, c] of r.quebras) console.log(`# ${f}: ${c.join(' > ')}`);
  relata([[`S-RUA-${caso.toUpperCase()}`, r.quebras.size ? 'REFUTED' : r.completo ? 'PROVED' : 'OPEN', policia ? 'REFUTED' : 'PROVED', `cada coisa da rua tem um dono só, presente, e a sala sabe certo quem a conhece (${r.estados} estados e ${r.passos} passos da sala de verdade${r.completo ? '' : ', INCOMPLETO'})`]]);
}
