// Collects every program the real jogo.wasm asks for, by playing the scripted session of provas/desenho in Node.
// Run as a child process: node capture.mjs <profile> <output.json>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { banca, roteiro } from '../../../provas/desenho/banca.mjs';
import { withDefines } from './key.mjs';

/**
 * What ponte.js adds after the first line, per kind of device. CONTRARIO is always 1: WebGPU has a 0..1 depth range, so the
 * scene can always use reversed depth. `bench` holds the options of the headless session.
 */
export const PROFILES = {
  desktop: { defines: ['CONTRARIO 1'], bench: { celular: 0, qualidade: 2 } },
  phone: { defines: ['CONTRARIO 1', 'CELULAR'], bench: { celular: 1, qualidade: 1, peso: 2, aperta: true } },
  'phone-weak': { defines: ['CONTRARIO 1', 'CELULAR', 'FRACO'], bench: { celular: 1, qualidade: 1, peso: 4, aperta: true } },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name, output] = process.argv.slice(2), { bench, defines } = PROFILES[name], game = await banca(bench);
  const frames = roteiro(game, { dobra: bench.celular === 1 });
  // With the queue of #436 the game opens with the night programs and asks for the day ones, one a frame, when it is day
  game.e.jogo_tempo(game.jogo, -1, 12); for (let k = 0; k < 90; k++) game.quadro();
  if (game.erros.length) throw new Error(`the session could not load: ${game.erros[0].join(' ')}`);
  if (game.numero(0) !== 1) throw new Error('the city never became ready');
  // ponte.js also turns constant tables into uniforms on Android, for Mali's GLSL compiler. WGSL does not need it.
  const programs = [...game.programas.values()].map(({ v, f }) => ({ vertex: withDefines(v, defines), fragment: withDefines(f, defines) }));
  fs.writeFileSync(output, JSON.stringify({ frames, programs }));
}
