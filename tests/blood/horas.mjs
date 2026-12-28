// Roda muitos minutos da versão em Blood em segundos, sem desenhar, para achar conta que estoura com o tempo e gente que aparece enterrada.
// Uso: node tests/blood/horas.mjs [quadros por cena, 12000]. Sai com erro se alguma cena parar.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url'
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../game'), N = +(process.argv[2] || 12000);
const TIPO = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' };
const CENAS = [
  ['parado na praça', 'T.e.jogo_vai(j,41,-28,1.4,15)', 1 / 60],
  ['gente que chega com o quadril no lugar', 'T.e.jogo_vai(j,36,-20,2.4,15)', 1 / 60, 'if(i%300===299)T.e.jogo_vai(j,i%600===299?200:36,-20,2.4,15);for(let q=0;q<T.n(18);q++){const h=T.e.jogo_alguem(j,q,14);if(h>-1&&h<.6)return "quadril a "+h.toFixed(2)+" m, quadro "+i}'],
  ['noite na Monsenhor', 'T.e.jogo_vai(j,60,-85,2,22)', .1],
  ['dirigindo', 'T.e.jogo_vai(j,T.n(11)+1.5,T.n(12),2,15);T.e.jogo_carro(j);T.e.jogo_tecla(j,0,1)', .05],
  ['aberto há 10 horas', 'T.e.jogo_vai(j,41,-28,1.4,15);T.e.jogo_idade(j,4294967000,36000)', .05],
];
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
for (const [nome, prepara, dt, olha = ''] of CENAS) {
  const erro = await p.evaluate(`(async()=>{const dorme=t=>new Promise(r=>setTimeout(r,t));while(!window.T?.jogo)await dorme(100);const T=window.T,j=T.jogo;window.PARADO=1;
    for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    while(T.n(9)!==3){T.quadro(.05);await dorme(20)}${prepara};let i=0;
    try{for(;i<${N};i++){T.quadro(${dt});${olha};if(i%20===0)await dorme(1)}}catch(e){return 'parou no quadro '+i+': '+e}return T.n(9)===3?'':'voltou para a abertura'})()`).catch(String);
  console.log(erro ? 'RUIM' : 'ok', nome, erro); if (erro) { ruins++; break; }
}
await b.close(); process.exit(ruins ? 1 : 0);
