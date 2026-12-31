import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, serve } from '../webgpu/browser.mjs';
import { ledger } from '../webgpu/play/ledger.mjs';

const { values: o } = parseArgs({ options: { minutes: { type: 'string', default: '15' }, every: { type: 'string', default: '30' }, query: { type: 'string', default: 'q=0' }, renderer: { type: 'string', default: 'ANGLE (ARM, Mali-G57 MC2, OpenGL ES 3.2)' }, size: { type: 'string', default: '780x360' }, save: { type: 'string', default: path.join(import.meta.dirname, 'out') }, name: { type: 'string', default: 'session' }, browser: { type: 'string' }, throttle: { type: 'string', default: '1' }, telemetry: { type: 'boolean' }, 'no-collect': { type: 'boolean' }, stacks: { type: 'boolean' }, sampled: { type: 'boolean' }, hour: { type: 'string' }, shots: { type: 'boolean' }, stops: { type: 'string' }, game: { type: 'string', default: path.join(import.meta.dirname, '../../game') } } });
const [width, height] = o.size.split('x').map(Number), rest = ms => new Promise(r => setTimeout(r, ms)), UNIT = { B: 2 ** -20, KB: 2 ** -10, MB: 1, GB: 1024 };
const ANDROID = 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
const STOPS = o.stops ? o.stops.split(';').map(p => p.split(',').map(Number)) : [[60, -85], [-123, -430], [420, -640], [900, 700], [250, 1450], [-700, 900], [-1500, 1200], [-950, -150], [-400, -900], [41, -28]];

function footprint(pid) {
  try {
    const text = execFileSync('footprint', ['-p', String(pid)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }), m = /Footprint: ([\d.]+) (B|KB|MB|GB)/.exec(text), parts = {};
    for (const l of text.split('\n')) { const r = /^\s*([\d.]+) (B|KB|MB|GB)\s+[\d.]+ (?:B|KB|MB|GB)\s+[\d.]+ (?:B|KB|MB|GB)\s+\d+\s+(.+?)\s*$/.exec(l); if (r && r[3] !== 'TOTAL' && r[1] * UNIT[r[2]] >= 1) parts[r[3]] = Math.round(r[1] * UNIT[r[2]]); }
    return m ? { all: Math.round(m[1] * UNIT[m[2]]), parts } : null;
  } catch { return null; }
}

