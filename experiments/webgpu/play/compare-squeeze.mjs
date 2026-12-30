// Runs in a blank page: the same photos squeezed by the page's WebGL code and by squeeze.mjs, then read back and compared texel by texel.
import { Backend, openDevice } from '../replay/backend.mjs';
import { Squeezer } from './squeeze.mjs';

const VERTEX = '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}', COPY = '#version 300 es\nprecision highp float;uniform highp sampler2D t;uniform int k;out vec4 o;void main(){o=texelFetch(t,ivec2(gl_FragCoord.xy),k);}';
const WGSL = '@group(0)@binding(0) var t:texture_2d<f32>;@vertex fn v(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{return vec4f(f32(i&1u)*4.-1.,f32(i>>1u)*4.-1.,0.,1.);}@fragment fn f(@builtin(position) p:vec4f)->@location(0) vec4f{return textureLoad(t,vec2i(p.xy),0);}';

/** With `reuse`, another picture of the same size goes first through the same temporary textures, and nothing of it may remain. */
export async function compare(photos, defines, reuse = false) {
  const gl = document.createElement('canvas').getContext('webgl2'), { compressorDe, semCompressao } = await import('/blood/aperta.js'), squeeze = compressorDe(gl); if (!squeeze || squeeze.tipo !== 'BC') return { skipped: `WebGL has no BC here: ${semCompressao || squeeze?.tipo}` };
  const { device, adapter } = await openDevice(); if (!device.features.has('texture-compression-bc')) return { skipped: 'WebGPU has no BC here' };
  const b = new Backend(document.createElement('canvas'), device, adapter, await (await fetch('/webgpu/out/shaders.json')).json(), defines), s = new Squeezer(b, reuse), program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, COPY]]) { const x = gl.createShader(kind); gl.shaderSource(x, text); gl.compileShader(x); gl.attachShader(program, x); } gl.linkProgram(program);
  const module = device.createShaderModule({ code: WGSL }), copy = device.createRenderPipeline({ layout: 'auto', vertex: { module }, fragment: { module, targets: [{ format: 'rgba8unorm' }] } }), found = [];
  for (const [url, color, two] of photos) {
    const image = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), a = gl.createTexture(), t = { params: {}, views: new Map() }; if (reuse) { const c = new OffscreenCanvas(image.width, image.height), x = c.getContext('2d'); x.fillStyle = '#f0f'; x.fillRect(0, 0, c.width, c.height); s.photo({ params: {}, views: new Map() }, c.transferToImageBitmap(), color, two); }
    if (!squeeze(a, image, color, two) || !s.photo(t, image, color, two)) { found.push({ url, refused: true }); continue; } b.submit();
    for (const level of [0, 2, t.levels - 1]) {
      const w = Math.max(1, t.w >> level), h = Math.max(1, t.h >> level), one = new Uint8Array(w * h * 4), row = Math.ceil(w * 4 / 256) * 256;
      const to = gl.createTexture(), f = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, to); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0);
      gl.bindTexture(gl.TEXTURE_2D, a); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST); gl.useProgram(program); gl.uniform1i(gl.getUniformLocation(program, 'k'), level); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, one); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(to); gl.deleteFramebuffer(f);
      const target = device.createTexture({ size: [w, h], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }), out = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = device.createCommandEncoder(), p = e.beginRenderPass({ colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store' }] });
      p.setPipeline(copy); p.setBindGroup(0, device.createBindGroup({ layout: copy.getBindGroupLayout(0), entries: [{ binding: 0, resource: t.gpu.createView({ baseMipLevel: level, mipLevelCount: 1 }) }] })); p.draw(3); p.end(); e.copyTextureToBuffer({ texture: target }, { buffer: out, bytesPerRow: row }, [w, h]); device.queue.submit([e.finish()]); await out.mapAsync(GPUMapMode.READ); const all = new Uint8Array(out.getMappedRange());
      let worst = 0, off = 0, seen = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) { if (two && x % 4 > 1) continue; const d = Math.abs(one[y * w * 4 + x] - all[y * row + x]); worst = Math.max(worst, d); if (d > 2) off++; seen += one[y * w * 4 + x]; }
      found.push({ url, level, size: `${w}x${h}`, format: t.format, worst, off: off / (w * h * (two ? 2 : 4)), lit: seen > 0 }); target.destroy(); out.destroy();
    }
  }
  return { found, errors: b.errors };
}
