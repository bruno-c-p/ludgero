// Confere quando o jogo coleta telemetria: ligada para todos, aviso só na primeira visita, desligar vale sempre e o convite não leva a escolha. O servidor é de mentira e fica nesta máquina.
import http from 'http'; import fs from 'fs'; import path from 'path'; import assert from 'assert/strict'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game'), FOTOS = process.env.FOTOS, dorme = ms => new Promise(r => setTimeout(r, ms));
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css', jpg: 'image/jpeg' };
const arrived = []; // visit reports as the server gets them: the browser does not always announce a request made while the page closes
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.startsWith('/telemetria/')) { let t = ''; return q.on('data', d => { t += d; }).on('end', () => { if (u.endsWith('/visita')) arrived.push(JSON.parse(t)); r.end('{}'); }); } if (u === '/sala/') return r.end('{"gtasl":1}'); if (u === '/vazia') return r.writeHead(200, { 'content-type': 'text/html' }).end('');
  if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const BASE = `http://127.0.0.1:${srv.address().port}`, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });

async function jogador({ choice, sinais = {}, tela = { width: 900, height: 500 }, ...mais } = {}) {
  const cx = await b.newContext({ viewport: tela, ...mais }), lotes = [], visits = [], quebras = []; cx.setDefaultTimeout(+process.env.ESPERA || 90e3);
  await cx.addInitScript(s => { for (const [k, v] of Object.entries({ webdriver: false, ...s })) Object.defineProperty(Navigator.prototype, k, { get: () => v, configurable: true }); for (const k of ['drawElementsInstanced', 'drawElements', 'drawArrays', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => { }; const x = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : x.call(this, n); }; }, sinais);
  await cx.addInitScript(c => { if (c && !localStorage.gtasl_telemetria) localStorage.gtasl_telemetria = c; const f = window.fetch; window.fetch = (u, ...a) => { if (String(u).includes('/telemetria/') && !localStorage.gtasl_telemetria) setTimeout(() => { throw Error('sent before the notice: ' + u); }); return f(u, ...a); }; }, choice);
  await cx.routeWebSocket(/\/sala\//, w => w.onMessage(m => { if (m === '.') w.send('.'); else if (JSON.parse(m).t === 'oi') w.send(JSON.stringify({ t: 'ola', i: 1, n: JSON.parse(m).n, host: 1, pub: 0, g: [], h: 15, c: 0 })); }));
  cx.on('request', q => { if (q.url().endsWith('/telemetria/eventos')) lotes.push(JSON.parse(q.postData())); else if (q.url().endsWith('/telemetria/visita')) visits.push(JSON.parse(q.postData())); });
  const abre = async (q = '?mudo') => { const p = await cx.newPage(); p.on('pageerror', x => /de propósito/.test(x) || quebras.push(String(x))); await p.goto(`${BASE}/blood/${q}`); await menu(p); return p; };
  const distintos = k => new Set(lotes.flatMap(l => l[k]).map(x => x.id)).size; // duas abas podem mandar o mesmo, e o servidor conta uma vez
  return { cx, lotes, visits, quebras, abre, sessoes: () => distintos('sessoes'), eventos: () => distintos('eventos') };
}
const menu = p => p.locator('#menu.on').waitFor(), aviso = p => p.locator('#aviso').isVisible(), guardado = p => p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('ludgero_tel_')));
const falha = p => p.evaluate(() => { setTimeout(() => { throw new TypeError('de propósito'); }); }), ate = async (f, n, nome) => { for (let i = 0; i < 100 && f() < n; i++) await dorme(50); assert.equal(f(), n, nome); };
const opcoes = async p => { if (!await p.locator('#ops').isVisible()) await p.locator('[data-tab=ops]:visible').click(); await p.locator('[data-grupo=g-privacidade]').click(); }, foto = async (p, n) => { if (FOTOS) await p.screenshot({ path: path.join(FOTOS, n + '.png') }); };

