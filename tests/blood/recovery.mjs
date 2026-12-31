// Takes the WebGL context away from the running game and checks where the player lands. It starts its own server; run `npm ci` in servidor/ first.
// Usage: node tests/blood/recovery.mjs [cases] [--port=8792] [--photos=folder]
import { spawn } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module'; import { PROTO } from '../../game/js/proto.js';
const args = process.argv.slice(2), option = n => args.find(a => a.startsWith(`--${n}=`))?.split('=')[1], only = args.filter(a => !a.startsWith('--')), PHOTOS = option('photos'), PORT = option('port') || '8792', BASE = `http://localhost:${PORT}`, STATE = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-recovery-'));
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), wait = ms => new Promise(r => setTimeout(r, ms));
const server = spawn(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'dev', '--port', PORT, '--persist-to', STATE], { cwd: path.resolve(import.meta.dirname, '../../servidor'), stdio: 'ignore', detached: true, env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
process.on('exit', () => { try { process.kill(-server.pid); } catch { } fs.rmSync(STATE, { recursive: true, force: true }); }); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(130));
for (let i = 0; !await fetch(BASE + '/sala/').then(r => r.ok, () => false); i++) { if (i > 160) throw new Error('the server did not open: run npm ci in servidor/'); await wait(250); }
if (PHOTOS) fs.mkdirSync(PHOTOS, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'RUIM', name, more); if (!ok) bad++; };
const KEY = 'ludgero_recovery', room = () => `rec-${Date.now() % 1e7}-${Math.random() * 1000 | 0}`;

async function player(name, search = '', nick = '') {
  const c = await b.newContext({ viewport: { width: 960, height: 540 }, ...PHOTOS && { recordVideo: { dir: path.join(PHOTOS, 'video-' + name), size: { width: 960, height: 540 } } } }), p = await c.newPage();
  p.on('pageerror', x => check(false, `${name}: page error`, String(x).slice(0, 300)));
  await p.addInitScript(nick => {
    localStorage.gtasl_telemetria = '0'; if (nick) localStorage.gtasl_nome = JSON.stringify(nick);
    const real = WebAssembly.instantiate; WebAssembly.instantiate = async (...a) => { const { exports } = await real.apply(WebAssembly, a); return { exports: { ...exports, jogo_novo() { window.E = exports; return window.J = exports.jogo_novo(); } } }; };
    window.N = k => E.jogo_numero(J, k); window.me = () => ({ x: N(3), y: N(6), z: N(4), yaw: N(32), hour: N(29), foot: N(7), camera: Math.atan2(N(3) - N(70), N(4) - N(72)) });
    const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { const g = get.apply(this, a); if (this.id === 'tela') window.GL = g; return g; };
    // Loses the context while the page builds the programs. 'waiting': with the menu already there, and they stay unready from then on. 'gaveUp': they are never ready, and the GPU is lost before the cover, at the moment the page stops waiting for it
    if (sessionStorage.loseWhileBuilding) {
      const waiting = sessionStorage.loseWhileBuilding === 'waiting'; delete sessionStorage.loseWhileBuilding; const P = WebGL2RenderingContext.prototype, ask = P.getProgramParameter, READY_KHR = 0x91B1; P.getProgramParameter = function (o, k) { return k === READY_KHR && (window.OLD || !waiting) && !this.isContextLost() ? false : ask.call(this, o, k); };
      const lose = () => { window.OLD = 1; GL.getExtension('WEBGL_lose_context').loseContext(); }, warn = console.warn;
      if (!waiting) console.warn = (...a) => { warn(...a); if (!window.OLD && a[0] === 'the GPU did not report a program ready in time') lose(); };
      else document.addEventListener('DOMContentLoaded', () => { const text = document.getElementById('load'); new MutationObserver(() => { if (window.OLD || !/^Preparando os desenhos/.test(text.textContent)) return; window.OLD = 1; setTimeout(lose, 20); }).observe(text, { childList: true }); });
    }
    const Real = WebSocket; window.OPENED = 0; window.WebSocket = class extends Real { constructor(...a) { super(...a); window.OPENED++; } };
  }, nick);
  await p.goto(`${BASE}/blood/?mudo&escala=.4${search}`); await opened(p); return p;
}
const opened = p => p.waitForFunction('window.READY', null, { timeout: 90000, polling: 100 }), settle = p => p.waitForFunction('N(0)===1', null, { timeout: 30000, polling: 50 });
const play = async p => { if (!await p.evaluate("document.body.classList.contains('jogando')")) await p.locator('#play').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); };
const go = async (p, x, z, yaw = 1) => { await p.evaluate(a => E.jogo_vai(J, ...a, 15), [x, z, yaw]); await settle(p); await wait(1200); }; // longer than the second between two samples of the place
const lose = async p => { await p.evaluate(() => { window.OLD = 1; GL.getExtension('WEBGL_lose_context').loseContext(); }); };
const loseAndReopen = async p => { await lose(p); await p.waitForFunction('!window.OLD', null, { timeout: 15000, polling: 50 }); await opened(p); };
const turned = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))), apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), record = p => p.evaluate(k => JSON.parse(sessionStorage[k] ?? 'null'), KEY), photo = (p, n) => PHOTOS && p.screenshot({ path: path.join(PHOTOS, n + '.png') });
const codeInUrl = p => new URL(p.url()).searchParams.get('sala'), inRoom = p => p.evaluate("document.getElementById('social').classList.contains('on')"), cover = p => p.evaluate("document.querySelector('.so-pronta').textContent");
const joins = async p => { await p.locator('#slv').click(); await p.waitForFunction("document.getElementById('social').classList.contains('on')", null, { timeout: 15000 });
  await wait(900); if (!await p.evaluate("document.body.classList.contains('jogando')")) await p.locator('#sai').click(); await play(p); }; // alone in the room, the invitation panel stays open
