// The page to look at. With WebGPU the GPU culls; without it, or with ?webgl, the processor's answer is drawn with WebGL 2.
import { createCuller, needs, openDevice } from './culler.mjs';
import { createPainter, createWebglPainter, fromAbove } from './draw.mjs';
import { cameraOf, visible } from './lists.mjs';
import { loadScene } from './session.mjs';

const $ = id => document.getElementById(id), query = new URLSearchParams(location.search), PLACES = ['Bairro à noite', 'Praça de dia', 'Avenida à noite', 'Longe do centro'], number = n => Math.round(n).toLocaleString('pt-BR');
PLACES.forEach((n, i) => $('place').add(new Option(n, i))); for (const k of ['place', 'view', 'camera', 'mode']) if (query.has(k) && k !== 'view') $(k).value = query.get(k);

let current = null, canvas = $('screen');
async function load() {
  window.READY = false; $('status').textContent = 'Carregando…'; const scene = await loadScene(`/culling-out/${$('place').value}`); current?.close(); const { device, reason } = query.has('webgl') ? { reason: 'pedido no endereço' } : await openDevice(navigator.gpu, needs(scene));
  if (canvas.used) { const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; } canvas.used = true;
  const chosen = $('view').value || query.get('view') || 0; $('view').replaceChildren(...scene.views.map((_, i) => new Option(`${i * 45}°`, i))); $('view').value = chosen;
  current = device ? await openGpu(scene, device) : { scene, reason, ...openWebgl(scene) }; $('mode').options[0].disabled = !device; if (!device && $('mode').value === 'gpu') $('mode').value = 'cpu'; await show();
}
async function openGpu(scene, device) {
  const context = canvas.getContext('webgpu'), format = navigator.gpu.getPreferredCanvasFormat(); context.configure({ device, format, alphaMode: 'opaque' });
  const culler = await createCuller(device, await (await fetch('cull.wgsl')).text(), scene), painter = await createPainter(device, scene, culler.buffers.source, format), depth = device.createTexture({ size: scene.size, format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT });
  device.lost.then(l => { if (l.reason !== 'destroyed') { query.set('webgl', ''); load(); } });
  return { scene, close: () => device.destroy(), paint(camera, what, view) { painter.setCamera(camera); const e = device.createCommandEncoder(); if (!what) { culler.write(view.view, view.grid); const pass = e.beginComputePass(); culler.encode(pass); pass.end(); } painter.paint(e, context.getCurrentTexture().createView(), depth.createView(), what ?? culler.buffers); device.queue.submit([e.finish()]); return device.queue.onSubmittedWorkDone(); } };
}
function openWebgl(scene) { const painter = createWebglPainter(canvas, scene); return { close: () => painter.gl.getExtension('WEBGL_lose_context')?.loseContext(), paint: (camera, what) => painter.paint(camera, what) }; }

async function show() {
  const { scene, paint, reason } = current, view = scene.views[$('view').value], mode = $('mode').value, eye = new Float32Array(view.grid.buffer, view.grid.byteOffset, 3), camera = $('camera').value === 'above' ? fromAbove(eye, scene.size[0] / scene.size[1]) : cameraOf(view.view);
  const chosen = visible(scene, mode === 'none' ? view.distance : view.occlusion), triangles = chosen.counts.reduce((a, b) => a + b) / 3; await paint(camera, mode === 'gpu' ? null : chosen, view);
  $('status').textContent = `${{ gpu: 'Recorte na placa de vídeo, desenho com WebGPU', cpu: `Recorte no processador, desenho com ${reason ? 'WebGL 2' : 'WebGPU'}`, none: 'Sem recorte' }[mode]}. ${number(triangles)} triângulos desenhados.${reason ? ' WebGPU não está em uso neste navegador.' : ''}`; window.READY = true;
}
const fail = x => { console.error(x); $('status').textContent = 'Não consegui abrir esta cena. Gera as cenas de novo e recarrega a página.'; };
$('place').onchange = () => load().catch(fail); for (const k of ['view', 'camera', 'mode']) $(k).onchange = () => show().catch(fail); load().catch(fail);
