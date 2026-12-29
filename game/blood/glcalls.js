// The calls that the page records and the worker plays, in the same order on both sides.
// i integer or boolean, f float, o object or null, n object born here, s text, x number, bytes or photo, l list of integers
export const CALLS = {
  resize: 'ii', activeTexture: 'i', attachShader: 'oo', bindBuffer: 'io', bindFramebuffer: 'io', bindRenderbuffer: 'io', bindTexture: 'io', bindVertexArray: 'o', blendFuncSeparate: 'iiii', blitFramebuffer: 'iiiiiiiiii',
  bufferData: 'ixi', bufferSubData: 'iix', clear: 'i', clearColor: 'ffff', clearDepth: 'f', colorMask: 'iiii', compileShader: 'o', compressedTexSubImage2D: 'iiiiiiixi', compressedTexSubImage3D: 'iiiiiiiiixi', copyBufferSubData: 'iiiii',
  createBuffer: 'n', createFramebuffer: 'n', createProgram: 'n', createRenderbuffer: 'n', createShader: 'ni', createTexture: 'n', createVertexArray: 'n', cullFace: 'i',
  deleteBuffer: 'o', deleteFramebuffer: 'o', deleteProgram: 'o', deleteRenderbuffer: 'o', deleteShader: 'o', deleteSync: 'o', deleteTexture: 'o', deleteVertexArray: 'o', depthFunc: 'i', depthMask: 'i', detachShader: 'oo', disable: 'i',
  drawArrays: 'iii', drawBuffers: 'l', drawElements: 'iiii', drawElementsInstanced: 'iiiii', enable: 'i', enableVertexAttribArray: 'i', fenceSync: 'nii', framebufferRenderbuffer: 'iiio', framebufferTexture2D: 'iiioi', framebufferTextureLayer: 'iioii',
  generateMipmap: 'i', getUniformLocation: 'nos', invalidateFramebuffer: 'il', linkProgram: 'o', pixelStorei: 'ii', polygonOffset: 'ff', readBuffer: 'i', readPixels: 'iiiiiii', renderbufferStorageMultisample: 'iiiii', shaderSource: 'os',
  texParameteri: 'iii', texStorage2D: 'iiiii', texStorage3D: 'iiiiii', texSubImage2D: 'iiiiiiiix', texSubImage3D: 'iiiiiiiiiix',
  uniform1f: 'of', uniform1i: 'oi', uniform2fv: 'ox', uniform3fv: 'ox', uniform4f: 'offff', uniform4fv: 'ox', uniform4i: 'oiiii', uniform4uiv: 'ox', uniformMatrix4fv: 'oix', useProgram: 'o', vertexAttribDivisor: 'ii', vertexAttribPointer: 'iiiiii', viewport: 'iiii',
  // the game does not call these, but poupa.js and diario.js wrap them
  compressedTexImage2D: 'iiiiiix', compressedTexImage3D: 'iiiiiiix', copyTexImage2D: 'iiiiiiii', copyTexSubImage2D: 'iiiiiiii', copyTexSubImage3D: 'iiiiiiiii', renderbufferStorage: 'iiii', texImage2D: 'iiiiiiiix', texImage3D: 'iiiiiiiiix', texParameterf: 'iif',
  clipControlEXT: 'ii', multiDrawElementsWEBGL: 'ixiixii', provokingVertexWEBGL: 'i', checkPixel: '',
};
export const EXTENSIONS = ['EXT_clip_control', 'EXT_color_buffer_float', 'EXT_color_buffer_half_float', 'EXT_texture_compression_bptc', 'EXT_texture_compression_rgtc', 'EXT_texture_filter_anisotropic', 'KHR_parallel_shader_compile', 'OES_texture_float_linear', 'WEBGL_compressed_texture_astc', 'WEBGL_compressed_texture_etc', 'WEBGL_debug_renderer_info', 'WEBGL_multi_draw', 'WEBGL_provoking_vertex'];
const VIEWS = [Uint8Array, Uint16Array, Uint32Array, Int32Array, Float32Array], NUMBER = 0, BYTES = 1, PHOTO = 2;
const LIST = Object.entries(CALLS), OP = Object.fromEntries(LIST.map(([name], i) => [name, i]));

/** Packs calls into one buffer. Text and photos travel beside it, in `extras`. */
export class Tape {
  constructor(buffer = new ArrayBuffer(1 << 18)) { this.buffer = buffer; this.ints = new Int32Array(buffer); this.floats = new Float32Array(buffer); this.n = 0; this.extras = []; }
  use(buffer) { this.buffer = buffer; this.ints = new Int32Array(buffer); this.floats = new Float32Array(buffer); }
  room(words) { if (this.n + words <= this.ints.length) return; const old = this.ints; this.use(new ArrayBuffer(Math.max(old.length * 2, this.n + words) * 4)); this.ints.set(old.subarray(0, this.n)); }
  add(name, args) {
    const kinds = CALLS[name]; this.room(kinds.length * 3 + 1); this.ints[this.n++] = OP[name];
    for (let i = 0; i < kinds.length; i++) {
      const a = args[i];
      switch (kinds[i]) {
        case 'i': this.ints[this.n++] = a; break;
        case 'f': this.floats[this.n++] = a; break;
        case 'o': case 'n': this.ints[this.n++] = a ? a.id : 0; break;
        case 's': this.ints[this.n++] = this.extras.push(a) - 1; break;
        case 'l': this.room(a.length + kinds.length * 3); this.ints[this.n++] = a.length; for (const x of a) this.ints[this.n++] = x; break;
        default: this.mixed(a, kinds.length * 3);
      }
    }
  }
  /** @param {any} a @param {number} after */
  mixed(a, after) {
    if (typeof a === 'number') { this.ints[this.n++] = NUMBER; this.ints[this.n++] = a; return; }
    if (!ArrayBuffer.isView(a)) { this.ints[this.n++] = PHOTO; this.ints[this.n++] = this.extras.push(a) - 1; return; }
    const view = VIEWS.findIndex(V => a instanceof V); if (view < 0) throw new TypeError(`cannot send ${a.constructor.name}`);
    const words = Math.ceil(a.byteLength / 4); this.room(words + 3 + after);
    this.ints[this.n++] = BYTES | view << 4; this.ints[this.n++] = /** @type {any} */ (a).length; new Uint8Array(this.buffer, this.n * 4, a.byteLength).set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength)); this.n += words;
  }
}

/** Calls `run(name, kinds, args)` for each call on the tape. Objects arrive as their numbers, and bytes as views of the tape. */
export function play(buffer, end, extras, run) {
  const ints = new Int32Array(buffer), floats = new Float32Array(buffer);
  for (let at = 0; at < end;) {
    const [name, kinds] = LIST[ints[at++]], args = [];
    for (let i = 0; i < kinds.length; i++) switch (kinds[i]) {
      case 'f': args.push(floats[at++]); break;
      case 's': args.push(extras[ints[at++]]); break;
      case 'l': { const n = ints[at++]; args.push(Array.from(ints.subarray(at, at + n))); at += n; break; }
      case 'x': {
        const tag = ints[at++], n = ints[at++], kind = tag & 15;
        if (kind === NUMBER) args.push(n); else if (kind === PHOTO) args.push(extras[n]); else { const V = VIEWS[tag >> 4]; args.push(new V(buffer, at * 4, n)); at += Math.ceil(n * V.BYTES_PER_ELEMENT / 4); }
        break;
      }
      default: args.push(ints[at++]);
    }
    run(name, kinds, args);
  }
}
