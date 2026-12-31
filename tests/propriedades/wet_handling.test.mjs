import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, g, V } from './cidade.mjs'; import { DIREITA, DT, ESQUERDA, FRENTE, meu, passo, RUA, solta, tecla, TRAS } from './pista.mjs';
import { brake, corner, DIRT, launch, NAMES, rain, ride, start, weather } from './wet.mjs';

const HILL = [3157.35, -1772.75, 1.445], hold = on => g.e.jogo_tempo(g.j, +on, -1);

test('rain wets the ground little by little over a minute, and it dries the same way', () => {
  abre(); hold(false); assert.equal(g.n(GAME.wetness), 0); const seen = []; for (let k = 0; k < 14; k++) { rain(true, 5); seen.push(g.n(GAME.wetness)); }
  assert.ok(seen[0] < .1 && seen[5] > .4 && seen[5] < .6, `after 5 s ${seen[0].toFixed(2)}, after 30 s ${seen[5].toFixed(2)}`); assert.equal(seen.at(-1), 1); assert.ok(seen.every((w, i) => !i || w >= seen[i - 1] && w - seen[i - 1] < .1), seen.map(w => w.toFixed(2)).join(' '));
  rain(false, 30); const drying = g.n(GAME.wetness); assert.ok(drying > .5 && drying < .75, `30 s after the rain ${drying.toFixed(2)}`); rain(false, 60); assert.equal(g.n(GAME.wetness), 0);
});
for (let first = 0; first < 74; first += 19) test(`vehicles ${first} to ${Math.min(first + 18, 73)} take longer to stop on wet asphalt than on dry, longer still in mud, and still move and turn there`, () => {
  const VEHICLES = NAMES.slice(first, Math.min(first + 19, 74));
  const dry = {}, wet = {}; abre(); for (const name of VEHICLES) { ride(name); weather(false); dry[name] = brake(40); } for (const name of VEHICLES) { ride(name); weather(true); wet[name] = brake(40); } abre();
  for (const name of VEHICLES) {
    ride(name, DIRT); weather(true); const mud = brake(40, DIRT); assert.ok(wet[name] > dry[name] * 1.15 && mud > wet[name] * 1.15 && mud < dry[name] * 6, `${name}: dry ${dry[name].toFixed(1)} m, wet ${wet[name].toFixed(1)}, mud ${mud.toFixed(1)}`);
    const pulls = launch(6, DIRT), turn = corner(25, DIRT); assert.ok(pulls > 7, `${name} only reached ${pulls.toFixed(0)} km/h in mud`); assert.ok(turn.g > .1 || turn.slide > 20, `${name} turned with ${turn.g.toFixed(2)} g in mud and slid ${turn.slide.toFixed(0)} degrees`); assert.equal(V(meu(), VEHICLE.driver), 1, `${name} threw the driver`);
  }
});
test('a steep dirt road stays climbable in mud, even for an empty tractor', () => {
  abre(); for (const name of ['actros', 'r450', 'fh540', 'opala', 'gol', 'kombi', 'cg160']) { ride(name, HILL); weather(true); const v = launch(6, HILL); assert.ok(v > 5, `${name} is at ${v.toFixed(1)} km/h after 6 s uphill`); }
});
test('rain keeps the character: the Opala swings its tail under power, the Onix runs wide', () => {
  const slide = name => { ride(name); weather(true); return corner(60).slide; }; abre(); const opala = slide('opala'), onix = slide('onix'); assert.ok(opala > 20, `the Opala only opened ${opala.toFixed(0)} degrees`); assert.ok(onix < 8, `the Onix opened ${onix.toFixed(0)} degrees`);
});
for (const [ground, spot] of [['wet asphalt', RUA], ['mud', DIRT]]) test(`a rear-wheel-drive car straightens in about a second on ${ground} once the player lets go of the steering`, () => {
  const steer = (seconds, ...keys) => { solta(); for (const k of keys) tecla(k, 1); return Array.from({ length: Math.round(seconds / DT) }, () => { const m = passo(spot); return Math.abs(Math.atan2(m.l, m.f)) * 180 / Math.PI; }); };
  abre(); for (const name of ['fusca', 'opala', 'chevette', 'kombi', 'omega']) { ride(name, spot); weather(true); for (const kmh of [30, 50, 70, 90]) for (const gas of [[FRENTE], []]) { start(kmh / 3.6, spot); steer(.6, DIREITA, ...gas); steer(.8, ESQUERDA, ...gas); const late = (steer(4, ...gas).findLastIndex(d => d > 8) + 1) * DT; assert.ok(late < 1.2, `${name} at ${kmh} km/h, ${gas.length ? 'with' : 'without'} throttle, stayed sideways for ${late.toFixed(1)} s`); } }
});
test('a motorcycle slides when it brakes or opens the throttle in a wet corner, never in a dry one, and lets go of the slide at once', () => {
  const greedy = key => { start(14, RUA); tecla(DIREITA, 1); for (let i = 0; i < 36; i++) passo(); tecla(key, 1); let side = 0; for (let i = 0; i < 40; i++) side = Math.max(side, Math.abs(passo().l)); solta(); let back = 0; while (Math.abs(passo().l) > .3 && back < 2) back += DT; return { side, back }; };
  abre(); for (const wet of [false, true]) for (const name of ['cg160', 'hornet', 'xre']) {
    ride(name); weather(wet); if (!wet) { for (const key of [TRAS, FRENTE]) assert.ok(greedy(key).side < .1, `${name} slides on dry asphalt`); continue; }
    for (const key of [TRAS, FRENTE]) { const { side, back } = greedy(key); assert.ok(side > .5, `${name} slid at only ${side.toFixed(2)} m/s`); assert.ok(back < .6, `${name} took ${back.toFixed(2)} s to grip again`); assert.ok(meu() >= 0, `${name} threw the rider`); }
  }
});
