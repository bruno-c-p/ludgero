import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib'; import { abreJogo, importa, le, paraTodo, Sorte } from './base.mjs';
import { UNITS, readPlants, startupChunks } from '../../pipeline/blood/split_plants.mjs';

const NUMEROS = [GAME.x, GAME.z, GAME.speed, GAME.y, GAME.vehicleCount, GAME.clock, GAME.trafficCount, GAME.trafficSpeedSum, GAME.personCount, GAME.fallenCount, GAME.rainTarget, GAME.heading, GAME.cowCount, GAME.fixedLightPartCount, GAME.looseLightPartCount, GAME.bodyY, GAME.cameraX, GAME.cameraY, GAME.cameraZ], DO_CARRO = [VEHICLE.x, VEHICLE.z, VEHICLE.heading, VEHICLE.model, VEHICLE.driver, VEHICLE.speed, VEHICLE.y, VEHICLE.id, VEHICLE.driverSeed, VEHICLE.color], DA_PESSOA = [PERSON.x, PERSON.z, PERSON.y, PERSON.heading, PERSON.speed, PERSON.activity, PERSON.body, PERSON.id, PERSON.hipHeight, PERSON.shirt, PERSON.seed];
const mundo = g => Object.fromEntries([...NUMEROS.map(k => [`número ${k}`, g.n(k)]),
  ...Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => DO_CARRO.map(k => [`carro ${i}, dado ${k}`, g.e.jogo_veiculo(g.j, i, k)])).flat(), ...Array.from({ length: g.n(GAME.personCount) }, (_, i) => DA_PESSOA.map(k => [`pessoa ${i}, dado ${k}`, g.e.jogo_alguem(g.j, i, k)])).flat()]);

test('o que acontece depois de abrir não depende de quantos quadros a abertura levou', () => paraTodo(5, s => ({ data: s.inteiro(1.7e9, 1.9e9), demoras: [s.inteiro(0, 12), s.inteiro(13, 400)], quadros: s.inteiro(30, 240) }), ({ data, demoras, quadros }) => {
  const [curta, longa] = demoras.map(demora => { const g = abreJogo({ data, demora }); g.e.jogo_estado(g.j, 1); const pe = Math.min(...Array.from({ length: 40 }, (_, k) => g.e.jogo_alguem(g.j, k, PERSON.playerBoneY))) - g.n(GAME.bodyY); assert.ok(pe > -.06, `o jogador aparece ${(-pe * 100).toFixed(0)} cm enterrado`); const abriu = mundo(g); for (let i = 0; i < quadros; i++) g.passo(); return { abriu, depois: mundo(g) }; });
  assert.ok(curta.abriu['número 14'] > 20 && curta.abriu['número 18'] > 10, 'a rua abriu vazia: o caso não prova nada');
  assert.deepEqual(longa.abriu, curta.abriu, 'no instante em que o jogo libera'); assert.deepEqual(longa.depois, curta.depois, `${quadros} quadros depois`);
}));

const PLACES = [[60, -85], [-42, -140], [200, -60], [-123, -430], [41, 260]];
test('what happens after a jump does not depend on when its files arrive', () => paraTodo(4, s => ({ date: s.inteiro(1.7e9, 1.9e9), playing: s.inteiro(1, 90), places: [s.um(PLACES), s.um(PLACES)], hour: s.um([8, 15, 22]), hold: s.entre(.5, .97), seed: s.inteiro(1, 1e9), frames: s.inteiro(30, 240) }), ({ date, playing, places, hour, hold, seed, frames }) => {
  const [quick, slow] = [0, hold].map(chance => {
    const g = abreJogo({ data: date }), luck = new Sorte(seed), seen = []; g.e.jogo_estado(g.j, 1); for (let i = 0; i < playing; i++) g.passo();
    for (const [x, z] of places) {
      g.jumpLate(x, z, 0, hour, () => luck.sim(chance)); seen.push(mundo(g));
      const foot = Math.min(...Array.from({ length: 40 }, (_, k) => g.e.jogo_alguem(g.j, k, PERSON.playerBoneY))) - g.n(GAME.bodyY); assert.ok(foot > -.06, `the player appears ${(-foot * 100).toFixed(0)} cm into the ground after the jump`);
      const distance = Math.hypot(g.n(GAME.cameraX) - g.n(GAME.x), g.n(GAME.cameraZ) - g.n(GAME.z)); assert.ok(distance < 9, `the first frame after the jump is painted from ${distance.toFixed(0)} m away`);
      for (let i = 0; i < frames; i++) g.passo(); seen.push(mundo(g));
    }
    return seen;
  });
  assert.ok(quick[0]['número 14'] > 5, 'the street is empty after the jump: this case proves nothing');
  for (const [i, when] of ['when the first jump ends', `${frames} frames later`, 'when the second jump ends', `${frames} frames after it`].entries()) assert.deepEqual(slow[i], quick[i], when);
}));

