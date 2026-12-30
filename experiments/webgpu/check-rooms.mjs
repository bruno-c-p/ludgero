// Two players in one room, one on WebGPU and the other on WebGL 2. Each has to see the other move, and the one on WebGPU has to come back
// to the room on WebGL 2 after losing the device. Run `npm ci` in servidor/ and build-wgsl.mjs first.
//   node experiments/webgpu/check-rooms.mjs [--rooms=8791] [--software] [--out=folder] [--save=folder]
// Each player has their own browser, as on two computers. Pages of one browser share its GPU process, and there every small step of an
// opening waits for the frames of the other page.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, SOFTWARE, chromium } from './browser.mjs';
import { servePlay } from './play.mjs';

const { values: o } = parseArgs({ options: { rooms: { type: 'string', default: '8791' }, software: { type: 'boolean' }, out: { type: 'string' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out/rooms') } } });
const version = f => createHash('sha256').update(fs.readFileSync(path.join(import.meta.dirname, '../..', f))).digest('hex').slice(0, 8); console.log(`room server ${version('servidor/src/sala.js')}, jogo.wasm ${version('game/blood/jogo.wasm')}`);
const state = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-rooms-')), slow = o.software ? 5 : 1, rest = ms => new Promise(r => setTimeout(r, ms)); let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, more); if (!ok) bad++; };
const server = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', o.rooms, '--persist-to', state], { cwd: path.join(import.meta.dirname, '../../servidor'), stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
process.on('exit', () => { try { process.kill(-server.pid); } catch { /* it is already gone */ } fs.rmSync(state, { recursive: true, force: true }); }); fs.mkdirSync(o.save, { recursive: true });
for (let i = 0; !await fetch(`http://localhost:${o.rooms}/sala/`).then(r => r.ok, () => false); i++) { if (i > 160) throw new Error('the room server did not open: run npm ci in servidor/'); await rest(250); }
const site = await servePlay({ out: o.out, rooms: +o.rooms }), launch = () => chromium().launch({ channel: 'chromium', args: o.software ? SOFTWARE : HARDWARE }), browsers = [await launch()], room = `gpu-${Date.now() % 1e7}`;
async function player(nick, query) {
  if (nick !== 'Ana') browsers.push(await launch()); const page = await (await browsers.at(-1).newContext({ viewport: o.software ? { width: 640, height: 360 } : { width: 800, height: 450 } })).newPage(); page.on('pageerror', x => check(false, `${nick}: page error`, String(x).slice(0, 300)));
  await page.addInitScript(nick => {
    localStorage.gtasl_telemetria = '0'; localStorage.gtasl_nome = JSON.stringify(nick); const real = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const { exports } = await real.apply(WebAssembly, a); const mine = { ...exports, jogo_novo() { window.E = mine; return window.J = exports.jogo_novo(); }, jogo_passo(...a) { window.FRAMES++; const t = performance.now(); try { return exports.jogo_passo(...a); } finally { window.LAST = performance.now(); window.BUSY += LAST - t; } } }; return { exports: mine }; }; window.FRAMES = window.BUSY = window.LAST = 0; window.N = k => E.jogo_numero(J, k);
    // The room refuses a jump that the message does not declare (docs/room-limits.md)
    window.JUMPS = 0; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (d) { if (typeof d === 'string' && d.includes('"j":1')) JUMPS++; return send.call(this, d); };
    // How often the page itself gets to draw: a click needs the button to stand still for two of these
    window.SEEN = window.GAP = 0; let seen = performance.now(); const beat = t => { SEEN++; const now = performance.now(); GAP = Math.max(GAP, now - seen); seen = now; requestAnimationFrame(beat); }; requestAnimationFrame(beat);
    // The opening, stage by stage. The time inside the game's step is the page's own work, and the rest is waiting for the GPU or for files
    window.STAGES = []; const look = () => { const text = document.getElementById('load')?.textContent.replace(/ ·.*|\d+/g, '').trim(), name = window.READY ? 'open' : text; if (name && name !== STAGES.at(-1)?.name) STAGES.push({ name, at: performance.now(), frames: FRAMES, busy: BUSY, files: performance.getEntriesByType('resource').length }); if (window.READY) clearInterval(timer); }, timer = setInterval(look, 250);
    window.story = () => { const now = { at: performance.now(), frames: FRAMES, busy: BUSY, files: performance.getEntriesByType('resource').length }; return STAGES.filter(s => s.name !== 'open').map((s, i) => { const to = STAGES[i + 1] || now; return `${s.name} ${((to.at - s.at) / 1000).toFixed(0)} s (${to.frames - s.frames} steps, ${((to.busy - s.busy) / 1000).toFixed(0)} s inside them, ${to.files - s.files} files)`; }).join('; ') + (window.READY ? '' : `. Last step ${((now.at - LAST) / 1000).toFixed(0)} s ago`); };
    // where this page draws the friend: the number 9 of a person is their number in the room
    window.friendAt = () => { for (let i = 0; i < N(18); i++) if (E.jogo_alguem(J, i, 9) > 0) return [E.jogo_alguem(J, i, 0), E.jogo_alguem(J, i, 1)]; return null; };
  }, nick);
  await page.goto(`${site.url}/blood/?mudo&q=0&light=0&escala=${o.software ? .25 : .5}&sala=${room}${o.software ? '&software&offscreen' : ''}${query}`); await page.waitForFunction('window.READY', null, { timeout: 90000 * slow, polling: 200 }); await page.waitForTimeout(300); console.log(`     ${nick} opened: ${await page.evaluate('story()')}`); return page;
}
/** Both a time and a number of frames of the game, because a simulated GPU draws less than one a second. */
const frames = async (p, n, ms) => { const from = await p.evaluate('FRAMES'); await rest(ms); await p.waitForFunction(n => FRAMES >= n, from + n, { timeout: 60000 * slow, polling: 50 }); };
/** Waits for the page that follows a loss. If it does not come, says which step it is on: the reload, the choice of a backend or the opening. */
async function reopened(p, limit) {
  const start = Date.now(), steps = [['reloaded', '!window.OLD'], ['chose a backend', '!window.OLD && window.RENDER'], ['opened', '!window.OLD && window.READY']], took = [];
  for (const [name, ready] of steps) {
    try { await p.waitForFunction(ready, null, { timeout: Math.max(1, limit - (Date.now() - start)), polling: 200 }); took.push(`${name} after ${((Date.now() - start) / 1000).toFixed(0)} s`); }
    catch { const now = await Promise.race([p.evaluate(() => ({ old: !!window.OLD, render: window.RENDER?.name, why: window.RENDER?.why || RENDER?.backend?.stopped, text: document.getElementById('load')?.textContent, frames: window.FRAMES, story: window.story?.(), hidden: document.hidden, recovery: sessionStorage.ludgero_recovery })), rest(20000).then(() => 'the page does not answer')]).catch(x => x.message); throw new Error(`the page after the loss never ${name} in ${limit / 1000} s: ${took.join(', ') || 'nothing before that'}. ${JSON.stringify(now)}`); }
  }
  await p.waitForTimeout(300); console.log(`     opened again: ${await p.evaluate('story()')}`); return took.join(', ');
}
/** A real click. The browser waits for a button that is visible, enabled, still and on top. The limit is 30 s and 120 frames of the page, or 90 s
 * without any, because a simulated GPU can hold the page for longer than 30 s. When it runs out, the error says what the button looked like. */
async function press(p, button) {
  const start = Date.now(), from = await p.evaluate(() => { GAP = 0; return SEEN; }); let done = false, seen = from, moved = start, last = null;
  const click = p.locator(button).click({ timeout: 0 }).then(() => { done = true; }), told = () => `${button}: ${seen - from} frames of the page in ${((Date.now() - start) / 1000).toFixed(1)} s, ${JSON.stringify(last)}`; click.catch(() => {});
  while (!done) {
    await Promise.race([click, rest(1000)]); if (done) break;
    const now = await Promise.race([p.evaluate(button => { const b = document.querySelector(button), r = b.getBoundingClientRect(), top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { seen: SEEN, gap: Math.round(GAP), game: FRAMES, box: [r.x, r.y, r.width, r.height].map(Math.round), disabled: b.disabled, onTop: b.contains(top), top: top?.id || top?.tagName }; }, button), rest(5000)]);
    if (now) { last = now; if (now.seen !== seen) { seen = now.seen; moved = Date.now(); } }
    if (Date.now() - moved > 90000) throw new Error(`the page drew nothing for 90 s. ${told()}`); if (Date.now() - start > 30000 && seen - from > 120) throw new Error(`could not be clicked. ${told()}`);
  }
  const { frames, gap } = await p.evaluate(from => ({ frames: SEEN - from, gap: GAP }), from); console.log(`     clicked ${button} after ${frames} frames of the page, ${((Date.now() - start) / 1000).toFixed(1)} s, the longest ${(gap / 1000).toFixed(1)} s`);
}
const inRoom = p => p.waitForFunction("document.getElementById('social').classList.contains('on')", null, { timeout: 20000 * slow }), friends = (p, n) => p.waitForFunction(n => document.querySelectorAll('.amigo').length === n, n, { timeout: 20000 * slow }).then(() => true, () => false);
const join = async p => { await press(p, '#slv'); await inRoom(p); await rest(900); if (!await p.evaluate("document.body.classList.contains('jogando')")) await press(p, '#sai'); if (!await p.evaluate("document.body.classList.contains('jogando')")) await press(p, '#play'); }, place = p => p.evaluate(() => [N(3), N(4)]);
try {
  const ana = await player('Ana', ''), beto = await player('Beto', '&render=webgl'); check(await ana.evaluate('RENDER.name') === 'webgpu' && await beto.evaluate('RENDER.name') === 'webgl2', 'one player on each backend');
  await join(ana); await join(beto); check(await friends(ana, 1) && await friends(beto, 1), 'both see one friend in the room'); await ana.evaluate('RENDER.backend.mostAhead = 0');
  await ana.evaluate(() => E.jogo_vai(J, 20, -45, 1, 15)); await beto.evaluate(() => E.jogo_vai(J, 23, -45, 1, 15)); for (const p of [ana, beto]) { await frames(p, 10, 2500); await p.evaluate(async () => (await import('/webgpu/replay/arrival.mjs')).untilReady('beside the friend', () => FRAMES, N)); }
  for (const [name, walker, watcher] of [['WebGL 2 sees WebGPU walk', ana, beto], ['WebGPU sees WebGL 2 walk', beto, ana]]) {
    const from = await place(walker); await walker.evaluate(() => E.jogo_tecla(J, 0, 1)); await frames(walker, 25, 2500); await walker.evaluate(() => E.jogo_tecla(J, 0, 0)); await frames(walker, 10, 1000); await frames(watcher, 15, 1000); const to = await place(walker), seen = await watcher.evaluate(() => friendAt()), far = seen ? Math.hypot(seen[0] - to[0], seen[1] - to[1]) : Infinity, walked = Math.hypot(to[0] - from[0], to[1] - from[1]);
    check(walked > 1 && far < 1.5, name, `walked ${walked.toFixed(1)} m, drawn ${far.toFixed(2)} m from where they are`);
  }
  for (const [name, p] of [['webgpu', ana], ['webgl2', beto]]) {
    const { png, ...d } = await p.evaluate(async ms => (await import('/webgpu/play/look.mjs')).look(ms), 60000 * slow); fs.writeFileSync(path.join(o.save, `${name}-drawn.png`), Buffer.from(png.split(',')[1], 'base64'));
    check(d.plausible && (!d.shown || d.shown.size === d.size && !d.shown.off), `${name} drew a picture of the city`, JSON.stringify(d)); if (!o.software) await p.screenshot({ path: path.join(o.save, `${name}.png`) }); // the canvas as the player sees it
  }
  // 2 km at once, past the 1,200 m that the room accepts without being told. A refused jump would leave the friend drawn at the old place
  const [old, told] = [await place(ana), await Promise.all([ana, beto].map(p => p.evaluate('JUMPS')))]; await ana.evaluate(() => E.jogo_vai(J, -1500, 1200, 1, 15)); await beto.evaluate(() => E.jogo_vai(J, -1497, 1200, 1, 15));
  for (const p of [ana, beto]) { await frames(p, 10, 2500); await p.evaluate(async () => (await import('/webgpu/replay/arrival.mjs')).untilReady('after the long jump', () => FRAMES, N)); } await frames(ana, 15, 1000); await frames(beto, 15, 1000);
  for (const [k, [name, p, watcher]] of [['webgpu', ana, beto], ['webgl2', beto, ana]].entries()) {
    const at = await place(p), seen = await watcher.evaluate(() => friendAt()), far = seen ? Math.hypot(seen[0] - at[0], seen[1] - at[1]) : Infinity, went = Math.hypot(at[0] - old[0], at[1] - old[1]), declared = await p.evaluate('JUMPS') - told[k];
    check(went > 1200 && declared > 0 && far < 1.5, `the room accepts a long jump from ${name}`, `${went.toFixed(0)} m, declared ${declared} times, drawn ${far.toFixed(2)} m from where they are`);
  }
  const b = await ana.evaluate(() => { const b = RENDER.backend; return { errors: b?.errors, stopped: b?.stopped, missing: b?.missing }; }); check(!b.stopped && !b.errors?.length && !b.missing?.length, 'no refused command with a friend on the screen', b.stopped || b.errors?.[0] || '');
  const ahead = await ana.evaluate('RENDER.backend.mostAhead'); console.log(`     at most ${ahead} submits waiting for the GPU since they met`); await rest(1200); const was = await place(ana), before = await beto.evaluate('FRAMES'); await ana.evaluate(() => { window.OLD = 1; RENDER.backend.device.destroy(); }); const steps = await reopened(ana, 90000 * slow);
  check(await ana.evaluate('RENDER.name') === 'webgl2', 'after losing the device, Ana is on WebGL 2', steps); const during = await beto.evaluate('FRAMES') - before; check(during > 0, 'Beto kept playing meanwhile', `${during} frames`); await inRoom(ana).then(() => check(true, 'and back in the room by herself'), () => check(false, 'and back in the room by herself')); check(await friends(ana, 1) && await friends(beto, 1), 'they see each other again'); const now = await place(ana); check(Math.hypot(now[0] - was[0], now[1] - was[1]) < 10, 'in the same place', `${Math.hypot(now[0] - was[0], now[1] - was[1]).toFixed(1)} m away`);
} catch (x) { check(false, 'finished', x.stack.slice(0, 700)); } finally { await Promise.all(browsers.map(b => b.close())); site.close(); }
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
