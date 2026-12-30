// Block compression on the GPU, with the page's own shaders (../shaders/tools.mjs): BC7 for color, BC5 for relief and RGB9E5 for the sky.
// A pass draws one block or four texels per pixel, and the result goes to the texture through a buffer, without passing the processor.
import { textureLayout } from '/shaders/layout.mjs';

const T2 = 0x0DE1, up = (v, a) => Math.ceil(v / a) * a, U = GPUTextureUsage, B = GPUBufferUsage;

const LIMIT = 32 * 2 ** 20;
export class Squeezer {
  constructor(b, reuse = false) { this.b = b; this.pool = reuse ? new Map() : null; this.tools = new Map(); this.blocks = b.device.features.has('texture-compression-bc'); this.sky = b.device.createBindGroupLayout({ entries: [0, 1].map(binding => ({ binding, visibility: 3, buffer: { type: 'uniform' } })) }); }
  tool(name) {
    let t = this.tools.get(name); if (t) return t; const { device, manifest } = this.b, p = manifest.tools[name], module = id => device.createShaderModule({ code: manifest.modules[id], label: name }), textures = textureLayout(device, p.interface.textures);
    t = { textures, pipeline: device.createRenderPipeline({ label: name, layout: device.createPipelineLayout({ bindGroupLayouts: [this.sky, textures] }), vertex: { module: module(p.vertex) }, fragment: { module: module(p.fragment), targets: [{ format: 'rgba32uint' }] } }) }; this.tools.set(name, t); return t;
  }
  /** An experiment, ?reuse: a temporary texture or buffer stays for the next photo of the same size, because the GPU runs the commands in order.
   * They all go 1.5 s after the last photo. */
  temporary(key, make) {
    if (!this.pool) return make(); clearTimeout(this.idle); this.idle = setTimeout(() => { for (const x of this.pool.values()) this.b.garbage.push(x.gpu || x); this.pool.clear(); }, 1500);
    let x = this.pool.get(key); if (!x) this.pool.set(key, x = make()); return x;
  }
  /** Draws `source` with a tool into w x h texels of 16 bytes and copies them to `to`, whose size in texels is `size`. */
  run(name, source, params, w, h, to, size) {
    const { b } = this, { device } = b, t = this.tool(name), target = this.temporary(`blocks ${w}x${h}`, () => device.createTexture({ label: 'temporary', size: [w, h], format: 'rgba32uint', usage: U.RENDER_ATTACHMENT | U.COPY_SRC })), row = up(w * 16, 256), bytes = this.temporary(`bytes ${w}x${h}`, () => device.createBuffer({ label: 'temporary', size: row * h, usage: B.COPY_SRC | B.COPY_DST }));
    const uniform = device.createBuffer({ size: 16, usage: B.UNIFORM, mappedAtCreation: true }); new Int32Array(uniform.getMappedRange()).set(params); uniform.unmap();
    const e = b.commands(), pass = e.beginRenderPass({ colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store' }] }); pass.setPipeline(t.pipeline);
    pass.setBindGroup(0, device.createBindGroup({ layout: this.sky, entries: [0, 1].map(binding => ({ binding, resource: { buffer: uniform } })) })); pass.setBindGroup(1, device.createBindGroup({ layout: t.textures, entries: [{ binding: 0, resource: source.gpu.createView({ dimension: '2d' }) }] })); pass.draw(3); pass.end();
    e.copyTextureToBuffer({ texture: target }, { buffer: bytes, bytesPerRow: row }, [w, h]); e.copyBufferToTexture({ buffer: bytes, bytesPerRow: row }, to, size); b.garbage.push(uniform); if (!this.pool) { b.garbage.push(target, bytes); this.waiting = (this.waiting || 0) + w * h * 16 + row * h; }
  }
  /** What a photo needed goes away when its commands are sent. Without a limit, the whole city would wait for the end of one frame. */
  release(texels = 0) { this.waiting = (this.waiting || 0) + texels * 5.4; if (this.waiting > LIMIT) { this.waiting = 0; this.b.submit(); } } // 4 bytes, and a third more for the smaller levels
  begin() { this.b.applyClear(); this.b.endPass(); }
  store(t, w, h, layers, color, two) { Object.assign(t, { w, h, layers, levels: Math.floor(Math.log2(Math.max(w, h))) + 1, format: two ? 'bc5-rg-unorm' : color ? 'bc7-rgba-unorm-srgb' : 'bc7-rgba-unorm', bytes: 0 }); this.b.allocate(t); this.b.textureState++; }
  /** Compresses every level of `source` into one layer of `t`. */
  fill(t, source, layer, color, two) {
    source.used = t.used = this.b.epoch; t.written = true;
    for (let k = 0; k < t.levels; k++) { const w = Math.max(1, t.w >> k), h = Math.max(1, t.h >> k), x = Math.ceil(w / 4), y = Math.ceil(h / 4); this.run(two ? 'bc5' : 'bc7', source, [w, h, k, +color], x, y, { texture: t.gpu, mipLevel: k, origin: [0, 0, layer] }, [x * 4, y * 4, 1]); }
  }
  fits(w, h) { return this.blocks && w % 4 === 0 && h % 4 === 0; }

  /** Storage for a stack of photos, in the array texture bound now. */
  reserve(w, h, layers, color, two) { if (!this.fits(w, h)) return 0; this.store(this.b.current(0x8C1A), w, h, layers, !!color, !!two); return 1; }
  /** A photo that just arrived. False leaves the texture as it was, for the usual upload. */
  photo(t, image, color, two) { // the full-size copy goes away with its own submit, or dozens of them would wait for the end of the frame
    const { width: w, height: h } = image, { b } = this; if (!this.fits(w, h)) return false; this.begin();
    const full = this.temporary(`photo ${w}x${h} ${!!color}`, () => { const t = { w, h, layers: 1, levels: Math.floor(Math.log2(Math.max(w, h))) + 1, format: color ? 'rgba8unorm-srgb' : 'rgba8unorm', params: {}, views: new Map(), label: 'temporary' }; b.allocate(t); return t; }); b.uploadImage(full, 0, 0, 0, image); b.makeMips(full);
    this.store(t, w, h, 1, color, two); this.fill(t, full, 0, color, two); if (!this.pool) b.garbage.push(full.gpu); b.units[b.unit = 0][T2] = t; b.textureState++; b.submit(); return true;
  }
  layer(t, layer, source, color, two) { this.begin(); this.fill(t, source, layer, !!color, !!two); this.release(source.w * source.h); }
  /** Swaps a drawn texture, with its smaller levels, for a compressed one. It keeps its number and its parameters. */
  swap(t, color, two) { if (!this.fits(t.w, t.h)) return; this.begin(); const { gpu, w, h } = t, old = { gpu }; this.store(t, w, h, 1, !!color, !!two); this.fill(t, old, 0, !!color, !!two); this.b.garbage.push(gpu); this.release(w * h); }
  /** The sky takes half of what half floats do. The GPU samples RGB9E5 but does not draw it. */
  half(t, w, h) { this.begin(); const { b } = this, { gpu } = t; Object.assign(t, { w, h, layers: 1, levels: 1, format: 'rgb9e5ufloat', bytes: 4 }); b.allocate(t); b.textureState++; t.used = b.epoch; t.written = true; this.run('rgb9e5', { gpu }, [0, 0, 0, 0], w / 4, h, { texture: t.gpu }, [w, h]); b.garbage.push(gpu); }
}
