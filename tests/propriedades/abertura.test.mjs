import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, paraTodo } from './base.mjs';

const NUMEROS = [GAME.x, GAME.z, GAME.speed, GAME.y, GAME.vehicleCount, GAME.clock, GAME.trafficCount, GAME.trafficSpeedSum, GAME.personCount, GAME.fallenCount, GAME.rainTarget, GAME.heading, GAME.cowCount, GAME.fixedLightPartCount, GAME.looseLightPartCount, GAME.bodyY, GAME.cameraX, GAME.cameraY, GAME.cameraZ], DO_CARRO = [VEHICLE.x, VEHICLE.z, VEHICLE.heading, VEHICLE.model, VEHICLE.driver, VEHICLE.speed, VEHICLE.y, VEHICLE.id, VEHICLE.driverSeed, VEHICLE.color], DA_PESSOA = [PERSON.x, PERSON.z, PERSON.y, PERSON.heading, PERSON.speed, PERSON.activity, PERSON.body, PERSON.id, PERSON.hipHeight, PERSON.shirt, PERSON.seed];
const mundo = g => Object.fromEntries([...NUMEROS.map(k => [`número ${k}`, g.n(k)]),
  ...Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => DO_CARRO.map(k => [`carro ${i}, dado ${k}`, g.e.jogo_veiculo(g.j, i, k)])).flat(), ...Array.from({ length: g.n(GAME.personCount) }, (_, i) => DA_PESSOA.map(k => [`pessoa ${i}, dado ${k}`, g.e.jogo_alguem(g.j, i, k)])).flat()]);

test('o que acontece depois de abrir não depende de quantos quadros a abertura levou', () => paraTodo(5, s => ({ data: s.inteiro(1.7e9, 1.9e9), demoras: [s.inteiro(0, 12), s.inteiro(13, 400)], quadros: s.inteiro(30, 240) }), ({ data, demoras, quadros }) => {
  const [curta, longa] = demoras.map(demora => { const g = abreJogo({ data, demora }); g.e.jogo_estado(g.j, 1); const pe = Math.min(...Array.from({ length: 40 }, (_, k) => g.e.jogo_alguem(g.j, k, PERSON.playerBoneY))) - g.n(GAME.bodyY); assert.ok(pe > -.06, `o jogador aparece ${(-pe * 100).toFixed(0)} cm enterrado`); const abriu = mundo(g); for (let i = 0; i < quadros; i++) g.passo(); return { abriu, depois: mundo(g) }; });
  assert.ok(curta.abriu['número 14'] > 20 && curta.abriu['número 18'] > 10, 'a rua abriu vazia: o caso não prova nada');
  assert.deepEqual(longa.abriu, curta.abriu, 'no instante em que o jogo libera'); assert.deepEqual(longa.depois, curta.depois, `${quadros} quadros depois`);
}));
