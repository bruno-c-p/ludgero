import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game'), VAZIO = process.argv.includes('--vazio'), TOQUE = process.argv.includes('--toque'), SO = process.argv.slice(2).filter(a => !a.startsWith('--')), JUNTOS = 2, QUIETOS = 200, CALADO = 1000, START_LIMIT = 60000, PAGE_LIMIT = 180000, MINUTO = Math.floor(Date.now() / 60000) * 60000;
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const files = new Map(), read = f => files.get(f) || files.set(f, fs.readFileSync(f)).get(f);
const DADO = /\.(bin|json|webp|jpg)$/;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });

const within = (ms, work, failure) => { let timer; return Promise.race([work, new Promise((_, no) => { timer = setTimeout(() => no(new Error(failure())), ms); })]).finally(() => clearTimeout(timer)); };

async function abre(alvo) {
  const pedidos = new Set(), presos = [], faltam = []; let ultimo = Date.now(), solto = false, vezes = 0, indo = 0, desde = -1, segurou = false; const mexeu = () => { ultimo = Date.now(); desde = -1; };
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    if (u === '/solto') return r.end(!alvo || solto ? 'sim' : '');
    const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { faltam.push(u); r.writeHead(404); return r.end(); }
    if (DADO.test(u)) pedidos.add(u); mexeu();
    const vai = () => { indo++; r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); r.on('close', () => { indo--; mexeu(); }); r.end(read(f)); };
    if (VAZIO && u === alvo) { if (!vezes++) { r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); return r.end(); } solto = segurou = true; }
    if (u === alvo && !solto) presos.push(vai); else vai();
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.on('listening', r));
  const p = await b.newPage({ viewport: { width: 160, height: 90 } }), erros = []; p.on('pageerror', x => erros.push(String(x))); p.on('console', m => m.type() === 'error' && !/favicon|\/sala\//.test(m.location().url) && erros.push(m.text().slice(0, 300)));
  let defeito = '', fechou = false;
  // The game draws its traffic from the second in which it is created, so the date stands still until then: every startup gets the same cars and asks for the same files.
  await p.addInitScript(minute => { let created; Date.now = () => { if (window.T?.jogo) created ??= performance.now(); return Math.floor(minute + (created === undefined ? 0 : performance.now() - created)); }; }, MINUTO);
  // The loading text counts the seconds of a slow stage, and a clock is not a sign that the game is still busy
  const vigia = (async () => {
    let antes = '';
    while (!solto && !fechou) {
      await new Promise(r => setTimeout(r, 50)); const [q, aberta, passo] = await p.evaluate(`[window.QUADROS|0,!!window.ABERTA,window.T?.jogo?[8,9,10].map(T.n)+document.getElementById('load').textContent.replace(/ · \\d+ s$/,''):'']`).catch(() => [0, false, '']);
      if (antes !== (aberta ? 'aberta' : passo)) { antes = aberta ? 'aberta' : passo; mexeu(); }
      if (indo || desde < 0) { desde = q; continue; } if (q - desde < QUIETOS || Date.now() - ultimo < CALADO || !presos.length && !aberta) continue;
      solto = true; segurou = presos.length > 0; for (const f of presos.splice(0)) f();
    }
  })();
  const running = (async () => {
    await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo${TOQUE ? '&toque' : ''}${/^\/blood\/pac\//.test(alvo) || SO.some(s => s.includes('pac/')) ? '' : '&sem=pacotes'}`, { waitUntil: 'commit' });
    await within(START_LIMIT, p.waitForFunction('!!window.T?.jogo', null, { polling: 50, timeout: 0 }), () => `the game did not start in ${START_LIMIT / 1000} s${presos.length ? ', with the file still held' : ''}`);
    return p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t)),fim=Date.now()+100000,T=window.T,canal=new MessageChannel(),now=()=>performance.now();
      // up to 10 frames or 2 ms, then lets the page work: at once if the frames were busy, after a timer if they had nothing to do
      const roda=async(ate=()=>false)=>{const t=now();for(let i=0;i<10&&now()-t<2&&!ate();i++){T.quadro(.03);window.QUADROS=(window.QUADROS|0)+1}if(now()-t<2)await dorme(1);else await new Promise(r=>{canal.port1.onmessage=r;canal.port2.postMessage(0)})};
      for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      const open=()=>T.n(T.GAME.placeReady)===1;try{while(!open()){if(Date.now()>fim)return 'não abriu: fase '+T.n(T.GAME.phase)+', fotos '+T.n(T.GAME.startupFiles);await roda(open)}window.ABERTA=true;
        while(!await (await fetch('/solto')).text())await roda();await dorme(500);
        for(let i=0;i<200;i++){T.quadro(.03);if(i%20===0)await dorme(1)}}catch(x){return 'parou: '+x}
      return T.n(T.GAME.drawCalls)>20?'':'só '+T.n(T.GAME.drawCalls)+' desenhos'})()`);
  })();
  try { defeito = await within(PAGE_LIMIT, running, () => `the page did not finish in ${PAGE_LIMIT / 1000} s`); } catch (x) { defeito = String(x); }
  if (!defeito && VAZIO && alvo && vezes < 2) defeito = 'veio vazio e não foi pedido de novo';
  if (!defeito && alvo && !segurou) defeito = 'não foi pedido, então nada foi segurado';
  if (!defeito && erros.length) defeito = erros[0] + ' ' + faltam.join(' ');
  fechou = true; await p.close(); await Promise.allSettled([vigia, running]); srv.closeAllConnections(); srv.close();
  return { defeito, erros, pedidos };
}

const livre = await abre(''); if (livre.defeito) { console.log('RUIM sem segurar nada:', livre.defeito, livre.erros.join(' | ')); process.exit(1); }
let quadras = {}; const alvos = [...livre.pedidos].filter(u => { const m = u.match(/\/(?:arv\/q|blood\/(piso|chao(?=\/\d)))\/(longe\/)?[^/]+\.bin$/); if (!m) return true; const k = m[1] || m[2] || 'perto'; return (quadras[k] = (quadras[k] || 0) + 1) <= 2; }).filter(u => !SO.length || SO.some(s => u.includes(s)));
console.log(livre.pedidos.size, 'arquivos na abertura,', alvos.length, 'para segurar');
let ruins = 0; const fila = [...alvos];
await Promise.all(Array.from({ length: JUNTOS }, async () => { for (let u; u = fila.shift();) { const t = Date.now(), r = await abre(u); if (r.defeito) ruins++; console.log(r.defeito ? 'RUIM' : 'ok', u, ((Date.now() - t) / 1000).toFixed(0) + ' s', r.defeito, r.defeito ? r.erros.join(' | ').slice(0, 500) : ''); } }));
console.log(ruins ? ruins + ' travaram' : 'todos abriram'); await b.close(); process.exit(ruins ? 1 : 0);
