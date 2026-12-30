// The visit report without a browser: the inline script of index.html and its worker run with a clock the test moves, and the server's own rules read what they send. node --test tests/blood/visit.mjs
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import vm from 'node:vm';
import { createPace } from '../../game/blood/pace.js'; import { createGpuTimer } from '../../game/blood/gpu_time.js'; import { gpuModel } from '../../game/blood/ambiente.js'; import { readVisit, summarizeVisits, STAGES } from '../../servidor/src/visits.js';

const HTML = fs.readFileSync(new URL('../../game/blood/index.html', import.meta.url), 'utf8'), SCRIPT = /<script id="visit">(.*?)<\/script>/s.exec(HTML)[1], WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:143.0) Gecko/20100101 Firefox/143.0';
const LOADING = ['pagina', 'compilado', 'nascido', 'mundo', 'fotos', 'cidade', 'aberto'];

const SEEN = '"visto"', newDevice = () => Object.defineProperties({}, { getItem: { value(k) { return this[k] ?? null; } }, setItem: { value(k, v) { this[k] = v; } }, removeItem: { value(k) { delete this[k]; } } });
/** `choice` undefined is a device that never saw the notice. `stored` is the device, to open a second visit on it. */
function open({ nav = {}, choice = SEEN, keepalive = true, status = 204, stored = newDevice() } = {}) {
  if (choice !== undefined && choice !== null) stored.gtasl_telemetria = choice;
  let t = 40, stuck = false; const sent = [], heard = {}, timers = [], channels = [], inbox = []; let worker = null;
  const post = via => (url, o) => { sent.push({ via, url, ...JSON.parse(o.body) }); return Promise.resolve({ status }); };
  class Channel { constructor() { channels.push(this); } postMessage(data) { for (const c of channels) if (c !== this) c.onmessage?.({ data }); } }
  class Request { } if (keepalive) Object.defineProperty(Request.prototype, 'keepalive', { get() { return false; } });
  class Blob { constructor(parts) { this.text = parts.join(''); } }
  const document = { hidden: false, querySelector: () => ({ href: 'https://jogo.test/blood/ponte.js?v=abcdefabcdef' }) }, performance = { now: () => t };
  class Worker {
    constructor(blob) { const self = this; this.live = true; this.inner = vm.createContext({ performance, BroadcastChannel: Channel, fetch: post('worker'), close: () => { self.live = false; }, setInterval: (f, ms) => timers.push({ f, ms, at: t + ms }), postMessage: data => inbox.push(() => self.live && self.onmessage({ data: structuredClone(data) })) }); vm.runInContext(blob.text, this.inner); worker = this; }
    postMessage(data) { if (this.live) this.inner.onmessage({ data: structuredClone(data) }); } terminate() { this.live = false; }
  }
  const window = { Worker }, navigator = { maxTouchPoints: 0, deviceMemory: 8, webdriver: false, sendBeacon: (url, b) => post('beacon')(url, { body: b.text }) && true, ...nav };
  vm.runInNewContext(SCRIPT, { window, document, navigator, performance, Request, Blob, Worker, URL: { createObjectURL: b => b }, BroadcastChannel: Channel, crypto, location: { origin: 'https://jogo.test' }, fetch: post('page'), localStorage: stored, addEventListener: (n, f) => { heard[n] = f; } });
  const deliver = () => { while (!stuck && inbox.length) inbox.shift()(); };
  const wait = ms => { for (const end = t + ms; t < end;) { t += 50; for (const x of timers) if (t >= x.at) { x.at += x.ms; if (worker.live) x.f(); } deliver(); } };
  return { visit: window.VISIT, sent, stored, wait, last: () => sent.at(-1), alive: () => !!worker?.live, freeze(ms) { stuck = true; wait(ms); stuck = false; deliver(); }, lock: ms => { stuck = true; wait(ms); }, sleep(ms) { t += ms; }, fire: n => heard[n]?.({}), hide(v) { document.hidden = v; heard.visibilitychange(); } };
}
const read = d => { const { via, url, ...report } = d; return readVisit(report, WIN); }, load = p => { for (const k of LOADING) { p.wait(1000); p.visit.mark(k); } };

