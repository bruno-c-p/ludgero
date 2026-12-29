// Serves the game of this checkout with WebGPU, to play in a browser on this computer. Production is not involved. Run build-wgsl.mjs first.
//   node experiments/webgpu/play.mjs [--port=8795] [--out=folder]
// ?render=webgl opens the same page with WebGL 2, and ?render=webgpu tries again after a failure.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { serve } from './browser.mjs';
import { patchForPlay } from './replay/bridge.mjs';
import { PROFILES } from './shaders/capture.mjs';

const HERE = import.meta.dirname, GAME = path.join(HERE, '../../game');
export const servePlay = ({ out = path.join(HERE, 'out'), port = 0 } = {}) => serve({ '/webgpu/': HERE, '/webgpu/out/': out, '/shaders/': path.join(HERE, 'shaders'), '/': GAME }, { port, changed: { '/blood/ponte.js': patchForPlay(fs.readFileSync(path.join(GAME, 'blood/ponte.js'), 'utf8'), { defines: PROFILES.desktop.defines, manifest: '/webgpu/out/shaders.json' }) } });

if (process.argv[1] === import.meta.filename) {
  const { values: o } = parseArgs({ options: { port: { type: 'string', default: '8795' }, out: { type: 'string' } } }), site = await servePlay({ out: o.out, port: +o.port });
  console.log(`WebGPU:  ${site.url.replace('127.0.0.1', 'localhost')}/blood/\nWebGL 2: ${site.url.replace('127.0.0.1', 'localhost')}/blood/?render=webgl\nCtrl+C stops.`);
}
