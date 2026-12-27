// O que a placa de vídeo deste aparelho aceita. Entre os Android ela muda muito, e o que falta tem que ter troca ou aviso: sem isso a tela só fica preta.
const R11F = 0x8C3A, RGBA16F = 0x881A, Z32F = 0x8CAC;

/** Nome da placa, como o navegador conta. */
export function nomeDaPlaca(gl) { const d = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '?'); }

/** Placas de celular de entrada: Mali de um a quatro núcleos, Adreno até 619 e PowerVR. */
export const placaFraca = nome => /Mali-(T|G3|G5|G68\b)|Adreno \(TM\) ([1-5]|6[01])|PowerVR/i.test(nome);

/** Pinta uma cor mais forte que o branco em `fmt`, com `n` amostras, copia para uma textura e lê de volta. Extensão anunciada não garante que a placa pinte. 2: a cor voltou certa; 1: a placa diz que aceita, mas a leitura não confirma; 0: não aceita. */
function pinta(gl, fmt, n) {
  const L = 8, a = gl.createFramebuffer(), b = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(), t = gl.createTexture(); let ok = 0;
  gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, L, L); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const inteiro = () => gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  if (inteiro()) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, a); for (const [r, f, onde] of [[c, fmt, gl.COLOR_ATTACHMENT0], [z, Z32F, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, f, L, L); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, onde, gl.RENDERBUFFER, r); }
    if (inteiro()) {
      gl.clearColor(.5, 2, 4, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, L, L, 0, 0, L, L, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b); const v = new Float32Array(4); gl.readPixels(L >> 1, L >> 1, 1, 1, gl.RGBA, gl.FLOAT, v); ok = Math.abs(v[0] - .5) < .05 && Math.abs(v[1] - 2) < .1 && Math.abs(v[2] - 4) < .2 ? 2 : 1;
    }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindRenderbuffer(gl.RENDERBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.clearColor(0, 0, 0, 0);
  gl.deleteFramebuffer(a); gl.deleteFramebuffer(b); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(z); gl.deleteTexture(t); return ok;
}

/** No Android: em que formato pintar a cena, e com quantas amostras por ponto: o de sempre é R11F com 2. { cor, amostras }, ou nulo se a placa não pinta cor mais forte que o branco. */
export function formatoDaCena(gl) {
  while (gl.getError()) if (gl.isContextLost()) break;
  let r = null, talvez = null; for (const [cor, amostras] of [[R11F, 2], [R11F, 4], [RGBA16F, 2], [RGBA16F, 4], [R11F, 0], [RGBA16F, 0]]) { const k = pinta(gl, cor, amostras); if (k === 2) { r = { cor, amostras }; break; } if (k) talvez ||= { cor, amostras }; }
  while (gl.getError()) if (gl.isContextLost()) break; return r || talvez;
}
