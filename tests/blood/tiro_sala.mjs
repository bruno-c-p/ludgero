import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), PORTA = process.env.PORTA || 8799, dorme = t => new Promise(r => setTimeout(r, t));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const sala = 'tiro-' + (1000 + Math.random() * 9000 | 0), P = []; let ruins = 0;
for (const n of ['Ana', 'Beto']) {
  const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); P.push(p);
  p.on('pageerror', e => { ruins++; console.log('RUIM', n, String(e).slice(0, 300)); });
  await p.goto(`http://localhost:${PORTA}/blood/?teste&mudo&sala=` + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    await T.pronto();const j=T.jogo;window.V=(i,k)=>T.e.jogo_veiculo(j,i,k);window.G=(i,k)=>T.e.jogo_alguem(j,i,k);
    window.I=n=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.roomId)===n)return i;return -1};
    window.ve=n=>{const i=I(n);if(i<0)return null;const l=[];for(let q=0;q<T.n(T.GAME.personCount);q++)l.push(G(q,T.PERSON.seed));return {saiu:!!window.QUEM&&l.includes(QUEM),dono:V(i,T.VEHICLE.driver),dano:V(i,T.VEHICLE.wear),ferido:V(i,T.VEHICLE.driverWound),fogo:V(i,T.VEHICLE.fire),longe:V(i,T.VEHICLE.simulatedBy)}}})()`);
  await p.evaluate(`document.querySelector('#sln').value='${n}';document.querySelector('#slc').value='${sala}';document.querySelector('#sle').onclick()`); await dorme(800);
  await p.evaluate(`T.e.jogo_estado(T.jogo,1);T.e.jogo_vai(T.jogo,${n === 'Ana' ? 0 : -3},-60,3.14,15);window.U=performance.now();setInterval(()=>{const a=performance.now();if(!window.SEM_PERDAO)T.e.jogo_perdoa(T.jogo);const i=window.SEGURA?I(SEGURA):-1;if(i>=0&&V(i,T.VEHICLE.simulatedBy)===0&&V(i,T.VEHICLE.driver)===2)T.e.jogo_empurra(T.jogo,i,0);T.quadro(Math.min(.05,(a-U)/1000));U=a},30)`);
}
const [A, B] = P; await dorme(5000);
const diz = (nome, r) => { console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++; };
const ve = n => Promise.all(P.map(p => p.evaluate(`ve(${n})`)));
const ate = async (f, t = 12000) => { const fim = Date.now() + t; for (;;) { const r = await f(); if (r || Date.now() > fim) return r; await dorme(250); } };
async function surge(tipo, x) {
  await B.evaluate(`window.SEGURA=0;T.e.jogo_vai(T.jogo,${x},-60,3.14,15)`); await A.evaluate(`T.e.jogo_vai(T.jogo,${x + 2.5},-59,3.14,15);T.e.jogo_tecla(T.jogo,20,1);T.e.jogo_tecla(T.jogo,20,0)`); await dorme(900);
  const n = await B.evaluate(`(async()=>{const d=t=>new Promise(r=>setTimeout(r,t)),a=new Set(Array.from({length:T.n(T.GAME.vehicleCount)},(_,i)=>V(i,T.VEHICLE.id)));let k=0;while(!T.e.jogo_surge(T.jogo,${tipo})&&k++<400)await d(50);
    let c=0;for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(!a.has(V(i,T.VEHICLE.id))&&V(i,T.VEHICLE.model)===${tipo & 255})c=V(i,T.VEHICLE.id);const acha=()=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.id)===c)return i;return -1};
    for(k=0;k<100;k++){const i=acha();if(i<0)return 0;if(V(i,T.VEHICLE.driver)===2)T.e.jogo_empurra(T.jogo,i,0);if(V(i,T.VEHICLE.roomId)>0)return window.SEGURA=V(i,T.VEHICLE.roomId);await d(30)}return 0})()`);
  if (!n || !await ate(() => A.evaluate(`I(${n})>=0`))) throw 'a Ana não viu o veículo ' + tipo; for (const p of P) await p.evaluate(`window.QUEM=Math.fround(V(I(${n}),T.VEHICLE.driverSeed))`); await dorme(500); return n;
}
const atira = (n, x, y, z) => A.evaluate(`(async()=>{const d=t=>new Promise(r=>setTimeout(r,t));for(let k=0;k<12;k++){const i=I(${n});if(i<0)return;T.e.jogo_mira(T.jogo,i,${x},${y},${z});await d(30)}T.e.jogo_tecla(T.jogo,11,1);await d(45);T.e.jogo_tecla(T.jogo,11,0);await d(280)})()`);
const texto = v => JSON.stringify(v);
try {
  { const n = await surge(1 + 256, 0); let v; for (let k = 0; k < 4 && !(v = await ve(n)).every(q => q?.ferido === 99); k++) { await atira(n, .33, .95, -.15); if (k) await dorme(900); }
    diz('motorista de carro morre para os dois', v.every(q => q && q.ferido === 99 && q.dono === 2) ? '' : texto(v)); }
  { const n = await surge(13 + 256, 8); let v; for (let k = 0; k < 4 && (await ve(n)).some(q => q?.dono === 2); k++) await atira(n, 0, 1.15, -.2);
    await ate(async () => (v = await ve(n)).every(q => q && q.dono === 0 && q.saiu), 5000); diz('motoqueiro cai para os dois', v.every(q => q && q.dono === 0 && q.saiu) ? '' : texto(v)); }
  { const n = await surge(1, 16); let v; for (let k = 0; k < 22 && !(v = await ve(n)).every(q => q?.fogo > 0); k++) await atira(n, .5, .5, -1.6);
    const deu = await ate(async () => (v = await ve(n)).every(q => q?.fogo === 2), 15000); diz('carro baleado explode para os dois', deu ? '' : texto(v)); }
  for (const [nome, tipo, x, alvo] of [['Beto no carro', 1, -10, '.33,.95,-.15'], ['Beto na moto', 13, -18, '0,1.15,-.2']]) {
    await B.evaluate('T.e.jogo_perdoa(T.jogo)'); const n = await surge(tipo, x);
    await B.evaluate(`(async()=>{const i=I(${n}),y=V(i,T.VEHICLE.heading);T.e.jogo_vai(T.jogo,V(i,T.VEHICLE.x)+1.7*Math.cos(y),V(i,T.VEHICLE.z)-1.7*Math.sin(y),0,15);await new Promise(r=>setTimeout(r,300));T.e.jogo_carro(T.jogo)})()`);
    if (!await ate(() => B.evaluate('T.n(T.GAME.onFoot)===0'), 20000)) { diz(nome, 'não entrou'); continue; }
    if (!await ate(async () => (await A.evaluate(`ve(${n})`))?.dono === 5)) { diz(nome, 'a Ana não vê o Beto no volante: ' + texto(await ve(n))); continue; } await dorme(1500);
    await ate(() => B.evaluate('T.n(T.GAME.health)>=59'), 25000); await B.evaluate('window.SEM_PERDAO=1'); const antes = await B.evaluate('T.n(T.GAME.health)'); await atira(n, ...alvo.split(',')); await dorme(700);
    const [vida, a_pe] = await B.evaluate('[T.n(T.GAME.health),T.n(T.GAME.onFoot)]'), falta = antes - vida > 40 ? tipo === 13 && !a_pe ? 'não caiu da moto' : '' : `vida ${antes} para ${vida}`;
    diz(nome + ' leva o tiro', falta); await B.evaluate('window.SEM_PERDAO=0'); if (!a_pe) await B.evaluate('T.e.jogo_carro(T.jogo)'); await ate(() => B.evaluate('T.n(T.GAME.onFoot)===1&&T.n(T.GAME.fallen)<=0'), 15000);
  }
} catch (e) { diz('cena', String(e)); }
await b.close(); process.exit(ruins ? 1 : 0);