test('what startup leaves for later does not change traffic or people when it arrives', () => paraTodo(3, s => ({ date: s.inteiro(1.7e9, 1.9e9), hour: s.um([8, 15, 22]), chance: s.entre(.8, .99), seed: s.inteiro(1, 1e9), frames: s.inteiro(120, 400), place: s.um(PLACES) }), ({ date, hour, chance, seed, frames, place }) => {
  const held = [], [quick, slow] = [0, chance].map(c => {
    const g = abreJogo({ data: date }), luck = new Sorte(seed), seen = []; g.e.jogo_estado(g.j, 1); let n = 0;
    g.holdFiles(u => /arv\/q\/|arv\/\w+\.perto|gente\/body\/(?!06)|piso\/|chao\/|detalhe\/|data\/mask\.webp/.test(u) && luck.sim(c) && ++n > 0); for (let i = 0; i < frames; i++) g.passo(); g.holdFiles(null); held.push(n); seen.push(mundo(g)); g.vai(...place, 0, hour); seen.push(mundo(g)); return seen;
  });
  assert.ok(held[1] > 0, 'no file was held: this case proves nothing');
  for (const [i, when] of [`${frames} frames after startup`, 'after the first jump'].entries()) assert.deepEqual(slow[i], quick[i], when);
}));

for (const [what, late_, fromOpening] of [['ground', /chao\/\d/, false], ['far plants', /far_plants/, true]]) test(`driving faster than the ${what} arrive: the world waits before the edge, says so, and goes on when it comes`, async t => {
  const { waitNotice, WAIT_DELAY } = await importa('game/blood/waiting.js'), FRAME = 1000 / 60; t.mock.timers.enable({ apis: ['setTimeout'] });
  const drive = (hold, patience = 60) => {
    let held = 0; const wait = u => hold && late_.test(u) && ++held > 0, g = abreJogo({ traffic: false, hold: fromOpening ? wait : null }), V = k => g.e.jogo_veiculo(g.j, 0, k), track = [], notice = { hidden: true }, tell = waitNotice(notice); let shown = 0; g.holdFiles(wait); g.e.jogo_estado(g.j, 1); g.e.jogo_rua_vazia(g.j);
    const step = () => { g.passo(); tell(g.textos[0]); t.mock.timers.tick(FRAME); if (!notice.hidden) shown++; };
    const yaw = V(VEHICLE.heading), x = V(VEHICLE.x) + 1.5 * Math.cos(yaw), z = V(VEHICLE.z) - 1.5 * Math.sin(yaw); g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z) + .1, z); step(); g.e.jogo_carro(g.j);
    for (let i = 0; i < 600 && g.n(GAME.onFoot); i++) step(); assert.ok(!g.n(GAME.onFoot), 'did not get into the car: this case proves nothing');
    let [px, pz] = [V(VEHICLE.x), V(VEHICLE.z)], still = 0; // east at 40 m/s: no building stands in the way
    for (let i = 0; i < 2000 && still < patience; i++) { px += 40 / 60; if (!still) g.e.jogo_poe(g.j, px, pz, Math.PI / 2); const clock = g.n(GAME.clock); step(); still = g.n(GAME.clock) === clock ? still + 1 : 0; if (!still) track.push(g.e.jogo_altura(g.j, V(VEHICLE.x), V(VEHICLE.z))); }
    const arrive = () => { g.holdFiles(null); const clock = g.n(GAME.clock); let frames = 0; while (frames < 150 && g.n(GAME.clock) === clock) { step(); frames++; } assert.ok(g.n(GAME.clock) !== clock, 'the rest came and the world did not go on'); assert.equal(g.textos[0], ''); return frames; };
    return { g, track, still, held, notice, arrive, shown: () => shown };
  };
  const free = drive(false), late = drive(true), { g } = late; assert.ok(late.held > 0, `no ${what} held: this case proves nothing`); assert.equal(free.still, 0, 'with all the ground there, the world must not wait'); assert.equal(free.shown(), 0, 'the page said it was waiting while the world never stopped');
  assert.equal(late.still, 60, `drove past the ${what} that had arrived`); assert.deepEqual(late.track, free.track.slice(0, late.track.length), 'the ground under the car was not the real one'); assert.equal(g.textos[0], 'Montando as ruas'); assert.equal(late.notice.hidden, false, 'the world waited for a second and the page said nothing');
  late.arrive(); assert.equal(late.notice.hidden, true, 'the world went on and the page still said it was waiting'); if (fromOpening) return;
  const brief = drive(true, 24), quiet = brief.g.textos[0], frames = brief.arrive(); assert.equal(quiet, 'Montando as ruas', 'the short wait ended before the engine said so: this case proves nothing'); assert.ok((24 + frames) * FRAME - 300 < WAIT_DELAY, 'the short wait was not short: this case proves nothing'); assert.equal(brief.shown(), 0, 'a wait too short to notice flashed the notice');
});

