// Opens the game on WebGPU, or says why not and leaves the canvas untouched for WebGL 2. Computers only: phones and weak devices never
// get past the first check, and download nothing else from here.
import { Backend, CALLS, openDevice, textureCanvas } from '../replay/backend.mjs';
import { LISTS, readLists } from '../replay/lists.mjs';
import { pageGl } from './gl.mjs';
import { Squeezer } from './squeeze.mjs';

const REFUSED = 'ludgero_webgpu_refused';
const remembered = () => { try { return sessionStorage[REFUSED] || ''; } catch { return ''; } }, remember = why => { try { sessionStorage[REFUSED] = why; } catch { /* the next load tries WebGPU again */ } };

/** Why this visit should not even try, or ''. Exported for the tests. */
export function whyNot(query, { touch, userAgent, refused }) {
  if (query.get('render') === 'webgl') return 'asked for WebGL 2';
  if (query.get('render') === 'worker') return 'the render worker draws with WebGL 2';
  if (touch || query.has('toque') || query.has('leve') || query.has('fraco') || /Android|iPhone|iPad|Mobile/i.test(userAgent)) return 'phones and weak devices use WebGL 2';
  if (['custo', 'partes', 'medir'].some(k => query.has(k))) return 'the benchmarks time WebGL 2';
  return refused && query.get('render') !== 'webgpu' ? refused : '';
}

