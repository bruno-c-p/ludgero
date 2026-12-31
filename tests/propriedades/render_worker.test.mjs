// The two halves of ?render=worker, joined without a browser: what the page asks of glremote.js has to reach the real context in glworker.js unchanged and in order.
import assert from 'node:assert/strict'; import test from 'node:test';
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));
const K = { TEXTURE0: 0x84C0, TEXTURE_2D: 0xDE1, TEXTURE_2D_ARRAY: 0x8C1A, TEXTURE_BINDING_2D: 0x8069, TEXTURE_BINDING_2D_ARRAY: 0x8C1D, ARRAY_BUFFER: 0x8892, ELEMENT_ARRAY_BUFFER: 0x8893, FRAMEBUFFER: 0x8D40, READ_FRAMEBUFFER: 0x8CA8, DRAW_FRAMEBUFFER_BINDING: 0x8CA6, CURRENT_PROGRAM: 0x8B8D, VIEWPORT: 0xBA2, ARRAY_BUFFER_BINDING: 0x8894, ELEMENT_ARRAY_BUFFER_BINDING: 0x8895, TEXTURE_WRAP_S: 0x2802, TEXTURE_WRAP_T: 0x2803, TEXTURE_MIN_FILTER: 0x2801, TEXTURE_MAG_FILTER: 0x2800, REPEAT: 0x2901, NEAREST_MIPMAP_LINEAR: 0x2702, LINEAR: 0x2601, LINK_STATUS: 0x8B82, SYNC_STATUS: 0x9114, SIGNALED: 0x9119, UNSIGNALED: 0x9118, SYNC_GPU_COMMANDS_COMPLETE: 0x9117, RENDERER: 0x1F01, R11F_G11F_B10F: 0x8C3A, DEPTH_COMPONENT32F: 0x8CAC, RGBA: 0x1908, UNSIGNED_BYTE: 0x1401 };
const world = { log: [], signaled: false, links: true, compiled: false, alpha: 255 };
function fakeContext() {
  const copy = a => ArrayBuffer.isView(a) ? a.slice() : a, gl = {
    ...K, getExtension: n => n === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: 0x91B1 } : n === 'WEBGL_multi_draw' ? { multiDrawElementsWEBGL: (...a) => world.log.push(['multiDrawElementsWEBGL', ...a.map(copy)]) } : null, getParameter: k => k === K.RENDERER ? 'fake GPU' : null, getInternalformatParameter: () => new Int32Array([4, 2]), checkFramebufferStatus: () => 0, getError: () => 0, isContextLost: () => false,
    getSyncParameter: () => world.signaled ? K.SIGNALED : K.UNSIGNALED, getProgramParameter: (_, k) => k === K.LINK_STATUS ? world.links : world.compiled, getAttachedShaders: () => [{}], getShaderInfoLog: () => 'bad shader', getProgramInfoLog: () => '', readPixels: (...a) => { if (ArrayBuffer.isView(a[6])) a[6].fill(world.alpha); else world.log.push(['readPixels', ...a]); },
  };
  return new Proxy(gl, { get: (o, k) => k in o ? o[k] : typeof k === 'string' && /^[a-z]/.test(k) ? (...a) => { world.log.push([k, ...a.map(copy)]); return /^(create|fence|getUniformLocation)/.test(k) ? { made: k } : undefined; } : undefined });
}
class Bitmap { constructor(width, height) { Object.assign(this, { width, height, open: true }); } close() { this.open = false; } }
class Canvas { constructor() { this.size = [300, 150]; } get width() { return this.size[0]; } set width(w) { this.size[0] = w; world.log.push(['width', w]); } get height() { return this.size[1]; } set height(h) { this.size[1] = h; world.log.push(['height', h]); } getContext() { return this.gl ||= fakeContext(); } addEventListener(_, f) { this.lost = f; } }
let started;
/** One page and one worker. The worker module keeps its state in globals, so each start imports it again. */
async function start({ fail } = {}) {
  Object.assign(world, { log: [], signaled: false, links: true, compiled: false, alpha: 255 }); let worker; started = (started || 0) + 1; const lost = [], store = {}, canvas = new Canvas();
  const element = { transferControlToOffscreen: () => canvas, cloneNode: () => ({ fresh: true }), replaceWith(x) { this.replaced = x; }, dispatchEvent: v => lost.push(v.type) };
  class FakeWorker { constructor() { worker = this; this.ready = fail === 'silent' ? new Promise(() => {}) : (async () => { globalThis.onmessage = null; globalThis.postMessage = data => queueMicrotask(() => this.onmessage({ data })); await import(`../../game/blood/glworker.js?start=${started}`); this.play = globalThis.onmessage; })(); } postMessage(data) { this.ready.then(() => fail === 'load' ? this.onerror({ message: '' }) : this.play({ data })); } terminate() { this.dead = true; } }
  Object.assign(globalThis, { window: { Worker: FakeWorker }, Worker: FakeWorker, location: { search: '' }, sessionStorage: store, ImageBitmap: Bitmap, WebGL2RenderingContext: K, OffscreenCanvas: Canvas, ImageData: class { constructor(d, w, h) { Object.assign(this, { width: w, height: h }); } }, Event: class { constructor(type) { this.type = type; } } });
  const { openRemote } = await import('../../game/blood/glremote.js'); const opened = await openRemote(element, {}, new URLSearchParams()); world.log = []; return { ...opened, element, worker, lost, store, canvas };
}
const played = async () => { await tick(5); const l = world.log; world.log = []; return l; };

