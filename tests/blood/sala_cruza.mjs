// As sequências que o modelo de blood/prova achou, repetidas no jogo de verdade com dois navegadores e uma sala.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/sala_cruza.mjs [vezes]
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), VEZES = +(process.argv[2] || 2), URL_ = process.env.URL_ || 'http://localhost:8799/blood/';
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const dorme = t => new Promise(r => setTimeout(r, t)), diz = (ok, nome, x = '') => { if (!ok) ruins++; console.log(ok ? 'ok' : 'RUIM', nome, x); };
async function abre() {
  const sala = 'cruza-' + (1000 + Math.random() * 9000 | 0), P = [];
  for (const n of ['Ana', 'Beto']) {
    const p = await (await b.newContext({ viewport: { width: 800, height: 500 } })).newPage(); P.push(p); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
    // SEGURA prende o que sai, na ordem, até soltar; CAI derruba a conexão
    await p.addInitScript(`{const s=WebSocket.prototype.send;window.PRESAS=[];WebSocket.prototype.send=function(d){window.WS=this;if(window.SEGURA&&d!=='.')PRESAS.push([this,d]);else s.call(this,d)};window.solta=()=>{window.SEGURA=0;for(const[w,d]of PRESAS.splice(0))if(w.readyState===1)s.call(w,d)};window.CAI=()=>WS.close()}`);
    await p.goto(`${URL_}?teste&mudo&sala=${sala}`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
    await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
      while(T.n(9)!==3){T.quadro(.05);await new Promise(r=>setTimeout(r,20))}window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.I=n=>{for(let i=0;i<T.n(14);i++)if(V(i,18)===n)return i;return -1};window.conta=(x,z,t)=>{let c=0;for(let i=0;i<T.n(14);i++)if(V(i,3)===t&&Math.hypot(V(i,0)-x,V(i,1)-z)<5)c++;return c}})()`);
    await p.evaluate(`document.querySelector('#sln').value='${n}';document.querySelector('#slc').value='${sala}';document.querySelector('#sle').onclick()`); await dorme(800);
    await p.evaluate(`T.e.jogo_estado(T.jogo,1);T.e.jogo_vai(T.jogo,${n === 'Ana' ? 20 : 23},-45,0,15);let u=performance.now();setInterval(()=>{const a=performance.now();T.e.jogo_perdoa(T.jogo);T.quadro(Math.min(.05,(a-u)/1000));u=a},30)`);
  }
  // um carro vazio na praça, que a Ana dirige e larga: passa a ser da sala e os dois o veem
  const [A, B] = P; await dorme(3000); await A.evaluate(`(async()=>{T.e.jogo_vai(T.jogo,0,-40,0,15);for(let t=0;t<200&&!T.e.jogo_surge(T.jogo,11);t++)await new Promise(r=>setTimeout(r,60));const i=T.n(14)-1;window.ALI=[V(i,0),V(i,1),V(i,2),V(i,3)]})()`);
  const perto = (p, x, z, yaw, l) => p.evaluate(`T.e.jogo_vai(T.jogo,${x + l * Math.cos(yaw)},${z - l * Math.sin(yaw)},${yaw},15)`), aperta = p => p.evaluate('T.e.jogo_carro(T.jogo)');
  const onde = await A.evaluate('ALI'), [x, z, yaw, tipo] = onde;
  await perto(A, x, z, yaw, 1.7); await dorme(300); await aperta(A); for (let t = 0; t < 40 && await A.evaluate('T.n(7)') !== 0; t++) await dorme(250);
  const n = await A.evaluate(`(()=>{for(let i=0;i<T.n(14);i++)if(V(i,4)===1)return V(i,18)})()`); await dorme(1200);
  return { P, A, B, n, x, z, yaw, tipo, perto, aperta };
}
const entrou = async (p, max = 40) => { for (let t = 0; t < max; t++) { if (await p.evaluate('T.n(7)') === 0) return true; await dorme(250); } return false; };
for (let v = 0; v < VEZES; v++) {
  { // ap1 ba1 | ap2 | os dois avisos se cruzam: antes, para a Ana, o carro ficava com "gente entrando" para sempre
    const s = await abre(), { A, B, n, x, z, yaw } = s; await s.aperta(A); await dorme(3500);
    for (const [p, l] of [[A, 1.7], [B, -1.7]]) await s.perto(p, x, z, yaw, l); await dorme(1500);
    for (const p of [A, B]) await p.evaluate('window.SEGURA=1');
    await s.aperta(A); await dorme(120); await A.evaluate(`T.e.jogo_empurra(T.jogo,I(${n}),7)`); await dorme(150); await A.evaluate(`T.e.jogo_empurra(T.jogo,I(${n}),0)`);
    await s.aperta(B); await dorme(150); await A.evaluate('solta()'); await dorme(60); await B.evaluate('solta()'); await dorme(1500);
    const q = A, o = await q.evaluate(`[V(I(${n}),0),V(I(${n}),1),V(I(${n}),2)]`); await s.perto(q, ...o, 1.7); await dorme(400); await s.aperta(q);
    diz(await entrou(q) || await B.evaluate('T.n(7)') === 0, 'avisos cruzados, a Ana parou no meio e o Beto cedeu: ela ainda consegue entrar'); for (const p of s.P) await p.context().close();
  }
  { // se1 cai1 vo1: antes, quem voltava dirigindo trazia uma cópia do carro
    const s = await abre(), { A, B, x, z, tipo } = s; await s.perto(B, x, z, s.yaw, -6); await dorme(1200); const antes = await B.evaluate(`conta(${x},${z},${tipo})`); await A.evaluate('CAI()'); await dorme(6000);
    const depois = await Promise.all(s.P.map(p => p.evaluate(`conta(${x},${z},${tipo})`))), a = await A.evaluate('T.n(7)'), d = await B.evaluate(`V(I(${s.n}),4)`);
    diz(antes === 1 && depois.every(c => c === 1) && a === 0 && d === 5, 'cair dirigindo e voltar: continua um carro só, com ela no volante', `carros antes ${antes}, depois ${depois}, Ana a pé ${a}, Beto vê ${d}`); for (const p of s.P) await p.context().close();
  }
}
await b.close(); process.exit(ruins ? 1 : 0);
