// Dois jogadores na mesma sala: um abre a oficina, toca nos pontos do carro, rebaixa e troca as peças; o outro tem que ver o mesmo carro, e quem chega depois também.
// Confere ainda se o carro no mais baixo raspa andando, se a garagem guarda e traz, e se dá para voltar ao original.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/oficina.mjs
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), dorme = t => new Promise(r => setTimeout(r, t));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; }, sala = 'oficina-' + (1000 + Math.random() * 9000 | 0);
async function entra(n) {
  const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); p.pedidos = []; p.on('request', q => p.pedidos.push(q.url())); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
  await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    window.PARADO=1;window.dorme=t=>new Promise(r=>setTimeout(r,t));while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(T.jogo,1);window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.K=k=>T.e.jogo_kit_de(T.jogo,k);
    // o tempo do jogo anda junto com o do relógio, como na sala de verdade
    window.anda=async s=>{for(let i=0;i<s*30;i++){T.quadro(1/30);await dorme(33)}}})()`);
  await p.waitForSelector('#sln', { state: 'attached', timeout: 60000 }); await p.evaluate(`document.getElementById('sln').value='${n}';document.getElementById('slf').requestSubmit()`); await p.evaluate('anda(2)'); return p;
}
const a = await entra('Ana'), c = await entra('Beto'), junto = f => Promise.all([a, c].map(p => p.evaluate(f)));
// Ana entra no Fusca da praça, que na sala é o mesmo para todos
await a.evaluate(`(async()=>{let i=0;for(let k=0;k<T.n(14);k++)if(V(k,3)===2&&V(k,4)===0&&V(k,18)===0)i=k;T.e.jogo_vai(T.jogo,V(i,0)+1.4*Math.cos(V(i,2)),V(i,1)-1.4*Math.sin(V(i,2)),0,15);T.quadro(.03);T.e.jogo_carro(T.jogo)})()`); await junto('anda(5)');
confere(await a.evaluate('T.n(7)===0'), 'Ana dirige');
// na câmera de dentro, os retrovisores são preparados aos poucos: com todos no mesmo quadro o jogo parava
const vidros = await a.evaluate(`(async()=>{const G=T.gl,P=WebGL2RenderingContext.prototype,novos=new Set();let em=null,n=0;G.createFramebuffer=()=>{const f=P.createFramebuffer.call(G);novos.add(f);return f};G.bindFramebuffer=(t,f)=>{em=f;P.bindFramebuffer.call(G,t,f)};G.clear=m=>{if(novos.has(em))n++;P.clear.call(G,m)};
  const troca=()=>{T.e.jogo_tecla(T.jogo,16,1);T.e.jogo_tecla(T.jogo,16,0)};for(let i=0;i<3;i++)troca();let mais=0,total=0;for(let i=0;i<600&&total<24;i++){n=0;T.quadro(1/30);mais=Math.max(mais,n);total+=n;await dorme(33)}
  window.VIDROS=novos;for(const k of ['createFramebuffer','bindFramebuffer','clear'])delete G[k];troca();return {feitos:novos.size,mais,total}})()`);
confere(vidros.feitos >= 2 && vidros.mais === 1 && vidros.total >= 24, 'os retrovisores entram um por quadro', JSON.stringify(vidros));
const toca = async s => { await a.evaluate(`document.querySelector(${JSON.stringify(s)}).click()`); await a.evaluate('anda(.1)'); };
const baixou = () => a.pedidos.filter(u => /oficina\.(js|css)/.test(u)).length; confere(baixou() === 0, 'nada da oficina baixa antes de abrir');
await a.keyboard.press('Tab'); await a.evaluate(`(async()=>{for(let i=0;i<100&&!document.querySelector('.oft');i++)await anda(.1)})()`); confere(baixou() === 2, 'baixa ao abrir'); confere(await a.evaluate('K(5)===1&&!!document.querySelector(".oft")'), 'a tecla Tab abre a oficina');
const pontos = await a.evaluate(`[...document.querySelectorAll('.ofo')].map(b => { const r = b.getBoundingClientRect(); return b.hidden ? -1 : r.x + 22 > 0 && r.x + 22 < innerWidth && r.y + 22 > 0 && r.y + 22 < innerHeight ? 1 : 0; })`); confere(pontos.length === 8 && pontos.every(v => v === 1), 'os oito pontos estão em cima do carro, dentro da tela', pontos.join());
await toca('[data-parte=altura]'); await toca('[data-altura="-20"]'); await toca('[data-parte=rodas]'); await toca('[data-peca=roda][data-v="3"]'); await toca('[data-parte=neon]'); await toca('[data-neon]:nth-child(2)'); await toca('[data-parte=asa]'); await toca('[data-peca=asa][data-v="4"]'); await toca('[data-parte=som]'); await toca('[data-peca=som][data-v="2"]'); await toca('[data-parte=pintura]'); await toca('[data-cor]:nth-child(6)');
const kit = await a.evaluate('[K(1),K(2),K(3)]'), vao = await a.evaluate('K(6)'); confere(vao < .03, 'o assoalho fica rente ao chão', vao.toFixed(3) + ' m'); await junto('anda(1.5)');
confere(kit[0] >>> 29 === 4 && kit[1] >>> 29 === 2, 'aerofólio e som entram no kit'); const visto = p => p.evaluate(`(()=>{for(let i=0;i<T.n(14);i++)if(V(i,20)===${kit[0]}&&V(i,21)===${kit[1]}&&V(i,22)===${kit[2]})return true;return false})()`);
confere(kit[0] > 0 && await visto(c), 'Beto vê as peças e a cor', kit.join()); // Ana e Beto continuam jogando enquanto Caio carrega: com todos parados por uns 10 s a sala dorme, e o carro de quem dirige só volta quando o jogo dele anda
let entrou = false; const jogam = (async () => { while (!entrou) await junto('anda(.5)'); })(); const d = await entra('Caio'); await d.evaluate('anda(1)'); entrou = true; await jogam; confere(await visto(d), 'quem chega depois vê também');
await toca('[data-fecha]'); await a.evaluate("T.e.jogo_poe(T.jogo,60,-85,.6)"); const raspou = await a.evaluate('(async()=>{T.e.jogo_tecla(T.jogo,0,1);let m=0;for(let i=0;i<120;i++){T.quadro(1/60);m=Math.max(m,K(7));if(i%4===0)await dorme(5)}T.e.jogo_tecla(T.jogo,0,0);T.e.jogo_tecla(T.jogo,1,1);for(let i=0;i<200&&T.n(5)>1;i++)T.quadro(1/60);T.e.jogo_tecla(T.jogo,1,0);await anda(.5);return m})()'); confere(raspou > .02, 'raspa andando', raspou.toFixed(2));
confere(await a.evaluate('JSON.parse(localStorage.gtasl_garagem).length===1'), 'a garagem guarda'); const antes = await a.evaluate(`(()=>{let n=0;for(let i=0;i<T.n(14);i++)n+=V(i,20)===${kit[0]};return n})()`);
await a.evaluate('T.e.jogo_carro(T.jogo)'); await a.evaluate('anda(3)'); confere(await a.evaluate('T.n(7)===1'), 'Ana sai do carro'); await a.keyboard.press('Tab'); await a.evaluate('anda(.2)'); await toca('[data-traz]'); await a.evaluate('anda(1)');
confere(await a.evaluate(`(()=>{let n=0;for(let i=0;i<T.n(14);i++)n+=V(i,20)===${kit[0]};return n})()`) === antes + 1, 'a garagem traz');
await a.evaluate('T.e.jogo_carro(T.jogo)'); await a.evaluate('anda(4)'); await a.keyboard.press('Tab'); await a.evaluate('anda(.2)'); await toca('[data-original]'); confere(await a.evaluate('K(1)===0&&K(2)===0'), 'volta ao original'); await toca('[data-fecha]');
// peça de rua derrubada com a câmera dentro do carro: já no mesmo quadro o retrovisor a desenha, e o lugar dela tem que estar no buffer
const peca = await a.evaluate(`(async()=>{const G=T.gl,P=WebGL2RenderingContext.prototype,novos=VIDROS;let em=null,pinta=0,erros=0,quedas=0;G.createFramebuffer=()=>{const f=P.createFramebuffer.call(G);novos.add(f);return f};G.bindFramebuffer=(t,f)=>{em=f;P.bindFramebuffer.call(G,t,f)};
  // este navegador pinta com o buffer curto sem reclamar, e o do iPhone e do Mac recusa o desenho: a conta é feita aqui, com o tamanho de cada atributo, porque o terreno usa 16 bytes por cópia e a peça usa 32
  G.drawElementsInstanced=(...x)=>{if(!novos.has(em))return;pinta++;if(x[4]===1){const c=G.getParameter(G.ARRAY_BUFFER_BINDING);let ruim=0;for(const a of [6,7])if(G.getVertexAttrib(a,G.VERTEX_ATTRIB_ARRAY_ENABLED)){const o=G.getVertexAttribOffset(a,G.VERTEX_ATTRIB_ARRAY_POINTER)+4*G.getVertexAttrib(a,G.VERTEX_ATTRIB_ARRAY_SIZE);P.bindBuffer.call(G,G.ARRAY_BUFFER,G.getVertexAttrib(a,G.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));if(o>G.getBufferParameter(G.ARRAY_BUFFER,G.BUFFER_SIZE))ruim=1}erros+=ruim;P.bindBuffer.call(G,G.ARRAY_BUFFER,c)}};
  for(let i=0;i<3;i++){T.e.jogo_tecla(T.jogo,16,1);T.e.jogo_tecla(T.jogo,16,0)}
  let EU=0;for(let k=0,d=1e9;k<T.n(14);k++){const h=Math.hypot(V(k,0)-T.n(3),V(k,1)-T.n(4));if(h<d){d=h;EU=k}}for(let i=0;i<40;i++){T.quadro(1/30);await dorme(5)}
  // só vale a queda que cai num quadro em que o retrovisor é pintado, que é um sim e outro não, e com mais peças no ar do que antes
  let k=0;for(;k<120&&quedas<3;k++){for(let q=k*5%23+k%2;q>=0;q--)T.quadro(.001);const x=T.n(45),z=T.n(46),h=k%4*Math.PI/2;T.e.jogo_poe(T.jogo,x-Math.sin(h)*3.2,z-Math.cos(h)*3.2,h);
    for(let i=0;i<8;i++){const antes=T.n(44),pintou=pinta;T.e.jogo_perdoa(T.jogo);T.e.jogo_empurra(T.jogo,EU,11);T.quadro(1/30);if(T.n(44)>antes){if(pinta>pintou)quedas++;break}}await dorme(5)}
  return {pinta,quedas,erros,voltas:k,noAr:T.n(44)}})()`);
confere(peca.quedas >= 1 && peca.pinta > 0 && peca.erros === 0, 'peça derrubada aparece no retrovisor sem erro da placa', JSON.stringify(peca));
await b.close(); process.exit(ruins ? 1 : 0);
