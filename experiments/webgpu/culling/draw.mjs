// Draws the scene with a plain material, on WebGPU or on WebGL 2. The point is which triangles arrive, not how they look.
import { VERTEX_BYTES } from './lists.mjs';

const CLEAR = [.62, .74, .86, 1];
// the packed position of Folhas.aperta_lugar
const triple = l => l.map(x => x.toFixed(1)).join(', ');
const wgsl = ({ steps, origin }) => `
@group(0) @binding(0) var<uniform> camera: mat4x4f;
struct Out { @builtin(position) at: vec4f, @location(0) color: vec4f, @location(1) normal: vec3f }
@vertex fn vertex(@location(0) p: vec4u, @location(1) n: vec4f, @location(2) c: vec4f) -> Out {
  let low = vec3u(p.w & 63u, p.w >> 12u, (p.w >> 6u) & 63u); let world = vec3f(vec3u(p.xyz) * vec3u(64u, 16u, 64u) + low) / vec3f(${triple(steps)}) + vec3f(${triple(origin)});
  return Out(camera * vec4f(world, 1.), c, n.xyz);
}
fn light(i: Out) -> vec3f { return i.color.rgb * (.55 + .45 * abs(dot(normalize(i.normal + vec3f(0., 1e-4, 0.)), vec3f(.48, .8, .36)))); }
@fragment fn solid(i: Out) -> @location(0) vec4f { return vec4f(light(i), 1.); }
@fragment fn glass(i: Out) -> @location(0) vec4f { return vec4f(light(i), .4); }`;
const glsl = ({ steps, origin }) => [`#version 300 es
layout(location=0) in uvec4 p;layout(location=1) in vec4 n;layout(location=2) in vec4 c;uniform mat4 camera;uniform float half_;out vec4 color;out vec3 normal;
void main(){uvec3 low=uvec3(p.w&63u,p.w>>12,(p.w>>6)&63u);vec3 world=vec3(p.xyz*uvec3(64u,16u,64u)+low)/vec3(${triple(steps)})+vec3(${triple(origin)});gl_Position=camera*vec4(world,1.);if(half_>0.)gl_Position.z=gl_Position.z*2.-gl_Position.w;color=c;normal=n.xyz;}`, `#version 300 es
precision highp float;in vec4 color;in vec3 normal;uniform float alpha;out vec4 o;void main(){o=vec4(color.rgb*(.55+.45*abs(dot(normalize(normal+vec3(0.,1e-4,0.)),vec3(.48,.8,.36)))),alpha);}`];

