// Oficina de som: tudo aqui é conta, sem Web Audio, para rodar igual no jogo, num worker e no Node.
// Cada receita de sons.js devolve um Float32Array (ou {d, sr, laco}) feito com estas peças.
export const SR = 44100, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const db = d => 10 ** (d / 20);

// aleatório com semente: o mesmo som sai igual em toda máquina
export function rng(s) {
  let a = (s * 2654435761) >>> 0 || 1;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.s = () => r() * 2 - 1;                       // -1..1
  r.f = (a, b) => a + (b - a) * r();             // faixa
  r.g = () => (r() + r() + r() + r() - 2) * 1.22; // quase gaussiano, desvio 0,7
  r.e = m => -Math.log(1 - r() * .9999) * m;     // espera de Poisson com média m
  r.de = v => v[Math.floor(r() * v.length)];
  return r;
}

// filtro de segunda ordem (fórmulas de Robert Bristow-Johnson)
export class Bq {
  constructor(tipo, f, q = .707, g = 0, sr = SR) { this.sr = sr; this.x1 = this.x2 = this.y1 = this.y2 = 0; this.set(tipo, f, q, g); }
  set(tipo, f, q = .707, g = 0) {
    const w = TAU * clamp(f, 5, this.sr * .49) / this.sr, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (g / 40); let b0, b1, b2, a0, a1, a2;
    switch (tipo) {
      case 'lp': b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break;
      case 'hp': b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break;
      case 'bp': b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; break;                // pico em 0 dB
      case 'pk': b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; break;
      case 'ls': { const r = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 - (A - 1) * c + r); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - r); a0 = A + 1 + (A - 1) * c + r; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - r; break; }
      case 'hs': { const r = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; break; }
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this;
  }
  p(x) { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
  zera() { this.x1 = this.x2 = this.y1 = this.y2 = 0; return this; }
}
// passa um vetor inteiro por um filtro, no lugar; n repete o filtro para um corte mais íngreme
export function filtra(d, tipo, f, q = .707, g = 0, sr = SR, n = 1) { for (let k = 0; k < n; k++) { const b = new Bq(tipo, f, q, g, sr); for (let i = 0; i < d.length; i++) d[i] = b.p(d[i]); } return d; }
// filtro com frequência que muda no tempo: fn(t em segundos) devolve Hz
export function varre(d, tipo, fn, q = .707, sr = SR) { const b = new Bq(tipo, fn(0), q, 0, sr); for (let i = 0; i < d.length; i++) { if (!(i & 31)) b.set(tipo, fn(i / sr), q); d[i] = b.p(d[i]); } return d; }

export const vazio = (s, sr = SR) => new Float32Array(Math.max(1, Math.round(s * sr)));
export function branco(s, r, sr = SR) { const d = vazio(s, sr); for (let i = 0; i < d.length; i++) d[i] = r.s(); return d; }
// ruído rosa (Paul Kellet): energia igual por oitava, como a maioria dos ruídos da natureza
export function rosa(s, r, sr = SR) { const d = vazio(s, sr); let a = 0, b = 0, c = 0, e = 0, f = 0, g = 0, h = 0; for (let i = 0; i < d.length; i++) { const w = r.s(); a = .99886 * a + w * .0555179; b = .99332 * b + w * .0750759; c = .969 * c + w * .153852; e = .8665 * e + w * .3104856; f = .55 * f + w * .5329522; g = -.7616 * g - w * .016898; d[i] = (a + b + c + e + f + g + h + w * .5362) * .11; h = w * .115926; } return d; }
// ruído marrom: grave, para ronco e trovão
export function marrom(s, r, sr = SR) { const d = vazio(s, sr); let a = 0; for (let i = 0; i < d.length; i++) { a = (a + r.s() * .02) * .999; d[i] = a * 12; } return d; }
// curva lenta e suave entre 0 e 1 (ruído filtrado), para rajadas e tremores; hz é a rapidez
export function lento(s, hz, r, sr = SR) { const d = vazio(s, sr), p = Math.max(1, Math.round(sr / hz)); let a = r(), b = r(); for (let i = 0; i < d.length; i++) { const k = i % p; if (!k) { a = b; b = r(); } const t = k / p; d[i] = a + (b - a) * t * t * (3 - 2 * t); } return d; }

