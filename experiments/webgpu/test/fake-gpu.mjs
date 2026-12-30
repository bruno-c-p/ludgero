// A WebGPU device that draws nothing and writes down, for every draw, everything that decides its result. Two backends that log the
// same lines would draw the same picture.
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';

registerHooks({ resolve: (name, context, next) => next(name.startsWith('/shaders/') ? new URL(`..${name}`, import.meta.url).href : name, context) });
globalThis.GPUTextureUsage = { COPY_SRC: 1, COPY_DST: 2, TEXTURE_BINDING: 4, STORAGE_BINDING: 8, RENDER_ATTACHMENT: 16 };
globalThis.GPUBufferUsage = { MAP_READ: 1, COPY_SRC: 4, COPY_DST: 8, INDEX: 16, VERTEX: 32, UNIFORM: 64, QUERY_RESOLVE: 512 };
globalThis.GPUMapMode = { READ: 1 }; globalThis.GPUSampler = class { constructor(d) { this.text = JSON.stringify(d); } };
const gpu = { getPreferredCanvasFormat: () => 'bgra8unorm' }; if (globalThis.navigator) Object.defineProperty(navigator, 'gpu', { value: gpu, configurable: true }); else globalThis.navigator = { gpu };
const hash = b => createHash('sha1').update(b).digest('hex').slice(0, 10);

export class FakeDevice {
  constructor() {
    this.log = []; this.made = 0; this.features = new Set(['rg11b10ufloat-renderable', 'float32-filterable']); this.lost = new Promise(() => {});
    this.queue = { writeBuffer: (b, at, data, from = 0, n) => { const u = ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset + from, n ?? data.byteLength - from) : new Uint8Array(data, from, n); b.bytes.set(u, at); if (!b.uniform) this.log.push(`write ${b.name}@${at} ${hash(u)}`); }, writeTexture: (to, data) => this.log.push(`texture ${to.texture.name}.${to.mipLevel || 0} ${to.origin || ''} ${hash(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))}`), submit: l => { for (const c of l) for (const f of c) f(); this.log.push('submit'); } };
  }
  name(kind) { return `${kind}${++this.made}`; }
  // resources are named by what they are, not by when they were made, wherever the order of creation may differ
  createBuffer(d) { const b = { name: d.usage & GPUBufferUsage.UNIFORM ? 'uniform' : this.name('b'), uniform: !!(d.usage & GPUBufferUsage.UNIFORM), size: d.size, bytes: new Uint8Array(d.size), destroy() { this.dead = true; }, getMappedRange() { return this.bytes.buffer; }, unmap() {} }; return b; }
  createTexture(d) { const t = { name: this.name('t'), format: d.format, destroy() { this.dead = true; } }; t.createView = v => ({ texture: t, text: `${t.name} ${JSON.stringify(v || {})}` }); return t; }
  createSampler(d) { return new GPUSampler(d); } createShaderModule(d) { return { name: d.label || hash(d.code) }; }
  createBindGroupLayout(d) { return { text: JSON.stringify(d) }; } createPipelineLayout(d) { return { text: d.bindGroupLayouts.map(l => l.text).join() }; }
  createBindGroup(d) { return { layout: d.layout, entries: d.entries }; }
  createRenderPipeline(d) { const text = JSON.stringify(d, (k, v) => k === 'layout' ? v.text ?? v : k === 'constants' ? Object.entries(v).sort() : v); return { text: hash(text), layout: d.layout, slots: d.vertex.buffers?.length || 0, getBindGroupLayout: () => ({ text: 'auto' }) }; }
  async createRenderPipelineAsync(d) { return this.createRenderPipeline(d); }
  createCommandEncoder() {
    const later = []; const { log } = this;
    return {
      beginRenderPass: d => {
        const now = { buffers: [], groups: [] }, note = text => later.push(() => log.push(text)); note(`pass ${JSON.stringify(d, (k, v) => k === 'view' ? v.text : v)}`);
        const draw = text => {
          const { pipeline: q, groups, index } = now, used = now.buffers.slice(0, q.slots), [uniforms, offsets] = groups[0]; const textures = groups[1]?.[0];
          const state = [text, q.text, now.view, used.map(([b, at]) => `${b.name}@${at}`).join(), index && text.startsWith('indexed') ? `${index[0].name} ${index[1]}` : '', textures ? textures.entries.map(e => e.resource.text).join() : ''].join(' | '), alive = [...used.map(([b]) => b), index?.[0], ...(textures?.entries || []).map(e => e.resource.texture)].filter(Boolean);
          // the uniform buffer is filled just before the submit, so it is read then
          later.push(() => { const dead = alive.find(x => x.dead); log.push(`${state} | ${offsets ? uniforms.entries.map((e, i) => hash(e.resource.buffer.bytes.subarray(offsets[i], offsets[i] + e.resource.size))).join() : ''}${dead ? ` DEAD ${dead.name}` : ''}`); });
        };
        return { setPipeline: p => { now.pipeline = p; }, setBindGroup: (i, g, o) => { now.groups[i] = [g, o && [...o]]; }, setVertexBuffer: (i, b, at) => { now.buffers[i] = [b, at]; }, setIndexBuffer: (b, f) => { now.index = [b, f]; }, setViewport: (...v) => { now.view = v.join(); }, draw: (n, c = 1) => draw(`plain ${n}x${c}`), drawIndexed: (n, c, from) => draw(`indexed ${n}x${c}+${from}`), end() {} };
      },
      copyBufferToBuffer: (a, x, b, y, n) => later.push(() => { b.bytes.set(a.bytes.subarray(x, x + n), y); log.push(`copy ${x} to ${b.name}@${y} ${n}`); }), finish: () => later,
    };
  }
}
export const fakeCanvas = () => { const t = new FakeDevice().createTexture({ format: 'bgra8unorm' }); t.name = 'canvas'; return { width: 64, height: 36, getContext: () => ({ configure() {}, getCurrentTexture: () => t }) }; };
