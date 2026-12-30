import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { abre, anda, g, LOJA, tameCow, toca, walkHome } from './cidade.mjs';

const KIOSK = [-9.7, -78.6], START = 400, QUIT = 401, START_COW = 402, NOTICE = 10, COUNTER = 12, CARD = 14, BANNER = 15;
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
  run(6 * 30); assert.ok(saw('Tenho outro serviço pra ti'), 'nothing points to the next mission');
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

const HIDEOUT = [452, -446], waitCard = start => { for (let i = 0; i < 300 && !card()[0].startsWith(start); i++) run(1); assert.ok(card()[0].startsWith(start), `the card says "${card()[0]}"`); };
const unlock = () => g.e.jogo_mission_rewarded(g.j, 0);
const findCow = () => { unlock(); seen.clear(); choose(KIOSK, START_COW); assert.ok(active(), 'the second mission did not start'); g.vai(g.n(GAME.deliveryX) + 1.2, g.n(GAME.deliveryZ)); waitCard('Procura'); };
const calm = () => g.n(GAME.deliveryCondition);

test('the first mission opens the second, on the next morning, with no clock running', () => {
  unlock(); open(KIOSK); assert.match(g.textos[COUNTER].split('\n')[1], /Missão: A Fuga da Mimosa/, 'the new mission is not the first option'); toca(17); choose(KIOSK, START_COW); assert.ok(Math.abs(g.n(GAME.hour) - 7.5) < .5, `it starts at ${g.n(GAME.hour)}`); choose(KIOSK, QUIT);
  findCow(); assert.equal(card()[2], ''); assert.equal(card()[6], 'Parte 2 de 3'); choose(KIOSK, QUIT); assert.ok(!active());
});

test('from the drone the cow is found from above, and a drone too close scares her', () => {
  findCow(); g.vai(HIDEOUT[0] - 60, HIDEOUT[1]); run(20); assert.ok(card()[0].startsWith('Procura'), 'found from 60 m away on foot');
  const fly = (dx, seconds) => { for (let i = 0; i < seconds * 30; i++) { const c = tameCow(), x = g.n(GAME.droneX), z = g.n(GAME.droneZ), a = Math.atan2(c.x + dx - x, c.z - z) - Math.atan2(x - g.n(GAME.cameraX), z - g.n(GAME.cameraZ)); g.e.jogo_olha(g.j, -Math.atan2(Math.sin(a), Math.cos(a)) * .2, 0); g.e.jogo_anda(g.j, 0, Math.hypot(c.x + dx - x, c.z - z) > 3 ? .8 : 0); run(1); } g.e.jogo_anda(g.j, 0, 0); };
  toca(14); run(70); assert.equal(g.n(GAME.droneState), 2, 'the drone did not take off'); g.e.jogo_tecla(g.j, 5, 1); run(100); g.e.jogo_tecla(g.j, 5, 0); fly(-14, 8); waitCard('Traz'); assert.equal(calm(), 1, 'she was scared from far above');
  g.e.jogo_tecla(g.j, 15, 1); fly(0, 8); g.e.jogo_tecla(g.j, 15, 0); assert.ok(calm() < .7, `calm is still ${calm()}`); assert.ok(saw('Sobe esse bicho')); toca(14); run(300); choose(KIOSK, QUIT);
});

test('walking her home pays once and gives sweet milk; running at her sours it; a repeat pays nothing', () => {
  for (const [rough, ending, pay] of [[false, 'Cuca Mimosa', 200], [true, 'Käseschmier', 0]]) {
    const before = money(); findCow(); g.vai(HIDEOUT[0], HIDEOUT[1] + 3); waitCard('Traz'); run(10);
    if (rough) { g.vai(tameCow().x - 14, tameCow().z); run(5); for (let i = 0; i < 90 && !tameCow().fleeing; i++) { const x = g.n(GAME.x), z = g.n(GAME.z), c = tameCow(), a = Math.atan2(c.x - x, c.z - z) - Math.atan2(x - g.n(GAME.cameraX), z - g.n(GAME.cameraZ)); g.e.jogo_olha(g.j, -Math.atan2(Math.sin(a), Math.cos(a)) * .4, 0); g.e.jogo_anda(g.j, 0, 1); run(1); } g.e.jogo_anda(g.j, 0, 0); assert.ok(tameCow().fleeing, 'running at her did not scare her'); run(100); g.vai(tameCow().x + 3, tameCow().z); run(20); }
    walkHome(); run(20 * 30); assert.ok(!active(), `the cow is at ${JSON.stringify(tameCow())}`); assert.ok(saw(ending), [...seen].join('\n')); assert.equal(money(), before + pay);
  }
});

test('in a room the second mission is not started, and joining one ends it without paying', () => {
  const before = money(); findCow(); g.e.jogo_sala(g.j, 1, 3, 77); g.recado(JSON.stringify({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 })); run(5); assert.ok(!active()); choose(KIOSK, START_COW); assert.ok(!active() && saw('jogando sozinho')); assert.equal(money(), before); g.e.jogo_sala(g.j, 0, 0, 0);
});