const CASOS = {
  async 'a visit reports from the first script to playing, and a closed load says where it stopped'() {
    const j = await jogador({ choice: '"visto"' }), p = await j.abre(); await p.waitForFunction('window.READY', null, { polling: 200 }); await ate(() => j.visits.filter(v => v.stages.at(-1) !== null).length && 1, 1, 'playable');
    const first = j.visits[0], ready = j.visits.findLast(v => v.stages.at(-1) !== null), reached = ready.stages.filter(t => t !== null); assert.deepEqual(first.stages.slice(1), Array(7).fill(null)); assert.equal(reached.length, 8, JSON.stringify(ready.stages)); assert.deepEqual(reached, [...reached].sort((a, b) => a - b)); assert.equal(ready.versao, /src="ponte\.js\?v=(\w*)"/.exec(fs.readFileSync(path.join(RAIZ, 'blood/index.html'), 'utf8'))[1]); /* empty until the site is published */ assert.notEqual(ready.gpu, null);
    await p.locator('#play').click(); await dorme(7000); await p.evaluate(() => { const end = performance.now() + 7000; while (performance.now() < end); }); await dorme(1500);
    const stuck = j.visits.find(v => v.frozen); assert.ok(stuck?.freezes[3] >= 5000, 'the worker reports a freeze while it lasts: ' + JSON.stringify(j.visits.at(-1))); await p.goto(BASE + '/vazia'); await dorme(300); const lastOf = v => arrived.findLast(x => x.id === v.id), end = lastOf(first); assert.ok(end.play?.fps > 0 && end.play.engine > 0 && end.play.js >= 0 && end.play.draws > 0, JSON.stringify(end)); assert.ok(end.freezes[2] >= 1); console.log('    ' + JSON.stringify(end));
    const c = await jogador({ choice: '"visto"' }); await c.cx.route('**/jogo.wasm*', () => { }); const q = await c.cx.newPage();
    // a slow machine takes seconds to get to the second stage, so the page says when it did
    await q.addInitScript(() => { let visit; Object.defineProperty(window, 'VISIT', { configurable: true, get: () => visit, set(v) { const mark = v.mark; v.mark = name => { mark(name); window.MARKED = name; }; visit = v; } }); });
    await q.goto(BASE + '/blood/?mudo', { waitUntil: 'commit' }); await ate(() => c.visits.length && 1, 1, 'early report'); await q.waitForFunction("window.MARKED === 'pagina' && performance.now() >= 1500", null, { polling: 50 });
    const before = arrived.length; await q.goto(BASE + '/vazia'); await ate(() => arrived.slice(before).some(v => v.id === c.visits[0].id && !v.frozen && v.ms >= 1500) && 1, 1, 'last report'); const gone = lastOf(c.visits[0]); assert.ok(gone.stages[1] !== null && gone.stages[2] === null, JSON.stringify(gone)); assert.ok(gone.ms >= 1500); await c.cx.close(); return j;
  },
  async 'a first visit that dies on the logo sends nothing, and the next one tells it after the notice'() {
    const j = await jogador(); await j.cx.route('**/ponte.js*', () => { }); const p = await j.cx.newPage(); await p.goto(BASE + '/blood/?mudo', { waitUntil: 'commit' }); await dorme(2500); assert.equal(await aviso(p), false); await p.goto(BASE + '/vazia'); await dorme(300);
    assert.equal(j.lotes.length + j.visits.length, 0); assert.equal((await guardado(p)).length, 1); await j.cx.unroute('**/ponte.js*'); const q = await j.abre(); await ate(() => j.visits.length && 1, 1, 'reports'); await dorme(500); assert.equal(await aviso(q), true);
    const late = j.visits.filter(v => v.late); assert.equal(late.length, 1); assert.equal(late[0].stages[1], null); assert.ok(late[0].ms >= 1500, `${late[0].ms}`); assert.ok(j.visits.some(v => !v.late && v.id !== late[0].id)); assert.equal((await guardado(q)).some(k => k.startsWith('ludgero_tel_visit_')), false); return j;
  },
  async 'opting out before a stored visit is told clears it for good'() {
    const j = await jogador(); await j.cx.route('**/ponte.js*', () => { }); const p = await j.cx.newPage(); await p.goto(BASE + '/blood/?mudo', { waitUntil: 'commit' }); await dorme(800); await p.goto(BASE + '/vazia'); await p.evaluate(() => { localStorage.gtasl_telemetria = '0'; }); await j.cx.unroute('**/ponte.js*');
    const q = await j.abre(); await dorme(700); assert.deepEqual(await guardado(q), []); assert.equal(j.lotes.length + j.visits.length, 0); return j;
  },
  async 'sem nada no endereço, a sessão e a falha chegam'() {
    const j = await jogador(), p = await j.abre(); await ate(j.sessoes, 1, 'sessões'); await falha(p); await ate(j.eventos, 1, 'falhas'); return j;
  },
  async 'o aviso aparece na primeira visita, não cobre o Jogar, e não volta mesmo sem resposta'() {
    const j = await jogador(); let p = await j.abre(); assert.equal(await aviso(p), true); const t = await p.locator('#aviso').innerText(); for (const r of [/falhas/, /desempenho/, /navegador/, /sistema/, /placa de vídeo/, /identifica/]) assert.match(t, r); await p.locator('#play').click({ trial: true });
    await ate(j.sessoes, 1, 'first session'); await p.reload(); await menu(p); await ate(j.sessoes, 2, 'sessões'); assert.equal(await aviso(p), false); return j;
  },
  async 'Entendi fecha o aviso e a coleta segue'() {
    const j = await jogador(), p = await j.abre(); await p.locator('#aviso').getByRole('button', { name: 'Entendi' }).click(); assert.equal(await aviso(p), false); await falha(p); await ate(j.eventos, 1, 'falhas'); return j;
  },
  async 'Desligar para o envio em todas as abas, apaga o que esperava e vale nas próximas visitas'() {
    const j = await jogador(), outra = await j.abre(), p = await j.abre(); await ate(j.sessoes, 2, 'sessões'); await p.reload(); await menu(p); await ate(j.sessoes, 3, 'sessões'); await opcoes(p); assert.equal(await p.locator('#coleta').isChecked(), true);
    await outra.locator('#aviso').getByRole('button', { name: 'Desligar' }).click(); assert.equal(await aviso(outra), false); const n = j.lotes.length, m = j.visits.length; await falha(outra); await falha(p); await dorme(6000); assert.deepEqual(await guardado(p), []);
    for (const q of ['?mudo', '?mudo&telemetria']) { const v = await j.abre(q); assert.equal(await aviso(v), false); await opcoes(v); assert.equal(await v.locator('#coleta').isChecked(), false); await falha(v); await dorme(500); assert.deepEqual(await guardado(v), []); await v.close(); }
    assert.equal(j.lotes.length, n); assert.equal(j.visits.length, m); return j;
  },
  async 'desligar no meio de uma queda de internet não manda nada quando ela volta'() {
    const j = await jogador(), p = await j.abre(); await ate(j.sessoes, 1, 'sessões'); await opcoes(p); await j.cx.setOffline(true); await falha(p); await dorme(300); assert.ok((await guardado(p)).some(k => k.startsWith('ludgero_tel_e_')));
    await p.locator('#coleta').uncheck(); assert.deepEqual(await guardado(p), []); await j.cx.setOffline(false); await dorme(500); assert.equal(j.eventos(), 0); return j;
  },
  async 'dá para ligar de novo em Opções, e a escolha fica'() {
    const j = await jogador(); let p = await j.abre(); await p.locator('#aviso').getByRole('button', { name: 'Desligar' }).click(); await p.reload(); await menu(p); const n = j.lotes.length; await falha(p); await dorme(500); assert.equal(j.lotes.length, n);
    await opcoes(p); await p.locator('#coleta').check(); await falha(p); await ate(j.eventos, 1, 'falhas'); await p.reload(); await menu(p); await opcoes(p); assert.equal(await p.locator('#coleta').isChecked(), true); return j;
  },
  async 'ligar numa aba começa a coleta na outra que abriu desligada, sem recarregar'() {
    const j = await jogador(), p = await j.abre(); await p.locator('#aviso').getByRole('button', { name: 'Desligar' }).click(); await p.reload(); await menu(p); const outra = await j.abre(), n = j.sessoes(); await opcoes(outra); await opcoes(p); await p.locator('#coleta').check();
    await ate(j.sessoes, n + 2, 'uma sessão por aba'); assert.equal(await outra.locator('#coleta').isChecked(), true); await falha(outra); await ate(j.eventos, 1, 'falhas'); return j;
  },
  async 'escolher numa aba tira o aviso da outra'() {
    for (const liga of [false, true]) { const j = await jogador(), outra = await j.abre(), p = await j.abre(); assert.equal(await aviso(outra), true); await opcoes(p); await p.locator('#coleta').click(); if (liga) { await outra.evaluate(() => { document.getElementById('aviso').hidden = false; }); await p.locator('#coleta').click(); } await dorme(300); assert.equal(await aviso(outra), false, 'ligada: ' + liga); await opcoes(outra); assert.equal(await outra.locator('#coleta').isChecked(), liga); await j.cx.close(); }
    return jogador();
  },
  async 'pedido de não rastrear e navegador de teste contam como desligado, sem aviso'() {
    for (const sinais of [{ doNotTrack: '1' }, { globalPrivacyControl: true }, { webdriver: true }]) { const j = await jogador({ sinais }), p = await j.abre(); await falha(p); await dorme(700); const n = JSON.stringify(sinais); assert.equal(await aviso(p), false, n); assert.equal(j.lotes.length, 0, n); assert.equal(j.visits.length, 0, n); assert.deepEqual(await guardado(p), [], n); await opcoes(p); assert.equal(await p.locator('#coleta').isChecked(), false, n); await j.cx.close(); }
    const j = await jogador({ sinais: { doNotTrack: '1' } }), p = await j.abre(); await opcoes(p); await p.locator('#coleta').check(); await ate(j.sessoes, 1, 'quem liga nas Opções vale mais que o pedido geral'); return j;
  },
  async 'o que ficou guardado de antes é apagado se a coleta está desligada'() {
    const j = await jogador(), v = await j.cx.newPage(); await v.goto(BASE + '/vazia'); await v.evaluate(() => { localStorage.gtasl_telemetria = '0'; localStorage.ludgero_tel_e_x = '{"id":"x"}'; }); const p = await j.abre(); await dorme(300); assert.deepEqual(await guardado(p), []); assert.equal(j.lotes.length, 0); return j;
  },
  async 'o convite não leva a escolha para outra pessoa'() {
    const a = await jogador(), p = await a.abre('?mudo&telemetria'); await p.locator('#aviso').getByRole('button', { name: 'Desligar' }).click(); await p.waitForFunction('window.READY', null, { polling: 200 }); await p.evaluate(() => { document.getElementById('sln').value = 'Ana'; document.getElementById('slv').click(); });
    await p.locator('#social.on').waitFor({ state: 'attached' }); const convite = new URL(await p.locator('#sll').inputValue()); assert.deepEqual([...convite.searchParams.keys()].sort(), ['mudo', 'sala']);
    const c = await jogador(), q = await c.abre(convite.search); await ate(c.sessoes, 1, 'quem recebe segue no padrão'); assert.equal(await aviso(q), true); await c.cx.close(); return a;
  },
  async 'o aviso cabe na tela, em pé e deitada, com e sem aba aberta'() {
    const j = await jogador();
    for (const [n, tela, mais] of [['computador', { width: 1440, height: 810 }], ['celular', { width: 750, height: 342 }, { hasTouch: true, isMobile: true }], ['em-pe', { width: 420, height: 800 }], ['celular-em-pe', { width: 390, height: 760 }, { hasTouch: true, isMobile: true }]]) {
      const c = await jogador({ tela, ...mais }), p = await c.abre(); await p.locator('#play').click({ trial: true }); const mede = () => p.evaluate(() => { const r = e => e.getBoundingClientRect(), a = r(document.getElementById('aviso')), bate = e => { const x = r(e); return x.width > 0 && x.left < a.right - 1 && x.right > a.left + 1 && x.top < a.bottom - 1 && x.bottom > a.top + 1; }; return { fora: a.width < 1 || a.left < 0 || a.top < 0 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1, cobre: [...document.querySelectorAll('#menu nav button, .tab.on, .pe>span:not(:empty)')].filter(e => getComputedStyle(e).visibility === 'visible' && bate(e)).map(e => e.id || e.textContent) }; });
      await foto(p, n); assert.deepEqual(await mede(), { fora: false, cobre: [] }, n); await opcoes(p); await dorme(400); await foto(p, n + '-opcoes'); assert.deepEqual(await mede(), { fora: false, cobre: [] }, n + ' com aba'); await c.cx.close();
    } return j;
  },
};
setTimeout(() => { console.log('RUIM: passou de 4 minutos'); process.exit(1); }, 240e3).unref(); let ruins = 0; const so = process.argv[2], fila = Object.entries(CASOS).filter(([n]) => !so || n.includes(so));
await Promise.all([0, 1, 2].map(async () => { for (let c; c = fila.shift();) { const [nome, f] = c, t = Date.now(); try { const j = await f(); assert.deepEqual(j.quebras, []); await j.cx.close(); console.log('ok  ', nome, ((Date.now() - t) / 1000).toFixed(1) + ' s'); } catch (x) { ruins++; console.log('RUIM', nome, x.stack.slice(0, 700)); } } }));
await b.close(); console.log(ruins ? `${ruins} casos ruins` : 'Coleta certa.'); process.exit(ruins ? 1 : 0);
