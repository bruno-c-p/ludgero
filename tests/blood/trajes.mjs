import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = path.resolve(import.meta.dirname, '../../game'), FOTOS = process.argv[2], M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!f.startsWith(R) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
await new Promise(r => s.on('listening', r));
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const espia = () => { const f = window.fetch; window.baixando = window.pedidos = 0; window.fetch = (...a) => { baixando++; pedidos++; const r = f(...a); r.then(x => x.clone().blob()).catch(() => { }).finally(() => baixando--); return r; }; const P = WebGL2RenderingContext.prototype, ss = P.shaderSource, at = P.attachShader; P.shaderSource = function (s, t) { s.__src = t; return ss.call(this, s, t); }; P.attachShader = function (p, s) { (p.__s ||= []).push(s); (window.__progs ||= new Set()).add(p); return at.call(this, p, s); }; };
// Em par(), T.quadro(-1) pinta sem o tempo andar. A sombra guardada se refaz em quadro incerto, por isso jogo_sem_guarda; e o reflexo do céu leva 14 quadros (PASSOS_CEU), por isso 20 antes das fotos.
// T.pronto() não vê o que é pedido depois da abertura, e o detalhe de um carro só é pedido, a cada 12 quadros, quando ele está perto. No Android os programas da noite são montados um por vez. Por isso espera() quer 30 quadros seguidos sem pedido novo e sem nada baixando nem montando.
const NA_PAGINA = `(async()=>{const G=T.gl,md=G.getExtension('WEBGL_multi_draw');window.pinta=0;window.conta=null;window.dorme=t=>new Promise(r=>setTimeout(r,t));
  const limpa=t=>{const d=new Set(),p=[],o=[];for(const l of t.split('\\n')){const x=l.trim(),vale=p.every(a=>a.v);if(x.startsWith('#ifdef'))p.push({v:d.has(x.split(/\\s+/)[1])});else if(x.startsWith('#ifndef'))p.push({v:!d.has(x.split(/\\s+/)[1])});
    else if(x.startsWith('#if'))p.push({v:!!eval(x.slice(3).replace(/defined\\((\\w+)\\)/g,(_,n)=>d.has(n)))});else if(x.startsWith('#else'))p[p.length-1].v=!p[p.length-1].v;else if(x.startsWith('#endif'))p.pop();
    else if(!vale)continue;else if(x.startsWith('#define'))d.add(x.split(/[\\s(]+/)[1]);else if(x.startsWith('#undef'))d.delete(x.split(/\\s+/)[1]);else o.push(l.replace(/\\/\\/.*/,''))}return o.join('\\n')};
  // the game opens with the night versions and asks for the day ones when it is day; the car ones are the three that count
  await T.pronto();T.e.jogo_tempo(T.jogo,-1,15);const carro=p=>p.__s.some(s=>s.__src.includes('gomo=1.;')),deDia=()=>[...window.__progs].filter(p=>carro(p)&&!p.__s.some(s=>/^#define NOITE$/m.test(s.__src))).length;for(const fim=Date.now()+60000;deDia()<3&&Date.now()<fim;){T.quadro(.0005);await dorme(4)}await T.pronto();
  window.trajes=[];for(const p of window.__progs||[]){const t=p.__s.map(s=>s.__src),f=t.find(x=>x.includes('gomo=1.;'));if(!f){p.__t='outro';continue}
    p.__t=/^#define CACO$/m.test(f)?'completo':/^#define AMASSADO$/m.test(f)?'batido':'inteiro';trajes.push({t:p.__t,noite:/^#define NOITE$/m.test(f),ok:G.getProgramParameter(p,G.LINK_STATUS),descartes:(limpa(f).match(/\\bdiscard\\b/g)||[]).length,celular:/^#define CELULAR$/m.test(f)})}
  let agora=null;{const v=G.useProgram.bind(G);G.useProgram=p=>{agora=p;v(p)}}
  const nota=()=>{if(conta&&agora){const t=agora.__t||'outro';conta[t]=(conta[t]||0)+1}};
  for(const k of ['drawElementsInstanced','drawElements']){const v=G[k].bind(G);G[k]=(...a)=>{if(pinta){nota();v(...a)}}}if(md){const v=md.multiDrawElementsWEBGL.bind(md);md.multiDrawElementsWEBGL=(...a)=>{if(pinta){nota();v(...a)}}}
  const junto=G.getExtension('KHR_parallel_shader_compile'),montando=()=>!!junto&&[...window.__progs||[]].some(p=>G.isProgram(p)&&!G.getProgramParameter(p,junto.COMPLETION_STATUS_KHR));
  window.espera=async()=>{await T.pronto();const fim=Date.now()+100000;let havia='';for(let i=0;i<30;i++){if(Date.now()>fim)return false;T.quadro(.05);await dorme(5);const ha=pedidos+' '+window.__progs?.size;if(T.missing||window.baixando||T.n(T.GAME.pendingRequests)!==0||ha!==havia||montando())i=-1;havia=ha}return true};
  window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);window.nid=n=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.id)===n)return i;return -1};window.meu=()=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)if(V(i,T.VEHICLE.driver)===1)return i;return -1};window.anda=async s=>{for(let i=0;i<s*30;i++){T.quadro(1/30);if(i%5===0)await dorme(4)}};
  window.HORA=15;
  window.surge=async(x,z,yaw,t)=>{T.e.jogo_vai(T.jogo,x-Math.sin(yaw)*6,z-Math.cos(yaw)*6,yaw,HORA);await anda(.1);for(let k=0;k<400&&!T.e.jogo_surge(T.jogo,t);k++)await anda(.1);return V(T.n(T.GAME.vehicleCount)-1,T.VEHICLE.id)};
  window.sobe=async n=>{const i=nid(n);if(i<0)return false;const y=V(i,T.VEHICLE.heading);T.e.jogo_vai(T.jogo,V(i,T.VEHICLE.x)+1.9*Math.cos(y),V(i,T.VEHICLE.z)-1.9*Math.sin(y),y,HORA);await anda(.05);T.e.jogo_carro(T.jogo);for(let k=0;k<60&&T.n(T.GAME.onFoot)!==0;k++)await anda(.1);await anda(1);return T.n(T.GAME.onFoot)===0};
  window.par=async()=>{const w=G.drawingBufferWidth,h=G.drawingBufferHeight,F=[],U=[],C=[];await espera();if(window.desamassa){const tira=()=>{for(let i=0;i<T.n(T.GAME.vehicleCount);i++)T.e.jogo_lata(T.jogo,i,0)};tira();for(let i=0;i<2000&&T.n(T.GAME.fallenPartCount)>0;i++){T.quadro(.1);if(i%20===0)await dorme(4)}tira();desamassa=0}pinta=1;
    for(const [d,quadros] of [[.2,8],[0,20]]){T.e.jogo_tempo(T.jogo,-1,HORA+d);for(let i=0;i<quadros;i++)T.quadro(-1)}
    for(const so of [0,1]){T.e.jogo_botao(T.jogo,7,so);for(let i=0;i<3;i++)T.quadro(-1);conta={};T.quadro(-1);C.push(conta);conta=null;const v=new Uint8Array(w*h*4);G.bindFramebuffer(G.FRAMEBUFFER,null);G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,v);F.push(v);U.push(document.getElementById('tela').toDataURL('image/jpeg',.92))}
    T.e.jogo_botao(T.jogo,7,0);pinta=0;let n=0,m=0;for(let i=0;i<w*h*4;i+=4){const d=Math.abs(F[0][i]-F[1][i])+Math.abs(F[0][i+1]-F[1][i+1])+Math.abs(F[0][i+2]-F[1][i+2]);if(d>90)n++;if(d>m)m=d}
    return {muda:100*n/(w*h),maior:m,C,U,erro:G.getError(),F0:F[0]}};
  window.difere=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>90)n++;return 400*n/a.length};
  await T.pronto();const r=await espera();T.e.jogo_estado(T.jogo,1);T.e.jogo_sem_guarda(T.jogo);return r&&typeof T.e.jogo_botao==='function'})()`;
