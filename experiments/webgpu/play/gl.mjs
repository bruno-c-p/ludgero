import { CALLS } from '../replay/backend.mjs';

const EXTENSIONS = { EXT_clip_control: { LOWER_LEFT_EXT: 0x8CA1, ZERO_TO_ONE_EXT: 0x935F, NEGATIVE_ONE_TO_ONE_EXT: 0x935E, clipControlEXT() {} }, EXT_color_buffer_float: {}, OES_texture_float_linear: {}, KHR_parallel_shader_compile: { COMPLETION_STATUS_KHR: 0x91B1 }, EXT_texture_filter_anisotropic: { TEXTURE_MAX_ANISOTROPY_EXT: 0x84FE, MAX_TEXTURE_MAX_ANISOTROPY_EXT: 0x84FF }, WEBGL_debug_renderer_info: { UNMASKED_RENDERER_WEBGL: 0x9246 } };

const SILENT = 60000;

export function pageGl(b, name, stop) {
  const gl = { refused: [], compressor: {} }, P = WebGL2RenderingContext.prototype;
  for (const k of Object.getOwnPropertyNames(P)) { const d = Object.getOwnPropertyDescriptor(P, k); if (typeof d.value === 'number') gl[k] = d.value; else if (typeof d.value === 'function') gl[k] = k.startsWith('create') ? () => ({}) : () => null; }
  const answers = { [EXTENSIONS.WEBGL_debug_renderer_info.UNMASKED_RENDERER_WEBGL]: name, [EXTENSIONS.EXT_texture_filter_anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT]: 16 };
  Object.assign(gl, {
    getExtension: n => EXTENSIONS[n] || null, getParameter: k => answers[k] ?? null, getInternalformatParameter: () => new Int32Array([4]), getUniformLocation: () => ({}), getAttachedShaders: () => [], getShaderInfoLog: () => '', getProgramInfoLog: () => '',
    getShaderParameter: () => true, getProgramParameter: () => true, getError: () => 0, isContextLost: () => !!b.stopped, readPixels: (x, y, w, h, f, t, out) => { out.fill(255); },
    flush: () => b.flush(),
    fenceSync() { b.flush(); const s = { done: false, asked: performance.now(), waited: 0 }, end = () => { s.done = true; b.ahead--; }; b.ahead = (b.ahead || 0) + 1; b.mostAhead = Math.max(b.mostAhead || 0, b.ahead); b.queue.onSubmittedWorkDone().then(end, end); return s; },
    getSyncParameter(s) { if (!s || s.done || b.stopped) return gl.SIGNALED; const now = performance.now(); s.waited += Math.min(1000, now - s.asked); s.asked = now; if (s.waited > SILENT) stop(`the GPU did not answer in ${SILENT / 1000} s`); return gl.UNSIGNALED; },
    activeTexture(u) { b.unit = u - gl.TEXTURE0; },
    bindTexture(target, t) { const o = t ? t.texture : null; if (b.units[b.unit][target] !== o) { b.units[b.unit][target] = o; b.textureState++; } },
    texStorage2D: (target, ...a) => CALLS.gl_guarda_2d(b, 0, target, ...a), texParameteri: (target, ...a) => CALLS.gl_tex_param(b, 0, target, ...a), generateMipmap: target => b.makeMips(b.current(target)),
    texSubImage2D(target, level, x, y, format, type, image) { if (!(image instanceof ImageBitmap)) throw new Error('an upload that is not a photo'); b.uploadImage(b.current(target), level, x, y, image); },
  });
  return gl;
}
