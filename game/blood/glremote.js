// ?render=worker. Stands in for the WebGL 2 context: the page records its calls, and a worker that owns the canvas plays them (glworker.js).
// Nothing here waits for the GPU. State the game reads back is kept on this side, and fences and finished programs arrive as messages.
import { CALLS, Tape } from './glcalls.js?v=';
const START_LIMIT = 15000, CRASHED = 'ludgero_render_worker_crashed', SPARE = 3, SPARE_BYTES = 1 << 22;

/** `tela` is a new element when the worker failed, because a canvas handed to a worker cannot come back. @returns {Promise<{ gl: any, tela: any, reason?: string }>} */
export async function openRemote(tela, attributes, qs = new URLSearchParams(location.search)) {
  const refuse = reason => { console.warn('render worker not used:', reason); return { gl: null, tela, reason }; };
  if (['custo', 'partes'].some(k => qs.has(k))) return refuse('the benchmarks time the GPU from the page');
  if (/Android/i.test(navigator.userAgent)) return refuse('not validated on Android');
  if (!window.Worker || !tela.transferControlToOffscreen) return refuse('no OffscreenCanvas');
  if (sessionStorage[CRASHED]) return refuse(sessionStorage[CRASHED]);
  let worker, handed = false;
  try {
    worker = new Worker(new URL('./glworker.js?v=', import.meta.url), { type: 'module' });
    const ready = new Promise((ok, no) => {
      worker.onmessage = ({ data }) => data.failed ? no(new Error(data.failed)) : ok(data); worker.onerror = v => no(new Error(v.message || 'the worker did not load')); setTimeout(() => no(new Error('the worker did not answer')), START_LIMIT);
    });
    const canvas = tela.transferControlToOffscreen(); handed = true; worker.postMessage({ canvas, attributes }, [canvas]);
    return { gl: remote(tela, worker, await ready), tela };
  } catch (/** @type {any} */ x) {
    worker?.terminate(); if (handed) { const fresh = tela.cloneNode(); tela.replaceWith(fresh); tela = fresh; }
    return refuse(x.message);
  }
}

