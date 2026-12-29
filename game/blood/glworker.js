// The other side of glremote.js: owns the canvas and plays the calls that the page recorded. One tape is one task, so the browser never shows half a frame.
import { CALLS, EXTENSIONS, play } from './glcalls.js?v=';
import { pinta } from './aparelho.js?v=';
import { compressorDe, semCompressao } from './aperta.js?v=';
let gl = null, canvas = null, parallel = null, polling = false; const objects = new Map([[0, null]]), functions = {}, linking = new Map(), fences = new Map(), checked = new WeakSet();

/** What the page would ask before the first frame, tried on a context of its own so that it leaves no state behind. */
function probe(attributes) {
  const g = new OffscreenCanvas(16, 16).getContext('webgl2', attributes); if (!g) throw new Error('no WebGL 2 in the worker');
  const extensions = /** @type {Record<string, any>} */ ({}), params = {}, samples = {}, paints = {}, know = k => { params[k] = g.getParameter(k); };
  for (const name of EXTENSIONS) { const x = g.getExtension(name); if (!x) continue; extensions[name] = {}; for (const k in x) if (typeof x[k] === 'number') extensions[name][k] = x[k]; }
  know(g.RENDERER); if (extensions.WEBGL_debug_renderer_info) know(extensions.WEBGL_debug_renderer_info.UNMASKED_RENDERER_WEBGL); if (extensions.EXT_texture_filter_anisotropic) know(extensions.EXT_texture_filter_anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
  for (const f of [g.R11F_G11F_B10F, g.DEPTH_COMPONENT32F]) samples[f] = [...g.getInternalformatParameter(g.RENDERBUFFER, f, g.SAMPLES) || []];
  for (const n of [2, 4]) paints[n] = pinta(g, g.R11F_G11F_B10F, n);
  const c = compressorDe(g), compressor = /** @type {any} */ (c ? c.tried : { reason: semCompressao }); if (compressor.naMao) throw new Error('photos would be compressed by the processor');
  g.getExtension('WEBGL_lose_context')?.loseContext(); return { extensions, params, samples, paints, compressor };
}

function open(data) {
  const found = probe(data.attributes); canvas = data.canvas; gl = canvas.getContext('webgl2', data.attributes); if (!gl) throw new Error('no WebGL 2 on the canvas');
  canvas.addEventListener('webglcontextlost', v => { v.preventDefault(); postMessage({ gone: true }); });
  const owners = [gl, ...EXTENSIONS.map(name => gl.getExtension(name)).filter(Boolean)]; parallel = gl.getExtension('KHR_parallel_shader_compile');
  for (const name of Object.keys(CALLS)) { const owner = owners.find(o => typeof o[name] === 'function'); if (owner) functions[name] = owner[name].bind(owner); }
  Object.assign(functions, own); postMessage(found);
}

const own = {
  resize(w, h) { if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h; },
  checkPixel() { const u = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, u); if (!u[3]) postMessage({ blank: true }); },
  // The page lets go of the shaders when it takes the program as ready, and their messages go with them
  detachShader(p, s) {
    if (!checked.has(p)) { checked.add(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) postMessage({ refused: gl.getAttachedShaders(p).map(x => gl.getShaderInfoLog(x)).find(Boolean) || gl.getProgramInfoLog(p) || 'no reason given' }); }
    gl.detachShader(p, s);
  },
};

function run(name, kinds, args) {
  const born = kinds[0] === 'n' ? args.shift() : 0, first = born ? 1 : 0;
  for (let i = 0; i < args.length; i++) if (kinds[i + first] === 'o') { const id = args[i]; args[i] = objects.get(id); if (name.startsWith('delete')) { objects.delete(id); linking.delete(id); fences.delete(id); objects.set(0, null); } else if (name === 'linkProgram') linking.set(id, args[i]); }
  const result = functions[name](...args); if (!born) return; objects.set(born, result); if (name === 'fenceSync') fences.set(born, result);
}

/** Tells the page which fences the GPU reached and which programs finished. The browser only updates both between tasks. */
function poll() {
  polling = false; const done = [];
  for (const [id, s] of fences) if (!s || gl.getSyncParameter(s, gl.SYNC_STATUS) === gl.SIGNALED) { fences.delete(id); done.push(id); }
  for (const [id, p] of linking) if (!parallel || gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) { linking.delete(id); done.push(id); }
  if (done.length) postMessage({ done }); later();
}
const later = () => { if (!polling && fences.size + linking.size) { polling = true; setTimeout(poll, 1); } };

onmessage = ({ data }) => {
  try { if (!gl) return open(data); play(data.buffer, data.n, data.extras, run); for (const x of data.extras) x.close?.(); postMessage({ buffer: data.buffer }, /** @type {any} */ ([data.buffer])); later(); }
  catch (/** @type {any} */ x) { postMessage({ failed: String(x?.message || x) }); }
};
