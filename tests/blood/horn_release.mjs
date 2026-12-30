// The horn stops when its key is released, the page loses focus, is hidden or paused, even when no frame is drawn, and works again afterwards.
// node tests/blood/horn_release.mjs   RAIZ=other/game tests another version of the game
import { spawn } from 'child_process'; import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module';
import { FROTA } from '../../game/js/frota/catalogo.js';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || path.resolve(import.meta.dirname, '../../game'));
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'RUIM', name, more); if (!ok) bad++; };
const ARGS = ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'], b = await chromium.launch({ args: ARGS });

const URL_ = `http://127.0.0.1:${server.address().port}/blood/?teste&som&escala=.2`;
// Listens to what goes to the speakers. The engine, the city and the people are silent, so only the horn is left.
const listen = () => {
  localStorage.gtasl_som = JSON.stringify({ amb: 0, gente: 0 });
  const W = window.AudioWorkletNode, connect = AudioNode.prototype.connect; window.AudioWorkletNode = class extends W { constructor(...a) { super(...a); this.muted = true; } };
  AudioNode.prototype.connect = function (d, ...a) { if (this.muted) return d; if (d instanceof AudioDestinationNode) { const n = window.EAR = new AnalyserNode(d.context, { fftSize: 16384 }); connect.call(this, n); } return connect.call(this, d, ...a); };
  /** Level in dB of the last third of a second. It needs no frame, so it also works on a hidden page. */
  window.level = () => { const d = new Float32Array(EAR.fftSize); EAR.getFloatTimeDomainData(d); return 10 * Math.log10(d.reduce((s, v) => s + v * v, 0) / d.length + 1e-12); };
};
const cx = await b.newContext({ viewport: { width: 640, height: 360 } }); cx.setDefaultTimeout(60e3); await cx.addInitScript(listen);
const p = await cx.newPage(); p.on('pageerror', x => check(false, 'page error', String(x).slice(0, 300)));
await p.goto(URL_);
const prepare = async () => {
  for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) T.gl[k] = () => { }; const m = T.gl.getExtension('WEBGL_multi_draw'); if (m) m.multiDrawElementsWEBGL = () => { };
  await T.pronto(); T.e.jogo_estado(T.jogo, 1); T.e.jogo_rua_vazia(T.jogo);
  window.V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k); window.sleep = t => new Promise(r => setTimeout(r, t)); window.find = id => { for (let i = 0; i < T.n(T.GAME.vehicleCount); i++) if (V(i, T.VEHICLE.id) === id) return i; return -1; };
  window.steps = async (n, stop = () => false) => { for (let i = 0; i < n && !stop(); i++) { T.quadro(1 / 30); await sleep(3); } };
  window.spawn = async type => { const had = new Set(Array.from({ length: T.n(T.GAME.vehicleCount) }, (_, i) => V(i, T.VEHICLE.id))); for (let i = 0; i < 80 && !T.e.jogo_surge(T.jogo, type); i++) await steps(3); return Array.from({ length: T.n(T.GAME.vehicleCount) }, (_, i) => V(i, T.VEHICLE.id)).find(q => !had.has(q)); };
};
const model = n => Object.keys(FROTA).indexOf(n), wait = t => new Promise(r => setTimeout(r, t)), level = (q = p) => q.evaluate('level()'), dB = v => v.toFixed(0) + ' dB';
/** Frames run by themselves, or not at all. */
const frames = on => p.evaluate(on => { window.PARADO = on ? 0 : 1; }, on);

