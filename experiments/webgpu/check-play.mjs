// Plays the WebGPU game that play.mjs serves, and checks that it always ends on something playable. Run build-wgsl.mjs first.
//   node experiments/webgpu/check-play.mjs [--seconds=20] [--size=1280x720] [--compare] [--profile] [--browser=chromium|chrome|firefox] [--headed] [--software] [--save=folder] [--out=folder]
// --profile then drives a little more and lists what takes the time of the page's thread and, on WebGPU, of the GPU.
// --compare also plays the same route on WebGL 2 and prints both. Times mean nothing on a busy or simulated GPU.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, SOFTWARE, launch } from './browser.mjs';
import { PACE } from './play/pace.mjs';
import { servePlay } from './play.mjs';
import { PROFILES } from './shaders/capture.mjs';

const { values: o } = parseArgs({ options: { seconds: { type: 'string', default: '20' }, size: { type: 'string', default: '1280x720' }, compare: { type: 'boolean' }, profile: { type: 'boolean' }, browser: { type: 'string', default: 'chromium' }, headed: { type: 'boolean' }, software: { type: 'boolean' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out/play') }, out: { type: 'string' } } });
const [width, height] = o.size.split('x').map(Number), slow = o.software ? 6 : 1; let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, more); if (!ok) bad++; };
fs.mkdirSync(o.save, { recursive: true });
const site = await servePlay({ out: o.out }), browser = await launch(o.browser, o.software ? SOFTWARE : HARDWARE, !o.headed), firefox = o.browser === 'firefox'; console.log(`${o.browser} ${browser.version()}`);

async function visit(query, { before, touch } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, ...!firefox && { isMobile: !!touch } }), page = await context.newPage(), problems = []; page.on('pageerror', x => problems.push(String(x).slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && /WebGPU stopped/.test(m.text())) console.log('    ', m.text().slice(0, 500)); });
  await page.addInitScript(() => {
    localStorage.gtasl_telemetria = '0'; const real = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const { exports } = await real.apply(WebAssembly, a); const mine = { ...exports, jogo_novo() { window.E = mine; return window.J = exports.jogo_novo(); }, jogo_passo(...a) { window.FRAMES.push(performance.now()); return exports.jogo_passo(...a); } }; return { exports: mine }; };
    window.FRAMES = []; window.N = k => E.jogo_numero(J, k); window.key = (k, on) => E.jogo_tecla(J, k, on);
  });
  await page.addInitScript(() => { const real = GPUDevice.prototype.destroy; GPUDevice.prototype.destroy = function () { if (!window.OLD) console.error('WebGPU stopped by destroy()', new Error().stack.split('\n').slice(2, 5).join(' ')); return real.call(this); }; addEventListener('pagehide', () => { if (!window.OLD && window.RENDER?.backend) console.log('leaving'); }); });
  if (before) await page.addInitScript(before);
  await page.goto(`${site.url}/blood/?mudo&${o.software ? 'software&offscreen&escala=.5&' : ''}${query}`); return { page, problems, close: () => context.close() };
}
const drawn = page => page.waitForFunction('window.RENDER', null, { timeout: 60000 * slow }).then(() => page.evaluate(() => ({ name: RENDER.name, why: RENDER.why })));
const opened = page => page.waitForFunction('window.READY', null, { timeout: 90000 * slow, polling: 200 });
const play = async page => { if (!await page.evaluate("document.body.classList.contains('jogando')")) await page.locator('#play').click(); await page.waitForFunction("document.body.classList.contains('jogando')"); };

