import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const MIME = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const requests = [], server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } requests.push(u); r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(ok => server.on('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function collect(mode) {
  requests.length = 0; const p = await b.newPage({ viewport: { width: 160, height: 90 } }); await p.addInitScript(() => performance.setResourceTimingBufferSize(5000)); await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&sem=cedo${mode}`);
  await p.evaluate(`(async()=>{const sleep=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await sleep(50);const T=window.T;for(const k of ['drawElementsInstanced','drawElements','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}let t;while(T.n(50)!==1){t=performance.now();T.quadro(.03);await sleep(10)}window.openedAt=t})()`);
  await p.waitForLoadState('networkidle'); // what the opening frame itself asks for is what startup leaves for later
  const late = new Set(await p.evaluate(() => performance.getEntriesByType('resource').filter(r => r.startTime >= window.openedAt).map(r => decodeURIComponent(new URL(r.name).pathname))));
  const l = [...new Set(requests)].filter(u => !late.has(u)); await p.close(); return l;
}
const isData = u => /\.(bin|json|webp|jpg)$/.test(u) && !/^\/img\//.test(u), toName = u => u.startsWith('/blood/') ? u.slice(7) : '..' + u;
const phone = (await collect('&toque')).filter(isData).map(toName), pc = (await collect('')).filter(isData).map(toName); await b.close(); server.close();
const stage = u => /arv\/q\/|^piso\//.test(u) ? 1 : /mask\.m\.webp|fusca/.test(u) || !/\.(webp|jpg)$|frota\/|^portas\//.test(u) ? 0 : 2, byStage = l => [0, 1, 2].map(k => l.filter(u => stage(u) === k));
const both = byStage(phone.filter(u => pc.includes(u))), only = (l, o) => byStage(l.filter(u => !o.includes(u)));
fs.writeFileSync(new URL('startup_files.json', import.meta.url), JSON.stringify({ dos: both, celular: only(phone, pc), computador: only(pc, phone) }, null, 0).replaceAll('","', '",\n"') + '\n'); console.log(both.length, 'on both,', phone.length - both.length, 'phone only,', pc.length - both.length, 'desktop only'); process.exit(0);
