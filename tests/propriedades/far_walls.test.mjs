import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, le, paraTodo } from './base.mjs';
import { atStartup, readWalls } from '../../pipeline/blood/drawn_solids.mjs'; import { START, constant } from '../../pipeline/blood/split_plants.mjs';

const LATE = /far_walls/, REACH = constant('block_walls.blood', 'STARTUP_WALLS'), EDGE = 40, FENCE = [345.17, -25.33, 1.378], FAR_FENCE = [-475.35, 250.88, -1.457];
const open = hold => { let held = 0; const g = abreJogo({ traffic: false, hold: hold ? u => LATE.test(u) && ++held > 0 : null }); g.e.jogo_estado(g.j, 1); return { g, held: () => held }; };
const run = (g, [x, z, a]) => { g.e.jogo_rua_vazia(g.j); g.e.jogo_enfia(g.j, x - Math.sin(a), g.e.jogo_altura(g.j, x - Math.sin(a), z - Math.cos(a)), z - Math.cos(a)); g.passo(1 / 30); g.e.jogo_anda(g.j, 0, 1); for (let i = 0; i < 33; i++) { g.e.jogo_perdoa(g.j); g.passo(1 / 30); } g.e.jogo_anda(g.j, 0, 0); return (g.n(GAME.x) - x) * Math.sin(a) + (g.n(GAME.z) - z) * Math.cos(a); };

test('1a87cdc3: startup has every box near the square, and only the far ones come later', () => {
  const blocks = JSON.parse(le('game/blood/quadras.json')), far = readWalls(le('game/blood/far_walls.bin')); assert.ok(far.length > 1000, 'nothing was left for later: this case proves nothing');
  for (const [block, work, boxes] of far) for (const v of boxes) assert.ok(!atStartup(blocks[block].obras[work], v), `${blocks[block].nome}: a box near the square is in far_walls.bin: run world.mjs again`);
  assert.ok(!Object.values(JSON.parse(le('pipeline/blood/startup_files.json'))).flat(2).includes('far_walls.bin'), 'startup downloads the far walls');
});

test('without the far walls the game opens, the near ones already stop the player, and the world waits before the edge until they come', () => {
  const { g, held } = open(true), [x, z, a] = FENCE; assert.ok(Math.hypot(x - START[0], z - START[1]) < REACH - EDGE, 'this fence is not near the square'); const clock = () => g.n(GAME.clock); let was = clock(); g.passo(); assert.ok(clock() !== was, 'the world waits at the square'); assert.ok(held() > 0, 'the far walls were not asked for: this case proves nothing');
  const view = () => Math.atan2(g.n(GAME.x) - g.n(GAME.cameraX), g.n(GAME.z) - g.n(GAME.cameraZ)); g.e.jogo_enfia(g.j, x - Math.sin(a), g.e.jogo_altura(g.j, x - Math.sin(a), z - Math.cos(a)), z - Math.cos(a)); for (let i = 0; i < 60; i++) g.passo(); g.e.jogo_olha(g.j, view() - a, 0); for (let i = 0; i < 60; i++) g.passo(); assert.ok(Math.cos(view() - a) > .97, 'not looking at the fence: this case proves nothing');
  const past = run(g, FENCE); assert.ok(past > -.6 && past < .35, `${past.toFixed(1)} m past the near fence`); assert.ok(held() > 0);
  let stopped = 0; for (let far = 250; far < REACH + 60 && !stopped; far += 2) { g.e.jogo_enfia(g.j, START[0] + far, g.e.jogo_altura(g.j, START[0] + far, START[1]), START[1]); for (let i = 0; i < 4; i++) g.passo(); was = clock(); g.passo(); if (clock() === was) stopped = far; }
  assert.ok(stopped && Math.abs(stopped - (REACH - EDGE)) < 6, `the world stopped ${stopped} m from the start, and boxes are missing from ${REACH} m on`);
  g.holdFiles(null); let frames = 0; for (; frames < 300 && clock() === was; frames++) g.passo(); assert.ok(clock() !== was, 'the far walls came and the world did not go on');
});

test('a jump waits for the far walls, and then a far fence stops the player', () => {
  const { g, held } = open(true), [x, z, a] = FAR_FENCE; g.e.jogo_vai(g.j, x - Math.sin(a) * 3, z - Math.cos(a) * 3, a, 15); for (let i = 0; i < 80; i++) { g.passo(.05); assert.notEqual(g.n(GAME.placeReady), 1, 'the jump ended without the far walls'); } assert.ok(held() > 0, 'nothing was held: this case proves nothing');
  g.holdFiles(null); g.pronto(); const past = run(g, FAR_FENCE); assert.ok(past < .35, `${past.toFixed(1)} m past the fence`);
});

test('the far walls change nobody near the square when they arrive', () => paraTodo(3, s => ({ date: s.inteiro(1.7e9, 1.9e9), late: s.inteiro(40, 200), frames: s.inteiro(240, 420) }), ({ date, late, frames }) => {
  const [quick, slow] = [0, late].map(wait => {
    let held = 0; const g = abreJogo({ data: date, hold: u => wait > 0 && LATE.test(u) && ++held > 0 }); g.e.jogo_estado(g.j, 1); for (let i = 0; i < frames; i++) { if (i === wait) g.holdFiles(null); g.passo(); } assert.ok(!wait || held > 0, 'nothing was held: this case proves nothing');
    return [...Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => [VEHICLE.x, VEHICLE.z, VEHICLE.heading, VEHICLE.id].map(k => g.e.jogo_veiculo(g.j, i, k))), ...Array.from({ length: g.n(GAME.personCount) }, (_, i) => [PERSON.x, PERSON.z, PERSON.id].map(k => g.e.jogo_alguem(g.j, i, k)))];
  });
  assert.ok(quick.length > 30, 'the street is empty: this case proves nothing'); assert.deepEqual(slow, quick);
}));
