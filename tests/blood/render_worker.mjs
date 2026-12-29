// ?render=worker: the real game drawn by a worker that owns the canvas. Checks the picture against the usual path, resizing, input, a page that stays alive while the worker is stuck, and every way back to the usual path.
import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname), PHOTOS = process.env.FOTOS;
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
if (PHOTOS) fs.mkdirSync(PHOTOS, { recursive: true });
const OPEN = new Map();
const TOUCH = { viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true };

async function open(query, { before, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width: 960, height: 540 }, ...options }), page = await context.newPage(), errors = []; context.setDefaultTimeout(60e3);
  page.on('pageerror', x => errors.push(String(x))); page.on('console', m => { if (m.type() === 'error' && !/sala|404/i.test(m.text())) errors.push(m.text()); }); await before?.(page); OPEN.set(page, errors);
  await page.goto(`http://127.0.0.1:${server.address().port}/blood/?mudo${query}`); return { page, errors, close: () => context.close() };
}
const drawer = page => page.workers().find(w => w.url().includes('glworker.js')), path_ = page => page.evaluate(() => PLACA());
const play = async page => { await page.waitForFunction('window.READY', null, { polling: 100 }); await page.locator('#play:visible').click(); await page.waitForFunction("document.body.classList.contains('jogando')"); };
/** Waits until the GPU finished everything the page asked for, on either path. */
const settled = page => page.evaluate(async () => { const { gl } = T, s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); for (const end = performance.now() + 60e3; gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED;) { if (performance.now() > end) throw Error('the GPU never finished'); await new Promise(r => setTimeout(r, 5)); } });
const SCENES = { 'square by day': [41, -28, 1.4, 15, 0], 'avenue at night': [60, -85, 2, 22, 0], 'square in the rain': [41, -28, 1.4, 15, 1] };
async function photos(query) {
  const { page, errors, close } = await open('&teste' + query), out = {}; await page.waitForFunction('window.T?.jogo'); await page.evaluate(() => T.pronto());
  for (const [name, [x, z, yaw, hour, rain]] of Object.entries(SCENES)) {
    await page.evaluate(async ([x, z, yaw, hour, rain]) => { T.e.jogo_tempo(T.jogo, rain, -1); T.e.jogo_vai(T.jogo, x, z, yaw, hour); for (let i = 0; i < 400; i++) { T.quadro(1 / 60); await new Promise(r => setTimeout(r, i % 4 ? 0 : 12)); } }, [x, z, yaw, hour, rain]);
    await settled(page); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); out[name] = await page.screenshot(); if (PHOTOS) fs.writeFileSync(path.join(PHOTOS, `${name.replaceAll(' ', '-')}${query.replace(/\W+/g, '-') || '-main'}.png`), out[name]);
  }
  const where = await path_(page); await close(); return { out, errors, where };
}
/** Mean difference in percent, and percentage of pixels off by more than 24 of 255. Compares 4x4 averages, because rain and film grain are random. */
async function difference(a, b) {
  const page = await browser.newPage();
  const r = await page.evaluate(async l => {
    const [a, b] = await Promise.all(l.map(async u => { const i = await createImageBitmap(await (await fetch(u)).blob()), w = i.width >> 2, h = i.height >> 2, g = new OffscreenCanvas(w, h).getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; }));
    let sum = 0, off = 0; for (let i = 0; i < a.length; i += 4) { const d = [0, 1, 2].map(k => Math.abs(a[i + k] - b[i + k])); sum += d[0] + d[1] + d[2]; off += Math.max(...d) > 24; } return { mean: sum / (a.length * .75) / 2.55, off: off / (a.length / 4) * 100 };
  }, [a, b].map(x => 'data:image/png;base64,' + x.toString('base64'))); await page.close(); return r;
}

