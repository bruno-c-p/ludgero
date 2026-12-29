// The opening must not freeze the page while the graphics driver compiles. Every program takes COST ms here, four at a time, as with an empty shader cache on Windows.
// A watchdog outside the page measures how long the page stays silent. RAIZ=<folder> tests another copy of game/, --serial a browser without KHR_parallel_shader_compile.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), COST = 300, SILENCE = 5000;
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });

// Any question about a program that is still compiling waits for it, as in the browser. Only COMPLETION_STATUS_KHR answers at once.
const slowDriver = ([cost, parallel]) => {
  const G = WebGL2RenderingContext.prototype, ready = new WeakMap(), lanes = [0, 0, 0, 0], S = window.SLOW = { programs: 0, waits: 0, waited: 0, worst: 0, run: 0, steps: [] }, DONE = 0x91B1; let last = 0;
  const hold = p => { const left = (ready.get(p) || 0) - performance.now(); if (left <= 0) return; S.waits++; S.waited += left; const end = performance.now() + left; while (performance.now() < end); };
  const before = (name, f) => { const o = G[name]; G[name] = function (...a) { f(...a); return o.apply(this, a); }; };
  before('linkProgram', p => { S.programs++; const k = lanes.indexOf(Math.min(...lanes)); ready.set(p, lanes[k] = Math.max(performance.now(), lanes[k]) + cost); last = Math.max(...lanes); });
  before('getUniformLocation', hold); before('useProgram', p => p && hold(p));
  const ask = G.getProgramParameter; G.getProgramParameter = function (p, k) { if (k === DONE) return !(ready.get(p) > performance.now()) && ask.call(this, p, k); hold(p); return ask.call(this, p, k); };
  const fence = G.fenceSync; G.fenceSync = function (...a) { const s = fence.apply(this, a); if (s) ready.set(s, last); return s; };
  const sync = G.getSyncParameter; G.getSyncParameter = function (s, k) { return !parallel && ready.get(s) > performance.now() ? this.UNSIGNALED : sync.call(this, s, k); };
  const ext = G.getExtension; G.getExtension = function (n) { return n === 'KHR_parallel_shader_compile' && !parallel ? null : ext.call(this, n); };
  const look = () => { const s = document.getElementById('pct')?.textContent; if (s && S.steps.at(-1) !== s) S.steps.push(s); if (!window.READY) setTimeout(look, 20); }; look();
};

async function opens(name, parallel, limit) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errors = []; p.on('pageerror', x => errors.push(String(x))); await p.addInitScript(slowDriver, [COST, parallel]);
  const cdp = await p.context().newCDPSession(p), start = Date.now(); let over = false, silence = 0, at = 0;
  const dog = (async () => { while (!over) { const t = Date.now(); await cdp.send('Runtime.evaluate', { expression: '1' }).catch(() => { }); if (Date.now() - t > silence) { silence = Date.now() - t; at = t - start; } await new Promise(r => setTimeout(r, 50)); } })();
  await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?mudo&escala=.3`, { waitUntil: 'commit' });
  const ready = await p.waitForFunction('window.READY', null, { polling: 200, timeout: 60000 }).then(() => true, () => false); over = true; await dog;
  const s = await p.evaluate('SLOW'), v = s.steps.map(x => parseInt(x)), falls = v.flatMap((x, i) => x < v[i - 1] ? [[v[i - 1], x]] : []), back = falls.filter(f => f[0] <= 10); await p.close();
  const bad = [!ready && 'did not open in 60 s', silence > SILENCE && `page silent for ${silence} ms`, s.waits > limit && `${s.waits} questions to programs still compiling`, back.length && `the bar went back while linking: ${back}`, errors[0]].filter(Boolean);
  console.log(bad.length ? 'RUIM' : 'ok', `${name}: ${s.programs} programs, opened in ${Date.now() - start} ms, longest silence ${silence} ms at ${at} ms, ${s.waits} waits (${Math.round(s.waited)} ms), bar ${s.steps.slice(0, 6).join(' ')}${falls.length ? ', falls ' + falls.map(f => f.join('>')).join(' ') : ''}`, bad.join('; ')); return !bad.length;
}
// The sky packer (apertaCeu) is linked and used at once, later in the opening: one wait. Without the extension, as in Firefox, a fence placed after the link answers only when the link is over.
const good = process.argv.includes('--serial') ? await opens('no parallel compile', false, 1) : await opens('parallel compile', true, 1);
await b.close(); srv.closeAllConnections(); srv.close(); process.exit(good ? 0 : 1);
