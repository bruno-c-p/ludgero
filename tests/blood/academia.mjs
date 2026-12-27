// Dois jogadores na mesma sala: Ana treina, o corpo dela muda, e Beto vê.
// Confere ainda se nada do músculo baixa antes do treino, se cada aparelho puxa o corpo para o lado certo, se parar devolve o lugar e se a forma fica guardada.
// Uso: com `npx wrangler dev --port 8799` rodando em servidor/, node tests/blood/academia.mjs
import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; }, sala = 'academia-' + (1000 + Math.random() * 9000 | 0);
async function abre(p, n) {
  await p.goto('http://localhost:8799/blood/?teste&mudo&sala=' + sala); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 });
  await p.evaluate(`(async()=>{for(const k of ['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced'])T.gl[k]=()=>{};{const m=T.gl.getExtension('WEBGL_multi_draw');if(m)m.multiDrawElementsWEBGL=()=>{}}
    window.PARADO=1;window.dorme=t=>new Promise(r=>setTimeout(r,t));while(T.n(9)!==3){T.quadro(.05);await dorme(20)}T.e.jogo_estado(T.jogo,1);window.F=k=>T.e.jogo_treino(T.jogo,k);
    window.toca=k=>{T.e.jogo_tecla(T.jogo,k,1);T.quadro(.01);T.e.jogo_tecla(T.jogo,k,0);T.quadro(.01)};
    window.anda=async s=>{for(let i=0;i<s*30;i++){T.quadro(1/30);await dorme(33)}};window.corre=async s=>{for(let i=0;i<s*20;i++){T.quadro(.05);if(i%10===0)await dorme(5)}}})()`);
  await p.waitForSelector('#sln', { state: 'attached', timeout: 60000 }); await p.evaluate(`document.getElementById('sln').value='${n}';document.getElementById('slf').requestSubmit()`); await p.evaluate('anda(2)');
}
async function entra(n) {
  const p = await (await b.newContext({ viewport: { width: 1000, height: 640 } })).newPage(); p.musculos = []; p.on('request', q => /gente\/musculo/.test(q.url()) && p.musculos.push(q.url())); p.on('pageerror', x => { ruins++; console.log('ERRO', n, String(x).slice(0, 300)); });
  await abre(p, n); return p;
}
const [a, c] = await Promise.all([entra('Ana'), entra('Beto')]), junto = f => Promise.all([a, c].map(p => p.evaluate(f)));
const E = 17, ESPACO = 5, FRENTE = 0;
// a dois passos do supino da praça
await a.evaluate('(async()=>{T.e.jogo_vai(T.jogo,-41.5,-47.2,.8,15);for(let i=0;i<900&&(i<20||T.n(0)!==1);i++){T.quadro(1/30);await dorme(3)}await corre(1)})()'); const antes = await a.evaluate('[T.n(3),T.n(4)]');
confere(/^Fazer supino/.test(await a.textContent('#chegan')) && await a.isVisible('#chega') && await a.evaluate("document.getElementById('usa').classList.contains('tem')"), 'perto do aparelho aparecem a frase e o botão do dedo', await a.textContent('#chegan'));
confere(a.musculos.length + c.musculos.length === 0, 'nada do músculo baixa antes de treinar');
await a.evaluate(`toca(${E})`); confere(await a.evaluate('F(2)') === 0, 'a tecla E começa o supino');
const lento = await a.evaluate('(async()=>{const f=F(0);await corre(10);return F(0)-f})()'), rapido = await a.evaluate(`(async()=>{const f=F(0);for(let i=0;i<20;i++){toca(${ESPACO});await corre(.48)}return F(0)-f})()`);
confere(lento > .05 && rapido > lento * 1.3, 'supino dá músculo, e caprichar dá mais', `${lento.toFixed(3)} e ${rapido.toFixed(3)} em 10 s`);
await a.evaluate('corre(120)'); const forte = await a.evaluate('F(0)'); confere(forte > .6 && await a.evaluate('F(1)') > 40, 'dois minutos já deixam forte', `${forte.toFixed(2)} com ${await a.evaluate('F(1)')} repetições`);
await junto('anda(2)'); const amigo = k => c.evaluate(`(()=>{for(let i=0;i<T.n(18);i++)if(T.e.jogo_alguem(T.jogo,i,9)>=0&&T.e.jogo_alguem(T.jogo,i,17)!==0)return T.e.jogo_alguem(T.jogo,i,${k});return 0})()`);
confere(Math.abs(await amigo(17) - await a.evaluate('F(4)')) < .05, 'Beto vê o músculo da Ana', (await amigo(17)).toFixed(2)); confere(a.musculos.length === 1 && c.musculos.length === 1, 'cada um baixa só o arquivo daquele corpo', a.musculos.length + ' e ' + c.musculos.length);
await a.evaluate(`(async()=>{T.e.jogo_tecla(T.jogo,${FRENTE},1);T.quadro(.03);T.e.jogo_tecla(T.jogo,${FRENTE},0);T.quadro(.03)})()`); const depois = await a.evaluate('[T.n(3),T.n(4)]');
confere(await a.evaluate('F(2)') === -1 && Math.hypot(depois[0] - antes[0], depois[1] - antes[1]) < .6, 'andar larga o aparelho e volta para onde estava');
const sobe = [1, -1, 1, 1, 1, -1, 1, 1]; for (const k of [1, 2, 3, 4, 5, 6, 7]) { const d = await a.evaluate(`(async()=>{T.e.jogo_forma(T.jogo,.2);T.e.jogo_treina(T.jogo,${k});await corre(4);const r=[F(0)-.2,F(1),F(2)];toca(${E});return[...r,F(2)]})()`); confere(d[0] * sobe[k] > .01 && d[1] > 0 && d[2] === k && d[3] === -1, `lugar ${k} puxa para ${sobe[k] > 0 ? 'forte' : 'seco'}`, d[0].toFixed(3)); }
// com um carro parado ao lado, o botão de treinar não some
const lado = await a.evaluate(`(async()=>{const chega=async()=>{for(let i=0;i<900&&(i<20||T.n(0)!==1);i++){T.quadro(1/30);await dorme(3)}await corre(1)};T.e.jogo_vai(T.jogo,223.1,-200.7,.8,15);await chega();T.e.jogo_carro(T.jogo);await corre(.2);T.e.jogo_poe(T.jogo,221.1,-202.4,-.71);await corre(.2);T.e.jogo_vai(T.jogo,223.1,-200.7,.8,15);await chega();return['usa','entra'].map(i=>document.getElementById(i).classList.contains('tem'))})()`); confere(lado[0] && lado[1], 'com um carro ao lado, treinar e entrar aparecem juntos', lado.join());
// quem veio da pista da SC-108 sai da barra na calçada, a um passo dela
const passo = await a.evaluate(`(async()=>{T.e.jogo_vai(T.jogo,-231,43.8,.8,15);for(let i=0;i<900&&(i<20||T.n(0)!==1);i++){T.quadro(1/30);await dorme(3)}await corre(.5);toca(${E});const k=F(2);await corre(1);const p=[T.n(3),T.n(4)];toca(${E});return[k,F(2),Math.hypot(T.n(3)-p[0],T.n(4)-p[1])]})()`); confere(passo[0] === 7 && passo[1] === -1 && passo[2] > .3 && passo[2] < 1, 'sai da barra com um passo só', passo.join());
await a.evaluate('(async()=>{T.e.jogo_forma(T.jogo,.5);await corre(60)})()'); const cai = await a.evaluate('F(0)'); confere(cai < .5 && cai > .48, 'sem treinar o músculo vai embora devagar', cai.toFixed(4));
await a.evaluate('(async()=>{T.e.jogo_treina(T.jogo,2);await corre(1);T.e.jogo_tomba(T.jogo,3,2,0);await corre(.3)})()'); confere(await a.evaluate('F(2)') === -1, 'quem cai larga a barra');
await a.evaluate('dorme(5200)'); await a.evaluate('corre(1)'); const guardada = await a.evaluate('F(0)'); await abre(a, 'Ana'); const volta = await a.evaluate('F(0)'); confere(Math.abs(volta - guardada) < .01 && volta > .4, 'a forma volta ao abrir de novo', volta.toFixed(3));
await b.close(); console.log(ruins ? ruins + ' RUINS' : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
