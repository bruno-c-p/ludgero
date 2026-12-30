import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { RAIZ, abreJogo, le } from './base.mjs';

for (const [device, celular] of [['computer', 0], ['phone', 1]]) test(`on a ${device}, startup asks for light photos, and each one is traded for the real one while playing, one at a time`, () => {
  const g = abreJogo({ celular }), names = l => new Set(l.map(u => path.posix.join('game/blood', u))), before = g.photos.findLastIndex(u => u.startsWith('light/')) + 1, startup = names(g.photos.slice(0, before));
  const light = fs.readdirSync(path.join(RAIZ, 'game/blood/light')).map(f => 'game/blood/light/' + f); assert.deepEqual(light.filter(u => !startup.has(u)), [], 'light photos that startup never asks for');
  assert.ok(g.photos.slice(0, before).every(u => !/mat\/|gente\/|arv\/photos|^mato|^placas|^chapas|^quintal|^\.\.\/ceu\/(dia|tarde|poente)\.webp|^\.\.\/data\/ground/.test(u)), 'startup waits for a real photo');
  let most = 0; for (let i = 0; i < 400; i++) { const n = g.photos.length; g.passo(.03); most = Math.max(most, g.photos.length - n); }
  assert.equal(most, 1, 'real photos asked for in one frame');
  const real = g.photos.slice(before), size = celular ? 'c' : 'm', models = fs.readdirSync(path.join(RAIZ, 'game/arv/photos', size));
  assert.equal(new Set(real).size, light.length + models.length); assert.equal(real.length, light.length + models.length, 'a real photo was asked for twice');
  assert.deepEqual([...names(real)].filter(u => !le(u)), [], 'photos that do not exist');
});
