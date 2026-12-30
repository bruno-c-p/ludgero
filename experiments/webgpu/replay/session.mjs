// Runs in the game page, after the mirror is in place. The driver, ../replay.mjs, calls it.
import { Arrival } from './arrival.mjs';
import { difference, heat, picture, readGl, readGpu, thin } from './compare.mjs';

const rest = ms => new Promise(r => setTimeout(r, ms)), M = () => window.MIRROR, T = () => window.T;
const screenGl = () => { const { gl } = M(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, u = new Uint8Array(w * h * 4), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, u); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); return { w, h, v: Float32Array.from(u, x => x / 255) }; };

/** Draws until the place around the player is ready. */
async function there(what, step) { const a = new Arrival(what, performance.now()); for (let f = 0; ; f++) { await step(); if (a.see({ frame: f, now: performance.now(), ready: T().n(0) === 1, pending: T().n(8), phase: T().n(9) })) return f + 1; } }
/** `opening` is how long the page may take to open, in ms. */
export async function arrive({ x, z, yaw, hora, rain, nome }, settle = 120, opening = 110000) {
  await T().pronto(opening); const { e, jogo } = T(); e.jogo_tempo(jogo, rain ? 1 : 0, -1); e.jogo_vai(jogo, x, z, yaw, hora);
  const frames = await there(nome, async () => { T().quadro(1 / 60); await rest(2); });
  for (let i = 0; i < settle; i++) { T().quadro(1 / 60); await rest(i % 4 ? 0 : 5); }
  return { ...state(), frames };
}
export const state = () => { const b = M().backend; return { failures: [...M().failures].map(([what, where]) => `${what} ${where}`), lost: b.lost, errors: b.errors, missing: b.missing, draws: T().n(1), triangles: T().n(2), canvas: [T().gl.drawingBufferWidth, T().gl.drawingBufferHeight], adapter: `${b.adapter.info.vendor} ${b.adapter.info.architecture}`, webgl: window.PLACA() }; };

export async function record() {
  let lasting; for (let i = 0; i < 60; i++) { lasting = M().record(() => T().quadro(1 / 60)); if (!lasting.length) break; await rest(20); }
  if (lasting.length) throw new Error(`every frame creates or deletes objects: ${[...new Set(lasting)]}`);
  const gl = screenGl(); await rest(0); const gpu = await readGpu(M().backend, { texture: M().backend.screenTexture() }), sent = (M().backend.submit(), await gpu());
  M().load(n => T().e.blood_alloc(n, 16)); const count = {}; for (const c of M().recorded) count[c.name] = (count[c.name] || 0) + 1;
  return { live: difference(gl, sent), calls: M().recorded.length, count, bytes: M().recorded.reduce((n, c) => n + (c.data || []).reduce((m, d) => m + d.length, 0), 0) };
}

/** Plays the frame once on each backend and compares every render target when the frame leaves it. */
export async function passes() {
  const m = M(), b = m.backend, found = { webgl: [], webgpu: [] }, targets = [];
  const visit = keep => () => { const d = b.draw, l = d.screen ? [] : [...d.noColor ? [] : d.colors.slice(0, d.two ? 2 : 1), d.depth].filter(Boolean); keep(l); };
  m.play('webgpu', visit(l => { for (const a of l) { targets.push({ slot: a.texture.slot, format: a.texture.format, level: a.level, layer: a.layer, full: `${a.texture.w}x${a.texture.h}` }); found.webgpu.push(readGpu(b, a)); } })); const gpu = []; for (const f of found.webgpu) gpu.push(thin(await f()));
  // the WebGL tape does not move the mirror, so its targets are followed by hand
  const objects = b.objects; let bound = 0, k = 0; const tape = m.tapes.webgl; m.inside = true;
  const look = () => { const d = bound && objects[bound]; if (!d) return; for (const a of [...d.noColor ? [] : d.colors.slice(0, d.two ? 2 : 1), d.depth].filter(Boolean)) { const at = followed.get(`${bound}.${a === d.depth ? 'z' : d.colors.indexOf(a)}`) || a; found.webgl.push(thin(readGl(m.gl, m.O[at.texture.slot], at))); k++; } };
  const followed = new Map(); for (const [f, a, name] of tape) { if (name === 'gl_liga_alvo') { look(); if (a[0] !== 0x8CA8) bound = a[1]; } if (name === 'gl_alvo_tex' || name === 'gl_alvo_camada') followed.set(`${bound}.${a[0] === 0x8D00 ? 'z' : a[0] - 0x8CE0}`, { texture: objects[a[1]], level: name === 'gl_alvo_tex' ? a[2] : 0, layer: name === 'gl_alvo_tex' ? 0 : a[2] }); f(...a); } look(); m.inside = false;
  if (k !== targets.length) return { mismatch: [k, targets.length] };
  return targets.map((t, i) => ({ ...t, ...difference(found.webgl[i], gpu[i]) }));
}

