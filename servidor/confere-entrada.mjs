// "Jogar" entra na cidade e ela é desenhada, sem erro, em cada modo pedido, e em Opções não há "Mais fps": o jogo decide sozinho.
// comum (celular), computador, android (navegador que se diz Android), android-fraco (Android que recusa o programa que comprime as fotos, como o Galaxy A17), fraco (?fraco, a pintura leve),
// dobra e dobra0 (?dobra e ?dobra=0, quadro dobrado travado ligado e desligado), fraco-dobra e fraco-dobra0 (os dois juntos). triangulos: /blood/?custo=triangulos abre e começa a medir.
// Uso: node confere-entrada.mjs https://endereco comum,fraco  (precisa do playwright-core; ver confere-partes.mjs). FOTO=pasta guarda as telas.
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/usr/lib/node_modules/')(process.env.PLAYWRIGHT ? 'playwright-core' : 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const base = process.argv[2].replace(/\/$/, ''), local = /127\.0\.0\.1|localhost/.test(base); let ruins = 0; const diz = (certo, nome, nota = '') => { console.log(certo ? 'ok:' : 'RUIM:', nome, nota); if (!certo) ruins++; };
const pagina = async (android, fraco, computador) => { const p = await (await b.newContext({ viewport: { width: 568, height: 262 }, ...computador ? {} : { hasTouch: true, isMobile: true }, ...android ? { userAgent: 'Mozilla/5.0 (Linux; Android 15; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' } : {} })).newPage(); p.setDefaultTimeout(300e3); p.erros = []; p.on('pageerror', x => p.erros.push(String(x).slice(0, 300))); p.on('response', r => r.status() >= 400 && !(local && /\/sala\//.test(r.url())) && !/favicon/.test(r.url()) && p.erros.push(r.status() + ' ' + r.url()));
  await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype; window.DESENHOS = 0; for (const k of ['drawElements', 'drawElementsInstanced']) { const o = P[k]; P[k] = function (...a) { window.DESENHOS++; return o.apply(this, a); }; } });
  if (fraco) await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, x = P.getExtension, t = P.shaderSource; P.getExtension = function (n) { return /compression_(bptc|rgtc)/.test(n) ? null : x.call(this, n); }; P.shaderSource = function (h, s) { return t.call(this, h, s.includes('void pontas(') ? s.replace('void main', 'recusado void main') : s); }; }); return p; };
const foto = (p, n) => process.env.FOTO ? p.screenshot({ path: `${process.env.FOTO}/${n}.png`, timeout: 90e3 }).catch(() => {}) : 0;
const modos = (process.argv[3] || 'comum').split(',');
for (const nome of modos.filter(m => m !== 'triangulos')) {
  const trava = /dobra0/.test(nome) ? '0' : /dobra/.test(nome) ? '1' : null, leve = /^fraco/.test(nome), p = await pagina(/^(android|fraco)/.test(nome), nome === 'android-fraco', nome === 'computador');
  try {
    await p.goto(base + '/blood/?q=1' + (leve ? '&fraco' : '') + (trava ? '&dobra=' + trava : '')); const jogar = `[...document.querySelectorAll('button')].find(x=>/^\\s*jogar/i.test(x.textContent)&&x.offsetParent&&!x.disabled)`;
    await p.waitForFunction(`window.READY&&${jogar}`, null, { polling: 500 }); await p.evaluate(`${jogar}.click()`); await p.waitForFunction(`!${jogar}`, null, { timeout: 90e3, polling: 500 });
    const n = await p.evaluate(() => window.DESENHOS); await p.waitForFunction(n => window.DESENHOS > n + 300, n, { timeout: 120e3, polling: 500 }); await p.waitForTimeout(5000);
    diz(!p.erros.length, `${nome}: Jogar entra e a cidade é desenhada`, p.erros.slice(0, 4).join(' | ')); const v = await p.evaluate(() => ({ dobra: !!document.body.dataset.dobra, opcao: !!document.querySelector('#ops #dobra') || /mais fps/i.test(document.getElementById('ops').textContent), placa: window.PLACA() }));
    diz(!v.opcao, `${nome}: Opções não tem "Mais fps"`); if (trava) diz(v.dobra === (trava === '1'), `${nome}: quadro dobrado ${trava === '1' ? 'ligado' : 'desligado'}`); diz(/luz curta/.test(v.placa) === leve, `${nome}: pintura ${leve ? 'leve' : 'comum'}`); console.log('  placa:', v.placa); await foto(p, nome);
  } catch (x) { diz(false, nome, String(x).slice(0, 200) + ' ' + p.erros.slice(0, 4).join(' | ')); }
  await p.context().close();
}
if (modos.includes('triangulos')) { const p = await pagina(); try {
  await p.goto(base + '/blood/?custo=triangulos'); const texto = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); let t = '';
  const inicio = Date.now(); while (Date.now() - inicio < 280e3 && !/medindo|\d+ de \d+/i.test(t)) { await p.waitForTimeout(2000); t = await texto(); }
  await p.waitForTimeout(20e3); diz(/medindo|\d+ de \d+/i.test(t) && !p.erros.length, '?custo=triangulos abre e começa a medir', p.erros.slice(0, 4).join(' | ')); console.log('  na tela:', (await texto()).slice(0, 300)); await foto(p, 'triangulos');
} catch (x) { diz(false, '?custo=triangulos', String(x).slice(0, 200)); } }
await b.close(); process.exit(ruins ? 1 : 0);