/** `what` is either { draws, list }, the buffers of a culler, or { ranges, solid }: [first, count] pairs over the original indices, the first `solid` pairs being the opaque ones. */
export async function createPainter(device, scene, source, format = 'rgba8unorm') {
  const U = GPUBufferUsage, vertex = device.createBuffer({ size: scene.vertex.byteLength, usage: U.VERTEX | U.COPY_DST }), camera = device.createBuffer({ size: 64, usage: U.UNIFORM | U.COPY_DST });
  for (let at = 0; at < scene.vertex.byteLength; at += 1 << 25) device.queue.writeBuffer(vertex, at, scene.vertex, at, Math.min(1 << 25, scene.vertex.byteLength - at));
  const module = device.createShaderModule({ code: wgsl(scene.packing) }), layout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX, buffer: {} }] });
  const pipeline = (entryPoint, blend, depthWriteEnabled) => device.createRenderPipelineAsync({
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }), primitive: { topology: 'triangle-list' }, depthStencil: { format: 'depth32float', depthWriteEnabled, depthCompare: 'greater-equal' },
    vertex: { module, entryPoint: 'vertex', buffers: [{ arrayStride: VERTEX_BYTES, attributes: [{ shaderLocation: 0, offset: 0, format: 'uint16x4' }, { shaderLocation: 1, offset: 8, format: 'snorm8x4' }, { shaderLocation: 2, offset: 12, format: 'unorm8x4' }] }] },
    fragment: { module, entryPoint, targets: [{ format, blend }] },
  });
  const mix = { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, solid = await pipeline('solid', undefined, true), glass = await pipeline('glass', { color: mix, alpha: mix }, false), group = device.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: camera } }] });
  return {
    vertex, setCamera: m => device.queue.writeBuffer(camera, 0, m),
    /** `glassToo`: false leaves glass out, 'solid' draws it like a wall. */
    paint(encoder, color, depth, what, { glassToo = true, timestampWrites } = {}) {
      const pass = encoder.beginRenderPass({ timestampWrites, colorAttachments: [{ view: color, loadOp: 'clear', storeOp: 'store', clearValue: CLEAR }], depthStencilAttachment: { view: depth, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } });
      pass.setBindGroup(0, group); pass.setVertexBuffer(0, vertex); pass.setPipeline(solid); pass.setIndexBuffer(what.draws ? what.list : source, 'uint32'); let calls = 0;
      const part = (from, to) => { if (what.draws) for (let g = from; g < to; g++, calls++) pass.drawIndexedIndirect(what.draws, g * 20); else { const a = from ? what.solid : 0, b = from ? what.ranges.length / 2 : what.solid; for (let i = a; i < b; i++, calls++) pass.drawIndexed(what.ranges[i * 2 + 1], 1, what.ranges[i * 2]); } };
      part(0, 3); if (glassToo) { if (glassToo !== 'solid') pass.setPipeline(glass); part(3, 4); } pass.end(); return calls;
    },
    destroy() { vertex.destroy(); camera.destroy(); },
  };
}

/** The path for a browser without WebGPU: the processor chose the ranges, and WebGL 2 draws them. */
export function createWebglPainter(canvas, scene) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }); if (!gl) throw new Error('no WebGL 2'); const clip = gl.getExtension('EXT_clip_control'), many = gl.getExtension('WEBGL_multi_draw'), program = gl.createProgram();
  glsl(scene.packing).forEach((s, i) => { const x = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(program, x); }); gl.linkProgram(program); gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, scene.vertex, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, scene.index, gl.STATIC_DRAW);
  gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, VERTEX_BYTES, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, true, VERTEX_BYTES, 8); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, VERTEX_BYTES, 12); for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
  clip?.clipControlEXT(clip.LOWER_LEFT_EXT, clip.ZERO_TO_ONE_EXT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.GEQUAL); gl.clearDepth(0); gl.clearColor(...CLEAR); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); const at = n => gl.getUniformLocation(program, n); gl.uniform1f(at('half_'), clip ? 0 : 1);
  return {
    gl, paint(camera, { ranges, solid }) {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.disable(gl.BLEND); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(at('camera'), false, camera);
      const part = (a, b) => { const n = b - a, counts = new Int32Array(n), from = new Int32Array(n); for (let i = 0; i < n; i++) { from[i] = ranges[(a + i) * 2] * 4; counts[i] = ranges[(a + i) * 2 + 1]; } if (many) many.multiDrawElementsWEBGL(gl.TRIANGLES, counts, 0, gl.UNSIGNED_INT, from, 0, n); else for (let i = 0; i < n; i++) gl.drawElements(gl.TRIANGLES, counts[i], gl.UNSIGNED_INT, from[i]); };
      gl.uniform1f(at('alpha'), 1); part(0, solid); gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(at('alpha'), .4); part(solid, ranges.length / 2);
    },
  };
}

/** The same place seen from 260 m up, to see what culling left out. */
export function fromAbove(eye, aspect) {
  const s = 1 / 230, height = 260, far = 700; // looks straight down, with north up
  return Float32Array.from([s / aspect, 0, 0, 0, 0, 0, 1 / far, 0, 0, -s, 0, 0, -eye[0] * s / aspect, eye[2] * s, 1 - (eye[1] + height) / far, 1]);
}
