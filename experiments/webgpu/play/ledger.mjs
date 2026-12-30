// Counts what the page allocates on the GPU, on either backend. Injected before any script of the page, so it imports nothing.
export function ledger() {
  const BYTES = { r8unorm: 1, rg8unorm: 2, rgba8unorm: 4, 'rgba8unorm-srgb': 4, bgra8unorm: 4, rgba16float: 8, rg11b10ufloat: 4, rg32float: 8, rgba32float: 16, rgba32uint: 16, rg32uint: 8, rgba16uint: 8, depth16unorm: 2, depth32float: 4, rgb9e5ufloat: 4, 'bc7-rgba-unorm': -1, 'bc7-rgba-unorm-srgb': -1, 'bc5-rg-unorm': -1 };
  // GL internal formats, with -1 for formats of 16 bytes a block of 4x4
  const GL = { 0x8229: 1, 0x822B: 2, 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8C3A: 4, 0x8230: 8, 0x8814: 16, 0x8D70: 16, 0x823C: 8, 0x8D76: 8, 0x81A5: 2, 0x81A6: 4, 0x8CAC: 4, 0x8C3D: 4, 0x8E8C: -1, 0x8E8D: -1, 0x8DBD: -1, 0x93B0: -1, 0x93D0: -1, 0x9272: -1 };
  const size = (texel, w, h, layers, levels) => { let n = 0; for (let k = 0; k < levels; k++) { const x = Math.max(1, w >> k), y = Math.max(1, h >> k); n += layers * (texel < 0 ? Math.ceil(x / 4) * Math.ceil(y / 4) * 16 : x * y * texel); } return n; };
  const L = window.LEDGER = { live: { buffers: 0, textures: 0, squeezed: 0, targets: 0 }, peak: 0, top: {}, passing: 0, made: 0, freed: 0, written: 0, unknown: 0, held: new WeakMap() }, total = () => Object.values(L.live).reduce((a, b) => a + b, 0);
  const add = (o, kind, n, passing) => { drop(o); L.held.set(o, [kind, n, passing]); if (passing) L.passing += n; L.live[kind] += n; L.made += n; const all = total(); if (all > L.peak) { L.peak = all; L.top = { ...L.live, temporary: L.passing }; } }, drop = o => { const h = o && L.held.get(o); if (h) { if (h[2]) L.passing -= h[1]; L.live[h[0]] -= h[1]; L.freed += h[1]; L.held.delete(o); } };
  const wrap = (P, name, f) => { const real = P?.[name]; if (real) P[name] = function (...a) { const r = real.apply(this, a); f.call(this, r, ...a); return r; }; };
  if (window.GPUDevice) {
    wrap(GPUDevice.prototype, 'createBuffer', (b, d) => add(b, 'buffers', d.size, d.label === 'temporary')); wrap(GPUBuffer.prototype, 'destroy', function () { drop(this); }); wrap(GPUTexture.prototype, 'destroy', function () { drop(this); });
    wrap(GPUDevice.prototype, 'createTexture', (t, d) => { const [w, h = 1, layers = 1] = d.size, texel = BYTES[d.format]; if (!texel) L.unknown++; add(t, texel < 0 ? 'squeezed' : 'textures', size(texel || 4, w, h, layers, d.mipLevelCount || 1), d.label === 'temporary'); });
    wrap(GPUQueue.prototype, 'writeBuffer', (_, b, at, d, from, n) => { L.written += n ?? d.byteLength; }); wrap(GPUQueue.prototype, 'writeTexture', (_, to, d) => { L.written += d.byteLength; });
  }
  const P = WebGL2RenderingContext.prototype, bound = { [P.ARRAY_BUFFER]: 'ARRAY_BUFFER_BINDING', [P.ELEMENT_ARRAY_BUFFER]: 'ELEMENT_ARRAY_BUFFER_BINDING', 0x8F36: 'COPY_READ_BUFFER_BINDING', 0x8F37: 'COPY_WRITE_BUFFER_BINDING', 0x88EB: 'PIXEL_PACK_BUFFER_BINDING', 0x88EC: 'PIXEL_UNPACK_BUFFER_BINDING' };
  const names = { COPY_READ_BUFFER_BINDING: 0x8F36, COPY_WRITE_BUFFER_BINDING: 0x8F37 }, ask = P.getParameter;
  wrap(P, 'bufferData', function (_, target, d) { const n = typeof d === 'number' ? d : d?.byteLength || 0, name = bound[target], o = ask.call(this, names[name] || this[name]); if (o) add(o, 'buffers', n); L.written += typeof d === 'number' ? 0 : n; });
  const texture = function (target) { return ask.call(this, target === this.TEXTURE_2D ? this.TEXTURE_BINDING_2D : this.TEXTURE_BINDING_2D_ARRAY); };
  const stored = function (target, levels, format, w, h, layers = 1) { const texel = GL[format]; if (!texel) L.unknown++; const o = texture.call(this, target); if (o) add(o, texel < 0 ? 'squeezed' : 'textures', size(texel || 4, w, h, layers, levels)); };
  wrap(P, 'texStorage2D', function (_, ...a) { stored.apply(this, a); }); wrap(P, 'texStorage3D', function (_, ...a) { stored.apply(this, a); });
  wrap(P, 'renderbufferStorageMultisample', function (_, target, samples, format, w, h) { add(ask.call(this, this.RENDERBUFFER_BINDING), 'targets', (GL[format] || 4) * w * h * Math.max(1, samples)); });
  for (const n of ['deleteBuffer', 'deleteTexture', 'deleteRenderbuffer']) wrap(P, n, (_, o) => drop(o));
  L.read = () => ({ ...Object.fromEntries(Object.entries(L.live).map(([k, v]) => [k, Math.round(v / 2 ** 20)])), total: Math.round(total() / 2 ** 20), peak: Math.round(L.peak / 2 ** 20), top: Object.fromEntries(Object.entries(L.top).map(([k, v]) => [k, Math.round(v / 2 ** 20)])), made: Math.round(L.made / 2 ** 20), freed: Math.round(L.freed / 2 ** 20), written: Math.round(L.written / 2 ** 20), unknown: L.unknown });
}
