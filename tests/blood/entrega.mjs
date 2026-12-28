// Entrega de motoboy: em cada restaurante pega um pedido, vai até o cliente e recebe; depois devolve um, deixa outro esfriar, entrega um de cima da moto,
// tenta ir direto pelo mapa, chega com o drone no ar e atropela um cliente.
// Uso: node tests/blood/entrega.mjs. Sai com erro se um restaurante não der pedido, se o cliente ficar dentro de parede ou sem caminho, se ele não
// aparecer ou se o dinheiro não bater.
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
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } }), erros = [];
p.on('pageerror', x => erros.push(String(x)));
await p.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo`);
const PREPARA = `(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(100);const T=window.T,j=T.jogo;window.PARADO=1;
  for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
  while(T.n(0)!==1){T.quadro(.05);await dorme(20)}T.e.jogo_estado(j,1);T.quadro(.02);T.quadro(.02);
  window.passa=async(n,dt=1/60)=>{for(let i=0;i<n;i++){T.e.jogo_perdoa(j);T.quadro(dt);if(i%20===0)await dorme(1)}};
  window.E=async(c=200)=>{T.e.jogo_tecla(j,17,1);T.e.jogo_tecla(j,17,0);await passa(3);T.e.jogo_escolhe(j,c)};
  // em lugar novo as ruas são montadas antes de a tela voltar
  window.vai=async(x,z)=>{T.e.jogo_vai(j,x,z,0,15);for(let i=0;i<3000;i++){T.quadro(.001);if(T.n(0)===1)break;await dorme(4)}};
  // chega pela frente do cliente, que olha para a rua: dos lados pode haver muro, e em cima dele não se entrega; mais longe já é a pista, com carro
  window.chega=async(cx,cz,d=.9)=>{const A=(i,k)=>T.e.jogo_alguem(j,i,k);await vai(cx+20,cz);await passa(40);let a=null;for(let i=0;i<T.n(18);i++)if(A(i,5)===8)a=A(i,3);if(a===null)return false;await vai(cx+Math.sin(a)*d,cz+Math.cos(a)*d);return true};
  window.tela=()=>({ped:document.getElementById('ped').classList.contains('on'),lista:document.getElementById('opcoes').textContent});
  window.LOJAS=T.lojas.filter(l=>l.ramo===2).map(l=>[l.x,l.z,l.nome])})()`;
await p.evaluate(PREPARA);
// o jogo sorteia entre 250 e 900 m no meio da rua, e o cliente fica na calçada: por isso a folga de 15 m
let ruins = 0; const diz = (nome, r) => { console.log(r ? 'RUIM' : 'ok', nome, r); if (r) ruins++; };
const n = await p.evaluate('LOJAS.length'); if (n < 10) diz('restaurantes no mapa', `só ${n}`);
for (let i = 0; i < n; i++) diz(await p.evaluate(`LOJAS[${i}][2]`), await p.evaluate(`(async()=>{const [x,z]=LOJAS[${i}];await vai(x,z);await passa(30);
  if(Math.hypot(T.n(3)-x,T.n(4)-z)>1.5)return 'o ponto fica dentro de alguma coisa: '+[T.n(3)-x,T.n(4)-z].map(v=>v.toFixed(1));
  const antes=T.n(66);await E();if(!/entrega/.test(tela().lista))return 'não está no balcão: '+tela().lista;await passa(4);if(!T.n(60))return 'não deu pedido';if(!tela().ped)return 'sem cartão na tela';
  const cx=T.n(61),cz=T.n(62),d=Math.hypot(cx-x,cz-z);if(d<235||d>915)return 'cliente a '+d.toFixed(0)+' m';if(T.n(33)<3)return 'sem caminho';
  if(T.n(63)<40)return 'prazo de '+T.n(63).toFixed(0)+' s';
  if(!Array.from({length:T.n(14)},(_,i)=>i).some(i=>T.e.jogo_veiculo(T.jogo,i,4)===0&&Math.hypot(T.e.jogo_veiculo(T.jogo,i,0)-x,T.e.jogo_veiculo(T.jogo,i,1)-z)<40))return 'sem moto por perto';
  await vai(cx+20,cz);await passa(60);if(!T.n(68))return 'o cliente não apareceu';if(!T.n(60))return 'entregou de longe';
  let c=-1;for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(T.jogo,i,5)===8)c=i;if(c<0)return 'ninguém espera';const a=Math.hypot(T.e.jogo_alguem(T.jogo,c,0)-cx,T.e.jogo_alguem(T.jogo,c,1)-cz);if(a>1)return 'o cliente está a '+a.toFixed(1)+' m do lugar';
  const cara=T.e.jogo_alguem(T.jogo,c,3);await vai(cx+Math.sin(cara)*.9,cz+Math.cos(cara)*.9);await passa(40);if(T.n(60))return 'não entregou a '+T.n(69).toFixed(1)+' m';const v=T.n(66)-antes;if(v<9||v>60)return 'pagou '+v;if(tela().ped)return 'o cartão ficou na tela';return ''})()`).catch(String));
diz('devolver', await p.evaluate(`(async()=>{const [x,z]=LOJAS[0],g=T.n(66);await vai(x,z);await passa(20);await E();await passa(4);if(!T.n(60))return 'não pegou';await E(201);await passa(4);return T.n(60)?'não devolveu':T.n(66)!==g?'pagou':T.n(67)?'manteve a sequência':T.n(33)?'ficou o caminho':''})()`).catch(String));
diz('atraso', await p.evaluate(`(async()=>{const [x,z]=LOJAS[0],g=T.n(66);await vai(x,z);await passa(20);await E();await passa(4);if(!T.n(60))return 'não pegou';
  const cx=T.n(61),cz=T.n(62);for(let i=0;T.n(63)>0&&i<9000;i++){T.e.jogo_perdoa(T.jogo);T.e.jogo_simula(T.jogo,.05);if(i%50===0)await new Promise(r=>setTimeout(r,1))}
  if(!await chega(cx,cz))return 'ninguém espera';await passa(60);if(T.n(60))return 'não entregou';const v=T.n(66)-g;if(v<8||v>28)return 'pagou '+v;if(T.n(67))return 'contou como no prazo';
  await vai(x,z);await passa(20);await E();await passa(4);for(let i=0;T.n(60)&&i<9000;i++){T.e.jogo_perdoa(T.jogo);T.e.jogo_simula(T.jogo,.05);if(i%50===0)await new Promise(r=>setTimeout(r,1))}
  return T.n(60)?'o cliente esperou para sempre':T.n(66)-g!==v?'pagou o cancelado':''})()`).catch(String));
diz('de cima da moto', await p.evaluate(`(async()=>{const V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k),[x,z]=LOJAS[0];await vai(x,z);await passa(20);await E();await passa(4);if(!T.n(60))return 'não pegou';const cx=T.n(61),cz=T.n(62),g=T.n(66);
  await vai(cx+20,cz);await passa(60);let c=-1;for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(T.jogo,i,5)===8)c=i;if(c<0)return 'ninguém espera';
  // a moto fica na calçada a 4 m do cliente e quem joga chega nela pelo lado de lá
  const a=T.e.jogo_alguem(T.jogo,c,3)+Math.PI/2;for(const s of [1,-1]){const ux=Math.sin(a)*s,uz=Math.cos(a)*s;T.e.jogo_vai(T.jogo,cx+ux*10,cz+uz*10,Math.atan2(-ux,-uz),15);T.quadro(.001);if(!T.e.jogo_surge(T.jogo,13))return 'sem moto';
    let m=T.n(14)-1;T.e.jogo_vai(T.jogo,V(m,0)+ux*1.6,V(m,1)+uz*1.6,Math.atan2(-ux,-uz),15);await passa(3);T.e.jogo_carro(T.jogo);
    for(let i=0;i<240&&T.n(60);i++)await passa(1);if(T.n(60))continue;return T.n(7)!==0?'entregou a pé':T.n(66)<=g?'não pagou':''}
  return 'não entregou: a pé '+T.n(7)+', a '+T.n(69).toFixed(1)+' m'})()`).catch(String));
// marcar o cliente no mapa e pedir para ir direto não anda nem paga; sem pedido, continua valendo
diz('ir direto', await p.evaluate(`(async()=>{const [x,z]=LOJAS[0],j=T.jogo,g=T.n(66);await vai(x,z);await passa(20);await E();await passa(4);if(!T.n(60))return 'não pegou';
  const cx=T.n(61),cz=T.n(62);T.e.jogo_destino(j,cx,cz,1);T.e.jogo_ir(j);await passa(400);if(Math.hypot(T.n(3)-x,T.n(4)-z)>3)return 'foi direto com o pedido na mão';if(!T.n(60)||T.n(66)!==g)return 'pagou';if(T.n(33)<3)return 'perdeu o caminho';
  await E(201);await passa(4);T.e.jogo_destino(j,cx,cz,1);T.e.jogo_ir(j);for(let i=0;i<3000;i++){T.quadro(.001);if(T.n(0)===1)break;await new Promise(r=>setTimeout(r,4))}return Math.hypot(T.n(3)-cx,T.n(4)-cz)>8?'sem pedido não foi':''})()`).catch(String));
// com o drone no ar quem joga não está com a mão livre: entrega quando ele volta. A 6 m do cliente já é a pista: carro que derruba quem joga não deixa o drone subir, e aí tenta de novo
diz('com o drone no ar', await p.evaluate(`(async()=>{const [x,z]=LOJAS[0],j=T.jogo,toca=()=>{T.e.jogo_tecla(j,14,1);T.e.jogo_tecla(j,14,0)};await vai(x,z);await passa(20);await E();await passa(4);if(!T.n(60))return 'não pegou';
  const cx=T.n(61),cz=T.n(62),g=T.n(66);await vai(cx+20,cz);await passa(60);let c=-1;for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(j,i,5)===8)c=i;if(c<0)return 'ninguém espera';const a=T.e.jogo_alguem(j,c,3);
  for(let k=0;k<4&&document.body.dataset.m45!=='voo';k++){await vai(cx+Math.sin(a)*6,cz+Math.cos(a)*6);toca();await passa(240)}if(document.body.dataset.m45!=='voo')return 'o drone não subiu: '+document.body.dataset.m45;
  T.e.jogo_vai(j,cx+Math.sin(a)*2,cz+Math.cos(a)*2,a,15);await passa(120);if(!T.n(60))return 'entregou com o drone no ar';if(document.body.dataset.m45!=='voo')return 'o drone voltou sozinho';
  toca();for(let i=0;i<40&&T.n(60);i++)await passa(30);return T.n(60)?'não entregou com o drone guardado':T.n(66)<=g?'não pagou':''})()`).catch(String));
// atropelado, o cliente não paga, nem com quem joga parado do lado
// se o trânsito derruba quem joga bem na hora, a cena não prova nada: devolve o pedido e repete
let atropelado; for (let n = 0; n < 4 && (!n || atropelado === 'o carro derrubou quem joga'); n++) atropelado = await p.evaluate(`(async()=>{const V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k),[x,z]=LOJAS[0],j=T.jogo;for(let i=0;i<400&&T.n(49)>0;i++)await passa(1);await vai(x,z);await passa(20);if(T.n(60)){await E(201);await passa(4)}await E();await passa(4);if(!T.n(60))return 'não pegou';
  const cx=T.n(61),cz=T.n(62),g=T.n(66);await vai(cx+20,cz);await passa(60);let c=-1;for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(j,i,5)===8)c=i;if(c<0)return 'ninguém espera';const yaw=T.e.jogo_alguem(j,c,3);
  // de um lado pode haver muro e o carro nem chega nele: tenta dos dois lados e da rua, cada vez mais de perto, com quem joga longe
  const quem=T.e.jogo_alguem(j,c,11),caido=()=>{for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(j,i,11)===quem)return T.e.jogo_alguem(j,i,5)===4;return true};let bateu=false,lx=0,lz=0,para=()=>{};
  for(const d of [6,4.5,3.5])for(const s of [.5,-.5,1]){if(bateu)break;const a=yaw+s*Math.PI,ux=Math.sin(a),uz=Math.cos(a),y=a-1.57;T.e.jogo_vai(j,cx-ux*d-Math.sin(y)*6,cz-uz*d-Math.cos(y)*6,y,15);T.quadro(.001);if(!T.e.jogo_surge(j,0))continue;
    // a posição na lista muda quando algum carro some: o que apareceu agora é o mais perto de onde ele estava
    lx=cx+uz*2;lz=cz-ux*2;let mx=V(T.n(14)-1,0),mz=V(T.n(14)-1,1);const anda=v=>{let k=0,h=9;for(let n=0;n<T.n(14);n++){const l=Math.hypot(V(n,0)-mx,V(n,1)-mz);if(l<h){h=l;k=n}}if(h<2){mx=V(k,0);mz=V(k,1);if(v>=0)T.e.jogo_empurra(j,k,v)}};para=()=>anda(0);T.e.jogo_vai(j,cx+20,cz,y,15);
    for(let i=0;i<50&&!bateu;i++){anda(i<25?24:-1);await passa(1);bateu=caido()}}
  if(!bateu)return 'o carro não alcançou o cliente';if(T.n(66)!==g)return 'pagou sem ninguém do lado';
  // chega do lado dele na mesma hora em que ele cai, com o carro parado para não derrubar quem joga também
  para();T.e.jogo_vai(j,lx,lz,0,15);for(let i=0;i<90&&caido();i++){para();await passa(1);if(T.n(49)>0&&i<30)return 'o carro derrubou quem joga';if(T.n(66)!==g)return 'pagou caído'}
  // quem sobrevive levanta e continua esperando o pedido
  return T.n(60)?'':T.n(67)?'manteve a sequência':T.n(68)?'ainda espera':''})()`).catch(String);
diz('cliente atropelado', atropelado);
// no celular, pelo botão do mapa: com pedido e sem ponto marcado o mapa fecha e vem o recado; com o drone no ar os números dele não caem em cima do cartão
const q = await (await b.newContext({ viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true })).newPage(); q.on('pageerror', x => erros.push(String(x)));
await q.goto(`http://127.0.0.1:${srv.address().port}/blood/?teste&mudo&toque`); await q.evaluate(PREPARA);
await q.locator('#tela').tap({ position: { x: 380, y: 150 }, force: true }); await q.waitForTimeout(500);
diz('Ir pra lá sem ponto marcado', await q.evaluate(`(async()=>{const [x,z]=LOJAS[0];await vai(x,z);await passa(30);await E();await passa(30);if(!T.n(60))return 'não pegou';const ve=()=>document.getElementById('mapat').getBoundingClientRect().width>0;document.getElementById('mm').click();for(let i=0;i<100&&!ve();i++)await new Promise(r=>setTimeout(r,50));if(!ve())return 'o mapa não abriu';
  document.getElementById('mapat').firstChild.click();await passa(20);if(ve())return 'o mapa ficou aberto';const t=document.getElementById('toast');return /pela rua/.test(t.textContent)?'':'recado: '+t.textContent})()`).catch(String));
