// No tamanho de celular: "Jogar" entra na cidade com "Mais fps" desligado e ligado, sem erro, e /blood/?custo=triangulos abre e começa a medir.
// Uso: node confere-maisfps.mjs https://endereco  (precisa do playwright-core; ver confere-partes.mjs). FOTO=pasta guarda as telas.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/usr/lib/node_modules/')(process.env.PLAYWRIGHT ? 'playwright-core' : 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const base = process.argv[2].replace(/\/$/, ''), local = /127\.0\.0\.1|localhost/.test(base); let ruins = 0; const diz = (certo, nome, nota = '') => { console.log(certo ? 'ok:' : 'RUIM:', nome, nota); if (!certo) ruins++; };
const pagina = async () => { const p = await (await b.newContext({ viewport: { width: 568, height: 262 }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(300e3); p.erros = []; p.on('pageerror', x => p.erros.push(String(x).slice(0, 300))); p.on('response', r => r.status() >= 400 && !(local && /\/sala\//.test(r.url())) && !/favicon/.test(r.url()) && p.erros.push(r.status() + ' ' + r.url()));
  await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; window.DESENHOS = 0; for (const k of ['drawElements', 'drawElementsInstanced']) { const o = P[k]; P[k] = function (...a) { window.DESENHOS++; return o.apply(this, a); }; } }); return p; };
const foto = (p, n) => process.env.FOTO ? p.screenshot({ path: `${process.env.FOTO}/${n}.png`, timeout: 90e3 }).catch(() => {}) : 0;
for (const liga of [false, true]) {
  const nome = `"Mais fps" ${liga ? 'ligado' : 'desligado'}`, p = await pagina();
  try {
    await p.goto(base + '/blood/?q=1' + (liga ? '&dobra' : '')); const jogar = `[...document.querySelectorAll('button')].find(x=>/^\\s*jogar/i.test(x.textContent)&&x.offsetParent&&!x.disabled)`;
    await p.waitForFunction(`window.READY&&${jogar}`, null, { polling: 500 }); await p.evaluate(`${jogar}.click()`); await p.waitForFunction(`!${jogar}`, null, { timeout: 90e3, polling: 500 });
    const n = await p.evaluate(() => window.DESENHOS); await p.waitForFunction(n => window.DESENHOS > n + 300, n, { timeout: 120e3, polling: 500 }); await p.waitForTimeout(5000);
    diz(!p.erros.length, `${nome}: Jogar entra e a cidade é desenhada`, p.erros.slice(0, 4).join(' | ')); diz(await p.evaluate(() => !!document.body.dataset.dobra) === liga, `${nome}: a opção está como pedida`); await foto(p, liga ? 'ligado' : 'desligado');
  } catch (x) { diz(false, nome, String(x).slice(0, 200) + ' ' + p.erros.slice(0, 4).join(' | ')); }
  await p.context().close();
}
const p = await pagina(); try {
  await p.goto(base + '/blood/?custo=triangulos'); const texto = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); let t = '';
  const inicio = Date.now(); while (Date.now() - inicio < 280e3 && !/medindo|\d+ de \d+/i.test(t)) { await p.waitForTimeout(2000); t = await texto(); }
  await p.waitForTimeout(20e3); diz(/medindo|\d+ de \d+/i.test(t) && !p.erros.length, '?custo=triangulos abre e começa a medir', p.erros.slice(0, 4).join(' | ')); console.log('  na tela:', (await texto()).slice(0, 300)); await foto(p, 'triangulos');
} catch (x) { diz(false, '?custo=triangulos', String(x).slice(0, 200)); }
await b.close(); process.exit(ruins ? 1 : 0);
