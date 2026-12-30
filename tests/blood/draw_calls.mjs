// Counts the native draw calls of one frame, by pass, in the square and on the avenue. node tests/blood/draw_calls.mjs [extra address parameters]
// WEBGL_multi_draw is hidden, as in Firefox, so each range of a batch is one call. This is still Chromium: it gives counts, not Firefox times.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
const SCENES = [['square day', 41, -28, 0, 15], ['square back', 41, -28, 3.14, 15], ['avenue day', 29.5, -70.3, -2.29, 15], ['avenue night', 29.5, -70.3, -2.29, 22], ['avenue other way', 29.5, -70.3, .85, 15]];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
p.on('pageerror', x => console.log('ERR', String(x).slice(0, 300)));
await p.addInitScript(() => {
  const G = WebGL2RenderingContext.prototype, ext = G.getExtension; G.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : ext.call(this, n); };
  const src = G.shaderSource, at = G.attachShader, use = G.useProgram, fb = G.bindFramebuffer, vp = G.viewport, vao = G.bindVertexArray;
  const text = new WeakMap(), name = new WeakMap(), ids = new WeakMap(); let now = '', side = 0, mesh = 0, next = 0; window.LOG = null;
  G.shaderSource = function (s, t) { text.set(s, t); return src.call(this, s, t); };
  G.attachShader = function (q, s) { const t = text.get(s); if (/gl_Position/.test(t)) name.set(q, [...t.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(',')); else name.set(q, (name.get(q) || '') + '#' + t.length); return at.call(this, q, s); };
  G.useProgram = function (q) { now = q ? name.get(q) : ''; return use.call(this, q); };
  G.viewport = function (x, y, w, h) { side = w === h && w >= 512 ? 1 : 0; return vp.call(this, x, y, w, h); };
  G.bindVertexArray = function (v) { if (v && !ids.has(v)) ids.set(v, ++next); mesh = v ? ids.get(v) : 0; return vao.call(this, v); };
  for (const k of ['drawElements', 'drawElementsInstanced', 'drawArrays']) { const f = G[k]; G[k] = function (...a) { window.LOG?.push([(side ? 'shadow ' : 'scene ') + now, k, mesh, k === 'drawArrays' ? a[2] : a[1], k === 'drawArrays' ? 0 : a[3] / (a[2] === 5125 ? 4 : 2), a[4] || 1]); return f.apply(this, a); }; }
});
await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&${process.argv[2] || ''}`);
await p.evaluate(async () => { window.sleep = t => new Promise(r => setTimeout(r, t)); while (!window.T?.jogo) await sleep(50); window.PARADO = 1; await T.pronto(); T.e.jogo_rua_vazia(T.jogo); });
for (const [title, x, z, yaw, hour] of SCENES) {
  const r = await p.evaluate(async ([x, z, yaw, hour]) => {
    T.e.jogo_vai(T.jogo, x, z, yaw, hour); for (let i = 0; i < 60 || T.n(T.GAME.placeReady) !== 1 && i < 1500; i++) { T.quadro(1 / 60); await sleep(i % 4 ? 0 : 4); }
    const N = 4, by = {}, gaps = []; LOG = []; const c = []; for (let i = 0; i < N; i++) { T.quadro(1 / 60); c.push(T.n(T.GAME.drawCalls)); await sleep(0); }
    let last = null; for (const l of LOG) { const [who, k, mesh, n, off, copies] = l, o = by[who] ??= { calls: 0, tris: 0, vaos: {} }; o.calls++; o.tris += n / 3 * copies; o.vaos[mesh] = (o.vaos[mesh] || 0) + 1; if (last && k === 'drawElements' && last[1] === k && last[2] === mesh && last[0] === who) gaps.push([who, off - last[4] - last[3]]); last = l; }
    LOG = null; return { N, engine: c, by, gaps };
  }, [x, z, yaw, hour]);
  const rows = Object.entries(r.by).sort((a, b) => b[1].calls - a[1].calls), sum = k => rows.reduce((t, [, o]) => t + o[k], 0) / r.N;
  console.log(`\n== ${title}: ${sum('calls').toFixed(0)} native calls, ${(sum('tris') / 1e3).toFixed(0)}k triangles, engine counts ${r.engine}`);
  for (const [who, o] of rows.slice(0, 14)) console.log(`${(o.calls / r.N).toFixed(1).padStart(7)} ${(o.tris / r.N / 1e3).toFixed(0).padStart(6)}k ${Object.keys(o.vaos).length} meshes  ${who}`);
  const h = {}; for (const [who, g] of r.gaps) { const k = g < 0 ? 'back' : g === 0 ? '0' : g < 1800 ? '<1800' : g < 6000 ? '<6000' : g < 20000 ? '<20000' : 'more'; (h[who.slice(0, 40)] ??= {})[k] = ((h[who.slice(0, 40)] ??= {})[k] || 0) + 1 / r.N; } console.log('gaps', JSON.stringify(h));
}
await b.close(); server.close();
