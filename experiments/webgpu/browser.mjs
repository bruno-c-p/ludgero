// Finds Playwright the way the other browser tests do, and serves folders on a free local port.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';

export function chromium() {
  for (const from of ['/usr/lib/node_modules/', `${execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()}/`, ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean).map(p => `${p}/`)]) try { return createRequire(from)('playwright').chromium; } catch { /* try the next folder */ }
  throw new Error('Playwright is missing: npm install -g playwright, or set NODE_PATH to the folder that has it');
}

// https://developer.chrome.com/blog/supercharge-web-ai-testing: needs a Vulkan driver, such as Ubuntu's mesa-vulkan-drivers
export const DOCUMENTED = ['--no-sandbox', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist'];
export const HARDWARE = [], SOFTWARE = ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
/** `mounts` maps a URL prefix to a folder. The longest prefix that matches wins. `changed` maps a whole path to the text to send instead. */
export async function serve(mounts, { port = 0, changed = {} } = {}) {
  const prefixes = Object.keys(mounts).sort((a, b) => b.length - a.length);
  const server = http.createServer((request, response) => {
    let url = decodeURIComponent(request.url.split('?')[0]); if (url.endsWith('/')) url += 'index.html';
    if (changed[url]) { response.writeHead(200, { 'content-type': TYPES[url.split('.').pop()], 'cache-control': 'no-store' }); return response.end(changed[url]); }
    const prefix = prefixes.find(p => url.startsWith(p)), root = prefix && path.resolve(mounts[prefix]), file = root && path.join(root, url.slice(prefix.length));
    if (!file || !file.startsWith(root + path.sep) || !fs.existsSync(file)) { response.writeHead(404); return response.end(); }
    response.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(file).size }); fs.createReadStream(file).pipe(response);
  }).listen(port, '127.0.0.1');
  await new Promise(ready => server.on('listening', ready).on('error', x => { throw x; }));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
