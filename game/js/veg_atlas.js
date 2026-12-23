// Atlas da vegetação: ramos montados com fotos de folha (pipeline/folhas.py), flores e bananeira pintadas aqui, com mipmaps que não deixam a folhagem sumir de longe.
import { THREE, clamp, rng, dataTex } from './core.js';
// ladrilhos do atlas 4x4: [coluna, linha, largura, altura]
export const TL = {
  mata: [0, 0, 1, 1], matab: [1, 0, 1, 1], lig: [2, 0, 1, 1], comp: [3, 0, 1, 1],
  euc: [0, 1, 1, 1], ara: [1, 1, 1, 1], palma: [2, 1, 2, 1],
  bana: [0, 2, 2, .5], sama: [0, 2.5, 2, .5], ipe: [2, 2, 1, 1], extre: [3, 2, 1, 1],
  flor: [0, 3, 1, 1], arb: [1, 3, 1, 1], capim: [2, 3, 1, 1],
  trevo: [3, 3, .5, .5], florz: [3.5, 3, .5, .5], cinco: [3, 3.5, .25, .25], crisa: [3.25, 3.5, .25, .25], cheio: [3, 3.75, .5, .25], solta: [3.5, 3.5, .5, .5],
};
// (u ao longo da largura, v da base pra ponta) -> coordenada na textura
export const tuv = (t, u, v) => { const [x, y, w, h] = TL[t], p = .006; return [(x + p + u * (w - 2 * p)) / 4, (y + h - p - v * (h - 2 * p)) / 4]; };
const TAU = 6.28318;
const foto = async n => { const b = await createImageBitmap(await (await fetch(`./mat/${n}.webp`)).blob(), { colorSpaceConversion: 'none' }); return b; };
let FC, FN; const fotos = Promise.all([foto('folhas'), foto('folhasn')]); export const carregaAtlas = async () => { [FC, FN] = await fotos; };
function pinta(S) {
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); }, g = cv(), n = cv(), k = S / 2048, r = rng(41);
  g.scale(k, k); n.scale(k, k); n.fillStyle = 'rgb(128,128,255)'; n.fillRect(0, 0, 2048, 2048); g.lineCap = n.lineCap = 'round';
  { g.drawImage(FC, 0, 0, 2048, 2048); const h = document.createElement('canvas'); h.width = h.height = S; const t = h.getContext('2d', { willReadFrequently: true }), I = n.getImageData(0, 0, S, S), D = I.data, m = FN.height / 2; // normal: x na metade de cima, y na de baixo
    for (let q = 0; q < 2; q++) { t.drawImage(FN, 0, q * m, FN.width, m, 0, 0, S, S); const e = t.getImageData(0, 0, S, S).data; for (let i = 0; i < D.length; i += 4) D[i + q] = e[i]; } for (let i = 0; i < D.length; i += 4) { const x = D[i] / 127.5 - 1, y = D[i + 1] / 127.5 - 1; D[i + 2] = 127.5 + 127.5 * Math.sqrt(Math.max(0, 1 - x * x - y * y)); } n.putImageData(I, 0, 0); }
  const nc = (x, y) => { const l = 1 / Math.hypot(x, y, 1); return `rgb(${(x * l * .5 + .5) * 255 | 0},${(y * l * .5 + .5) * 255 | 0},${(l * .5 + .5) * 255 | 0})`; };
  const both = f => { f(g); f(n); }, hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
  const box = (t, f) => { const [x, y, w, h] = TL[t]; both(c => { c.save(); c.beginPath(); c.rect(x * 512 + 2, y * 512 + 2, w * 512 - 4, h * 512 - 4); c.clip(); c.translate(x * 512, y * 512); }); f(w * 512, h * 512); both(c => c.restore()); };
  // folha: sombra na de baixo, duas metades com inclinação própria, nervuras e borda
  const forma = (c, L, W, b, lado) => { c.beginPath(); c.moveTo(0, 0); if (lado >= 0) c.bezierCurveTo(L * b * .5, -W * 1.25, L * (b + .3), -W * 1.1, L, 0); else c.lineTo(L, 0); if (lado <= 0) c.bezierCurveTo(L * (b + .3), W * 1.1, L * b * .5, W * 1.25, 0, 0); c.closePath(); };
  const folha = (x, y, a, L, W, h, s, l, o = {}) => {
    const b = o.b ?? .38, tx = (r() - .5) * (o.t ?? .9), ty = (r() - .5) * (o.t ?? .9), f = o.f ?? .4, ca = Math.cos(a), sa = Math.sin(a);
    if (o.som !== 0) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = o.som ?? .4; g.translate(x + 2, y + 5); g.rotate(a); g.fillStyle = '#0a1204'; forma(g, L * 1.06, W * 1.25, b, 0); g.fill(); g.restore(); }
    both(c => { c.save(); c.translate(x, y); c.rotate(a); });
    // normal no espaço do cartão: x direita, y pra cima (canvas desce)
    for (const q of [1, -1]) { n.fillStyle = nc(tx + sa * f * q * -1, ty + ca * f * q * -1 * -1); forma(n, L, W, b, q); n.fill(); g.fillStyle = hsl(h, s, l * (q > 0 ? 1.07 : .93)); forma(g, L, W, b, q); g.fill(); }
    if (L > 22) { g.strokeStyle = `hsla(${h - 12},${s * .8}%,${Math.min(80, l * 1.55)}%,.75)`; g.lineWidth = Math.max(.8, W * .09); g.beginPath(); g.moveTo(0, 0); g.lineTo(L * .95, 0); g.stroke(); if (W > 8) { g.lineWidth = .8; g.globalAlpha = .28; g.beginPath(); for (let i = 1; i < 7; i++) { const u = L * i / 8, w = W * .8 * Math.sin(i / 7.4 * 3.1); g.moveTo(u, 0); g.lineTo(u + W * .5, -w); g.moveTo(u, 0); g.lineTo(u + W * .5, w); } g.stroke(); g.globalAlpha = 1; } }
    g.strokeStyle = `hsla(${h},${s}%,${l * .55}%,.5)`; g.lineWidth = .9; forma(g, L, W, b, 0); g.stroke();
    both(c => c.restore());
  };
  const galho = (pts, w0, w1, cor) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], w = w0 + (w1 - w0) * i / pts.length; g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); n.strokeStyle = 'rgb(128,128,255)'; n.lineWidth = w; n.beginPath(); n.moveTo(...a); n.lineTo(...b); n.stroke(); } };
  const curva = (x, y, a, L, N, cv) => { const p = [[x, y, a]]; for (let i = 0; i < N; i++) { x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; a += cv / N; p.push([x, y, a]); } return p; };
  // bananeira: lâmina rasgada
  box('bana', (w, h) => { const m = h / 2; for (const s of [-1, 1]) { let x = 30; while (x < 985) { const d = 12 + r() * 46, u = x / 1000, W = 118 * Math.sin(Math.min(1, u * 3 + .22) * 1.57) * Math.sqrt(Math.max(0, 1 - ((u - .3) / .7) ** 4)), sk = 26 * (1 - u), gap = r() < .5 ? 0 : 3 + r() * 8, l0 = 34 + r() * 7; for (const c of [g, n]) { c.fillStyle = c === g ? hsl(82 + r() * 8, 48, l0) : nc((r() - .5) * .5, -s * .25 + (r() - .5) * .3); c.beginPath(); c.moveTo(x, m); c.lineTo(x + d, m); c.lineTo(x + d + sk - gap, m + s * W * (.95 + r() * .06)); c.lineTo(x + sk, m + s * W); c.fill(); } g.strokeStyle = 'rgba(30,50,8,.28)'; g.lineWidth = 1; for (let q = 3; q < d; q += 4.5) { g.beginPath(); g.moveTo(x + q, m); g.lineTo(x + q + sk, m + s * W); g.stroke(); } if (r() < .3) { g.fillStyle = 'rgba(150,110,50,.75)'; g.fillRect(x + sk, m + s * (W - 5) - 3, d - gap, 7); } x += d; } } galho([[0, m], [500, m], [990, m]], 13, 3, '#b5bd74'); });
  // ipê: pompons de trombetas amarelas
  const flor5 = (x, y, R, h, s, l, miolo) => { const a0 = r() * TAU, tx = (r() - .5) * .9, ty = (r() - .5) * .9; g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .33; g.fillStyle = `hsl(${h - 14},${s}%,${l * .35}%)`; g.beginPath(); g.arc(x + 1.5, y + 3, R * 1.12, 0, 7); g.fill(); g.restore(); for (let i = 0; i < 5; i++) { const a = a0 + i * TAU / 5, px = x + Math.cos(a) * R * .56, py = y + Math.sin(a) * R * .56; g.fillStyle = hsl(h + (r() - .5) * 5, s, l * (.9 + r() * .2)); n.fillStyle = nc(tx + Math.cos(a) * .4, ty - Math.sin(a) * .4); both(c => { c.beginPath(); c.ellipse(px, py, R * .52, R * .42, a, 0, 7); c.fill(); }); } g.fillStyle = miolo; g.beginPath(); g.arc(x, y, R * .22, 0, 7); g.fill(); };
  box('ipe', () => { const pr = curva(256, 506, -1.57, 400, 10, .2); galho(pr, 9, 4, '#5e4a34'); const C = [[256, 120, 105], [140, 200, 92], [375, 190, 95], [200, 330, 85], [330, 345, 88], [90, 330, 60], [430, 320, 58]]; for (const [x, y] of C) galho([pr[6], [x, y]], 5, 3, '#5e4a34'); for (let i = 0; i < 26; i++) { const c = C[i % 7]; folha(c[0], c[1], r() * TAU, 105, 17, 84, 40, 28); } for (const [x, y, R] of C) for (let i = 0; i < R * R / 118; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R; flor5(x + Math.cos(a) * d, y + Math.sin(a) * d * .9, 13 + r() * 5, 48 + r() * 5, 94, 47 + r() * 10 - d / R * 5, '#c67a10'); } });
  box('extre', () => { for (const [x, y, H, W] of [[250, 30, 210, 62], [120, 110, 150, 46], [390, 100, 160, 48]]) for (let i = 0; i < H * W / 62; i++) { const t = Math.sqrt(r()), a = (r() * 2 - 1) * W * (.18 + t * .85); flor5(x + a, y + t * H, 8 + r() * 4, 332 + r() * 12, 62, 58 + r() * 14 - Math.abs(a) / W * 8, '#e8c84a'); } });
  // flor clara: a cor vem do vértice (hortênsia, crisântemo, azaleia)
  box('flor', () => { both(c => { c.save(); c.beginPath(); c.arc(256, 256, 240, 0, 7); }); g.fillStyle = '#8f8f86'; g.fill(); n.fill(); both(c => c.restore()); const F = []; for (let i = 0; i < 330; i++) { const d = Math.sqrt((i + .5) / 330) * 222, a = i * 2.39996; F.push([256 + Math.cos(a) * d, 256 + Math.sin(a) * d, d]); } F.sort((a, b) => b[2] - a[2]); for (const [x, y, d] of F) { const a0 = r() * 1.57, R = 15 + r() * 4, l = 91 - d * .07 - r() * 9; g.save(); g.globalAlpha = .45; g.fillStyle = '#4a4a44'; g.beginPath(); g.arc(x + 1, y + 3, R * 1.1, 0, 7); g.fill(); g.restore(); const tx = (x - 256) / 260 + (r() - .5) * .7, ty = -(y - 256) / 260 + (r() - .5) * .7; for (let i = 0; i < 4; i++) { const a = a0 + i * 1.571; g.fillStyle = hsl(60, 5, l + r() * 5); n.fillStyle = nc(tx + Math.cos(a) * .3, ty - Math.sin(a) * .3); both(c => { c.beginPath(); c.ellipse(x + Math.cos(a) * R * .55, y + Math.sin(a) * R * .55, R * .56, R * .46, a, 0, 7); c.fill(); }); } g.fillStyle = 'rgba(120,115,80,.8)'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
  // touceira: lâminas finas que dobram na ponta, de alturas bem diferentes, algumas secas e umas poucas com semente
  { const [x, y] = TL.capim; g.clearRect(x * 512, y * 512, 512, 512); }
  box('capim', (w, h) => {
    const lam = (x, L, a, cv, W, H, s, l) => { const p = [[x, h + 4]]; for (let i = 1; i <= 9; i++) { a += cv * i / 45; const q = p[i - 1]; p.push([q[0] + Math.cos(a) * L / 9, q[1] + Math.sin(a) * L / 9]); } const tx = (r() - .5) * 1.1;
      for (let i = 0; i < 9; i++) { const f = i / 9, e = W * Math.pow(1 - f, .55) + .9, A = p[i], B = p[i + 1]; both(c => { c.lineWidth = e; c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.strokeStyle = c === g ? hsl(H - f * 9, s, l * (.50 + .75 * f)) : nc(tx, .25); c.stroke(); }); if (W > 4.6) { g.strokeStyle = hsl(H - 6, s * .8, l * (.72 + .85 * f)); g.lineWidth = 1.1; g.beginPath(); g.moveTo(A[0] + e * .18, A[1]); g.lineTo(B[0] + e * .15, B[1]); g.stroke(); } } return p; };
    for (let i = 0; i < 210; i++) { const f = i / 210, u = (r() + r() - 1) * .98, seca = r() < .17; lam(w / 2 + u * w * .40, h * (.98 - f * .62) * (.62 + .38 * r()) * (1 - u * u * .35), -1.571 + u * .42 + (r() - .5) * .22, (u + (r() - .5) * .9) * 1.5, 3.4 + r() * 3.4, seca ? 46 + r() * 8 : 74 + r() * 18, seca ? 38 : 40 + r() * 12, (seca ? 46 : 27) + f * 7 + r() * 6); }
    for (let i = 0; i < 5; i++) { const u = (r() - .5) * 1.1, p = lam(w / 2 + u * w * .3, h * (.86 + r() * .1), -1.571 + u * .25, u * .5, 1.9, 56, 28, 42); for (let k = 0; k < 16; k++) { const q = p[9 - (k / 5 | 0)], t = p[8 - (k / 5 | 0)], m = (k % 5) / 5; folha(q[0] + (t[0] - q[0]) * m, q[1] + (t[1] - q[1]) * m, -1.571 + (k % 2 ? .35 : -.35), 9, 1.5, 44, 30, 46, { som: 0 }); } }
  });
  box('trevo', () => { for (let i = 0; i < 26; i++) { const x = 128 + (r() - .5) * 190, y = 60 + r() * 120 + i * 2.2; both(c => { c.strokeStyle = c === g ? '#4c6b2a' : 'rgb(128,128,255)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(128 + (x - 128) * .8, 254); c.stroke(); }); const a = r() * 2; for (let q = 0; q < 3; q++) folha(x, y, a + q * TAU / 3, 24, 13, 96 + r() * 10, 44, 27 + r() * 9, { b: .62, t: .5 }); } });
  box('florz', () => { for (let i = 0; i < 9; i++) { const x = 30 + i * 24 + r() * 8, y = 30 + r() * 95; both(c => { c.strokeStyle = c === g ? '#56702f' : 'rgb(128,128,255)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, 170, 128 + (x - 128) * .5, 254); c.stroke(); }); const am = i % 3 !== 1; for (let q = 0; q < 13; q++) folha(x, y, q / 13 * TAU, 15, 3.6, am ? 50 : 60, am ? 92 : 12, am ? 52 : 88, { som: 0, t: .3 }); g.fillStyle = am ? '#d89414' : '#e2b62a'; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); } for (let i = 0; i < 12; i++) folha(128 + (r() - .5) * 60, 252, -1.57 + (r() - .5) * 2, 90, 9, 88, 42, 28); });
  box('cheio', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); });
  // flor sozinha, clara: cinco pétalas (azaleia) e dobrada (crisântemo)
  box('cinco', () => { for (let i = 0; i < 5; i++) folha(64, 64, i * TAU / 5 + .3, 60, 25, 60, 6, 82 + r() * 8, { b: .62, t: .5, som: .3, f: .25 }); for (let i = 0; i < 7; i++) { const a = r() * TAU; g.strokeStyle = 'rgba(250,240,200,.9)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 15, 64 + Math.sin(a) * 15); g.stroke(); } });
  box('crisa', () => { for (let c = 0; c < 4; c++) for (let i = 0, m = 19 - c * 3; i < m; i++) folha(64, 64, (i + c * .5) * TAU / m + r() * .15, 60 - c * 14, 7 - c * .6, 60, 5, 70 + c * 6 + r() * 6, { t: .5, som: .35, b: .6 }); });
  // quatro folhas caídas: secas, amarelada, meio verde
  box('solta', () => { [[14, 64, 31, 50, 36], [142, 64, 41, 62, 47], [14, 192, 22, 38, 27], [142, 192, 62, 42, 38]].forEach(([x, y, h, s, l], i) => { folha(x, y, (r() - .5) * .2, 100, [30, 25, 34, 28][i], h, s, l, { som: 0, t: .3, f: .5 }); g.save(); g.globalCompositeOperation = 'source-atop'; for (let q = 0; q < 26; q++) { g.fillStyle = `rgba(40,22,8,${r() * .35})`; g.beginPath(); g.arc(x + r() * 100, y + (r() - .5) * 60, 1 + r() * 5, 0, 7); g.fill(); } g.restore(); }); });
  return [g.getImageData(0, 0, S, S), n.getImageData(0, 0, S, S)];
}
// mipmaps na CPU: média com peso do alfa, cor puxada pra dentro dos vazios e cobertura mantida em cada ladrilho
function mips(im, alfa, corte) {
  const S = im.width, L = [{ data: im.data, width: S, height: S }]; while (L[L.length - 1].width > 32) { const a = L[L.length - 1], w = a.width, h = w / 2, s = a.data, d = new Uint8ClampedArray(h * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) { const i = (y * 2 * w + x * 2) * 4, j = i + 4, k = i + w * 4, l = k + 4, o = (y * h + x) * 4; const A = alfa ? s[i + 3] + 1e-3 : 1, B = alfa ? s[j + 3] + 1e-3 : 1, C = alfa ? s[k + 3] + 1e-3 : 1, D = alfa ? s[l + 3] + 1e-3 : 1, T = 1 / (A + B + C + D); for (let q = 0; q < 3; q++) d[o + q] = (s[i + q] * A + s[j + q] * B + s[k + q] * C + s[l + q] * D) * T; d[o + 3] = alfa ? (A + B + C + D) / 4 : 255; } L.push({ data: d, width: h, height: h }); }
  if (alfa) {
    const N = 8, cob = []; const hist = (m, i, j) => { const t = m.width / N, h = new Uint32Array(256); for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) h[m.data[((j * t + y) * m.width + i * t + x) * 4 + 3]]++; return [h, t * t]; };
    L.forEach((m, q) => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const [h, tot] = hist(m, i, j); let c = 0; if (!q) { for (let a = corte; a < 256; a++) c += h[a]; cob[j * N + i] = c / tot; continue; } const alvo = cob[j * N + i] * tot; let a = 255; while (a > 6 && (c += h[a]) < alvo) a--; if (alvo < 1) continue; const f = clamp(corte / a, .7, 6), t = m.width / N; m.f ||= new Float32Array(N * N); m.f[j * N + i] = f; } });
    for (const m of L) if (m.f) { const t = m.width / N; for (let y = 0; y < m.width; y++) for (let x = 0; x < m.width; x++) { const f = m.f[(y / t | 0) * N + (x / t | 0)] || 1, o = (y * m.width + x) * 4 + 3; m.data[o] = m.data[o] * f; } }
    for (let q = L.length - 2; q >= 0; q--) { const m = L[q], b = L[q + 1], w = m.width; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (m.data[o + 3] < 40) { const p = ((y >> 1) * b.width + (x >> 1)) * 4; m.data[o] = b.data[p]; m.data[o + 1] = b.data[p + 1]; m.data[o + 2] = b.data[p + 2]; } } }
  }
  return L.map(m => ({ data: new Uint8Array(m.data.buffer), width: m.width, height: m.height }));
}
export function atlas(q) {
  const [c, n] = pinta(q ? 2048 : 1024), mk = (im, a, srgb) => { const m = mips(im, a, 128), t = dataTex(m[0].data, im.width, im.width, { clamp: 1, srgb }); t.generateMipmaps = false; t.mipmaps = m; t.anisotropy = q ? 4 : 1; return t; };
  FC.close(); FN.close(); // já estão pintadas
  return { cor: mk(c, 1, 1), nor: mk(n, 0, 0) };
}
