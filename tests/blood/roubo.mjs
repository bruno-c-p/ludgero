import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game');
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const CENAS = [
  ['solto', '', 1], ['andando', 'if(!q)T.e.jogo_empurra(j,I(v),3.4)', 1],
  ['batido na porta da esquerda', 'if(!q)T.e.jogo_encosta(j,I(v),I(a),1)', 1], ['preso dos dois lados', 'T.e.jogo_empurra(j,I(v),0);T.e.jogo_encosta(j,I(v),I(a),1);T.e.jogo_encosta(j,I(v),I(b),-1)', 0],
];
const SEM_CAMINHO = 'nenhum dos carros tinha caminho até a porta';
const VEZES = +(process.argv[2] || 2);
// Each press goes only to the target: the player slides off its bumper, and a car waiting ahead can become the nearest one, whose driver would come out instead.
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } });
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`);
let ruins = 0;
for (const [nome, prepara, saem] of Array.from({ length: VEZES }, () => CENAS).flat()) {
  let r; for (let t = 0; t < 5 && (!t || r === SEM_CAMINHO); t++) r = await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(100);const T=window.T,j=T.jogo,V=(i,k)=>T.e.jogo_veiculo(j,i,k),G=(i,k)=>T.e.jogo_alguem(j,i,k);window.PARADO=1;const SEM=window.SEM||=new Set(),aviso=document.getElementById('toast');
    for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    await T.pronto();T.e.jogo_estado(j,1);
    const I=n=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.id)===n)return i;throw 'sumiu o carro '+n};
    const ids=()=>Array.from({length:T.n(T.GAME.personCount)},(_,i)=>G(i,T.PERSON.id));
    const passa=async n=>{for(let i=0;i<n;i++){T.e.jogo_perdoa(j);T.quadro(1/60);if(i%20===0)await dorme(1)}};
    if(T.n(T.GAME.onFoot)===0){T.e.jogo_empurra(j,Array.from({length:T.n(T.GAME.vehicleCount)},(_,i)=>i).find(i=>V(i,T.VEHICLE.driver)===1),0);T.e.jogo_carro(j);await passa(150)}
    let v=0,a=0,b=0;const lugares=[[60,-85],[-42,-140],[41,-28],[200,-60]],para=()=>T.e.jogo_vai(j,V(I(v),T.VEHICLE.x)+1.9*Math.sin(V(I(v),T.VEHICLE.heading)+.4),V(I(v),T.VEHICLE.z)+1.9*Math.cos(V(I(v),T.VEHICLE.heading)+.4),0,15);
    acha:for(let t=0;t<120;t++){const [x,z]=lugares[t%4];if(t%5===0)T.e.jogo_vai(j,x,z,0,15);await passa(60);
      const l=[];for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.driver)===2&&V(i,T.VEHICLE.model)<12&&V(i,T.VEHICLE.id)>0&&!SEM.has(V(i,T.VEHICLE.id))&&Math.hypot(V(i,T.VEHICLE.x)-T.n(T.GAME.x),V(i,T.VEHICLE.z)-T.n(T.GAME.z))<60)l.push(V(i,T.VEHICLE.id));
      for(const n of l){try{v=n;para();T.e.jogo_empurra(j,I(v),0);await passa(3);const o=[];for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.id)>0&&V(i,T.VEHICLE.model)<4&&V(i,T.VEHICLE.driver)===0)o.push(V(i,T.VEHICLE.id));[a,b]=o;para();if(b&&V(I(v),T.VEHICLE.driverBody)>=0&&V(I(v),T.VEHICLE.driver)===2){const q=0;${prepara};if(T.n(T.GAME.nearVehicle)===I(v)&&T.n(T.GAME.fallen)<=0&&(V(I(v),T.VEHICLE.openDoorSide)!==0)===${saem > 0})break acha}}catch(e){}}v=0}
    if(!v)return 'não achou carro com motorista';
    const quem=()=>{for(let i=0;i<T.n(T.GAME.personCount);i++)if(novos.length&&G(i,T.PERSON.id)===novos[0][2])return i;return -1};let voo=0,junto=9,ax=T.n(T.GAME.x),az=T.n(T.GAME.z);let prim=1;const mede=async n=>{for(let i=0;i<n&&T.n(T.GAME.onFoot)!==0;i++){await passa(1);const x=T.n(T.GAME.x),z=T.n(T.GAME.z);if(T.n(T.GAME.onFoot)===0)break;if(prim){prim=0;ax=x;az=z}voo=Math.max(voo,Math.hypot(x-ax,z-az)*60);ax=x;az=z;const k=quem();if(k>=0)junto=Math.min(junto,Math.hypot(G(k,T.PERSON.x)-x,G(k,T.PERSON.z)-z))}};
    if(aviso)aviso.textContent='';const av=V(I(v),T.VEHICLE.driverBody),camisa=Math.fround(V(I(v),T.VEHICLE.driverShirt)),novos=[];
    for(let q=0;q<12;q++){${prepara};if(!q&&T.n(T.GAME.nearVehicle)!==I(v))return 'o teste pôs outro carro mais perto';const antes=new Set(ids());if(T.n(T.GAME.onFoot)!==0&&T.n(T.GAME.nearVehicle)===I(v))T.e.jogo_carro(j);for(const i of ids().filter(i=>!antes.has(i))){const k=ids().indexOf(i);novos.push([G(k,T.PERSON.body),Math.fround(G(k,T.PERSON.shirt)),i])}await mede(3);
      if(${saem}&&!novos.length&&/chegar na porta/.test(aviso?.textContent||'')){SEM.add(v);return '${SEM_CAMINHO}'}}
    await mede(${saem ? 480 : 60});const dentro=V(I(v),T.VEHICLE.driver)===1?1:0;
    if(novos.length!==${saem})return 'saíram '+novos.length+' em vez de ${saem}, a pé '+T.n(T.GAME.onFoot)+', dirige '+dentro+', porta '+V(I(v),T.VEHICLE.openDoorSide);
    if(${saem}&&(novos[0][0]!==av||novos[0][1]!==camisa))return 'saiu outra pessoa: '+novos[0]+' em vez de '+[av,camisa];
    if(${saem}&&voo>5.5)return 'o boneco voou a '+voo.toFixed(1)+' m/s';if(${saem}&&junto<(V(I(v),T.VEHICLE.model)>=5&&V(I(v),T.VEHICLE.model)<=9?.3:.38))return 'passou por dentro do motorista: '+junto.toFixed(2)+' m';
    if(dentro!==${saem})return dentro?'entrou com a porta presa':'não ficou com o carro, a pé '+T.n(T.GAME.onFoot)+', dono '+V(I(v),T.VEHICLE.driver)+', rapidez '+V(I(v),T.VEHICLE.speed).toFixed(1);return ''})()`).catch(String);
  console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++;
}
await b.close(); process.exit(ruins ? 1 : 0);
