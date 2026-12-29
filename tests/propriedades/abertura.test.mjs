import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, paraTodo } from './base.mjs';

const NUMEROS = [3, 4, 5, 6, 14, 15, 16, 17, 18, 19, 30, 32, 40, 43, 44, 47, 70, 71, 72], DO_CARRO = [0, 1, 2, 3, 4, 5, 11, 14, 17, 22], DA_PESSOA = [0, 1, 2, 3, 4, 5, 6, 11, 14, 15, 16];
const mundo = g => Object.fromEntries([...NUMEROS.map(k => [`número ${k}`, g.n(k)]),
  ...Array.from({ length: g.n(14) }, (_, i) => DO_CARRO.map(k => [`carro ${i}, dado ${k}`, g.e.jogo_veiculo(g.j, i, k)])).flat(), ...Array.from({ length: g.n(18) }, (_, i) => DA_PESSOA.map(k => [`pessoa ${i}, dado ${k}`, g.e.jogo_alguem(g.j, i, k)])).flat()]);

test('o que acontece depois de abrir não depende de quantos quadros a abertura levou', () => paraTodo(5, s => ({ data: s.inteiro(1.7e9, 1.9e9), demoras: [s.inteiro(0, 12), s.inteiro(13, 400)], quadros: s.inteiro(30, 240) }), ({ data, demoras, quadros }) => {
  const [curta, longa] = demoras.map(demora => { const g = abreJogo({ data, demora }); g.e.jogo_estado(g.j, 1); const pe = Math.min(...Array.from({ length: 40 }, (_, k) => g.e.jogo_alguem(g.j, k, 121))) - g.n(47); assert.ok(pe > -.06, `o jogador aparece ${(-pe * 100).toFixed(0)} cm enterrado`); const abriu = mundo(g); for (let i = 0; i < quadros; i++) g.passo(); return { abriu, depois: mundo(g) }; });
  assert.ok(curta.abriu['número 14'] > 20 && curta.abriu['número 18'] > 10, 'a rua abriu vazia: o caso não prova nada');
  assert.deepEqual(longa.abriu, curta.abriu, 'no instante em que o jogo libera'); assert.deepEqual(longa.depois, curta.depois, `${quadros} quadros depois`);
}));
