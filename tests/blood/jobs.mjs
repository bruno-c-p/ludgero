import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ROOT = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TYPE = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' }, errors = [];
const server = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': TYPE[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const PREPARE = `(async()=>{const nap=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await nap(100);const j=T.jogo,G=T.GAME,V=(i,k)=>T.e.jogo_veiculo(j,i,k);window.PARADO=1;
  for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
  await T.pronto();T.e.jogo_estado(j,1);T.e.jogo_tempo(j,0,15);T.quadro(.02);
  window.run=async(n,dt=1/30)=>{for(let i=0;i<n;i++){T.e.jogo_perdoa(j);T.quadro(dt);if(i%20===0)await nap(1)}};
  window.go=async(x,z)=>{T.e.jogo_vai(j,x,z,0,15);for(let i=0;i<3000;i++){T.quadro(.001);if(T.n(G.placeReady)===1)break;await nap(4)}};
  window.press=k=>{T.e.jogo_tecla(j,k,1);T.e.jogo_tecla(j,k,0)};
  window.places=T.lojas.filter(l=>l.ramo===5);window.place=t=>places.find(l=>l.nome.includes(t));
  window.card=()=>{const e=document.getElementById('ped');return e.classList.contains('on')?[...e.children].slice(0,3).map(c=>c.textContent).join(' | '):''};
  window.options=()=>document.getElementById('balcao').hidden?[]:[...document.querySelectorAll('#opcoes button')];
  window.start=async(t,n=0)=>{const at=place(t);await go(at.x,at.z);for(let i=0;i<60&&!T.n(G.workTrade);i++){await run(20);if(T.n(G.nearShop)<0)continue;if(!options().length)press(17);await run(6);const l=options();if(l.length)l[n].click();await run(6)}return T.n(G.workTrade)};
  window.box=e=>e.getBoundingClientRect();window.inside=e=>{const r=box(e);return r.width>0&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight};
  window.sit=async()=>{const i=T.n(G.workVehicle),y=V(i,T.VEHICLE.heading),d=V(i,T.VEHICLE.model)>=52?2.4:1.4,x=V(i,T.VEHICLE.x)+d*Math.cos(y),z=V(i,T.VEHICLE.z)-d*Math.sin(y);T.e.jogo_enfia(j,x,V(i,T.VEHICLE.y),z);await run(5);press(6);for(let k=0;k<300&&T.n(G.onFoot);k++)await run(1);return !T.n(G.onFoot)};
})()`;
const say = (name, wrong) => { console.log(wrong ? 'RUIM' : 'ok  ', name, wrong || ''); if (wrong) errors.push(name); };
async function open(options, query = '') { const p = await (await b.newContext(options)).newPage(); p.on('pageerror', x => errors.push(String(x))); await p.goto(`http://127.0.0.1:${server.address().port}/blood/?teste&mudo${query}`); await p.evaluate(PREPARE); return p; }
const check = (p, code) => p.evaluate(`(async()=>{${code}})()`).catch(String);
for (const [where, options, query] of [['desktop', { viewport: { width: 1280, height: 720 } }, ''], ['phone', { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, '&toque']]) {
  const p = await open(options, query);
  say(`${where}: the map knows where every job starts`, await check(p, `const l=places.map(p=>p.nome);return l.length===8&&l.filter(n=>/^Expedição/.test(n)).length===6&&place('táxi')&&place('Guincho')?'':l.join()`));
  if (where === 'phone') say('phone: the map shows the jobs and marks a route to one', await check(p, `document.getElementById('mm').click();for(let i=0;i<100&&!document.querySelector('#mlista button');i++)await new Promise(r=>setTimeout(r,50));const b=[...document.querySelectorAll('#mlista button')].find(b=>b.textContent.includes('Guincho'));if(!b)return 'not on the list';b.click();const t=document.getElementById('mtipo').textContent;document.getElementById('sai').click();await run(4);return t==='Trabalho'?'':t`));
  say(`${where}: the freights fit the screen, with destination, distance and pay`, await check(p, `const at=place('Copobras');await go(at.x,at.z);for(let i=0;i<60&&!options().length;i++){await run(20);if(T.n(T.GAME.nearShop)>=0&&!options().length)press(17);await run(4)}const l=options();if(l.length!==3)return l.length+' options';const bad=l.find(e=>!inside(e)||!/ pra .+ (km|m)R\\$ \\d+/.test(e.textContent));return bad?bad.textContent:''`));
  for (const [trade, name, text] of [[1, 'Copobras', /Volta pro caminhão|pra|\|/], [2, 'táxi', /Táxi livre/], [3, 'Guincho', /Guincho livre/]]) {
    say(`${where}: ${name} starts, shows its card and asks before giving up`, await check(p, `const t=await start('${name}');if(t!==${trade})return 'trade '+t+' '+document.getElementById('toast').textContent;await run(10);if(!${text}.test(card()))return 'card: '+card();const e=document.getElementById('ped');if(!inside(e))return 'the card is off the screen';
      if(!await sit())return 'did not get in';await run(10);const r=box(e),clash=['mm','rua','big','spd'].map(i=>document.getElementById(i)).filter(q=>{const o=box(q);return o.width&&getComputedStyle(q).display!=='none'&&getComputedStyle(q).visibility==='visible'&&q.textContent.trim()&&o.left<r.right&&o.right>r.left&&o.top<r.bottom&&o.bottom>r.top}).map(q=>q.id);if(clash.length)return 'covers '+clash;
      const at=place('${name}');await go(at.x,at.z);for(let i=0;i<40&&!options().length;i++){await run(10);if(!options().length)press(17);await run(4)}if(options().length!==2)return options().length+' choices';if(T.n(T.GAME.workTrade)!==${trade})return 'one press ended the job';options()[1].click();await run(8);return T.n(T.GAME.workTrade)?'did not end':card()?'the card stayed: '+card():''`));
  }
  say(`${where}: a ride pays the solo money and saves it`, await check(p, `await start('táxi');await sit();for(let i=0;i<900&&!/^Passageiro/.test(card());i++)await run(1);if(!/^Passageiro/.test(card()))return 'nobody called: '+card();const j=T.jogo,V=(i,k)=>T.e.jogo_veiculo(j,i,k),G=T.GAME;
    const glide=async()=>{const x=T.n(G.workX),z=T.n(G.workZ);for(let k=0;k<400;k++){const i=T.n(G.workVehicle),dx=x-V(i,T.VEHICLE.x),dz=z-V(i,T.VEHICLE.z),d=Math.hypot(dx,dz);if(d<5.5)return;const s=Math.min(18,d-5)/d;T.e.jogo_poe(j,V(i,T.VEHICLE.x)+dx*s,V(i,T.VEHICLE.z)+dz*s,Math.atan2(dx,dz));T.e.jogo_empurra(j,i,0);await run(1)}},hold=async s=>{T.e.jogo_tecla(j,5,1);await run(s*30);T.e.jogo_tecla(j,5,0)};
    for(let i=0;i<5&&!/^Corrida p/.test(card());i++){await glide();await hold(13)}if(!/^Corrida p/.test(card()))return 'nobody got in: '+card();const before=T.n(G.money);await glide();await hold(3);const now=T.n(G.money);if(now<=before)return 'did not pay: '+document.getElementById('toast').textContent;await run(20);const kept=JSON.parse(localStorage.gtasl_economia||'{}').cash;return kept===now?'':'saved '+kept+' of '+now`));
  await p.context().close();
}
for (const e of new Set(errors)) console.log('RUIM', e); if (!errors.length) console.log('ok'); await b.close(); server.close(); process.exit(errors.length ? 1 : 0);
