// The gl_* functions of blood/placa/gl.blood on WebGPU, for the desktop path. It receives the calls the game makes to ponte.js,
// with the same object numbers, so both backends can draw the same frame. The shader conventions are in ../shaders/vulkan.mjs.
// What the desktop path never uses (multisampled targets, block compression) throws.
import { textureLayout, uniformLayout } from '/shaders/layout.mjs';
import { programKey, withDefines } from '/shaders/key.mjs';

const GL = { ARRAY: 0x8892, INDEX: 0x8893, T2: 0x0DE1, T2A: 0x8C1A, BYTE: 0x1400, UBYTE: 0x1401, SHORT: 0x1402, USHORT: 0x1403, INT: 0x1404, FLOAT: 0x1406, FRAMEBUFFER: 0x8D40, READ: 0x8CA8, DRAW: 0x8CA9, COLOR0: 0x8CE0, DEPTH: 0x8D00, DEPTH_TEST: 0x0B71, CULL: 0x0B44, BLEND: 0x0BE2, OFFSET: 0x8037, COVERAGE: 0x809E, FRONT: 0x0404 };
/** GL internal format -> [WebGPU format, bytes per texel]. */
export const FORMATS = { 0x8058: ['rgba8unorm', 4], 0x8C43: ['rgba8unorm-srgb', 4], 0x8229: ['r8unorm', 1], 0x822B: ['rg8unorm', 2], 0x881A: ['rgba16float', 8], 0x8C3A: ['rg11b10ufloat', 4], 0x8230: ['rg32float', 8], 0x8814: ['rgba32float', 16], 0x823C: ['rg32uint', 8], 0x8D76: ['rgba16uint', 8], 0x81A5: ['depth16unorm', 2], 0x8CAC: ['depth32float', 4] };
const VERTEX = { [GL.BYTE]: ['snorm8', 1, 127], [GL.UBYTE]: ['unorm8', 1, 255], [GL.SHORT]: ['snorm16', 2, 32767], [GL.USHORT]: ['unorm16', 2, 65535], [GL.FLOAT]: ['float32', 4, 0] }; // name, bytes, integer range
const FACTOR = { 0: 'zero', 1: 'one', 0x0302: 'src-alpha', 0x0303: 'one-minus-src-alpha' };
const PARAM = { MIN: 0x2801, MAG: 0x2800, S: 0x2802, T: 0x2803, MAX_LEVEL: 0x813D, COMPARE: 0x884C, ANISOTROPY: 0x84FE };
const NEAREST = 0x2600, LINEAR = 0x2601, REPEAT = 0x2901, up = (v, a) => Math.ceil(v / a) * a;
const isDepth = f => f.startsWith('depth'), isInteger = f => f.endsWith('uint');
const TB = GPUTextureUsage, BU = GPUBufferUsage, RING = 1 << 20;

const QUAD = 'struct V{@builtin(position) p:vec4f,@location(0) u:vec2f}@vertex fn v(@builtin(vertex_index) i:u32)->V{let c=vec2f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.);return V(vec4f(c,0.,1.),vec2f(c.x*.5+.5,.5-c.y*.5));}';
const MIP = `${QUAD}@group(0)@binding(0) var t:texture_2d<f32>;@group(0)@binding(1) var s:sampler;@fragment fn f(i:V)->@location(0) vec4f{return textureSampleLevel(t,s,i.u,0.);}`;
const PRESENT = `${QUAD}@group(0)@binding(0) var t:texture_2d<f32>;@fragment fn f(i:V)->@location(0) vec4f{let n=vec2i(textureDimensions(t));let p=vec2i(i.p.xy);return textureLoad(t,vec2i(p.x,n.y-1-p.y),0);}`;

/** Never touches a canvas, so a caller that gets an error can still open WebGL 2 on it. `software` accepts a GPU simulated on the processor. */
export async function openDevice({ software = true } = {}) {
  if (!navigator.gpu) throw new Error('no WebGPU adapter: the browser has no WebGPU'); const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!adapter) throw new Error('no WebGPU adapter');
  if (!software && adapter.info?.isFallbackAdapter) throw new Error('only a simulated GPU');
  if (!adapter.features.has('rg11b10ufloat-renderable')) throw new Error('rg11b10ufloat-renderable is missing');
  const requiredFeatures = ['rg11b10ufloat-renderable', 'float32-filterable', 'timestamp-query', 'texture-compression-bc'].filter(f => adapter.features.has(f));
  const device = await adapter.requestDevice({ requiredFeatures, requiredLimits: { maxBufferSize: adapter.limits.maxBufferSize } });
  return { device, adapter };
}
/** Stands in for a canvas: frames are presented to a texture that nobody sees, and `read` gives back the last one, top row first. */
export function textureCanvas(device, { width, height }) {
  let t = null; const format = navigator.gpu.getPreferredCanvasFormat(), order = format === 'bgra8unorm' ? [2, 1, 0, 3] : [0, 1, 2, 3];
  const c = { width, height, getContext: () => ({ configure() {}, getCurrentTexture() { if (t?.width !== c.width || t.height !== c.height) { t?.destroy(); t = device.createTexture({ size: [c.width, c.height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }); } return t; } }), async read() {
    const { width: w, height: h } = t, row = up(w * 4, 256), out = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = device.createCommandEncoder(); e.copyTextureToBuffer({ texture: t }, { buffer: out, bytesPerRow: row }, [w, h]); device.queue.submit([e.finish()]);
    await out.mapAsync(GPUMapMode.READ); const all = new Uint8Array(out.getMappedRange()), v = new Float32Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) v[(y * w + x) * 4 + k] = all[y * row + x * 4 + order[k]] / 255; out.destroy(); return { w, h, v };
  } }; return c;
}
export async function openBackend(canvas, manifest, defines, offscreen) { const { device, adapter } = await openDevice(); return new Backend(offscreen ? textureCanvas(device, canvas) : canvas, device, adapter, manifest, defines); }

