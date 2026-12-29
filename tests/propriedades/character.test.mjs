import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, paraTodo } from './base.mjs';

// The character screen draws another camera and another body, and must not touch anything in the game.
const g = abreJogo(), { e, j, n } = g; e.jogo_estado(j, 1);
const PLACE = [3, 4, 6, 7, 32, 70, 71, 72], LASTING = [15, 20, 21, 24, 25, 34, 49, 51, 52], state = () => [...PLACE, ...LASTING].map(n), run = (s, dt = 1 / 30) => { for (let t = 0; t < s; t += dt) g.passo(dt); };
const intoFusca = () => { g.vai(n(GAME.ownCarX) + 1.9 * Math.cos(n(GAME.ownCarHeading)), n(GAME.ownCarZ) - 1.9 * Math.sin(n(GAME.ownCarHeading)), n(GAME.ownCarHeading)); e.jogo_carro(j); for (let i = 0; i < 600 && (n(GAME.onFoot) !== 0 || i < 120); i++) { e.jogo_perdoa(j); g.passo(1 / 30); } assert.equal(n(GAME.onFoot), 0, 'did not get into the car: the case proves nothing'); };
const cars = () => { const l = []; for (let i = 0; i < n(GAME.vehicleCount); i++) l.push([VEHICLE.x, VEHICLE.z, VEHICLE.heading, VEHICLE.model].map(k => e.jogo_veiculo(j, i, k))); return l; }, people = () => { const l = []; for (let i = 0; i < n(GAME.personCount); i++) l.push([PERSON.x, PERSON.z, PERSON.y, PERSON.heading, PERSON.body].map(k => e.jogo_alguem(j, i, k))); return l; }, world = () => [state(), cars(), people()];

