// Mipmaps do recorte das folhas (ver veg_glb.js). Mesma conta em precisão simples passo a passo.
const f = Math.fround;
function mips(im) {
  let w = im.width, h = im.height; const g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); im.close(); let D = Float32Array.from(g.getImageData(0, 0, w, h).data); const N = [{ D, w, h }]; let alvo = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 127) alvo++; alvo /= D.length / 4;
  while (w > 1 && h > 1) {
    const X = w >> 1, Y = h >> 1, E = new Float32Array(X * Y * 4), W = w * 4; for (let y = 0; y < Y; y++) { let o = y * X * 4, q = y * 2 * W; for (let x = 0; x < X; x++, o += 4, q += 8) {
      const p = q + W, a = D[q + 3], b = D[q + 7], c = D[p + 3], d = D[p + 7], A = a + b + c + d; if (A > 0) for (let k = 0; k < 3; k++) E[o + k] = f(f(f(f(D[q + k] * a) + D[q + 4 + k] * b) + D[p + k] * c) + D[p + 4 + k] * d) / A; E[o + 3] = A / 4; } }
    D = E; w = X; h = Y; N.push({ D, w, h });
  }
  for (let l = N.length - 2; l >= 0; l--) { const { D: F, w, h } = N[l], p = N[l + 1], P = p.D; for (let y = 0; y < h; y++) for (let x = 0, o = y * w * 4; x < w; x++, o += 4) { const A = F[o + 3]; if (A >= 60) continue; const a = A / 60, b = 1 - a, q = ((y >> 1) * p.w + (x >> 1)) * 4; F[o] = F[o] * a + P[q] * b; F[o + 1] = F[o + 1] * a + P[q + 1] * b; F[o + 2] = F[o + 2] * a + P[q + 2] * b; } }
  return N.map(({ D, w, h }) => {
    let e = 1; if (w >= 16 && w < N[0].w) { let a = .5, b = 4; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; let n = 0; for (let j = 3; j < D.length; j += 4) if (D[j] * m > 127) n++; n / D.length * 4 < alvo ? a = m : b = m; } e = a; }
    const F = new Uint8Array(D.length); for (let j = 0; j < F.length; j += 4) { F[j] = Math.min(255, D[j]); F[j + 1] = Math.min(255, D[j + 1]); F[j + 2] = Math.min(255, D[j + 2]); F[j + 3] = Math.min(255, D[j + 3] * e); } return { data: F, width: w, height: h };
  });
}
onmessage = e => { const L = mips(e.data.im); postMessage({ n: e.data.n, L }, L.map(l => l.data.buffer)); };
