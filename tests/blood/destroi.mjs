// Dois jogadores na mesma sala: um bate de leve e fica no carro, bate forte e sai voando pelo para-brisa. O outro tem que ver o mesmo amassado, quem chega depois também,
// e a oficina deixa inteiro para todos. Confere ainda se quem dirige no trânsito também voa e se o carro que explode vira carcaça.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/destroi.mjs
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; }, sala = 'destroi-' + (1000 + Math.random() * 9000 | 0), hexa = n => (n >>> 0).toString(16);
const SEM_PARABRISA = 1 << 29, QUEIMADO = 1 << 30, X = 30, Z = -45;
const semFrente = n => [0, 3, 6].some(k => (n >> k & 7) >= 3), SEM_VIDRO_E = 1 << 25;
async function entra(n) {
  const p = await (await b.newContext({ viewport: { width: 900, height: 560 } })).newPage(); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
  await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    window.PARADO=1;window.dorme=t=>new Promise(r=>setTimeout(r,t));while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(T.jogo,1);window.V=(i,k)=>T.e.jogo_veiculo(T.jogo,i,k);
    window.meu=()=>{for(let i=0;i<T.n(14);i++)if(V(i,4)===1)return i;return -1};window.nid=n=>{for(let i=0;i<T.n(14);i++)if(V(i,18)===n)return i;return -1};window.lata=n=>{const i=nid(n);return i<0?-1:V(i,23)};
    window.anda=async s=>{for(let i=0;i<s*30;i++){T.quadro(1/30);await dorme(33)}};
    // faz aparecer um carro em (x,z), atravessado para quem olha para yaw 0
    window.surge=async(x,z,yaw,t)=>{T.e.jogo_vai(T.jogo,x-Math.sin(yaw)*6,z-Math.cos(yaw)*6,yaw,14);await anda(.1);for(let k=0;k<300&&!T.e.jogo_surge(T.jogo,t);k++)await anda(.1);return T.n(14)-1};
    // entra no carro i, já virado para onde ele está
    window.sobe=async i=>{const y=V(i,2);T.e.jogo_vai(T.jogo,V(i,0)+1.9*Math.cos(y),V(i,1)-1.9*Math.sin(y),y,14);await anda(.05);T.e.jogo_carro(T.jogo);for(let k=0;k<60&&T.n(7)!==0;k++)await anda(.1);await anda(1);return T.n(7)===0};
    // empurra e anda até bater
    window.bate=async(v)=>{const i=meu(),n=V(i,18),l=V(i,23),y=V(i,2);T.e.jogo_empurra(T.jogo,i,v);for(let k=0;k<150&&lata(n)===l;k++){T.quadro(1/60);if(k%2)await dorme(33)}await anda(.1);return n}})()`);
  await p.waitForSelector('#sln', { state: 'attached', timeout: 60000 }); await p.evaluate(`document.getElementById('sln').value='${n}';document.getElementById('slf').requestSubmit()`); await p.evaluate('anda(2)'); return p;
}
const [a, c] = await Promise.all([entra('Ana'), entra('Beto')]), junto = f => Promise.all([a, c].map(p => p.evaluate(f)));
await c.evaluate(`T.e.jogo_poe(T.jogo,${X + 14},${Z},0)`); await junto('anda(1)');
// uma Kombi atravessada 14 m à frente do carro da Ana
const [, dentro] = await Promise.all([c.evaluate('anda(6)'), a.evaluate(`(async()=>{await surge(${X},${Z + 14},0,22);return sobe(await surge(${X},${Z},-1.57,1))})()`)]); confere(dentro, 'Ana dirige');
const leve = await a.evaluate('(async()=>{const n=await bate(7);return [n,lata(n),T.n(7)]})()'); confere(leve[1] > 0 && !(leve[1] & SEM_PARABRISA) && leve[2] === 0, 'batida leve amassa e ninguém sai do carro', hexa(leve[1]));
await a.evaluate(`(async()=>{T.e.jogo_carro(T.jogo);await anda(2.5);await surge(${X},${Z + 21},0,22);await sobe(await surge(${X},${Z + 7 - 14},-1.57,1))})()`);
const forte = await a.evaluate('(async()=>{const n=await bate(26);return [n,lata(n),T.n(7)]})()'); confere(semFrente(forte[1]) && !!(forte[1] & SEM_PARABRISA), 'batida violenta leva o para-choque e o para-brisa', hexa(forte[1])); confere(forte[2] === 1, 'Ana voa do carro');
await junto('anda(1.5)'); const igual = async (p, n) => [await a.evaluate(`lata(${n})`), await p.evaluate(`lata(${n})`)]; let q = await igual(c, forte[0]); confere(q[0] === q[1] && q[0] > 0, 'Beto vê o mesmo amassado', q.map(hexa).join(' '));
let entrou = false; const jogam = (async () => { while (!entrou) await junto('anda(.5)'); })(), d = await entra('Caio'); await d.evaluate('anda(1)'); entrou = true; await jogam; q = await igual(d, forte[0]); confere(q[0] === q[1], 'quem chega depois vê também', q.map(hexa).join(' ')); await d.close();
// conserta na oficina
const subiu = await a.evaluate(`(async()=>{for(let k=0;k<100&&T.n(49)>0;k++)await anda(.1);await anda(2);return sobe(nid(${forte[0]}))})()`); confere(subiu, 'Ana volta para o carro batido');
await a.evaluate('(async()=>{const i=meu();T.e.jogo_tecla(T.jogo,1,1);for(let k=0;k<60&&V(meu(),5)>.3;k++)await anda(.05);T.e.jogo_tecla(T.jogo,1,0);T.e.jogo_empurra(T.jogo,meu(),0)})()'); await a.keyboard.press('Tab'); await a.evaluate(`(async()=>{for(let i=0;i<100&&!document.querySelector('[data-conserta]');i++)await anda(.1);document.querySelector('[data-conserta]')?.click()})()`);
await junto('anda(1.5)'); q = await igual(c, forte[0]); confere(q[0] === 0 && q[1] === 0, 'consertado na oficina, inteiro para os dois', q.map(hexa).join(' ')); await a.evaluate(`document.querySelector('[data-fecha]')?.click()`);
// tiro do Beto no carro da Ana: quebra o vidro da porta, e o para-brisa só no terceiro
await c.evaluate(`(async()=>{const n=${forte[0]},f=(lx,ly,lz,dx,dz)=>{const i=nid(n),s=Math.sin(V(i,2)),k=Math.cos(V(i,2));T.e.jogo_fura(T.jogo,i,V(i,0)+lx*k+lz*s,V(i,11)+ly,V(i,1)-lx*s+lz*k,dx*k+dz*s,0,dz*k-dx*s)};f(.7,1.12,0,-1,0);f(0,1.12,.5,0,-1);f(.1,1.12,.5,0,-1)})()`);
await junto('anda(1)'); q = await igual(c, forte[0]); confere(q[0] === q[1] && !!(q[0] & SEM_VIDRO_E) && !(q[0] & SEM_PARABRISA), 'tiro do amigo quebra o vidro da porta, e o para-brisa aguenta dois', q.map(hexa).join(' '));
await c.evaluate(`{const i=nid(${forte[0]}),s=Math.sin(V(i,2)),k=Math.cos(V(i,2));T.e.jogo_fura(T.jogo,i,V(i,0)+.5*s,V(i,11)+1.12,V(i,1)+.5*k,-s,0,-k)}`); await junto('anda(1)'); q = await igual(c, forte[0]); confere(q[0] === q[1] && !!(q[0] & SEM_PARABRISA), 'o terceiro tiro derruba o para-brisa', q.map(hexa).join(' '));
// explode com ela dentro
await a.evaluate('(async()=>{await anda(.5);T.e.jogo_estraga(T.jogo,1);await anda(6)})()'); confere(!!(await a.evaluate(`lata(${forte[0]})`) & QUEIMADO), 'explodiu e virou carcaça');
// quem dirige no trânsito
const npc = await c.evaluate(`(async()=>{T.e.jogo_perdoa?.(T.jogo);const k=await surge(${X},${Z + 40},0,22),x=V(k,0),z=V(k,1);const i=await surge(x,z-12,-1.57,0|256),px=V(i,0),pz=V(i,1);T.e.jogo_empurra(T.jogo,i,34);let l=0,m=i;for(let t=0;t<40;t++){T.quadro(1/60);for(let u=0;u<T.n(14);u++)if(V(u,3)===0&&V(u,23)>0&&Math.hypot(V(u,0)-px,V(u,1)-pz)<20){m=u;l=V(u,23)}if(l)break}T.quadro(1/60);return [l,V(m,23),V(m,4)]})()`); confere(npc[0] > 0 && !!(npc[1] & SEM_PARABRISA) && npc[2] === 0, 'motorista do trânsito também voa', hexa(npc[1]) + ' ' + npc[2]);
await b.close(); process.exit(ruins ? 1 : 0);
