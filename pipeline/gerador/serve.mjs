// Abre o gerador num navegador de verdade: node pipeline/gerador/serve.mjs, depois http://localhost:8090/?test
import http from 'http'; import fs from 'fs'; import { acha } from './acha.mjs';
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', css: 'text/css', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', wasm: 'application/wasm' };
http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = acha(u); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(8090, '127.0.0.1', () => console.log('http://localhost:8090/?test'));
