// The page to look at. With WebGPU the GPU culls; without it, or with ?webgl, the processor's answer is drawn with WebGL 2.
import { createCuller, needs, openDevice } from './culler.mjs';
import { createPainter, createWebglPainter, fromAbove } from './draw.mjs';
import { cameraOf, visible } from './lists.mjs';
import { loadScene } from './session.mjs';

const $ = id => document.getElementById(id), query = new URLSearchParams(location.search), PLACES = ['Bairro à noite', 'Praça de dia', 'Avenida à noite', 'Longe do centro'], number = n => Math.round(n).toLocaleString('pt-BR');
PLACES.forEach((n, i) => $('place').add(new Option(n, i))); for (const k of ['place', 'view', 'camera', 'mode']) if (query.has(k) && k !== 'view') $(k).value = query.get(k);

let current = null, canvas = $('screen');
/** A canvas keeps its first kind of context, so each attempt gets a new one. */
const freshCanvas = () => { const c = canvas.cloneNode(); canvas.replaceWith(c); canvas = c; };
async function load() {
  window.READY = false; $('status').textContent = 'Carregando…'; const scene = await loadScene(`/culling-out/${$('place').value}`); current?.close(); current = null; freshCanvas();
  const { device, reason } = query.has('webgl') ? { reason: 'asked in the address' } : await openDevice(navigator.gpu, needs(scene)); let refused = reason;
  if (device) try { current = await openGpu(scene, device); } catch (x) { refused = String(x.message || x); device.destroy(); freshCanvas(); }
  if (refused) { console.info(`WebGL 2: ${refused}`); current = { scene, fallback: true, ...openWebgl(scene) }; }
  const chosen = $('view').value || query.get('view') || 0; $('view').replaceChildren(...scene.views.map((_, i) => new Option(`${i * 45}°`, i))); $('view').value = chosen;
  $('mode').options[0].disabled = !!refused; if (refused && $('mode').value === 'gpu') $('mode').value = 'cpu'; await show();
}
async function openGpu(scene, device) {
  for (const kind of ['validation', 'out-of-memory']) device.pushErrorScope(kind);
  const context = canvas.getContext('webgpu'), format = navigator.gpu.getPreferredCanvasFormat(); context.configure({ device, format, alphaMode: 'opaque' });
  const culler = await createCuller(device, await (await fetch('cull.wgsl')).text(), scene), painter = await createPainter(device, scene, culler.buffers.source, format), depth = device.createTexture({ size: scene.size, format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT });
  for (let i = 0; i < 2; i++) { const error = await device.popErrorScope(); if (error) throw error; }
  device.lost.then(l => { if (l.reason !== 'destroyed') { query.set('webgl', ''); load().catch(fail); } });
  return { scene, close: () => device.destroy(), paint(camera, what, view) { painter.setCamera(camera); const e = device.createCommandEncoder(); if (!what) { culler.write(view.view, view.grid); const pass = e.beginComputePass(); culler.encode(pass); pass.end(); } painter.paint(e, context.getCurrentTexture().createView(), depth.createView(), what ?? culler.buffers); device.queue.submit([e.finish()]); return device.queue.onSubmittedWorkDone(); } };
}
function openWebgl(scene) { const painter = createWebglPainter(canvas, scene); return { close: () => painter.gl.getExtension('WEBGL_lose_context')?.loseContext(), paint: (camera, what) => painter.paint(camera, what) }; }

async function show() {
  const { scene, paint, fallback } = current, view = scene.views[$('view').value], mode = $('mode').value, eye = new Float32Array(view.grid.buffer, view.grid.byteOffset, 3), camera = $('camera').value === 'above' ? fromAbove(eye, scene.size[0] / scene.size[1]) : cameraOf(view.view);
  const chosen = visible(scene, mode === 'none' ? view.distance : view.occlusion), triangles = chosen.counts.reduce((a, b) => a + b) / 3; await paint(camera, mode === 'gpu' ? null : chosen, view);
  // the GPU keeps its own count, which is up to 1% higher and is not read back
  $('status').textContent = `${{ gpu: 'Recorte na placa de vídeo, desenho com WebGPU', cpu: `Recorte no processador, desenho com ${fallback ? 'WebGL 2' : 'WebGPU'}`, none: 'Sem recorte' }[mode]}. ${mode === 'gpu' ? 'Cerca de ' : ''}${number(triangles)} triângulos desenhados.${fallback ? ' WebGPU não está em uso neste navegador.' : ''}`; window.READY = true;
}
const fail = x => { console.error(x); $('status').textContent = 'Não consegui abrir esta cena. Gera as cenas de novo e recarrega a página.'; };
$('place').onchange = () => load().catch(fail); for (const k of ['view', 'camera', 'mode']) $(k).onchange = () => show().catch(fail); load().catch(fail);
