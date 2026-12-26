// Grava quais arquivos o jogo pede antes de abrir, no celular e no computador, em pipeline/blood/cedo.json: a página pede todos no começo, sem esperar o jogo descobrir um a um.
// Rode quando a abertura passar a pedir outros arquivos, e depois o versao.mjs. Lista velha não estraga nada: o que sobrar é pedido à toa e o que faltar é pedido depois.
// Precisa do playwright. Uso: node pipeline/blood/cedo.mjs
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const pedidos = [], srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } pedidos.push(u); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(ok => srv.on('listening', ok));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function lista(modo) {
  pedidos.length = 0; const p = await b.newPage({ viewport: { width: 160, height: 90 } }); await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo&sem=cedo${modo}`);
  await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(50);const T=window.T;for(const k of ['drawElementsInstanced','drawElements','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}while(!(T.n(9)===3&&T.n(8)===0&&T.n(0)===1)){T.quadro(.03);await dorme(10)}})()`);
  const l = [...new Set(pedidos)]; await p.close(); return l;
}
// o elenco de veículos muda com a hora: só entram os que o jogo pede sempre, e os outros ele pede sozinho logo em seguida
const dado = u => /\.(bin|json|webp|jpg)$/.test(u) && !/^\/img\//.test(u) && (!/^\/(data\/frota|blood\/portas)\//.test(u) || /\/fusca\.bin$/.test(u)), nome = u => u.startsWith('/blood/') ? u.slice(7) : '..' + u;
const cel = (await lista('&toque')).filter(dado).map(nome), pc = (await lista('')).filter(dado).map(nome); await b.close(); srv.close();
// primeiro o que o jogo abre primeiro; ruas e quadras só são montadas depois de tudo o mais
const fim = u => /arv\/q\/|^piso\//.test(u) && !u.endsWith('lista.json') ? 1 : 0, ordem = l => l.map((u, i) => [fim(u), i, u]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
const dos = ordem(cel.filter(u => pc.includes(u))), so = (l, o) => ordem(l.filter(u => !o.includes(u)));
fs.writeFileSync(new URL('cedo.json', import.meta.url), JSON.stringify({ dos, celular: so(cel, pc), computador: so(pc, cel) }, null, 0).replaceAll('","', '",\n"') + '\n'); console.log(dos.length, 'dos dois,', cel.length - dos.length, 'só do celular,', pc.length - dos.length, 'só do computador'); process.exit(0);
