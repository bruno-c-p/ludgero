// Opens the game on a slow computer (processor, network and GPU) and follows what the player sees, from the first paint until the game is playable: the stage or the progress must keep changing, and progress never goes back.
// node tests/blood/loading_screen.mjs [--touch] [--firefox] [--cpu=4] [--gpu=<ms per program, 0 for the real GPU>] [--rate=<KB/s>] [--out=<folder for the timeline, the video and a still of each stage>]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { slowGpu } from './slow_gpu.mjs';
const opt = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v = true] = a.replace(/^--/, '').split('='); return [k, v]; })), CPU = +(opt.cpu ?? 4), GPU = +(opt.gpu ?? 150), RATE = +(opt.rate ?? 4000), STILL = 4000, OUT = opt.out;
const playwright = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), wait = ms => new Promise(r => setTimeout(r, ms));
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
let turn = Promise.resolve();
const server = http.createServer(async (q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end();
  const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'content-length': d.length });
  for (let i = 0; i < d.length; i += 65536) { const c = d.subarray(i, i + 65536); await (turn = turn.then(() => wait(c.length / 1024 / RATE * 1000))); r.write(c); } r.end();
});
await new Promise(r => server.listen(0, '127.0.0.1', r)); if (OUT) fs.mkdirSync(OUT, { recursive: true });
const size = opt.touch ? { width: 844, height: 390 } : { width: 1280, height: 720 }, b = await (opt.firefox ? playwright.firefox.launch() : playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }));
const cx = await b.newContext({ viewport: size, ...(opt.touch ? { hasTouch: true, ...(opt.firefox ? {} : { isMobile: true }) } : {}), ...(OUT ? { recordVideo: { dir: OUT, size } } : {}) }), p = await cx.newPage(), errors = []; p.on('pageerror', x => errors.push(String(x)));
if (GPU) await p.addInitScript(slowGpu, GPU);
await p.addInitScript(() => {
  const seen = () => { const $ = i => document.getElementById(i), shown = i => { const e = $(i); return e?.checkVisibility() ? e.innerText.trim() : ''; }; return [shown('load') || shown('cid'), shown('pct') || shown('cidp'), $('menu')?.classList.contains('on') ? 'menu' : 'logo']; };
  window.SEEN = []; let last = ''; const look = () => { if (window.READY) { SEEN.push([performance.now(), 'READY', '', '']); return; } const s = seen(), k = s.join('|'); if (s[0] && k !== last) { last = k; SEEN.push([performance.now(), ...s]); } requestAnimationFrame(look); }; requestAnimationFrame(look);
});
if (CPU > 1 && !opt.firefox) await (await cx.newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: CPU });
await p.goto(`http://127.0.0.1:${server.address().port}/blood/?mudo&tempos`, { waitUntil: 'commit' });
let problem = '', stage = '', n = 0; const end = Date.now() + 280000, stageOf = s => s.replace(/[\d%·]+.*$/, '').trim();
for (;;) {
  const [ready, now] = await p.evaluate(() => [!!window.READY, window.SEEN?.at(-1)?.[1] || '']).catch(() => [false, '']); if (ready) break; if (Date.now() > end) { problem = 'the game did not open'; break; }
  if (OUT && stageOf(now) !== stage) { stage = stageOf(now); await p.screenshot({ path: path.join(OUT, `stage-${++n}.png`), timeout: 60000 }).catch(() => n--); } await wait(150);
}
await wait(400); if (OUT) await p.screenshot({ path: path.join(OUT, 'ready.png'), timeout: 60000 }).catch(() => {});
const seen = await p.evaluate('SEEN'), times = await p.evaluate('window.TEMPOS?.quando'), paint = await p.evaluate(() => performance.getEntriesByName('first-contentful-paint')[0]?.startTime);
const percent = s => +(/(\d+)%/.exec(s[2] || s[1])?.[1] ?? NaN), gaps = seen.slice(1).map((s, i) => [s[0] - seen[i][0], seen[i]]).sort((x, y) => y[0] - x[0]), back = seen.find((s, i) => i && percent(s) < percent(seen[i - 1])), before = back && seen[seen.indexOf(back) - 1];
const stages = []; for (const s of seen) { const k = `${s[3]} ${stageOf(s[1])}`; if (stages.at(-1)?.[0] !== k) stages.push([k, s[0], percent(s)]); }
for (const [k, t, v] of stages) console.log(`${(t / 1000).toFixed(1).padStart(6)} s  ${String(v || 0).padStart(3)}%  ${k}`);
console.log('longest without a change (s):', gaps.slice(0, 6).map(([g, s]) => `${(g / 1000).toFixed(1)} at "${s[1]} ${s[2]}"`).join(', ')); console.log('milestones (ms):', JSON.stringify(times && Object.fromEntries(Object.entries(times).map(([k, v]) => [k, Math.round(v)]))));
if (OUT) fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({ paint, times, seen }, null, 1));
if (!problem && gaps[0][0] > STILL) problem = `the screen did not change for ${Math.round(gaps[0][0])} ms at "${gaps[0][1][1]}"`;
if (!problem && back) problem = `progress went from ${percent(before)}% back to ${percent(back)}%`;
if (!problem && errors.length) problem = errors[0];
console.log(problem ? 'FAILED' : 'ok', problem, JSON.stringify({ paint: Math.round(paint), ready: Math.round(seen.at(-1)[0]) })); await cx.close(); await b.close(); server.closeAllConnections(); server.close(); process.exit(problem ? 1 : 0);
