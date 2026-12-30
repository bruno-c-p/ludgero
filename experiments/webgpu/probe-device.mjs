// Does a WebGPU device survive on this machine with nothing of the game on the page? It clears a canvas for 300 frames with each set of
// browser options. Written because the device went away by itself in CI.   node experiments/webgpu/probe-device.mjs
import { DOCUMENTED, SOFTWARE, chromium } from './browser.mjs';

const http = await import('node:http'), site = http.createServer((_, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><canvas width=320 height=180></canvas>'); }).listen(0, '127.0.0.1'); await new Promise(r => site.on('listening', r));
for (const [name, args] of Object.entries({ 'the options used so far': SOFTWARE, 'the ones Chrome documents for headless Linux': DOCUMENTED })) for (const canvas of [true, false]) {
  const browser = await chromium().launch({ channel: 'chromium', args });
  try {
    const page = await browser.newPage(); await page.goto(`http://127.0.0.1:${site.address().port}/`);
    const r = await page.evaluate(async canvas => {
      const adapter = await navigator.gpu?.requestAdapter(); if (!adapter) return 'no adapter'; const device = await adapter.requestDevice(); let lost = null, n = 0; device.lost.then(l => { lost = `${l.reason}: ${l.message}`; }); const format = navigator.gpu.getPreferredCanvasFormat();
      const c = canvas && document.querySelector('canvas').getContext('webgpu'), own = device.createTexture({ size: [320, 180], format, usage: 16 }); if (c) c.configure({ device, format }); const start = performance.now();
      for (; n < 300 && !lost && performance.now() - start < 30000; n++) { await new Promise(requestAnimationFrame); const e = device.createCommandEncoder(); e.beginRenderPass({ colorAttachments: [{ view: (c ? c.getCurrentTexture() : own).createView(), loadOp: 'clear', storeOp: 'store' }] }).end(); device.queue.submit([e.finish()]); }
      await new Promise(r => setTimeout(r, 1000)); return `${adapter.info.vendor} ${adapter.info.architecture} ${adapter.info.description}: ${lost ? `LOST after ${n} frames, ${lost}` : `alive after ${n} frames`}`;
    }, canvas); console.log(`${name}, ${canvas ? 'canvas' : 'texture only'}: ${r}`);
  } catch (x) { console.log(`${name}: ${x.message.split('\n')[0]}`); } finally { await browser.close(); }
}
site.close();
