// In a room only the host changes the time and the rain: whoever created it and, once they leave, whoever has been in it the longest.
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOM = 'hora-' + (1000 + Math.random() * 9000 | 0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'BAD', name, more); if (!ok) bad++; }, sleep = ms => new Promise(r => setTimeout(r, ms));
async function player(name) {
  const c = await b.newContext({ viewport: { width: 320, height: 180 } }), p = await c.newPage(); p.on('pageerror', x => check(false, `page error for ${name}`, String(x).slice(0, 300)));
  await p.addInitScript(n => { localStorage.gtasl_nome = JSON.stringify(n); localStorage.gtasl_telemetria = '0'; }, name);
  await p.goto(`http://localhost:8799/blood/?teste&mudo&escala=.3&sala=${ROOM}`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 }); await p.evaluate('T.pronto()');
  await p.locator('#slv').evaluate(x => x.click()); await p.evaluate('T.e.jogo_estado(T.jogo,1);let u=performance.now();setInterval(()=>{const a=performance.now();T.quadro(Math.min(.05,(a-u)/1000));u=a},30)');
  await p.waitForFunction(() => document.getElementById('social').classList.contains('on'), null, { timeout: 30000 }); return p;
}
const set = (p, rain, hour) => p.evaluate(`T.e.jogo_tempo(T.jogo,${rain},${hour})`), world = p => p.evaluate('[T.n(T.GAME.hour),T.n(T.GAME.rainTarget)]');
const is = async (p, rain, hour) => { let w; for (let i = 0; i < 40; i++) { w = await world(p); if (Math.abs(w[0] - hour) < .5 && w[1] === rain) return [true, w.join()]; await sleep(100); } return [false, w.join()]; };
const ana = await player('Ana'), beto = await player('Beto');
await set(ana, 1, 3); check(...await is(beto, 1, 3).then(([ok, w]) => [ok, 'Ana created the room and changes it for Beto', w]));
await set(beto, 0, 14); await sleep(1500); check(...await is(ana, 1, 3).then(([ok, w]) => [ok, 'Beto does not change it for Ana', w]));
const caio = await player('Caio'); check(...await is(caio, 1, 3).then(([ok, w]) => [ok, 'whoever joins later gets the time of the room, not the one Beto tried', w]));
await ana.context().close(); await sleep(1500);
await set(beto, 0, 9); check(...await is(caio, 0, 9).then(([ok, w]) => [ok, 'Ana left: now Beto changes it', w]));
await set(caio, 1, 20); await sleep(1500); check(...await is(beto, 0, 9).then(([ok, w]) => [ok, 'and Caio does not', w]));
await b.close(); process.exit(bad ? 1 : 0);
