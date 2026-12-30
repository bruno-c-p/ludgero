import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ATRASOS = process.argv.slice(2).map(Number), REDE = +(process.env.REDE || 0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
let ruins = 0; const dorme = t => new Promise(r => setTimeout(r, t));
for (const atraso of ATRASOS.length ? ATRASOS : [0, 40, -40, 200]) {
  const sala = 'roubo-' + (1000 + Math.random() * 9000 | 0), P = [];
  for (const n of ['Ana', 'Beto']) {
    const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); P.push(p); if (REDE) await p.addInitScript(`{const W=WebSocket,s=W.prototype.send;let fim=0;W.prototype.send=function(d){if(d==='.')return s.call(this,d);const t=fim=Math.max(fim,performance.now()+Math.random()*${REDE});setTimeout(()=>{if(this.readyState===1)s.call(this,d)},t-performance.now())}}`); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
    await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
    await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      await T.pronto();window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.G=(i,k)=>T.e.jogo_alguem(T.jogo,i,k);
      window.I=n=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.roomId)===n)return i;return -1};
      window.gente=(x,z)=>{const o=[];for(let q=0;q<T.n(T.GAME.personCount);q++)if(G(q,T.PERSON.activity)!==6&&Math.hypot(G(q,T.PERSON.x)-x,G(q,T.PERSON.z)-z)<40)o.push([G(q,T.PERSON.body),G(q,T.PERSON.seed),G(q,T.PERSON.simulatedBy)]);return o}})()`);
    await p.evaluate(`document.querySelector('#sln').value='${n}';document.querySelector('#slc').value='${sala}';document.querySelector('#sle').onclick()`); await p.waitForTimeout(800);
    await p.evaluate(`T.e.jogo_estado(T.jogo,1);T.e.jogo_vai(T.jogo,${n === 'Ana' ? 60 : 64},-85,0,15);let u=performance.now();setInterval(()=>{const a=performance.now();T.e.jogo_perdoa(T.jogo);T.quadro(Math.min(.05,(a-u)/1000));u=a},30)`);
  }
  const [A, B] = P; await dorme(6000);
  let alvo, porque = 'the car with a driver did not spawn';
  for (const [lx, lz] of [[60, -85], [-42, -140], [200, -60], [41, -28]]) {
    await A.evaluate(`T.e.jogo_vai(T.jogo,${lx - 4},${lz},0,15)`); await B.evaluate(`T.e.jogo_vai(T.jogo,${lx},${lz},0,15)`); await dorme(900);
    const n = await B.evaluate(`(async()=>{const d=t=>new Promise(r=>setTimeout(r,t)),a=new Set(Array.from({length:T.n(T.GAME.vehicleCount)},(_,i)=>V(i,T.VEHICLE.id)));let k=0;while(!T.e.jogo_surge(T.jogo,1+256)&&k++<400)await d(50);
      let c=0;for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(!a.has(V(i,T.VEHICLE.id))&&V(i,T.VEHICLE.model)===1)c=V(i,T.VEHICLE.id);const acha=()=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.id)===c)return i;return -1};
      for(k=0;k<200;k++){const i=acha();if(i<0)return 0;if(V(i,T.VEHICLE.driver)===2)T.e.jogo_empurra(T.jogo,i,0);if(V(i,T.VEHICLE.roomId)>0)return V(i,T.VEHICLE.roomId);await d(30)}return 0})()`);
    if (!n) continue;
    let visto = false; for (let t = 0; t < 48 && !(visto = await A.evaluate(`I(${n})>=0`)); t++) await dorme(250); if (!visto) { porque = 'Ana did not see the spawned car'; continue; }
    for (const p of P) await p.evaluate(`clearInterval(window.S);window.S=setInterval(()=>{const m=I(${n});if(m>=0)for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.simulatedBy)===0&&V(i,T.VEHICLE.driver)===2&&Math.hypot(V(i,T.VEHICLE.x)-V(m,T.VEHICLE.x),V(i,T.VEHICLE.z)-V(m,T.VEHICLE.z))<70)T.e.jogo_empurra(T.jogo,i,0)},15)`);
    for (let t = 0; t < 8 && !alvo; t++) {
      const onde = await A.evaluate(`(()=>{const i=I(${n});return i<0?null:[V(i,T.VEHICLE.x),V(i,T.VEHICLE.z),V(i,T.VEHICLE.heading)]})()`); if (!onde) { porque = 'the spawned car is gone'; break; } const [x, z, yaw] = onde;
      const vai = () => Promise.all(P.map((p, k) => p.evaluate(`T.e.jogo_vai(T.jogo,${x + (k ? -1 : 1) * 1.7 * Math.cos(yaw)},${z - (k ? -1 : 1) * 1.7 * Math.sin(yaw)},0,15)`))); await vai(); await dorme(1500); await vai(); await dorme(400);
      const v = await Promise.all(P.map(p => p.evaluate(`(()=>{const i=I(${n});return i<0?[]:[T.n(T.GAME.nearVehicle)===i,V(i,T.VEHICLE.driver)===2,V(i,T.VEHICLE.driverBody)>=0,V(i,T.VEHICLE.openDoorSide)!==0,V(i,T.VEHICLE.driverSeed),T.n(T.GAME.fallen)<=0]})()`)));
      if (v.every(q => q.length && q[0] && q[1] && q[2] && q[3] && q[5]) && v[0][4] === v[1][4]) alvo = [n, x, z, v[0][4]]; else porque = 'the spawned car did not fit: ' + JSON.stringify(v);
    }
    if (alvo) break;
  }
  if (!alvo) { console.log('PULA', atraso, porque); for (const p of P) await p.context().close(); continue; }
  const [n, x, z, sorteio] = alvo, conta = p => p.evaluate(`gente(${x},${z}).filter(g=>g[1]===Math.fround(${sorteio})).length`), antes = await Promise.all(P.map(conta));
  const aperta = p => p.evaluate(`(async()=>{const l=[];for(let q=0;q<5;q++){const i=I(${n});l.push([T.n(T.GAME.nearVehicle)===i,V(i,T.VEHICLE.driver),V(i,T.VEHICLE.simulatedBy),T.n(T.GAME.onFoot)].join('/'));if(T.n(T.GAME.onFoot)!==0)T.e.jogo_carro(T.jogo);await new Promise(r=>setTimeout(r,110))}return l.join(' ')})()`);
  const toques = await Promise.all([dorme(-atraso).then(() => aperta(A)), dorme(atraso).then(() => aperta(B))]);
  for (let t = 0; t < 60 && !(await Promise.all(P.map(p => p.evaluate('T.n(T.GAME.onFoot)')))).includes(0); t++) await dorme(500); await dorme(2500);
  const depois = await Promise.all(P.map(conta)), dirige = await Promise.all(P.map(p => p.evaluate(`(()=>{const i=I(${n});return i<0?-1:V(i,T.VEHICLE.driver)})()`)));
  const certo = depois.every((d, k) => d - antes[k] === 1) && dirige.filter(d => d === 1).length === 1; if (!certo) ruins++;
  console.log(certo ? 'ok' : 'RUIM', `segundo ${atraso} ms depois: pessoas iguais à do volante`, antes, 'para', depois, 'quem dirige (1 eu, 5 o amigo)', dirige, certo ? '' : 'mais perto/dono/quem simula/a pé a cada toque: ' + toques.join(' | '));
  if (!certo && !dirige.includes(1)) {
    for (let t = 0; t < 60 && await A.evaluate('T.n(T.GAME.fallen)') > 0; t++) await dorme(300);
    const o = await A.evaluate(`(()=>{const i=I(${n});return i<0?null:[V(i,T.VEHICLE.x),V(i,T.VEHICLE.z),V(i,T.VEHICLE.heading)]})()`); let deu = false;
    if (o) { await A.evaluate(`T.e.jogo_vai(T.jogo,${o[0] + 1.7 * Math.cos(o[2])},${o[1] - 1.7 * Math.sin(o[2])},0,15)`); await dorme(400); await A.evaluate('T.e.jogo_carro(T.jogo)'); for (let t = 0; t < 40 && !(deu = await A.evaluate('T.n(T.GAME.onFoot)') === 0); t++) await dorme(300); }
    console.log(deu ? '   tentando de novo, entrou' : '   CARRO PRESO: tentando de novo, não entrou');
  }
  for (const p of P) await p.context().close();
}
await b.close(); process.exit(ruins ? 1 : 0);
