// Finds Playwright the way the other browser tests do, and serves folders on a free local port.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import { createRequire } from 'node:module';
import path from 'node:path';

/** `name` is what Playwright calls it: chromium or firefox. */
export function engine(name) {
  for (const from of ['/usr/lib/node_modules/', `${execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim()}/`, ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean).map(p => `${p}/`)]) try { return createRequire(from)('playwright')[name]; } catch { /* try the next folder */ }
  throw new Error('Playwright is missing: npm install -g playwright, or set NODE_PATH to the folder that has it');
}

export const chromium = () => engine('chromium');
/** Opens a browser by the name of a product. WebGPU in Firefox is asked for by name, in case this build leaves it off. */
export const launch = (product, args = [], headless = true) => product === 'firefox' ? engine('firefox').launch({ headless, firefoxUserPrefs: { 'dom.webgpu.enabled': true, 'gfx.webgpu.ignore-blocklist': true, 'privacy.reduceTimerPrecision': false /* it rounds to 1 ms */ } }) : engine('chromium').launch({ headless, channel: product, args });

// https://developer.chrome.com/blog/supercharge-web-ai-testing: needs a Vulkan driver, such as Ubuntu's mesa-vulkan-drivers
export const DOCUMENTED = ['--no-sandbox', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist'];
export const HARDWARE = [], SOFTWARE = ['--enable-unsafe-webgpu', '--use-webgpu-adapter=swiftshader', '--enable-features=Vulkan', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
/** `mounts` maps a URL prefix to a folder. The longest prefix that matches wins. `changed` maps a whole path to the text to send instead. `rooms` is the port of a local room server, which gets everything under /sala/ and the list in /salas. */
export async function serve(mounts, { port = 0, changed = {}, rooms = 0 } = {}) {
  const prefixes = Object.keys(mounts).sort((a, b) => b.length - a.length);
  const server = http.createServer((request, response) => {
    let url = decodeURIComponent(request.url.split('?')[0]); if (url.endsWith('/')) url += 'index.html';
    if (rooms && /^\/salas?(\/|$)/.test(url)) return void request.pipe(http.request({ host: 'localhost', port: rooms, path: request.url, method: request.method, headers: request.headers }, r => { response.writeHead(r.statusCode, r.headers); r.pipe(response); }).on('error', () => { response.writeHead(502); response.end(); }));
    if (changed[url]) { response.writeHead(200, { 'content-type': TYPES[url.split('.').pop()], 'cache-control': 'no-store' }); return response.end(changed[url]); }
    const prefix = prefixes.find(p => url.startsWith(p)), root = prefix && path.resolve(mounts[prefix]), file = root && path.join(root, url.slice(prefix.length));
    if (!file || !file.startsWith(root + path.sep) || !fs.existsSync(file)) { response.writeHead(404); return response.end(); }
    response.writeHead(200, { 'content-type': TYPES[file.split('.').pop()] || 'application/octet-stream', 'content-length': fs.statSync(file).size }); fs.createReadStream(file).pipe(response);
  }).listen(port, '127.0.0.1');
  server.on('upgrade', (request, socket, head) => { // a WebSocket goes to the room server byte by byte
    if (!rooms || !request.url.startsWith('/sala/')) return socket.destroy(); const to = net.connect(rooms, 'localhost', () => { const h = request.rawHeaders; to.write(`${request.method} ${request.url} HTTP/1.1\r\n${h.map((x, i) => i % 2 ? '' : `${x}: ${h[i + 1]}\r\n`).join('')}\r\n`); to.write(head); socket.pipe(to).pipe(socket); }); for (const s of [to, socket]) s.on('error', () => { to.destroy(); socket.destroy(); });
  });
  await new Promise(ready => server.on('listening', ready).on('error', x => { throw x; }));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
