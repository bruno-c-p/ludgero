// Rouba carro ocupado de várias formas, apertando a tecla muitas vezes, e conta as pessoas: sai quem estava dentro, uma vez só.
// Uso: node tests/blood/roubo.mjs [vezes cada cena, 2]. Sai com erro se nascer gente a mais, se sair outra pessoa se o jogador não ficar com o carro, se ele deslizar
// até a porta mais depressa que gente correndo ou se passar por dentro do motorista.
// Na moto o condutor está logo ali, sem porta no meio: o limite é menor.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
// nome, o que se faz com o carro v antes de cada toque, quantos têm que sair. v, a e b são o número de cada carro: a posição na lista muda quando algum some
const CENAS = [
  ['solto', '', 1], ['andando', 'if(!q)T.e.jogo_empurra(j,I(v),3.4)', 1],
  ['batido na porta da esquerda', 'if(!q)T.e.jogo_encosta(j,I(v),I(a),1)', 1], ['preso dos dois lados', 'T.e.jogo_empurra(j,I(v),0);T.e.jogo_encosta(j,I(v),I(a),1);T.e.jogo_encosta(j,I(v),I(b),-1)', 0],
];
const SEM_CAMINHO = 'nenhum dos carros tinha caminho até a porta';
const VEZES = +(process.argv[2] || 2);
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } });
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`);
let ruins = 0;
for (const [nome, prepara, saem] of Array.from({ length: VEZES }, () => CENAS).flat()) {
  // cercado por outros carros e paredes, o jogo diz com razão que não dá para chegar na porta: esse carro não serve à cena, e o teste procura outro
  let r; for (let t = 0; t < 5 && (!t || r === SEM_CAMINHO); t++) r = await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(100);const T=window.T,j=T.jogo,V=(i,k)=>T.e.jogo_veiculo(j,i,k),G=(i,k)=>T.e.jogo_alguem(j,i,k);window.PARADO=1;const SEM=window.SEM||=new Set(),aviso=document.getElementById('toast');
    for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(j,1);
    const I=n=>{for(let i=0;i<T.n(14);i++)if(V(i,14)===n)return i;throw 'sumiu o carro '+n};
    const ids=()=>Array.from({length:T.n(18)},(_,i)=>G(i,11));
    // a polícia de um roubo não pode chegar no meio do seguinte
    const passa=async n=>{for(let i=0;i<n;i++){T.e.jogo_perdoa(j);T.quadro(1/60);if(i%20===0)await dorme(1)}};
    if(T.n(7)===0){T.e.jogo_empurra(j,Array.from({length:T.n(14)},(_,i)=>i).find(i=>V(i,4)===1),0);T.e.jogo_carro(j);await passa(150)}
    // um carro do trânsito com gente à vista no volante, que seja o mais perto de quem joga e com a porta como a cena pede (a cena anterior pode ter deixado este preso)
    let v=0,a=0,b=0;const lugares=[[60,-85],[-42,-140],[41,-28],[200,-60]],para=()=>T.e.jogo_vai(j,V(I(v),0)+1.9*Math.sin(V(I(v),2)+.4),V(I(v),1)+1.9*Math.cos(V(I(v),2)+.4),0,15);
    acha:for(let t=0;t<120;t++){const [x,z]=lugares[t%4];if(t%5===0)T.e.jogo_vai(j,x,z,0,15);await passa(60);
      const l=[];for(let i=0;i<T.n(14);i++)if(V(i,4)===2&&V(i,3)<12&&V(i,14)>0&&!SEM.has(V(i,14))&&Math.hypot(V(i,0)-T.n(3),V(i,1)-T.n(4))<60)l.push(V(i,14));
      for(const n of l){try{v=n;para();T.e.jogo_empurra(j,I(v),0);await passa(3);const o=[];for(let i=0;i<T.n(14);i++)if(V(i,14)>0&&V(i,3)<4&&V(i,4)===0)o.push(V(i,14));[a,b]=o;para();if(b&&V(I(v),15)>=0&&V(I(v),4)===2){const q=0;${prepara};if(T.n(48)===I(v)&&T.n(49)<=0&&(V(I(v),19)!==0)===${saem > 0})break acha}}catch(e){}}v=0}
    if(!v)return 'não achou carro com motorista';
    const quem=()=>{for(let i=0;i<T.n(18);i++)if(novos.length&&G(i,11)===novos[0][2])return i;return -1};let voo=0,junto=9,ax=T.n(3),az=T.n(4);let prim=1;const mede=async n=>{for(let i=0;i<n&&T.n(7)!==0;i++){await passa(1);const x=T.n(3),z=T.n(4);if(T.n(7)===0)break;if(prim){prim=0;ax=x;az=z}voo=Math.max(voo,Math.hypot(x-ax,z-az)*60);ax=x;az=z;const k=quem();if(k>=0)junto=Math.min(junto,Math.hypot(G(k,0)-x,G(k,1)-z))}};
    if(aviso)aviso.textContent='';const av=V(I(v),15),camisa=Math.fround(V(I(v),16)),novos=[];
    for(let q=0;q<12;q++){${prepara};if(!q&&T.n(48)!==I(v))return 'o teste pôs outro carro mais perto';const antes=new Set(ids());if(T.n(7)!==0)T.e.jogo_carro(j);for(const i of ids().filter(i=>!antes.has(i))){const k=ids().indexOf(i);novos.push([G(k,6),Math.fround(G(k,15)),i])}await mede(3);
      // a recusa vale na hora: no toque seguinte ele já entraria no carro vazio do lado. Este carro não serve mais
      if(${saem}&&!novos.length&&/chegar na porta/.test(aviso?.textContent||'')){SEM.add(v);return '${SEM_CAMINHO}'}}
    await mede(${saem ? 480 : 60});const dentro=V(I(v),4)===1?1:0;
    if(novos.length!==${saem})return 'saíram '+novos.length+' em vez de ${saem}, a pé '+T.n(7)+', dirige '+dentro+', porta '+V(I(v),19);
    if(${saem}&&(novos[0][0]!==av||novos[0][1]!==camisa))return 'saiu outra pessoa: '+novos[0]+' em vez de '+[av,camisa];
    if(${saem}&&voo>5.5)return 'o boneco voou a '+voo.toFixed(1)+' m/s';if(${saem}&&junto<(V(I(v),3)>=5&&V(I(v),3)<=9?.3:.38))return 'passou por dentro do motorista: '+junto.toFixed(2)+' m';
    if(dentro!==${saem})return dentro?'entrou com a porta presa':'não ficou com o carro, a pé '+T.n(7)+', dono '+V(I(v),4)+', rapidez '+V(I(v),5).toFixed(1);return ''})()`).catch(String);
  console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++;
}
await b.close(); process.exit(ruins ? 1 : 0);