test('in a solo pause the world stays frozen, and closing puts the camera and the player back', () => {
  const cases = {
    'on foot': () => { g.vai(30, 20); run(.5); }, 'in the car': intoFusca, fallen: () => { g.vai(30, 20); e.jogo_tomba(j, 3, 2, 0); run(.3); assert.ok(n(GAME.fallen) > 0); },
    'in the air': () => { g.vai(30, 20); const y = n(GAME.bodyY); e.jogo_tecla(j, 5, 1); run(.2); e.jogo_tecla(j, 5, 0); assert.ok(n(GAME.bodyY) > y + .2, 'did not jump: the case proves nothing'); }, 'in the river': () => { g.vai(-84.59, 82.49); run(1); assert.ok(n(GAME.bodyY) < 38, 'not swimming: the case proves nothing'); }, 'out of town': () => { g.vai(900, 900); run(.5); },
  };
  for (const [name, setUp] of Object.entries(cases)) {
    e.jogo_estado(j, 1); setUp(); e.jogo_estado(j, 2); g.passo(); const before = world();
    e.jogo_character(j, 1); e.jogo_character_spin(j, 1, 6); e.jogo_character_zoom(j, 1); run(2); assert.ok(n(GAME.characterZoom) > .95, `${name}: the screen did not open`); assert.deepEqual(world(), before, `${name}: with the screen open`);
    e.jogo_character(j, 0); g.passo(); assert.deepEqual(world(), before, `${name}: after closing`); e.jogo_estado(j, 1);
  }
});
test('the body turns by what was asked, keeps going a little after release, and stops', () => {
  g.vai(30, 20); e.jogo_estado(j, 2); e.jogo_character(j, 1); const start = n(GAME.characterSpin); e.jogo_character_spin(j, .5, 0); g.passo(); assert.ok(Math.abs(n(GAME.characterSpin) - start - .5) < 1e-4); run(.5); assert.ok(Math.abs(n(GAME.characterSpin) - start - .5) < 1e-4, 'without momentum it stays');
  e.jogo_character_spin(j, 0, 3); run(.2); const a = n(GAME.characterSpin); assert.ok(a > start + .7, 'did not keep going'); run(3); const b = n(GAME.characterSpin); run(1); assert.ok(b > a && Math.abs(n(GAME.characterSpin) - b) < .002, 'did not stop'); e.jogo_character(j, 0); e.jogo_estado(j, 1);
});
test('changing person does not drop the car or move the player, and works for all 15', () => {
  intoFusca(); const before = PLACE.slice(0, 5).map(n); e.jogo_estado(j, 2); e.jogo_character(j, 1);
  for (let av = 0; av < 15; av++) { e.jogo_wear(j, av); run(.2); assert.equal(n(GAME.playerBody), av); } e.jogo_wear(j, 99); assert.equal(n(GAME.playerBody), 14, 'a number that does not exist becomes the last one');
  e.jogo_character(j, 0); assert.deepEqual(PLACE.slice(0, 5).map(n), before); e.jogo_estado(j, 1); run(1); assert.deepEqual([n(GAME.onFoot), n(GAME.playerBody)], [0, 14]); g.vai(30, 20); run(.5); assert.equal(n(GAME.playerBody), 14);
});
test('from any point downtown the screen opens and closes without touching the player', () => paraTodo(40, s => [s.entre(-180, 180), s.entre(-180, 180), s.sim() ? -30 : 0], ([x, z, y]) => {
  e.jogo_enfia(j, x, y, z); e.jogo_estado(j, 2); g.passo(); const before = state(); e.jogo_character(j, 1); run(.2); e.jogo_character(j, 0); g.passo(); assert.deepEqual(state(), before); e.jogo_estado(j, 1);
}));
test('with a bin or another loose thing in front, the camera picks a side where nothing covers the body', () => {
  const covered = []; let tried = 0, inTheWay = 0; const toLine = (p, a, b) => { const [x, z] = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * z) / (x * x + z * z))); return Math.hypot(a[0] + x * t - p[0], a[1] + z * t - p[1]); };
  g.vai(-250, 60); e.jogo_estado(j, 1); e.jogo_rua_vazia(j);
  const things = []; for (let i = 0; i < 997; i++) { e.jogo_idade(j, i, 500); const p = [n(GAME.lightPartX), n(GAME.lightPartZ)]; if (Math.hypot(p[0] - 13.6, p[1] + 3.1) > 170 && !things.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3)) things.push(p); } // near the church the camera starts from another side
  for (const thing of things) {
    if (tried === 20) break;
    g.vai(thing[0], thing[1] + 1.6, 0); e.jogo_estado(j, 2); g.passo(); const me = [n(GAME.x), n(GAME.z)]; if (Math.hypot(me[0] - thing[0], me[1] - thing[1] - 1.6) > .2) { e.jogo_estado(j, 1); continue; } tried++; // yaw 0 looks along z: by default the camera would sit behind the thing
    if (toLine(thing, me, [me[0], me[1] - 5]) < .3) inTheWay++; e.jogo_character(j, 1); g.passo(); g.passo(); const cam = [n(GAME.characterCameraX), n(GAME.characterCameraZ)]; assert.ok(Math.hypot(cam[0] - me[0], cam[1] - me[1]) > .7); if (toLine(thing, me, cam) < .3) covered.push([...thing, ...cam].map(v => +v.toFixed(1))); e.jogo_character(j, 0); e.jogo_estado(j, 1);
  }
  assert.ok(tried >= 12 && inTheWay >= 12, `only ${tried} things tried, ${inTheWay} in the way: the case proves nothing`); assert.deepEqual(covered, []);
});
test('in a room the world keeps going with the screen open, and joining again with another body shows it to the friend', async () => {
  const b = abreJogo(), room = await abreSala(), both = [g, b]; b.e.jogo_estado(b.j, 1); for (const k of both) k.vai(30, 20);
  const join = (k, i, av) => { k.sai.length = 0; k.c?.sai(); k.c = room.entra('J' + i, { a: av, k: 'key-' + i }); }; for (const [i, k] of both.entries()) { k.e.jogo_sala(k.j, 1, i + 1, 1000 + i); join(k, i, i + 1); }
  const frames = q => { for (let i = 0; i < q; i++) { for (const k of both) { k.e.jogo_perdoa(k.j); k.passo(1 / 30); for (const m of k.sai.splice(0)) k.c.diz(m); } for (const k of both) for (const m of k.c.msgs.splice(0)) k.recado(JSON.stringify(m)); } };
  const seen = () => { const l = []; for (let i = 0; i < b.n(GAME.personCount); i++) if (b.e.jogo_alguem(b.j, i, PERSON.friendNumber) > 0) l.push([PERSON.body, PERSON.x, PERSON.z].map(k => b.e.jogo_alguem(b.j, i, k))); return l; }, drift = () => Math.hypot(seen()[0][1] - at[0], seen()[0][2] - at[1]);
  frames(90); assert.equal(seen().length, 1, 'the friend does not show up: the case proves nothing'); assert.equal(seen()[0][0], 1); const hour = n(GAME.clock), at = [n(GAME.x), n(GAME.z)];
  e.jogo_estado(j, 2); e.jogo_character(j, 1); frames(60); assert.ok(n(GAME.clock) > hour, 'the world stopped'); assert.ok(drift() < .5, 'the friend saw the player move');
  e.jogo_wear(j, 9); frames(30); assert.equal(seen()[0][0], 1, 'nobody finds out before joining again'); e.jogo_character(j, 0); join(g, 0, 9); frames(90);
  assert.deepEqual(seen().map(v => v[0]), [9]); assert.ok(drift() < .5, 'came back somewhere else'); assert.equal(n(GAME.playerBody), 9);
});