export class Backend {
  constructor(canvas, device, adapter, manifest, defines) {
    Object.assign(this, { canvas, device, adapter, manifest, defines, queue: device.queue });
    this.errors = []; this.missing = []; this.lost = null;
    device.lost.then(l => { this.lost = `${l.reason}: ${l.message}`; });
    device.onuncapturederror = e => { if (this.errors.length < 40) this.errors.push(e.error.message); };
    this.context = canvas.getContext('webgpu'); this.canvasFormat = navigator.gpu.getPreferredCanvasFormat(); this.context.configure({ device, format: this.canvasFormat, alphaMode: 'opaque' });
    this.objects = []; this.serial = 0; this.modules = new Map(); this.pipelines = new Map(); this.samplers = new Map(); this.layouts = new Map(); this.groups = new Map(); this.helpers = new Map(); this.garbage = [];
    this.uniforms = uniformLayout(device); this.blockSize = [0, 0]; for (const p of Object.values(manifest.programs)) for (const b of p.interface.blocks) this.blockSize[b.binding] = Math.max(this.blockSize[b.binding], b.size);
    this.program = null; this.units = Array.from({ length: 32 }, () => ({})); this.unit = 0; this.textureState = 1;
    this.noVao = this.vao = newVao(); this.arrayBuffer = null; this.vertexLayouts = new Map();
    this.screen = { screen: true, colors: [], depth: null, clear: 0 }; this.draw = this.read = this.screen;
    this.state = { depth: false, write: true, cull: false, face: 'back', blend: null, src: 1, dst: 0, offset: false, factor: 0, bias: 0, reversed: 0, viewport: [0, 0, 1, 1], number: 0 }; this.states = new Map(); this.coming = new Set(); this.hidden = false;
    this.encoder = null; this.pass = null; this.epoch = 1; this.ring = []; this.ringAt = 0; this.ringUsed = 0; this.count = this.newCount();
    const zero = device.createBuffer({ size: 16, usage: BU.VERTEX, mappedAtCreation: true }); new Float32Array(zero.getMappedRange()).set([0, 0, 0, 1]); zero.unmap(); this.defaultAttribute = zero;
    this.empty = new Map();
  }
  newCount() { return { draws: 0, passes: 0, submits: 0, midFrameSubmits: 0, pipelines: 0, waited: 0, bindGroups: 0, uniformBytes: 0, unboundTextures: 0 }; }

