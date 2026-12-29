// Reads the same render target from both backends, and turns a pair of pictures into numbers.
const FLOATS = /float/, half = h => { const s = h & 0x8000 ? -1 : 1, e = h >> 10 & 31, m = h & 1023; return e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * 2 ** (e - 15); };
const small = (v, bits) => { const e = v >> bits, m = v & (1 << bits) - 1; return e === 0 ? m * 2 ** (-14 - bits) : e === 31 ? (m ? NaN : Infinity) : (1 + m / (1 << bits)) * 2 ** (e - 15); };

/** Copies a level of a WebGPU texture out. Resolves to 4 numbers per texel, bottom row first, as WebGL gives them. */
export function readGpu(b, { texture: t, level = 0, layer = 0 }) {
  b.applyClear(); b.endPass(); const w = Math.max(1, t.w >> level), h = Math.max(1, t.h >> level), depth = t.format.startsWith('depth'), size = { rgba8unorm: 4, 'rgba8unorm-srgb': 4, r8unorm: 1, rg8unorm: 2, rgba16float: 8, rg11b10ufloat: 4, rg32float: 8, rgba32float: 16, rg32uint: 8, rgba16uint: 8, depth16unorm: 2, depth32float: 4 }[t.format], row = Math.ceil(w * size / 256) * 256;
  const out = b.device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  b.commands().copyTextureToBuffer({ texture: t.gpu, mipLevel: level, origin: [0, 0, layer], ...depth ? { aspect: 'depth-only' } : {} }, { buffer: out, bytesPerRow: row }, [w, h, 1]);
  return async () => {
    await out.mapAsync(GPUMapMode.READ); const all = out.getMappedRange(), v = new Float32Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const raw = all.slice(y * row, y * row + w * size), u8 = new Uint8Array(raw), at = y * w * 4;
      for (let x = 0; x < w; x++) {
        const o = at + x * 4; v[o + 3] = 1;
        if (t.format.startsWith('rgba8') || t.format === 'r8unorm' || t.format === 'rg8unorm') for (let c = 0; c < size; c++) v[o + c] = u8[x * size + c] / 255;
        else if (t.format === 'rgba16float') { const u = new Uint16Array(raw, x * 8, 4); for (let c = 0; c < 4; c++) v[o + c] = half(u[c]); }
        else if (t.format === 'rg11b10ufloat') { const u = new Uint32Array(raw, x * 4, 1)[0]; v[o] = small(u & 2047, 6); v[o + 1] = small(u >>> 11 & 2047, 6); v[o + 2] = small(u >>> 22, 5); }
        else if (t.format === 'depth16unorm') v[o] = new Uint16Array(raw, x * 2, 1)[0] / 65535; else if (t.format === 'depth32float') v[o] = new Float32Array(raw, x * 4, 1)[0];
        else if (t.format === 'rg32uint') { const u = new Uint32Array(raw, x * 8, 2); v[o] = u[0]; v[o + 1] = u[1]; } else if (t.format === 'rgba16uint') { const u = new Uint16Array(raw, x * 8, 4); for (let c = 0; c < 4; c++) v[o + c] = u[c]; }
        else { const u = new Float32Array(raw, x * size, size / 4); for (let c = 0; c < size / 4; c++) v[o + c] = u[c]; }
      }
    }
    out.destroy(); return { w, h, v };
  };
}

