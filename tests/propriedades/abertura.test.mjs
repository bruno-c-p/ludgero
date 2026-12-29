import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, paraTodo, Sorte } from './base.mjs';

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
    g.holdFiles(u => /arv\/q\/|piso\/|chao\//.test(u) && luck.sim(c) && ++n > 0); for (let i = 0; i < frames; i++) g.passo(); g.holdFiles(null); held.push(n); seen.push(mundo(g)); g.vai(...place, 0, hour); seen.push(mundo(g)); return seen;
  });
  assert.ok(held[1] > 0, 'no file was held: this case proves nothing');
  for (const [i, when] of [`${frames} frames after startup`, 'after the first jump'].entries()) assert.deepEqual(slow[i], quick[i], when);
}));