const CASES = {
  async 'the usual path loads none of it'() {
    const asked = [], { page, errors, close } = await open('', { before: p => p.on('request', r => asked.push(r.url())) }); await play(page);
    assert.equal(asked.filter(u => /gl(remote|worker|calls)\.js/.test(u)).length, 0); assert.equal(drawer(page), undefined); assert.doesNotMatch(await path_(page), /worker/); assert.deepEqual(errors, []); await close();
  },
  async 'same picture'() {
    const [main, worker] = await Promise.all([photos(''), photos('&render=worker')]), again = await photos(''); assert.match(worker.where, /desenho em um worker/); assert.match(worker.where, /nenhum desenho recusado/); assert.deepEqual(worker.errors, []);
    for (const name of Object.keys(SCENES)) { const noise = await difference(main.out[name], again.out[name]), d = await difference(main.out[name], worker.out[name]); console.log(`   ${name}: worker ${d.mean.toFixed(2)}% mean, ${d.off.toFixed(2)}% off; two usual runs ${noise.mean.toFixed(2)}% mean, ${noise.off.toFixed(2)}% off`); assert.ok(d.mean < Math.max(1, noise.mean * 2) && d.off < Math.max(2, noise.off * 2), name); }
  },
  async 'plays, resizes and takes input'() {
    const { page, errors, close } = await open('&render=worker&escala=1'); await play(page); const w = drawer(page); assert.ok(w); await w.evaluate(() => 0);
    const at = () => page.evaluate(() => ({ w: tela.width, h: tela.height, box: [innerWidth, innerHeight] }));
    for (const [width, height] of [[1200, 500], [500, 700], [960, 540]]) {
      await page.setViewportSize({ width, height }); await page.waitForFunction(([w, h]) => Math.abs(tela.width / tela.height - w / h) < .01, [width, height]); await page.waitForTimeout(400);
      const shot = await page.screenshot(), corners = await page.evaluate(async u => { const i = await createImageBitmap(await (await fetch(u)).blob()), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return [[.3, .02], [.98, .5], [.5, .6]].map(([x, y]) => [...g.getImageData(x * i.width | 0, y * i.height | 0, 1, 1).data].slice(0, 3)); }, 'data:image/png;base64,' + shot.toString('base64'));
      assert.ok(corners.every(c => c[0] + c[1] + c[2] > 0), `${width}x${height} painted to the edges: ${JSON.stringify([corners, await at()])}`);
    }
    const before = await page.screenshot(); await page.keyboard.down('KeyW'); await page.waitForTimeout(2500); await page.keyboard.up('KeyW'); const moved = await difference(before, await page.screenshot()); assert.ok(moved.off > 5, `walking changes the picture: ${moved.off}`);
    await page.keyboard.press('KeyP'); await page.waitForFunction("!document.body.classList.contains('jogando')"); assert.deepEqual(errors, []); await close();
  },
  async 'touch'() {
    const { page, errors, close } = await open('&render=worker', TOUCH); await page.waitForFunction('window.READY', null, { polling: 100 }); await page.locator('#play:visible').tap(); await page.waitForFunction("document.body.classList.contains('jogando')");
    const client = await page.context().newCDPSession(page), touch = (type, x, y) => client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await touch('touchStart', 150, 220); await touch('touchMove', 150, 170); assert.ok(await page.locator('#st.on').count(), 'the stick follows the finger'); const a = await page.screenshot(); await page.waitForTimeout(2500); const d = await difference(a, await page.screenshot()); await touch('touchEnd');
    assert.ok(d.off > 5, `the stick walks: ${d.off}`); assert.match(await path_(page), /desenho em um worker/); assert.deepEqual(errors, []); await close();
  },
  async 'the page answers while the worker is stuck'() {
    const { page, errors, close } = await open('&render=worker'); await play(page);
    const stuck = drawer(page).evaluate(() => { const end = performance.now() + 3000; while (performance.now() < end); }); await page.waitForTimeout(300);
    const r = await page.evaluate(async () => { const start = performance.now(); let worst = 0, last = start; while (performance.now() - start < 1500) { await new Promise(r => requestAnimationFrame(r)); worst = Math.max(worst, performance.now() - last); last = performance.now(); if (last - start > 500 && !window.PRESSED) { window.PRESSED = 1; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p', bubbles: true })); } } return { worst, paused: !document.body.classList.contains('jogando') }; });
    console.log(`   longest gap between page frames with the worker stuck for 3 s: ${r.worst.toFixed(0)} ms`); assert.ok(r.paused, 'the pause menu opened'); assert.ok(r.worst < 500, `gap of ${r.worst} ms`); await stuck; assert.deepEqual(errors, []); await close();
  },
  async 'falls back when the worker cannot start'() {
    const replace = body => p => p.route(/glworker\.js/, r => body === null ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ contentType: 'text/javascript', body }));
    for (const [what, before, reason] of [
      ['missing file', replace(null), /did not load/], ['error after taking the canvas', replace("onmessage = ({ data }) => { data.canvas.getContext('2d'); postMessage({ failed: 'no WebGL 2 on the canvas' }); }"), /no WebGL 2/], ['silent worker', replace('onmessage = () => {}'), /did not answer/],
      ['browser without it', p => p.addInitScript(() => { delete HTMLCanvasElement.prototype.transferControlToOffscreen; }), /no OffscreenCanvas/],
    ]) {
      const { page, errors, close } = await open('&render=worker', { before }); await play(page); assert.match(await path_(page), reason, what); assert.equal(drawer(page), undefined, what); assert.equal(await page.locator('#tela').count(), 1);
      const a = await page.screenshot(); await page.keyboard.down('KeyW'); await page.waitForTimeout(2000); await page.keyboard.up('KeyW'); assert.ok((await difference(a, await page.screenshot())).off > 5, `${what}: plays`); assert.deepEqual(errors, [], what); await close(); console.log('   ' + what);
    }
  },
  async 'a crash while playing reopens on the usual path'() {
    const { page, close } = await open('&render=worker'); await play(page); const again = page.waitForEvent('load'); await drawer(page).evaluate(() => { setTimeout(() => { throw new Error('broken on purpose'); }); });
    await again; await play(page); assert.match(await path_(page), /worker recusado: .*broken on purpose/); assert.equal(drawer(page), undefined); await close();
  },
};
let bad = 0; const only = process.argv.slice(2), queue = Object.entries(CASES).filter(([name]) => !only.length || only.some(o => name.includes(o)));
const work = async () => { for (let c; c = queue.shift();) { const [name, f] = c, start = Date.now(), took = () => `${Math.round((Date.now() - start) / 1000)} s`; try { await f(); console.log('ok', name, took()); } catch (x) { bad++; console.log('BAD', name, took(), '\n', x.message.slice(0, 1500)); for (const [p, l] of OPEN) if (l.length && !p.isClosed()) console.log('   page errors:', l.join('\n').slice(0, 1500)); } } };
await Promise.all([work(), work()]); await browser.close(); server.close(); process.exit(bad ? 1 : 0);
