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
const SCENES = { 'square by day': [41, -28, 1.4, 15, 0], 'avenue at night': [60, -85, 2, 22, 0], 'square in the rain': [41, -28, 1.4, 15, 1] };
/** Runs in the page. A context that sends every call to the usual WebGL and to the worker, so both draw the very same frames. Questions are answered by the usual one. */
function pairContexts() {
  window.SECOND = Object.assign(document.createElement('canvas'), { id: 'second' }); window.MISSING = [];
  window.PAIR = (real, remote) => {
    window.REMOTE = remote; const known = new WeakMap(), side = (a, k) => a.map(x => x?.pair ? x.pair[k] : x), join = (a, b) => { const o = { pair: [a, b] }; known.set(a, o); return o; }, extensions = {}, gl = {};
    const both = (a, b, k) => (...args) => { const r = a[k](...side(args, 0)); if (k === 'getUniformLocation' && !r) return null; const s = b[k](...side(args, 1)); if (k === 'getUniformLocation' && !s) MISSING.push(args[1]); return r && typeof r === 'object' ? join(r, s) : r; };
    const known_ = x => Array.isArray(x) ? x.map(known_) : x && typeof x === 'object' && known.get(x) || x, ask = k => (...args) => known_(real[k](...side(args, 0)));
    for (const k in real) if (typeof real[k] !== 'function') gl[k] = real[k]; else gl[k] = /^(get(?!UniformLocation)|is|check)/.test(k) || !remote[k] ? ask(k) : both(real, remote, k);
    const read = gl.readPixels; gl.readPixels = (...a) => typeof a[6] === 'number' ? read(...a) : real.readPixels(...a);
    gl.getExtension = name => { if (name in extensions) return extensions[name]; const a = real.getExtension(name), b = remote.getExtension(name); if (!a) return extensions[name] = null; const o = {}; for (const k in a) o[k] = typeof a[k] === 'function' && b?.[k] ? both(a, b, k) : a[k]; return extensions[name] = o; };
    const tela = document.getElementById('tela'); for (const k of ['width', 'height']) { const own = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k); Object.defineProperty(tela, k, { get: () => own.get.call(tela), set: v => { own.set.call(tela, v); SECOND[k] = v; } }); }
    return gl;
  };
}
const paired = async page => {
  await page.addInitScript(pairContexts);
  await page.route(/\/ponte\.js/, async r => {
    let body = fs.readFileSync(path.join(ROOT, 'blood/ponte.js'), 'utf8'); const swap = (from, to) => { assert.equal(body.split(from).length, 2, `ponte.js changed, look for: ${from}`); body = body.replace(from, () => to); };
    swap('openRemote(tela, GL_ATTRIBUTES)', 'openRemote(window.SECOND, GL_ATTRIBUTES)'); swap('if (remote) tela = remote.tela;', ''); swap("const gl = remote?.gl || tela.getContext('webgl2', GL_ATTRIBUTES);", "const gl = window.PAIR(tela.getContext('webgl2', GL_ATTRIBUTES), remote.gl);"); await r.fulfill({ contentType: 'text/javascript', body });
  });
};
/** Draws one more frame of a scene and compares the two canvases, in 0 to 255. */
const sameFrame = (page, scene) => page.evaluate(async ([x, z, yaw, hour, rain]) => {
  const rest = ms => new Promise(r => setTimeout(r, ms)), done = async () => { const s = REMOTE.fenceSync(REMOTE.SYNC_GPU_COMMANDS_COMPLETE, 0); REMOTE.flush(); for (const end = performance.now() + 60e3; REMOTE.getSyncParameter(s) !== REMOTE.SIGNALED;) { if (performance.now() > end) throw Error('the worker never finished'); await rest(2); } };
  T.e.jogo_tempo(T.jogo, rain, -1); T.e.jogo_vai(T.jogo, x, z, yaw, hour); for (let i = 0; i < 300; i++) { T.quadro(1 / 60); if (i % 4 === 3) await done(); }
  const copy = c => { const o = new OffscreenCanvas(tela.width, tela.height), g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, tela.width, tela.height); return [o, g.getImageData(0, 0, tela.width, tela.height).data]; };
  T.quadro(1 / 60); const [ca, a] = copy(tela); await done(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const [cb, b] = copy(SECOND);
  let sum = 0, worst = 0, off = 0, light = 0; for (let i = 0; i < a.length; i += 4) { let m = 0; for (let k = 0; k < 3; k++) { const d = Math.abs(a[i + k] - b[i + k]); sum += d; m = Math.max(m, d); light += a[i + k]; } worst = Math.max(worst, m); off += m > 2; }
  const url = async c => { const u = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
  return { mean: sum / (a.length * .75), worst, off: off / (a.length / 4) * 100, light: light / (a.length * .75), missing: MISSING, refused: REMOTE.refused, draws: T.n(T.GAME.drawCalls), pictures: [await url(ca), await url(cb)] };
}, scene);
/** Mean difference in percent, and percentage of pixels off by more than 24 of 255. Compares 4x4 averages, so that noise does not count as movement. */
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
    const { page, errors, close } = await open('&teste&render=worker', { before: paired }); await page.waitForFunction('window.T?.jogo'); await page.evaluate(() => T.pronto());
    for (const [name, scene] of Object.entries(SCENES)) {
      const d = await sameFrame(page, scene); console.log(`   ${name}: ${d.draws} draws, mean difference ${d.mean.toFixed(4)} of 255, worst ${d.worst}, ${d.off.toFixed(3)}% of pixels off by more than 2`);
      if (PHOTOS) d.pictures.forEach((p, i) => fs.writeFileSync(path.join(PHOTOS, `${name.replaceAll(' ', '-')}-${['page', 'worker'][i]}.png`), Buffer.from(p, 'base64')));
      assert.ok(d.light > 5, `${name} is not blank`); assert.ok(d.off < .1, name); assert.deepEqual([d.missing, d.refused], [[], []]);
    }
    assert.deepEqual(errors, []); await close();
  },
  async 'plays, resizes and takes input'() {
    const { page, errors, close } = await open('&render=worker&escala=1'); await play(page); const w = drawer(page); assert.ok(w); await w.evaluate(() => 0);
    const at = () => page.evaluate(() => ({ w: tela.width, h: tela.height, box: [innerWidth, innerHeight] }));
    for (const [width, height] of [[1200, 500], [500, 700], [960, 540]]) {
      await page.setViewportSize({ width, height }); await page.waitForFunction(([w, h]) => Math.abs(tela.width / tela.height - w / h) < .01, [width, height]); await page.waitForTimeout(400);
      const shot = await page.screenshot(), corners = await page.evaluate(async u => { const i = await createImageBitmap(await (await fetch(u)).blob()), g = new OffscreenCanvas(i.width, i.height).getContext('2d'); g.drawImage(i, 0, 0); return [[.3, .02], [.98, .5], [.5, .6]].map(([x, y]) => [...g.getImageData(x * i.width | 0, y * i.height | 0, 1, 1).data].slice(0, 3)); }, 'data:image/png;base64,' + shot.toString('base64'));
      assert.ok(corners.every(c => c[0] + c[1] + c[2] > 0), `${width}x${height} painted to the edges: ${JSON.stringify([corners, await at()])}`);
    }
    const copied = await page.evaluate(() => { const g = new OffscreenCanvas(32, 20).getContext('2d'); g.drawImage(tela, 0, 0, tela.width, tela.height, 0, 0, 32, 20); const d = g.getImageData(0, 0, 32, 20).data; return new Set(new Uint32Array(d.buffer)).size; }); assert.ok(copied > 100, `the garage copies its car photo from the canvas: ${copied} colors`);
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
