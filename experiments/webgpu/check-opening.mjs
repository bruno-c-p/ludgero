// What the GPU process holds while the game opens, against what the page asked for and what the GPU has not finished yet. Every opening gets
// its own browser, and the order of the sides turns around every round. macOS only: the peak is the one the system keeps for the process.
//   node experiments/webgpu/check-opening.mjs [--rounds=4] [--sides=webgl2,webgpu,webgpu+inflight=32] [--size=1280x720] [--out=folder] [--save=folder]
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { HARDWARE, chromium } from './browser.mjs';
import { servePlay } from './play.mjs';
import { ledger } from './play/ledger.mjs';

const { values: o } = parseArgs({ options: { rounds: { type: 'string', default: '4' }, sides: { type: 'string', default: 'webgl2,webgpu,webgpu+inflight=32' }, size: { type: 'string', default: '1280x720' }, out: { type: 'string' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out/opening') } } });
if (process.platform !== 'darwin') throw new Error('this reads the memory ledger of macOS');
const [width, height] = o.size.split('x').map(Number), sides = o.sides.split(','), run = promisify(execFile), rest = ms => new Promise(r => setTimeout(r, ms)), UNIT = { B: 2 ** -20, KB: 2 ** -10, MB: 1, GB: 1024 };
const KINDS = { 'IOAccelerator (graphics)': 'graphics', 'Owned physical footprint (unmapped) (graphics)': 'owned', IOSurface: 'surfaces', 'untagged (VM_ALLOCATE)': 'untagged' };
async function footprint(pid) {
  const { stdout } = await run('footprint', ['-p', String(pid)]), size = m => m && Math.round(m[1] * UNIT[m[2]]), out = { process: size(/phys_footprint: ([\d.]+) (\w+)/.exec(stdout)), peak: size(/phys_footprint_peak: ([\d.]+) (\w+)/.exec(stdout)) };
  for (const l of stdout.split('\n')) { const m = /^\s*([\d.]+) (B|KB|MB|GB)\s+[\d.]+ \w+\s+[\d.]+ \w+\s+\d+\s+(.+?)\s*$/.exec(l); if (m && KINDS[m[3]]) out[KINDS[m[3]]] = Math.round(m[1] * UNIT[m[2]]); } return out;
}
async function opening(side) {
  const [kind, ...switches] = side.split('+'), browser = await chromium().launch({ channel: 'chromium', args: HARDWARE });
  try {
    const page = await browser.newPage({ viewport: { width, height } }), system = await browser.newBrowserCDPSession(); await page.goto(`${site.url}/webgpu/blank.html`); await rest(1000);
    const pid = (await system.send('SystemInfo.getProcessInfo')).processInfo.find(p => p.type === 'GPU').id, blank = await footprint(pid), series = []; let over = false;
    await page.addInitScript(ledger); await page.addInitScript(() => { localStorage.gtasl_telemetria = '0'; });
    const start = Date.now(), load = os.loadavg()[0], watch = (async () => { while (!over) { const at = Date.now() - start, [f, held] = await Promise.all([footprint(pid), page.evaluate(() => window.LEDGER?.read()).catch(() => null)]); series.push({ at, ...f, held }); await rest(100); } })();
    await page.goto(`${site.url}/blood/?mudo&q=1${kind === 'webgl2' ? '&render=webgl' : ''}${switches.map(s => `&${s}`).join('')}`); await page.waitForFunction('window.READY', null, { timeout: 120000, polling: 100 }); const opened = Date.now() - start, { name, inflight } = await page.evaluate(() => ({ name: RENDER.name, inflight: RENDER.backend?.mostInFlight }));
    if (name !== kind) throw new Error(`opened with ${name}`); await rest(6000); over = true; await watch; const last = series.at(-1), top = series.reduce((a, b) => b.process > a.process ? b : a), most = k => Math.max(...series.map(s => s.held?.waiting?.[k] || 0));
    return { side, load, blank: blank.process, opened, peak: last.peak, later: last.process, page: last.held.peak, top, most: { copies: most('copies'), images: most('images'), written: most('written') }, inflight: inflight && Math.round(inflight / 2 ** 20), series };
  } finally { await browser.close(); }
}
const site = await servePlay({ out: o.out }), all = []; fs.mkdirSync(o.save, { recursive: true });
for (let r = 0; r < +o.rounds; r++) for (const side of r % 2 ? sides.toReversed() : sides) {
  const x = await opening(side); all.push({ round: r, ...x }); fs.writeFileSync(path.join(o.save, 'opening.json'), JSON.stringify(all));
  console.log(`${r + 1} ${side.padEnd(20)} peak ${x.peak} MB, 6 s after opening ${x.later}, page's own peak ${x.page}; opened in ${(x.opened / 1000).toFixed(1)} s, load ${x.load.toFixed(1)}\n    highest sample at ${(x.top.at / 1000).toFixed(1)} s: ${x.top.process} (graphics ${x.top.graphics || 0}, owned ${x.top.owned || 0}, surfaces ${x.top.surfaces || 0}, untagged ${x.top.untagged || 0}), page holds ${x.top.held?.total}. Not finished by the GPU, at most: copies ${x.most.copies}, photos ${x.most.images}, writes ${x.most.written}`);
}
site.close(); const middle = v => { const s = v.toSorted((a, b) => a - b), n = s.length; return (s[n - 1 >> 1] + s[n >> 1]) / 2; }, of = side => all.filter(x => x.side === side), base = of(sides[0]);
for (const side of sides) { const mine = of(side), gap = mine.map(x => x.peak - base.find(b => b.round === x.round).peak); console.log(`${side.padEnd(20)} median peak ${middle(mine.map(x => x.peak))} MB, later ${middle(mine.map(x => x.later))}, opened in ${(middle(mine.map(x => x.opened)) / 1000).toFixed(1)} s${side === sides[0] ? '' : `; against ${sides[0]}, pair by pair: ${gap.map(g => (g > 0 ? '+' : '') + g).join(', ')}`}`); }