test('traffic starts only when all its models are here, with the same vehicles however late and in whatever order they come', () => paraTodo(3, s => ({ date: s.inteiro(1.7e9, 1.9e9), waits: [s.inteiro(5, 40), s.inteiro(60, 300)], seed: s.inteiro(1, 1e9) }), ({ date, waits, seed }) => {
  const own = g => g.n(GAME.vehicleCount) === 1, cars = g => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => [VEHICLE.x, VEHICLE.z, VEHICLE.model, VEHICLE.color, VEHICLE.heading].map(k => g.e.jogo_veiculo(g.j, i, k)));
  const [soon, late] = waits.map(wait => {
    let held = 0; const g = abreJogo({ data: date, traffic: false, hold: u => /frota\/(?!fusca)|portas\/(?!fusca)/.test(u) && ++held > 0 }), luck = new Sorte(seed + wait);
    for (let i = 0; i < wait; i++) { g.passo(); assert.ok(own(g), 'a vehicle appeared before its models were here'); } assert.ok(held > 0, 'no model was held: this case proves nothing');
    g.holdFiles(u => /frota\/|portas\//.test(u) && luck.sim(.7)); for (let i = 0; i < 600 && own(g); i++) g.passo(1e-6); g.holdFiles(null); return cars(g);
  });
  assert.ok(soon.length > 5, 'no vehicle came: this case proves nothing'); assert.deepEqual(late, soon);
}));

test('the two plant files hold every plant once, and startup has the ones on the ground it loads', () => {
  const { head, squares, kept } = readPlants(le('game/blood/mato.bin'), le('game/blood/far_plants.bin')), { chunks, covers } = startupChunks(), startup = JSON.parse(le('pipeline/blood/startup_files.json')), both = startup.dos.flat();
  assert.deepEqual(both.flatMap(u => /^chao\/(\d+)\.bin$/.exec(u)?.[1] ?? []).map(Number).sort((a, b) => a - b), [...chunks].sort((a, b) => a - b), 'startup loads other ground: run split_plants.mjs again');
  assert.ok(!Object.values(startup).flat(2).includes('far_plants.bin')); assert.equal(head.un, UNITS); assert.equal(new Set(squares.map(s => `${s.i},${s.j}`)).size, squares.length);
  squares.forEach((s, k) => { assert.equal(covers([s.i, s.j]), k < kept, `square ${s.i},${s.j} is in the wrong file`); for (let o = 0; o < s.plants.length; o += 14) assert.ok(Math.floor(s.plants.readFloatLE(o) / 256) === s.i && Math.floor(s.plants.readFloatLE(o + 4) / 256) === s.j, 'a plant outside its square'); });
});

const farTrunks = (() => { const { head, squares, kept } = readPlants(le('game/blood/mato.bin'), le('game/blood/far_plants.bin')), l = []; for (const { plants: d } of squares.slice(kept)) for (let o = 0; o < d.length; o += 14) { const r = head.tipos[d[o + 10]].raio * d[o + 11] / 64; if (d[o + 13] && r > .2) l.push({ x: d.readFloatLE(o), z: d.readFloatLE(o + 4), r }); } return l; })();
test('a jump waits for the far plants, and then their trunks push the player out', () => paraTodo(4, s => ({ at: s.inteiro(0, farTrunks.length - 1), wait: s.inteiro(20, 120) }), ({ at, wait }) => {
  const { x, z, r } = farTrunks[at]; let held = 0; const g = abreJogo({ traffic: false, hold: u => /far_plants/.test(u) && ++held > 0 }); g.e.jogo_estado(g.j, 1);
  g.e.jogo_vai(g.j, x + 4, z, 0, 15); for (let i = 0; i < wait; i++) { g.passo(.05); assert.notEqual(g.n(GAME.placeReady), 1, 'the jump ended without the far plants'); } assert.ok(held > 0, 'nothing was held: this case proves nothing');
  g.holdFiles(null); g.pronto(); g.e.jogo_enfia(g.j, x + .02, g.e.jogo_altura(g.j, x, z) + .1, z); for (let i = 0; i < 30; i++) g.passo();
  const away = Math.hypot(g.n(GAME.x) - x, g.n(GAME.z) - z); assert.ok(away >= r - .01, `the player stands ${away.toFixed(2)} m from the middle of a trunk ${r.toFixed(2)} m wide`);
}));

