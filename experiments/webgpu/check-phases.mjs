// Where the time of an opening goes, stage by stage, on WebGPU and on WebGL 2 in the same browser. Every opening gets its own browser, and the
// order turns around every round. The WebGL 2 side is the game's own code, served from this machine, so downloads cost next to nothing.
// The result is about this machine and says nothing of another one. Only a pair whose two openings found the machine quiet counts. The others are printed as a hint.
//   node experiments/webgpu/check-phases.mjs [--browser=firefox] [--rounds=3] [--sides=webgl2,webgpu] [--quiet=60] [--out=folder] [--save=folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, launch } from './browser.mjs';
import { servePlay } from './play.mjs';

const { values: o } = parseArgs({ options: { browser: { type: 'string', default: 'firefox' }, rounds: { type: 'string', default: '3' }, sides: { type: 'string', default: 'webgl2,webgpu' }, quiet: { type: 'string', default: '60' }, out: { type: 'string' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out/phases') } } });
const sides = o.sides.split(','), rest = ms => new Promise(r => setTimeout(r, ms)), cpu = () => os.cpus().reduce((a, { times: t }) => ({ idle: a.idle + t.idle, all: a.all + t.user + t.nice + t.sys + t.irq + t.idle }), { idle: 0, all: 0 });
async function idle(ms) { const a = cpu(); await rest(ms); const b = cpu(); return Math.round(100 * (b.idle - a.idle) / (b.all - a.all)); }

/** Runs in the page before the game. Counts what each stage did, and how long the browser takes to say that the GPU is done. */
function probe() {
  localStorage.gtasl_telemetria = '0'; const S = window.PROBE = { frames: 0, gap: 0, stuck: 0, gl: 0, texts: [], step: 0, steps: 0, calls: {}, answers: [], stages: [] }, now = () => performance.now();
  const time = (P, name, label = name) => { const real = P?.[name]; if (!real) return; P[name] = function (...a) { const t = now(); try { return real.apply(this, a); } finally { const c = S.calls[label] ||= [0, 0], ms = now() - t; c[0]++; c[1] += ms; S.gl += ms; } }; };
  if (window.GPUQueue) {
    const done = GPUQueue.prototype.onSubmittedWorkDone; GPUQueue.prototype.onSubmittedWorkDone = function () { const t = now(), p = done.call(this); p.then(() => { S.answers.push(now() - t); }, () => {}); return p; };
    for (const n of ['submit', 'writeBuffer', 'writeTexture', 'copyExternalImageToTexture']) time(GPUQueue.prototype, n); for (const n of ['createTexture', 'createBuffer', 'createBindGroup', 'createRenderPipeline', 'createShaderModule']) time(GPUDevice.prototype, n); time(GPUCommandEncoder.prototype, 'finish');
  }
  const G = WebGL2RenderingContext.prototype, fence = G.fenceSync, ask = G.getSyncParameter, asked = new WeakMap();
  G.fenceSync = function (...a) { const s = fence.apply(this, a); if (s) asked.set(s, now()); return s; }; G.getSyncParameter = function (s, k) { const r = ask.call(this, s, k); if (r === this.SIGNALED && asked.has(s)) { S.answers.push(now() - asked.get(s)); asked.delete(s); } return r; };
  if (/render=webgl/.test(location.search)) for (const n of Object.getOwnPropertyNames(G)) { const d = Object.getOwnPropertyDescriptor(G, n); if (typeof d.value === 'function' && d.writable) time(G, n); }
  const real = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const { exports } = await real.apply(WebAssembly, a); return { exports: { ...exports, jogo_passo(...a) { const t = now(); try { return exports.jogo_passo(...a); } finally { S.steps++; S.step += now() - t; } } } }; };
  const snap = name => ({ name, at: now(), frames: S.frames, stuck: S.stuck, gap: S.gap, gl: S.gl, steps: S.steps, step: S.step, answers: S.answers.length, files: performance.getEntriesByType('resource').length, calls: structuredClone(S.calls) });
  const look = () => { const text = document.getElementById('load')?.textContent || '', name = window.READY ? 'open' : text.replace(/ ·.*|\d+/g, '').trim(); if (name && name !== S.stages.at(-1)?.name) { S.stages.push(snap(name)); S.gap = 0; } if (!window.READY && text !== S.texts.at(-1)?.[1] && S.texts.length < 2000) S.texts.push([now(), text]); };
  // a pause of the page longer than 50 ms, in full
  let last = now(); const beat = () => { const t = now(), gap = t - last; last = t; S.frames++; S.gap = Math.max(S.gap, gap); if (gap > 50) S.stuck += gap; look(); if (!window.READY) requestAnimationFrame(beat); }; requestAnimationFrame(beat);
}
const middle = v => { const s = v.toSorted((a, b) => a - b), n = s.length; return n ? (s[n - 1 >> 1] + s[n >> 1]) / 2 : 0; };
async function opening(side) {
  const [kind, ...switches] = side.split('+'), before = await idle(2500), load = os.loadavg()[0], browser = await launch(o.browser, HARDWARE, o.browser !== 'firefox');
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }); await page.addInitScript(probe); await page.goto(`${site.url}/blood/?mudo&q=1${kind === 'webgl2' ? '&render=webgl' : ''}${switches.map(s => `&${s}`).join('')}`);
    await page.waitForFunction('window.READY && PROBE.stages.at(-1)?.name === "open"', null, { timeout: 180000, polling: 200 }); const r = await page.evaluate(() => ({ name: RENDER.name, why: RENDER.why, marks: RENDER.marks, ...PROBE })); if (r.name !== kind) throw new Error(`opened with ${r.name}: ${r.why}`);
    // how long an answer takes when the GPU has nothing else to do is the browser's own delay
    const alone = kind === 'webgpu' ? await page.evaluate(async () => { const { device } = RENDER.backend, out = []; for (let i = 0; i < 12; i++) { const t = performance.now(); device.queue.submit([device.createCommandEncoder().finish()]); await device.queue.onSubmittedWorkDone(); out.push(performance.now() - t); await new Promise(r => setTimeout(r, 37)); } return out; }) : null;
    return { side, idle: before, load, loadAfter: os.loadavg()[0], machine: os.cpus()[0].model, version: browser.version(), alone, ...r };
  } finally { await browser.close(); }
}
const site = await servePlay({ out: o.out }), all = []; console.log(`${os.cpus()[0].model}, ${os.type()} ${os.release()}`); fs.mkdirSync(o.save, { recursive: true }); const seconds = ms => (ms / 1000).toFixed(1);
for (let r = 0; r < +o.rounds; r++) for (const side of r % 2 ? sides.toReversed() : sides) {
  const x = await opening(side); all.push({ round: r, ...x }); fs.writeFileSync(path.join(o.save, `${o.browser}.json`), JSON.stringify(all));
  console.log(`${r + 1} ${o.browser} ${x.version} ${side}: opened in ${seconds(x.stages.at(-1).at)} s, ${x.idle}% of the CPU idle and load ${x.load.toFixed(1)} before${x.idle >= +o.quiet ? '' : ' (busy)'}; GPU answers: ${x.answers.length}, median ${middle(x.answers).toFixed(0)} ms${x.alone ? `, alone ${middle(x.alone).toFixed(0)} ms` : ''}${x.marks?.pipelines ? `; pipelines at ${seconds(x.marks.pipelines)} s` : ''}`);
  for (const [i, s] of x.stages.slice(0, -1).entries()) {
    const e = x.stages[i + 1], calls = Object.entries(e.calls).map(([k, [n, ms]]) => [k, n - (s.calls[k]?.[0] || 0), ms - (s.calls[k]?.[1] || 0)]).filter(c => c[2] > 50).sort((a, b) => b[2] - a[2]).slice(0, 4);
    console.log(`    ${s.name.padEnd(30)} ${seconds(e.at - s.at).padStart(5)} s, ${e.frames - s.frames} frames, ${e.steps - s.steps} steps taking ${seconds(e.step - s.step)} s, ${seconds(e.gl - s.gl)} s in GPU calls, pauses ${seconds(e.stuck - s.stuck)} s, the longest ${seconds(e.gap)} s, ${e.answers - s.answers} answers of ${middle(x.answers.slice(s.answers, e.answers)).toFixed(0)} ms, ${e.files - s.files} files${calls.length ? `; ${calls.map(([k, n, ms]) => `${k} ${n}x ${seconds(ms)} s`).join(', ')}` : ''}`);
  }
}
site.close(); const at = (side, round) => all.find(x => x.side === side && x.round === round), quiet = x => x.idle >= +o.quiet;
for (const side of sides.slice(1)) { const pairs = [...Array(+o.rounds).keys()].map(r => [at(sides[0], r), at(side, r)]), good = pairs.filter(p => p.every(quiet)), show = ps => ps.map(([a, b]) => `${seconds(a.stages.at(-1).at)} against ${seconds(b.stages.at(-1).at)} s`).join('; '); console.log(`${sides[0]} against ${side}: ${good.length} of ${pairs.length} pairs found the machine quiet. ${good.length ? `They count: ${show(good)}` : `Nothing counts. As a hint: ${show(pairs)}`}`); }