let depthReader = null;
/** Reads the same level from WebGL. Depth cannot be read directly, so a small program copies it to a float target first. */
export function readGl(gl, object, { texture: t, level = 0, layer = 0 }) {
  const w = Math.max(1, t.w >> level), h = Math.max(1, t.h >> level), was = { read: gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), draw: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING) }, f = gl.createFramebuffer(), v = new Float32Array(w * h * 4), array = t.layers > 1, target = array ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D;
  if (t.format.startsWith('depth')) {
    const old = { program: gl.getParameter(gl.CURRENT_PROGRAM), vao: gl.getParameter(gl.VERTEX_ARRAY_BINDING), view: gl.getParameter(gl.VIEWPORT), unit: gl.getParameter(gl.ACTIVE_TEXTURE), mask: gl.getParameter(gl.DEPTH_WRITEMASK) }, on = [gl.DEPTH_TEST, gl.CULL_FACE, gl.BLEND].filter(x => gl.isEnabled(x)), key = array ? 'array' : 'flat';
    depthReader ??= {}; if (!depthReader[key]) { const p = gl.createProgram(); for (const [kind, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;precision highp int;uniform highp ${array ? 'sampler2DArray' : 'sampler2D'} t;uniform int k;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(texelFetch(t,${array ? 'ivec3(p,k)' : 'p'},0).r,0.,0.,1.);}`]]) { const x = gl.createShader(kind); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); } gl.linkProgram(p); depthReader[key] = { p, vao: gl.createVertexArray() }; }
    const { p, vao } = depthReader[key], to = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); const bound = gl.getParameter(gl.TEXTURE_BINDING_2D), layered = gl.getParameter(gl.TEXTURE_BINDING_2D_ARRAY);
    gl.bindTexture(gl.TEXTURE_2D, to); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindTexture(target, object); const compare = gl.getTexParameter(target, gl.TEXTURE_COMPARE_MODE), filter = [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].map(k => [k, gl.getTexParameter(target, k)]);
    gl.texParameteri(target, gl.TEXTURE_COMPARE_MODE, gl.NONE); for (const [k] of filter) gl.texParameteri(target, k, gl.NEAREST);
    on.forEach(x => gl.disable(x)); gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, 't'), 0); gl.uniform1i(gl.getUniformLocation(p, 'k'), layer); gl.bindVertexArray(vao); gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, v);
    gl.texParameteri(target, gl.TEXTURE_COMPARE_MODE, compare); for (const [k, x] of filter) gl.texParameteri(target, k, x); gl.bindTexture(gl.TEXTURE_2D, bound); gl.bindTexture(gl.TEXTURE_2D_ARRAY, layered); gl.deleteTexture(to); gl.useProgram(old.program); gl.bindVertexArray(old.vao); gl.viewport(...old.view); gl.activeTexture(old.unit); on.forEach(x => gl.enable(x));
  } else {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f); if (array) gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, object, level, layer); else gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, object, level);
    if (t.format.endsWith('uint')) { const u = new Uint32Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA_INTEGER, gl.UNSIGNED_INT, u); v.set(u); for (let i = 3; i < v.length; i += 4) if (t.format === 'rg32uint') { v[i] = 1; v[i - 1] = 0; } }
    else if (FLOATS.test(t.format)) gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, v);
    else { const u = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, u); for (let i = 0; i < u.length; i++) v[i] = u[i] / 255; }
  }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was.read); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, was.draw); gl.deleteFramebuffer(f); return { w, h, v };
}

/** Keeps a grid of at most 512 texels a side, so a frame full of targets fits in memory. */
export function thin({ w, h, v }) {
  const step = Math.ceil(Math.max(w, h) / 512); if (step === 1) return { w, h, v };
  const W = Math.floor(w / step), H = Math.floor(h / step), out = new Float32Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const from = (y * step * w + x * step) * 4; out.set(v.subarray(from, from + 4), (y * W + x) * 4); }
  return { w: W, h: H, v: out };
}

/** `scale` is what counts as a full step: the brightest 1% of the WebGL image, and never less than one step of an 8-bit picture. */
export function difference(a, b) {
  if (a.w !== b.w || a.h !== b.h) return { size: `${a.w}x${a.h} / ${b.w}x${b.h}` };
  let sum = 0, off = 0, worst = 0, scale = 0, bad = 0; const n = a.v.length, seen = []; for (let i = 0; i < n; i += 4 * 97) seen.push(Math.abs(a.v[i]), Math.abs(a.v[i + 1]), Math.abs(a.v[i + 2]));
  seen.sort((x, y) => x - y); scale = Math.max(1 / 255, seen[Math.floor(seen.length * .99)] || 0);
  for (let i = 0; i < n; i += 4) { let d = 0; for (let c = 0; c < 3; c++) { const x = a.v[i + c], y = b.v[i + c]; if (!Number.isFinite(x) || !Number.isFinite(y)) { if (Object.is(x, y)) continue; bad++; d = Infinity; continue; } const e = Math.abs(x - y); sum += Math.min(e / scale, 1); d = Math.max(d, e / scale); } if (d > 8 / 255) off++; if (Number.isFinite(d)) worst = Math.max(worst, d); }
  return { size: `${a.w}x${a.h}`, scale, mean: sum / (n * .75), off: off / (n / 4), worst, bad };
}

export function picture({ w, h, v }, change = x => x) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const from = ((h - 1 - y) * w + x) * 4, to = (y * w + x) * 4; for (let k = 0; k < 3; k++) d.data[to + k] = 255 * change(v[from + k]); d.data[to + 3] = 255; }
  g.putImageData(d, 0, 0); return c.toDataURL('image/png');
}
export const heat = (a, b, gain = 8) => picture({ w: a.w, h: a.h, v: a.v.map((x, i) => Math.min(1, Math.abs(x - b.v[i]) * gain)) });