/** Draws colors brighter than white and reads them back. An adapter that promises a format can still paint it wrong. */
async function paints(device) {
  const t = device.createTexture({ size: [4, 4], format: 'rg11b10ufloat', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }), out = device.createBuffer({ size: 1024, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = device.createCommandEncoder();
  e.beginRenderPass({ colorAttachments: [{ view: t.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [.5, 2, 4, 1] }] }).end(); e.copyTextureToBuffer({ texture: t }, { buffer: out, bytesPerRow: 256 }, [4, 4]); device.queue.submit([e.finish()]);
  await out.mapAsync(GPUMapMode.READ); const v = new Uint32Array(out.getMappedRange())[0], part = (bits, m) => 2 ** ((bits >> m) - 15) * (1 + (bits & (1 << m) - 1) / (1 << m)), got = [part(v & 2047, 6), part(v >>> 11 & 2047, 6), part(v >>> 22, 5)];
  t.destroy(); out.destroy(); return [.5, 2, 4].every((x, i) => Math.abs(got[i] - x) < .1);
}

const badge = text => { const d = document.createElement('div'); d.id = 'render'; d.textContent = text; d.style.cssText = 'position:fixed;right:8px;bottom:6px;z-index:5;font:11px system-ui,sans-serif;color:#fff;opacity:.6;pointer-events:none;text-shadow:0 1px 2px #000'; document.body.append(d); };

export async function start(tela, { defines, manifest }) {
  const query = new URLSearchParams(location.search); window.SIMULATED = query.has('software'); // bridge.mjs then keeps one frame on the GPU at a time, on either backend
  const refuse = why => { console.warn('WebGPU not used:', why); badge('WebGL 2'); window.RENDER = { name: 'webgl2', why }; return null; };
  const why = whyNot(query, { touch: matchMedia('(pointer:coarse)').matches, userAgent: navigator.userAgent, refused: remembered() }); if (why) return refuse(why);
  const marks = { asked: performance.now() }, mark = name => { marks[name] = performance.now(); }; let device, adapter, programs, recipes;
  // both files are asked for before the GPU answers, and thrown away if it says no
  const files = [manifest, manifest.replace('shaders.json', 'recipes.json')].map(f => fetch(f).then(a => { if (!a.ok) throw new Error(`no shaders: ${a.status}`); return a.json(); })); files.forEach(f => f.catch(() => {}));
  try {
    ({ device, adapter } = await openDevice({ software: query.has('software') })); if (!await paints(device)) throw new Error('the GPU paints wrong colors');
    mark('device'); [programs, recipes] = await Promise.all(files); mark('shaders');
  } catch (x) { device?.destroy(); return refuse(x.message); }
  // Chromium's simulated GPU on headless Linux loses the device a few frames after anything draws on a canvas, even on an empty page
  // (probe-device.mjs). ?offscreen draws the same frames on a texture nobody sees, so that CI can test everything else.
  const hidden = query.has('offscreen') && textureCanvas(device, tela);
  const b = new Backend(hidden || tela, device, adapter, programs, defines), info = adapter.info;
  if (hidden) b.follow = tela;
  /** From here on the canvas belongs to WebGPU. The page reloads through ponte.js's own recovery, which keeps the place and the room, and opens WebGL 2. */
  const stop = reason => { if (b.stopped) return; b.stopped = reason; console.error('WebGPU stopped:', reason); remember(reason); tela.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); };
  device.lost.then(l => { if (!b.closing) stop(`device lost: ${l.message || l.reason}`); }); addEventListener('pagehide', () => { b.closing = true; });
  // Firefox reports the writes to a lost device before it says that the device is lost, so the loss gets a moment to be the reason
  device.onuncapturederror = e => { b.errors.push(e.error.message); Promise.race([device.lost, new Promise(r => setTimeout(r, 100))]).then(() => stop(`refused: ${e.error.message.slice(0, 300)}`)); };
  // The game opens while these are built. ponte.js lifts the cover only when busy() says that none is missing
  b.hidden = true; b.prepare(recipes).then(() => { mark('pipelines'); b.hidden = false; if (!query.has('keepmodules')) b.releaseModules(); // the switch is for check-memory.mjs
    if (b.errors.length) stop(b.errors[0]);  });
  badge('WebGPU experimental'); window.RENDER = { name: 'webgpu', backend: b, stop, marks };
  const squeezer = new Squeezer(b), compressor = squeezer.blocks ? Object.assign((t, image, color, two) => { try { return squeezer.photo(t.texture, image, color, two); } catch (x) { stop(`compression: ${x.message}`); return true; } }, { tipo: 'BC', motivo: '' }) : null;
  // An experiment for check-opening.mjs, off by default: ?inflight=32 leaves photos for the next frame while the GPU still holds 32 MB of others
  const most = +query.get('inflight') * 2 ** 20 || Infinity;
  return { drain: waiting => { for (let left = waiting.length; left && (b.stopped || !(b.inFlight >= most)); left--) waiting.shift()(); }, busy: () => b.hidden && !b.stopped, gl: pageGl(b, `WebGPU ${info.vendor} ${info.architecture}`, stop), compressor, wrap: (env, page) => wrap(b, query.has('solta') ? null : squeezer, stop, env, page) };
}

/** ponte.js still answers these: they give out or take back object numbers, or count the bytes sent while the game opens. */
const SHARED = /^gl_(programa|pede_programa|programa_pronto|uniforme|buffer|vao|textura|alvo|alvo_amostras|apaga_\w+|sentido|ponto_do_alvo|dados|dados_f|dados_em)$/;

function wrap(b, squeezer, stop, env, { O, memory }) {
  const out = { ...env }; let heap = null, floats = null, ints = null; const look = () => { const m = memory(); if (m !== heap) { heap = m; floats = new Float32Array(m); ints = new Int32Array(m); } };
  const safe = (name, f) => (a, c, d, e, g, h, i, j, k, l) => { if (b.stopped) return 0; try { return f(a, c, d, e, g, h, i, j, k, l); } catch (x) { stop(`${name}: ${x.message}`); return 0; } };
  for (const name of Object.keys(env)) if (name.startsWith('gl_')) {
    const real = env[name], draw = CALLS[name], lists = LISTS[name]; if (!draw) throw new Error(`the backend has no ${name}`);
    if (SHARED.test(name)) out[name] = (...args) => {
      const result = real(...args); if (b.stopped) return result;
      try { draw(b, result, ...readLists(args, lists, memory())); if (name === 'gl_textura') O[result].texture = b.objects[result]; if (b.missing.length) throw new Error(`no WGSL for program ${b.missing[0]}`); } catch (x) { stop(`${name}: ${x.message}`); }
      return result;
    };
    else out[name] = lists ? safe(name, (...args) => draw(b, 0, ...readLists(args.slice(0, real.length), lists, memory()))) : safe(name, (a, c, d, e, g, h, i, j, k, l) => draw(b, 0, a, c, d, e, g, h, i, j, k, l));
  }
  // the calls that come a hundred times a frame
  const uniform = safe('uniform', (l, p, n) => { const u = l > 0 && b.objects[l]; if (!u?.place) return; look(); const { block, offset } = u.place, at = offset >> 2, from = p >>> 2; block.floats.set(floats.subarray(from, from + Math.min(n, block.floats.length - at)), at); block.at = null; });
  out.gl_um4 = out.gl_uv4 = uniform;
  const ranges = format => safe('ranges', (p, n) => { look(); b.ranges(ints.subarray(p >>> 2, (p >>> 2) + n), format); }); out.gl_varios = ranges('uint32'); out.gl_varios_curtos = ranges('uint16');
  const texture = t => { const o = b.objects[t]; if (!o?.gpu) throw new Error(`texture ${t} is empty`); return o; };
  out.gl_reserva_apertada = safe('reserve', (w, h, layers, color, two) => squeezer ? squeezer.reserve(w, h, layers, color, two) : 0);
  out.gl_aperta_camada = (t, layer, source, w, h, color, two) => { safe('layer', () => squeezer.layer(texture(t), layer, texture(source), color, two))(); out.gl_apaga_tex(source); };
  out.gl_aperta_foto = safe('swap', (t, w, h, color, two) => { squeezer?.swap(texture(t), color, two); });
  out.gl_aperta_ceu = safe('sky', (t, w, h) => { squeezer?.half(texture(t), w, h); });
  return out;
}