test('stages are recorded in order, once, and the server accepts every report', () => {
  const p = open(); assert.equal(p.sent.length, 1); assert.deepEqual(p.sent[0].stages, [40, ...Array(7).fill(null)]);
  p.wait(1000); p.visit.mark('pagina'); p.visit.mark('compilado'); p.wait(1000); p.visit.mark('pagina'); p.visit.mark('mundo'); p.visit.mark('nascido'); p.visit.mark('mundo'); p.wait(500); p.visit.mark('aberto'); p.visit.mark('cidade');
  assert.deepEqual(p.last().stages, [40, 1040, 1040, null, 2040, null, null, 2540]); assert.equal(p.last().stages.length, STAGES.length);
  for (const d of p.sent) assert.ok(read(d)); assert.equal(read(p.last()).data.navegador, 'firefox'); assert.equal(read(p.last()).data.sistema, 'windows');
});
test('an abandoned load reports where it stopped and after how long, once per goodbye', () => {
  for (const [keepalive, via] of [[true, 'page'], [false, 'beacon']]) {
    const p = open({ keepalive }); p.wait(2000); p.visit.mark('pagina'); p.wait(3000); const n = p.sent.length; p.fire('pagehide'); p.hide(true);
    assert.equal(p.sent.length, n + 1); assert.equal(p.last().via, via); assert.equal(p.last().ms, 5040);
    const [g] = summarizeVisits([read(p.last()).data]); assert.equal(g.playable, 0); assert.deepEqual(g.stopped, { page: { visits: 1, after: 5 } }); assert.equal(g.gpu, 'unknown');
  }
});
const waiting = p => Object.keys(p.stored).filter(k => k.startsWith('ludgero_tel_visit_'));
test('a first visit sends nothing until the notice is on screen, then everything at once', () => {
  for (const keepalive of [true, false]) {
    const p = open({ choice: null, keepalive }); p.wait(1000); p.visit.mark('pagina'); p.wait(12000); p.freeze(30000); p.wait(1000); p.visit.mark('compilado'); p.hide(true); p.hide(false); assert.deepEqual(p.sent, []); assert.equal(waiting(p).length, 1);
    p.visit.noticed(); assert.equal(p.sent.length, 1); const d = p.last(); assert.deepEqual(d.stages.slice(0, 2), [40, 1040]); assert.equal(d.late, 0); assert.equal(d.freezes[0], 1); assert.ok(read(d)); assert.deepEqual(waiting(p), []);
  }
});
test('a first visit that dies on the logo is told by the next one, after its notice, as a late one', () => {
  const a = open({ choice: null }); a.wait(3000); a.lock(9000); const b = open({ choice: null, stored: a.stored }); b.wait(2000); assert.deepEqual([...a.sent, ...b.sent], []); assert.equal(waiting(b).length, 2);
  b.visit.noticed(); assert.deepEqual(b.sent.map(d => [d.late, d.stages[1]]), [[1, null], [0, null]]); assert.notEqual(b.sent[0].id, b.sent[1].id); assert.ok(b.sent[0].ms >= 2500 && b.sent[0].ms <= 3100, `${b.sent[0].ms}`);
  const [g] = summarizeVisits(b.sent.map(d => read(d).data)); assert.equal(g.late, 1); assert.equal(g.stopped.start.visits, 2);
});
test('what waited goes out at once on a visit that already has a choice, and once only', async () => {
  const a = open({ choice: null }); a.wait(1000); const b = open({ stored: a.stored }); assert.deepEqual(b.sent.map(d => d.late), [0, 1]); await null; await null; assert.deepEqual(waiting(b), []); assert.deepEqual(open({ stored: a.stored }).sent.map(d => d.late), [0]);
});
test('opting out sends nothing ever and clears what waited', () => {
  const a = open({ choice: null }); a.wait(1000); const b = open({ choice: null, stored: a.stored }); b.wait(1000); b.stored.gtasl_telemetria = '0'; b.visit.stop(); load(b); b.wait(20000); b.fire('pagehide'); assert.deepEqual(waiting(b), []);
  const c = open({ choice: null, stored: a.stored }); load(c); c.visit.noticed(); c.fire('pagehide'); assert.deepEqual([...a.sent, ...b.sent, ...c.sent], []); assert.deepEqual(waiting(c), []);
  const d = open({ choice: null }); d.wait(1000); assert.equal(waiting(d).length, 1); const e = open({ choice: null, nav: { doNotTrack: '1' }, stored: d.stored }); assert.deepEqual(e.sent, []); assert.deepEqual(waiting(e), [], 'cleared before any module loads');
});
test('at most five visits wait on the device', () => { const { stored } = open({ choice: null }); for (let i = 0; i < 8; i++) open({ choice: null, stored }); assert.equal(waiting({ stored }).length, 5); });
test('with collection off nothing is sent, not even the early report', () => {
  for (const o of [{ choice: '0' }, { nav: { doNotTrack: '1' } }, { nav: { globalPrivacyControl: true } }, { nav: { webdriver: true } }]) { const p = open(o); load(p); p.wait(20000); p.visit.lost(false); p.hide(true); p.fire('pagehide'); assert.deepEqual(p.sent, [], JSON.stringify(o)); assert.equal(p.alive(), false); }
  assert.equal(open({ choice: '1', nav: { doNotTrack: '1' } }).sent.length, 1);
});
test('turning it off halfway silences the page and the worker, even in a frozen tab', () => {
  const p = open(); p.wait(1000); const n = p.sent.length; p.stored.gtasl_telemetria = '0'; p.visit.stop(); p.freeze(30000); p.fire('pagehide'); assert.equal(p.sent.length, n);
  const q = open(); q.wait(1000); const m = q.sent.length; q.stored.gtasl_telemetria = '0'; q.wait(600); assert.equal(q.alive(), false); q.wait(20000); q.fire('pagehide'); assert.equal(q.sent.length, m);
  q.stored.gtasl_telemetria = '1'; q.visit.start(); q.wait(1000); assert.equal(q.alive(), true);
});
test('a freeze is counted with its length, apart for loading and playing', () => {
  const p = open(); p.wait(1000); p.freeze(3000); p.wait(1000); load(p); p.wait(1000); p.freeze(2000); p.freeze(500); p.wait(1000); p.fire('pagehide');
  const [a, b, c, d] = p.last().freezes; assert.equal(a, 1); assert.ok(b >= 2500 && b <= 3000, `${b}`); assert.equal(c, 1); assert.ok(d >= 1500 && d <= 2100, `${d}`);
});
test('a report that comes due during a freeze waits until the freeze is counted', () => {
  const p = open(); load(p); p.wait(1500); p.freeze(4000); p.wait(1000); const page = p.sent.filter(d => d.via === 'page' && d.ms > 10000); assert.equal(page.length, 1); assert.equal(page[0].freezes[2], 1);
});
test('a tab closed while frozen has already reported the freeze', () => {
  const p = open(); p.wait(2000); p.visit.mark('pagina'); p.wait(600); const n = p.sent.length; p.lock(21000); assert.equal(p.sent.length, n + 2);
  const d = p.last(); assert.equal(d.via, 'worker'); assert.equal(d.frozen, 1); assert.ok(d.freezes[1] >= 20000); assert.ok(d.ms >= 22000); const [g] = summarizeVisits([read(d).data]); assert.equal(g.freezes.frozenAtLast, 1); assert.ok(g.freezes.loading.longest >= 20);
});
test('sleep and a hidden tab are not freezes, and time in the background is told apart', () => {
  const p = open(); p.wait(1000); p.sleep(3600e3); p.wait(2000); assert.deepEqual(p.sent.filter(d => d.via === 'worker'), []);
  const q = open(); q.wait(1000); q.hide(true); q.freeze(30000); q.hide(false); q.wait(1000); load(q); assert.deepEqual(q.last().freezes, [0, 0, 0, 0]); assert.equal(q.last().away, 30000); assert.equal(q.last().stages.at(-1), q.last().ms);
});
test('a long visit keeps reporting, ever more rarely, and stops where telemetry is off', async () => {
  const p = open(); load(p); p.wait(3600e3); assert.ok(p.sent.length >= 8 && p.sent.length <= 16, `${p.sent.length}`);
  const q = open({ status: 404 }); await null; await null; load(q); q.fire('pagehide'); assert.equal(q.sent.length, 1);
});
test('the frame rate goes with the settings it was measured on', () => {
  const pace = createPace(), light = { q: 0, scale: 50, auto: 85, limit: 0, eased: 1, fold: 0 }, nice = { ...light, q: 2, scale: 100 }; pace.add(light, 6, 1); assert.equal(pace.longest(), null);
  const split = { engine: 31.52, js: 1.18, draws: 843, gpu: null }, none = { engine: null, js: null, draws: null, gpu: null };
  for (let i = 0; i < 80; i++) pace.add(light, i % 8 ? 6.2 : 2.9, .5, { ...split, gpu: i === 40 ? 118.04 : null, engine: i % 8 ? 31.52 : 90 }); for (let i = 0; i < 20; i++) pace.add(nice, 60, .5); assert.deepEqual(pace.longest(), { ...light, seconds: 41, fps: 6, low: 3, engine: 31.5, js: 1.2, draws: 840, gpu: 118 }); const bare = createPace(); bare.add(light, 6, 9); assert.deepEqual(bare.longest(), { ...light, seconds: 9, fps: 6, low: 6, ...none });
  const p = open(); p.visit.follow(pace.longest); p.visit.gpu('intel', 'intel hd 4xx'); load(p); const [g] = summarizeVisits([read(p.last()).data]); assert.deepEqual(g.play, [{ ...light, visits: 1, fps: 6, low: 3, engine: 31.5, js: 1.2, draws: 840, gpu: 118 }]); assert.equal(g.gpu, 'intel'); assert.deepEqual(g.models, { 'intel hd 4xx': 1 });
});
test('the GPU is timed on one frame every 2 s, without waiting, and an unreliable time is dropped', () => {
  let ready = false, disjoint = false, live = 0; const calls = [], gl = { QUERY_RESULT_AVAILABLE: 1, QUERY_RESULT: 2, getExtension: () => ({ TIME_ELAPSED_EXT: 3, GPU_DISJOINT_EXT: 4 }), createQuery: () => (live++, {}), deleteQuery: () => { live--; }, beginQuery: () => calls.push('begin'), endQuery: () => calls.push('end'), getQueryParameter: (q, k) => k === 1 ? ready : 12.5e6, getParameter: () => disjoint };
  assert.equal(createGpuTimer({ getExtension: () => null }), null); const g = createGpuTimer(gl), frame = t => { g.begin(t); g.end(); }; frame(0); frame(16); assert.deepEqual(calls, ['begin', 'end']); assert.equal(g.read(), null); ready = true; assert.equal(g.read(), 12.5); assert.equal(g.read(), null);
  frame(1000); assert.equal(calls.length, 2); frame(2000); assert.equal(calls.length, 4); disjoint = true; assert.equal(g.read(), null); assert.equal(live, 0);
});
test('losing the GPU context is reported at once', () => { const p = open(); load(p); p.visit.lost(false); assert.equal(summarizeVisits([read(p.last()).data])[0].contextLost, 1); });
test('the GPU model keeps only family and generation', () => {
  for (const [renderer, model] of [['ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'intel uhd 6xx'], ['ANGLE (Intel, Intel(R) HD Graphics Direct3D11 vs_5_0 ps_5_0)', 'intel hd'], ['Intel(R) HD Graphics 400, or similar', 'intel hd 4xx'], ['ANGLE (NVIDIA, NVIDIA GeForce GTX 1650 (0x00001F82) Direct3D11 vs_5_0 ps_5_0, D3D11)', 'geforce gtx 16xx'], ['AMD Radeon RX 580', 'radeon rx 5xx'], ['Adreno (TM) 650', 'adreno 6xx'], ['Mali-G78', 'mali 7x'], ['ANGLE (Apple, ANGLE Metal Renderer: Apple M1 Pro, Unspecified Version)', 'apple m1'], ['Apple GPU', 'apple'], ['Fulano 9000', null], ['', null]]) assert.equal(gpuModel(renderer), model, renderer);
});
test('the server refuses anything outside the list of fields', () => {
  const p = open(); load(p); const { via, url, ...good } = p.last(), play = { q: 0, scale: 50, auto: 100, limit: 0, eased: 0, fold: 0, seconds: 9, fps: 6, low: 3, engine: 1.5, js: 0, draws: 10, gpu: null }; assert.ok(readVisit({ ...good, play }, WIN));
  for (const bad of [{ v: 2 }, { id: 'x' }, { ms: -1 }, { ms: 1.5 }, { extra: 1 }, { gpu: 'ANGLE' }, { gpu: 'fulano' }, { model: 'Intel(R)' }, { memory: 7 }, { stages: [] }, { stages: [null, 1, 2, 3, 4, 5, 6, 7] }, { stages: [9, 1, null, null, null, null, null, null] }, { frozen: 2 }, { freezes: [1, 2] }, { lost: 3 }, { late: 2 }, { play: {} }, { play: { ...play, q: 3 } }, { play: { ...play, fps: '6' } }, { play: { ...play, engine: -1 } }, { play: { ...play, gpu: 'x' } }, { play: { ...play, draws: 1.5 } }, { play: { ...play, room: 'x' } }]) assert.equal(readVisit({ ...good, ...bad }, WIN), null, JSON.stringify(bad));
  for (const x of [null, [], 'x', 1, undefined]) assert.equal(readVisit(x, WIN), null); const { data } = readVisit(good, WIN + ' fulano@exemplo.test'); assert.doesNotMatch(JSON.stringify(data), /Mozilla|fulano/); assert.equal('id' in data, false);
});
