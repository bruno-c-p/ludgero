import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(import.meta.dirname, '../../game');
const M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const ESTADOS = { 'embaixo do chão': 'T.e.jogo_enfia(T.jogo,30,T.n(T.GAME.y)-30,20)', 'dentro da parede da igreja': 'T.e.jogo_enfia(T.jogo,5.08,48.15,-11.56)', 'caído': 'T.e.jogo_tomba(T.jogo,3,2,0);corre(.3)' };

async function joga(onde, tela, confirma) {
  const c = await b.newContext(tela), p = await c.newPage(); p.on('pageerror', x => confere(false, 'erro na página', String(x).slice(0, 300)));
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&escala=.3`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    await T.pronto();T.e.jogo_estado(T.jogo,1);window.corre=s=>{for(let t=0;t<s-1e-9;t+=.05){T.e.jogo_perdoa(T.jogo);T.e.jogo_simula(T.jogo,.05)}};window.eu=()=>[T.n(T.GAME.x),T.n(T.GAME.y),T.n(T.GAME.z)];window.longe=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
    window.anda=()=>{const p=eu();let m=0;for(let k=0;k<8&&m<1.5;k++){T.e.jogo_enfia(T.jogo,...p);T.e.jogo_olha(T.jogo,Math.PI/4,0);T.e.jogo_anda(T.jogo,0,1);corre(1);T.e.jogo_anda(T.jogo,0,0);m=Math.max(m,longe(p,eu()))}return m}})()`);
  const vai = () => p.evaluate('(async()=>{T.e.jogo_vai(T.jogo,30,20,0,15);T.quadro(.05);await T.pronto()})()'), pausado = () => p.evaluate("document.getElementById('menu').classList.contains('pause')&&document.getElementById('menu').classList.contains('on')");
  for (const [nome, poe] of Object.entries(ESTADOS)) {
    await vai(); await p.evaluate(`corre(31);${poe}`); const antes = await p.evaluate('[eu(),T.n(T.GAME.fallen)]'); if (nome === 'caído') confere(antes[1] > 0, `${onde}, caído de verdade`);
    await confirma(p, pausado, nome); await p.evaluate('T.quadro(.001)');
    const d = await p.evaluate(`(()=>{const p=eu(),pe=T.n(T.GAME.onFoot),caido=T.n(T.GAME.fallen);corre(.5);const q=eu();return{p,pe,caido,mexeu:longe(p,q)+Math.abs(p[1]-q[1]),andou:anda()}})()`);
    confere(!await pausado(), `${onde}, ${nome}: volta pro jogo`); confere(d.pe === 1 && d.caido === 0 && d.mexeu < .1, `${onde}, ${nome}: em pé no chão, fora de parede`, `a ${Math.hypot(d.p[0] - antes[0][0], d.p[2] - antes[0][2]).toFixed(1)} m, mexeu ${d.mexeu.toFixed(3)}`); confere(d.andou >= 1.5, `${onde}, ${nome}: anda`, d.andou.toFixed(2) + ' m');
  }
  await p.evaluate(`corre(31);T.e.jogo_desbuga(T.jogo);${ESTADOS['dentro da parede da igreja']}`); const preso = await p.evaluate('eu()'); await confirma(p, pausado, 'no intervalo'); await p.evaluate('for(let i=0;i<4;i++)T.quadro(.001)'); // o painel nem sempre sai no primeiro quadro
  const aviso = await p.textContent('#toast'); confere(await p.evaluate(`longe([${preso}],eu())`) < 1.5 && /^Dá pra desbugar de novo em \d+ s\.$/.test(aviso), `${onde}: antes de 30 s só avisa`, aviso); await c.close();
}
await Promise.all([
  joga('teclado', { viewport: { width: 800, height: 500 } }, async (p, pausado, nome) => {
    await p.keyboard.press('KeyP'); confere(await pausado(), `teclado, ${nome}: pausou`); for (let i = 0; i < 8 && await p.evaluate('document.activeElement.id') !== 'dbg'; i++) await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter'); confere(await pausado() && await p.textContent('#dbg') === 'Soltar o boneco?', `teclado, ${nome}: pede para confirmar`); await p.keyboard.press('Enter');
  }),
  joga('toque', { viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true }, async (p, pausado, nome) => {
    await p.evaluate("document.body.classList.add('dedo')"); await p.locator('[data-k=KeyP]').first().dispatchEvent('pointerdown', { pointerId: 1 }); confere(await pausado(), `toque, ${nome}: pausou`);
    await p.locator('#dbg').tap({ timeout: 5000 }); confere(await pausado() && await p.textContent('#dbg') === 'Soltar o boneco?', `toque, ${nome}: pede para confirmar`); await p.locator('#dbg').tap({ timeout: 5000 });
  }),
]);
await b.close(); s.close(); console.log(ruins ? ruins + ' RUINS' : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