function watch(renderer, telemetry, stacks, sampled) {
  localStorage.gtasl_telemetria = telemetry ? '1' : '0';
  const S = window.SESSION = { gl: {}, nodes: {}, decoded: 0, decodedEver: 0, workers: 0, contexts: 0, route: [], lost: 0, restored: 0, errors: [], frames: 0, worst: 0 };
  const P = WebGL2RenderingContext.prototype, ask = P.getParameter; if (renderer) { const extension = P.getExtension; P.getParameter = function (k) { return k === 37446 ? renderer : ask.call(this, k); }; P.getExtension = function (n) { return /bptc|rgtc|s3tc/.test(n) ? null : extension.call(this, n); }; }
  const LIVE = Symbol('live'), born = (kind, x) => { if (x && typeof x === 'object') { x[LIVE] = 1; S.gl[kind] = (S.gl[kind] || 0) + 1; } return x; }, died = (kind, x) => { if (x?.[LIVE]) { x[LIVE] = 0; S.gl[kind]--; } };
  const WHO = Symbol('who'), who = x => { if (stacks && x) { Error.stackTraceLimit = 40; x[WHO] = new Error().stack.split('\n').map(l => /at (?:jogo\.wasm\.)?(\S+) \((?:wasm:\/\/|.*jogo\.wasm)/.exec(l)?.[1] || /\/(\w+\.js)[^:]*:(\d+)/.exec(l)?.slice(1).join(':')).filter(Boolean).slice(0, 9).join(' < '); } return x; };
  for (const kind of ['Texture', 'Buffer', 'VertexArray', 'Framebuffer', 'Renderbuffer', 'Program', 'Shader', 'Query', 'Sampler']) {
    const make = P[`create${kind}`], drop = P[`delete${kind}`]; P[`create${kind}`] = function (...a) { return who(born(kind, make.apply(this, a))); }; P[`delete${kind}`] = function (x) { died(kind, x); return drop.call(this, x); };
  }
  const KIND = { 0x8229: 'R8', 0x822B: 'RG8', 0x8058: 'RGBA8', 0x8C43: 'SRGB8_A8', 0x881A: 'RGBA16F', 0x8C3A: 'R11F_G11F_B10F', 0x81A5: 'DEPTH16', 0x81A6: 'DEPTH24', 0x8CAC: 'DEPTH32F', 0x8E8C: 'BC7', 0x8E8D: 'BC7 sRGB', 0x8DBD: 'BC5', 0x93B0: 'ASTC 4x4', 0x93D0: 'ASTC 4x4 sRGB', 0x9272: 'EAC RG11' }, BOUND = { 0x8892: 0x8894, 0x8893: 0x8895, 0x8F36: 0x8F36, 0x8F37: 0x8F37, 0x88EB: 0x88ED, 0x88EC: 0x88EF };
  const textures = new Map(), buffers = new Map(), stored = P.texStorage2D, stored3 = P.texStorage3D, filled = P.bufferData, unmake = P.deleteTexture, unfill = P.deleteBuffer;
  P.texStorage2D = function (target, levels, format, w, h) { const t = ask.call(this, 0x8069); if (t) textures.set(t, { format: KIND[format] || `0x${format.toString(16)}`, w, h, layers: 1, levels }); return stored.call(this, target, levels, format, w, h); };
  P.texStorage3D = function (target, levels, format, w, h, layers) { const t = ask.call(this, 0x8C1D); if (t) textures.set(t, { format: KIND[format] || `0x${format.toString(16)}`, w, h, layers, levels }); return stored3.call(this, target, levels, format, w, h, layers); };
  P.bufferData = function (target, d, ...a) { const b = ask.call(this, BOUND[target]); if (b) buffers.set(b, typeof d === 'number' ? d : d?.byteLength || 0); return filled.call(this, target, d, ...a); };
  P.deleteTexture = function (t) { textures.delete(t); return unmake.call(this, t); }; P.deleteBuffer = function (b) { buffers.delete(b); return unfill.call(this, b); };
  const USED = Symbol('used');
  if (sampled) {
    const units = [], samplers = new WeakMap(); let unit = 0, current = null;
    const active = P.activeTexture, bind = P.bindTexture, use = P.useProgram, set = P.uniform1i, value = P.getUniform, extension = P.getExtension;
    P.activeTexture = function (u) { unit = u - 0x84C0; return active.call(this, u); }; P.bindTexture = function (target, t) { (units[unit] ||= {})[target] = t; return bind.call(this, target, t); };
    P.useProgram = function (p) { current = p; return use.call(this, p); }; P.uniform1i = function (l, v) { if (current) samplers.delete(current); return set.call(this, l, v); };
    const TARGET = { 0x8B5E: 0x0DE1, 0x8B62: 0x0DE1, 0x8DD2: 0x0DE1, 0x8DCA: 0x0DE1, 0x8DC1: 0x8C1A, 0x8DC4: 0x8C1A, 0x8B60: 0x8513, 0x8B5F: 0x806F };
    const mark = gl => {
      if (!current) return; let l = samplers.get(current);
      if (!l) { l = []; for (let i = gl.getProgramParameter(current, 0x8B86); i--;) { const u = gl.getActiveUniform(current, i), target = u && TARGET[u.type]; if (target) for (let k = 0; k < u.size; k++) l.push([value.call(gl, current, gl.getUniformLocation(current, u.size > 1 ? u.name.replace('[0]', `[${k}]`) : u.name)), target]); } samplers.set(current, l); }
      for (const [at, target] of l) { const t = units[at]?.[target]; if (t) t[USED] = (t[USED] || 0) + 1; }
    };
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) { const real = P[name]; P[name] = function (...a) { mark(this); return real.apply(this, a); }; }
    P.getExtension = function (n) { const x = extension.call(this, n); if (x && /multi_draw/i.test(n) && !x.marked) { x.marked = 1; const gl = this, X = Object.getPrototypeOf(x); for (const name of Object.getOwnPropertyNames(X)) if (/^multiDraw/.test(name)) { const real = X[name]; X[name] = function (...a) { mark(gl); return real.apply(this, a); }; } } return x; };
  }
  S.inventory = () => ({ textures: [...textures].map(([t, v]) => ({ ...v, who: t[WHO], used: t[USED] || 0 })).sort((a, b) => b.w * b.h * b.layers - a.w * a.h * a.layers), buffers: stacks ? [...buffers].map(([b, n]) => ({ n, who: b[WHO] })).sort((a, b) => b.n - a.n) : [...buffers.values()].sort((a, b) => b - a) });
  const fence = P.fenceSync, unfence = P.deleteSync; P.fenceSync = function (...a) { return born('Sync', fence.apply(this, a)); }; P.deleteSync = function (x) { died('Sync', x); return unfence.call(this, x); };
  const collected = new FinalizationRegistry(([kind, n]) => { if (kind === 'decoded') S.decoded -= n; else S.nodes[kind]--; });
  const node = (kind, x) => { S.nodes[kind] = (S.nodes[kind] || 0) + 1; collected.register(x, [kind, 0]); return x; }, sound = b => { const n = b.length * b.numberOfChannels * 4; S.decoded += n; S.decodedEver += n; collected.register(b, ['decoded', n]); return b; };
  const A = BaseAudioContext.prototype;
  for (const name of Object.getOwnPropertyNames(A)) {
    if (!/^create/.test(name) || name === 'createPeriodicWave') continue; const real = A[name];
    A[name] = name === 'createBuffer' ? function (...a) { return sound(real.apply(this, a)); } : function (...a) { return node(name.slice(6), real.apply(this, a)); };
  }
  const decode = A.decodeAudioData; A.decodeAudioData = function (data, ok, bad) { return decode.call(this, data, b => ok?.(sound(b)), bad).then(b => ok ? b : sound(b)); };
  for (const name of ['AudioWorkletNode', 'AudioBufferSourceNode', 'GainNode']) { const Real = window[name]; window[name] = class extends Real { constructor(...a) { super(...a); node(name, this); } }; }
  for (const name of ['AudioContext', 'webkitAudioContext']) { const Real = window[name]; if (Real) window[name] = class extends Real { constructor(...a) { super(...a); S.contexts++; } }; }
  const RealWorker = window.Worker; window.Worker = class extends RealWorker { constructor(...a) { super(...a); S.workers++; } terminate() { S.workers--; return super.terminate(); } };
  addEventListener('error', v => S.errors.push(String(v.message || v.error).slice(0, 200))); addEventListener('unhandledrejection', v => S.errors.push(String(v.reason).slice(0, 200)));
  document.addEventListener('webglcontextlost', () => S.lost++, true); document.addEventListener('webglcontextrestored', () => S.restored++, true);
  const real = WebAssembly.instantiate;
  WebAssembly.instantiate = async (program, imports, ...more) => {
    const env = imports?.env, relato = env?.pagina_relato, text = new TextDecoder(), name = (p, n) => text.decode(new Uint8Array(window.E?.memory.buffer || made.exports.memory.buffer, p >>> 0, n >>> 0)); let made;
    if (env?.pagina_pede) { const ask = env.pagina_pede, photo = env.pagina_pede_foto; S.asked = new Map(); env.pagina_pede = (id, p, n) => { S.asked.set(id, name(p, n)); return ask(id, p, n); }; env.pagina_pede_foto = (id, p, n, ...a) => { S.asked.set(`photo ${id}`, name(p, n)); return photo(id, p, n, ...a); }; }
    if (relato) env.pagina_relato = (k, p, n) => { if (k === 3 && window.E) S.route = Array.from(new Float32Array(window.E.memory.buffer, p >>> 0, n >>> 0)); return relato(k, p, n); };
    made = await real.call(WebAssembly, program, imports, ...more); const exports = made.exports;
    if (!exports?.jogo_novo) return made;
    const mine = { ...exports, jogo_novo() { window.E = exports; return window.J = exports.jogo_novo(); }, jogo_chegou(j, id, n, p, m) { S.asked.delete(id); return exports.jogo_chegou(j, id, n, p, m); }, jogo_foto(j, id, ok) { S.asked.delete(`photo ${id}`); return exports.jogo_foto(j, id, ok); }, jogo_passo(...a) { const t = performance.now(); if (S.last) S.worst = Math.max(S.worst, t - S.last); S.last = t; S.frames++; return exports.jogo_passo(...a); } };
    return { ...made, exports: mine };
  };
}

