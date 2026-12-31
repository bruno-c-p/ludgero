// Times the startup of the game in a real, unautomated browser. The page reports its own times to this local server, so nothing reaches the public telemetry.
// node tests/startup/measure.mjs --browser=<executable> [--kind=firefox|chrome] [--runs=cold,warm] [--timeout=<s>] [--query=<extra>] [--rate=<KB/s for the whole page>] [--angle=<ANGLE backend of chrome>] [--prefs=<JSON of Firefox prefs>] [--game=<folder>] [--hide=<WebGL extension>] [--options=<JSON of saved game options>] [--after=<s to keep watching once ready>] [--play: enters the game and walks] [--out=<file.json>] [--headed]
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), OPTIONS = process.argv.slice(2);
const opt = Object.fromEntries(OPTIONS.map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.length ? v.join('=') : true]; }));
const ROOT = path.resolve(opt.game || path.join(HERE, '../../game')), kind = opt.kind || 'firefox', limit = (+opt.timeout || 420) * 1000, rate = +opt.rate || 0, wait = ms => new Promise(r => setTimeout(r, ms));
if (!opt.browser) { console.error('missing --browser=<executable>'); process.exit(2); }
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const probe = fs.readFileSync(path.join(HERE, 'probe.js'), 'utf8');

let requests = 0, bytes = 0, last = null, turn = Promise.resolve(); const encoded = new Map();
const server = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html');
  if (u === '/report') { let b = ''; for await (const c of q) b += c; last = JSON.parse(b); return r.end(); }
  const f = path.join(ROOT, u); requests++;
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  let d = fs.readFileSync(f); if (u === '/blood/index.html') d = Buffer.from(d.toString().replace('<head>', `<head><script>${probe}</script>`));
  const zstd = opt.encode && /\.(html|js|css|json|wasm|webmanifest)$/.test(f) && /\bzstd\b/.test(String(q.headers['accept-encoding'])); if (zstd) { const k = f + d.length; d = encoded.get(k) || encoded.set(k, zlib.zstdCompressSync(d, { params: { [zlib.constants.ZSTD_c_compressionLevel]: 3 } })).get(k); }
  r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream', 'content-length': d.length, ...(zstd ? { 'content-encoding': 'zstd' } : {}), 'cache-control': /\?v=/.test(q.url) && !/\.(js|css)$/.test(u) ? 'max-age=31536000, immutable' : 'no-cache' }); bytes += d.length;
  if (!rate) return r.end(d);
  for (let i = 0; i < d.length; i += 16384) { const c = d.subarray(i, i + 16384); await (turn = turn.then(() => wait(c.length / 1024 / rate * 1000))); r.write(c); }
  r.end();
}).listen(0, '127.0.0.1');
await new Promise(ok => server.on('listening', ok));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-startup-')), url = `http://127.0.0.1:${server.address().port}/blood/?tempos&mudo${opt.query ? '&' + opt.query : ''}#after=${+opt.after || 0}${opt.play ? '&play=1' : ''}${opt.options ? '&options=' + encodeURIComponent(opt.options) : ''}${opt.hide ? '&hide=' + opt.hide : ''}`;
if (kind === 'firefox') fs.writeFileSync(path.join(profile, 'user.js'), Object.entries({
  'browser.shell.checkDefaultBrowser': false, 'browser.aboutwelcome.enabled': false, 'datareporting.policy.dataSubmissionEnabled': false, 'toolkit.telemetry.enabled': false, 'app.update.enabled': false, 'browser.sessionstore.resume_from_crash': false,
  ...(opt.prefs ? JSON.parse(opt.prefs) : {}),
}).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));
const args = kind === 'firefox' ? ['-wait-for-browser', '-no-remote', '-profile', profile, ...(opt.headed ? [] : ['-headless']), '-width', '1366', '-height', '768', url]
  : [`--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--ignore-gpu-blocklist', '--window-size=1366,768', ...(opt.headed ? [] : ['--headless=new']), ...(opt.angle ? ['--use-angle=' + opt.angle] : process.platform === 'darwin' ? ['--use-angle=metal'] : []), url];
const stop = async p => { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/t', '/f']); else { try { process.kill(-p.pid, 'SIGTERM'); } catch { } await wait(1500); try { process.kill(-p.pid, 'SIGKILL'); } catch { } } await wait(1500); };

const all = [];
for (const run of String(opt.runs || 'cold,warm').split(',')) {
  requests = bytes = 0; last = null; const t = Date.now(), p = spawn(opt.browser, args, { detached: process.platform !== 'win32', stdio: 'ignore' }); let shown = '';
  while (Date.now() - t < limit && !last?.done && !/^(Não|Teu|A placa|O jogo parou)/.test(last?.text || '')) { await wait(250); const s = last && `${last.text} | phase ${last.phase}`; if (s && s !== shown) { shown = s; console.log(`  ${run} ${((Date.now() - t) / 1000).toFixed(1)} s: ${s}`); } }
  await stop(p); const r = { run, kind, wall: Date.now() - t, timedOut: !last?.done, requests, megabytes: +(bytes / 1e6).toFixed(1), load: os.loadavg()[0], ...last }; all.push(r);
  console.log(`${run}: ${r.timedOut ? 'NOT READY' : 'ready'} at ${((r.ready || r.now) / 1000 || 0).toFixed(1)} s | ${requests} requests, ${r.megabytes} MB | ${r.gpu}`);
  if (r.bench) for (const c of r.bench.cenas) console.log('  scene:', c.join(' | '));
  console.log('  stages (s):', JSON.stringify(Object.fromEntries(Object.entries(r.stages || {}).map(([k, v]) => [k, +(v / 1000).toFixed(2)]))));
  console.log('  time blocked per GL call (ms, count, worst):'); for (const [k, v] of Object.entries(r.calls || {}).sort((a, b) => b[1][0] - a[1][0]).slice(0, 12)) console.log('   ', k, v.map(x => Math.round(x)).join(' / '));
  console.log('  screen (s):', (r.phases || []).map(([t, x]) => (t / 1000).toFixed(1) + ' ' + x).join(' > '));
  if (r.played) { const l = r.frozen || [], sum = l.reduce((a, x) => a + x[1], 0); console.log(`  image while playing, ${((r.now - r.played) / 1000).toFixed(0)} s: stood still ${l.length} times over 150 ms, ${(sum / 1000).toFixed(1)} s in all, over 500 ms ${l.filter(x => x[1] > 500).length} times, longest ${Math.max(0, ...l.map(x => x[1]))} ms | programs ${r.programs?.length}`); }
  // The texture compressor builds and tests the first three programs of the page. Every address with /telemetria/ stays on this server
  const [first, , , game] = r.programs || [], sent = (r.files || []).find(f => f[0] === '/telemetria/eventos'); if (game) console.log(`  compressor test: ${Math.round(first.at)} to ${Math.round(game.at)} ms, blocked ${Math.round(r.programs.slice(0, 3).reduce((a, x) => a + x.ms, 0))} ms | first telemetry request: ${sent ? sent[1] + ' ms' : 'none'}`);
  console.log('  slowest programs (ms):', (r.programs || []).map(x => Math.round(x.ms)).sort((a, b) => b - a).slice(0, 12).join(' '), '| count', r.programs?.length); for (const [name, l] of [['before', (r.stalls || []).filter(x => x[0] < r.ready)], ['after', (r.stalls || []).filter(x => x[0] >= r.ready)]]) console.log(`  stalls ${name} ready: ${l.length}, ${(l.reduce((a, x) => a + x[1], 0) / 1000).toFixed(1)} s, longest (start+ms):`, l.sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x.map(Math.round).join('+')).join(' '));
}
if (opt.out) fs.writeFileSync(opt.out, JSON.stringify(all, null, 1));
server.closeAllConnections(); server.close(); try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch (x) { console.warn('profile left behind:', x.message); }
process.exit(all.some(r => r.timedOut) ? 1 : 0);
