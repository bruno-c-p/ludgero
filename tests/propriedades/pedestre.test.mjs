import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, paraTodo } from './base.mjs'; import { A, g, lugar, noJogo } from './cidade.mjs';

const PAPEL = 1, CAIDO = 4, ADRO = [15, 1];
let regua;
const confere = async (vezes, gera) => {
  let medidos = 0, noAlto = 0;
  await paraTodo(vezes, s => ({ p: gera(s) }), noJogo((_, { p: [x, z] }) => {
    regua ??= abreJogo(); g.vai(x, z); regua.vai(x, z);
    for (let t = 0; t < 600; t++) {
      g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, .05); if (t % 10) continue;
      for (let i = 0; i < g.n(GAME.personCount); i++) {
        if (A(i, PERSON.activity) === PAPEL || A(i, PERSON.activity) === CAIDO) continue;
        const px = A(i, PERSON.x), pz = A(i, PERSON.z); regua.e.jogo_vai(regua.j, px, pz, 0, 15); const piso = regua.n(GAME.y), d = piso - A(i, PERSON.y);
        medidos++; if (piso > regua.e.jogo_altura(regua.j, px, pz) + .3 && Math.hypot(px - ADRO[0], pz - ADRO[1]) < 16) noAlto++;
        assert.ok(d < .25, `aos ${t / 20} s há alguém ${d.toFixed(2)} m abaixo do piso em ${px.toFixed(1)}, ${pz.toFixed(1)}, a ${Math.hypot(px - x, pz - z).toFixed(0)} m de quem joga`);
      }
    }
  }));
  return { medidos, noAlto };
};

test('quem vai e vem da igreja pisa na escada e no adro, com quem joga perto ou longe', async () => {
  const { noAlto } = await confere(8, s => { const a = s.entre(0, 2 * Math.PI), r = s.um([4, 40, 90, 120]); return [ADRO[0] + Math.sin(a) * r, ADRO[1] + Math.cos(a) * r]; });
  if (!process.env.SEMENTE) assert.ok(noAlto, 'ninguém passou pela escada: o caso não prova nada');
});

test('ninguém anda por baixo do piso nem por dentro de muro nas ruas do centro', async () => {
  const { medidos } = await confere(8, s => lugar(s).slice(0, 2));
  if (!process.env.SEMENTE) assert.ok(medidos > 1000, 'quase ninguém na rua: o caso não prova nada');
});
