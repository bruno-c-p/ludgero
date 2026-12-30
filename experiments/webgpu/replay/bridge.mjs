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
  // Gone once programs.js builds the programs (#436): its queue finds each one ready at once here, because the page's `gl` builds nothing
  ...source.includes('buildEarly') ? [['ajudantes.forEach(lend); await buildEarly(program);', 'ajudantes.forEach(lend); if (!webgpu) await buildEarly(program);']] : [],
  ['return !!window.PARADO || cercas.length < 2;', 'return !!window.PARADO || !webgpu?.busy() && cercas.length < 2;'],
  // After 120 screen refreshes ponte.js stops waiting for the GPU and draws anyway. WebGL calls block by themselves when the GPU is far
  // behind. WebGPU's do not, so a GPU that takes longer than that per frame would fall further behind with every frame. gl.mjs decides when a GPU that does not answer is lost.
  // A simulated GPU draws on the processor, for seconds a frame. Frames in line there save no time, and everything the page asks waits for them.
  ['cercas.length < 3 &&', 'cercas.length < (window.SIMULATED ? 1 : 3) &&'],
  ['|| ++esperou > 120) { if (esperou > 120) {', '|| !webgpu && !window.SIMULATED && ++esperou > 120) { if (esperou > 120) {'],
  [IMPORTS, '{ env: webgpu ? webgpu.wrap(env, { O, memory: () => e.memory.buffer }) : env })).exports'],
]);