function pilot(STOPS) {
  const N = k => E.jogo_numero(J, k), key = (k, on) => E.jogo_tecla(J, k, on ? 1 : 0), D = window.PILOT = { stop: 0, mode: 'drive', since: performance.now(), still: 0, moved: 0, hops: 0, turn: 1, legs: 0, walked: 0, from: null, before: null, leg: performance.now() };
  const aim = () => { const [x, z] = STOPS[D.stop % STOPS.length]; E.jogo_destino(J, x, z, 1); }, release = () => { for (const k of [0, 1, 2, 3, 4, 5]) key(k, 0); };
  const ahead = (x, z, reach) => {
    const r = SESSION.route; let best = 0, near = Infinity; for (let i = 0; i + 1 < r.length; i += 2) { const d = Math.hypot(r[i] - x, r[i + 1] - z); if (d < near) { near = d; best = i; } }
    for (let i = best; i + 1 < r.length; i += 2) if (Math.hypot(r[i] - x, r[i + 1] - z) >= reach) return [r[i], r[i + 1]];
    return STOPS[D.stop % STOPS.length];
  };
  const enter = () => { release(); E.jogo_vai(J, N(11) + 1.5, N(12), 0, N(29)); D.mode = 'boarding'; D.since = performance.now(); D.pressed = 0; };
  aim(); enter();
  setInterval(() => {
    if (N(9) !== 3 || !document.body.classList.contains('jogando')) return;
    const now = performance.now(), x = N(3), z = N(4), speed = N(5), foot = N(7) === 1, [sx, sz] = STOPS[D.stop % STOPS.length], left = Math.hypot(sx - x, sz - z);
    if (D.from) D.moved += Math.min(60, Math.hypot(x - D.from[0], z - D.from[1])); const step = D.from ? [x - D.from[0], z - D.from[1]] : [0, 0]; D.from = [x, z];
    if (D.mode === 'boarding') {
      if (!foot) { D.mode = 'drive'; D.since = now; D.still = 0; aim(); return; }
      if (N(0) === 1 && now - D.since > 1500 && now - D.pressed > 4000) { E.jogo_carro(J); D.pressed = now; } if (now - D.since > 20000) enter(); return;
    }
    if (left < 30 || now - D.leg > 110000 || now - D.leg > 6000 && SESSION.route.length < 8 && left > 60) { D.stop++; D.legs++; D.leg = now; aim(); }
    if (D.mode === 'drive') {
      if (foot) return enter();
      if (now - D.since > 150000) { release(); key(6, 1); setTimeout(() => key(6, 0), 200); D.mode = 'leaving'; D.since = now; return; }
      const [tx, tz] = ahead(x, z, 12), [bx, bz] = ahead(x, z, 34), yaw = N(32), fx = Math.sin(yaw), fz = Math.cos(yaw), to = (px, pz) => Math.atan2(fx * (pz - z) - fz * (px - x), fx * (px - x) + fz * (pz - z)), angle = to(tx, tz), bend = Math.max(Math.abs(angle), Math.abs(to(bx, bz)));
      D.debug = { speed: +speed.toFixed(1), angle: +angle.toFixed(2), bend: +bend.toFixed(2), route: SESSION.route.length / 2, left: Math.round(left), stuck: D.stuck || 0 };
      if (speed < 1) D.still += .1; else D.still = 0;
      if (D.backing > now) { key(0, 0); key(1, 1); key(2, angle > 0); key(3, angle < 0); return; }
      if (D.still > 2.5) { D.backing = now + 1800; D.still = 0; D.stuck = (D.stuck || 0) + 1; if (D.stuck > 3) { D.stuck = 0; D.hops++; E.jogo_leva(J, bx, bz); } return; }
      if (speed > 6) D.stuck = 0;
      const limit = bend > 1.1 ? 4 : bend > .45 ? 7 : bend > .2 ? 11 : 17; key(0, speed < limit); key(1, speed > limit + 4); key(2, angle < -.05); key(3, angle > .05);
    } else if (D.mode === 'leaving') {
      if (foot) { D.mode = 'walk'; D.since = now; D.still = 0; D.look = 0; } else if (now - D.since > 6000) { key(6, 1); setTimeout(() => key(6, 0), 200); D.since = now; }
    } else if (D.mode === 'walk') {
      if (!foot) { D.mode = 'drive'; D.since = now; return; }
      if (now - D.since > 45000) return enter();
      const [tx, tz] = ahead(x, z, 8), moving = Math.hypot(...step) > .03; key(0, 1); key(4, 1);
      if (moving) {
        const angle = Math.atan2(step[0] * (tz - z) - step[1] * (tx - x), step[0] * (tx - x) + step[1] * (tz - z));
        if (D.before !== null && Math.abs(D.look) > .01 && Math.abs(angle) > Math.abs(D.before) + .02) D.turn = -D.turn;
        D.before = angle; D.look = D.turn * Math.max(-.25, Math.min(.25, angle * .5)); E.jogo_olha(J, D.look, 0); D.still = 0; D.walked += Math.hypot(...step);
      } else if ((D.still += .1) > 2) { D.still = 0; key(5, 1); setTimeout(() => key(5, 0), 150); E.jogo_olha(J, .9, 0); }
    }
  }, 100);
}

