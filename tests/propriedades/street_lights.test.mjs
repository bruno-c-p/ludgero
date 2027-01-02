import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, paraTodo } from './base.mjs';

const PLACES = [[41, -28], [60, -85], [-42, -140], [200, -60]];
test('the map of street lights follows a camera whose position is not a number, and the game goes on', () => paraTodo(3, s => ({ place: s.um(PLACES), hour: s.um([15, 22, 3]), lost: s.um([[NaN, NaN], [0, NaN]]), settle: s.inteiro(1, 40) }), ({ place, hour, lost, settle }) => {
  const g = abreJogo({ peso: 4 }); g.e.jogo_estado(g.j, 1); g.passo(); g.vai(...place, 0, hour); for (let i = 0; i < settle; i++) g.passo(1 / 30);
  g.e.jogo_vai(g.j, place[0] + lost[0], place[1] + lost[1], 0, hour); for (let i = 0; i < 90; i++) g.passo(1 / 30);
  assert.equal(g.n(GAME.phase), 3, 'the game left play');
}));
