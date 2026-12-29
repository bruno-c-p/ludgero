// Plays the real jogo.wasm in Node on backends with a fake GPU: the scripted session of provas/desenho, and then rain, a drive and the
// inside of the car.
import { FakeDevice, fakeCanvas } from './fake-gpu.mjs';
import { banca, roteiro } from '../../../provas/desenho/banca.mjs';
import { LISTS, readLists } from '../replay/lists.mjs';
import { PROFILES } from '../shaders/capture.mjs';

/** `each` runs after every frame. Resolves to the calls that threw. */
export async function playHeadless(kinds, manifest, each) {
  const { CALLS } = await import('../replay/backend.mjs'), sides = kinds.map(Kind => new Kind(fakeCanvas(), new FakeDevice(), {}, manifest, PROFILES.desktop.defines)), failures = new Set(), real = WebAssembly.instantiate; let exports;
  WebAssembly.instantiate = async (module, { env }) => {
    const wrapped = Object.fromEntries(Object.entries(env).map(([name, f]) => [name, !name.startsWith('gl_') ? f : (...args) => { const result = f(...args), list = readLists(args, LISTS[name], exports.memory.buffer); for (const b of sides) try { CALLS[name](b, result, ...list); } catch (x) { failures.add(`${name}: ${x.message}`); } return result; }]));
    const instance = await real(module, { env: wrapped }); exports = instance.exports; return instance;
  };
  const game = await banca(PROFILES.desktop.bench), frame = game.quadro; WebAssembly.instantiate = real; each?.start?.(sides);
  game.quadro = (...args) => { frame(...args); for (const b of sides) b.present(); each?.frame?.(sides); };
  roteiro(game, { dobra: false }); const { e, jogo: j } = game, run = (n, f) => { for (let k = 0; k < n; k++) { f?.(k); game.quadro(); } };
  e.jogo_anda(j, 0, 0); e.jogo_tempo(j, 1, 15); run(20); e.jogo_vai(j, game.numero(11) + 1.5, game.numero(12), 0, 15); run(40); e.jogo_tecla(j, 6, 1); run(3); e.jogo_tecla(j, 6, 0); for (let k = 0; k < 400 && game.numero(7); k++) run(1); const inCar = !game.numero(7);
  e.jogo_tecla(j, 0, 1); run(40); e.jogo_tecla(j, 0, 0); e.jogo_tempo(j, 1, 22); run(40);
  return { sides, failures, inCar };
}