diz('drone e cartão no celular', await q.evaluate(`(async()=>{T.e.jogo_tecla(T.jogo,14,1);T.e.jogo_tecla(T.jogo,14,0);await passa(240);const n=document.querySelector('#dr .n').getBoundingClientRect(),c=document.getElementById('ped').getBoundingClientRect();
  if(!n.width||!c.width)return 'falta um dos dois na tela: '+[n.width,c.width];return n.left<c.right&&n.right>c.left&&n.top<c.bottom&&n.bottom>c.top?'um em cima do outro':n.right>innerWidth-90?'chega na pausa':''})()`).catch(String));
// o quadro das repetições da academia não pode ficar embaixo do cartão
const livre = `window.livre=id=>{const e=document.querySelector(id),n=e.getBoundingClientRect(),p=document.getElementById('ped'),c=p.getBoundingClientRect(),ve=getComputedStyle(p).visibility==='visible';if(!n.width||+getComputedStyle(e).opacity<.9)return id+' não apareceu';return ve&&n.left<c.right&&n.right>c.left&&n.top<c.bottom&&n.bottom>c.top?'um em cima do outro':n.right>innerWidth?'sai da tela':''}`;
await q.evaluate(livre); await q.evaluate(`(async()=>{for(const v of [1,0])T.e.jogo_tecla(T.jogo,14,v);for(let i=0;i<20&&document.body.dataset.m45==='voo';i++)await passa(30)})()`);
diz('repetições e cartão no celular', await q.evaluate(`(async()=>{T.e.jogo_treina(T.jogo,1);for(let i=0;i<3000&&T.n(0)!==1;i++){T.quadro(.001);await new Promise(r=>setTimeout(r,4))}await passa(120);await new Promise(r=>setTimeout(r,500));return T.n(60)?livre('#treino'):'perdeu o pedido'})()`).catch(String));
if (process.env.FOTO) await q.screenshot({ path: process.env.FOTO });
if (erros.length) diz('página', erros.join(' | '));
await b.close(); process.exit(ruins ? 1 : 0);