export function soma(dst, src, em = 0, g = 1, sr = SR) { const o = Math.round(em * sr); for (let i = Math.max(0, -o); i < src.length && i + o < dst.length; i++) dst[i + o] += src[i] * g; return dst; }
export function ganho(d, g) { for (let i = 0; i < d.length; i++) d[i] *= g; return d; }
export function pico(d) { let p = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > p) p = a; } return p; }
export function rms(d) { let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; return Math.sqrt(s / d.length); }
export function normaliza(d, alvo = .9) { const p = pico(d); if (p > 0) ganho(d, alvo / p); return d; }
// envelope de batida: sobe em a segundos e cai com constante de tempo t
export function bate(d, a, t, sr = SR, em = 0) { const o = Math.round(em * sr), na = Math.max(1, a * sr); for (let i = 0; i < d.length; i++) { const k = i - o; d[i] *= k < 0 ? 0 : (k < na ? k / na : 1) * Math.exp(-Math.max(0, k - na) / (t * sr)); } return d; }
// pontas sem estalo
export function pontas(d, a = .003, f = .01, sr = SR) { const na = Math.round(a * sr), nf = Math.round(f * sr), n = d.length; for (let i = 0; i < na && i < n; i++) d[i] *= i / na; for (let i = 0; i < nf && i < n; i++) d[n - 1 - i] *= i / nf; return d; }
// emenda o fim no começo para tocar em laço sem costura: gere x segundos a mais e eles viram a emenda
export function laco(d, x = .25, sr = SR) { const n = Math.round(x * sr), m = d.length - n, o = new Float32Array(m); for (let i = 0; i < m; i++) o[i] = d[i]; for (let i = 0; i < n; i++) { const t = i / n; o[i] = d[i] * Math.sqrt(t) + d[m + i] * Math.sqrt(1 - t); } return o; }
// saturação suave: arredonda os picos como fita ou alto-falante
export function satura(d, k = 1.5) { const n = Math.tanh(k); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k) / n; return d; }
export function semDC(d, sr = SR) { return filtra(d, 'hp', 25, .707, 0, sr); }

// Síntese modal: um corpo que vibra é uma soma de senoides que morrem, cada uma no seu tempo.
// modos = [[Hz, t60 em s, amplitude]...]; exc = sinal que bate no corpo (um impulso se faltar)
export function modal(s, modos, exc, sr = SR) {
  const d = vazio(s, sr), n = d.length;
  for (const [f, t60, a] of modos) {
    if (f >= sr * .48) continue; const r = Math.exp(-6.908 / (t60 * sr)), c = 2 * r * Math.cos(TAU * f / sr), r2 = r * r, g = a * Math.sin(TAU * f / sr); let y1 = 0, y2 = 0;
    if (exc) for (let i = 0; i < n; i++) { const y = (i < exc.length ? exc[i] : 0) * g + c * y1 - r2 * y2; y2 = y1; y1 = y; d[i] += y; }
    else { y1 = g; d[0] += g; for (let i = 1; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; d[i] += y; } }
  }
  return d;
}
// senoide com frequência e volume variando: fn(t) em Hz, an(t) em 0..1; h = [amplitude do 2º harmônico, do 3º...]
export function tom(s, fn, an, h = [], sr = SR) { const d = vazio(s, sr); let p = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; p += fn(t) / sr; let y = Math.sin(TAU * p); for (let k = 0; k < h.length; k++) y += h[k] * Math.sin(TAU * p * (k + 2)); d[i] = y * an(t); } return d; }
// impulsos soltos no tempo (pingos, grãos, cacos): taxa(t) por segundo, amplitude sorteada com cauda longa
export function chuvisco(s, taxa, r, sr = SR, cauda = 2) { const d = vazio(s, sr); let t = 0; for (;;) { const tx = typeof taxa === 'function' ? taxa(t) : taxa; t += r.e(1 / Math.max(tx, .01)); const i = Math.round(t * sr); if (i >= d.length) break; d[i] += r.s() >= 0 ? r() ** cauda : -(r() ** cauda); } return d; }
// interpola pontos [[t, valor]...] com curva suave
export function curva(pts) { return t => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const k = (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return lerp(pts[i - 1][1], pts[i][1], k * k * (3 - 2 * k)); } return pts[pts.length - 1][1]; }; }
// eco de rua: cópias atrasadas e abafadas, mais longe = mais escuro
export function ecos(d, lista, sr = SR) { const o = new Float32Array(d.length); o.set(d); for (const [at, g, corte] of lista) { const c = Float32Array.from(d); filtra(c, 'lp', corte, .707, 0, sr); soma(o, c, at, g, sr); } return o; }
