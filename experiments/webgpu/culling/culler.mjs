// Culling on the GPU. The processor writes the camera and the occlusion grid, and gets four indirect draws back without reading anything.
import { BLOCK, padRanges } from './lists.mjs';

const PASSES = ['test_leaves', 'count_ranges', 'place_groups', 'place_ranges', 'copy_indices'];
const USES = { test_leaves: ['view', 'blocks', 'leaves', 'grid', 'seen'], count_ranges: ['ranges', 'seen', 'starts'], place_groups: ['view', 'starts', 'kept', 'draws', 'dispatch'], place_ranges: ['ranges', 'seen', 'starts', 'kept'], copy_indices: ['view', 'starts', 'kept', 'source', 'list'] };
const SLOT = ['view', 'blocks', 'leaves', 'grid', 'seen', 'ranges', 'starts', 'kept', 'draws', 'dispatch', 'source', 'list'];
const VIEW_WORDS = 48, GRID_WORDS = 128 * 96 + 16 * 12;

/** A device for culling, or the reason to stay with the processor and WebGL 2. Never throws. */
export async function openDevice(gpu = globalThis.navigator?.gpu, need = {}) {
  if (!gpu) return { reason: 'no WebGPU' };
  try {
    const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!adapter) return { reason: 'no adapter' };
    const requiredLimits = {}; for (const [k, v] of Object.entries(need)) { if (adapter.limits[k] < v) return { reason: `${k} is ${adapter.limits[k]}, needs ${v}` }; if (v > { maxBufferSize: 268435456, maxStorageBufferBindingSize: 134217728 }[k]) requiredLimits[k] = v; }
    return { device: await adapter.requestDevice({ requiredFeatures: adapter.features.has('timestamp-query') ? ['timestamp-query'] : [], requiredLimits }), adapter };
  } catch (x) { return { reason: String(x.message || x) }; }
}
export const needs = scene => ({ maxBufferSize: Math.max(scene.vertex.byteLength, scene.index.byteLength), maxStorageBufferBindingSize: scene.index.byteLength });

export async function createCuller(device, code, scene) {
  const { ranges, first, blocks } = padRanges(scene), U = GPUBufferUsage, make = (size, usage, data) => { const b = device.createBuffer({ size: Math.max(16, size), usage: usage | U.COPY_DST }); if (data) device.queue.writeBuffer(b, 0, data); return b; };
  const leaves = scene.leaves.length / 8, full = scene.index.byteLength;
  const buffers = {
    view: make(VIEW_WORDS * 4, U.UNIFORM), grid: make(GRID_WORDS * 4, U.STORAGE), blocks: make(scene.blocks.byteLength, U.STORAGE, scene.blocks), leaves: make(scene.leaves.byteLength, U.STORAGE, scene.leaves), ranges: make(ranges.byteLength, U.STORAGE, ranges), source: make(full, U.STORAGE | U.INDEX, scene.index),
    seen: make(leaves * 4, U.STORAGE | U.COPY_SRC), starts: make((blocks + 1) * 8, U.STORAGE), kept: make((blocks * BLOCK + 1) * 8, U.STORAGE), draws: make(80, U.STORAGE | U.INDIRECT | U.COPY_SRC), dispatch: make(12, U.STORAGE | U.INDIRECT), list: make(full, U.STORAGE | U.INDEX | U.COPY_SRC),
  };
  const module = device.createShaderModule({ code }), steps = [];
  for (const entryPoint of PASSES) {
    const pipeline = await device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint } });
    steps.push([pipeline, device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: USES[entryPoint].map(n => ({ binding: SLOT.indexOf(n), resource: { buffer: buffers[n] } })) })]);
  }
  const words = new Uint32Array(VIEW_WORDS), floats = new Float32Array(words.buffer), work = [Math.ceil(leaves / 64), blocks, 1, blocks];
  words.set(first, 40); words.set([leaves, blocks, 1, 0], 44);
  return {
    buffers,
    /** `view` and `grid` as the engine reports them (104 and 105 in engine/quadro.blood). */
    write(view, grid, occlusion = true) {
      const rows = new Float32Array(grid.buffer, grid.byteOffset, 12); words.set(view.subarray(0, 24)); words[27] = view[24]; for (let k = 0; k < 4; k++) floats.set(rows.subarray(k * 3, k * 3 + 3), 24 + k * 4);
      words[46] = occlusion ? new Float32Array(view.buffer, view.byteOffset, 26)[25] : 0; device.queue.writeBuffer(buffers.view, 0, words); device.queue.writeBuffer(buffers.grid, 0, grid.buffer, grid.byteOffset + 48, GRID_WORDS * 4);
    },
    encode(pass) { steps.forEach(([pipeline, group], i) => { pass.setPipeline(pipeline); pass.setBindGroup(0, group); if (i < work.length) pass.dispatchWorkgroups(work[i]); else pass.dispatchWorkgroupsIndirect(buffers.dispatch, 0); }); },
    destroy() { for (const b of Object.values(buffers)) b.destroy(); },
  };
}
