/** Changes the copy of ponte.js that the test server hands out: it waits for the mirror and lets it wrap the import object. Each place must exist exactly once. */
export function patchBridge(source, options) {
  const swap = (from, to) => { if (source.split(from).length !== 2) throw new Error(`ponte.js changed, look for: ${from}`); source = source.replace(from, () => to); };
  swap('window.VIVA = 1;', `window.VIVA = 1; await (await import('/webgpu/replay/mirror.mjs')).start(${JSON.stringify(options)});`);
  swap('{ env: /** @type {any} */ (env) })).exports', '{ env: window.MIRROR.wrap(env, { O, gl, memory: () => e.memory.buffer }) })).exports');
  return source;
}
