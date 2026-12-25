// Dois jogadores na mesma sala roubam o mesmo carro ocupado quase juntos. Só pode sobrar uma pessoa tirada dele, igual para os dois, e um motorista só.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/roubo_sala.mjs [atrasos do segundo em ms; negativo: ele aperta antes]
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), ATRASOS = process.argv.slice(2).map(Number);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const dorme = t => new Promise(r => setTimeout(r, t));
for (const atraso of ATRASOS.length ? ATRASOS : [0, 40, -40, 200]) {
  const sala = 'roubo-' + (1000 + Math.random() * 9000 | 0), P = [];
  for (const n of ['Ana', 'Beto']) {
    const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); P.push(p); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
    await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
    await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      while(T.n(9)!==3){T.quadro(.05);await new Promise(r=>setTimeout(r,20))}window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.G=(i,k)=>T.e.jogo_alguem(T.jogo,i,k);
      // o carro ocupado mais perto deste ponto
      window.acha=(x,z,cheio)=>{let m=-1,d=6;for(let i=0;i<T.n(14);i++){const q=Math.hypot(V(i,0)-x,V(i,1)-z);if(V(i,3)<12&&(!cheio||V(i,4)===2)&&q<d){d=q;m=i}}return m};
      window.gente=(x,z)=>{const o=[];for(let q=0;q<T.n(18);q++)if(G(q,5)!==6&&Math.hypot(G(q,0)-x,G(q,1)-z)<40)o.push([G(q,6),G(q,16),G(q,8)]);return o}})()`);
    await p.evaluate(`document.querySelector('#sln').value='${n}';document.querySelector('#slc').value='${sala}';document.querySelector('#sle').onclick()`); await p.waitForTimeout(800);
    await p.evaluate(`T.e.jogo_estado(T.jogo,1);T.e.jogo_vai(T.jogo,${n === 'Ana' ? 60 : 64},-85,0,15);let u=performance.now();setInterval(()=>{const a=performance.now();T.quadro(Math.min(.05,(a-u)/1000));u=a},30)`);
  }
  const [A, B] = P; await dorme(6000);
  // Ana escolhe um carro que ela simula, com gente à vista, e para ele
  let alvo; for (let t = 0; t < 80 && !alvo; t++) { if (t % 20 === 19) for (const p of P) await p.evaluate(`T.e.jogo_vai(T.jogo,${[-42, 200, 60, 41][(t / 20 | 0)]},${[-140, -60, -85, -28][(t / 20 | 0)]},0,15)`); alvo = await A.evaluate(`(()=>{for(let i=0;i<T.n(14);i++)if(V(i,4)===2&&V(i,3)<12&&V(i,10)===0&&V(i,15)>=0){T.e.jogo_empurra(T.jogo,i,0);return [V(i,0),V(i,1),V(i,15),Math.fround(V(i,17))]}})()`); if (!alvo) await dorme(500); }
  if (!alvo) { console.log('RUIM', atraso, 'não achou carro com motorista'); ruins++; continue; }
  const [x, z, av, sorteio] = alvo, segura = await A.evaluate(`(()=>{const i=acha(${x},${z},1);return window.S=setInterval(()=>{const i=acha(${x},${z},1);if(i>=0)T.e.jogo_empurra(T.jogo,i,0)},15)})()`);
  await A.evaluate(`T.e.jogo_vai(T.jogo,${x}+1.7,${z}+.3,0,15)`); await B.evaluate(`T.e.jogo_vai(T.jogo,${x}-1.7,${z}+.3,0,15)`); await dorme(2500);
  const conta = p => p.evaluate(`gente(${x},${z}).filter(g=>g[0]===${av}&&g[1]===${sorteio}).length`), antes = await Promise.all([conta(A), conta(B)]);
  const viu = await B.evaluate(`acha(${x},${z},1)`); await A.evaluate('clearInterval(S)');
  const aperta = p => p.evaluate(`(async()=>{for(let q=0;q<5;q++){if(T.n(7)!==0)T.e.jogo_carro(T.jogo);await new Promise(r=>setTimeout(r,110))}})()`);
  await Promise.all([dorme(-atraso).then(() => aperta(A)), dorme(atraso).then(() => aperta(B))]); await dorme(2500);
  const depois = await Promise.all([conta(A), conta(B)]), dirige = await Promise.all(P.map(p => p.evaluate(`(()=>{let n=0;for(let i=0;i<T.n(14);i++)if(V(i,4)===1&&Math.hypot(V(i,0)-(${x}),V(i,1)-(${z}))<9)n=1;return n})()`))), amigos = await Promise.all(P.map(p => p.evaluate('T.n(31)')));
  const certo = viu >= 0 && depois[0] - antes[0] === 1 && depois[1] - antes[1] === 1 && dirige[0] + dirige[1] === 1; if (!certo) ruins++;
  console.log(certo ? 'ok' : 'RUIM', `segundo ${atraso} ms depois: pessoas iguais à do volante`, antes, 'para', depois, 'dirigindo ele', dirige, 'amigos', amigos, viu < 0 ? 'o segundo não via o carro' : '');
  for (const p of P) await p.context().close();
}
await b.close(); process.exit(ruins ? 1 : 0);
