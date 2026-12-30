// Runs in the page. The driver, ../culling.mjs, calls it: the checks and the times of one captured place.
import { createCuller, needs, openDevice } from './culler.mjs';
import { createPainter, createWebglPainter } from './draw.mjs';
import { cameraOf, compareSeen, expand, missing, openScene, outside, visible } from './lists.mjs';

const middle = l => { const s = [...l].sort((a, b) => a - b); return (s[s.length - 1 >> 1] + s[s.length >> 1]) / 2; };
export async function loadScene(url) { const about = await (await fetch(`${url}.json`)).json(); return openScene(about, await (await fetch(`${url}.bin`)).arrayBuffer()); }

let S = null;
export async function open(url) {
  const scene = await loadScene(url), { device, adapter, reason } = await openDevice(navigator.gpu, needs(scene)); if (!device) throw new Error(`WebGPU did not open: ${reason}`);
  const errors = []; device.onuncapturederror = e => errors.push(e.error.message); device.lost.then(l => { if (l.reason !== 'destroyed') errors.push(`lost: ${l.message}`); });
  const code = await (await fetch(new URL('cull.wgsl', import.meta.url))).text(), start = performance.now(), culler = await createCuller(device, code, scene), painter = await createPainter(device, scene, culler.buffers.source), [w, h] = scene.size, T = GPUTextureUsage;
  await device.queue.onSubmittedWorkDone(); const target = (format, usage = 0) => device.createTexture({ size: [w, h], format, usage: T.RENDER_ATTACHMENT | T.COPY_SRC | usage });
  const everything = []; for (let i = 0; i < scene.ranges.length; i += 4) everything.push(scene.ranges[i + 2], scene.ranges[i + 3]);
  S = { scene, everything, device, culler, painter, errors, color: target('rgba8unorm').createView(), depth: target('depth32float') }; S.depthView = S.depth.createView();
  return { place: scene.place.name, leaves: scene.leaves.length / 8, outside: outside(scene), ranges: scene.ranges.length / 4, triangles: scene.index.length / 3, bytes: scene.vertex.byteLength + scene.index.byteLength, setup: performance.now() - start, adapter: `${adapter.info.vendor} ${adapter.info.architecture}`, views: scene.views.length };
}

