// Sits between jogo.wasm and ponte.js. Every gl_* call still goes to WebGL, and then to the WebGPU backend, which therefore holds
// the same textures, buffers and programs. One frame can be recorded and played again on either backend.
import { CALLS, openBackend } from './backend.mjs';
import { LISTS, readLists } from './lists.mjs';

const U8 = Uint8Array;
const LASTING = /^gl_(programa|pede_programa|buffer|vao|textura|alvo|alvo_amostras|apaga_\w+|guarda_\w+)$/;
const decoder = new TextDecoder();

export async function start({ defines, manifest, offscreen }) {
  const canvas = document.createElement('canvas'); canvas.id = 'webgpu';
  const backend = await openBackend(canvas, await (await fetch(manifest)).json(), defines, offscreen); backend.follow = document.getElementById('tela');
  return window.MIRROR = new Mirror(backend);
}

class Mirror {
  constructor(backend) { this.backend = backend; this.tape = null; this.inside = false; this.auto = true; this.queued = false; this.failures = new Map(); }
  /** Keeps going after a failed call, so one run shows every gap. The driver fails if there is any. */
  failed(where, x) { const text = `${where}: ${x.message}`; if (!this.failures.has(text)) { this.failures.set(text, x.stack.split('\n').slice(1, 3).join(' ').trim()); console.error('mirror:', text); } }

  /** Called by the served copy of ponte.js with its own import object. */
  wrap(env, { O, gl, memory }) {
    Object.assign(this, { env, O, gl, memory }); this.byObject = new WeakMap(); const out = { ...env };
    for (const name of Object.keys(env)) if (name.startsWith('gl_')) {
      const real = env[name], mirrored = CALLS[name], lists = LISTS[name]; if (!mirrored) throw new Error(`the backend has no ${name}`);
      out[name] = (...args) => {
        this.inside = true; let result; try { result = real(...args); } finally { this.inside = false; }
        try { mirrored(this.backend, result, ...readLists(args, lists, this.memory())); if (name === 'gl_textura') this.byObject.set(O[result], this.backend.objects[result]); }
        catch (x) { this.failed(name, x); }
        if (this.tape) this.tape.push({ name, args, data: this.copy(args, lists), result }); this.later();
        return result;
      };
    }
    this.watchPhotos(); return out;
  }
  copy(args, lists) { return lists?.map(([at, Type, unit]) => { const n = (args[at + 1] >>> 0) * (unit || 1) * (Type.BYTES_PER_ELEMENT || 1); return new U8(this.memory(), args[at] >>> 0, n).slice(); }); }
  later() { if (!this.auto || this.queued) return; this.queued = true; queueMicrotask(() => { this.queued = false; if (this.auto) this.backend.present(); }); }

  /** ponte.js uploads photos by itself, outside the gl_* functions. */
  watchPhotos() {
    const { gl, backend: b } = this, watch = (name, f) => { const real = gl[name]; gl[name] = (...a) => { if (!this.inside) try { f(...a); } catch (x) { this.failed(name, x); } return real.apply(gl, a); }; };
    watch('activeTexture', u => { b.unit = u - gl.TEXTURE0; });
    watch('bindTexture', (target, t) => { const o = t ? this.byObject.get(t) : null; if (t && !o) throw new Error('unknown texture'); if (b.units[b.unit][target] !== o) { b.units[b.unit][target] = o; b.textureState++; } });
    watch('texStorage2D', (target, ...a) => CALLS.gl_guarda_2d(b, 0, target, ...a)); watch('texParameteri', (target, ...a) => CALLS.gl_tex_param(b, 0, target, ...a));
    watch('generateMipmap', target => { b.makeMips(b.current(target)); this.later(); });
    watch('texSubImage2D', (target, level, x, y, format, type, image) => { if (!(image instanceof ImageBitmap)) throw new Error('upload that is not a photo'); b.uploadImage(b.current(target), level, x, y, image); this.later(); });
  }

  /** Records what `frame` draws. Returns the calls that create or delete objects: a frame with any cannot be played twice. */
  record(frame) { this.tape = []; try { frame(); } finally { this.recorded = this.tape; this.tape = null; } return this.recorded.filter(c => LASTING.test(c.name)).map(c => c.name); }

  /** Prepares the recorded frame for both backends. `alloc` gives memory inside the wasm, where the WebGL functions read. */
  load(alloc) {
    const total = this.recorded.reduce((n, c) => n + (c.data || []).reduce((m, d) => m + d.length + 16, 0), 0); let at = alloc(total + 16) >>> 0;
    const own = new ArrayBuffer(total + 16); let mine = 0; const gl = [], gpu = [];
    for (const { name, args, data, result } of this.recorded) {
      if (/^gl_(ponto_do_alvo|programa_pronto|programa_usable)$/.test(name)) continue;
      const lists = LISTS[name], a = [...args], views = []; let k = 0;
      lists?.forEach(([i, Type, unit], j) => {
        const d = data[j]; new U8(this.memory(), at, d.length).set(d); a[i] = at; at += Math.ceil(d.length / 16) * 16;
        new U8(own, mine, d.length).set(d); views.push(...args.slice(k, i), Type === 'text' ? decoder.decode(d) : new Type(own, mine, args[i + 1] * (unit || 1))); mine += Math.ceil(d.length / 16) * 16; k = i + 2;
      });
      gl.push([this.env[name], a, name]); gpu.push([CALLS[name], [this.backend, result, ...views, ...args.slice(k)], name]);
    }
    this.auto = false; this.tapes = { webgl: gl, webgpu: gpu };
  }
  play(which, boundary) {
    const tape = this.tapes[which]; this.inside = true;
    try { for (let i = 0; i < tape.length; i++) { const [f, a, name] = tape[i]; if (boundary && name === 'gl_liga_alvo') boundary(i); f(...a); } if (boundary) boundary(tape.length); } finally { this.inside = false; }
    if (which === 'webgpu') this.backend.present();
  }
}
