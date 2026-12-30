// Draws one real frame of the game with WebGL 2 and WebGPU and compares pictures and times. Run build-wgsl.mjs first.
//   node experiments/webgpu/replay.mjs [--save=folder] [--rounds=6] [--frames=48] [--size=1280x720] [--scene="bairro à noite"] [--profile] [--cpu] [--route] [--backend=file] [--dawn=toggle,toggle] [--software]
// --profile measures each WebGPU pass. --cpu lists the functions that take the JavaScript time of the WebGPU side.
// --route plays a stretch of the game on both at once (walking, driving, night, rain) and compares pictures along the way.
// --backend plays another version of replay/backend.mjs, to compare the two. --dawn turns on Dawn debug toggles, such as disable_robustness, to explain a result: never compare backends with it.
// The game is the one in this checkout. Only the copy of ponte.js that this server hands out is changed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, SOFTWARE, chromium, serve } from './browser.mjs';
import { patchBridge } from './replay/bridge.mjs';
import { PROFILES } from './shaders/capture.mjs';

const HERE = import.meta.dirname, GAME = path.join(HERE, '../../game'), { values: o } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') }, save: { type: 'string', default: path.join(HERE, 'out/replay') }, rounds: { type: 'string', default: '6' }, frames: { type: 'string', default: '48' }, size: { type: 'string', default: '1280x720' }, scene: { type: 'string', default: 'bairro à noite' }, profile: { type: 'boolean' }, cpu: { type: 'boolean' }, route: { type: 'boolean' }, backend: { type: 'string' }, dawn: { type: 'string' }, software: { type: 'boolean' } } });
// the same places as tests/quadros
const SCENES = [{ nome: 'bairro à noite', x: -123.1, z: -429.7, yaw: .88, hora: 22 }, { nome: 'praça de dia', x: 41, z: -28, yaw: 1.4, hora: 15 }, { nome: 'avenida à noite', x: 60, z: -85, yaw: 2, hora: 22 }, { nome: 'praça na chuva', x: 41, z: -28, yaw: 1.4, hora: 15, rain: true }];
const SCENE = SCENES.find(s => s.nome === o.scene); if (!SCENE) throw new Error(`unknown scene. There are: ${SCENES.map(s => s.nome).join(', ')}`);
const [width, height] = o.size.split('x').map(Number), CLOCK = 1767182400000;

const middle = l => { const s = [...l].sort((a, b) => a - b); return (s[s.length - 1 >> 1] + s[s.length >> 1]) / 2; }, at = (l, q) => { const s = [...l].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))]; }, ms = x => x.toFixed(2);