test('calls arrive in order, with the right objects and copies of the bytes', async () => {
  const { gl, element } = await start(), memory = new Float32Array([1, 2, 3, 4, 5, 6]), b = gl.createBuffer(), t = gl.createTexture();
  element.width = 640; element.height = 360; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, memory.subarray(1, 4), 7); memory.fill(0); gl.bufferData(gl.ARRAY_BUFFER, 4096, 7); gl.bindTexture(gl.TEXTURE_2D, t); gl.polygonOffset(-1.5, .25); gl.bindTexture(gl.TEXTURE_2D, null); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([9, 8, 7])); gl.drawBuffers([5, 6]);
  assert.deepEqual([element.width, element.height], [640, 360]);
  assert.deepEqual(await played(), [['createBuffer'], ['createTexture'], ['width', 640], ['height', 360], ['bindBuffer', gl.ARRAY_BUFFER, { made: 'createBuffer' }], ['bufferData', gl.ARRAY_BUFFER, new Float32Array([2, 3, 4]), 7], ['bufferData', gl.ARRAY_BUFFER, 4096, 7], ['bindTexture', gl.TEXTURE_2D, { made: 'createTexture' }], ['polygonOffset', -1.5, .25], ['bindTexture', gl.TEXTURE_2D, null], ['texSubImage2D', gl.TEXTURE_2D, 0, 0, 0, 3, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([9, 8, 7])], ['drawBuffers', [5, 6]]]);
});
test('a tape grows past its first size without losing a call', async () => {
  const { gl } = await start(), big = new Uint32Array(3e5).map((_, i) => i); gl.bufferData(1, big, 2); for (let i = 0; i < 9e4; i++) gl.uniform1i(null, i); const l = await played(); assert.equal(l.length, 90001); assert.deepEqual(l[0][2], big); assert.equal(l[90000][2], 89999);
});
test('a photo leaves at once, so the page may close it', async () => {
  const { gl } = await start(), photo = new Bitmap(8, 4); gl.texSubImage2D(1, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, photo); const [call] = await played(); assert.deepEqual(call.slice(0, 9), ['texSubImage2D', 1, 0, 0, 0, 8, 4, gl.RGBA, gl.UNSIGNED_BYTE]); assert.equal(call[9], photo); assert.equal(photo.open, false);
});
test('fences and programs are pending until the worker says otherwise, and a refused program is reported', async () => {
  const { gl } = await start(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), done = 0x91B1, p = gl.createProgram(), sh = gl.createShader(1);
  gl.shaderSource(sh, 'uniform vec4 uA,uB[3];\nuniform highp float uC;'); gl.attachShader(p, sh); gl.linkProgram(p); await tick(10); assert.equal(gl.getSyncParameter(s, gl.SYNC_STATUS), gl.UNSIGNALED); assert.equal(gl.getProgramParameter(p, done), false);
  world.signaled = world.compiled = true; world.links = false; await tick(20); assert.equal(gl.getSyncParameter(s, gl.SYNC_STATUS), gl.SIGNALED); assert.equal(gl.getProgramParameter(p, done), true);
  assert.deepEqual(['uA', 'uB', 'uC', 'uD'].map(n => !!gl.getUniformLocation(p, n)), [true, true, true, false]); gl.detachShader(p, sh); await tick(5); assert.deepEqual(gl.refused, ['bad shader']); assert.deepEqual(gl.getAttachedShaders(p), []);
});
test('state the game reads back is known on this side', async () => {
  const { gl } = await start(), p = gl.createProgram(), v = gl.createVertexArray(), b = gl.createBuffer(), f = gl.createFramebuffer(), t = gl.createTexture();
  gl.useProgram(p); gl.viewport(1, 2, 3, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindVertexArray(v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bindVertexArray(null);
  assert.equal(gl.getParameter(gl.CURRENT_PROGRAM), p); assert.deepEqual(gl.getParameter(gl.VIEWPORT), [1, 2, 3, 4]); assert.equal(gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), f); assert.equal(gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), null); gl.bindVertexArray(v); assert.equal(gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), b);
  gl.bindTexture(gl.TEXTURE_2D, t); assert.equal(gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S), gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, 5); assert.equal(gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S), 5); assert.throws(() => gl.getParameter(0x1234), /does not know/);
});
test('many draws in one call send only their own part of the lists', async () => {
  const { gl } = await start(); gl.getExtension('WEBGL_multi_draw').multiDrawElementsWEBGL(4, new Int32Array([1, 2, 3, 99]), 0, 5, new Int32Array([10, 20, 30, 99]), 0, 3); assert.deepEqual(await played(), [['multiDrawElementsWEBGL', 4, new Int32Array([1, 2, 3]), 0, 5, new Int32Array([10, 20, 30]), 0, 3]]);
});
test('the modules that wrap the context work on the recorded one', async () => {
  const { gl } = await start(), { cacheGlState } = await import('../../game/blood/poupa.js'), { trackGpuMemory } = await import('../../game/blood/diario.js'), set = cacheGlState(gl, true), count = trackGpuMemory(gl), t = gl.createTexture(), b = gl.createBuffer();
  gl.activeTexture(gl.TEXTURE0 + 2); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, 0x8058, 1024, 1024); gl.bindBuffer(gl.ARRAY_BUFFER, b); set(0, 3, 0x1406, false, 12, 0, 0); set(0, 3, 0x1406, false, 12, 0, 0);
  assert.equal(count.totals.textures, 4); gl.deleteTexture(t); assert.equal(count.totals.textures, 0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, 0x8058, 1024, 1024); assert.equal(count.totals.textures, 4); assert.deepEqual((await played()).slice(0, 9).map(c => c[0]), ['createTexture', 'createBuffer', 'activeTexture', 'bindTexture', 'texStorage2D', 'bindBuffer', 'enableVertexAttribArray', 'vertexAttribPointer', 'vertexAttribDivisor']);
});
test('a worker that does not load gives back a fresh canvas', async () => { const { gl, tela, element, worker, reason } = await start({ fail: 'load' }); assert.equal(gl, null); assert.equal(tela, element.replaced); assert.equal(worker.dead, true); assert.match(reason, /did not load/); });
test('a lost GPU and a crash both reopen the page, and only the crash is remembered', async () => {
  const a = await start(); a.canvas.lost({ preventDefault() {} }); await tick(); assert.deepEqual(a.lost, ['webglcontextlost']); assert.equal(a.gl.isContextLost(), true); assert.deepEqual(a.store, {});
  const b = await start(); b.worker.onerror({ message: 'boom' }); b.worker.onerror({ message: 'again' }); assert.deepEqual(b.lost, ['webglcontextlost']); assert.deepEqual(Object.values(b.store), ['boom']);
});
