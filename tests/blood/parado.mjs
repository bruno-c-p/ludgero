// Um carro vazio fica parado na frente de quem vem dirigindo. O trânsito tem que contornar ou esperar atrás, sem bater.
// Com --entrando, quem joga está entrando nesse carro: ninguém pode bater nem contornar, só esperar.
// Com --vem, há outro carro na pista por onde ele contornaria: tem que esperar atrás.
// Uso: node tests/blood/parado.mjs [quantas vezes] [--entrando] [--vem] [--ate=N]
// Sai com erro se houver batida, ou mais de N com --ate: os carros nascem em lugares sorteados, e mesmo na versão no ar 1 ou 2 em cada 100 encostam.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), RAIZ = path.resolve(process.env.RAIZ || new URL('../../game', import.meta.url).pathname);
const M = { html: 'text/html', js: 'text/javascript', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', css: 'text/css' }, VEZES = +(process.argv[2] || 24), ENTRANDO = process.argv.includes('--entrando'), VEM = process.argv.includes('--vem'), ATE = +(process.argv.find(a => a.startsWith('--ate='))?.slice(6) || 0);
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(RAIZ, u); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 500 } });
let ruins = 0; p.on('console', m => /CONTA/.test(m.text()) && process.env.VER && console.log(m.text())); p.on('pageerror', x => { ruins++; console.log('ERRO', String(x).slice(0, 300)); });
await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
const r = await p.evaluate(`(async()=>{window.PARADO=1;const j=T.jogo,V=(i,k)=>T.e.jogo_veiculo(j,i,k),dorme=t=>new Promise(r=>setTimeout(r,t));
  for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
  while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(j,1);
  for(let t=0;t<200&&!T.e.jogo_surge(j,0);t++){T.quadro(.03);await dorme(50)}window.C=[0,0,0,0,0];const acha=n=>{for(let i=0;i<T.n(14);i++)if(V(i,14)===n)return i;return -1},L=[],LUGAR=[[60,-85],[-42,-140],[200,-60],[41,-28]];
  for(let v=0,t=0;v<${VEZES}&&t<${VEZES}*12;t++){
    const [lx,lz]=LUGAR[(t/6|0)%4];if(T.n(7)===0){T.e.jogo_carro(j);for(let i=0;i<90;i++)T.quadro(.03)}if(t%6===0){T.e.jogo_vai(j,lx,lz,0,15);for(let i=0;i<30;i++){T.quadro(.05);await dorme(40)}for(let i=0;i<300;i++)T.quadro(.05)}else T.e.jogo_vai(j,lx,lz,0,15);for(let i=0;i<40+t*7%50;i++)T.quadro(.05);await dorme(20);
    // quem vem dirigindo, reto e sem ninguém na frente
    let q=-1;for(let i=0;i<T.n(14)&&q<0;i++){if(V(i,4)!==2||V(i,3)>60||V(i,5)<6.5||V(i,10)!==0)continue;const a=V(i,2),s=Math.sin(a),c=Math.cos(a);let ok=1;for(let k=0;k<T.n(14);k++)if(k!==i){const x=V(k,0)-V(i,0),z=V(k,1)-V(i,1),f=x*s+z*c,l=Math.abs(x*c-z*s);if(f>-8&&f<40&&l<2.6)ok=0}if(ok)q=i}
    C[0]++;if(q<0){window.D=(window.D||'')+'|'+[...Array(T.n(14)).keys()].filter(i=>V(i,4)===2).map(i=>V(i,5).toFixed(1));continue}C[1]++;const n=V(q,14),a=V(q,2),v1=V(q,5),D=Math.min(32,Math.max(19,8+v1*v1/10)),x=V(q,0)+Math.sin(a)*D,z=V(q,1)+Math.cos(a)*D,y=a-1.57;
    T.e.jogo_vai(j,x-Math.sin(y)*6,z-Math.cos(y)*6,y,15);if(!T.e.jogo_surge(j,0)){await dorme(300);C[2]++;continue}
    const u=V(T.n(14)-1,14),o=acha(u);if(o<0||acha(n)<0)continue;const l0=[V(o,0),V(o,1)];
    ${VEM ? "const X=x+Math.sin(a)*7+Math.cos(a)*2.9,Z=z+Math.cos(a)*7-Math.sin(a)*2.9,Y=a+1.57;T.e.jogo_vai(j,X-Math.sin(Y)*6,Z-Math.cos(Y)*6,Y,15);if(!T.e.jogo_surge(j,256))continue;const w0=V(T.n(14)-1,14);" : ''}
    ${ENTRANDO ? "T.e.jogo_vai(j,x+Math.cos(a)*1.9,z-Math.sin(a)*1.9,a,15);T.e.jogo_carro(j);" : ''}
    const v0=V(acha(n),5);let bateu=0,perto=99,chegou=0;for(let i=0;i<${ENTRANDO ? 55 : 220};i++){${VEM ? 'const h=acha(w0);if(h>=0)T.e.jogo_empurra(j,h,0);' : ''}T.quadro(.033);const e=acha(u),w=acha(n);if(e<0||w<0)break;bateu=Math.max(bateu,Math.hypot(V(e,0)-l0[0],V(e,1)-l0[1])>.02?V(e,5):0);const d=Math.hypot(V(e,0)-V(w,0),V(e,1)-V(w,1));perto=Math.min(perto,d)${ENTRANDO ? ';if(T.n(7)===0)break' : ''}}
    if(perto>9){C[3]++;C[4]=perto;continue}v++;L.push({v0:+v0.toFixed(1),bateu:+bateu.toFixed(1),perto:+perto.toFixed(1),derrubou:T.n(49)>0})}
  console.log('CONTA',C.join(),window.D);return L})()`);
for (const q of r) { const mau = q.bateu > .8 || q.derrubou; if (mau) ruins++; console.log(mau ? 'RUIM' : 'ok', `vinha a ${q.v0} m/s, chegou a ${q.perto} m do centro, empurrou a ${q.bateu} m/s${q.derrubou ? ' e derrubou quem joga' : ''}`); }
console.log(r.length ? `${r.filter(q => q.bateu > .8 || q.derrubou).length} batidas em ${r.length}` : 'NADA TESTADO'); await b.close(); process.exit(ruins > ATE || !r.length ? 1 : 0);
