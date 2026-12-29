// Processor time per frame of two builds, without the GPU. Both run in one process and take turns frame by frame, so they see the same machine noise.
// Pass the same file twice to see that noise. node provas/desenho/frame_times.mjs <square|avenue|night|drive> <before.wasm> <after.wasm> [frames]
const [, , scene, before, after, frames = 700] = process.argv, games = [], times = [[], []];
const SCENES = { square: g => g.vai(41, -28, 1.4, 15), avenue: g => g.vai(60, -85, 2, 15), night: g => g.vai(60, -85, 2, 22), drive: g => { g.vai(g.n(11) + 1.5, g.n(12), 2, 15); g.e.jogo_carro(g.j); g.e.jogo_tecla(g.j, 0, 1); } };
for (const file of [before, after]) {
  process.env.LUDGERO_WASM = file; const { abreJogo } = await import(`../../tests/propriedades/base.mjs?${games.length}`), g = abreJogo({ celular: 0 });
  g.e.jogo_qualidade(g.j, 2); g.e.jogo_estado(g.j, 1); g.passo(); SCENES[scene](g); games.push(g);
}
const step = g => { g.e.jogo_perdoa(g.j); const t = performance.now(); g.passo(1 / 60); return performance.now() - t; };
for (let i = 0; i < 300; i++) games.forEach(step);
for (let i = 0; i < +frames; i++) for (const k of i % 2 ? [1, 0] : [0, 1]) times[k].push(step(games[k]));
const median = l => l.toSorted((a, b) => a - b)[l.length >> 1];
console.log(JSON.stringify({ scene, p50us: times.map(l => Math.round(median(l) * 1000)), pairedGainPercent: +median(times[0].map((t, i) => (1 - times[1][i] / t) * 100)).toFixed(1), heapMB: games.map(g => +(g.e.memory.buffer.byteLength / 1048576).toFixed(1)), sameState: [1, 2, 3, 4, 14, 18].every(k => games[0].n(k) === games[1].n(k)) }));
