// Abre o endereço num navegador, como quem chega: a raiz leva à Blood, a capa aparece, "Jogar" entra na cidade e ela é desenhada sem erro.
// Uso: node confere-abertura.mjs https://endereco  (precisa do playwright-core; ver confere-partes.mjs)
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/usr/lib/node_modules/')(process.env.PLAYWRIGHT ? 'playwright-core' : 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } }), erros = [], base = process.argv[2].replace(/\/$/, ''), local = /localhost|127\.0\.0\.1/.test(base);
p.on('pageerror', x => erros.push(String(x).slice(0, 300))); p.on('response', r => r.status() >= 400 && !(local && /\/sala\//.test(r.url())) && !/favicon/.test(r.url()) && erros.push(r.status() + ' ' + r.url()));
p.on('console', m => /de novo|versão nova|defeito|parou|compil/i.test(m.text()) && console.log('aviso da página:', m.text().slice(0, 200)));
await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; window.DESENHOS = 0; for (const k of ['drawElements', 'drawElementsInstanced']) { const o = P[k]; P[k] = function (...a) { window.DESENHOS++; return o.apply(this, a); }; } });
const sai = (t, ruim) => { console[ruim ? 'error' : 'log'](t); if (erros.length) console.error('erros:', erros.slice(0, 8).join(' | ')); process.exit(ruim ? 1 : 0); };
setTimeout(() => sai('O jogo não abriu a tempo', true), 10 * 60e3).unref();
await p.goto(base + '/'); await p.waitForURL(/\/blood\//, { timeout: 30e3 }).catch(() => sai('A raiz não leva à Blood: ' + p.url(), true)); console.log('ok: a raiz leva à Blood');
const jogar = () => [...document.querySelectorAll('button')].find(x => /^\s*jogar/i.test(x.textContent) && x.offsetParent && !x.disabled);
await p.waitForFunction(jogar, null, { timeout: 240e3, polling: 500 }).catch(() => sai('A capa não chegou ao botão Jogar', true)); console.log('ok: a capa chegou ao botão Jogar');
// a capa aparece antes da cidade: o Jogar fica anotado e entra quando ela acaba de montar. Sem placa de vídeo, no GitHub, isso leva de 1 a 2 minutos
await p.evaluate(`(${jogar})().click()`); const t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000) + ' s', estado = () => p.evaluate(f => `cidade pronta: ${!!window.READY}, capa na tela: ${!!eval(f)()}, aviso: ${document.getElementById('cid')?.textContent}`, `(${jogar})`).catch(String);
await p.waitForFunction(() => window.READY, null, { timeout: 300e3, polling: 500 }).catch(async () => sai('A cidade não montou. ' + await estado(), true)); console.log('ok: a cidade montou em', seg());
await p.waitForFunction(f => !eval(f)(), `(${jogar})`, { timeout: 60e3, polling: 500 }).catch(async () => sai('Jogar não entrou na cidade. ' + await estado(), true));
const n = await p.evaluate(() => window.DESENHOS); await p.waitForFunction(n => window.DESENHOS > n + 300, n, { timeout: 90e3, polling: 500 }).catch(() => sai('A cidade não está sendo desenhada', true)); console.log('ok: Jogar entra e a cidade é desenhada');
await p.waitForTimeout(5000); if (process.env.FOTO) await p.screenshot({ path: process.env.FOTO, timeout: 60e3 }).catch(() => {});
sai(erros.length ? 'Abriu, mas com erros' : `Abertura certa em ${base}`, erros.length > 0);