const board = async type => {
  for (let turn = 0; turn < 8 && T.n(T.GAME.onFoot) !== 0; turn++) {
    T.e.jogo_vai(T.jogo, 900 + turn * 9, 900, 0, 15); await T.pronto(); await steps(15); const id = await spawn(type);
    for (const a of [2, -2]) { if (T.n(T.GAME.onFoot) === 0) break; const i = find(id), y = V(i, T.VEHICLE.heading); T.e.jogo_vai(T.jogo, V(i, T.VEHICLE.x) + a * Math.cos(y), V(i, T.VEHICLE.z) - a * Math.sin(y), 0, 15); await steps(6); T.e.jogo_carro(T.jogo); await steps(150, () => T.n(T.GAME.onFoot) === 0); }
  } await steps(40); return T.n(T.GAME.onFoot) === 0;
};
/** Loads the game, wakes the sound with a click and leaves the player at the wheel, with frames running. */
async function start(q, click) {
  await until(q, 'window.T?.jogo'); await q.evaluate(prepare); await click(); await q.evaluate("import('../js/audio.js').then(a => a.audio.pronto).then(() => 1)");
  check(await q.evaluate(board, model('gol')), 'got into the car'); await q.evaluate('window.PARADO=0'); await wait(1500);
}
async function until(q, what) { for (const end = Date.now() + 120e3; !await q.evaluate(`!!(${what})`); await wait(100)) if (Date.now() > end) throw new Error(`never happened: ${what}`); }
await start(p, () => p.mouse.click(320, 180));

/** Holds the horn until it sounds. Without that, silence afterwards would prove nothing. */
async function honk(name, q = p) { await q.keyboard.down('KeyH'); await wait(1200); const loud = await level(q); check(loud > -35, `${name}: the horn sounds while held`, dB(loud)); return loud; }
async function quiet(name, loud, q = p) { await wait(1500); const now = await level(q); check(now < loud - 25, name, `${dB(loud)} held, ${dB(now)} after`); }
async function again(name, q = p) { const loud = await honk(`${name}, pressing again`, q); await q.keyboard.up('KeyH'); await quiet(`${name}, releasing again`, loud, q); }

let loud = await honk('key'); await frames(false); await wait(200); await p.keyboard.up('KeyH'); await quiet('the key is released with no frame drawn: it stops', loud); await frames(true); await quiet('and stays silent when frames return', loud); await again('after that');

loud = await honk('focus'); await frames(false); await p.evaluate(() => { dispatchEvent(new Event('blur')); }); await quiet('focus is lost with no frame drawn: it stops', loud); await frames(true); await quiet('and stays silent when frames return, with the key still down', loud); await p.keyboard.up('KeyH'); await again('after focus');

loud = await honk('pause'); await p.keyboard.press('KeyP'); await quiet('pausing stops it', loud); await p.keyboard.up('KeyH'); await p.locator('#sai').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); await quiet('and leaving the pause does not bring it back', loud); await again('after the pause');

// Another driver, slumped on the horn for 4 s of game time, which does not pass while no frame is drawn.
{
  await frames(false); const ok = await p.evaluate(async type => {
    const j = T.jogo; T.e.jogo_carro(j); await steps(120, () => T.n(T.GAME.onFoot) !== 0); T.e.jogo_vai(j, 900, 960, 0, 15); await T.pronto(); await steps(15); const id = await spawn(type + 256); T.e.jogo_tecla(j, 20, 1); T.quadro(.01); T.e.jogo_tecla(j, 20, 0);
    for (let t = 0; t < 8 && find(id) >= 0 && V(find(id), T.VEHICLE.driverWound) !== 99; t++) { for (let k = 0; k < 20; k++) { T.e.jogo_empurra(j, find(id), 0); T.e.jogo_mira(j, find(id), 0, -1, 0); T.quadro(1 / 60); } T.e.jogo_tecla(j, 11, 1); await steps(1); T.e.jogo_tecla(j, 11, 0); await steps(1); } await steps(5); return find(id) >= 0 && V(find(id), T.VEHICLE.driverWound) === 99;
  }, model('l1620')); check(ok, 'another driver fell on the horn'); await wait(1200); loud = await level(); check(loud > -35, 'another horn sounds', dB(loud));
  await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await quiet('hiding the page also stops the horns of others', loud); await p.evaluate('steps(12)'); await wait(500); const back = await level(); check(back > loud - 12, 'and theirs goes on when frames return', dB(back));
}
await b.close();