export async function screens(times = 24) {
  const m = M(); let gl, gpu; for (let i = 0; i < times; i++) { m.play('webgl'); gl = screenGl(); m.play('webgpu'); }
  const read = readGpu(m.backend, { texture: m.backend.screenTexture() }); m.backend.submit(); gpu = await read(); m.play('webgl'); const again = screenGl();
  return { result: difference(gl, gpu), noise: difference(gl, again), pictures: { webgl: picture(gl), webgpu: picture(gpu), heat: heat(gl, gpu) }, ...state(), count: m.backend.count };
}

const pixel = new Uint8Array(4), finish = { webgl: () => { const { gl } = M(), was = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, was); }, webgpu: () => M().backend.queue.onSubmittedWorkDone() };
/** Milliseconds per frame: `one` waits for the GPU after each frame, `batch` lets frames overlap and waits once per 8. `cpu` and `cpuBatch` are the time inside the calls in each case. */
export async function time(which, frames) {
  const one = [], cpu = []; const b = M().backend; b.count = b.newCount();
  await finish[which](); for (let i = 0; i < frames; i++) { const t = performance.now(); M().play(which); cpu.push(performance.now() - t); await finish[which](); one.push(performance.now() - t); }
  const batch = [], cpuBatch = []; for (let i = 0; i < frames; i += 8) { const t = performance.now(); for (let k = 0; k < 8; k++) M().play(which); cpuBatch.push((performance.now() - t) / 8); await finish[which](); batch.push((performance.now() - t) / 8); }
  const count = { ...b.count }, empty = []; for (let i = 0; i < 20; i++) { const t = performance.now(); if (which === 'webgl') { M().gl.bindFramebuffer(M().gl.FRAMEBUFFER, null); M().gl.clear(M().gl.COLOR_BUFFER_BIT); } else { M().backend.commands(); M().backend.present(); } await finish[which](); empty.push(performance.now() - t); }
  return { one, cpu, cpuBatch, batch, empty, count, frames: frames * 2 };
}

/** GPU time of each WebGPU pass, averaged. WebGL has no timer that can be trusted on macOS, so this only says where WebGPU spends its own time. */
export async function profile(frames) {
  const b = M().backend, total = new Map(), wall = []; if (!b.device.features.has('timestamp-query')) return null;
  for (let i = 0; i < frames; i++) { b.startTiming(); M().play('webgpu'); const passes = await b.readTiming(); passes.forEach(({ label, ms }, k) => { const key = `${String(k).padStart(2)} ${label}`; total.set(key, (total.get(key) || 0) + ms / frames); }); wall.push(passes.reduce((n, p) => n + p.ms, 0)); }
  return { passes: [...total], sum: wall.reduce((x, y) => x + y, 0) / frames };
}

const ROUTE = [['on foot', 60], ['running and turning', 60], ['driving', 90], ['night falls', 40], ['driving at night', 90], ['rain', 60]];
/** Plays a stretch of the game on both backends at once and compares the picture at several points. Unlike one frame played again, this includes everything a match uploads, creates and deletes on the way. */
export async function route(every = 15) {
  const { e, jogo, quadro, GAME, n } = T(), key = (k, on) => e.jogo_tecla(jogo, k, on), step = async () => { quadro(1 / 60); const picture = screenGl(); await rest(0); return picture; }, found = [], b = M().backend; b.count = b.newCount();
  for (const [name, frames] of ROUTE) {
    if (name === 'on foot') key(0, 1);
    if (name === 'running and turning') key(4, 1);
    if (name === 'driving') { key(0, 0); key(4, 0); e.jogo_vai(jogo, n(GAME.ownCarX) + 1.5, n(GAME.ownCarZ), 0, 15); await there('the car', step); for (let i = 0; i < 40; i++) await step(); key(6, 1); await step(); await step(); key(6, 0); for (let i = 0; i < 240 && n(GAME.onFoot); i++) await step(); if (n(GAME.onFoot)) throw new Error('did not get into the car'); e.jogo_poe(jogo, 60, -37, 1.4); await step(); key(0, 1); }
    if (name === 'night falls') e.jogo_tempo(jogo, -1, 22);
    if (name === 'rain') e.jogo_tempo(jogo, 1, -1);
    const from = [n(GAME.x), n(GAME.z)], off = []; let worst = null;
    for (let i = 1; i <= frames; i++) {
      if (name === 'running and turning') e.jogo_olha(jogo, .05, 0);
      const gl = await step(); if (i % every) continue;
      const read = readGpu(b, { texture: b.screenTexture() }); b.submit(); const gpu = await read(), d = difference(gl, gpu); off.push(d); if (!worst || d.off > worst.off) worst = { ...d, webgl: picture(gl), webgpu: picture(gpu), heat: heat(gl, gpu) };
    }
    found.push({ name, metres: Math.hypot(n(GAME.x) - from[0], n(GAME.z) - from[1]), mean: Math.max(...off.map(d => d.mean)), off: Math.max(...off.map(d => d.off)), bad: Math.max(...off.map(d => d.bad)), worst });
  }
  return { found, ...state(), count: b.count };
}
