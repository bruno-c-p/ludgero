/** One browser launch is one observation. Rounds inside a launch share its luck, so they are reduced to their middle first. */
export const middle = l => { const s = [...l].sort((a, b) => a - b); return (s[s.length - 1 >> 1] + s[s.length >> 1]) / 2; };
export const spread = (l, digits = 2) => `${middle(l).toFixed(digits)} (${Math.min(...l).toFixed(digits)}-${Math.max(...l).toFixed(digits)})`;

/** Two-sided sign test: how likely it is to see launches this lopsided when neither backend is faster. */
export function signTest(ratios) {
  const n = ratios.filter(r => r !== 1).length, low = Math.min(ratios.filter(r => r < 1).length, ratios.filter(r => r > 1).length); let sum = 0, ways = 1;
  for (let k = 0; k <= low; k++) { sum += ways; ways = ways * (n - k) / (k + 1); }
  return Math.min(1, 2 * sum / 2 ** n);
}

export function verdict(launches) {
  return Object.fromEntries(['batch', 'one', 'cpu', 'cpuBatch', 'process'].map(k => {
    const [webgl, webgpu] = ['webgl', 'webgpu'].map(side => launches.map(l => middle(l.times[side].map(r => r[k])))), ratios = launches.map(l => middle(l.times.webgl.map((g, i) => l.times.webgpu[i][k] / g[k]))), p = signTest(ratios);
    return [k, { webgl, webgpu, ratios, p, answer: p < .05 ? `WebGPU ${middle(ratios) < 1 ? 'lower' : 'higher'}, p=${p.toFixed(3)}` : `no clear difference, p=${p.toFixed(3)}` }];
  }));
}