function remote(tela, worker, { params, extensions, samples, paints, compressor }) {
  const gl = /** @type {any} */ ({ canvas: tela, paints, compressor, refused: [] }); for (const k in WebGL2RenderingContext) if (typeof WebGL2RenderingContext[k] === 'number') gl[k] = WebGL2RenderingContext[k];
  let tape = new Tape(), nextId = 1, lost = false; const spare = [], waiting = new Map();
  const send = () => {
    if (!tape.n || lost) { tape.n = 0; tape.extras = []; return; }
    const { buffer, n, extras } = tape; tape = new Tape(spare.pop()); worker.postMessage({ buffer, n, extras }, [buffer, ...extras.filter(x => x instanceof ImageBitmap)]);
  };
  const add = (name, args) => { if (!tape.n) queueMicrotask(send); tape.add(name, args); };
  for (const [name, kinds] of Object.entries(CALLS)) gl[name] = kinds[0] === 'n' ? (...args) => { const o = { id: nextId++ }; add(name, [o, ...args]); return o; } : (...args) => add(name, args);
  const also = (name, f) => { const real = gl[name]; gl[name] = (...args) => { f(...args); return real(...args); }; };

  let program = null, view = [0, 0, 300, 150], draw = null, unit = gl.TEXTURE0, array = null; const enabled = new Set(), units = {}, page = { elements: null }; let vao = page;
  also('useProgram', p => { program = p; }); also('viewport', (...v) => { view = v; }); also('enable', x => enabled.add(x)); also('disable', x => enabled.delete(x));
  also('bindFramebuffer', (a, f) => { if (a !== gl.READ_FRAMEBUFFER) draw = f; }); also('deleteFramebuffer', f => { if (f && f === draw) draw = null; });
  also('bindVertexArray', v => { vao = v || page; }); also('deleteVertexArray', v => { if (v === vao) vao = page; });
  also('bindBuffer', (a, b) => { if (a === gl.ELEMENT_ARRAY_BUFFER) vao.elements = b; else if (a === gl.ARRAY_BUFFER) array = b; }); also('deleteBuffer', b => { if (b === array) array = null; if (b === vao.elements) vao.elements = null; });
  also('activeTexture', u => { unit = u; }); also('bindTexture', (a, t) => { (units[unit] ||= {})[a] = t; }); also('texParameteri', (a, k, v) => { const t = units[unit]?.[a]; if (t) (t.params ||= {})[k] = v; });
  const state = { [gl.CURRENT_PROGRAM]: () => program, [gl.VIEWPORT]: () => view, [gl.DRAW_FRAMEBUFFER_BINDING]: () => draw, [gl.ARRAY_BUFFER_BINDING]: () => array, [gl.ELEMENT_ARRAY_BUFFER_BINDING]: () => vao.elements || null, [gl.TEXTURE_BINDING_2D]: () => units[unit]?.[gl.TEXTURE_2D] || null, [gl.TEXTURE_BINDING_2D_ARRAY]: () => units[unit]?.[gl.TEXTURE_2D_ARRAY] || null };
  const untouched = { [gl.TEXTURE_WRAP_S]: gl.REPEAT, [gl.TEXTURE_WRAP_T]: gl.REPEAT, [gl.TEXTURE_MIN_FILTER]: gl.NEAREST_MIPMAP_LINEAR, [gl.TEXTURE_MAG_FILTER]: gl.LINEAR };
  gl.getParameter = k => { if (state[k]) return state[k](); if (k in params) return params[k]; throw new Error(`the page does not know parameter 0x${k.toString(16)}`); };
  gl.getTexParameter = (a, k) => units[unit]?.[a]?.params?.[k] ?? untouched[k]; gl.isEnabled = x => enabled.has(x); gl.getInternalformatParameter = (_, format) => samples[format]; gl.getError = () => 0; gl.isContextLost = () => lost;
  const given = Object.fromEntries(Object.entries(extensions).map(([name, constants]) => [name, { ...constants }])); gl.getExtension = name => given[name] || null;
  for (const [name, call] of [['EXT_clip_control', 'clipControlEXT'], ['WEBGL_provoking_vertex', 'provokingVertexWEBGL']]) if (given[name]) given[name][call] = gl[call];

  also('shaderSource', (s, text) => { s.text = text; }); also('attachShader', (p, s) => { (p.shaders ||= []).push(s); }); also('detachShader', (p, s) => { p.shaders = p.shaders.filter(x => x !== s); });
  // A name that no `uniform` line has is absent for certain. One the compiler dropped gets a location here, and the worker ignores what is sent to it.
  also('linkProgram', p => { waiting.set(p.id, p); p.uniforms = new Set(p.shaders.flatMap(s => [...s.text.matchAll(/\buniform\s([^;]+)/g)].flatMap(m => m[1].match(/\w+/g)))); });
  const locate = gl.getUniformLocation; gl.getUniformLocation = (p, name) => p.uniforms.has(name) ? locate(p, name) : null;
  gl.getAttachedShaders = p => p.shaders || []; gl.getShaderSource = s => s.text; gl.getShaderInfoLog = gl.getProgramInfoLog = () => '';
  // The worker checks each link and reports a failure later, in `refused`
  gl.getProgramParameter = (p, k) => k === gl.LINK_STATUS || !waiting.has(p.id);

  const cut = (d, from, n) => from || n ? d.subarray(from, n ? from + n : undefined) : d;
  for (const name of ['uniform2fv', 'uniform3fv', 'uniform4fv', 'uniform4uiv']) gl[name] = (l, d, from, n) => add(name, [l, Array.isArray(d) ? new (name === 'uniform4uiv' ? Uint32Array : Float32Array)(d) : cut(d, from, n)]);
  gl.uniformMatrix4fv = (l, turned, d, from, n) => add('uniformMatrix4fv', [l, turned, cut(d, from, n)]);
  if (given.WEBGL_multi_draw) given.WEBGL_multi_draw.multiDrawElementsWEBGL = (mode, counts, a, type, offsets, b, n) => add('multiDrawElementsWEBGL', [mode, counts.subarray(a, a + n), 0, type, offsets.subarray(b, b + n), 0, n]);
  // The page closes a photo right after sending it, so it has to leave now
  gl.texSubImage2D = (...a) => { if (a.length > 7) return add('texSubImage2D', a); const [target, level, x, y, format, type, photo] = a; add('texSubImage2D', [target, level, x, y, photo.width, photo.height, format, type, photo]); send(); };
  // Bytes cannot come back in time. The game only asks whether a photo was painted: the answer is yes, and the worker warns if it was not
  gl.readPixels = (...a) => { if (typeof a[6] === 'number') return add('readPixels', a); if (a[2] !== 1 || a[3] !== 1) throw new Error('the page cannot read pixels from the worker'); add('checkPixel', []); a[6].fill(255); };
  gl.fenceSync = (what, flags) => { const s = { id: nextId++ }; waiting.set(s.id, s); add('fenceSync', [s, what, flags]); return s; }; also('deleteSync', s => s && waiting.delete(s.id));
  gl.getSyncParameter = s => waiting.has(s.id) ? gl.UNSIGNALED : gl.SIGNALED; gl.flush = send;

  let size = [300, 150]; const resize = (w, h) => { size = [w, h]; add('resize', size); };
  Object.defineProperties(tela, { width: { get: () => size[0], set: w => resize(w, size[1]) }, height: { get: () => size[1], set: h => resize(size[0], h) } });

  const stop = why => { if (lost) return; lost = true; if (why) { sessionStorage[CRASHED] = why; console.error('render worker stopped:', why); } tela.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); };
  worker.onerror = v => stop(v.message || 'the worker stopped');
  worker.onmessage = ({ data: { done, buffer, refused, blank, gone, failed } }) => {
    if (done) for (const id of done) waiting.delete(id); if (buffer && spare.length < SPARE && buffer.byteLength <= SPARE_BYTES) spare.push(buffer);
    if (refused) { gl.refused.push(refused.trim().slice(0, 160)); console.error('program', refused); } if (blank) console.warn('a photo came out blank in the worker'); if (gone) stop(); if (failed) stop(failed);
  };
  return gl;
}
