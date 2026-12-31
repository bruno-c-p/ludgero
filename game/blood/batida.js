const SR = 22050;
let d, step, seed = 7;
const noise = () => { seed = seed * 16807 % 2147483647; return seed / 1073741823.5 - 1; };
function mix(p, s, v, f) { const start = Math.round(p * step * SR), n = s * SR | 0; for (let i = 0; i < n; i++) d[(start + i) % d.length] += f(i / SR, i) * v * Math.min(1, i / 40, (n - i) / 200); }
const frequency = n => 440 * 2 ** ((n - 69) / 12), saw = x => 2 * (x - Math.floor(x + .5)), square = x => x - Math.floor(x) < .5 ? 1 : -1;
const kick = (p, v = 1, s = .32, f = 46) => mix(p, s, v, t => Math.sin(6.2832 * (f * t + 5.2 * (1 - Math.exp(-t * 26)))) * Math.exp(-t * 7 / s * .32));
const snare = (p, v = .5, pitch = 190) => mix(p, .2, v, t => noise() * Math.exp(-t * 22) + .6 * Math.sin(6.2832 * pitch * t) * Math.exp(-t * 30));
const clap = (p, v = .45) => mix(p, .2, v, t => noise() * (Math.exp(-((t % .011) * 220)) * (t < .033) + (t >= .033) * Math.exp(-(t - .033) * 28)));
const hat = (p, v = .16, s = .05) => { let a = 0; mix(p, s, v, t => { const r = noise(), y = r - a; a = r; return y * Math.exp(-t * 4 / s); }); };
const drum = (p, v, f) => mix(p, .16, v, t => Math.sin(6.2832 * (f * t + 1.1 * (1 - Math.exp(-t * 40)))) * Math.exp(-t * 20));
const bass = (p, n, s, v = .5) => mix(p, s, v, t => { const f = frequency(n); return Math.tanh(1.8 * Math.sin(6.2832 * f * t) + .5 * Math.sin(12.566 * f * t)) * Math.exp(-t * 1.2); });
const lead = (p, n, s, v = .2, brightness = .35, wave = saw) => { let y = 0; const f = frequency(n); mix(p, s, v, t => { y += (wave(f * t) + wave(f * 1.006 * t) - 2 * y) * brightness * (.35 + .65 * Math.exp(-t * 7)); return y * Math.exp(-t * 2.5); }); };
const accordion = (p, l, s, v = .13) => { for (const n of l) { const f = frequency(n); let y = 0; mix(p, s, v, t => { y += (saw(f * t) + saw(f * 1.009 * t) - 2 * y) * .45; return y * (.85 + .15 * Math.sin(t * 38)); }); } };

const STYLES = {
  1: [130, () => {
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of [0, 8, 10]) kick(p + k, 1, .28, 50); for (const k of [3, 6, 12]) { clap(p + k, .55); drum(p + k, .5, 210); } for (const k of [2, 5, 14, 15]) drum(p + k, .4, k === 14 ? 300 : 260); for (let k = 0; k < 16; k += 2) hat(p + k, .09); bass(p, 33, .5, .5); bass(p + 8, c === 3 ? 34 : 33, .4, .5); }
    [[0, 69], [3, 69], [6, 70], [8, 69], [11, 65], [14, 64], [16, 69], [19, 69], [22, 70], [24, 72], [28, 70], [32, 69], [35, 69], [38, 70], [40, 69], [43, 65], [46, 64], [48, 62], [51, 64], [54, 65], [56, 64], [60, 64]].forEach(([p, n]) => lead(p, n, .22, .2, .3, square));
  }],
  2: [128, () => {
    const chords = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]], bassNotes = [33, 29, 36, 31];
    for (let c = 0; c < 4; c++) { const p = c * 16; for (let k = 0; k < 16; k += 4) { kick(p + k, 1, .3, 48); hat(p + k + 2, .22, .09); } clap(p + 4, .5); clap(p + 12, .5); for (const k of [2, 3, 6, 7, 10, 11, 14, 15]) lead(p + k, bassNotes[c], .11, .5, .18); for (const k of [0, 3, 6, 10, 13]) for (const n of chords[c]) lead(p + k, n + 12, .26, .12, .5); }
  }],
  3: [88, () => {
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of c % 2 ? [0, 7, 10] : [0, 3, 10]) kick(p + k, 1, .4, 44); snare(p + 4, .7); snare(p + 12, .7); for (let k = 0; k < 16; k += 2) hat(p + k + (k % 4 ? .25 : 0), .13); if (c === 3) for (const k of [13, 13.5, 14, 14.5, 15]) hat(p + k, .13); const b = [26, 26, 29, 25][c]; bass(p, b + 12, 1.1, .6); bass(p + 10, b + 12, .7, .6); }
    [[0, 74], [2, 77], [4, 81], [7, 80], [10, 77], [16, 74], [18, 77], [20, 81], [23, 82], [26, 81], [32, 77], [34, 81], [36, 84], [39, 82], [42, 81], [48, 73], [50, 76], [52, 79], [56, 76], [60, 73]].forEach(([p, n]) => mix(p, .9, .16, t => (Math.sin(6.2832 * frequency(n) * t) + .35 * Math.sin(12.5664 * frequency(n) * t)) * Math.exp(-t * 4)));
  }],
  4: [124, () => {
    const chords = [[60, 64, 67], [59, 62, 67], [59, 62, 65], [60, 64, 67]], bassNotes = [36, 31, 31, 36];
    for (let c = 0; c < 4; c++) { const p = c * 16; for (const k of [0, 8]) { kick(p + k, .8, .22, 55); bass(p + k, bassNotes[c] + 12 - (k ? 5 : 0), .28, .5); } bass(p + 6, bassNotes[c] + 12, .14, .4); bass(p + 14, bassNotes[c] + 12, .14, .4); snare(p + 4, .4, 220); snare(p + 12, .4, 220); for (let k = 0; k < 16; k++) hat(p + k, k % 4 === 2 ? .15 : .06); for (const k of [3, 4, 7, 11, 12, 15]) accordion(p + k, chords[c], .09, .1); }
    [[0, 76], [2, 79], [3, 76], [4, 72], [6, 74], [7, 76], [8, 79], [10, 77], [12, 76], [14, 74], [16, 74], [18, 77], [19, 74], [20, 71], [22, 72], [23, 74], [24, 77], [26, 76], [28, 74], [30, 71], [32, 74], [34, 77], [35, 74], [36, 71], [38, 72], [39, 74], [40, 79], [42, 77], [44, 74], [46, 71], [48, 72], [50, 76], [52, 79], [54, 84], [56, 79], [58, 76], [60, 72]].forEach(([p, n]) => accordion(p, [n], .17, .22));
  }],
};
onmessage = m => {
  const [bpm, play] = STYLES[m.data]; step = 15 / bpm; d = new Float32Array(Math.round(64 * step * SR)); play();
  let q = 0; for (const x of d) q += x * x; const k = .30 / Math.sqrt(q / d.length); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * k * 1.25) * .8;
  postMessage({ d, sr: SR }, [d.buffer]);
};
