const change = (source, swaps) => { for (const [from, to] of swaps) { if (source.split(from).length !== 2) throw new Error(`ponte.js changed, look for: ${from}`); source = source.replace(from, () => to); } return source; };
const IMPORTS = '{ env: /** @type {any} */ (env) })).exports';

export const patchBridge = (source, options) => change(source, [
  ['window.VIVA = 1;', `window.VIVA = 1; await (await import('/webgpu/replay/mirror.mjs')).start(${JSON.stringify(options)});`],
  [IMPORTS, '{ env: window.MIRROR.wrap(env, { O, gl, memory: () => e.memory.buffer }) })).exports'],
]);

export const patchForPlay = (source, options) => change(source, [
  ['const gl = remote?.gl ||', `const webgpu = await (await import('/webgpu/play/start.mjs')).start(tela, ${JSON.stringify(options)}), gl = webgpu?.gl || remote?.gl ||`],
  ['poupa(gl, !(', 'poupa(gl, !webgpu && !('],
  ['compressorDe(gl, gl.compressor)', 'webgpu ? webgpu.compressor : compressorDe(gl, gl.compressor)'],
  ...source.includes('buildEarly') ? [['ajudantes.forEach(lend); await buildEarly(program);', 'ajudantes.forEach(lend); if (!webgpu) await buildEarly(program);']] : [],
  ['return !!window.PARADO || cercas.length < 2;', 'return !!window.PARADO || !webgpu?.busy() && cercas.length < 2;'],
  ['cercas.length < 3 &&', 'cercas.length < (window.SIMULATED ? 1 : 3) &&'],
  ['|| ++esperou > 120) { if (esperou > 120) {', '|| !webgpu && !window.SIMULATED && ++esperou > 120) { if (esperou > 120) {'],
  [IMPORTS, '{ env: webgpu ? webgpu.wrap(env, { O, memory: () => e.memory.buffer }) : env })).exports'],
]);