async function open(args) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'ludgero-session-')), child = spawn(o.browser || chromium().executablePath().replace(/chromium-(\d+)\/chrome-([\w-]+)\/.*/, 'chromium_headless_shell-$1/chrome-headless-shell-$2/chrome-headless-shell'), [...args, '--remote-debugging-port=0', `--user-data-dir=${folder}`, '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((ok, bad) => { let text = ''; child.stderr.on('data', d => { const m = /DevTools listening on (ws:\S+)/.exec(text += d); if (m) ok(m[1]); }); child.on('exit', () => bad(new Error(`Chromium closed: ${text.slice(-300)}`))); });
  const socket = new WebSocket(address), waiting = new Map(), heard = []; let last = 0; await new Promise((ok, bad) => { socket.onopen = ok; socket.onerror = bad; });
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); if (!m.id) return void heard.forEach(f => f(m)); const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); if (m.error) bad(new Error(m.error.message)); else ok(m.result); };
  socket.onclose = () => { for (const [, bad] of waiting.values()) bad(new Error('Chromium closed')); waiting.clear(); };
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { waiting.set(++last, [ok, bad]); socket.send(JSON.stringify({ id: last, method, params, sessionId })); });
  const close = () => { child.kill(); fs.rmSync(folder, { recursive: true, force: true }); }; for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => { close(); process.exit(1); });
  return { send, hear: f => heard.push(f), close };
}