const friends = (p, n) => p.waitForFunction(n => document.querySelectorAll('.amigo').length === n, n, { timeout: 15000 }).then(() => true, () => false);

const CASES = {
  async solo() {
    const p = await player('solo'); await play(p); await p.evaluate("document.exitPointerLock?.()"); await play(p); await go(p, 20, -45); await photo(p, 'solo-1-before');
    const before = await p.evaluate('me()'), saves = () => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('gtasl_') && !/rendeu|ritmo/.test(k)))), kept = await saves();
    await lose(p); await wait(500); await photo(p, 'solo-2-failure'); const text = JSON.stringify(await record(p)); check(text.includes('"room":""') && !/nome|telemetria|http/.test(text), 'solo: the record has no nickname, address or room', text);
    await p.waitForFunction('!window.OLD', null, { timeout: 15000 }); await opened(p); const after = await p.evaluate('me()'); await wait(500); await photo(p, 'solo-3-cover');
    check(apart(before, after) < 1.5 && Math.abs(after.y - before.y) < 1, 'solo: same place', `${apart(before, after).toFixed(2)} m`); check(Math.abs(after.hour - before.hour) < .1 && Math.abs(after.yaw - before.yaw) < .1, 'solo: same time of day and direction', `${after.hour.toFixed(2)} h`);
    check(await cover(p) === 'De volta onde tu parou', 'solo: the cover says so'); check(JSON.stringify(await saves()) === JSON.stringify(kept), 'solo: normal saves untouched'); const r = await record(p); check(r.place === null && r.failures.length === 1, 'solo: the place is spent');
    await play(p); await wait(700); const now = await p.evaluate('me()'); check(apart(before, now) < 1.5, 'solo: Jogar continues there'); check(turned(before.camera, now.camera) < .2 && turned(before.yaw, now.yaw) < .2, 'solo: the camera looks the same way', `${turned(before.camera, now.camera).toFixed(2)} rad`); await photo(p, 'solo-4-playing');
    await p.reload(); await opened(p); check(apart(before, await p.evaluate('me()')) > 10, 'solo: a normal reload starts at the usual place');
  },
  async unsafe() {
    const p = await player('unsafe'); await play(p); await go(p, 20, -45);
    await p.evaluate(() => { const yaw = N(13); E.jogo_vai(J, N(11) + 1.9 * Math.cos(yaw), N(12) - 1.9 * Math.sin(yaw), yaw, 15); }); await settle(p); await p.evaluate('E.jogo_carro(J)'); await p.waitForFunction('N(7)===0', null, { timeout: 15000 }); await wait(1200);
    const car = await p.evaluate('me()'); await loseAndReopen(p); const a = await p.evaluate('me()'); check(a.foot === 1 && apart(car, a) < 41, 'unsafe: from a car, on foot nearby', `${apart(car, a).toFixed(1)} m`);
    await play(p); const free = async name => { const from = await p.evaluate('me()'); await wait(700); const to = await p.evaluate('me()'); check(apart(from, to) < .2 && Math.abs(from.y - to.y) < .2, `unsafe: ${name}, nothing pushes the player`); }; await free('from a car');
    await p.evaluate(() => E.jogo_enfia(J, 30, N(6) - 30, 20)); await wait(1200); await loseAndReopen(p); await play(p); await free('from under the ground');
  },
  async repeated() {
    const p = await player('repeated'); await play(p); await go(p, 20, -45); const before = await p.evaluate('me()');
    await lose(p); await p.waitForFunction('!window.OLD', null, { timeout: 15000, polling: 20 }); await p.waitForFunction('window.GL&&window.J', null, { timeout: 60000, polling: 20 }); check(!await p.evaluate('!!window.READY'), 'repeated: the second failure comes while opening'); await loseAndReopen(p);
    check(apart(before, await p.evaluate('me()')) < 1.5, 'repeated: a failure while opening keeps the place'); await lose(p); await p.locator('#retry').waitFor({ timeout: 5000 }); await wait(4000); await photo(p, 'repeated-button');
    check(await p.evaluate('window.OLD') === 1, 'repeated: the third failure does not reload by itself'); let gaveUp = false; p.on('console', m => { gaveUp ||= m.text() === 'the GPU did not report a program ready in time'; });
    for (const when of ['waiting', 'gaveUp']) {
      await p.evaluate(w => { sessionStorage.loseWhileBuilding = w; }, when); await p.locator('#retry').click(); await p.waitForFunction('!window.OLD', null, { timeout: 15000 });
      await p.waitForFunction('window.OLD', null, { timeout: 60000, polling: 20 }); await wait(2500); const shown = await p.locator('#retry').isVisible(); await photo(p, 'repeated-' + when);
      check(shown && /^A placa de vídeo parou de novo/.test(await p.evaluate("document.getElementById('load').textContent")) && await p.evaluate('window.OLD') === 1 && gaveUp === (when === 'gaveUp'), `repeated: a failure while building the programs keeps the message and the button (${when})`); if (!shown) return;
    }
    await p.locator('#retry').click(); await p.waitForFunction('!window.OLD', null, { timeout: 15000 }); await opened(p); check(apart(before, await p.evaluate('me()')) < 2.5, 'repeated: by hand it returns to the place');
  },
  async room() {
    const code = room(), [ana, beto] = await Promise.all([player('ana', '&sala=' + code, 'Ana'), player('beto', '&sala=' + code, 'Beto')]); await joins(ana); await go(ana, 20, -45); await wait(500); await joins(beto); await friends(beto, 1); await wait(500); await go(beto, 20, 60); await photo(beto, 'room-1-before'); const before = await beto.evaluate('me()');
    await lose(beto); check(await friends(ana, 0), 'room: Ana sees Beto leave at the failure'); await beto.waitForFunction('!window.OLD', null, { timeout: 15000 }); await opened(beto);
    check(await beto.waitForFunction("document.getElementById('social').classList.contains('on')", null, { timeout: 15000 }).then(() => true, () => false) && codeInUrl(beto) === code, 'room: Beto is back in the same room'); check(await friends(ana, 1) && await friends(beto, 1), 'room: each sees the other once');
    await wait(2500); const after = await beto.evaluate('me()'); check(apart(before, after) < 1.5, 'room: the place is kept, not swapped for one beside Ana', `${apart(before, after).toFixed(2)} m, Ana at ${apart(after, await ana.evaluate('me()')).toFixed(0)} m`); check(await beto.evaluate('OPENED') === 1, 'room: one connection'); await photo(beto, 'room-2-cover');
    check(await cover(beto) === `De volta na sala ${code}`, 'room: the cover says so'); await play(beto); await wait(800); await photo(beto, 'room-3-playing'); check(turned(before.camera, await beto.evaluate('me().camera')) < .2, 'room: the camera looks the same way'); check(await inRoom(beto) && apart(before, await beto.evaluate('me()')) < 1.5, 'room: Jogar continues there, in the room');
    await beto.evaluate("document.getElementById('sls').click();document.getElementById('disim').click()"); await friends(ana, 0); await loseAndReopen(beto); await wait(3000); check(!await inRoom(beto) && await beto.evaluate('OPENED') === 0, 'room: whoever left does not come back');
  },
  async full() {
    const code = room(), p = await player('full', '&sala=' + code, 'Caio'); await joins(p); await lose(p); await wait(300); const others = [];
    for (let i = 0, refused = false; !refused; i++) {
      if (i > 500) throw new Error('the room took 500 players and never said it was full');
      const w = new WebSocket(`ws://localhost:${PORT}/sala/${code}`), answer = await new Promise((ok, no) => { w.onopen = () => w.send(JSON.stringify({ t: 'oi', v: PROTO, k: 'full-' + i, n: 'X' + i, a: 1, h: 15, c: 0 })); w.onmessage = m => ok(JSON.parse(m.data)); w.onerror = no; });
      refused = answer.t === 'nao' && answer.por === 'cheia'; others.push(w);
    }
    check(others.length > 1, 'full: the room took players before it refused one', String(others.length - 1));
    await p.waitForFunction('!window.OLD', null, { timeout: 15000 }); await opened(p); await p.waitForFunction("/encheu/.test(document.querySelector('.so-pronta').textContent)", null, { timeout: 15000 }).catch(() => { }); await wait(2500);
    check(await cover(p) === `A sala ${code} encheu` && !await inRoom(p) && await p.evaluate('OPENED') === 1, 'full: says so and does not insist', await cover(p)); for (const w of others) w.close();
    await p.goto(`${BASE}/blood/?mudo&escala=.4&sala=${code}`); await opened(p); await wait(1500); check(!await inRoom(p) && await p.evaluate('OPENED') === 0, 'full: opening the link again waits for the player');
  },
  async stale() {
    const code = room(), p = await player('stale', '&sala=' + code, 'Lia'), put = minutes => p.evaluate(([k, room, minutes]) => { sessionStorage[k] = JSON.stringify({ v: 1, at: Date.now() - minutes * 60e3, failures: [], place: { x: 20, y: 48.6, z: -45, yaw: 1, hour: 15, rain: 0, standing: true }, room }); }, [KEY, code, minutes]), near = async () => apart({ x: 20, z: -45 }, await p.evaluate('me()')) < 1.5;
    await put(20); await p.reload(); await opened(p); await wait(1500); check(await near() && await p.evaluate('OPENED') === 0, 'stale: after 20 min the place returns and the room waits for the player');
    await put(0); await p.goto(`${BASE}/blood/?mudo&escala=.4&sala=${code}`); await opened(p); await wait(1500); check(!await near() && await p.evaluate('OPENED') === 0 && await record(p) === null, 'stale: a link opened in the same tab ignores and erases it');
  },
};
await Promise.all(Object.entries(CASES).filter(([n]) => !only.length || only.includes(n)).map(async ([n, f]) => { const t = Date.now(); try { await f(); } catch (x) { check(false, n, x.stack.slice(0, 700)); } console.log(`   ${n}: ${((Date.now() - t) / 1000).toFixed(0)} s`); }));
for (const c of b.contexts()) await c.close(); await b.close(); console.log(bad ? `${bad} RUINS` : 'All good.'); process.exit(bad ? 1 : 0);
