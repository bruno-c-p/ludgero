// Imita um Android de placa limitada e confere que o jogo abre e pinta. Uso: node tests/blood/android.mjs [pasta para as fotos]
// 1. A placa Mali recusa tabela escrita dentro do programa (game/blood/tabelas.js): nenhum programa pode chegar nela com uma. Aqui a placa aceita, por isso o texto é que é conferido.
// 2. Sem EXT_color_buffer_float a cena tem que ser pintada em outro formato (game/blood/aparelho.js), e a praça tem que sair igual à do celular comum.
// 3. Placa que o sistema desliga: a página avisa e abre de novo sozinha.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = path.resolve(import.meta.dirname, '../../game'), FOTOS = process.argv[2], M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const TABELA = /\b(?:float|uint|u?vec[234]|mat[234])\s*\[\d*\]\s*\(/;

async function abre(nome, android) {
  const c = await b.newContext({ viewport: { width: 480, height: 216 }, hasTouch: true, isMobile: true, ...android ? { userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' } : { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0' } }), p = await c.newPage();
  p.on('pageerror', e => confere(false, nome + ': erro na página', String(e).slice(0, 300)));
  await p.addInitScript(android => {
    const P = WebGL2RenderingContext.prototype, pede = P.getExtension, texto = P.shaderSource; window.TEXTOS = [];
    if (android) P.getExtension = function (n) { return n === 'EXT_color_buffer_float' || n === 'OES_texture_float_linear' ? null : pede.call(this, n); };
    P.shaderSource = function (h, t) { TEXTOS.push(t); return texto.call(this, h, t); };
    let semente = 7; Math.random = () => (semente = semente * 16807 % 2147483647) / 2147483647;
  }, android);
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&escala=.5`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 });
  // abre sem pintar, que aqui é lento, e pinta só os últimos quadros. Quantos quadros a abertura leva depende da máquina, e com eles andam a hora e a câmera:
  // antes da foto as duas páginas vão para o mesmo lugar, na mesma hora, e esperam o lugar ficar pronto: antes disso o jogo não pinta e a foto sai preta
  const foto = await p.evaluate(`(async()=>{const G=T.gl,md=G.getExtension('WEBGL_multi_draw'),fim=Date.now()+100000;let pinta=0;
    for(const k of ['drawElementsInstanced','drawElements']){const v=G[k].bind(G);G[k]=(...a)=>{if(pinta)v(...a)}}if(md){const v=md.multiDrawElementsWEBGL.bind(md);md.multiDrawElementsWEBGL=(...a)=>{if(pinta)v(...a)}}
    const espera=async()=>{while(T.n(0)!==1||T.n(9)!==3||T.n(10)!==0&&Date.now()<fim-40000){if(Date.now()>fim)return false;T.quadro(.05);await new Promise(r=>setTimeout(r,10))}return true},vai=()=>T.e.jogo_vai(T.jogo,20,-20,0,12);
    if(!await espera())return null;T.e.jogo_estado(T.jogo,1);vai();if(!await espera())return null;vai();while(T.n(0)!==1){if(Date.now()>fim)return null;T.quadro(.001);await new Promise(r=>setTimeout(r,10))}while(G.getError());pinta=1;for(let i=0;i<3;i++)T.quadro(.001);const erro=G.getError(),w=G.drawingBufferWidth,h=G.drawingBufferHeight,v=new Uint8Array(w*h*4);T.quadro(.001);G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,v);pinta=0;
    const N=12,q=Array(N*N*3).fill(0),n=Array(N*N).fill(0);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*N/h|0)*N+(x*N/w|0);n[k]++;for(let c=0;c<3;c++)q[k*3+c]+=v[(y*w+x)*4+c]}
    return{q:q.map((x,i)=>x/n[i/3|0]),erro,placa:PLACA(),programas:TEXTOS.length}})()`);
  confere(foto && foto.erro === 0, nome + ': abre e pinta sem erro da placa', foto ? `erro ${foto.erro} · ${foto.placa}` : 'não abriu'); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `android-${nome}.png`), timeout: 60000 });
  return { p, foto };
}
const [comum, fraco] = await Promise.all([abre('comum', false), abre('limitado', true)]);
if (comum.foto && fraco.foto) {
  confere(/RGBA16F/.test(fraco.foto.placa) && /R11F/.test(comum.foto.placa), 'troca o formato da cor só onde falta'); confere(/nenhum desenho recusado/.test(fraco.foto.placa), 'nenhum programa recusado');
  const media = fraco.foto.q.reduce((a, x) => a + x, 0) / fraco.foto.q.length, dif = fraco.foto.q.reduce((a, x, i) => a + Math.abs(x - comum.foto.q[i]), 0) / fraco.foto.q.length;
  confere(media > 40 && dif < 4, 'a praça sai igual', `claro ${media.toFixed(1)}, diferença média ${dif.toFixed(2)} de 255`);
}
// os textos da compressão (aperta.js) para placa de computador também estão aqui, porque esta placa aceita BC7; no Android eles não são usados
const presos = (await fraco.p.evaluate('TEXTOS')).filter(t => TABELA.test(t) && !/uvec4 sete\(/.test(t)).map(t => TABELA.exec(t)[0] + ' em ' + t.slice(TABELA.exec(t).index - 40, TABELA.exec(t).index + 40).replace(/\n/g, ' '));
confere(!presos.length, 'nenhuma tabela dentro dos programas', presos.slice(0, 3).join(' | '));
await fraco.p.evaluate(() => { window.VELHA = 1; T.gl.getExtension('WEBGL_lose_context').loseContext(); });
const voltou = await fraco.p.waitForFunction('!window.VELHA', null, { timeout: 15000, polling: 200 }).then(() => true, () => false); confere(voltou, 'abre de novo quando a placa é desligada');
if (voltou) confere(await fraco.p.waitForFunction(`JSON.parse(localStorage.gtasl_opt||'{}').q===0`, null, { timeout: 15000, polling: 200 }).then(() => true, () => false), 'volta no gráfico leve'); // a página nova escolhe o gráfico só depois de baixar os programas
await b.close(); process.exit(ruins ? 1 : 0);
