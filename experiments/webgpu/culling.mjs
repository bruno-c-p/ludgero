// Culls the city's meshes on the GPU and checks the answer against the engine's own, on the same input. See culling/README.md.
//   node experiments/webgpu/culling.mjs [--place=0,1,2,3] [--engine=jogo.wasm] [--out=folder] [--rounds=6] [--frames=96] [--pictures] [--serve] [--software]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { HARDWARE, SOFTWARE, chromium, serve } from './browser.mjs';
import { buildEngine } from './culling/build.mjs';

const HERE = import.meta.dirname, { values: o } = parseArgs({ options: { place: { type: 'string', default: '0,1,2,3' }, engine: { type: 'string' }, out: { type: 'string', default: path.join(HERE, 'out/culling') }, rounds: { type: 'string', default: '6' }, frames: { type: 'string', default: '96' }, pictures: { type: 'boolean' }, serve: { type: 'boolean' }, software: { type: 'boolean' } } });
const places = o.place.split(','), out = path.resolve(o.out), ms = x => x.toFixed(3), sum = (l, f) => l.reduce((n, x) => n + f(x), 0), spread = l => { const s = [...l].sort((a, b) => a - b); return `${ms((s[s.length - 1 >> 1] + s[s.length >> 1]) / 2)} (${ms(s[0])}-${ms(s.at(-1))})`; };
fs.mkdirSync(out, { recursive: true }); const engine = o.engine ? path.resolve(o.engine) : buildEngine(out);
// one after the other: each capture also times the engine
for (const p of places) execFileSync(process.execPath, [path.join(HERE, 'culling/scene.mjs'), engine, out, p], { stdio: ['ignore', 'inherit', 'inherit'] });