// A tab that really is hidden. Playwright keeps every page visible and focused, so this Chrome is opened without it.
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'horn-')), chrome = spawn(chromium.executablePath(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--use-mock-keychain', '--mute-audio', '--window-size=640,480', ...ARGS, 'about:blank'], { stdio: 'ignore' }), closed = new Promise(r => chrome.on('exit', r));
  let lost; const gone = new Promise((_, no) => { lost = why => no(new Error(why)); }); gone.catch(() => { }); chrome.on('exit', (code, signal) => lost(`Chrome exited: ${signal ?? code}`));
  const within = (work, seconds, what) => { let timer; return Promise.race([work, gone, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${what}: no answer in ${seconds} s`)), seconds * 1e3); })]).finally(() => clearTimeout(timer)); };
  try {
    let port; for (const end = Date.now() + 30e3; !port; await Promise.race([wait(100), gone])) { if (Date.now() > end) throw new Error('Chrome did not open'); try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { } }
    const ask = (what, method = 'GET') => within(fetch(`http://127.0.0.1:${port}/json/${what}`, { method }), 30, what), tab = () => ask('new?about:blank', 'PUT').then(r => r.json()), game = await tab(), ws = new WebSocket(game.webSocketDebuggerUrl), waiting = new Map(); let id = 0;
    ws.onclose = () => lost('the DevTools connection closed'); await within(new Promise(r => { ws.onopen = r; }), 30, 'DevTools connection'); ws.onmessage = m => { const d = JSON.parse(m.data); if (d.method === 'Inspector.targetCrashed') lost('the tab crashed'); waiting.get(d.id)?.(d); waiting.delete(d.id); };
    const send = (method, params = {}) => within(new Promise((r, no) => { waiting.set(++id, d => d.error ? no(new Error(`${method}: ${d.error.message}`)) : r(d.result)); ws.send(JSON.stringify({ id, method, params })); }), method === 'Runtime.evaluate' ? 120 : 30, method);
    const keyEvent = type => code => send('Input.dispatchKeyEvent', { type, code, key: code.slice(3).toLowerCase(), windowsVirtualKeyCode: code.charCodeAt(3) }), mouse = type => send('Input.dispatchMouseEvent', { type, x: 320, y: 180, button: 'left', clickCount: 1 });
    const q = { keyboard: { down: keyEvent('keyDown'), up: keyEvent('keyUp') }, async evaluate(f, arg) { const r = await send('Runtime.evaluate', { expression: typeof f === 'string' ? f : `(${f})(${JSON.stringify(arg)})`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; } };
    await send('Inspector.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: `(${listen})()` }); await send('Page.navigate', { url: URL_ }); await start(q, async () => { await mouse('mousePressed'); await mouse('mouseReleased'); });
    await q.evaluate(() => { window.SEEN = []; for (const [t, k] of [[window, 'blur'], [document, 'visibilitychange']]) t.addEventListener(k, () => SEEN.push(k)); window.TICKS = 0; const f = () => { TICKS++; requestAnimationFrame(f); }; f(); });
    const held = await honk('hidden tab', q), other = await tab(); await ask(`activate/${other.id}`); await wait(300); const ticks = await q.evaluate('TICKS'), hidden = await q.evaluate('document.hidden'); await quiet('the tab is hidden with the horn held: it stops', held, q);
    const ran = await q.evaluate('TICKS') - ticks; check(hidden && ran < 3, 'the tab really was hidden, with no frames', `hidden ${hidden}, ${ran} frames in 1.5 s, events ${await q.evaluate('SEEN.join()')}`);
    await ask(`activate/${game.id}`); await until(q, '!document.hidden'); await quiet('and coming back does not bring it back', held, q); await q.keyboard.up('KeyH'); await again('after the hidden tab', q); ws.close();
  } finally { chrome.kill('SIGKILL'); await closed; fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); }
}
server.close(); console.log(bad ? `${bad} failed` : 'The horn lets go.'); process.exit(bad ? 1 : 0);