/** Fails when the game stops advancing, not when it is slow. */
const there = (page, what) => page.evaluate(async what => (await import('/webgpu/replay/arrival.mjs')).untilReady(what, () => FRAMES.length, N), what);
const getIn = async page => {
  await page.evaluate(() => { E.jogo_vai(J, N(11) + 1.5, N(12), 0, 15); }); await there(page, 'the car');
  // One press. Walking to the door and sitting down takes from 21 frames of the game, when each is slow, to 84 at 60 a second, so the limit
  // counts frames: 25 seconds of the clock were not enough for a simulated GPU at less than one frame a second.
  const from = await page.evaluate('FRAMES.length'), passed = n => page.waitForFunction(n => !N(7) || FRAMES.length >= n, from + n, { timeout: 60000 * slow, polling: 50 }); await page.evaluate(() => key(6, 1)); await passed(3); await page.evaluate(() => key(6, 0)); await passed(240);
  check(!await page.evaluate('N(7)'), 'got into the car', `after ${await page.evaluate('FRAMES.length') - from} frames of the game`); await page.evaluate(() => E.jogo_poe(J, 60, -37, 1.4));
};
/** Drives down the avenue, night falls half way, then it rains, while the page's own loop draws. */
const match = (page, seconds) => page.evaluate(async seconds => {
  const { Pace } = await import('/webgpu/play/pace.mjs');
  const rest = ms => new Promise(r => setTimeout(r, ms)), b = window.RENDER.backend, times = [], late = []; let last = 0, on = true, pipelines = b?.count.pipelines; const start = performance.now(), from = b && { ...b.count }, places = [[N(3), N(4)]];
  if (b) b.mostAhead = 0; const first = FRAMES.length, tick = t => { const frame = last && t - last; last = t; if (b && b.count.pipelines > pipelines) { late.push({ at: Math.round(t - start), made: b.count.pipelines - pipelines, frame: +(frame || 0).toFixed(1) }); pipelines = b.count.pipelines; } if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  let night = false, rain = false, ended = ''; const pace = new Pace(seconds, FRAMES.length, start); key(0, 1);
  for (let k = 0; !(ended = pace.see(FRAMES.length, performance.now())) && window.RENDER.name && !b?.stopped; k++) { E.jogo_olha(J, k % 40 < 20 ? .02 : -.02, 0); if (k % 80 === 79) E.jogo_poe(J, 60, -37, 1.4); const part = (performance.now() - start) / seconds / 1000; if (!night && part > .4) { night = true; E.jogo_tempo(J, -1, 22); } if (!rain && part > .7) { rain = true; E.jogo_tempo(J, 1, -1); } await rest(50); places.push([N(3), N(4)]); }
  key(0, 0); on = false; const played = Math.round((performance.now() - start) / 1000); for (let i = first + 1; i < FRAMES.length; i++) times.push(FRAMES[i] - FRAMES[i - 1]); // what the game drew, not what the screen asked for
  const s = [...times].sort((x, y) => x - y), at = q => +(s[Math.floor(s.length * q)] || 0).toFixed(1);
  return { ended, played, frames: FRAMES.length - first, metres: Math.round(places.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - places[i][0], p[1] - places[i][1]), 0)), p50: at(.5), p95: at(.95), p99: at(.99), long: times.filter(t => t > 50).length, draws: N(1), late, stopped: b?.stopped || '', errors: b?.errors || [], missing: b?.missing.length || 0, ahead: b?.mostAhead, count: b && Object.fromEntries(Object.entries(b.count).map(([k, v]) => [k, v - from[k]])), live: b && b.objects.filter(Boolean).length, holds: b && b.holds(), wasm: Math.round(E.memory.buffer.byteLength / 2 ** 20) };
}, seconds);
/** The picture itself, and on a real GPU also the page with the canvas in it, as the player sees it. */
async function seen(page, name) {
  const { png, ...d } = await page.evaluate(async ms => (await import('/webgpu/play/look.mjs')).look(ms), 60000 * slow); fs.writeFileSync(path.join(o.save, `${name}-drawn.png`), Buffer.from(png.split(',')[1], 'base64'));
  check(d.plausible && (!d.shown || d.shown.size === d.size && !d.shown.off), `${name} drew a picture of the city`, `${d.size}, ${d.colors} colors, the commonest on ${(d.commonest * 100).toFixed(0)}%, brightness ${d.mean} ± ${d.spread}${d.shown ? `, presented with ${d.shown.off} texels off` : ''}`);
  if (!o.software) await page.screenshot({ path: path.join(o.save, `${name}.png`) });
}
async function profile(page) {
  const cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await page.evaluate(() => { E.jogo_tempo(J, 0, 22); E.jogo_poe(J, 60, -37, 1.4); }); await cdp.send('Profiler.start');
  const gpu = page.evaluate(async () => { // one frame in 20, so that asking does not weigh on the rest
    const b = window.RENDER.backend, found = []; if (!b?.device.features.has('timestamp-query')) return null;
    for (let k = 0; k < 15; k++) { await new Promise(r => setTimeout(r, 330)); await new Promise(r => { const flush = b.flush; b.startTiming(); b.flush = function () { const drew = this.shown === false; flush.call(this); if (drew) { delete b.flush; r(); } }; }); found.push(await b.readTiming()); }
    const middle = l => l.sort((x, y) => x - y)[l.length >> 1], total = middle(found.map(f => f.reduce((n, p) => n + p.ms, 0))), names = {}; for (const f of found) for (const p of f) names[p.label] = (names[p.label] || 0) + p.ms / found.length; return { total, passes: Object.entries(names).sort((x, y) => y[1] - x[1]).slice(0, 6) };
  });
  const m = await match(page, 6), { profile: p } = await cdp.send('Profiler.stop'), nodes = new Map(p.nodes.map(n => [n.id, n.callFrame])), self = new Map(); let busy = 0; const g = await gpu;
  p.samples.forEach((id, i) => { const { functionName: f, url } = nodes.get(id), t = p.timeDeltas[i] / 1000 / m.frames; if (f === '(idle)') return; busy += t; const k = `${f || '(anonymous)'} ${/wasm/.test(url) ? 'jogo.wasm' : url.split('/').pop().split('?')[0]}`, key = /wasm/.test(url) ? 'the game itself, jogo.wasm' : k; self.set(key, (self.get(key) || 0) + t); });
  const top = [...self].sort((x, y) => y[1] - x[1]).slice(0, 12); console.log(`     page thread ${busy.toFixed(2)} ms a frame: ${top.map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')}`); if (g) console.log(`     GPU ${g.total.toFixed(2)} ms a frame: ${g.passes.map(([k, v]) => `${k} ${v.toFixed(2)}`).join('; ')}`); return { busy, top, gpu: g };
}
async function memory() {
  if (process.platform !== 'darwin' || o.software || firefox) return null; // the rest is Chromium's own protocol
  const session = await browser.newBrowserCDPSession(), { processInfo } = await session.send('SystemInfo.getProcessInfo'), id = processInfo.find(p => p.type === 'GPU')?.id;
  try { const m = /Footprint: ([\d.]+) (MB|GB)/.exec(execFileSync('footprint', ['-p', String(id)], { encoding: 'utf8' })); return Math.round(m[1] * (m[2] === 'GB' ? 1024 : 1)); } catch { return null; }
}
const report = { machine: os.cpus()[0].model, load: os.loadavg()[0] };

