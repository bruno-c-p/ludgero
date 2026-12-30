// --touch opens it as on a phone. --stuck simulates a GPU that never reports a program ready: the game must open anyway.
// Opens the game on a simulated GPU that takes 150 ms per program, one at a time, and has no KHR_parallel_shader_compile, like Firefox on Windows. The page must stay alive while the programs are built.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { slowGpu } from './slow_gpu.mjs';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), BUILD = 150, LONGEST = 2000, TOUCH = process.argv.includes('--touch'), LIGHT = process.argv.includes('--light'), STUCK = process.argv.includes('--stuck');
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }), errors = []; p.on('pageerror', x => errors.push(String(x)));
await p.addInitScript(slowGpu, STUCK ? { build: BUILD, stuck: true } : BUILD); await p.addInitScript(() => {
  const menu = setInterval(() => { if (!document.getElementById('menu')?.classList.contains('on')) return; clearInterval(menu); window.EARLY = STOPPED; }, 5);
  let last = performance.now(); window.LONGEST = 0; window.LONGEST_AT = ''; setInterval(() => { const t = performance.now(); if (t - last > LONGEST) { LONGEST = t - last; LONGEST_AT = document.getElementById('load')?.textContent; } last = t; }, 10);
});
await p.goto(`http://127.0.0.1:${server.address().port}/blood/?mudo${TOUCH ? '&toque' : LIGHT ? '&light=1' : ''}`);
let problem = ''; try { await p.waitForFunction('window.READY', null, { timeout: 120000 }); } catch { problem = 'the game did not open in 120 s'; }
const r = await p.evaluate('({ programs: PROGRAMS, stopped: Math.round(STOPPED), early: Math.round(window.EARLY ?? -1), longest: Math.round(LONGEST), at: LONGEST_AT, ready: Math.round(performance.now()), gpu: window.PLACA?.() })');
if (!problem && r.programs < (TOUCH || LIGHT || STUCK ? 50 : 100)) problem = 'too few programs were built, so the simulation proves nothing';
if (!problem && !/compressão (BC|ASTC)/.test(r.gpu)) problem = 'the texture compressor did not pass its test on this path';
if (!problem && !STUCK && r.early > BUILD) problem = `questions to unfinished programs stopped the page for ${r.early} ms before the menu`;
if (!problem && !STUCK && r.longest > LONGEST) problem = `the page stopped for ${r.longest} ms in a row at "${r.at}"`;
if (!problem && errors.length) problem = errors[0];
console.log(problem ? 'FAILED' : 'ok', problem, JSON.stringify(r)); await b.close(); server.closeAllConnections(); server.close(); process.exit(problem ? 1 : 0);
