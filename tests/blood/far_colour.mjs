// On the light path (weak GPU) a vehicle more than 10 m away uses its far mesh. Its colour must not change when the mesh does.
// node tests/blood/far_colour.mjs [--photos=<folder>] [model...]   The photos show the first model named, or the accelo.
import { GAME } from '../../game/js/readouts.js';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
import { FROTA } from '../../game/js/frota/catalogo.js';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(import.meta.dirname, '../../game'), TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const args = process.argv.slice(2), PHOTOS = args.find(a => a.startsWith('--photos='))?.slice(9), only = args.filter(a => !a.startsWith('--')), SUBJECT = only[0] || 'accelo';
// Lettering, ribs and mirrors that the far mesh lacks account for up to 14. A panel baked in the wrong shade gives 32 or more.
const LIMIT = 18, NAMES = Object.keys(FROTA), models = NAMES.map((name, type) => ({ name, type })).filter(m => !FROTA[m.name].moto && (!only.length || only.includes(m.name)));
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'BAD', name, more); if (!ok) bad++; };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 640, height: 296 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }), page = await context.newPage();
page.on('pageerror', e => check(false, 'page error', String(e).slice(0, 300)));
await page.addInitScript(() => { let seed = 7; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; });
await page.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&auto=0&fraco=1`); await page.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 });
await page.evaluate(async () => {
  const G = T.gl, E = T.e, J = T.jogo, X = 150, Z = -260, YAW = 1.57, nap = t => new Promise(r => setTimeout(r, t)); let hour = 15;
  const settle = async () => { const end = Date.now() + 60000; for (let quiet = 0; quiet < 30; quiet++) { if (Date.now() > end) throw Error(`the scene did not settle: ${[GAME.placeReady, GAME.pendingRequests, GAME.loaded].map(k => T.n(k))}`); T.quadro(.02); await nap(4); if (T.n(T.GAME.placeReady) !== 1 || T.n(T.GAME.pendingRequests) !== 0) quiet = 0; } };
  const car = k => E.jogo_veiculo(J, T.n(T.GAME.vehicleCount) - 1, k), look = (yaw, d) => { E.jogo_olho(J, at.x, at.y, at.z, at.yaw + yaw, d); for (let i = 0; i < 4; i++) T.quadro(-1); }; let at;
  const pixels = () => { const w = G.drawingBufferWidth, h = G.drawingBufferHeight, v = new Uint8Array(w * h * 4); G.bindFramebuffer(G.FRAMEBUFFER, null); G.readPixels(0, 0, w, h, G.RGBA, G.UNSIGNED_BYTE, v); return { w, h, v }; };
  window.place = async (type, height) => {
    const end = Date.now() + 30000; E.jogo_vai(J, X, Z, YAW, hour); while (T.n(T.GAME.placeReady) !== 1) { if (Date.now() > end) throw Error('the place did not load'); T.quadro(.001); await nap(5); } // until then nothing is drawn
    E.jogo_rua_vazia(J); T.quadro(-1); const before = T.n(T.GAME.vehicleCount); while (!E.jogo_surge(J, type)) { if (Date.now() > end) throw Error('model did not arrive'); T.quadro(.001); await nap(5); }
    if (T.n(T.GAME.vehicleCount) !== before + 1) throw Error('vehicle did not appear'); at = { x: car(0), y: car(11) + height / 2, z: car(1), yaw: car(2) }; E.jogo_enfia(J, X - 25, car(11), Z);
  };
  // Each picture is taken again without the vehicle, which tells its pixels from the street. With the same camera, a pixel of either mesh counts for both.
  window.compare = () => {
    const views = [1.57, .7, 3.8], take = () => views.map(yaw => [2.4, 4].map(weight => { E.jogo_peso(J, weight); look(yaw, 13); return pixels(); }));
    const full = take(); E.jogo_rua_vazia(J); const empty = take();
    return views.map((_, i) => { const { w, h } = full[i][0], mine = [0, 1].map(k => { const a = full[i][k].v, b = empty[i][k].v, m = new Uint8Array(w * h); for (let p = 0; p < m.length; p++) m[p] = Math.max(...[0, 1, 2].map(c => Math.abs(a[p * 4 + c] - b[p * 4 + c]))) > 9; return m; });
      return [0, 1].map(k => { const sum = [0, 0, 0]; let n = 0; for (let p = 0; p < w * h; p++) if (mine[k][p] || mine[1 - k][p]) { n++; for (let c = 0; c < 3; c++) sum[c] += full[i][k].v[p * 4 + c]; } return { n, mean: sum.map(x => x / n) }; }); });
  };
  window.shoot = async (h, d) => { if (hour !== h) { hour = h; E.jogo_tempo(J, 0, h); await settle(); } E.jogo_peso(J, 4); look(.9, d); for (let i = 0; i < 20; i++) T.quadro(-1); return document.getElementById('tela').toDataURL('image/png'); };
  await T.pronto(); E.jogo_estado(J, 1); E.jogo_sem_guarda(J); E.jogo_vai(J, X, Z, YAW, hour); E.jogo_tempo(J, 0, hour); await settle();
});
if (PHOTOS) { fs.mkdirSync(PHOTOS, { recursive: true }); await page.evaluate(([t, h]) => place(t, h), [NAMES.indexOf(SUBJECT), FROTA[SUBJECT].ficha.h]); for (const [when, hour] of [['day', 15], ['night', 21.5]]) for (const d of [5, 9.8, 10.2, 15, 30]) fs.writeFileSync(path.join(PHOTOS, `${SUBJECT}-${when}-${d}m.png`), Buffer.from((await page.evaluate(([h, d]) => shoot(h, d), [hour, d])).split(',')[1], 'base64')); await page.evaluate(() => shoot(15, 13)); }
const rows = [];
for (const { name, type } of models) {
  await page.evaluate(([t, h]) => place(t, h), [type, FROTA[name].ficha.h]); const views = await page.evaluate(() => compare());
  rows.push({ name, pixels: Math.min(...views.flat().map(v => v.n)), gap: Math.max(...views.flatMap(([near, far]) => near.mean.map((x, c) => Math.abs(x - far.mean[c])))), views });
}
for (const r of rows.sort((a, b) => b.gap - a.gap)) check(r.pixels > 400 && r.gap < LIMIT, `${r.name}: same colour near and far`, `largest gap ${r.gap.toFixed(1)} of 255 · ` + r.views.map(v => v.map(q => q.mean.map(Math.round)).join(' -> ')).join(' | ') + ` · ${r.pixels} px`);
await browser.close(); server.close(); console.log(bad ? `${bad} problem(s)` : 'all ok'); process.exit(bad ? 1 : 0);
