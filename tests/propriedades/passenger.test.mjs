import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';
const g = abreJogo(), V = (i, k) => g.e.jogo_veiculo(g.j, i, k), DT = 1 / 60, ENTER = 6, FRIEND = 5, HALF = .82, FIELD = [-512, -593];
g.e.jogo_estado(g.j, 1); g.vai(...FIELD, 0, 15); g.e.jogo_rua_vazia(g.j);
const seat = () => g.n(GAME.passengerSeat), where = () => [g.n(GAME.x), g.n(GAME.z)], friendCar = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i).find(i => V(i, VEHICLE.driver) === FRIEND);
let ms = 1000, frame = 0;
function step(n, speed = 0, watch = () => {}) {
  for (let k = 0; k < n; k++, frame++) {
    if (frame % 12 === 0) { ms += 200; const [x, z] = [FIELD[0], FIELD[1] + 6 + step.gone], y = g.e.jogo_altura(g.j, x, z); g.recado(JSON.stringify({ t: 'e', i: 1, ms, p: [x, y, z, 0, 'sit', 0, 0, 0, 's9-1', 0], c: [['s9-1', 'gol', 1, 1, 0, x, y, z, 0, 0, 0, 0, 0, speed, 0, 0, 1, 0, 0, 0, 0]] })); }
    step.gone += speed * DT; g.e.jogo_perdoa(g.j); g.passo(DT); watch();
  }
}
function meet() {
  step.gone = 0; g.e.jogo_sala(g.j, 0, 0, 0); g.vai(...FIELD, 0, 15); g.e.jogo_sala(g.j, 1, 7, 999);
  g.recado(JSON.stringify({ t: 'ola', i: 2, g: [{ i: 1, n: 'A', a: 3, p: null }], c: [], vs: [], h: 15, ch: 0, ha: 0 })); step(90);
  const car = friendCar(); assert.ok(car !== undefined, 'the friend did not show up: the case proves nothing');
  const x = V(car, VEHICLE.x) - HALF - 1.3, z = V(car, VEHICLE.z); g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z), z); step(10);
}
const press = () => { g.e.jogo_tecla(g.j, ENTER, 1); g.e.jogo_tecla(g.j, ENTER, 0); };
function farthestStep(frames, done) { let last = where(), most = 0, took = null; for (let k = 0; k < frames && took === null; k++) { step(1); if (done()) { took = (k + 1) * DT; break; } const now = where(); most = Math.max(most, Math.hypot(now[0] - last[0], now[1] - last[1])); last = now; } return { most, took }; }

test('a passenger walks to the door of a stopped car, sits and gets out, without jumping', () => {
  meet(); press(); assert.equal(seat(), 0, 'sat down without using the door');
  const into = farthestStep(360, () => seat() === 1); assert.ok(into.took, 'never sat down'); assert.ok(into.took > 1 && into.took < 5, `took ${into.took.toFixed(1)} s`); assert.ok(into.most < .3, `jumped ${into.most.toFixed(2)} m getting in`);
  step(40); press(); const start = where(), out = farthestStep(200, () => false); assert.equal(seat(), 0, 'is still in the seat'); assert.ok(out.most < .3, `jumped ${out.most.toFixed(2)} m getting out`);
  assert.ok(Math.hypot(where()[0] - start[0], where()[1] - start[1]) > .5, 'stands inside the car');
});

test('whoever is at the door when the car leaves goes with it', () => {
  meet(); press(); let opened = false; for (let k = 0; k < 200 && !opened; k++) { step(1); opened = Math.abs(where()[0] - V(friendCar(), VEHICLE.x)) < HALF + .55 && k > 50; } assert.ok(opened && seat() === 0, 'was not at the door: the case proves nothing');
  step(60, 3); assert.equal(seat(), 1);
});

test('giving up on the way leaves the player on foot', () => {
  meet(); press(); step(6); g.e.jogo_anda(g.j, 0, -1); step(20); g.e.jogo_anda(g.j, 0, 0); step(240); assert.equal(seat(), 0); assert.equal(g.n(GAME.onFoot), 1);
});
