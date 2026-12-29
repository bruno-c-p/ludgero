// The test hooks (window.T) exist on the machine that serves the page and nowhere else. The room server (wrangler dev) serves the page as in production.
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), PUBLISHED = 'ludgero.example';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist', `--host-resolver-rules=MAP ${PUBLISHED} localhost`] });
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'BAD', name, more); if (!ok) bad++; };
// any global that leads to the engine, by any name
const ENGINE = `Object.getOwnPropertyNames(window).filter(k => { try { const v = window[k]; return v?.jogo_vai || v?.e?.jogo_vai || v?.exports?.jogo_vai; } catch { return false; } })`;
async function open(host) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', x => check(false, `page error on ${host}`, String(x).slice(0, 300)));
  await p.goto(`http://${host}:8799/blood/?teste&mudo&escala=.3`); return p;
}
for (const host of ['localhost', '127.0.0.1']) {
  const p = await open(host); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 }); await p.evaluate('T.pronto()');
  const found = await p.evaluate(ENGINE); check(found.join() === 'T', `the tests reach the engine on ${host}`, found.join()); await p.close();
}
const p = await open(PUBLISHED); await p.waitForFunction('window.READY', null, { timeout: 120000, polling: 300 });
const found = await p.evaluate(ENGINE); check(!found.length && await p.evaluate('window.T === undefined'), 'on another address nothing leads to the engine, even with ?teste', found.join());
check(await p.evaluate('!window.PARADO') && await p.locator('#play').isVisible(), 'and the game opens on the cover, as without ?teste');
await b.close(); process.exit(bad ? 1 : 0);
