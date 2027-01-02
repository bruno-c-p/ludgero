import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { FROTA } from '../../game/js/frota/catalogo.js';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || path.join(import.meta.dirname, '../../game')), PHONE = process.argv.includes('--touch'), FOLDER = process.argv.slice(2).find(a => !a.startsWith('--'));
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp', mp3: 'audio/mpeg' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
let failures = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'RUIM', name, more); if (!ok) failures++; }, STALL = 250, wait = t => new Promise(r => setTimeout(r, t)), model = n => Object.keys(FROTA).indexOf(n);

const LISTEN = () => {
  let seed = 1; Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647; window.HEARD = []; window.FAILED = []; const tap = URL.createObjectURL(new Blob([`registerProcessor('tap',class extends AudioWorkletProcessor{process([e]){if(e[0])this.port.postMessage([currentFrame,e[0].slice(),(e[1]||e[0]).slice()]);return true}})`], { type: 'text/javascript' }));
  const W = window.AudioWorkletNode; window.AudioWorkletNode = class extends W { constructor(...a) { super(...a); this.addEventListener('processorerror', () => FAILED.push(a[1])); } };
  const connect = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) {
    if (d instanceof AudioDestinationNode) { window.CTX = d.context; d.context.audioWorklet.addModule(tap).then(() => { const n = new W(d.context, 'tap', { numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' }); n.port.onmessage = m => HEARD.push(m.data); connect.call(this, n); window.RATE = d.context.sampleRate; }); }
    return connect.call(this, d, ...a);
  };
};
const PREPARE = async () => {
  for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) T.gl[k] = () => { }; const m = T.gl.getExtension('WEBGL_multi_draw'); if (m) m.multiDrawElementsWEBGL = () => { };
  await T.pronto(); T.e.jogo_estado(T.jogo, 1); T.e.jogo_rua_vazia(T.jogo);
  window.V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k); window.sleep = t => new Promise(r => setTimeout(r, t)); window.steps = async (n, stop = () => false) => { for (let i = 0; i < n && !stop(); i++) { T.quadro(1 / 30); await sleep(3); } };
};
const BOARD = async type => {
  const ids = () => Array.from({ length: T.n(T.GAME.vehicleCount) }, (_, i) => V(i, T.VEHICLE.id)), find = id => ids().indexOf(id);
  for (let turn = 0; turn < 8 && T.n(T.GAME.onFoot) !== 0; turn++) {
    T.e.jogo_vai(T.jogo, 900 + turn * 9, 900, 0, 15); await T.pronto(); await steps(15); const had = new Set(ids()); for (let i = 0; i < 80 && !T.e.jogo_surge(T.jogo, type); i++) await steps(3); const id = ids().find(q => !had.has(q));
    for (const a of [2, -2]) { if (T.n(T.GAME.onFoot) === 0) break; const i = find(id), y = V(i, T.VEHICLE.heading); T.e.jogo_vai(T.jogo, V(i, T.VEHICLE.x) + a * Math.cos(y), V(i, T.VEHICLE.z) - a * Math.sin(y), 0, 15); await steps(6); T.e.jogo_carro(T.jogo); await steps(150, () => T.n(T.GAME.onFoot) === 0); }
  } await steps(40); return T.n(T.GAME.onFoot) === 0;
};
const PULL = () => { const H = HEARD.splice(0), join = k => { const d = new Float32Array(H.length * 128); H.forEach((q, i) => d.set(q[k], i * 128)); const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; let lost = 0; for (let i = 1; i < H.length; i++) lost += H[i][0] - H[i - 1][0] - 128; return { rate: RATE, lost: lost / RATE * 1000, left: join(1), right: join(2) }; };
const floats = q => { const u = Buffer.from(q, 'base64'); return new Float32Array(u.buffer.slice(u.byteOffset, u.byteOffset + u.length)); };
function save(name, l, r, rate) { const d = Buffer.alloc(44 + l.length * 4); d.write('RIFF'); d.writeUInt32LE(36 + l.length * 4, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22); d.writeUInt32LE(rate, 24); d.writeUInt32LE(rate * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(l.length * 4, 40); for (let i = 0; i < l.length; i++) { d.writeInt16LE(Math.max(-1, Math.min(1, l[i])) * 32767, 44 + i * 4); d.writeInt16LE(Math.max(-1, Math.min(1, r[i])) * 32767, 46 + i * 4); } fs.mkdirSync(FOLDER, { recursive: true }); fs.writeFileSync(path.join(FOLDER, name + '.wav'), d); }
const power = d => { let s = 0; for (const v of d) s += v * v; return 10 * Math.log10(s / d.length + 1e-12); };
function holes(d, rate) { const n = Math.round(rate * .004); let found = 0, run = 0; for (const v of d) { run = v === 0 ? run + 1 : 0; if (run === n) found++; } return found; }

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--enable-blink-features=AudioContextPlayoutStats,AudioContextPlaybackStats'] });
const context = await browser.newContext(PHONE ? { viewport: { width: 640, height: 320 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' } : { viewport: { width: 640, height: 360 } });
const page = await context.newPage(); page.setDefaultTimeout(120e3); page.on('pageerror', x => check(false, 'page error', String(x).slice(0, 300))); page.on('console', m => { if (/som/.test(m.text()) && m.type() === 'warning') check(false, 'sound warning', m.text()); });
await page.addInitScript(LISTEN); await page.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&som&escala=.2${PHONE ? '&fraco&leve' : ''}`); await page.waitForFunction('window.T&&T.jogo', null, { polling: 200 }); await page.evaluate(PREPARE);
const cdp = await context.newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
const SOUND = /\/(audio|som|output|sound_relay|engines|motor|dsp|sons|forja|batida)\.js/;
async function soundTime(work) {
  await cdp.send('Profiler.start'); const frames = await work(), { profile } = await cdp.send('Profiler.stop'), nodes = new Map(profile.nodes.map(n => [n.id, n])), up = new Map(); for (const n of profile.nodes) for (const c of n.children || []) up.set(c, n.id);
  const ours = new Map(), mine = id => { if (!ours.has(id)) ours.set(id, SOUND.test(nodes.get(id).callFrame.url) || up.has(id) && mine(up.get(id))); return ours.get(id); };
  let t = 0; profile.samples.forEach((id, i) => { if (mine(id)) t += profile.timeDeltas[i + 1] ?? 0; }); return { ms: t / 1000, frames };
}
const opening = await soundTime(async () => { if (PHONE) await page.touchscreen.tap(320, 160); else await page.mouse.click(320, 180); await page.waitForFunction('window.RATE'); await page.evaluate(`import('../js/audio.js').then(a=>(a.sfx.thunder=()=>{},a.audio.pronto)).then(()=>1)`); return 1; });
check(await page.evaluate(BOARD, model('gol')), 'got into the car');

const frames = (seconds, stall = 0) => page.evaluate(async ([seconds, stall]) => { let n = 0, next = performance.now() + 700; const end = performance.now() + seconds * 1000; let a = performance.now(); while (a < end) { await new Promise(requestAnimationFrame); const t = performance.now(); T.quadro(Math.min(.05, (t - a) / 1000)); a = t; n++; if (stall && t > next) { while (performance.now() < t + stall); next = performance.now() + 700; } } return n; }, [seconds, stall]);
const key = (k, on) => page.evaluate(([k, on]) => T.e.jogo_tecla(T.jogo, k, on), [k, on]), underruns = () => page.evaluate(() => { const s = CTX.playoutStats ?? CTX.playbackStats; return s ? s.fallbackFramesEvents ?? s.underrunEvents ?? null : null; });
async function scene(name, work, quietest, steady = true) {
  await page.evaluate('HEARD.length=0'); const before = await underruns(); await work(); await wait(100); const { rate, lost, left, right } = await page.evaluate(PULL), l = floats(left), r = floats(right), after = await underruns(); if (FOLDER) save(name, l, r, rate);
  check(power(l) > quietest, `${name}: sounds`, `${power(l).toFixed(1)} dB`); check(lost < STALL / 2 && !(steady && holes(l, rate)), `${name}: no hole in the sound`, `${lost.toFixed(0)} ms missing, ${holes(l, rate)} silences${before === null ? '' : `, ${after - before} underruns`}`); return { l, r, rate };
}
await scene('idle', () => frames(3), -60);
let drive; await scene('drive', async () => { await key(0, 1); drive = await soundTime(() => frames(6)); }, -45);
await scene('slow-frames', () => frames(5, STALL), -45); await key(0, 0);
console.log(`main thread: ${(drive.ms / drive.frames).toFixed(3)} ms of sound per frame in ${drive.frames} frames, ${opening.ms.toFixed(1)} ms from the first tap until every sound is ready`);
await page.evaluate(async () => { T.e.jogo_carro(T.jogo); await steps(150, () => T.n(T.GAME.onFoot) !== 0); T.e.jogo_vai(T.jogo, 41, -28, 1.4, 15); await T.pronto(); await steps(20); });
await scene('walk', async () => { await key(0, 1); await frames(3); await key(0, 0); }, -70);
await page.evaluate(async () => { T.e.jogo_tempo(T.jogo, 1, -1); for (let i = 0; i < 400; i++) { T.quadro(.05); if (i % 20 === 0) await sleep(1); } }); await scene('rain', () => frames(3), -50);
await scene('crash', async () => { await page.evaluate(() => import('../js/audio.js').then(a => a.sfx.crash(14, 45, 1, -28))); await frames(2); }, -45);
await page.evaluate(async () => { (await import('../js/audio.js')).som.ajusta('amb', 0); T.e.jogo_tempo(T.jogo, 0, -1); for (let i = 0; i < 600; i++) { T.quadro(.05); if (i % 20 === 0) await sleep(1); } });
const bang = () => page.evaluate(() => import('../js/audio.js').then(a => a.sfx.shot())), tail = ({ l, rate }) => { let at = 0; for (let i = 0; i < l.length; i++) if (Math.abs(l[i]) > Math.abs(l[at])) at = i; return power(l.slice(at + rate, at + 2 * rate)); };
const street = await scene('shot-street', async () => { await bang(); await frames(3); }, -45, false);
const inside = await page.evaluate(async () => {
  const [s, c] = [Math.sin(2.37142), Math.cos(2.37142)], nave = () => { const x = T.n(T.GAME.cameraX) - 13.6, z = T.n(T.GAME.cameraZ) + 3.1, side = c * x - s * z, along = s * x + c * z; return Math.abs(side) < 10.9 && along > -50.6 && along < -2.4 && T.n(T.GAME.cameraY) > 48.7; };
  for (const along of [-20, -12, -30, -40]) for (const side of [0, 3, -3]) { T.e.jogo_enfia(T.jogo, 13.6 + c * side + s * along, 49.2, -3.1 - s * side + c * along); await steps(12); if (nave()) { await steps(20); if (nave()) return true; } } return false;
}); check(inside, 'got into the church'); await wait(1500);
const church = await scene('shot-church', async () => { await bang(); await frames(3); }, -45, false);
check(tail(church) > tail(street) + 6, 'the church echoes', `${tail(church).toFixed(1)} dB a second later, ${tail(street).toFixed(1)} dB in the street`);
check(!(await page.evaluate('FAILED')).length, 'the audio thread never failed');
await browser.close(); server.close(); process.exit(failures ? 1 : 0);
