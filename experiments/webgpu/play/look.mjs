// Reads what each backend has just drawn, straight from the GPU, and says whether it can be a picture of the game. A screenshot also needs
// the browser to compose two frames, which a simulated GPU may not do in half a minute.
import { picture, readGpu } from '../replay/compare.mjs';

/** A picture of the city has thousands of colors. One flat color, a gradient or noise on black does not pass for one. */
export function describe({ w, h, v }) {
  const seen = new Map(); let sum = 0, square = 0; for (let i = 0; i < v.length; i += 4) { const k = (v[i] * 31 | 0) << 10 | (v[i + 1] * 31 | 0) << 5 | v[i + 2] * 31 | 0; seen.set(k, (seen.get(k) || 0) + 1); const y = v[i] * .3 + v[i + 1] * .6 + v[i + 2] * .1; sum += y; square += y * y; }
  const n = w * h, mean = sum / n; return { size: `${w}x${h}`, colors: seen.size, commonest: +(Math.max(...seen.values()) / n).toFixed(3), mean: +mean.toFixed(3), spread: +Math.sqrt(square / n - mean * mean).toFixed(3) };
}
export const plausible = d => d.colors > 150 && d.commonest < .6 && d.mean > .02 && d.mean < .98 && d.spread > .04;

/** The presented picture has its top row first and the drawn one its bottom row. `off` counts texels, not their components. */
export function compareShown(drawn, last) {
  const size = `${last.w}x${last.h}`; if (last.w !== drawn.w || last.h !== drawn.h) return { size, off: last.w * last.h }; let off = 0;
  for (let y = 0; y < last.h; y++) for (let x = 0; x < last.w; x++) { const a = (y * last.w + x) * 4, b = ((last.h - 1 - y) * last.w + x) * 4; if ([0, 1, 2].some(k => Math.abs(last.v[a + k] - drawn.v[b + k]) > 1.5 / 255)) off++; }
  return { size, off };
}

/** Waits for the game's next frame, and fails if none comes. `patience` is in ms. */
const nextFrame = (patience, f) => new Promise((ok, no) => { const { E } = window, real = E.jogo_passo, late = setTimeout(() => no(new Error(`the game drew no frame in ${patience / 1000} s`)), patience); E.jogo_passo = (...a) => { const r = real(...a); clearTimeout(late); E.jogo_passo = real; try { ok(f()); } catch (x) { no(x); } return r; }; });

export async function look(patience) {
  const b = window.RENDER.backend; let shot, shown = null;
  if (b) {
    // Both copies are asked for inside the same frame. The answers take a while, and the game goes on drawing meanwhile.
    const [drawn, presented] = await nextFrame(patience, () => { b.flush(); const read = readGpu(b, { texture: b.screenTexture() }); b.submit(); return [read(), b.canvas.read?.()]; }); shot = await drawn; if (presented) shown = compareShown(shot, await presented);
  } else shot = await nextFrame(patience, () => { const gl = document.getElementById('tela').getContext('webgl2'), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, u = new Uint8Array(w * h * 4), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, u); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); return { w, h, v: Float32Array.from(u, x => x / 255) }; });
  const d = describe(shot); return { ...d, plausible: plausible(d), shown, png: picture(shot) };
}