const X = 150, Z = -260, Y = 1.57, FX = Math.sin(Y), FZ = Math.cos(Y), LX = Math.cos(Y), LZ = -Math.sin(Y), em = (a, b) => `${(X + FX * a + LX * b).toFixed(2)},${(Z + FZ * a + LZ * b).toFixed(2)}`, grava = (nome, r) => { if (FOTOS) r.U.forEach((u, i) => fs.writeFileSync(path.join(FOTOS, `trajes-${nome}-${i ? 'so-completo' : 'tres'}.jpg`), Buffer.from(u.split(',')[1], 'base64'))); };
const usa = c => `inteiro ${c.inteiro || 0}, batido ${c.batido || 0}, completo ${c.completo || 0}`;
for (const fraco of [0, 1]) {
  const c = await b.newContext({ viewport: { width: 640, height: 296 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' }), p = await c.newPage(), M_ = fraco ? ', pintura curta' : '';
  p.on('pageerror', e => confere(false, 'erro na página', String(e).slice(0, 300))); await p.addInitScript(espia);
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&fraco=${fraco}`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 });
  confere(await p.evaluate(NA_PAGINA), `abre${M_} e tem o botão`);
  const tr = await p.evaluate('trajes'), dia = tr.filter(t => !t.noite);
  confere(dia.length === 3 && tr.every(t => t.ok && t.celular), `três programas de carro montados${M_}`, tr.map(t => t.t + (t.noite ? ' noite' : '')).join(', '));
  confere(tr.every(t => t.t === 'completo' ? t.descartes > 0 : t.descartes === 0), `no celular só o completo descarta ponto${M_}`, tr.map(t => `${t.t} ${t.descartes}`).join(', '));
  const cena = async (nome, espera) => {
    const r = await p.evaluate(`(async()=>{const r=await par();window.ultima=r.F0;delete r.F0;return r})()`); grava(`${fraco ? 'fraco-' : ''}${nome}`, r);
    confere(r.muda < 0.05 && r.erro === 0, `${nome}${M_}: sai igual com os três programas e só com o completo`, `${r.muda.toFixed(3)}% dos pontos mudam, maior diferença ${r.maior}, erro da placa ${r.erro}`);
    confere(espera(r.C[0]), `${nome}${M_}: cada desenho no programa que devia`, usa(r.C[0]));
    confere(!r.C[1].inteiro && !r.C[1].batido && r.C[1].completo > 0, `${nome}${M_}: com o botão vai tudo no completo`, usa(r.C[1])); return r;
  };
  const ids = await p.evaluate(`(async()=>{const l=[];l.push(await surge(${em(10, -5.5)},${Y},1));l.push(await surge(${em(10, 0)},${Y},22));l.push(await surge(${em(10, 6)},${Y},3));l.push(await surge(${em(5.5, 2.6)},${Y},5|256));
    T.e.jogo_vai(T.jogo,${em(0, 0)},${Y},HORA);await anda(.5);window.desamassa=1;return l})()`); // carro do trânsito bate sozinho durante a espera, e a foto da rua é só de carro inteiro, sem peça caída (T.n(T.GAME.fallenPartCount)), que some em 90 s
  await cena('rua', u => u.inteiro > 0 && !u.batido && !u.completo);
  await p.evaluate(`(async()=>{window.inteira=ultima;const [a,k,c]=${JSON.stringify(ids)}.map(nid);T.e.jogo_lata(T.jogo,a,0o23456712|1<<25);T.e.jogo_lata(T.jogo,k,0o77777777|1<<25|1<<26|1<<27|1<<29);
    const f=(i,lx,ly,lz,dx,dz)=>{const s=Math.sin(V(i,T.VEHICLE.heading)),q=Math.cos(V(i,T.VEHICLE.heading));T.e.jogo_fura(T.jogo,i,V(i,T.VEHICLE.x)+lx*q+lz*s,V(i,T.VEHICLE.y)+ly,V(i,T.VEHICLE.z)-lx*s+lz*q,dx*q+dz*s,0,dz*q-dx*s)};f(c,.75,.8,.3,-1,0);f(c,.75,.9,-.6,-1,0);f(c,-.75,.8,.2,1,0);f(c,-.75,1.15,0,1,0);await anda(.3)})()`);
  await cena('batidos', u => u.inteiro > 0 && u.batido > 0 && u.completo > 0);
  confere(await p.evaluate('difere(inteira,ultima)') > 0.5, `batidos${M_}: o amassado aparece`, (await p.evaluate('difere(inteira,ultima)')).toFixed(2) + '% dos pontos mudam contra os carros inteiros');
  await p.evaluate(`(async()=>{HORA=21.5;T.e.jogo_vai(T.jogo,${em(1, -3)},${Y},HORA);await anda(.2);for(let k=0;k<400&&!T.e.jogo_traz(T.jogo,2,0,0x0F2,0x2040C0);k++)await anda(.1);T.e.jogo_vai(T.jogo,${em(0, 0)},${Y},HORA);
    for(let i=0;i<240;i++){T.quadro(1/30);if(i%4===0)await dorme(8)}await espera()})()`);
  const tn = await p.evaluate(`(()=>{const G=T.gl,l=[];for(const p of window.__progs){if(p.__t!==undefined)continue;const f=p.__s.map(s=>s.__src).find(x=>x.includes('gomo=1.;'));p.__t=!f?'outro':/^#define CACO$/m.test(f)?'completo':/^#define AMASSADO$/m.test(f)?'batido':'inteiro';if(f)l.push(p.__t)}return l})()`);
  await cena('noite-neon', u => u.inteiro > 0 && u.batido > 0 && u.completo > 0);
  const noite = await p.evaluate(`[...window.__progs].filter(p=>p.__t!=='outro'&&p.__s.some(s=>/^#define NOITE$/m.test(s.__src))).length`); confere(noite === 3, `os três da noite também foram montados${M_}`, `${noite}` + (tn.length ? `, chegaram depois: ${tn.join(' ')}` : ''));
  const cab = await p.evaluate(`(async()=>{HORA=15;window.dele=await surge(${em(-12, 0)},${Y - 1.57},1);const ok=await sobe(dele);for(let k=0;k<3;k++){T.e.jogo_tecla(T.jogo,16,1);T.e.jogo_tecla(T.jogo,16,0);await anda(.1)}await espera();await anda(1.5);await espera();return ok&&meu()===nid(dele)})()`); confere(cab, `entra num carro${M_}`);
  await cena('cabine', u => u.inteiro > 0 && u.completo > 0);
  const bateu = await p.evaluate(`(async()=>{T.e.jogo_tecla(T.jogo,16,1);T.e.jogo_tecla(T.jogo,16,0);const l=V(nid(dele),T.VEHICLE.damage);T.e.jogo_empurra(T.jogo,nid(dele),26);for(let k=0;k<200&&V(nid(dele),T.VEHICLE.damage)===l;k++){T.quadro(1/60);if(k%3===0)await dorme(4)}await anda(2.5);
    for(let k=0;k<100&&T.n(T.GAME.fallen)>0;k++)await anda(.1);const i=nid(dele),x=V(i,T.VEHICLE.x),z=V(i,T.VEHICLE.z);if(T.n(T.GAME.onFoot)===0){T.e.jogo_carro(T.jogo);for(let k=0;k<60&&T.n(T.GAME.onFoot)===0;k++)await anda(.1)}T.e.jogo_vai(T.jogo,x-(${(FX * 7 + LX * 4).toFixed(2)}),z-(${(FZ * 7 + LZ * 4).toFixed(2)}),${Y + .5},HORA);await anda(.6);return [V(nid(dele),T.VEHICLE.damage),T.n(T.GAME.onFoot)]})()`);
  confere(bateu[0] > 0, `a batida amassa${M_}`, (bateu[0] >>> 0).toString(16));
  await cena('batida', u => u.inteiro > 0 && u.batido > 0 && u.completo > 0);
  const volta = await p.evaluate(`(async()=>{const ok=await sobe(dele);for(let k=0;k<3;k++){T.e.jogo_tecla(T.jogo,16,1);T.e.jogo_tecla(T.jogo,16,0);await anda(.1)}await espera();await anda(1);return ok&&meu()===nid(dele)})()`);
  if (volta) await cena('cabine-batida', u => u.batido > 0 && u.completo > 0); else console.log('   o carro não aceitou de volta quem dirigia: sem a foto da cabine batida');
  await c.close();
}
{
  const c = await b.newContext({ viewport: { width: 900, height: 500 } }), p = await c.newPage(); let erros = 0; p.on('pageerror', e => { erros++; console.log('ERRO', String(e).slice(0, 300)); }); await p.addInitScript(espia);
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 }); await p.evaluate(NA_PAGINA);
  const tr = await p.evaluate(`(async()=>{pinta=1;for(let i=0;i<6;i++)T.quadro(.02);pinta=0;return trajes})()`);
  confere(tr.filter(t => !t.noite).length === 3 && tr.every(t => t.ok) && !erros, 'no computador os três programas montam e o jogo desenha', tr.map(t => `${t.t}${t.noite ? ' noite' : ''} ${t.descartes}`).join(', ')); await c.close();
}
await b.close(); s.close(); console.log(ruins ? `${ruins} problema(s)` : 'tudo ok'); process.exit(ruins ? 1 : 0);
