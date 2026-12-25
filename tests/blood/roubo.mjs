// Rouba carro ocupado de várias formas, apertando a tecla muitas vezes, e conta as pessoas: sai quem estava dentro, uma vez só.
// Uso: node tests/blood/roubo.mjs. Sai com erro se nascer gente a mais, se sair outra pessoa ou se o jogador não ficar com o carro.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
// nome, o que se faz com o carro v antes, quantos têm que sair e quem fica com o carro
const CENAS = [
  ['solto', '', 1], ['andando', 'T.e.jogo_empurra(j,v,3.4)', 1],
  ['batido na porta da esquerda', 'T.e.jogo_encosta(j,v,outro(v),1)', 1], ['preso dos dois lados', 'const a=outro(v),b=outro(v,a);segura=()=>{T.e.jogo_empurra(j,v,0);T.e.jogo_encosta(j,v,a,1);T.e.jogo_encosta(j,v,b,-1)}', 0],
  ['solto de novo', '', 1], ['andando de novo', 'T.e.jogo_empurra(j,v,3.4)', 1],
];
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } });
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`);
let ruins = 0;
for (const [nome, prepara, saem] of CENAS) {
  const r = await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(100);const T=window.T,j=T.jogo,V=(i,k)=>T.e.jogo_veiculo(j,i,k),G=(i,k)=>T.e.jogo_alguem(j,i,k);window.PARADO=1;
    for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(j,1);
    // outro carro qualquer, parado e longe, para encostar neste
    const outro=(v,menos=-1)=>{for(let i=0;i<T.n(14);i++)if(i!==v&&i!==menos&&V(i,3)<4&&V(i,4)===0)return i;throw 'sem carro para encostar'};
    const ids=()=>Array.from({length:T.n(18)},(_,i)=>G(i,11));
    const passa=async n=>{for(let i=0;i<n;i++){T.quadro(1/60);if(i%20===0)await dorme(1)}};
    if(T.n(7)===0){T.e.jogo_carro(j);await passa(30)}
    // um carro do trânsito com gente à vista no volante
    let v=-1;const lugares=[[60,-85],[-42,-140],[41,-28],[200,-60]];
    for(let t=0;t<60&&v<0;t++){const [x,z]=lugares[t%4];if(t%5===0)T.e.jogo_vai(j,x,z,0,15);await passa(60);
      for(let i=0;i<T.n(14);i++)if(V(i,4)===2&&V(i,3)<12&&V(i,5)<14&&Math.hypot(V(i,0)-T.n(3),V(i,1)-T.n(4))<60){T.e.jogo_vai(j,V(i,0)+1.7,V(i,1)+1.7,0,15);T.e.jogo_empurra(j,i,0);T.quadro(1/60);await passa(2);if(V(i,15)>=0&&V(i,4)===2){v=i;break}}}
    if(v<0)return 'não achou carro com motorista';
    let segura=()=>{};${prepara};const av=V(v,15),camisa=Math.fround(V(v,16));T.e.jogo_vai(j,V(v,0)+1.9*Math.sin(V(v,2)+.4),V(v,1)+1.9*Math.cos(V(v,2)+.4),0,15);${/andando/.test(nome) ? 'T.e.jogo_empurra(j,v,3.4);' : ''}
    let novos=[];for(let q=0;q<12;q++){segura();const a=new Set(ids());if(T.n(7)!==0)T.e.jogo_carro(j);const n=ids().filter(i=>!a.has(i));for(const i of n){const k=ids().indexOf(i);novos.push([G(k,6),Math.fround(G(k,15)),Math.hypot(G(k,0)-V(v,0),G(k,1)-V(v,1))])}await passa(3)}
    await passa(60);let dentro=0;for(let i=0;i<T.n(14);i++)if(V(i,4)===1)dentro=1;
    if(novos.length!==${saem})return 'saíram '+novos.length+' em vez de ${saem}';
    if(${saem}&&(novos[0][0]!==av||novos[0][1]!==camisa))return 'saiu outra pessoa: '+novos[0]+' em vez de '+[av,camisa];
    if(dentro!==${saem})return dentro?'entrou com a porta presa':'não ficou com o carro';return ''})()`).catch(String);
  console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++;
}
await b.close(); process.exit(ruins ? 1 : 0);
