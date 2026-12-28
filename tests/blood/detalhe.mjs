// Os muros, os fios e as lojas de longe vêm em detalhe/N.bin, e o jogo abre cada bloco pelo lugar dele no arquivo. O arquivo de um bloco só já chegou aberto
// pelo navegador, e o jogo parava ao cortar no lugar errado. Aqui o jogador passa por todos os que têm um bloco só, sem os ajudantes, que era quando parava.
// Uso: node tests/blood/detalhe.mjs. Sai com erro se o jogo parar.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { gunzipSync } from 'zlib'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const d = fs.readFileSync(path.join(RAIZ, 'blood/detalhe.bin')), t = d.subarray(4, 4 + d.readUInt32LE(0)), porArquivo = new Map();
for (const q of JSON.parse(t[0] === 31 ? gunzipSync(t) : t).blocos) if (q.l !== undefined) porArquivo.set(q.l, [...(porArquivo.get(q.l) || []), q.c]);
const LUGARES = [...porArquivo].filter(([, l]) => l.length === 1).map(([k, [c]]) => [k, (c[0] + c[1]) / 2, (c[4] + c[5]) / 2]), pedidos = new Set();
if (!LUGARES.length) { console.log('PULA nenhum arquivo com um bloco só'); process.exit(0); }
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; pedidos.add(u); const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 160, height: 90 } }), erros = [];
p.on('pageerror', x => erros.push(String(x))); await p.addInitScript(() => { window.Worker = class { constructor() { throw Error('sem ajudante'); } }; });
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`); await p.waitForFunction('window.T?.jogo', null, { timeout: 90000 });
await p.evaluate(async () => { window.dorme = t => new Promise(r => setTimeout(r, t)); window.PARADO = 1; for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) T.gl[k] = () => {}; const m = T.gl.getExtension('WEBGL_multi_draw'); if (m) for (const k of ['multiDrawElementsWEBGL', 'multiDrawElementsInstancedWEBGL']) m[k] = () => {}; while (T.n(0) !== 1) { T.quadro(.05); await dorme(15); } });
let ruins = 0; for (const [k, x, z] of LUGARES) {
  const r = await p.evaluate(async ([x, z]) => { try { T.e.jogo_vai(T.jogo, x, z, 0, 15); for (let i = 0; i < 150; i++) { T.quadro(.03); await dorme(6); } return ''; } catch (e) { return String(e); } }, [x, z]), nao = pedidos.has(`/blood/detalhe/${k}.bin`) ? '' : 'não foi pedido';
  console.log(r || nao ? 'RUIM' : 'ok', `detalhe/${k}.bin`, r || nao); if (r || nao) { ruins++; if (r) break; }
}
if (erros.length) { ruins++; console.log('RUIM página', erros.join(' | ').slice(0, 400)); }
await b.close(); process.exit(ruins ? 1 : 0);
