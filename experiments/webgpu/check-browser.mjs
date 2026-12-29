// Compiles every generated shader in Chromium, which refuses things that naga accepts. Run build-wgsl.mjs first.
//   node experiments/webgpu/check-browser.mjs [--out=folder] [--software] [--modules]
// --software uses SwiftShader, for machines without a GPU. --modules stops at the shader modules and builds no pipeline.
import path from 'node:path';
import { parseArgs } from 'node:util';
import { HARDWARE, SOFTWARE, chromium, serve } from './browser.mjs';

const HERE = import.meta.dirname, { values: options } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') }, software: { type: 'boolean' }, modules: { type: 'boolean' } } });

const check = async modulesOnly => {
  const { textureLayout, uniformLayout } = await import('/shaders/layout.mjs'), manifest = await (await fetch('/out/shaders.json')).json();
  const adapter = await navigator.gpu?.requestAdapter(); if (!adapter) return { missing: 'no WebGPU adapter' };
  const wanted = ['rg11b10ufloat-renderable', 'float32-filterable'].filter(f => adapter.features.has(f)), device = await adapter.requestDevice({ requiredFeatures: wanted }), failures = [], modules = new Map();
  const { vendor, architecture, isFallbackAdapter } = adapter.info, started = performance.now();
  let lost = ''; device.lost.then(l => { lost = l.message || l.reason; });
  await Promise.all(Object.entries(manifest.modules).map(async ([id, code]) => {
    const module = device.createShaderModule({ code }), errors = (await module.getCompilationInfo()).messages.filter(m => m.type === 'error');
    modules.set(id, module); if (errors.length) failures.push(`module ${id}: ${errors.slice(0, 3).map(m => `${m.lineNum}: ${m.message}`).join(' | ')}`);
  }));
  const compiled = performance.now(), groups = uniformLayout(device); let pipelines = 0;
  const FORMAT = { vec4: 'rgba16float', uvec2: 'rg32uint' }, ATTRIBUTE = { float: 'float32', vec2: 'float32x2', vec3: 'float32x3', vec4: 'float32x4' };
  if (!modulesOnly && !failures.length) await Promise.all(Object.entries(manifest.programs).map(async ([key, p]) => {
    const { attributes, outputs, textures } = p.interface;
    try {
      await device.createRenderPipelineAsync({
        layout: device.createPipelineLayout({ bindGroupLayouts: [groups, textureLayout(device, textures)] }),
        vertex: { module: modules.get(p.vertex), buffers: attributes.length ? [{ arrayStride: 256, attributes: attributes.map((a, i) => ({ shaderLocation: a.location, offset: i * 16, format: ATTRIBUTE[a.type] })) }] : [] },
        fragment: { module: modules.get(p.fragment), targets: outputs.map(o => { if (!FORMAT[o.type]) throw new Error(`output ${o.type}`); return { format: FORMAT[o.type] }; }) },
        primitive: { topology: 'triangle-list' }, depthStencil: { format: 'depth32float', depthCompare: 'always', depthWriteEnabled: true },
      });
      pipelines++;
    } catch (x) { failures.push(`program ${key} (${p.profiles.join(', ')}): ${x.message.slice(0, 600)}`); }
  }));
  return { adapter: `${vendor} ${architecture}${isFallbackAdapter ? ' (fallback)' : ''}`, features: wanted, modules: modules.size, pipelines, failures, lost, moduleMs: Math.round(compiled - started), pipelineMs: Math.round(performance.now() - compiled) };
};

const site = await serve({ '/shaders/': path.join(HERE, 'shaders'), '/out/': options.out, '/': HERE }), browser = await chromium().launch({ channel: 'chromium', args: options.software ? SOFTWARE : HARDWARE });
try {
  const page = await browser.newPage(); await page.goto(`${site.url}/blank.html`);
  const r = await page.evaluate(check, !!options.modules);
  if (r.missing) { console.error(`Chromium ${browser.version()}: ${r.missing}`); process.exitCode = 2; }
  else {
    for (const f of r.failures) console.error(`FAILED ${f}`);
    if (r.lost) console.error(`device lost: ${r.lost}`);
    console.log(`Chromium ${browser.version()}, ${r.adapter}, ${r.features.join(' ') || 'no optional features'}: ${r.modules} modules in ${r.moduleMs} ms, ${r.pipelines} pipelines in ${r.pipelineMs} ms, ${r.failures.length} failures`);
    process.exitCode = r.failures.length || r.lost ? 1 : 0;
  }
} finally { await browser.close(); site.close(); }