fs.mkdirSync(o.save, { recursive: true });
const site = await serve({ '/': path.resolve(o.game) }), browser = await open(['--no-sandbox', '--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', '--enable-precise-memory-info', '--autoplay-policy=no-user-gesture-required', `--window-size=${width},${height}`]);
const report = { query: o.query, renderer: o.renderer, size: o.size, throttle: +o.throttle, telemetry: !!o.telemetry, collected: !o['no-collect'], chromium: (await browser.send('Browser.getVersion')).product, minutes: +o.minutes, samples: [], events: [] }; let failed = 0, gone = false;
try {
  const target = (await browser.send('Target.getTargets')).targetInfos.find(t => t.type === 'page'), { sessionId } = await browser.send('Target.attachToTarget', { targetId: target.targetId, flatten: true }), page = (method, params) => browser.send(method, params, sessionId);
  const note = (kind, text) => { report.events.push({ at: Math.round((Date.now() - began) / 1000), kind, text }); console.log(`  ${kind}: ${text}`); }; let began = Date.now();
  const run = async expression => { const r = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const until = async (expression, ms) => { for (const end = Date.now() + ms; Date.now() < end; await rest(200)) if (await run(expression).catch(() => false)) return; throw new Error(`waited ${ms / 1000} s for ${expression}`); };
  browser.hear(m => { if (m.method === 'Runtime.exceptionThrown') note('pageerror', String(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 300)); if (m.method === 'Inspector.targetCrashed' || m.method === 'Target.targetCrashed') { gone = true; note('crash', 'the page crashed'); } });
  await page('Page.enable'); await page('Runtime.enable'); await page('Performance.enable');
  await page('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true }); await page('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await page('Emulation.setUserAgentOverride', { userAgent: ANDROID, platform: 'Linux armv8l' });
  const processes = async () => { const all = (await browser.send('SystemInfo.getProcessInfo')).processInfo, gpu = all.find(p => p.type === 'GPU'), tabs = all.filter(p => p.type === 'renderer').map(p => footprint(p.id)).filter(Boolean).sort((a, b) => b.all - a.all), g = gpu && footprint(gpu.id); return { tab: tabs[0]?.all || 0, gpu: g?.all ?? null, tabParts: tabs[0]?.parts, gpuParts: g?.parts }; };
  const start = { tab: 0, gpu: 0 }, opening = setInterval(async () => { const p = await processes().catch(() => null); if (p) { start.tab = Math.max(start.tab, p.tab); start.gpu = Math.max(start.gpu, p.gpu || 0); } }, 500);
  await page('Page.addScriptToEvaluateOnNewDocument', { source: `(${ledger})();(${watch})(${JSON.stringify(o.renderer)}, ${!!o.telemetry}, ${!!o.stacks}, ${!!o.sampled})` }); if (+o.throttle > 1) await page('Emulation.setCPUThrottlingRate', { rate: +o.throttle }); await page('Page.navigate', { url: `${site.url}/blood/?${o.query}` }); await until('window.READY', 180000).catch(async x => { throw new Error(`${x.message}: ${await run("document.getElementById('load')?.textContent + ' | ' + (window.SESSION ? JSON.stringify(SESSION.errors) : 'no watcher') + ' | ' + location.href").catch(String)}`); });
  const about = await run('PLACA()'); report.gpu = about; console.log(about);
  clearInterval(opening); let tabPeak = 0, gpuPeak = 0; const peaks = setInterval(async () => { const p = await processes().catch(() => null); if (p) { tabPeak = Math.max(tabPeak, p.tab); gpuPeak = Math.max(gpuPeak, p.gpu || 0); } }, 2000);
  await run("document.getElementById('play').click()"); await until("document.body.classList.contains('jogando')", 30000); if (o.hour) await run(`E.jogo_vai(J, E.jogo_numero(J, 3), E.jogo_numero(J, 4), 0, ${+o.hour})`); await run(`(${pilot})(${JSON.stringify(STOPS)})`); began = Date.now();
  const atPlay = await processes(); report.start = { tabPeak: Math.max(start.tab, atPlay.tab), gpuPeak: Math.max(start.gpu, atPlay.gpu || 0), tabAtPlay: atPlay.tab, gpuAtPlay: atPlay.gpu, heapAtPlay: +(await run('performance.memory.usedJSHeapSize') / 2 ** 20).toFixed(1), buffersAtPlay: +((await page('Runtime.getHeapUsage')).backingStorageSize / 2 ** 20).toFixed(1) }; console.log(`start: tab peak ${report.start.tabPeak}, at Jogar ${atPlay.tab} MB (heap ${report.start.heapAtPlay}, array buffers ${report.start.buffersAtPlay}), gpu peak ${report.start.gpuPeak}`);
  const look = async () => {
    const before = await run('performance.memory.usedJSHeapSize'); if (!o['no-collect']) await page('HeapProfiler.collectGarbage');
    const usage = await page('Runtime.getHeapUsage'), metrics = Object.fromEntries((await page('Performance.getMetrics')).metrics.map(m => [m.name, m.value])), inside = await run(`(${() => {
      const N = k => E.jogo_numero(J, k), S = SESSION, s = { frames: S.frames, worst: Math.round(S.worst) }; S.worst = 0;
      return { ...s, wasm: E.memory.buffer.byteLength / 2 ** 20, held: (({ buffers, textures, squeezed, targets, total, peak, made }) => ({ buffers, textures, squeezed, targets, total, peak, made }))(LEDGER.read()), gl: { ...S.gl }, nodes: { ...S.nodes }, decoded: S.decoded / 2 ** 20, decodedEver: S.decodedEver / 2 ** 20, workers: S.workers, contexts: S.contexts, waiting: [...S.asked.values()].slice(0, 12), lost: S.lost, errors: S.errors.splice(0), elements: document.getElementsByTagName('*').length,
        game: { vehicles: N(14), traffic: N(16), people: N(18), cows: N(40), patrols: N(22), officers: N(23), parts: N(150), looseLights: N(44), pending: N(8), stars: N(20), health: N(21), hour: +N(29).toFixed(2), x: Math.round(N(3)), z: Math.round(N(4)), onFoot: N(7), draws: N(1) },
        pilot: { debug: PILOT.debug, mode: PILOT.mode, moved: Math.round(PILOT.moved), walked: Math.round(PILOT.walked), hops: PILOT.hops, legs: PILOT.legs }, resources: performance.getEntriesByType('resource').length };
    }})()`);
    const s = { t: Math.round((Date.now() - began) / 1000), heap: +(metrics.JSHeapUsedSize / 2 ** 20).toFixed(1), heapBefore: +(before / 2 ** 20).toFixed(1), heapTotal: +(metrics.JSHeapTotalSize / 2 ** 20).toFixed(1), backing: +(usage.backingStorageSize / 2 ** 20).toFixed(1), embedder: +(usage.embedderHeapUsedSize / 2 ** 20).toFixed(1), dom: metrics.Nodes, listeners: metrics.JSEventListeners, ...await processes(), ...inside }; s.tabPeak = Math.max(tabPeak, s.tab); s.gpuPeak = Math.max(gpuPeak, s.gpu || 0); tabPeak = gpuPeak = 0; const last = report.samples.at(-1); s.fps = last ? +((s.frames - last.frames) / Math.max(1, s.t - last.t)).toFixed(1) : 0; s.wasm = +s.wasm.toFixed(1); s.decoded = +s.decoded.toFixed(1); s.decodedEver = +s.decodedEver.toFixed(1);
    if (o.shots) fs.writeFileSync(path.join(o.save, `${o.name}-${String(s.t).padStart(4, '0')}.png`), Buffer.from((await page('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
    for (const x of s.errors) note('error', x); if (s.waiting.length) console.log(`  waiting for ${s.waiting.join(', ')}`); report.samples.push(s); fs.writeFileSync(path.join(o.save, `${o.name}.json`), JSON.stringify(report, null, 1));
    const gl = Object.entries(s.gl).map(([k, v]) => `${k[0]}${k[1]}${v}`).join(' '), nodes = Object.entries(s.nodes).filter(([, v]) => v).map(([k, v]) => `${k.replace(/Node$/, '').slice(0, 7)}${v}`).join(' ');
    console.log(`${String(s.t).padStart(4)}s ${s.fps} fps tab ${s.tab} (peak ${s.tabPeak}) gpu ${s.gpu} (peak ${s.gpuPeak}) MB | wasm ${s.wasm} heap ${s.heap} (${s.heapBefore}) buffers ${s.backing} blink ${s.embedder} dom ${s.dom} | held ${s.held.buffers}+${s.held.textures}+${s.held.squeezed}+${s.held.targets}=${s.held.total} made ${s.held.made} | ${gl} | audio ${nodes} dec ${s.decoded}/${s.decodedEver} | veh ${s.game.vehicles} ppl ${s.game.people} parts ${s.game.parts} | ${s.pilot.mode} ${s.pilot.moved}m hops ${s.pilot.hops} at ${s.game.x},${s.game.z} | ${s.frames}f worst ${s.worst}ms`);
  };
  await look(); for (const end = began + o.minutes * 60000; Date.now() < end && !gone;) { await rest(Math.min(o.every * 1000, Math.max(0, end - Date.now()))); await look().catch(x => { note('look', String(x).slice(0, 200)); failed = 1; }); if (failed) break; }
  const a = report.samples.filter(s => s.t >= 120), minutes = a.length > 1 ? (a.at(-1).t - a[0].t) / 60 : 0, slope = f => { const n = a.length, mx = a.reduce((q, s) => q + s.t, 0) / n, my = a.reduce((q, s) => q + f(s), 0) / n, top = a.reduce((q, s) => q + (s.t - mx) * (f(s) - my), 0), low = a.reduce((q, s) => q + (s.t - mx) ** 2, 0); return low ? top / low * 60 : 0; };
  if (minutes) {
    const rows = [['frames per s', s => s.fps], ['tab MB', s => s.tab], ['tab peak MB', s => s.tabPeak], ['gpu process MB', s => s.gpu], ['gpu peak MB', s => s.gpuPeak], ['wasm MB', s => s.wasm], ['js heap MB', s => s.heap], ['array buffers MB', s => s.backing], ['blink heap MB', s => s.embedder], ['dom nodes', s => s.dom], ['listeners', s => s.listeners], ['page gpu MB', s => s.held.total], ['gpu buffers MB', s => s.held.buffers], ['gpu textures MB', s => s.held.textures + s.held.squeezed], ['gpu uploaded MB', s => s.held.made], ['textures', s => s.gl.Texture || 0], ['buffers', s => s.gl.Buffer || 0], ['vertex arrays', s => s.gl.VertexArray || 0], ['audio nodes', s => Object.values(s.nodes).reduce((q, v) => q + v, 0)], ['decoded MB', s => s.decoded], ['vehicles', s => s.game.vehicles], ['people', s => s.game.people]];
    report.summary = Object.fromEntries(rows.map(([name, f]) => [name, { first: f(a[0]), last: f(a.at(-1)), max: Math.max(...a.map(f)), perMinute: +slope(f).toFixed(3) }]));
    console.log(`\nfrom ${a[0].t} s to ${a.at(-1).t} s (${minutes.toFixed(1)} min), least squares per minute`); for (const [name, r] of Object.entries(report.summary)) console.log(`${name.padEnd(16)} ${String(r.first).padStart(8)} -> ${String(r.last).padStart(8)}  max ${String(r.max).padStart(8)}  ${r.perMinute >= 0 ? '+' : ''}${r.perMinute}/min`);
  }
  report.inventory = await run('SESSION.inventory()').catch(() => null); clearInterval(peaks); fs.writeFileSync(path.join(o.save, `${o.name}.json`), JSON.stringify(report, null, 1));
} finally { browser.close(); site.close(); }
process.exit(failed);
