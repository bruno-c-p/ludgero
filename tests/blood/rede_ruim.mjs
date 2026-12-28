// O que a página faz quando a rede falha: um arquivo que para no meio, que vem de outra versão ou que nunca vem certo, e um programa de outra versão.
// Tem que tentar de novo e abrir ou, quando não dá, dizer isso na tela. Uso: node tests/blood/rede_ruim.mjs [parte do nome do caso]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
// caso: arquivo, quantas vezes falha, como falha e o que a tela tem que dizer (nada: tem que abrir)
const CASOS = [
  ['parado no meio', '/blood/mundo.json', 1, 'para'], ['programa parado no meio', '/blood/jogo.wasm', 1, 'para'], ['sem resposta', '/blood/guias.bin', 1, 'cala'],
  ['de outra versão', '/blood/guias.bin', 5, 'troca'], ['nunca vem certo', '/blood/guias.bin', 1e9, 'troca', /Não consegui baixar/], ['foto que nunca vem certa', '/blood/mato1.webp', 1e9, 'cauda'],
  ['módulo de outra versão', '/blood/sala.js', 1, 'js'], ['módulo sempre de outra versão', '/blood/sala.js', 1e9, 'js', /Não consegui abrir/], ['módulo que não vem', '/blood/som.js', 2, '404'],
  ['ajudante que não vem', '/blood/ajudantes.js', 9, 'cala'], ['ajudante de outra versão', '/blood/ajudantes.js', 9, 'js'], ['pacote parado no meio', '/blood/pac/D0.0.bin', 1, 'para'], ['pacote que nunca vem certo', '/blood/pac/D0.0.bin', 1e9, 'troca'], ['pacote que não existe', '/blood/pac/D1.0.bin', 1e9, '404'],
].filter(c => { const so = process.argv.slice(2).find(a => !a.startsWith('--')); return !so || c[0].includes(so); });
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function roda([caso, alvo, falhas, modo, aviso]) {
  let n = 0; const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u);
    if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    const c = { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream', 'cache-control': /\?v=/.test(q.url) && !/js|css/.test(u) ? 'max-age=31536000, immutable' : 'no-cache' }, d = fs.readFileSync(f);
    if (u === alvo && n++ < falhas) {
      if (modo === 'cala') return; if (modo === '404') { r.writeHead(404); return r.end(); }
      r.writeHead(200, c); if (modo === 'para') return r.write(d.subarray(0, d.length >> 1)); return r.end(modo === 'js' ? '// antigo' : modo === 'cauda' ? Buffer.concat([d, Buffer.from('xx')]) : 'outro arquivo');
    }
    r.writeHead(200, c); r.end(d);
  }).listen(0, '127.0.0.1'); await new Promise(ok => srv.on('listening', ok));
  const cx = await b.newContext({ viewport: { width: 160, height: 90 } }), p = await cx.newPage(), t = Date.now(); let fim = 'nada em 100 s';
  await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo${process.argv.includes('--toque') ? '&toque' : ''}${/^pacote/.test(caso) ? '' : '&sem=pacotes'}`);
  while (Date.now() - t < 100000) {
    const s = await p.evaluate(`(()=>{const T=window.T;if(T?.jogo){if(!window.CALADO){window.CALADO=1;for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}for(let i=0;i<4&&T.n(0)!==1;i++)T.quadro(.03);if(T.n(0)===1)return 'abriu'}return document.getElementById('load').textContent})()`).catch(() => '');
    if (s === 'abriu' || /Não consegui/.test(s)) { fim = s; break; } await new Promise(ok => setTimeout(ok, 30));
  }
  await cx.close(); srv.closeAllConnections(); srv.close(); return [aviso ? aviso.test(fim) : fim === 'abriu', fim, ((Date.now() - t) / 1000).toFixed(0) + ' s', n + ' pedidos'];
}
let ruins = 0; const fila = [...CASOS];
await Promise.all([0, 1, 2].map(async () => { for (let c; c = fila.shift();) { const [ok, ...r] = await roda(c); if (!ok) ruins++; console.log(ok ? 'ok  ' : 'RUIM', c[0] + ':', ...r); } }));
await b.close(); process.exit(ruins ? 1 : 0);
