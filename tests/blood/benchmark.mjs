// O benchmark de Opções num celular simulado: roda inteiro pelo botão, a tabela cabe na tela, volta pro jogo, e a página que fecha no meio mostra até onde foi.
// Os desenhos não são pintados e cada linha mede por pouco tempo: aqui não interessa o número, só o caminho.
// Uso: node tests/blood/benchmark.mjs [pasta para as fotos]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game'), FOTOS = process.argv[2];
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
let segura = null; // a página espera por esta promessa para chegar, como na rede lenta do celular
const srv = http.createServer(async (q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) { u += 'index.html'; await segura; } const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); if (u.endsWith('/custo.js')) return r.end(fs.readFileSync(f, 'utf8').replace('LOTE = 4, PARES = 8, POUCOS = 4, BASTA = 1600, REFAZ = [3, 10]', 'LOTE = 1, PARES = 1, POUCOS = 1, BASTA = 0, REFAZ = [1, 1]').replace('i < 400', 'i < 60')); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r)); const URL_ = `http://127.0.0.1:${srv.address().port}/blood/?mudo&escala=.2`;
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const c = await b.newContext({ viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true }); let p; // iPhone deitado no Safari, já sem os cantos
await c.addInitScript(() => { for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {}; const g = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : g.call(this, n); }; });
const nova = async u => { p = await c.newPage(); p.on('pageerror', x => { ruins++; console.log('ERRO', String(x).slice(0, 300)); }); await p.goto(u); }, pronta = () => p.waitForFunction('window.READY', null, { timeout: 180000, polling: 300 });
const foto = async n => { if (FOTOS) await p.screenshot({ path: path.join(FOTOS, n + '.png') }); }, guardado = () => p.evaluate("JSON.parse(localStorage.gtasl_blood_partes||'null')"), tabela = () => p.evaluate("(()=>{const t=document.querySelector('table');return t&&[...t.rows].map(r=>[...r.cells].map(c=>c.textContent))})()"), toca = t => p.getByRole('button', { name: t, exact: true }).tap();
const opcoes = async () => { await toca('Opções'); await p.locator('#bmk').scrollIntoViewIfNeeded(); };

await nova(URL_ + '&sala='); await p.evaluate("localStorage.gtasl_opt=JSON.stringify({q:2,esc:50})"); await p.reload(); await pronta(); await opcoes(); await p.waitForTimeout(400); await foto('1-opcoes');
confere(await p.locator('#bmk').isVisible() && !await p.locator('#bmu').isVisible(), 'o botão está em Opções, sem último ainda');
await toca('Rodar benchmark'); await p.waitForURL(/custo/); confere(!/sala/.test(p.url()) && /escala/.test(p.url()), 'recarrega fora da sala'); await p.getByText('esperando a cidade abrir').waitFor({ timeout: 60000 });
await pronta(); await p.getByText(/^Medindo .*\(([3-9]|1\d) de/).waitFor({ timeout: 60000 }); await foto('2-medindo'); confere(await p.evaluate("document.body.classList.contains('jogando')"), 'mede dentro do jogo, e não na capa'); confere(await p.evaluate("document.getElementById('menu').inert"), 'o menu não atende enquanto mede');

// a página fecha sozinha no meio: o diário fica sem o aviso de saída, e a nova abre pelo endereço comum, como pela Tela de Início
const meio = await p.evaluate('[localStorage.gtasl_blood_partes,localStorage.ludgero_blood_diario]'); await p.close(); await nova('about:blank').catch(() => { }); await p.goto(URL_.replace('/blood/?mudo&escala=.2', '/manifest'));
await p.evaluate(([a, d]) => { localStorage.gtasl_blood_partes = a; localStorage.ludgero_blood_diario = JSON.stringify({ ...JSON.parse(d), saiu: 0 }); }, meio);
await p.goto(URL_); await p.waitForSelector('table'); await foto('3-fechou'); let t = await tabela();
confere(t[2].length >= 4 && t.length === 17 && t[16].length < 7 && await p.getByText(/fechou sozinha depois de: (avenida à noite|praça de dia)/).isVisible(), 'mostra até onde foi', t.map(l => l.length).join('')); confere(await p.evaluate('JSON.parse(localStorage.gtasl_opt).q') === 2, 'o gráfico escolhido fica');
await pronta(); await toca('Voltar pro jogo'); confere(!await tabela(), 'volta sem recarregar'); await opcoes(); await toca('Ver o último'); await p.waitForSelector('table'); confere((await tabela())?.[2].length === t[2].length, 'a tabela parcial continua guardada');

// inteiro
await toca('Medir de novo'); await p.waitForURL(/custo/); await pronta(); await p.waitForSelector('table', { timeout: 240000 }); t = await tabela(); await foto('4-tabela');
confere(t.length === 17 && t.every(l => l.length === 7), 'a tabela sai inteira'); confere((await guardado()).fim === 1, 'fica guardada');
const cabe = () => p.evaluate("(()=>{const c=document.querySelector('table').parentNode.parentNode;return[c.scrollHeight,c.clientHeight,Math.max(...[...document.querySelectorAll('table')].map(t=>t.getBoundingClientRect().right)),Math.min(...[...c.querySelectorAll('button')].map(b=>b.getBoundingClientRect().left))]})()");
let m = await cabe(); confere(m[0] <= m[1] && m[2] < m[3], 'cabe num print, sem botão por cima', m.join()); await p.setViewportSize({ width: 390, height: 664 }); await p.waitForTimeout(1500); await foto('5-em-pe');
m = await p.evaluate("(()=>{const c=document.querySelector('table').parentNode.parentNode,t=document.querySelector('table').getBoundingClientRect();return[c.scrollHeight,c.clientHeight,[...c.querySelectorAll('button')].some(b=>{const r=b.getBoundingClientRect();return r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top})]})()"); confere(m[0] <= m[1] && !m[2], 'cabe também com o celular em pé', m.join());
await p.setViewportSize({ width: 750, height: 342 }); await p.waitForTimeout(1500); await toca('Voltar pro jogo'); await p.waitForURL(u => !/custo/.test(u)); await pronta(); confere(!await tabela() && !await p.evaluate("document.getElementById('menu').inert"), 'volta pro jogo normal');

// parar, com a página do jogo demorando: a medida segue até ela chegar, e as linhas que acabam nesse meio tempo não podem apagar o aviso de que parou
await opcoes(); await toca('Rodar benchmark'); await p.waitForURL(/custo/); await p.getByText(/^Medindo .*\(\d+ de/).waitFor({ timeout: 180000 }); let solta, linhas = 0; segura = new Promise(ok => solta = ok);
// com a página nova a caminho o Playwright não lê mais esta: ela mesma conta as linhas que terminam depois do toque, e solta a página na segunda
p.on('console', m => { if (m.text() === 'linha medida' && ++linhas === 2) solta(); }); await p.evaluate("{const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='Parar'&&b.getClientRects().length);b.addEventListener('click',()=>{const d=b.previousSibling;let t=d.textContent;setInterval(()=>{if(d.textContent!==t){t=d.textContent;console.log('linha medida')}},20)})}");
await toca('Parar'); await Promise.race([segura, new Promise(ok => setTimeout(ok, 60000))]); confere(linhas >= 2, 'a medida seguiu enquanto a página não chegava'); solta(); segura = null;
await p.waitForURL(u => !/custo/.test(u)); await pronta(); confere(!await tabela() && (await guardado()).fim === 1, 'parar volta pro jogo, sem parecer que fechou');
await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
