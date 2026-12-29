// Stands still in the square, on a street and beside the cows, by day, at night and in the rain, and lists every sound the page starts: no animal in the background, and the rest still there.
// node tests/blood/animal_sounds.mjs [folder]   with the folder, writes 20 s of each quiet scene there as WAV. RAIZ=other/game listens to another version of the game.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(process.env.RAIZ || path.join(import.meta.dirname, '../../game')), FOLDER = process.argv[2], SECONDS = FOLDER ? 20 : 8;
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => server.on('listening', r));
let failures = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'RUIM', name, more); if (!ok) failures++; };
const BACKGROUND_ANIMAL = /^(grilo|sabia|bemtevi|pardal|rolinha|joaodebarro|queroquero|ticotico|corruira|sapo|ra$)/, MOO = /^vaca\d/;

// Follows each recipe from the worker to the buffer, so every source that starts has a name
const SPY = () => {
  const names = new WeakMap(); window.MADE = new Set(); window.STARTED = new Set(); window.HEARD = [];
  const W = window.Worker; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener('message', ({ data: m }) => { if (m?.n && m.d) { MADE.add(m.n); names.set(m.d, m.n); } }); } };
  const copy = AudioBuffer.prototype.copyToChannel; AudioBuffer.prototype.copyToChannel = function (d, ...a) { if (names.has(d)) names.set(this, names.get(d)); return copy.call(this, d, ...a); };
  const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { if (names.has(this.buffer)) STARTED.add(names.get(this.buffer)); return start.apply(this, a); };
  const tap = URL.createObjectURL(new Blob([`registerProcessor('tap',class extends AudioWorkletProcessor{process([e]){if(e[0])this.port.postMessage([e[0].slice(),(e[1]||e[0]).slice()]);return true}})`], { type: 'text/javascript' }));
  const connect = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) {
    if (d instanceof AudioDestinationNode) d.context.audioWorklet.addModule(tap).then(() => { const n = new AudioWorkletNode(d.context, 'tap', { numberOfOutputs: 0, channelCount: 2, channelCountMode: 'explicit' }); n.port.onmessage = m => HEARD.push(m.data); connect.call(this, n); window.RATE = d.context.sampleRate; });
    return connect.call(this, d, ...a);
  };
};
const PREPARE = `(async()=>{window.sleep=t=>new Promise(r=>setTimeout(r,t));for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
await T.pronto();T.e.jogo_estado(T.jogo,1);window.live=async s=>{const end=performance.now()+s*1000;let a=performance.now();while(a<end){await sleep(8);const t=performance.now();T.quadro(Math.min(.05,(t-a)/1000));a=t}};window.skip=async s=>{for(let i=0;i<s*20;i++){T.quadro(.05);if(i%20===0)await sleep(1)}}})()`;

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 320, height: 180 } }); page.on('pageerror', e => check(false, 'page error', String(e).slice(0, 300)));
await page.addInitScript(SPY); await page.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&som&escala=.2`); await page.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
await page.evaluate(PREPARE); await page.mouse.click(160, 90); await page.waitForFunction('window.RATE', null, { timeout: 30000 }); await page.evaluate(`import('../js/audio.js').then(a=>a.audio.pronto)`);

const go = (x, z, yaw, hour, rain = 0) => page.evaluate(async ([x, z, yaw, hour, rain]) => { T.e.jogo_vai(T.jogo, x, z, yaw, hour); T.e.jogo_tempo(T.jogo, rain, -1); await T.pronto(); await skip(rain ? 20 : 2); T.e.jogo_tempo(T.jogo, -1, hour); await live(2); HEARD.length = 0; }, [x, z, yaw, hour, rain]);
// what started since the last call, warm-up included: a loop starts once and never again
const started = () => page.evaluate('(()=>{const s=[...STARTED].sort();STARTED.clear();return s})()');
async function save(name) {
  const { rate, left, right } = await page.evaluate(() => { const H = HEARD.splice(0), join = k => { const d = new Int16Array(H.length * 128); H.forEach((q, i) => q[k].forEach((v, j) => { d[i * 128 + j] = Math.max(-1, Math.min(1, v)) * 32767; })); const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); }; return { rate: RATE, left: join(0), right: join(1) }; });
  const l = Buffer.from(left, 'base64'), r = Buffer.from(right, 'base64'), d = Buffer.alloc(44 + l.length * 2); d.write('RIFF'); d.writeUInt32LE(36 + l.length * 2, 4); d.write('WAVEfmt ', 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(2, 22); d.writeUInt32LE(rate, 24); d.writeUInt32LE(rate * 4, 28); d.writeUInt16LE(4, 32); d.writeUInt16LE(16, 34); d.write('data', 36); d.writeUInt32LE(l.length * 2, 40);
  for (let i = 0; i < l.length; i += 2) { l.copy(d, 44 + i * 2, i, i + 2); r.copy(d, 46 + i * 2, i, i + 2); } fs.mkdirSync(FOLDER, { recursive: true }); fs.writeFileSync(path.join(FOLDER, name + '.wav'), d);
}

const made = await page.evaluate('[...MADE]'), waste = made.filter(n => BACKGROUND_ANIMAL.test(n));
check(made.includes('vento') && !waste.length, 'startup computes no background animal', waste.join(' '));
check(made.some(n => MOO.test(n)), 'the moo of a cow that was hit is still computed');

const heard = new Set(await started());
for (const [name, x, z, yaw, hour, rain] of [['square-day', 41, -28, 1.4, 15], ['street-day', 60, -85, 2, 15], ['square-night', 41, -28, 1.4, 22], ['street-night', 60, -85, 2, 22], ['square-dawn', 41, -28, 1.4, 6.3], ['square-rainy-night', 41, -28, 1.4, 22, 1]]) {
  await go(x, z, yaw, hour, rain); await page.evaluate(`live(${SECONDS})`); if (FOLDER) await save(name);
  const s = await started(), animals = s.filter(n => BACKGROUND_ANIMAL.test(n)); s.forEach(n => heard.add(n)); check(!animals.length, `${name}: no background animal`, animals.join(' '));
}
await go(41, -28, 1.4, 15); await page.evaluate('T.e.jogo_tecla(T.jogo,0,1);live(2).then(()=>T.e.jogo_tecla(T.jogo,0,0))'); (await started()).forEach(n => heard.add(n));
for (const n of ['vento', 'folhas', 'chuva', 'pingos', 'passo_']) check([...heard].some(s => s.startsWith(n)), `still plays: ${n}`);

// Five minutes near the cows, in a few seconds. Nobody touches them, so none may moo
let cows = 0; for (const [x, z] of [[900, 900], [-900, 900], [900, -900], [-900, -900], [1300, 0], [0, 1300]]) { await go(x, z, 0, 15); await page.evaluate('skip(10)'); if (cows = await page.evaluate('T.n(T.GAME.cowCount)')) break; }
if (!cows) check(false, 'cows', 'found no pasture');
else {
  await page.evaluate('T.e.jogo_vai(T.jogo,T.n(T.GAME.firstCowX)+15,T.n(T.GAME.firstCowZ),0,15);T.pronto()'); await page.evaluate('STARTED.clear();skip(300)');
  check(!(await started()).some(n => MOO.test(n)), 'cows left alone do not moo', `${await page.evaluate('T.n(T.GAME.cowCount)')} cows`);
}
await browser.close(); server.close(); process.exit(failures ? 1 : 0);
