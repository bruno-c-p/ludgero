import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { abre, anda, g, LOJA, toca } from './cidade.mjs';

const KIOSK = [-9.7, -78.6], START = 400, QUIT = 401, NOTICE = 10, COUNTER = 12, CARD = 14, BANNER = 15;
const seen = new Set(), money = () => g.n(GAME.money), active = () => g.n(GAME.deliveryActive) === 1, card = () => g.textos[CARD].split('|');
const run = frames => { for (let i = 0; i < frames; i++) { anda(1); for (const k of [NOTICE, BANNER]) if (g.textos[k]) seen.add(g.textos[k]); } };
const saw = part => [...seen].some(t => t.includes(part));
const open = ([x, z]) => { g.vai(x, z); run(30); toca(17); run(3); };
const choose = (at, code) => { open(at); g.e.jogo_escolhe(g.j, code); run(4); };
const start = () => { seen.clear(); choose(KIOSK, START); assert.ok(active(), 'the mission did not start'); };
const deliver = () => {
  const [cargo] = card(), x = g.n(GAME.deliveryX), z = g.n(GAME.deliveryZ);
  g.vai(x + 1.2, z); for (let i = 0; i < 150 && active() && card()[0] === cargo; i++) run(1);
  assert.ok(!active() || card()[0] !== cargo, `nobody took "${cargo}" at ${x}, ${z}: the player stands ${g.n(GAME.deliveryDistance).toFixed(1)} m away, customer ${g.n(GAME.customerWaiting)}`);
};
const finish = () => { const stops = []; for (let i = 0; i < 3; i++) { stops.push([card()[1], card()[6]]); deliver(); } run(12 * 30); return stops; };

abre();

test('the mission goes through three landmarks, pays once, and a repeat pays nothing', () => {
  const before = money(), done = g.n(GAME.deliveriesDone); start(); assert.ok(saw('A Cuca e o Sino'), 'no title');
  assert.deepEqual(finish(), [['Museu da Colonização', 'Parada 1 de 3'], ['Estádio Reinaldão', 'Parada 2 de 3'], ['Igreja Matriz', 'Parada 3 de 3']]);
  assert.ok(!active() && saw('MISSÃO CUMPRIDA') && saw('Inteirinha'), [...seen].join('\n')); assert.equal(money(), before + 150); assert.equal(g.n(GAME.deliveriesDone), done, 'a mission stop counted as a restaurant delivery');
  start(); finish(); assert.ok(saw('Desta vez o pagamento é em cuca')); assert.equal(money(), before + 150, 'the repeat paid again');
});

test('running out of time loses the mission, points back to the kiosk, and allows another try', () => {
  const before = money(); start(); const seconds = g.n(GAME.deliveryTimeLeft); assert.ok(seconds > 60 && seconds < 400, `${seconds} s for the first stop`);
  g.vai(900, 900); for (let i = 0; i < seconds * 10 + 60 && active(); i++) { anda(1, .1); if (g.textos[BANNER]) seen.add(g.textos[BANNER]); }
  run(60); assert.ok(!active() && saw('MISSÃO PERDIDA')); assert.equal(money(), before); assert.ok(g.n(GAME.routePointCount) > 1, 'no route back to the kiosk');
  open(KIOSK); assert.match(g.textos[COUNTER], /Tentar de novo/); g.e.jogo_escolhe(g.j, START); run(4); assert.ok(active()); assert.equal(card()[6], 'Parada 1 de 3'); choose(KIOSK, QUIT); assert.ok(!active());
});

test('restaurants work before and after the mission, and only one job runs at a time', () => {
  choose(LOJA(), 200); assert.ok(active()); assert.equal(card()[6], ''); const dish = card()[0];
  choose(KIOSK, START); assert.equal(card()[0], dish, 'the mission replaced the delivery'); choose(LOJA(), 201); assert.ok(!active());
  start(); open(LOJA()); assert.doesNotMatch(g.textos[COUNTER], /entrega|pedido/i); choose(KIOSK, QUIT); assert.ok(!active(), 'quitting left the order behind');
  choose(LOJA(), 200); assert.ok(active(), 'no restaurant delivery after the mission'); choose(LOJA(), 201);
});
