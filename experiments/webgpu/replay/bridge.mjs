const change = (source, swaps) => { for (const [from, to] of swaps) { if (source.split(from).length !== 2) throw new Error(`ponte.js changed, look for: ${from}`); source = source.replace(from, () => to); } return source; };
const IMPORTS = '{ env: /** @type {any} */ (env) })).exports';

/** Changes the copy of ponte.js that the test server hands out: it waits for the mirror and lets it wrap the import object. Each place must exist exactly once. */
export const patchBridge = (source, options) => change(source, [
  ['window.VIVA = 1;', `window.VIVA = 1; await (await import('/webgpu/replay/mirror.mjs')).start(${JSON.stringify(options)});`],
  [IMPORTS, '{ env: window.MIRROR.wrap(env, { O, gl, memory: () => e.memory.buffer }) })).exports'],
]);

/** The copy for playing: WebGPU draws the game when it can, and otherwise nothing of ponte.js changes and WebGL 2 opens as usual. */
export const patchForPlay = (source, options) => change(source, [
  ['const gl = remote?.gl ||', `const webgpu = await (await import('/webgpu/play/start.mjs')).start(tela, ${JSON.stringify(options)}), gl = webgpu?.gl || remote?.gl ||`],
  ['poupa(gl, !(', 'poupa(gl, !webgpu && !('], // it remembers bindings, and the game's no longer pass through it
  ['compressorDe(gl, gl.compressor)', 'webgpu ? webgpu.compressor : compressorDe(gl, gl.compressor)'],
  ['if (!celular && !ANDROID) await buildEarly(program);', 'if (!webgpu && !celular && !ANDROID) await buildEarly(program);'],
  ['return !!window.PARADO || cercas.length < 2;', 'return !!window.PARADO || !webgpu?.busy() && cercas.length < 2;'],
  [IMPORTS, '{ env: webgpu ? webgpu.wrap(env, { O, memory: () => e.memory.buffer }) : env })).exports'],
]);
