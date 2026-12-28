// Dois jogadores na mesma sala roubam o mesmo carro ocupado quase juntos. Só pode sobrar uma pessoa tirada dele, igual para os dois, e um motorista só.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/roubo_sala.mjs [atrasos do segundo em ms; negativo: ele aperta antes]
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ATRASOS = process.argv.slice(2).map(Number), REDE = +(process.env.REDE || 0); // REDE: atraso sorteado de até tantos ms em cada mensagem, sem trocar a ordem
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const dorme = t => new Promise(r => setTimeout(r, t));
for (const atraso of ATRASOS.length ? ATRASOS : [0, 40, -40, 200]) {
  const sala = 'roubo-' + (1000 + Math.random() * 9000 | 0), P = [];
  for (const n of ['Ana', 'Beto']) {
    const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); P.push(p); if (REDE) await p.addInitScript(`{const W=WebSocket,s=W.prototype.send;let fim=0;W.prototype.send=function(d){if(d==='.')return s.call(this,d);const t=fim=Math.max(fim,performance.now()+Math.random()*${REDE});setTimeout(()=>{if(this.readyState===1)s.call(this,d)},t-performance.now())}}`); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
    await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
    await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      while(T.n(9)!==3){T.quadro(.05);await new Promise(r=>setTimeout(r,20))}window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.G=(i,k)=>T.e.jogo_alguem(T.jogo,i,k);
      // o carro pelo nome dele na sala: a posição na lista muda e não é a mesma para os dois
      window.I=n=>{for(let i=0;i<T.n(14);i++)if(V(i,18)===n)return i;return -1};
      window.gente=(x,z)=>{const o=[];for(let q=0;q<T.n(18);q++)if(G(q,5)!==6&&Math.hypot(G(q,0)-x,G(q,1)-z)<40)o.push([G(q,6),G(q,16),G(q,8)]);return o}})()`);
    await p.evaluate(`document.querySelector('#sln').value='${n}';document.querySelector('#slc').value='${sala}';document.querySelector('#sle').onclick()`); await p.waitForTimeout(800);
    await p.evaluate(`T.e.jogo_estado(T.jogo,1);T.e.jogo_vai(T.jogo,${n === 'Ana' ? 60 : 64},-85,0,15);let u=performance.now();setInterval(()=>{const a=performance.now();T.e.jogo_perdoa(T.jogo);T.quadro(Math.min(.05,(a-u)/1000));u=a},30)`);
  }
  const [A, B] = P; await dorme(6000);
  // Ana escolhe um carro com gente à vista, e quem o simula o segura parado, com o trânsito em volta: na máquina de teste, lenta, o de trás batia em quem rouba, e isso não é a regra de quem fica com o carro. Os dois têm que ver o mesmo motorista e ter esse como o carro mais perto
  let alvo, porque = 'não achou carro com motorista';
  for (let t = 0; t < 60 && !alvo; t++) {
    if (t % 15 === 14) for (const p of P) await p.evaluate(`T.e.jogo_vai(T.jogo,${[-42, 200, 60, 41][t / 15 | 0]},${[-140, -60, -85, -28][t / 15 | 0]},0,15)`);
    const l = await A.evaluate(`(()=>{const l=[];for(let i=0;i<T.n(14);i++)if(V(i,4)===2&&V(i,3)<12&&V(i,18)>0&&V(i,15)>=0)l.push(V(i,18));return l})()`);
    for (const n of l) {
      const onde = await A.evaluate(`(()=>{const i=I(${n});return i<0?null:[V(i,0),V(i,1),V(i,2)]})()`); if (!onde) continue; const [x, z, yaw] = onde;
      for (const p of P) await p.evaluate(`clearInterval(window.S);window.S=setInterval(()=>{const m=I(${n});if(m>=0)for(let i=0;i<T.n(14);i++)if(V(i,10)===0&&V(i,4)===2&&Math.hypot(V(i,0)-V(m,0),V(i,1)-V(m,1))<70)T.e.jogo_empurra(T.jogo,i,0)},15)`);
      const vai = () => Promise.all(P.map((p, k) => p.evaluate(`T.e.jogo_vai(T.jogo,${x + (k ? -1 : 1) * 1.7 * Math.cos(yaw)},${z - (k ? -1 : 1) * 1.7 * Math.sin(yaw)},0,15)`))); await vai(); await dorme(1500); await vai(); await dorme(400);
      const v = await Promise.all(P.map(p => p.evaluate(`(()=>{const i=I(${n});return i<0?[]:[T.n(48)===i,V(i,4)===2,V(i,15)>=0,V(i,19)!==0,V(i,17),T.n(49)<=0]})()`)));
      if (v.every(q => q.length && q[0] && q[1] && q[2] && q[3] && q[5]) && v[0][4] === v[1][4]) { alvo = [n, x, z, v[0][4]]; break; } porque = 'nenhum carro serviu: ' + JSON.stringify(v);
    }
    if (!alvo) await dorme(500);
  }
  if (!alvo) { console.log('PULA', atraso, porque); for (const p of P) await p.context().close(); continue; }
  const [n, x, z, sorteio] = alvo, conta = p => p.evaluate(`gente(${x},${z}).filter(g=>g[1]===Math.fround(${sorteio})).length`), antes = await Promise.all(P.map(conta));
  const aperta = p => p.evaluate(`(async()=>{const l=[];for(let q=0;q<5;q++){const i=I(${n});l.push([T.n(48)===i,V(i,4),V(i,10),T.n(7)].join('/'));if(T.n(7)!==0)T.e.jogo_carro(T.jogo);await new Promise(r=>setTimeout(r,110))}return l.join(' ')})()`);
  const toques = await Promise.all([dorme(-atraso).then(() => aperta(A)), dorme(atraso).then(() => aperta(B))]);
  // caminhar, abrir, puxar e sentar levam uns 4 s de jogo, e o navegador de teste é lento
  for (let t = 0; t < 60 && !(await Promise.all(P.map(p => p.evaluate('T.n(7)')))).includes(0); t++) await dorme(500); await dorme(2500);
  const depois = await Promise.all(P.map(conta)), dirige = await Promise.all(P.map(p => p.evaluate(`(()=>{const i=I(${n});return i<0?-1:V(i,4)})()`)));
  const certo = depois.every((d, k) => d - antes[k] === 1) && dirige.filter(d => d === 1).length === 1; if (!certo) ruins++;
  console.log(certo ? 'ok' : 'RUIM', `segundo ${atraso} ms depois: pessoas iguais à do volante`, antes, 'para', depois, 'quem dirige (1 eu, 5 o amigo)', dirige, certo ? '' : 'mais perto/dono/quem simula/a pé a cada toque: ' + toques.join(' | '));
  if (!certo && !dirige.includes(1)) { // parou no meio: o carro não pode ficar preso, e quem tenta de novo entra
    for (let t = 0; t < 60 && await A.evaluate('T.n(49)') > 0; t++) await dorme(300); // caída, ela não pega carro nenhum
    const o = await A.evaluate(`(()=>{const i=I(${n});return i<0?null:[V(i,0),V(i,1),V(i,2)]})()`); let deu = false;
    if (o) { await A.evaluate(`T.e.jogo_vai(T.jogo,${o[0] + 1.7 * Math.cos(o[2])},${o[1] - 1.7 * Math.sin(o[2])},0,15)`); await dorme(400); await A.evaluate('T.e.jogo_carro(T.jogo)'); for (let t = 0; t < 40 && !(deu = await A.evaluate('T.n(7)') === 0); t++) await dorme(300); }
    console.log(deu ? '   tentando de novo, entrou' : '   CARRO PRESO: tentando de novo, não entrou');
  }
  for (const p of P) await p.context().close();
}
await b.close(); process.exit(ruins ? 1 : 0);