async function read(buffer, size, from = 0) {
  if (!size) return new Uint32Array(0); const out = S.device.createBuffer({ size, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = S.device.createCommandEncoder(); e.copyBufferToBuffer(buffer, from, out, 0, size); S.device.queue.submit([e.finish()]);
  await out.mapAsync(GPUMapMode.READ); const v = new Uint32Array(out.getMappedRange().slice(0)); out.destroy(); return v;
}
const cull = (encoder, timestampWrites) => { const pass = encoder.beginComputePass({ timestampWrites }); S.culler.encode(pass); pass.end(); };

async function depthOf(what, glassToo) {
  const { device, painter, depth, depthView, color, scene: { size: [w, h] } } = S, row = Math.ceil(w * 4 / 256) * 256, out = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = device.createCommandEncoder();
  painter.paint(e, color, depthView, what, { glassToo }); e.copyTextureToBuffer({ texture: depth, aspect: 'depth-only' }, { buffer: out, bytesPerRow: row }, [w, h]); device.queue.submit([e.finish()]);
  await out.mapAsync(GPUMapMode.READ); const v = new Float32Array(out.getMappedRange().slice(0)); out.destroy(); return v;
}
/** Pixels where the full picture has something that the culled one lost. Depth is reversed: closer is larger. */
const holes = (full, culled) => { let n = 0; for (let i = 0; i < full.length; i++) n += full[i] !== culled[i]; return n; };

export async function check(i) {
  const { scene, device, culler, painter, errors } = S, view = scene.views[i], out = { index: i };
  const run = async occlusion => { culler.write(view.view, view.grid, occlusion); const e = device.createCommandEncoder(); cull(e); device.queue.submit([e.finish()]); return read(culler.buffers.seen, scene.leaves.length / 2); };
  out.planes = compareSeen(view.planes, await run(false)); const seen = await run(true); out.occlusion = compareSeen(view.occlusion, seen);
  out.seen = { distance: view.distance.filter(Boolean).length, planes: view.planes.filter(Boolean).length, occlusion: view.occlusion.filter(Boolean).length };
  // the lists that the GPU wrote, word by word against the ones made here from its own answer
  const draws = await read(culler.buffers.draws, 80), want = visible(scene, seen), list = expand(scene.index, want.ranges); let first = 0; out.wrongDraws = 0;
  want.counts.forEach((n, g) => { out.wrongDraws += draws[g * 5] !== n || draws[g * 5 + 1] !== 1 || (n > 0 && draws[g * 5 + 2] !== first) || draws[g * 5 + 3] !== 0 || draws[g * 5 + 4] !== 0; first += n; });
  const got = await read(culler.buffers.list, list.byteLength); out.wrongIndices = 0; for (let k = 0; k < list.length; k++) out.wrongIndices += got[k] !== list[k];
  // against what the game itself drew in this frame, and what its functions answer when called again
  const cpu = visible(scene, view.occlusion), size = scene.index.length, total = l => { let n = 0; for (let k = 1; k < l.length; k += 2) n += l[k]; return n / 3; };
  out.engine = { missing: missing(size, cpu.ranges, view.drawn) / 3, replayMissing: missing(size, cpu.ranges, view.replayed) / 3, unknown: missing(size, view.drawn, S.everything) / 3, triangles: total(view.drawn), calls: view.calls, ranges: view.drawn.length / 2 }; out.triangles = { cpu: total(cpu.ranges), gpu: list.length / 3, distance: total(visible(scene, view.distance).ranges) };
  // the picture: everything that distance allows, against what is left after culling
  painter.setCamera(cameraOf(view.view)); const all = visible(scene, view.distance); out.holes = {}; out.covered = 0;
  for (const glassToo of [false, 'solid']) {
    const full = await depthOf(all, glassToo); out.covered = full.reduce((n, x) => n + (x > 0), 0);
    out.holes[glassToo ? 'withGlass' : 'opaque'] = { gpu: holes(full, await depthOf(culler.buffers, glassToo)), cpu: holes(full, await depthOf(cpu, glassToo)) };
  }
  return { ...out, errors: errors.slice(0, 5) };
}

/** Milliseconds per frame, going around the views. `cpu`: ranges chosen by the engine, one draw each. `gpu`: camera and grid written, culling passes, four indirect draws. */
export async function time(side, frames) {
  const { scene, device, culler, painter, color, depthView } = S, cameras = scene.views.map(v => cameraOf(v.view)), lists = scene.views.map(v => ({ ranges: v.replayed, solid: v.replayed.length / 2 })); let script = 0, calls = 0;
  const frame = i => { const v = i % scene.views.length, t = performance.now(); painter.setCamera(cameras[v]); if (side === 'gpu') culler.write(scene.views[v].view, scene.views[v].grid); const e = device.createCommandEncoder(); if (side === 'gpu') cull(e); calls += painter.paint(e, color, depthView, side === 'gpu' ? culler.buffers : lists[v], { glassToo: 'solid' }); device.queue.submit([e.finish()]); script += performance.now() - t; };
  for (let i = 0; i < 8; i++) frame(i); await device.queue.onSubmittedWorkDone(); script = calls = 0;
  const start = performance.now(); for (let i = 0; i < frames; i++) { frame(i); if (i % 4 === 3) await device.queue.onSubmittedWorkDone(); } await device.queue.onSubmittedWorkDone();
  return { wall: (performance.now() - start) / frames, script: script / frames, calls: calls / frames };
}

/** GPU time of the culling passes and of drawing, one frame per view, from the GPU's own clock. */
export async function gpuTime(side) {
  const { scene, device, culler, painter, color, depthView } = S; if (!device.features.has('timestamp-query')) return null;
  const set = device.createQuerySet({ type: 'timestamp', count: 4 }), raw = device.createBuffer({ size: 32, usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC }), compute = [], draw = [];
  for (const v of scene.views) {
    painter.setCamera(cameraOf(v.view)); if (side === 'gpu') culler.write(v.view, v.grid); const e = device.createCommandEncoder(), at = k => ({ querySet: set, beginningOfPassWriteIndex: k, endOfPassWriteIndex: k + 1 });
    if (side === 'gpu') cull(e, at(0)); painter.paint(e, color, depthView, side === 'gpu' ? culler.buffers : { ranges: v.replayed, solid: v.replayed.length / 2 }, { glassToo: 'solid', timestampWrites: at(2) }); e.resolveQuerySet(set, 0, 4, raw, 0); device.queue.submit([e.finish()]);
    const t = new BigUint64Array((await read(raw, 32)).buffer), ms = k => Number(t[k + 1] - t[k]) / 1e6; if (side === 'gpu') compute.push(ms(0)); draw.push(ms(2));
  }
  return { compute: compute.length ? middle(compute) : 0, draw: middle(draw) };
}

/** The path without WebGPU, on the same ranges: how far its picture is from the WebGPU one. */
export async function fallback(i) {
  const { scene, device, painter, color, depthView } = S, refused = [await openDevice(null), await openDevice({ requestAdapter: async () => null }), await openDevice({ requestAdapter: async () => { throw new Error('broken driver'); } }), await openDevice(navigator.gpu, { maxBufferSize: 2 ** 50 })];
  const [w, h] = scene.size, canvas = Object.assign(document.createElement('canvas'), { width: w, height: h }), web = createWebglPainter(canvas, scene), ranges = visible(scene, scene.views[i].occlusion), camera = cameraOf(scene.views[i].view); web.paint(camera, ranges);
  const a = new Uint8Array(w * h * 4); web.gl.readPixels(0, 0, w, h, web.gl.RGBA, web.gl.UNSIGNED_BYTE, a); const error = web.gl.getError();
  const texture = device.createTexture({ size: [w, h], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }), out = device.createBuffer({ size: w * h * 4, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), e = device.createCommandEncoder(); painter.setCamera(camera);
  painter.paint(e, texture.createView(), depthView, ranges); e.copyTextureToBuffer({ texture }, { buffer: out, bytesPerRow: w * 4 }, [w, h]); device.queue.submit([e.finish()]); await out.mapAsync(GPUMapMode.READ); const b = new Uint8Array(out.getMappedRange()); let off = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = ((h - 1 - y) * w + x) * 4, q = (y * w + x) * 4; off += Math.max(Math.abs(a[p] - b[q]), Math.abs(a[p + 1] - b[q + 1]), Math.abs(a[p + 2] - b[q + 2])) > 8; }
  return { reasons: refused.map(r => r.device ? null : r.reason), error, off: off / (w * h) };
}