const files = await serve({ '/': HERE, '/culling-out/': out });
if (o.serve) { console.log(`${files.url}/culling/`); await new Promise(() => { }); }
const browser = await chromium().launch({ channel: 'chromium', args: [...o.software ? SOFTWARE : HARDWARE, '--enable-webgpu-developer-features'] }), report = { chromium: browser.version(), machine: os.cpus()[0].model, places: [] }; let failed = false;
try {
  for (const p of places) {
    const page = await browser.newPage(), problems = []; page.on('pageerror', x => problems.push(String(x))); page.on('console', m => { if (m.type() === 'error') problems.push(m.text().slice(0, 600)); }); await page.route('**/favicon.ico', r => r.fulfill({ status: 204 })); await page.goto(`${files.url}/blank.html`);
    const call = (name, ...a) => page.evaluate(async ([name, a]) => (window.SESSION ??= await import('/culling/session.mjs'))[name](...a), [name, a]);
    const scene = await call('open', `/culling-out/${p}`), views = []; for (let i = 0; i < scene.views; i++) views.push(await call('check', i));
    const lost = sum(views, v => v.planes.lost + v.occlusion.lost), extra = sum(views, v => v.planes.extra + v.occlusion.extra), wrong = sum(views, v => v.wrongDraws + v.wrongIndices), holes = sum(views, v => v.holes.opaque.gpu + v.holes.withGlass.gpu), cpuHoles = sum(views, v => v.holes.opaque.cpu + v.holes.withGlass.cpu), unlike = sum(views, v => v.engine.missing + v.engine.replayMissing), unknown = sum(views, v => v.engine.unknown), back = await call('fallback', 0);
    console.log(`${scene.place}: ${scene.leaves} leaves, ${scene.ranges} ranges, ${(scene.triangles / 1e6).toFixed(2)} M triangles on the GPU, ${scene.views} views, ${scene.adapter}`);
    console.log(`  leaves the engine draws and the GPU does not: ${lost}. The opposite: ${extra}. Leaves outside their block: ${scene.outside}. Wrong words in the GPU's lists: ${wrong}`);
    console.log(`  pixels that change with culling: ${holes} on the GPU, ${cpuHoles} on the processor, of ${2 * sum(views, v => v.covered)}. Triangles of the reference that the game's own frames did not draw: ${unlike}. Triangles in those frames that the scene file does not have: ${unknown}`);
    console.log(`  middle view: ${['distance', 'planes', 'occlusion'].map(k => `${k} ${views.map(v => v.seen[k]).sort((a, b) => a - b)[4]}`).join(', ')} leaves; triangles: game ${Math.round(sum(views, v => v.engine.triangles) / views.length)}, GPU ${Math.round(sum(views, v => v.triangles.gpu) / views.length)}, without culling ${Math.round(sum(views, v => v.triangles.distance) / views.length)} (mean)`);
    console.log(`  without WebGPU: WebGL 2 draws the processor's ranges, ${(back.off * 100).toFixed(3)}% of pixels off by more than 8/255. Refusals: ${back.reasons.join('; ')}`);
    const idle = views.filter(v => Math.max(v.planes.extra, v.occlusion.extra) > scene.leaves * .01).length, bad = scene.outside + idle + lost + wrong + holes + unlike + unknown + sum(views, v => v.errors.length) + problems.length + back.error > 0 || views.some(v => !v.covered || !v.seen.occlusion) || back.off > .01 || back.reasons.some(r => !r); if (bad) { failed = true; console.error(JSON.stringify({ problems, viewsThatHardlyCull: idle, views: views.filter(v => v.planes.lost + v.occlusion.lost + v.wrongDraws + v.wrongIndices + v.holes.opaque.gpu + v.holes.withGlass.gpu + v.engine.missing + v.engine.replayMissing + v.engine.unknown || v.errors.length), back }, null, 1)); }
    const times = { cpu: [], gpu: [], cpuPasses: [], gpuPasses: [] }; for (let i = 0; i < +o.rounds; i++) for (const side of i % 2 ? ['gpu', 'cpu'] : ['cpu', 'gpu']) { times[side].push(await call('time', side, +o.frames)); times[`${side}Passes`].push(await call('gpuTime', side)); }
    const about = JSON.parse(fs.readFileSync(path.join(out, `${p}.json`), 'utf8'));
    if (+o.rounds) {
      const of = (l, k) => spread(l.map(x => x[k])), clocks = times.gpuPasses.every(Boolean);
      console.log(`  ms per frame, middle of ${o.rounds} rounds (lowest-highest)    culling on processor      culling on GPU`);
      console.log(`    engine chooses ranges, and hills (Node, by view) ${spread(about.views.map(v => v.decide / 1000)).padEnd(26)}0`); console.log(`    engine builds the occlusion grid                ${spread(about.views.map(v => v.grid / 1000)).padEnd(26)}the same`);
      console.log(`    JavaScript, writes and commands                 ${of(times.cpu, 'script').padEnd(26)}${of(times.gpu, 'script')}`);
      if (clocks) { console.log(`    GPU, culling passes                             ${'0'.padEnd(26)}${of(times.gpuPasses, 'compute')}`); console.log(`    GPU, drawing with a plain material              ${of(times.cpuPasses, 'draw').padEnd(26)}${of(times.gpuPasses, 'draw')}`); }
      console.log(`    whole frame without the engine                  ${of(times.cpu, 'wall').padEnd(26)}${of(times.gpu, 'wall')}`); console.log(`    draw calls ${times.cpu[0].calls.toFixed(0)} (one per range, WebGPU has no multi-draw) / ${times.gpu[0].calls}. Whole engine frame in Node: ${spread(about.views.map(v => v.frame / 1000))}. Pipelines, tables and meshes to the GPU: ${scene.setup.toFixed(0)} ms once`);
    }
    report.places.push({ scene, views, back, times, engine: about.views }); await page.close();
    if (o.pictures) for (const [name, q] of [['jogador-sem-recorte', 'mode=none'], ['jogador-gpu', 'mode=gpu'], ['cima-sem-recorte', 'mode=none&camera=above'], ['cima-gpu', 'mode=gpu&camera=above'], ['jogador-webgl2', 'mode=cpu&webgl']]) { const shot = await browser.newPage({ viewport: { width: 1280, height: 800 } }); await shot.goto(`${files.url}/culling/?place=${p}&view=0&${q}`); await shot.waitForFunction('window.READY', null, { timeout: 60000 }); await shot.screenshot({ path: path.join(out, `${p}-${name}.png`) }); await shot.close(); }
  }
  report.load = os.loadavg(); fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 1)); console.log(`saved in ${out}, load average ${os.loadavg()[0].toFixed(1)}`);
} finally { await browser.close(); files.close(); }
if (failed) process.exitCode = 1;