  // ---- command stream ----
  commands() { return this.encoder ??= this.device.createCommandEncoder(); }
  endPass() { if (this.pass) { this.pass.end(); this.pass = null; } }
  /** Sends what is recorded. `mid` marks a submit forced by an upload to something this batch already used. */
  submit(mid = false) {
    this.applyClear(); this.endPass(); if (!this.encoder) return;
    for (const r of this.ring) if (r.used) this.queue.writeBuffer(r.buffer, 0, r.bytes, 0, r.used);
    this.queue.submit([this.encoder.finish()]); this.encoder = null; this.epoch++; this.count.submits++; if (mid) this.count.midFrameSubmits++;
    for (const r of this.ring) r.used = 0; this.ringAt = 0;
    for (const g of this.garbage.splice(0)) g.destroy();
  }
  /** Where a uniform block already sits in this batch, or null when it changed or the batch is new. */
  placed(b) { return b?.at && b.at[2] === this.epoch ? b.at : null; }
  applyClear() { if (this.draw.clear && !this.pass) this.openPass(); }
  openPass() {
    const { draw } = this, clear = draw.clear; draw.clear = 0;
    const colors = draw.screen ? [{ texture: this.screenTexture(), level: 0, layer: 0 }] : draw.noColor ? [] : draw.colors.filter((c, i) => c && (i === 0 || draw.two));
    const depth = draw.screen ? null : draw.depth; this.endPass();
    for (const a of [...colors, depth]) if (a) a.texture.used = this.epoch;
    const attach = (a, bit) => ({ view: this.targetView(a), load: clear & bit || !a.texture.written ? 'clear' : 'load' });
    const colorAttachments = colors.map(c => { const { view, load } = attach(c, 0x4000); return { view, loadOp: load, storeOp: 'store', clearValue: [0, 0, 0, 0] }; });
    const z = depth && attach(depth, 0x100), label = draw.screen ? 'screen' : [...colors, depth].filter(Boolean).map(a => `${a.texture.format} ${a.texture.w >> a.level}x${a.texture.h >> a.level}`).join(' + ');
    this.pass = this.commands().beginRenderPass({ label, colorAttachments, ...this.timestamps(label), ...z ? { depthStencilAttachment: { view: z.view, depthLoadOp: z.load, depthStoreOp: 'store', depthClearValue: draw.clearDepth ?? 1 } } : {} });
    for (const a of [...colors, depth]) if (a) a.texture.written = true;
    if (draw.screen) this.shown = false; const first = colors[0] || depth; this.size = [Math.max(1, first.texture.w >> first.level), Math.max(1, first.texture.h >> first.level)];
    this.targets = { colors: colors.map(c => c.texture.format), depth: depth?.texture.format || '' }; this.targets.key = `${this.targets.colors}|${this.targets.depth}`;
    this.count.passes++; this.bound = { slots: [] }; this.setViewport();
  }
  setViewport() { if (!this.pass) return; const [x, y, w, h] = this.state.viewport; this.pass.setViewport(x, y, w, h, 0, 1); }
  screenTexture() {
    if (this.follow && (this.canvas.width !== this.follow.width || this.canvas.height !== this.follow.height)) { this.canvas.width = this.follow.width; this.canvas.height = this.follow.height; }
    const { width: w, height: h } = this.canvas; let t = this.screen.texture;
    if (!t || t.w !== w || t.h !== h) { if (t) this.garbage.push(t.gpu); t = this.screen.texture = { w, h, layers: 1, levels: 1, format: 'rgba8unorm', params: {}, views: new Map(), id: ++this.serial }; this.allocate(t); }
    return t;
  }
  /** Sends what is recorded, and shows the picture only when something was drawn on the canvas since the last time. */
  flush() { this.applyClear(); if (this.shown === false) { this.shown = true; this.present(); } else this.submit(); }
  /** Ends the frame: flips the picture onto the canvas and submits. */
  present() {
    this.applyClear(); this.endPass(); const pipeline = this.helper(PRESENT, this.canvasFormat), picture = this.screenTexture(); // it may resize the canvas, so it comes before getCurrentTexture
    const pass = this.commands().beginRenderPass({ colorAttachments: [{ view: this.context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }], ...this.timestamps('present') });
    pass.setPipeline(pipeline); pass.setBindGroup(0, this.device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: picture.gpu.createView() }] })); pass.draw(3); pass.end();
    this.submit();
  }
  startTiming() { this.timing = []; this.querySet ??= this.device.createQuerySet({ type: 'timestamp', count: 256 }); }
  timestamps(label) { const l = this.timing; if (!l || l.length === 128) return {}; l.push(label); return { timestampWrites: { querySet: this.querySet, beginningOfPassWriteIndex: l.length * 2 - 2, endOfPassWriteIndex: l.length * 2 - 1 } }; }
  /** Passes overlap on tile-based GPUs, so a pass counts for how much later the frame ends because of it. */
  async readTiming() {
    const l = this.timing, size = l.length * 16, from = this.device.createBuffer({ size, usage: BU.QUERY_RESOLVE | BU.COPY_SRC }), to = this.device.createBuffer({ size, usage: BU.COPY_DST | BU.MAP_READ }); this.timing = null;
    const e = this.device.createCommandEncoder(); e.resolveQuerySet(this.querySet, 0, l.length * 2, from, 0); e.copyBufferToBuffer(from, 0, to, 0, size); this.queue.submit([e.finish()]);
    await to.mapAsync(GPUMapMode.READ); const t = new BigUint64Array(to.getMappedRange()), out = []; let end = t[0]; for (const [i, label] of l.entries()) { const done = t[i * 2 + 1]; out.push({ label, ms: done > end ? Number(done - end) / 1e6 : 0 }); if (done > end) end = done; } from.destroy(); to.destroy(); return out;
  }
  helper(code, format) {
    const key = format + code.length; let p = this.helpers.get(key);
    if (!p) { const module = this.device.createShaderModule({ code }); this.helpers.set(key, p = this.device.createRenderPipeline({ layout: 'auto', vertex: { module }, fragment: { module, targets: [{ format }] } })); }
    return p;
  }

  // ---- textures ----
  allocate(t) {
    const usage = TB.TEXTURE_BINDING | TB.COPY_DST | TB.COPY_SRC | (/^(bc|rgb9)/.test(t.format) ? 0 : TB.RENDER_ATTACHMENT);
    t.gpu = this.device.createTexture({ label: t.label || '', size: [t.w, t.h, t.layers], format: t.format, mipLevelCount: t.levels, usage }); t.views.clear(); t.id = ++this.serial; t.version = ++this.serial; t.keys = null; t.written = false;
  }
  targetView({ texture, level, layer }) { const key = `${level}.${layer}`; let v = texture.views.get(key); if (!v) texture.views.set(key, v = texture.gpu.createView({ dimension: '2d', baseMipLevel: level, mipLevelCount: 1, baseArrayLayer: layer, arrayLayerCount: 1 })); return v; }
  readView(t, dimension) { const levels = Math.min(t.levels, (t.params[PARAM.MAX_LEVEL] ?? 1000) + 1), key = `read${dimension}${levels}`; let v = t.views.get(key); if (!v) t.views.set(key, v = t.gpu.createView({ dimension, mipLevelCount: levels, ...isDepth(t.format) ? { aspect: 'depth-only' } : {} })); return v; }
  current(target) { return this.units[this.unit][target]; }
  storage(t, levels, format, w, h, layers) { const f = FORMATS[format]; if (!f) throw new Error(`texture format 0x${format.toString(16)}`); Object.assign(t, { w, h, layers, levels, format: f[0], bytes: f[1] }); this.allocate(t); this.textureState++; }
  /** Queue writes run before the batch being recorded, so the batch goes first when it already used the texture. */
  beforeWrite(o) { if (o.used === this.epoch && this.encoder) this.submit(true); }
  upload(t, level, x, y, z, w, h, data) {
    if (data instanceof Float32Array && t.format === 'rgba16float') data = new Float16Array(data); // WebGL converts, WebGPU copies bytes
    if (data.byteLength !== w * h * t.bytes) throw new Error(`${data.byteLength} bytes for ${w}x${h} of ${t.format}`);
    this.beforeWrite(t); t.written = true; this.queue.writeTexture({ texture: t.gpu, mipLevel: level, origin: [x, y, z] }, data, { bytesPerRow: w * t.bytes, rowsPerImage: h }, [w, h, 1]);
  }
  uploadImage(t, level, x, y, image) { this.beforeWrite(t); t.written = true; this.queue.copyExternalImageToTexture({ source: image }, { texture: t.gpu, mipLevel: level, origin: [x, y, 0], premultipliedAlpha: false }, [image.width, image.height]); }
  setParameter(t, name, value) { if (t.params[name] !== value) { t.params[name] = value; t.sampler = null; t.keys = null; t.version = ++this.serial; this.textureState++; } }
  makeMips(t) {
    this.applyClear(); this.endPass(); const pipeline = this.helper(MIP, t.format), sampler = this.sampler({ magFilter: 'linear', minFilter: 'linear' }); t.used = this.epoch;
    for (let layer = 0; layer < t.layers; layer++) for (let level = 1; level < t.levels; level++) {
      const pass = this.commands().beginRenderPass({ colorAttachments: [{ view: this.targetView({ texture: t, level, layer }), loadOp: 'clear', storeOp: 'store' }] });
      pass.setPipeline(pipeline); pass.setBindGroup(0, this.device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: this.targetView({ texture: t, level: level - 1, layer }) }, { binding: 1, resource: sampler }] })); pass.draw(3); pass.end();
    }
  }
  sampler(description) { const key = JSON.stringify(description); let s = this.samplers.get(key); if (!s) { s = this.device.createSampler(description); s.number = ++this.serial; this.samplers.set(key, s); } return s; }
  samplerOf(t, mode) {
    t.sampler ??= {}; if (t.sampler[mode]) return t.sampler[mode];
    const p = t.params, min = p[PARAM.MIN] ?? 0x2702, wrap = v => v === undefined || v === REPEAT ? 'repeat' : v === 0x8370 ? 'mirror-repeat' : 'clamp-to-edge', sharp = mode === 'nearest';
    const d = { addressModeU: wrap(p[PARAM.S]), addressModeV: wrap(p[PARAM.T]), magFilter: sharp || p[PARAM.MAG] === NEAREST ? 'nearest' : 'linear', minFilter: sharp || [NEAREST, 0x2700, 0x2702].includes(min) ? 'nearest' : 'linear', mipmapFilter: !sharp && (min === 0x2702 || min === 0x2703) ? 'linear' : 'nearest' };
    if (min === NEAREST || min === LINEAR) d.lodMaxClamp = 0; // no mipmaps in this filter
    if (mode === 'compare') d.compare = 'less-equal';
    const a = Math.min(16, p[PARAM.ANISOTROPY] || 1); if (a > 1 && d.magFilter === 'linear' && d.minFilter === 'linear' && d.mipmapFilter === 'linear') d.maxAnisotropy = a;
    return t.sampler[mode] = this.sampler(d);
  }
  /** WebGL reads opaque black from a unit with nothing in it. */
  blank(t) {
    const key = t.dimension + t.sample; let b = this.empty.get(key);
    if (!b) { const format = t.sample === 'depth' ? 'depth32float' : t.sample === 'uint' ? 'rgba8uint' : 'rgba8unorm'; b = { w: 1, h: 1, layers: 1, levels: 1, format, params: {}, views: new Map() }; this.allocate(b); if (t.sample !== 'depth') this.queue.writeTexture({ texture: b.gpu }, t.sample === 'uint' ? new Uint8Array([0, 0, 0, 1]) : new Uint8Array([0, 0, 0, 255]), {}, [1, 1]); this.empty.set(key, b); }
    this.count.unboundTextures++; return b;
  }

  // ---- buffers ----
  /** `bytes` is the content, or a size for a buffer of zeros: a new one, because WebGPU already delivers it that way. */
  bufferData(target, bytes) {
    const empty = typeof bytes === 'number', b = target === GL.INDEX ? this.vao.index : this.arrayBuffer, size = Math.max(16, up(empty ? bytes : bytes.byteLength, 4));
    if (empty || !b.gpu || b.size !== size || b.used === this.epoch) { if (b.gpu) this.garbage.push(b.gpu), this.commands(); b.gpu = this.device.createBuffer({ size, usage: BU.VERTEX | BU.INDEX | BU.COPY_DST | BU.COPY_SRC }); b.size = size; b.used = 0; }
    if (!empty) this.writeBuffer(b.gpu, 0, bytes);
  }
  writeBuffer(gpu, offset, bytes) { const n = bytes.byteLength & ~3; if (n) this.queue.writeBuffer(gpu, offset, bytes.buffer, bytes.byteOffset, n); if (n !== bytes.byteLength) { const last = new Uint8Array(4); last.set(new Uint8Array(bytes.buffer, bytes.byteOffset + n, bytes.byteLength - n)); this.queue.writeBuffer(gpu, offset + n, last); } }

  // ---- drawing ----
  addUniforms(bytes, size) {
    const step = up(size, 256); let r = this.ring[this.ringAt];
    if (r && r.used + step > RING) r = this.ring[++this.ringAt];
    if (!r) { const buffer = this.device.createBuffer({ size: RING, usage: BU.UNIFORM | BU.COPY_DST }); r = { bytes: new Uint8Array(RING), used: 0, buffer, group: this.device.createBindGroup({ layout: this.uniforms, entries: [0, 1].map(binding => ({ binding, resource: { buffer, size: this.blockSize[binding] } })) }) }; this.ring.push(r); }
    r.bytes.set(bytes, r.used); const at = r.used; r.used += step; this.count.uniformBytes += bytes.byteLength; return [r, at, this.epoch];
  }
  bindUniforms(p) {
    // both blocks are bound with one group, so they have to sit in the same ring buffer
    const [a, b] = p.blocks, most = up(this.blockSize[0], 256) + up(this.blockSize[1], 256); let r = this.ring[this.ringAt];
    const elsewhere = x => this.placed(x) && x.at[0] !== r, need = (a && !this.placed(a) ? up(this.blockSize[0], 256) : 0) + (b && !this.placed(b) ? up(this.blockSize[1], 256) : 0);
    if (!r || r.used + need > RING || elsewhere(a) || elsewhere(b)) { if (a) a.at = null; if (b) b.at = null; if (r && r.used + most > RING) this.ringAt++; if (!this.ring[this.ringAt]) this.addUniforms(new Uint8Array(0), 0); r = this.ring[this.ringAt]; }
    if (a && !this.placed(a)) a.at = this.addUniforms(a.bytes, this.blockSize[0]); if (b && !this.placed(b)) b.at = this.addUniforms(b.bytes, this.blockSize[1]);
    const x = a ? a.at[1] : 0, y = b ? b.at[1] : 0, { bound } = this;
    if (bound.ring !== r || bound.table !== x || bound.rest !== y) { this.pass.setBindGroup(0, r.group, [x, y]); bound.ring = r; bound.table = x; bound.rest = y; }
  }
  module(id) { let m = this.modules?.get(id); if (!m) { m = this.device.createShaderModule({ code: this.manifest.modules[id], label: id }); this.modules?.set(id, m); } return m; }
  /** Chromium keeps the parsed shader of every module that the page still holds: hundreds of megabytes here. With the pipelines ready, a module is only needed again for a rare late one, which makes its own. */
  releaseModules() { this.modules = null; }
  bindings(program, textures, plain) {
    const key = `${program}|${[...plain]}`; let layout = this.layouts.get(key);
    if (!layout) { const group = textureLayout(this.device, textures, plain); this.layouts.set(key, layout = { group, plain: [...plain], pipeline: this.device.createPipelineLayout({ bindGroupLayouts: [this.uniforms, group] }), number: ++this.serial }); }
    return layout;
  }
  vertexLayout(buffers, constants) { const key = JSON.stringify([buffers, constants]); let l = this.vertexLayouts.get(key); if (!l) this.vertexLayouts.set(key, l = { number: ++this.serial, buffers, constants }); return l; }
  /**
   * Asks for every pipeline of a recipe list at once. Those that arrive are found by the draws as if they had made them. While `hidden`,
   * a cover is over the picture, so a color draw with a mesh whose pipeline is still coming is left out instead of building it twice.
   * Everything else may be drawn only once and kept (sky, photos, still shadows), so it never waits.
   */
  async prepare(recipes) {
    let made = 0; const jobs = recipes.map(r => {
      const entry = this.manifest.programs[r.program]; if (!entry) return null; const p = { key: r.program, interface: entry.interface, vertex: entry.vertex, fragment: entry.fragment }, layout = this.bindings(p.key, entry.interface.textures, new Set(r.plain)), vertex = this.vertexLayout(r.buffers, r.constants), t = { ...r.targets, key: `${r.targets.colors}|${r.targets.depth}` }, key = this.pipelineKey(r.state, t, vertex, layout);
      this.coming.add(key); return async () => {
        try { const q = await this.device.createRenderPipelineAsync(this.describe(p, r.state, t, vertex, layout)); if (!this.pipelines.has(key)) { this.pipelines.set(key, q); made++; } } catch (x) { if (!this.lost) this.errors.push(`recipe ${r.program}: ${x.message}`); }
        this.coming.delete(key);
      };
    });
    await Promise.all(jobs.map(job => job?.())); return made;
  }
  /** What a texture adds to the name of a bind group. Kept until its storage or its parameters change. */
  textureKey(t, mode) { t.keys ??= {}; return t.keys[mode] ??= `${t.id}.${Math.min(t.levels, (t.params[PARAM.MAX_LEVEL] ?? 1000) + 1)}.${mode === 'fetch' ? '' : this.samplerOf(t, mode).number}`; }
  textures(p) {
    if (p.textureState === this.textureState) return p.textureUse;
    const { textures } = p.interface, old = p.textureUse, list = p.nextTextures ??= Array(textures.length); let same = !!old;
    for (let i = 0; i < textures.length; i++) {
      const t = textures[i], texture = this.units[p.units[t.name] ?? 0][t.dimension === '2d' ? GL.T2 : GL.T2A], usable = texture?.gpu ? texture : this.blank(t);
      list[i] = usable; if (same && (old.list[i] !== usable || old.versions[i] !== usable.version)) same = false;
    }
    p.textureState = this.textureState; if (same) return old;
    const plain = new Set(), modes = textures.map((t, i) => {
      if (t.sample === 'float' && (isDepth(list[i].format) || /32float/.test(list[i].format) && !this.device.features.has('float32-filterable'))) plain.add(t.name);
      return !t.sampled ? 'fetch' : t.sample === 'depth' ? 'compare' : plain.has(t.name) ? 'nearest' : 'normal';
    });
    const layout = this.bindings(p.key, textures, plain);
    let key = `${layout.number}`; for (let i = 0; i < list.length; i++) key += `:${this.textureKey(list[i], modes[i])}`; let group = this.groups.get(key);
    if (!group) {
      const entries = textures.flatMap((t, i) => [{ binding: t.binding, resource: this.readView(list[i], t.dimension) }, ...t.sampled ? [{ binding: t.binding + 1, resource: this.samplerOf(list[i], modes[i]) }] : []]);
      if (this.groups.size > 4000) this.groups.clear(); this.groups.set(key, group = this.device.createBindGroup({ layout: layout.group, entries })); this.count.bindGroups++;
    }
    return p.textureUse = { list: [...list], versions: list.map(t => t.version), layout, group };
  }
  /** Turns the attributes of a VAO into WebGPU vertex buffers for one program. `shape` changes when formats do, `place` when only buffers or offsets do. */
  vertexUse(p) {
    const { vao } = this, old = vao.uses.get(p);
    if (old && old.shape === vao.shape && !old.absent.some(a => a.buffer?.gpu)) { if (old.place === vao.place || this.moveSlots(old, vao)) return old; }
    const slots = [], constants = {}, absent = [];
    for (const a of p.interface.attributes) {
      const v = vao.attributes[a.location];
      if (!v?.buffer?.gpu) { if (v) absent.push(v); slots.push({ source: null, base: 0, stride: 0, step: 'vertex', from: [], attributes: [{ shaderLocation: a.location, offset: 0, format: { float: 'float32', vec2: 'float32x2', vec3: 'float32x3', vec4: 'float32x4' }[a.type] }] }); continue; }
      const halves = v.type === GL.INT, known = VERTEX[halves ? GL.USHORT : v.type]; if (!known || halves && v.count > 2) throw new Error(`attribute of ${v.count} x 0x${v.type.toString(16)}`);
      const [kind, bytes] = known, range = halves ? -1 : known[2], n = halves ? v.count * 2 : v.count === 3 && bytes < 4 ? 4 : v.count, stride = v.stride || n * bytes, base = v.offset - v.offset % stride, step = v.instanced ? 'instance' : 'vertex';
      if (range && !v.normalized) constants[a.location + 1] = range;
      let slot = slots.find(s => s.source === v.buffer && s.base === base && s.stride === stride && s.step === step); if (!slot) slots.push(slot = { source: v.buffer, base, stride, step, from: [], attributes: [] });
      slot.from.push(v); slot.attributes.push({ shaderLocation: a.location, offset: v.offset - base, format: n === 1 ? kind : `${kind}x${n}` });
    }
    const buffers = slots.map(s => ({ arrayStride: s.stride, stepMode: s.step, attributes: s.attributes })), layout = this.vertexLayout(buffers, constants);
    const use = { shape: vao.shape, place: vao.place, slots, absent, layout }; vao.uses.set(p, use); return use;
  }
  /** The formats are the same, so only where each slot starts can change. False when attributes that shared a slot no longer can. */
  moveSlots(use, vao) {
    for (const s of use.slots) if (s.source) {
      const first = s.from[0], base = first.offset - first.offset % s.stride;
      for (const v of s.from) if (v.buffer !== first.buffer || !v.buffer?.gpu || v.offset - v.offset % s.stride !== base) return false;
      s.source = first.buffer; s.base = base;
    }
    use.place = vao.place; return true;
  }
  set(name, value) { const s = this.state; if (s[name] !== value) { s[name] = value; s.number = 0; } }
  /** A number for the fixed-function state, so a draw compares numbers instead of building text. */
  stateNumber(s = this.state) {
    if (s.number) return s.number;
    const key = `${s.depth && s.write} ${s.depth} ${s.reversed} ${s.cull ? s.face : ''} ${s.blend ? `${s.src},${s.dst}` : ''} ${s.offset ? `${s.factor},${s.bias}` : ''}`; let n = this.states.get(key); if (!n) this.states.set(key, n = this.states.size + 1);
    return s.number = n;
  }
  pipeline(p, vertex, layout) {
    const s = this.state, t = this.targets, state = this.stateNumber(), last = p.lastPipeline;
    if (last && last.layout === layout && last.vertex === vertex && last.state === state && last.targets === t.key) return last.pipeline;
    const key = this.pipelineKey(s, t, vertex, layout); let q = this.pipelines.get(key); const keep = () => { p.lastPipeline = { layout, vertex, state, targets: t.key, pipeline: q }; return q; }; if (q) return keep();
    if (this.hidden && this.coming.has(key) && t.colors.length && p.interface.attributes.length) { this.count.waited++; return null; }
    if (this.recipes) { const { viewport, number, ...fixed } = s; this.recipes.push({ program: p.key, plain: layout.plain, buffers: vertex.buffers, constants: vertex.constants, state: fixed, targets: { colors: t.colors, depth: t.depth } }); }
    q = this.device.createRenderPipeline(this.describe(p, s, t, vertex, layout)); this.pipelines.set(key, q); this.count.pipelines++; return keep();
  }
  pipelineKey(s, t, vertex, layout) { return `${layout.number} ${vertex.number} ${this.stateNumber(s)} ${t.key}`; }
  describe(p, s, t, vertex, layout) {
    const bias = s.offset ? [Math.round(s.reversed ? -s.bias : s.bias), s.reversed ? -s.factor : s.factor] : [0, 0];
    const constants = { ...vertex.constants, 0: s.reversed ? 0 : 1 }, written = new Set(p.interface.outputs.map(o => o.location));
    const blend = s.blend ? { color: { srcFactor: FACTOR[s.src], dstFactor: FACTOR[s.dst] }, alpha: { srcFactor: 'one', dstFactor: s.dst === 1 ? 'one' : 'one-minus-src-alpha' } } : undefined;
    return {
      label: p.key, layout: layout.pipeline, vertex: { module: this.module(p.vertex), buffers: vertex.buffers, constants },
      fragment: { module: this.module(p.fragment), targets: t.colors.map((format, i) => written.has(i) ? { format, ...blend && !isInteger(format) ? { blend } : {} } : { format, writeMask: 0 }) },
      primitive: { topology: 'triangle-list', frontFace: 'cw', cullMode: s.cull ? s.face : 'none' }, // Y is flipped in the shader, so the winding is too
      ...t.depth ? { depthStencil: { format: t.depth, depthWriteEnabled: s.depth && s.write, depthCompare: s.depth ? s.reversed ? 'greater-equal' : 'less-equal' : 'always', depthBias: bias[0], depthBiasSlopeScale: bias[1] } } : {},
    };
  }
  ready(index) {
    const p = this.program; if (!p?.interface) return false; if (!this.pass || this.draw.clear) this.openPass();
    const use = this.textures(p), { slots, layout } = this.vertexUse(p), q = this.pipeline(p, layout, use.layout), { pass, bound } = this;
    if (!q) return false;
    if (bound.pipeline !== q) pass.setPipeline(bound.pipeline = q);
    this.bindUniforms(p);
    if (bound.textures !== use.group) { pass.setBindGroup(1, bound.textures = use.group); for (const t of use.list) t.used = this.epoch; }
    for (let i = 0; i < slots.length; i++) {
      const s = slots[i], buffer = s.source ? s.source.gpu : this.defaultAttribute, was = bound.slots[i];
      if (was && was.buffer === buffer && was.base === s.base) continue;
      pass.setVertexBuffer(i, buffer, s.base); if (was) { was.buffer = buffer; was.base = s.base; } else bound.slots[i] = { buffer, base: s.base }; if (s.source) s.source.used = this.epoch;
    }
    if (index) { const b = this.vao.index; if (bound.index !== b.gpu || bound.format !== index) { pass.setIndexBuffer(b.gpu, index); bound.index = b.gpu; bound.format = index; b.used = this.epoch; } }
    return true;
  }
  ranges(list, format) { if (!this.ready(format)) return; const size = format === 'uint32' ? 4 : 2; for (let i = 0; i < list.length; i += 2) if (list[i + 1]) { this.pass.drawIndexed(list[i + 1], 1, list[i] / size); this.count.draws++; } }
  indexed(n, offset, copies, format) { if (n > 0 && copies > 0 && this.ready(format)) { this.pass.drawIndexed(n, copies, offset / (format === 'uint32' ? 4 : 2)); this.count.draws++; } }

  /** Megabytes the game holds now, by kind. The process holds more: staging copies, compiled pipelines and what waits to be freed. */
  holds() {
    const mb = { buffers: 0, squeezed: 0, textures: 0, ring: this.ring.length * RING };
    for (const o of this.objects) if (o?.gpu) {
      if (!o.format) { mb.buffers += o.size; continue; }
      const squeezed = o.format.startsWith('bc'), texel = squeezed ? 1 : o.bytes; let n = 0; for (let k = 0; k < o.levels; k++) { const w = Math.max(1, o.w >> k), h = Math.max(1, o.h >> k); n += (squeezed ? up(w, 4) * up(h, 4) : w * h) * o.layers * texel; } mb[squeezed ? 'squeezed' : 'textures'] += n;
    }
    return Object.fromEntries(Object.entries(mb).map(([k, v]) => [k, Math.round(v / 2 ** 20)]));
  }

  // ---- objects shared with ponte.js by number ----
  put(number, object) { object.number = ++this.serial; object.slot = number; this.objects[number] = object; return object; }
  addProgram(number, vertex, fragment) {
    const key = programKey(withDefines(vertex, this.defines), withDefines(fragment, this.defines)), entry = this.manifest.programs[key], p = this.put(number, { key, units: {}, blocks: [null, null], places: new Map() });
    if (!entry) { this.missing.push(key); return; }
    p.interface = entry.interface; p.vertex = entry.vertex; p.fragment = entry.fragment;
    for (const b of entry.interface.blocks) { const bytes = new Uint8Array(b.size); p.blocks[b.binding] = { bytes, floats: new Float32Array(bytes.buffer), ints: new Int32Array(bytes.buffer), at: null }; for (const m of b.members) p.places.set(m.name, { block: p.blocks[b.binding], ...m }); }
  }
  attach(point, a) { if (this.draw === this.screen) throw new Error('attachment on the canvas'); this.applyClear(); this.endPass(); if (point === GL.DEPTH) this.draw.depth = a; else this.draw.colors[point - GL.COLOR0] = a; }
  bindTarget(target, f) { const o = f ? this.objects[f] : this.screen; if (target !== GL.READ && o !== this.draw) { this.applyClear(); this.endPass(); this.draw = o; } if (target !== GL.DRAW) this.read = o; }
  toggle(what, on) { if (what === GL.DEPTH_TEST) this.set('depth', on); else if (what === GL.CULL) this.set('cull', on); else if (what === GL.BLEND) this.set('blend', on); else if (what === GL.OFFSET) this.set('offset', on); else if (what !== GL.COVERAGE) throw new Error(`state 0x${what.toString(16)}`); /* coverage does nothing without samples */ }
  uniform(l, write) { const u = l > 0 && this.objects[l]; if (!u?.place) return; write(u.place.block, u.place.offset >> 2); u.place.block.at = null; }
  drop(number, kind) { const o = this.objects[number]; this.objects[number] = null; if (!o) return; if (o.gpu) { this.garbage.push(o.gpu); this.commands(); } if (kind === 'texture') { for (const u of this.units) for (const k in u) if (u[k] === o) u[k] = null; this.textureState++; } if (kind === 'target' && (o === this.draw || o === this.read)) { this.applyClear(); this.endPass(); if (o === this.draw) this.draw = this.screen; if (o === this.read) this.read = this.screen; } }
}

