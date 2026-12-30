// Where the GPU process keeps its memory, on each backend, through a session: opening, driving, changing size, travelling, resting and,
// on WebGPU, losing the device. Each backend gets its own browser. macOS only, because it reads the system's own ledger (footprint).
//   node experiments/webgpu/check-memory.mjs [--only=webgpu] [--query=...] [--short] [--size=1280x720] [--out=folder] [--save=folder]
// --only takes a list, and webgpu+keepmodules opens WebGPU with ?keepmodules. --short stops after the first drive.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, chromium } from './browser.mjs';
import { servePlay } from './play.mjs';
import { ledger } from './play/ledger.mjs';

const { values: o } = parseArgs({ options: { only: { type: 'string' }, short: { type: 'boolean' }, query: { type: 'string', default: '' }, size: { type: 'string', default: '1280x720' }, out: { type: 'string' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out/memory') } } });
if (process.platform !== 'darwin') throw new Error('this reads the memory ledger of macOS');
const [width, height] = o.size.split('x').map(Number), rest = ms => new Promise(r => setTimeout(r, ms)), MB = { B: 2 ** -20, KB: 2 ** -10, MB: 1, GB: 1024 };
/** Dirty memory of a process by category, in MB, as the system charges it. */
function categories(pid) {
  const text = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), all = {}, m = /Footprint: ([\d.]+) (KB|MB|GB)/.exec(text); let malloc = 0;
  for (const l of text.split('\n')) { const r = /^\s*([\d.]+) (B|KB|MB|GB)\s+[\d.]+ (?:B|KB|MB|GB)\s+[\d.]+ (?:B|KB|MB|GB)\s+\d+\s+(.+?)\s*$/.exec(l); if (!r || r[3] === 'TOTAL') continue; const v = r[1] * MB[r[2]]; if (/^MALLOC/.test(r[3])) malloc += v; else if (v >= 4) all[r[3]] = Math.round(v); }
  return { process: Math.round(m[1] * MB[m[2]]), malloc: Math.round(malloc), ...all };
}
const report = { machine: os.cpus()[0].model, system: os.release(), sides: {} }; fs.mkdirSync(o.save, { recursive: true }); const site = await servePlay({ out: o.out });
for (const side of o.only ? o.only.split(',') : ['webgl2', 'webgpu']) {
  const [kind, ...switches] = side.split('+'), browser = await chromium().launch({ channel: 'chromium', args: HARDWARE }); report.chromium = browser.version();
  try {
    const page = await browser.newPage({ viewport: { width, height } }), system = await browser.newBrowserCDPSession(), moments = report.sides[side] = [], pid = async () => (await system.send('SystemInfo.getProcessInfo')).processInfo.find(p => p.type === 'GPU')?.id;
    const look = async name => { const held = await page.evaluate(() => window.LEDGER?.read()).catch(() => null), c = categories(await pid()); moments.push({ name, held, ...c }); const { process: all, ...parts } = c; console.log(`${side.padEnd(18)} ${name.padEnd(28)} process ${String(all).padStart(4)} MB${held ? `, page holds ${held.total} (${['buffers', 'textures', 'squeezed', 'targets'].filter(k => held[k]).map(k => `${k} ${held[k]}`).join(', ')}), peak ${held.peak} (${Object.entries(held.top).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(', ')}), made ${held.made}, wrote ${held.written}${held.unknown ? `, ${held.unknown} UNKNOWN FORMATS` : ''}` : ''}\n${' '.repeat(48)}${Object.entries(parts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}`); };
    await page.goto(`${site.url}/webgpu/blank.html`); await rest(1500); await look('blank page');
    await page.addInitScript(ledger); await page.addInitScript(() => { localStorage.gtasl_telemetria = '0'; const real = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const { exports } = await real.apply(WebAssembly, a); return { exports: { ...exports, jogo_novo() { window.E = exports; return window.J = exports.jogo_novo(); } } }; }; window.N = k => E.jogo_numero(J, k); });
    const opened = () => page.waitForFunction('window.READY', null, { timeout: 90000, polling: 200 }), there = () => page.waitForFunction('N(0)===1', null, { timeout: 30000, polling: 100 });
    await page.goto(`${site.url}/blood/?mudo&q=1${kind === 'webgl2' ? '&render=webgl' : ''}${switches.map(s => `&${s}`).join('')}${o.query}`); await opened(); const name = await page.evaluate('RENDER.name'); if (name !== kind) throw new Error(`opened with ${name}: ${await page.evaluate('RENDER.why')}`); await look('just opened'); await rest(6000); await look('6 s later, in the menu');
    const heap = await page.context().newCDPSession(page), collect = async () => { for (let k = 0; k < 3; k++) { await heap.send('HeapProfiler.collectGarbage'); await rest(700); } await rest(2000); }; await collect(); await look('after collecting garbage');
    await page.locator('#play').click(); await page.waitForFunction("document.body.classList.contains('jogando')"); const go = async (x, z, hour = 15) => { await page.evaluate(a => E.jogo_vai(J, ...a), [x, z, 1, hour]); await rest(300); await there(); await rest(2500); };
    await go(60, -85); await look('on the avenue'); await go(60, -85, 22); await look('the same at night'); if (o.short) continue;
    for (const [x, z] of [[-123, -430], [900, 700], [-1500, 1200], [60, -85]]) await go(x, z, 22); await look('four trips and back');
    for (let k = 0; k < 8; k++) { await page.setViewportSize({ width: k % 2 ? width : width + 160, height: k % 2 ? height : height + 90 }); await rest(500); } await rest(1500); await look('eight changes of size');
    await rest(12000); await look('12 s later');
    if (kind === 'webgpu') {
      await page.evaluate(() => { window.OLD = 1; RENDER.backend.device.destroy(); }); await rest(700); await look('device just lost'); await page.waitForFunction('!window.OLD && window.RENDER', null, { timeout: 30000, polling: 100 }); await opened(); await rest(8000); await look(`reopened with ${await page.evaluate('RENDER.name')}`);
    }
    await page.goto('about:blank'); await rest(6000); await look('page closed');
  } finally { await browser.close(); }
}
site.close(); fs.writeFileSync(path.join(o.save, 'memory.json'), JSON.stringify(report, null, 1));
