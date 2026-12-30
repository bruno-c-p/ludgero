// The worst moments, not the average: opens ?medir=trancos with the settings of a weak laptop, once per side and alternating, and pools the frames.
//   node tests/quadros/stalls.mjs [--pairs=3] [--browser=firefox] [--sides='{"before":"&light=0","after":"&light=1"}'] [--slow=1] [--gpu=1] [--photo=file.png]
// --gpu=6 sends every draw six times, so a fast GPU takes about as long as a weak one, and --slow=4 divides the speed of the page (Chromium only). Without them a fast computer sits at the pace of its screen and the worst moments do not show.
import fs from 'fs'; import http from 'http'; import { createRequire } from 'module'; import os from 'os'; import path from 'path'; import { parseArgs } from 'util';
const { values: o } = parseArgs({ options: { pairs: { type: 'string', default: '3' }, browser: { type: 'string', default: 'firefox' }, sides: { type: 'string', default: '{"before":"&light=0","after":"&light=1"}' }, slow: { type: 'string', default: '1' }, gpu: { type: 'string', default: '1' }, multidraw: { type: 'boolean', default: false }, photo: { type: 'string' }, json: { type: 'string' } } });
const playwright = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), sides = JSON.parse(o.sides), all = Object.fromEntries(Object.keys(sides).map(k => [k, []])), median = l => l.sort((a, b) => a - b)[l.length >> 1];
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
try {
  for (let pair = 0; pair < +o.pairs; pair++) for (const k of pair % 2 ? Object.keys(sides).reverse() : Object.keys(sides)) {
    const b = await playwright[o.browser].launch(o.browser === 'chromium' ? { channel: 'chromium' } : {}), load = os.loadavg()[0].toFixed(1);
    try {
      const p = await b.newPage({ viewport: { width: 1920, height: 950 } }), errors = []; p.on('pageerror', x => errors.push(String(x))); await p.addInitScript(() => { localStorage.gtasl_opt = JSON.stringify({ q: 0, esc: 50, sombra: 0, longe: 0, sem: 31, limite: 30 }); });
      await p.addInitScript(([times, many]) => { const P = WebGL2RenderingContext.prototype; if (!many) { const x = P.getExtension; P.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); }; } if (times > 1) for (const k of ['drawArrays', 'drawElements', 'drawElementsInstanced', 'drawArraysInstanced']) { const f = P[k]; P[k] = function (...a) { for (let i = 0; i < times; i++) f.apply(this, a); }; } }, [+o.gpu, o.multidraw]);
      await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?medir=trancos&mudo${sides[k]}`); if (+o.slow > 1) await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: +o.slow });
      const r = await (await p.waitForFunction(() => window.BOTTLENECK, null, { polling: 500, timeout: 240e3 })).jsonValue(); if (errors.length) throw new Error(errors[0]); if (!r.drove) throw new Error('the player did not get in the car');
      all[k].push(r); if (o.photo) await p.screenshot({ path: o.photo.replace('.png', `-${k}.png`) });
      console.log(`${k} ${pair + 1}, load ${load}: ${Object.entries(r.stats).map(([w, h]) => `${w} p50 ${h.p50.toFixed(1)} p95 ${h.p95.toFixed(1)} p99 ${h.p99.toFixed(1)} worst ${h.worst.toFixed(1)}`).join(' · ')} · heaviest ${r.heaviest}`);
    } finally { await b.close(); }
  }
  console.table(Object.entries(all).flatMap(([k, l]) => Object.keys(l[0].stats).map(w => ({ side: k, moment: w, ...Object.fromEntries(['p50', 'p95', 'p99', 'worst'].map(q => [q, +median(l.map(r => r.stats[w][q])).toFixed(1)])) }))));
  console.table(Object.entries(all).flatMap(([k, l]) => Object.keys(l[0].parts).map(w => ({ side: k, place: w, ...Object.fromEntries(['total', 'game', 'calls', 'triangles', 'pixels'].map(q => [q, +median(l.map(r => r.parts[w][q])).toFixed(1)])) }))));
  for (const [k, l] of Object.entries(all)) { console.log(`worst frames, ${k}`); console.table(l.flatMap(r => r.worst).sort((a, b) => b.ms - a.ms).slice(0, 8).map(f => ({ ...f, ms: +f.ms.toFixed(1), js: +f.js.toFixed(1), mb: +f.mb.toFixed(2), t: +f.t.toFixed(1) }))); }
  if (o.json) fs.writeFileSync(o.json, JSON.stringify(all));
} finally { srv.close(); }
