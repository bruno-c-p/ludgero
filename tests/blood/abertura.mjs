// Abre a versão em Blood várias vezes, cada uma segurando um arquivo diferente até todos os outros terem chegado.
// O jogo tem que abrir e andar em qualquer ordem de chegada.
// Com --vazio, em vez de segurar, a primeira resposta do arquivo vem sem nada dentro: a página tem que pedir de novo.
// Os arquivos vêm um a um (?sem=pacotes), que é o caso mais solto; para segurar os pacotes, peça "pac/".
// Com --toque, abre como no celular, que usa outros arquivos; sem ele, como no computador.
// Uso: node tests/blood/abertura.mjs [--toque] [parte do nome dos arquivos a segurar; sem nada, todos]. Sai com erro se algum atraso travar.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game'), VAZIO = process.argv.includes('--vazio'), TOQUE = process.argv.includes('--toque'), SO = process.argv.slice(2).filter(a => !a.startsWith('--')), JUNTOS = 2;
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const DADO = /\.(bin|json|webp|jpg)$/;
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** Abre a página segurando `alvo`; devolve o defeito (vazio se abriu) e os arquivos pedidos. */
async function abre(alvo) {
  const pedidos = new Set(), presos = [], faltam = []; let ultimo = Date.now(), solto = false, vezes = 0;
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    if (u === '/solto') return r.end(!alvo || solto || !presos.length && Date.now() - ultimo > 6000 ? 'sim' : '');
    const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { faltam.push(u); r.writeHead(404); return r.end(); }
    if (DADO.test(u)) pedidos.add(u);
    const vai = () => { r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); r.on('close', () => ultimo = Date.now()); };
    if (VAZIO && u === alvo) { if (!vezes++) { r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); return r.end(); } solto = true; }
    ultimo = Date.now(); if (u === alvo && !solto) presos.push(vai); else vai();
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r));
  // só solta depois de os outros terem chegado há um tempo
  const vigia = setInterval(() => { if (presos.length && Date.now() - ultimo > 4000) { solto = true; for (const f of presos.splice(0)) f(); } }, 200);
  const p = await b.newPage({ viewport: { width: 160, height: 90 } }), erros = []; p.on('pageerror', x => erros.push(String(x))); p.on('console', m => m.type() === 'error' && !/favicon|\/sala\//.test(m.location().url) && erros.push(m.text().slice(0, 300)));
  let defeito = '';
  try {
    await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo${TOQUE ? '&toque' : ''}${/^\/blood\/pac\//.test(alvo) || SO.some(s => s.includes('pac/')) ? '' : '&sem=pacotes'}`);
    defeito = await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t)),fim=Date.now()+100000;while(!window.T?.jogo)await dorme(50);const T=window.T;
      for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      try{while(T.n(0)!==1){if(Date.now()>fim)return 'não abriu: fase '+T.n(9)+', fotos '+T.n(10);T.quadro(.03);await dorme(10)}
        // arquivo que não segura a abertura chega com o jogo andando
        while(!await (await fetch('/solto')).text()){for(let i=0;i<10;i++)T.quadro(.03);await dorme(200)}await dorme(500);
        for(let i=0;i<200;i++){T.quadro(.03);if(i%20===0)await dorme(1)}}catch(x){return 'parou: '+x}
      return T.n(1)>20?'':'só '+T.n(1)+' desenhos'})()`);
  } catch (x) { defeito = String(x); }
  if (!defeito && VAZIO && alvo && vezes < 2) defeito = 'veio vazio e não foi pedido de novo';
  if (!defeito && erros.length) defeito = erros[0] + ' ' + faltam.join(' ');
  clearInterval(vigia); await p.close(); srv.closeAllConnections(); srv.close();
  return { defeito, erros, pedidos };
}

const livre = await abre(''); if (livre.defeito) { console.log('RUIM sem segurar nada:', livre.defeito, livre.erros.join(' | ')); process.exit(1); }
// das quadras e dos pedaços do chão, que são todos do mesmo tipo, bastam dois de cada
let quadras = {}; const alvos = [...livre.pedidos].filter(u => { const m = u.match(/\/(?:arv\/q|blood\/(piso|chao(?=\/\d)))\/(longe\/)?[^/]+\.bin$/); if (!m) return true; const k = m[1] || m[2] || 'perto'; return (quadras[k] = (quadras[k] || 0) + 1) <= 2; }).filter(u => !SO.length || SO.some(s => u.includes(s)));
console.log(livre.pedidos.size, 'arquivos na abertura,', alvos.length, 'para segurar');
let ruins = 0; const fila = [...alvos];
await Promise.all(Array.from({ length: JUNTOS }, async () => { for (let u; u = fila.shift();) { const t = Date.now(), r = await abre(u); if (r.defeito) ruins++; console.log(r.defeito ? 'RUIM' : 'ok', u, ((Date.now() - t) / 1000).toFixed(0) + ' s', r.defeito, r.defeito ? r.erros.join(' | ').slice(0, 500) : ''); } }));
console.log(ruins ? ruins + ' travaram' : 'todos abriram'); await b.close(); process.exit(ruins ? 1 : 0);
