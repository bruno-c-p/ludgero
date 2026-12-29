import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } });
let ruins = 0; const diz = (nome, r) => { console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++; };
p.on('pageerror', e => diz('página', String(e).slice(0, 300)));
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`);
await p.evaluate(`(async()=>{const d=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await d(100);const j=T.jogo;
  for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
  await T.pronto();T.e.jogo_estado(j,1);
  window.V=(n,k)=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(T.e.jogo_veiculo(j,i,T.VEHICLE.id)===n)return k===-1?i:T.e.jogo_veiculo(j,i,k);return k===-1?-1:NaN};window.G=(i,k)=>T.e.jogo_alguem(j,i,k);
  window.passa=async(n,f)=>{for(let i=0;i<n;i++){f&&f();T.e.jogo_perdoa(j);T.quadro(1/60);if(i%15===0)await d(1)}};
  window.chega=async f=>{const fim=Date.now()+60000;while(T.n(T.GAME.placeReady)!==1){if(Date.now()>fim)throw 'o lugar não chegou';f&&f();T.quadro(1/60);await d(5)}};
  const feitos=new Set();window.surge=async t=>{T.e.jogo_vai(j,900,900,0,15);await chega();for(let q=0;q<400&&Array.from({length:T.n(T.GAME.vehicleCount)},(_,i)=>i).some(i=>feitos.has(T.e.jogo_veiculo(j,i,T.VEHICLE.id)));q++){T.quadro(.05);await d(1)}T.e.jogo_vai(j,-2,-60,3.14,15);await chega();await passa(12);const a=new Set(Array.from({length:T.n(T.GAME.vehicleCount)},(_,i)=>T.e.jogo_veiculo(j,i,T.VEHICLE.id)));let k=0;while(!T.e.jogo_surge(j,t)){if(k++>600)throw 'o modelo não chegou';T.quadro(.03);await d(20)}
    for(let i=0;i<T.n(T.GAME.vehicleCount);i++){const n=T.e.jogo_veiculo(j,i,T.VEHICLE.id);if(!a.has(n)&&T.e.jogo_veiculo(j,i,T.VEHICLE.model)===(t&255)){feitos.add(n);return n}}throw 'não nasceu'};
  window.leva=n=>{const i=V(n,-1);if(i>=0){T.e.jogo_empurra(j,i,0)}};
  window.tiro=async(n,x,y,z,solto)=>{T.e.jogo_tecla(j,20,1);T.e.jogo_tecla(j,20,0);for(let k=0;k<20;k++){const i=V(n,-1);if(i<0)return;T.e.jogo_mira(j,i,x,y,z);await passa(1,()=>!solto&&V(n,T.VEHICLE.driver)>1&&leva(n))}T.e.jogo_tecla(j,11,1);await passa(1);T.e.jogo_tecla(j,11,0);await passa(1)};
  window.id=()=>Array.from({length:T.n(T.GAME.personCount)},(_,i)=>G(i,T.PERSON.id));T.e.jogo_tecla(j,20,1);T.quadro(.01);T.e.jogo_tecla(j,20,0)})()`);
const E = f => p.evaluate(`(async()=>{const j=T.jogo;${f}})()`).catch(String);
const erros = await E(`const o=[];for(let t=0;t<75;t++){try{const n=await surge(t+256),antes=new Set(id());await tiro(n,0,-1,0);
  const dono=V(n,T.VEHICLE.driver),f=V(n,T.VEHICLE.driverWound),novos=id().filter(i=>!antes.has(i)).length;if(!(dono===2&&f===55)&&!(dono===0&&novos>=1))o.push(t+': dono '+dono+', ferido '+f+', estrago '+V(n,T.VEHICLE.wear).toFixed(2))}catch(e){o.push(t+': '+e)}}return o.join('; ')`);
diz('acerta quem dirige cada modelo', erros);
diz('motorista morre no segundo tiro e o carro para sozinho', await E(`const n=await surge(257);await tiro(n,0,-1,0);if(V(n,T.VEHICLE.driverWound)!==55)return 'primeiro tiro: '+V(n,T.VEHICLE.driverWound);if(!(V(n,T.VEHICLE.driverFright)>5))return 'não se assustou';
  await tiro(n,0,-1,0);if(V(n,T.VEHICLE.driverWound)!==99)return 'segundo tiro: '+V(n,T.VEHICLE.driverWound);T.e.jogo_empurra(j,V(n,-1),9);await passa(30);const r=V(n,T.VEHICLE.speed);if(r<4)return 'parou de repente: '+r.toFixed(1);await passa(420);return V(n,T.VEHICLE.speed)>.5?'seguiu a '+V(n,T.VEHICLE.speed).toFixed(1)+' m/s':V(n,T.VEHICLE.driver)!==2?'o corpo sumiu do volante':''`));
// The traffic car is held from the start: on a slow machine the place takes many frames to be ready, and the car drove off before the shot.
diz('porta-malas segura a bala', await E(`const n=await surge(257),i=V(n,-1),y=V(n,T.VEHICLE.heading);T.e.jogo_vai(j,V(n,T.VEHICLE.x)-6*Math.sin(y),V(n,T.VEHICLE.z)-6*Math.cos(y),y,15);const hold=()=>leva(n);await chega(hold);await passa(5,hold);await tiro(n,.33,.45,-.15);return V(n,T.VEHICLE.driverWound)?'acertou o motorista por trás':V(n,T.VEHICLE.wear)>.05?'':'não estragou o carro'`));
diz('quem não consegue fugir larga o carro', await E(`const n=await surge(257),antes=new Set(id());await tiro(n,.5,.5,-1.7);for(let k=0;k<240&&V(n,T.VEHICLE.driver)===2;k++)await passa(1,()=>leva(n));return V(n,T.VEHICLE.driver)!==0?'continua no volante':Array.from({length:T.n(T.GAME.personCount)},(_,i)=>i).filter(i=>!antes.has(G(i,T.PERSON.id))&&Math.hypot(G(i,T.PERSON.x)-V(n,T.VEHICLE.x),G(i,T.PERSON.z)-V(n,T.VEHICLE.z))<4).length!==1?'não saiu uma pessoa só':''`));
diz('carro baleado queima e explode, uma vez', await E(`const n=await surge(1);let k=0;while(V(n,T.VEHICLE.fire)!==1&&k++<30)await tiro(n,.5,.5,-1.7);if(V(n,T.VEHICLE.fire)!==1)return 'não queimou, estrago '+V(n,T.VEHICLE.wear);if(k<8)return 'queimou com '+k+' tiros';
  const t0=k;for(k=0;k<400&&V(n,T.VEHICLE.fire)===1;k++)await passa(1);if(V(n,T.VEHICLE.fire)!==2)return 'não explodiu';if(k<150)return 'explodiu depressa: '+k;await passa(60);return V(n,T.VEHICLE.fire)===2&&V(n,T.VEHICLE.driver)===0?'':'dono '+V(n,T.VEHICLE.driver)`));
diz('sem o tiro ninguém sai', await E(`const n=await surge(257);await passa(200,()=>leva(n));return V(n,T.VEHICLE.driver)===2&&!V(n,T.VEHICLE.driverWound)?'':'dono '+V(n,T.VEHICLE.driver)`));
await b.close(); srv.close(); process.exit(ruins ? 1 : 0);
