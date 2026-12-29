// Opens the game as an Android whose GPU goes away during the first color test. The page must say so and reopen by itself, without a script error on the way.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 480, height: 216 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }), p = await c.newPage(), errors = []; p.on('pageerror', x => errors.push(String(x)));
await p.addInitScript(() => {
  if (sessionStorage.LOST) { window.REOPENED = 1; return; }
  const G = WebGL2RenderingContext.prototype, status = G.checkFramebufferStatus;
  G.checkFramebufferStatus = function (a) { if (!sessionStorage.LOST) { sessionStorage.LOST = 1; this.getExtension('WEBGL_lose_context').loseContext(); } return status.call(this, a); };
  // The reload comes after 1.5 s. Holding it for longer gives startup time to fail, on a slow machine too.
  const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, ms === 1500 ? 8000 : ms, ...a);
});
await p.goto(`http://127.0.0.1:${server.address().port}/blood/?mudo`);
let problem = '';
try { await p.waitForFunction(() => /parou\. Abrindo de novo/.test(document.getElementById('load').textContent), null, { timeout: 30000 }); } catch { problem = 'the page did not say that the GPU stopped'; }
if (!problem) try { await p.waitForFunction('window.REOPENED', null, { timeout: 30000 }); } catch { problem = 'the page did not reopen'; }
// The second opening adds one to the count only if the first was recorded as a crash
if (!problem) try { await p.waitForFunction(() => JSON.parse(localStorage.ludgero_blood_diario || 'null')?.vezes > 1, null, { timeout: 30000 }); } catch { problem = 'the lost GPU was not counted in the diary'; }
if (!problem && errors.length) problem = errors[0];
console.log(problem ? 'FAILED' : 'ok', problem); await b.close(); server.closeAllConnections(); server.close(); process.exit(problem ? 1 : 0);