/** `shape` counts changes of format and `place` changes of buffer or offset. */
const newVao = () => ({ attributes: [], index: null, shape: 0, place: 0, uses: new Map() });
const refuse = name => () => { throw new Error(`${name} is not part of the desktop path`); };
/** One entry per gl_* function: (backend, result that ponte.js returned, ...arguments). Lists arrive as typed arrays. */
export const CALLS = {
  gl_programa: (b, r, v, f) => b.addProgram(r, v, f), gl_pede_programa: (b, r, v, f) => b.addProgram(r, v, f), gl_programa_pronto: () => {}, gl_programa_usable: () => {},
  gl_usa: (b, _, p) => { b.program = b.objects[p]; },
  gl_uniforme: (b, r, p, name) => { if (r > 0) { const o = b.objects[p]; b.put(r, { place: o.places.get(name), program: o, name }); } },
  gl_u1i: (b, _, l, x) => { const u = l > 0 && b.objects[l]; if (!u) return; if (u.place) b.uniform(l, (k, at) => { k.ints[at] = x; }); else if (u.program.units[u.name] !== x) { u.program.units[u.name] = x; u.program.textureState = 0; } },
  gl_u1f: (b, _, l, x) => b.uniform(l, (k, at) => { k.floats[at] = x; }),
  gl_u4f: (b, _, l, x, y, z, w) => b.uniform(l, (k, at) => { const f = k.floats; f[at] = x; f[at + 1] = y; f[at + 2] = z; f[at + 3] = w; }),
  gl_um4: (b, _, l, m) => b.uniform(l, (k, at) => k.floats.set(m, at)), gl_uv4: (b, _, l, v) => b.uniform(l, (k, at) => k.floats.set(v.length > k.floats.length - at ? v.subarray(0, k.floats.length - at) : v, at)),
  gl_buffer: (b, r) => { b.put(r, {}); }, gl_apaga_buffer: (b, _, o) => { if (b.arrayBuffer === b.objects[o]) b.arrayBuffer = null; b.drop(o); },
  gl_liga_buffer: (b, _, target, o) => { const x = o ? b.objects[o] : null; if (target === GL.INDEX) { b.vao.index = x; } else b.arrayBuffer = x; },
  gl_dados: (b, _, target, d) => b.bufferData(target, d), gl_dados_f: (b, _, target, d) => b.bufferData(target, d), gl_reserva: (b, _, target, n) => b.bufferData(target, n),
  gl_dados_em: (b, _, target, offset, d) => {
    const o = target === GL.INDEX ? b.vao.index : b.arrayBuffer; if (o.used !== b.epoch) return b.writeBuffer(o.gpu, offset, d);
    const from = b.device.createBuffer({ size: up(d.byteLength, 4), usage: BU.COPY_SRC, mappedAtCreation: true }); new Uint8Array(from.getMappedRange()).set(new Uint8Array(d.buffer, d.byteOffset, d.byteLength)); from.unmap(); b.applyClear(); b.endPass(); b.commands().copyBufferToBuffer(from, 0, o.gpu, offset, up(d.byteLength, 4)); b.garbage.push(from);
  },
  gl_copia_dados: (b, _, from, to, a, c, n) => { b.applyClear(); b.endPass(); const x = b.objects[from], y = b.objects[to]; x.used = y.used = b.epoch; b.commands().copyBufferToBuffer(x.gpu, a, y.gpu, c, n); },
  gl_vao: (b, r) => { b.put(r, newVao()); }, gl_liga_vao: (b, _, v) => { b.vao = v ? b.objects[v] : b.noVao; }, gl_apaga_vao: (b, _, v) => { if (b.vao === b.objects[v]) b.vao = b.noVao; b.drop(v); },
  gl_atributo: (b, _, i, count, type, normalized, stride, offset, instanced) => {
    const { vao, arrayBuffer: buffer } = b, o = vao.attributes[i], norm = !!normalized;
    if (o && o.count === count && o.type === type && o.normalized === norm && o.stride === stride && o.instanced === instanced && o.offset % (stride || 1) === offset % (stride || 1)) { if (o.buffer !== buffer || o.offset !== offset) { o.buffer = buffer; o.offset = offset; vao.place++; } }
    else { vao.attributes[i] = { buffer, count, type, normalized: norm, stride, offset, instanced }; vao.shape++; }
  },
  gl_textura: (b, r) => { b.put(r, { params: {}, views: new Map(), id: 0 }); }, gl_apaga_tex: (b, _, t) => b.drop(t, 'texture'),
  gl_liga_tex: (b, _, unit, target, t) => { b.unit = unit; const o = t ? b.objects[t] : null; if (b.units[unit][target] !== o) { b.units[unit][target] = o; b.textureState++; } },
  gl_guarda_2d: (b, _, target, levels, format, w, h) => b.storage(b.current(target), levels, format, w, h, 1), gl_guarda_3d: (b, _, target, levels, format, w, h, d) => b.storage(b.current(target), levels, format, w, h, d),
  gl_tex_param: (b, _, target, name, value) => b.setParameter(b.current(target), name, value), gl_mips: (b, _, target) => b.makeMips(b.current(target)),
  gl_sobe_camada: (b, _, x, y, layer, w, h, f, d) => b.upload(b.current(GL.T2A), 0, x, y, layer, w, h, d), gl_sobe_nivel: (b, _, target, level, x, y, layer, w, h, f, d) => b.upload(b.current(target), level, x, y, target === GL.T2A ? layer : 0, w, h, d),
  gl_aperta_ceu: () => {}, gl_aperta_foto: () => {}, gl_reserva_apertada: (b, r) => { if (r) refuse('compression')(); }, gl_aperta_camada: refuse('gl_aperta_camada'),
  gl_alvo: (b, r) => { b.put(r, { colors: [], depth: null, clear: 0 }); }, gl_apaga_alvo: (b, _, f) => b.drop(f, 'target'), gl_liga_alvo: (b, _, target, f) => b.bindTarget(target, f),
  gl_alvo_tex: (b, _, point, t, level) => b.attach(point, { texture: b.objects[t], level, layer: 0 }), gl_alvo_camada: (b, _, point, t, layer) => b.attach(point, { texture: b.objects[t], level: 0, layer }),
  gl_alvo_amostras: refuse('gl_alvo_amostras'), gl_apaga_amostras: refuse('gl_apaga_amostras'), gl_copia_alvo: refuse('gl_copia_alvo'), gl_esquece_alvo: refuse('gl_esquece_alvo'),
  gl_sem_cor: b => { b.draw.noColor = true; }, gl_duas_cores: b => { b.draw.two = true; }, gl_ponto_do_alvo: () => {},
  gl_liga: (b, _, x) => b.toggle(x, true), gl_desliga: (b, _, x) => b.toggle(x, false), gl_face: (b, _, x) => { b.set('face', x === GL.FRONT ? 'front' : 'back'); },
  gl_sentido: (b, r) => { b.set('reversed', r); }, gl_escreve_z: (b, _, x) => { b.set('write', !!x); }, gl_mistura: (b, _, src, dst) => { if (!FACTOR[src] || !FACTOR[dst]) throw new Error(`blend ${src} ${dst}`); b.set('src', src); b.set('dst', dst); }, gl_empurra_z: (b, _, factor, units) => { b.set('factor', factor); b.set('bias', units); },
  gl_janela: (b, _, x, y, w, h) => { b.state.viewport = [x, y, w, h]; b.setViewport(); },
  gl_limpa: (b, _, bits) => { b.endPass(); b.draw.clear |= bits & (b.state.write ? 0x4100 : 0x4000); if (bits & 0x100) b.draw.clearDepth = b.state.reversed ? 0 : 1; },
  gl_elementos: (b, _, n, offset, copies) => b.indexed(n, offset, copies, 'uint32'), gl_elementos_curtos: (b, _, n, offset, copies) => b.indexed(n, offset, copies, 'uint16'), gl_varios: (b, _, l) => b.ranges(l, 'uint32'), gl_varios_curtos: (b, _, l) => b.ranges(l, 'uint16'),
  gl_pontos: (b, _, mode, n) => { if (mode !== 4) throw new Error(`draw mode ${mode}`); if (b.ready('')) { b.pass.draw(n); b.count.draws++; } },
};
for (const name of ['gl_sobe_tex', 'gl_sobe_tex_f', 'gl_sobe_tex_pares', 'gl_sobe_tex_u']) CALLS[name] = (b, _, target, x, y, w, h, f, d) => b.upload(b.current(target), 0, x, y, 0, w, h, d);