const SPAWN = [41.2, -27.8], fromSpawn = c => Math.hypot(Math.max(c[0] - SPAWN[0], SPAWN[0] - c[1], 0), Math.max(c[4] - SPAWN[1], SPAWN[1] - c[5], 0));
test('detalhe.bin holds every detail block startup waits for, and the far ones are left to the files that come later', () => {
  const d = le('game/blood/detalhe.bin'), n = d.readUInt32LE(0), { blocos } = JSON.parse(zlib.gunzipSync(d.subarray(4, 4 + n))), source = le('blood/jogo/detalhe.blood').toString();
  const reach = /const ATE: \[f32; \d+\] = \[(.*?)\]/.exec(source)[1].split(',').map(Number), startup = +/const STARTUP_DETAIL: f32 = ([\d.]+)/.exec(source)[1];
  for (const q of blocos) if (fromSpawn(q.c) <= Math.min(reach[q.k], startup) + 40) assert.ok(!('l' in q), `startup waits for a block ${fromSpawn(q.c).toFixed(0)} m away that is in detalhe/${q.l}.bin: run split_chunks.py again`);
  assert.ok(blocos.some(q => 'l' in q && fromSpawn(q.c) < reach[q.k] + 40), 'nothing drawn from the square was left for later: this case proves nothing');
});

test('the game opens without the far detail, the world goes on, it comes in while playing, and a jump waits for all of it', () => {
  let held = 0; const g = abreJogo({ traffic: false, hold: u => /^detalhe\/\d/.test(u) && ++held > 0 }); g.e.jogo_estado(g.j, 1); assert.ok(g.n(GAME.detailReady) > 0, 'no detail at the square: this case proves nothing');
  const clock = g.n(GAME.clock); for (let i = 0; i < 200; i++) g.passo(); assert.ok(held > 0, 'no far detail was held: this case proves nothing'); assert.ok(g.n(GAME.clock) !== clock, 'the world waited for detail that only draws'); assert.equal(g.textos[0] || '', '', 'the waiting notice came up for detail');
  const missing = g.n(GAME.detailMissing); assert.ok(missing > 0, 'nothing was missing while the files were held');
  g.holdFiles(null); for (let i = 0; i < 400; i++) g.passo(); assert.ok(g.n(GAME.detailMissing) < missing, `${missing} blocks were missing and none came in 400 frames of play`);
  g.vai(...SPAWN); assert.equal(g.n(GAME.detailMissing), 0, 'a jump ended without the detail drawn from there');
});

test('the game opens with the half-size woods mask, and the whole one comes after without waiting for it', () => {
  const startup = Object.values(JSON.parse(le('pipeline/blood/startup_files.json'))).flat(2); assert.ok(startup.includes('../data/mask.m.webp') && !startup.includes('../data/mask.webp'), 'startup downloads the whole mask');
  let held = 0; const g = abreJogo({ traffic: false, hold: u => /data\/mask\.webp/.test(u) && ++held > 0 }); g.e.jogo_estado(g.j, 1); assert.equal(g.n(GAME.wholeMask), 0);
  const clock = g.n(GAME.clock); for (let i = 0; i < 60; i++) g.passo(); assert.ok(held > 0, 'the whole mask was not asked for: this case proves nothing'); assert.ok(g.n(GAME.clock) !== clock, 'the world waited for a photo'); assert.equal(g.n(GAME.wholeMask), 0);
  g.holdFiles(null); for (let i = 0; i < 10 && !g.n(GAME.wholeMask); i++) g.passo(); assert.equal(g.n(GAME.wholeMask), 1, 'the whole mask arrived and was not put on the GPU');
});

test('the tables model is asked for after the game opens, and its photos are sharpened however late it comes', () => {
  const startup = Object.values(JSON.parse(le('pipeline/blood/startup_files.json'))).flat(2); assert.ok(!startup.some(u => /mesas/.test(u)), 'startup downloads the tables');
  let held = 0; const g = abreJogo({ hold: u => /mesas\.bin/.test(u) && ++held > 0 }), tables = () => g.photos.filter(u => /photos\/.\/mesas/.test(u)).length; g.e.jogo_estado(g.j, 1);
  for (let i = 0; i < 600; i++) g.passo(.03); assert.ok(held > 0, 'the tables were not asked for: this case proves nothing'); assert.equal(tables(), 0); assert.ok(!g.photos.some(u => /^quintal/.test(u)), 'sharpening went past the tables without them');
  g.holdFiles(null); for (let i = 0; i < 600; i++) g.passo(.03); assert.ok(tables() > 0, 'the photos of the tables were never asked for'); assert.ok(g.photos.some(u => /^quintal/.test(u)), 'sharpening stopped at the tables');
});