async function whole(name, query) {
  const t = Date.now(), { page, problems, close } = await visit(query); const r = await drawn(page); check(r.name === name, `opens with ${name}`, r.why || ''); await opened(page); const seconds = (Date.now() - t) / 1000, steps = await page.evaluate(() => { const b = RENDER.backend, done = Math.round(performance.now()); return b ? { ...Object.fromEntries(Object.entries(RENDER.marks).map(([k, v]) => [k, Math.round(v)])), open: done, late: b.count.pipelines, prepared: b.pipelines.size - b.count.pipelines, waited: b.count.waited } : { open: done }; }); console.log(`     opening, ms since the page began: ${Object.entries(steps).map(([k, v]) => `${k} ${v}`).join(', ')}`); await play(page); await getIn(page); await page.waitForTimeout(o.software ? 0 : 1500); const parked = await memory();
  const m = await match(page, +o.seconds); if (m.ended === 'stalled') throw new Error(`${name} stalled: no frame in the last ${PACE.still / 1000} s of the match, after ${m.frames} frames`); await seen(page, name); const mb = await memory(); report[name] = { opened: seconds, steps, gpuMemoryAtStart: parked, gpuMemory: mb, ...m };
  check(!m.stopped && !m.errors.length && !m.missing && !problems.length, `plays ${o.seconds} s`, `${m.frames} frames in ${m.played} s, ${m.metres} m${m.stopped || problems[0] ? `. ${m.stopped || problems[0]}` : ''}`); if (!m.stopped) check(m.ended === 'done', `draws at least ${PACE.frames} frames`, m.ended === 'slow' ? `too slow: ${m.frames} frames in ${m.played} s` : m.ended ? '' : 'the page changed during the match'); if (m.ahead !== undefined) check(m.ahead > 0 && m.ahead <= 6, 'the game never runs far ahead of the GPU', `at most ${m.ahead} submits waiting`); check(m.metres > (o.software ? 1 : +o.seconds), 'the player moved', `${m.metres} m`);
  console.log(`     opened in ${seconds.toFixed(1)} s. Frame p50 ${m.p50}, p95 ${m.p95}, p99 ${m.p99} ms, ${m.long} over 50 ms. GPU process ${mb ?? '?'} MB${m.holds ? ` (the game holds ${Object.entries(m.holds).map(([k, v]) => `${k} ${v}`).join(', ')})` : ''}, wasm ${m.wasm} MB${m.late.length ? `. New pipelines during play: ${m.late.map(l => `${l.made} at ${l.at} ms (frame of ${l.frame})`).join(', ')}` : ''}`); if (o.profile && !firefox) report[name].profile = await profile(page); return { page, close };
}
try {
  const { page, close } = await whole('webgpu', 'q=1'); if (bad && await page.evaluate('RENDER.name') !== 'webgpu') throw new Error('this browser did not open WebGPU here. The page above is WebGL 2, and the rest of the check has nothing to test');
  await page.waitForTimeout(1500 * slow); const was = await page.evaluate(() => { const at = { x: N(3), z: N(4), name: RENDER.name, why: RENDER.why }; if (RENDER.backend) { window.OLD = 1; RENDER.backend.device.destroy(); } return at; }); check(was.name === 'webgpu', 'still on WebGPU after the match', was.why);
  await page.waitForFunction('!window.OLD && window.RENDER', null, { timeout: 30000 * slow, polling: 100 }); const next = await drawn(page); check(next.name === 'webgl2' && /device lost/.test(next.why), 'a lost device reopens the page with WebGL 2', next.why);
  await opened(page); await there(page, 'the place after the loss'); const now = await page.evaluate(() => ({ x: N(3), z: N(4), real: !!document.getElementById('tela').getContext('webgl2') })), far = Math.hypot(now.x - was.x, now.z - was.z);
  check(now.real, 'and WebGL 2 really draws it'); check(far < 60, 'in the same place', `${far.toFixed(1)} m away`); await seen(page, 'after-loss'); await close();
  if (o.compare) await (await whole('webgl2', 'q=1&render=webgl')).close();
  {
    const page = await browser.newPage(); await page.goto(`${site.url}/webgpu/blank.html`); const photos = [['/mat/c/00.webp', true, false], ['/blood/rua.webp', false, false], ['/gente/m/n00.webp', false, true]].filter(([f]) => fs.existsSync(path.join(import.meta.dirname, '../../game', f)));
    const r = await page.evaluate(async ([photos, defines]) => (await import('/webgpu/play/compare-squeeze.mjs')).compare(photos, defines), [photos, PROFILES.desktop.defines]); report.squeeze = r;
    if (r.skipped) console.log('skip compression:', r.skipped); else { check(r.found.length >= 6 && r.found.every(f => !f.refused && f.lit && f.off < (f.level ? .05 : .001) && f.worst < (f.level ? 40 : 16)) && !r.errors.length, 'photos squeeze as they do in WebGL (smaller levels start from each driver\'s own mipmaps)', r.errors[0] || r.found.map(f => `${f.url.split('/').pop()} ${f.size} ${f.refused ? 'refused' : `${(f.off * 100).toFixed(2)}% off, worst ${f.worst}`}`).join('; ')); } await page.close();
  }
  for (const [name, query, options, why] of [
    ['no WebGPU in the browser', '', { before: () => { delete Navigator.prototype.gpu; } }, /no WebGPU adapter/], ['no adapter', '', { before: () => { GPU.prototype.requestAdapter = async () => null; } }, /no WebGPU adapter/],
    ['a device that is refused', '', { before: () => { GPUAdapter.prototype.requestDevice = async () => { throw new Error('limit'); }; } }, /limit/], ['a format the GPU cannot paint', '', { before: () => { const f = GPUSupportedFeatures.prototype.has; GPUSupportedFeatures.prototype.has = function (x) { return x !== 'rg11b10ufloat-renderable' && f.call(this, x); }; } }, /rg11b10ufloat/],
    ['a phone', '', { touch: true, before: () => { GPU.prototype.requestAdapter = () => { throw new Error('a phone asked for WebGPU'); }; } }, /phones/], ['the light version', 'leve', {}, /weak devices/],
  ]) { const { page, close } = await visit(query, options), r = await drawn(page); check(r.name === 'webgl2' && why.test(r.why) && await page.evaluate(() => !!document.getElementById('tela').getContext('webgl2')), `${name}: WebGL 2 on the same page`, r.why); await close(); }
} catch (x) { check(false, 'finished', x.stack.slice(0, 900)); } finally { await browser.close(); site.close(); }
fs.writeFileSync(path.join(o.save, 'play.json'), JSON.stringify(report, null, 1)); console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
