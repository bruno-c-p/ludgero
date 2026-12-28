// Pausado e sozinho o jogo para de pintar a cidade, e volta quando algo pode mudar a imagem. Na sala o mundo segue, então pintar também segue. O som continua sempre.
// Uso: node tests/blood/pausa.mjs
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const M = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/sala/') return r.end('{"gtasl":1}'); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 800, height: 500 } });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; }; p.on('pageerror', x => { ruins++; console.log('ERRO', String(x).slice(0, 300)); });
// os desenhos são só contados, e o som conta quantas vezes a posição de quem ouve foi posta
await p.addInitScript(() => { window.D = window.S = 0; for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => { D++; }; const g = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { return n === 'WEBGL_multi_draw' ? null : g.call(this, n); }; const t = AudioParam.prototype.setTargetAtTime; AudioParam.prototype.setTargetAtTime = function (...a) { S++; return t.apply(this, a); }; });
await p.routeWebSocket(/\/sala\//, w => w.onMessage(m => { if (m === '.') w.send('.'); else if (JSON.parse(m).t === 'oi') w.send(JSON.stringify({ t: 'ola', i: 1, g: [], h: 15, c: 0 })); }));
await p.goto(`http://127.0.0.1:${s.address().port}/blood/`); await p.waitForFunction('window.READY', null, { timeout: 180000, polling: 300 });
const conta = async (k, ms = 1500) => { const a = await p.evaluate(k); await p.waitForTimeout(ms); return await p.evaluate(k) - a; };
// 60 quadros da tela sem desenho nenhum: contado em quadros, e não em tempo, porque em máquina cheia um tranco parecia parada
const parou = () => p.evaluate(() => new Promise(r => { let v = D, n = 0; const ate = performance.now() + 60000, ve = () => { if (D !== v) { v = D; n = 0; } else n++; n > 60 ? r(true) : performance.now() > ate ? r(false) : requestAnimationFrame(ve); }; ve(); }));
const acorda = async (nome, f) => { confere(await parou(), 'parado antes de: ' + nome); const a = await p.evaluate('D'); await f(); confere(await p.waitForFunction(a => D > a, a, { timeout: 10000 }).then(() => true, () => false), 'volta a pintar: ' + nome); };
const estado = () => p.evaluate("document.body.classList.contains('jogando')");

await p.locator('#play').click(); await p.waitForFunction("document.body.classList.contains('jogando')"); confere(await conta('D') > 0, 'jogando, pinta');
await p.keyboard.press('KeyP'); confere(!await estado(), 'pausou'); confere(await parou(), 'pausado, para de pintar'); confere(await conta('D', 3000) === 0, 'e continua sem pintar');
confere(await conta('S') > 0, 'o som segue na pausa');
await acorda('tela de outro tamanho', () => p.setViewportSize({ width: 900, height: 520 }));
await acorda('resolução nas Opções', () => p.evaluate("{const x=document.getElementById('esc');x.value=+x.value-10;x.dispatchEvent(new Event('change'))}"));
await acorda('gráfico nas Opções', () => p.evaluate("document.querySelector('#ops [data-q=\"0\"]').click()"));
await acorda('voltar pro jogo', () => p.locator('#play').click()); confere(await estado() && await conta('D') > 0, 'e segue pintando');

await p.keyboard.press('KeyP'); await parou(); await p.evaluate("{document.getElementById('sln').value='Teste';document.getElementById('slv').click()}");
await p.waitForFunction("document.getElementById('social').classList.contains('on')", null, { timeout: 20000 }); if (!await estado()) await p.locator('#play').click(); await p.waitForFunction("document.body.classList.contains('jogando')");
await p.keyboard.press('KeyP'); await p.waitForTimeout(6000); confere(!await estado() && await conta('D') > 0, 'na sala, pausado, segue pintando');
await b.close(); s.close(); process.exit(ruins ? 1 : 0);
