import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = path.resolve(import.meta.dirname, '../../game'), OUT = process.env.OUT;
const TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
let bad = 0; const check = (ok, name, more = '') => { console.log(ok ? 'ok' : 'FAILED', name, more); if (!ok) bad++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const SIZES = [['desktop', { viewport: { width: 1280, height: 720 } }], ['phone', { viewport: { width: 800, height: 360 }, hasTouch: true, isMobile: true }]];
const look = `(()=>{const w=document.getElementById('wait'),box=e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]},seen=e=>{const s=getComputedStyle(e);return e.getClientRects().length>0&&s.visibility!=='hidden'&&+s.opacity>0&&e.getBoundingClientRect().width>0};
  const others=[...document.querySelectorAll('.b button,#st,#mm,#hpb,#tr,#rua,#spd,#arma,#toast,#grana,#ped,#treino,#prompt,#chega')].filter(seen),a=box(w);
  return{shown:seen(w),text:w.textContent,box:a,inside:a[0]>=0&&a[1]>=0&&a[2]<=innerWidth&&a[3]<=innerHeight,buttons:others.filter(e=>e.matches('.b button')).length,others:others.length,over:others.filter(e=>{const o=box(e);return a[0]<o[2]&&o[0]<a[2]&&a[1]<o[3]&&o[1]<a[3]}).map(e=>e.id||e.className)}})()`;
for (const [size, options] of SIZES) {
  const c = await b.newContext(options), p = await c.newPage(); let holding = true, held = 0, release; const arrives = new Promise(r => release = r);
  p.on('pageerror', e => check(false, `${size}: page error`, String(e).slice(0, 300)));
  await p.route(/chao\/\d+\.bin/, async r => { if (holding && await p.evaluate('!!window.READY').catch(() => false)) { held++; await arrives; } r.continue(); });
  await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo&q=0`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{await T.pronto();window.nap=t=>new Promise(r=>setTimeout(r,t));window.V=k=>T.e.jogo_veiculo(T.jogo,0,k);window.step=async()=>{T.quadro(1/60);await nap(8)}})()`);
  check(await p.evaluate(`(()=>{T.e.jogo_estado(T.jogo,1);return document.body.classList.contains('jogando')&&document.getElementById('hud').className==='on'})()`), `${size}: playing, with the HUD on`);
  check(await p.evaluate(`(async()=>{const j=T.jogo,e=T.e;e.jogo_rua_vazia(j);const yaw=V(T.VEHICLE.heading),x=V(T.VEHICLE.x)+1.5*Math.cos(yaw),z=V(T.VEHICLE.z)-1.5*Math.sin(yaw);e.jogo_enfia(j,x,e.jogo_altura(j,x,z)+.1,z);await step();e.jogo_carro(j);for(let i=0;i<600&&T.n(T.GAME.onFoot);i++)await step();return!T.n(T.GAME.onFoot)})()`), `${size}: got into the car`);
  const drove = await p.evaluate(`(async()=>{let px=V(T.VEHICLE.x),still=0,frames=0,early=0;const pz=V(T.VEHICLE.z),w=document.getElementById('wait');for(;frames<4000&&still<6;frames++){px+=40/60;if(!still)T.e.jogo_poe(T.jogo,px,pz,Math.PI/2);const clock=T.n(T.GAME.clock);await step();still=T.n(T.GAME.clock)===clock?still+1:0;if(!w.hidden)early++}window.STOPPED=performance.now();return{still,frames,early}})()`);
  check(held > 0 && drove.still === 6, `${size}: the world stopped at the ground held on the network`, `${held} files held, ${drove.frames} frames`); check(drove.early === 0, `${size}: no notice while the world was moving`);
  const soon = await p.evaluate(`(async()=>{for(let i=0;i<4;i++)await step();return ${look}})()`); check(!soon.shown, `${size}: no notice in the first instant of the wait`);
  const waited = await p.evaluate(`(async()=>{const w=document.getElementById('wait');while(w.hidden&&performance.now()-STOPPED<5000)await step();const after=performance.now()-STOPPED;for(let i=0;i<30;i++)await step();return{after,...${look}}})()`);
  check(waited.shown && waited.text === 'Carregando a cidade…', `${size}: the notice says the city is loading`, `"${waited.text}" ${Math.round(waited.after)} ms into the wait`);
  check(waited.inside && !waited.over.length, `${size}: the notice is on screen and covers nothing`, `at ${waited.box.map(Math.round)}, over [${waited.over}], ${waited.others} other things on screen`);
  if (size === 'phone') check(waited.buttons > 3, `${size}: the touch controls were on screen`, `${waited.buttons} buttons`);
  if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: path.join(OUT, `waiting-${size}.png`) }); }
  holding = false; release();
  const went = await p.evaluate(`(async()=>{const clock=T.n(T.GAME.clock),w=document.getElementById('wait');let frames=0;for(;frames<1500&&T.n(T.GAME.clock)===clock;frames++)await step();return{moved:T.n(T.GAME.clock)!==clock,hidden:w.hidden,frames}})()`);
  check(went.moved && went.hidden, `${size}: the notice goes away in the frame the world moves again`, `${went.frames} frames after the ground was let through`);
  if (OUT) { await p.evaluate('(async()=>{for(let i=0;i<20;i++)await step()})()'); await p.screenshot({ path: path.join(OUT, `moving-${size}.png`) }); }
  await c.close();
}
await b.close(); server.closeAllConnections(); server.close(); process.exit(bad ? 1 : 0);
