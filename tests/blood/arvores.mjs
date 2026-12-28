// A malha leve do celular (jogo_peso) não pode tirar árvore, arbusto nem peça de perto: o programa da árvore cruza a malha fina e a média
// entre 18 e 24 m, e quando a troca foi para 12 m as árvores entre 12 e 24 m sumiram inteiras, com a sombra no chão.
// Na mesma página e no mesmo instante, pinta com peso 1, 2 e 4 e compara: de perto a tela tem que ficar quase igual.
// No fim repete o erro de propósito, para provar que a conta enxerga árvore sumindo.
// Uso: node tests/blood/arvores.mjs [pasta para as fotos] [--pintura=inteira ou curta; sem nada, as duas]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = path.resolve(import.meta.dirname, '../../game'), FOTOS = process.argv.slice(2).find(a => !a.startsWith('--')), PINTURA = process.argv.find(a => a.startsWith('--pintura='))?.slice(10), M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!f.startsWith(R) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => s.on('listening', r));
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// praça com árvores entre 12 e 24 m, canteiro do posto e avenida: x, z, para onde olha
const LUGARES = [['praça', -30, -20, 2.6], ['posto', 150, -260, 0], ['avenida', 29.5, -70.3, -2.29]];
for (const fraco of { inteira: [0], curta: [1] }[PINTURA] ?? [0, 1]) {
  const c = await b.newContext({ viewport: { width: 640, height: 296 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }), p = await c.newPage();
  p.on('pageerror', e => confere(false, 'erro na página', String(e).slice(0, 300)));
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&fraco=${fraco}`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 });
  const abriu = await p.evaluate(`(async()=>{const G=T.gl,md=G.getExtension('WEBGL_multi_draw');window.pinta=0;
    window.errado=0;{const v=G.uniform4fv.bind(G);G.uniform4fv=(l,a,o,n)=>{if(errado&&n>=264){const g=a[o+262];a[o+262]=24;v(l,a,o,n);a[o+262]=g}else v(l,a,o,n)}}
    for(const k of ['drawElementsInstanced','drawElements']){const v=G[k].bind(G);G[k]=(...a)=>{if(pinta)v(...a)}}if(md){const v=md.multiDrawElementsWEBGL.bind(md);md.multiDrawElementsWEBGL=(...a)=>{if(pinta)v(...a)}}
    window.espera=async()=>{const fim=Date.now()+100000;let g=0;while(T.n(0)!==1||T.n(10)!==0){if(T.n(0)===1){g||=Date.now()+12000;if(Date.now()>g)return true}if(Date.now()>fim)return false;T.quadro(.05);await new Promise(r=>setTimeout(r,5))}return true};
    await T.pronto();const r=await espera();T.e.jogo_estado(T.jogo,1);return r&&typeof T.e.jogo_peso==='function'})()`);
  confere(abriu, `abre${fraco ? ' com a pintura curta' : ''} e tem a chave da malha leve`); if (!abriu) { await c.close(); continue; }
  for (const [nome, x, z, olha] of LUGARES) {
    const r = await p.evaluate(`(async()=>{const G=T.gl,vai=()=>{T.e.jogo_tempo(T.jogo,0,15);T.e.jogo_vai(T.jogo,${x},${z},${olha},15)};vai();await espera();for(let i=0;i<60;i++){T.quadro(.02);if(i%8===0)await new Promise(r=>setTimeout(r,10))}vai();await espera();
      const w=G.drawingBufferWidth,h=G.drawingBufferHeight,fotos=[],urls=[];pinta=1;
      // a sombra guardada foi feita com a pintura desligada, vazia: mexer no sol e voltar faz o jogo refazer as três faixas, agora de verdade
      for(const hora of [15.2,15]){T.e.jogo_tempo(T.jogo,-1,hora);for(let i=0;i<8;i++)T.quadro(.0001)}
      const foto=()=>{for(let i=0;i<3;i++)T.quadro(.0001);const v=new Uint8Array(w*h*4);G.bindFramebuffer(G.FRAMEBUFFER,null);G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,v);fotos.push(v);urls.push(document.getElementById('tela').toDataURL('image/jpeg',.9))};
      for(const k of [1,2,4]){T.e.jogo_peso(T.jogo,k);foto()}
      // o erro de antes, de propósito: o programa cruzando a malha fina com a média nos 24 m com a troca mais perto
      errado=1;foto();errado=0;
      pinta=0;T.e.jogo_peso(T.jogo,2);const muda=v=>{let n=0;for(let i=0;i<w*h*4;i+=4)if(Math.abs(v[i]-fotos[0][i])+Math.abs(v[i+1]-fotos[0][i+1])+Math.abs(v[i+2]-fotos[0][i+2])>90)n++;return 100*n/(w*h)};
      // em quadradinhos de 8 pontos a folha trocada de lugar se desfaz na média, e a árvore que some continua aparecendo
      const B=8,bw=w/B|0,bh=h/B|0,media=v=>{const m=new Float32Array(bw*bh*3);for(let y=0;y<bh*B;y++)for(let x=0;x<bw*B;x++){const o=(y*w+x)*4,q=((y/B|0)*bw+(x/B|0))*3;m[q]+=v[o];m[q+1]+=v[o+1];m[q+2]+=v[o+2]}return m},m0=media(fotos[0]),
       blocos=v=>{const m=media(v);let n=0;for(let q=0;q<bw*bh*3;q+=3)if(Math.abs(m[q]-m0[q])+Math.abs(m[q+1]-m0[q+1])+Math.abs(m[q+2]-m0[q+2])>90*B*B)n++;return 100*n/(bw*bh)};
      return {dois:muda(fotos[1]),quatro:muda(fotos[2]),b2:blocos(fotos[1]),b4:blocos(fotos[2]),be:blocos(fotos[3]),pe:muda(fotos[3]),urls}})()`);
    if (FOTOS) r.urls.forEach((u, i) => fs.writeFileSync(path.join(FOTOS, `arvores-${fraco ? 'fraco-' : ''}${nome}-${['peso1', 'peso2', 'peso4', 'errado'][i]}.jpg`), Buffer.from(u.split(',')[1], 'base64')));
    // sumindo três árvores, a praça mudava em mais de 4% dos pontos; a malha simples sozinha muda bem menos de 1%
    confere(r.dois < 1.5, `${nome}${fraco ? ', pintura curta' : ''}: peso 2 não tira nada de perto`, `${r.dois.toFixed(2)}% dos pontos mudam`);
    // o peso 4 troca a folha de lugar (malha fina só até 9 m, retrato aos 56 m) e muda de 1 a 3% dos pontos sem tirar nada: vale o quadradinho.
    // Medido: até 0,22% dos quadradinhos; com a árvore sumindo, 2,4% na praça e 0,8% na avenida
    confere(r.b4 < 0.6, `${nome}${fraco ? ', pintura curta' : ''}: peso 4 não tira nada de perto`, `${r.b4.toFixed(2)}% dos quadradinhos mudam (${r.quatro.toFixed(2)}% dos pontos)`);
    if (nome === 'praça') confere(r.be > 1.2, `${nome}${fraco ? ', pintura curta' : ''}: o teste acusa a árvore que some`, `${r.be.toFixed(2)}% dos quadradinhos com o erro posto de propósito`);
  }
  await c.close();
}
await b.close(); s.close(); console.log(ruins ? `${ruins} RUINS` : 'tudo ok'); process.exit(ruins ? 1 : 0);