const files = await serve({ '/webgpu/shaders/': path.join(HERE, 'shaders'), '/webgpu/replay/': path.join(HERE, 'replay'), '/webgpu/out/': o.out, '/shaders/': path.join(HERE, 'shaders'), '/': GAME });
const bridge = patchBridge(fs.readFileSync(path.join(GAME, 'blood/ponte.js'), 'utf8'), { defines: PROFILES.desktop.defines, manifest: '/webgpu/out/shaders.json', offscreen: !!o.software });
const browser = await chromium().launch({ channel: 'chromium', args: [...o.software ? SOFTWARE : HARDWARE, ...o.dawn ? ['--enable-unsafe-webgpu', `--enable-dawn-features=${o.dawn}`] : [], ...o.profile ? ['--enable-webgpu-developer-features'] : []] });
try {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 }), problems = [];
  await page.route('**/blood/ponte.js*', r => r.fulfill({ contentType: 'text/javascript', body: bridge })); await page.route('**/sala/', r => r.fulfill({ status: 204 }));
  if (o.backend) await page.route('**/replay/backend.mjs', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(o.backend, 'utf8') }));
  page.on('pageerror', x => problems.push(String(x))); page.on('console', m => { if (m.type() === 'error') problems.push(m.text().slice(0, 900)); });
  await page.addInitScript(now => { const start = performance.now(); Date.now = () => now + Math.round(performance.now() - start); }, CLOCK);
  await page.goto(`${files.url}/blood/?teste&mudo&q=1&escala=1&dobra=0&solta&sem=pilha`); await page.waitForFunction('window.T', null, { timeout: 60000 }).catch(() => { throw new Error(`the game did not start: ${problems.join('\n')}`); });
  const call = (name, ...a) => page.evaluate(async ([name, a]) => (window.SESSION ??= await import('/webgpu/replay/session.mjs'))[name](...a), [name, a]);
  const arrived = await call('arrive', SCENE, o.software ? 12 : 120, o.software ? 400000 : 110000); console.log(`${SCENE.nome}: arrived in ${arrived.frames} frames. ${arrived.draws} draws, ${(arrived.triangles / 1e6).toFixed(2)} M triangles, ${arrived.canvas.join('x')}, Chromium ${browser.version()}, WebGPU ${arrived.adapter}, WebGL ${arrived.webgl.split(' · ')[0]}`);
  const stop = s => { if (s.failures.length || s.lost || s.missing.length || s.errors.length) { console.error(JSON.stringify({ failures: s.failures, lost: s.lost, missing: s.missing, errors: s.errors.slice(0, 8), problems: problems.slice(0, 5) }, null, 1)); return true; } return false; };
  fs.mkdirSync(o.save, { recursive: true }); const report = { scene: SCENE, chromium: browser.version(), machine: `${os.cpus()[0].model}, ${os.release()}`, load: os.loadavg(), arrived };
  if (stop(arrived)) process.exitCode = 1;
  if (arrived.lost) process.exitCode = 1;
  else if (o.route) {
    const { found, ...s } = await call('route'); for (const { worst, ...f } of found) { console.log(`${f.name.padEnd(20)} ${f.metres.toFixed(0).padStart(3)} m, at worst ${(f.off * 100).toFixed(2)}% of pixels off by more than 8/255, mean ${(f.mean * 100).toFixed(2)}%${f.bad ? `, ${f.bad} not finite` : ''}`); for (const k of ['webgl', 'webgpu', 'heat']) fs.writeFileSync(path.join(o.save, `${f.name}-${k}.png`), Buffer.from(worst[k].split(',')[1], 'base64')); }
    if (stop(s)) process.exitCode = 1; if (found.some(f => f.off > .02 || f.bad)) { console.error('the pictures differ by more than 2% of the pixels'); process.exitCode = 1; }
  } else {
    const say = d => `mean ${(d.mean * 100).toFixed(3)}%, ${(d.off * 100).toFixed(2)}% of pixels off by more than 8/255, worst ${(d.worst * 100).toFixed(0)}%${d.bad ? `, ${d.bad} not finite` : ''}`;
    report.recorded = await call('record'); console.log(`recorded ${report.recorded.calls} calls, ${Math.round(report.recorded.bytes / 1000)} kB. While the game ran: ${say(report.recorded.live)}`);
    report.passes = await call('passes'); if (report.passes.mismatch) console.log('passes do not line up', report.passes.mismatch); else for (const p of report.passes) console.log(`  target ${p.slot}${p.layer ? ` layer ${p.layer}` : ''}${p.level ? ` level ${p.level}` : ''} ${p.format} ${p.full}: ${say(p)}`);
    const { pictures, ...s } = await call('screens', o.software ? 3 : 24); report.screens = s; for (const [n, u] of Object.entries(pictures)) fs.writeFileSync(path.join(o.save, `${n}.png`), Buffer.from(u.split(',')[1], 'base64'));
    console.log(`same frame, final picture: ${say(s.result)}. WebGL against itself: ${say(s.noise)}`); if (stop(s)) process.exitCode = 1; if (s.result.off > .02 || s.result.bad) { console.error('the pictures differ by more than 2% of the pixels'); process.exitCode = 1; }
    const system = await browser.newBrowserCDPSession(), processes = async () => (await system.send('SystemInfo.getProcessInfo')).processInfo, gpuTime = async () => (await processes()).find(p => p.type === 'GPU').cpuTime * 1000,
      // processor time of the whole machine, and the part that is ours, in ms
      usage = async () => { const cores = os.cpus().reduce((n, { times: t }) => [n[0] + t.user + t.nice + t.sys + t.irq, n[1] + t.user + t.nice + t.sys + t.irq + t.idle], [0, 0]), own = process.cpuUsage(); return { busy: cores[0], all: cores[1], ours: (await processes()).reduce((n, p) => n + p.cpuTime * 1000, 0) + (own.user + own.system) / 1000 }; },
      sides = { webgl: [], webgpu: [] };
    const from = await usage(); for (let i = 0; i < +o.rounds; i++) for (const side of i % 2 ? ['webgpu', 'webgl'] : ['webgl', 'webgpu']) { const from = await gpuTime(), r = await call('time', side, +o.frames), used = await gpuTime() - from; sides[side].push({ one: middle(r.one), p95: at(r.one, .95), cpu: middle(r.cpu), cpuP95: at(r.cpu, .95), cpuBatch: middle(r.cpuBatch), batch: middle(r.batch), empty: middle(r.empty), process: used / r.frames, count: r.count }); }
    const to = await usage(); report.others = +o.rounds ? +Math.max(0, (to.busy - from.busy - to.ours + from.ours) / (to.all - from.all)).toFixed(2) : null; report.times = sides; const show = (k, f = x => x[k]) => `${k.padEnd(9)}${['webgl', 'webgpu'].map(q => { const l = sides[q].map(f); return `${ms(middle(l))} (${ms(Math.min(...l))}-${ms(Math.max(...l))})`.padEnd(22); }).join('')}`;
    const ratios = sides.webgl.map((g, i) => sides.webgpu[i].batch / g.batch);
    if (+o.rounds) { console.log(`ms per frame, middle of ${o.rounds} rounds (lowest-highest)\n        WebGL                 WebGPU`); for (const k of ['one', 'p95', 'batch', 'cpu', 'cpuBatch', 'process', 'empty']) console.log(show(k)); console.log(`WebGPU time over WebGL, round by round: ${ms(middle(ratios))}, slower in ${ratios.filter(r => r > 1).length} of ${ratios.length}`); console.log('WebGPU per frame:', Object.entries(sides.webgpu.at(-1).count).map(([k, v]) => `${k} ${Math.round(v / (+o.frames * 2) * 10) / 10}`).join(', ')); }
    if (o.profile && (report.profile = await call('profile', +o.frames))) { console.log(`GPU time of the WebGPU frame, ${ms(report.profile.sum)} ms, by how much each pass delays the end`); for (const [k, v] of report.profile.passes) if (v >= .03) console.log(`  ${ms(v)}  ${k}`); }
    if (o.cpu) {
      const cdp = await page.context().newCDPSession(page), frames = 600; await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
      await cdp.send('Profiler.start'); await page.evaluate(async n => { const m = window.MIRROR; for (let i = 0; i < n; i++) { m.play('webgpu'); if (i % 8 === 7) await m.backend.queue.onSubmittedWorkDone(); } }, frames); const { profile } = await cdp.send('Profiler.stop'), self = new Map(), nodes = new Map(profile.nodes.map(n => [n.id, n]));
      profile.samples.forEach((id, i) => { const { functionName: f, url, lineNumber } = nodes.get(id).callFrame; if (f === '(idle)') return; const key = `${f || '(anonymous)'} ${url.split('/').pop()}:${lineNumber + 1}`; self.set(key, (self.get(key) || 0) + profile.timeDeltas[i] / 1000 / frames); });
      report.cpu = [...self].sort((a, b) => b[1] - a[1]); console.log(`Time on the page's thread by function ((program) is the browser's own code), ${ms(report.cpu.reduce((n, [, v]) => n + v, 0))} ms a frame`); for (const [k, v] of report.cpu.slice(0, 24)) console.log(`  ${v.toFixed(3)}  ${k}`);
    }
    fs.writeFileSync(path.join(o.save, 'report.json'), JSON.stringify(report, null, 1)); console.log(`saved in ${o.save}, load average ${os.loadavg()[0].toFixed(1)}`);
  }
} finally { await browser.close(); files.close(); }
