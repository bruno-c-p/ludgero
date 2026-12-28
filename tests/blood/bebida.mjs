// Compra bebida num bar, bebe até ficar tonto e até apagar, com teclado e com o dedo; confere também que se chega a pé em todo comércio.
// Uso: node tests/blood/bebida.mjs [pasta para as fotos]. Sai com erro se algo não responder.
import http from 'http';import fs from 'fs';import path from 'path';import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = path.resolve(import.meta.dirname, '../../game'), FOTOS = process.argv[2], M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// sem desenhar, a não ser na hora da foto
const LIGA = `(async()=>{window.PARADO=1;window.dorme=t=>new Promise(r=>setTimeout(r,t));const G=T.gl,md=G.getExtension('WEBGL_multi_draw');for(const [o,ks] of [[G,['drawElementsInstanced','drawElements','drawArrays','drawArraysInstanced']],[md,['multiDrawElementsWEBGL','multiDrawElementsInstancedWEBGL']]])if(o)for(const k of ks){if(!o[k])continue;const f=o[k].bind(o);o[k]=(...a)=>{if(window.PINTA)f(...a)}}
await T.pronto();T.e.jogo_estado(T.jogo,1);window.anda=async s=>{for(let i=0;i<s*30;i++){T.quadro(1/30);if(i%4===0)await dorme(1)}};window.vai=async(x,z)=>{T.e.jogo_vai(T.jogo,x,z,0,15);for(let i=0;i<900;i++){T.quadro(1/30);await dorme(3);if(i>20&&T.n(0)===1)break}await anda(.6)}})()`;
async function abre(op) { const c = await b.newContext(op), p = await c.newPage(); p.on('pageerror', e => confere(false, 'erro na página', String(e).slice(0, 300))); await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&escala=.5`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 120000, polling: 300 }); await p.evaluate(LIGA); await p.evaluate(() => T.e.jogo_grana(T.jogo, 200)); await p.evaluate('anda(.5)'); return p; }
const foto = async (p, n) => { if (!FOTOS) return; await p.evaluate(`(async()=>{window.PINTA=1;for(let i=0;i<3;i++)T.quadro(.001);window.PINTA=0})()`); await p.screenshot({ path: path.join(FOTOS, `bebida-${n}.png`), timeout: 60000 }); };
const n = (p, k) => p.evaluate(k => T.n(k), k), passa = (p, t) => p.evaluate(`anda(${t})`), aperta = async (p, k) => { await p.keyboard.press(k); await passa(p, .2); };
const QUIOSQUE = [-9.7, -74.2];

async function mesa() {
  const p = await abre({ viewport: { width: 1000, height: 562 } });
  await p.evaluate(([x, z]) => vai(x, z), QUIOSQUE); confere(await n(p, 53) === 0, 'o quiosque está ao alcance'); confere(await p.locator('#chega').isVisible(), 'aparece a frase', await p.locator('#chegan').textContent()); await foto(p, 'perto');
  await aperta(p, 'KeyE'); confere(await n(p, 54) === 1 && await p.locator('#balcao').isVisible(), 'E abre a lista', (await p.locator('#opcoes').innerText()).replace(/\s+/g, ' ')); await foto(p, 'lista');
  await aperta(p, 'Digit1'); confere(await n(p, 51) === 190, 'a cerveja custa R$ 10', `ficou com ${await n(p, 51)}`); confere(await p.evaluate(() => localStorage.gtasl_grana) === '190', 'o dinheiro fica guardado');
  await passa(p, .9); await foto(p, 'gole'); await aperta(p, 'Digit1'); confere(await n(p, 51) === 190, 'não compra outra no meio do gole');
  await passa(p, 8); const uma = await n(p, 52); confere(uma > .1 && uma < .2, 'uma cerveja deixa alegre', uma.toFixed(2));
  await aperta(p, 'KeyE'); confere(await n(p, 54) === 0, 'E fecha a lista'); await aperta(p, 'KeyE');
  for (let i = 0; i < 4; i++) { await aperta(p, 'Digit1'); await passa(p, 3); } await passa(p, 8); const cinco = await n(p, 52); confere(cinco > .6 && cinco < .95, 'cinco deixam tonto', cinco.toFixed(2)); await foto(p, 'tonto');
  // andar reto na praça aberta: o rumo tem que sair do lugar. E o carro, com o volante solto, puxa para o lado: são três saídas de 4 s, porque o balanço passa pelo meio e numa saída curta quase não aparece (sóbrio, dá 0,00 m)
  // o tropeço do bêbado (T.n(49)), ou outra parada, segura o boneco no meio do caminho: essa saída não conta, e ele sai de novo
  const reto = await p.evaluate(async () => { for (let vez = 0; ; vez++) { await vai(41.2, -27.8); for (let i = 0; i < 40 && T.n(49) > 0; i++) await anda(.1); const a = [T.n(3), T.n(4)], q = []; let caiu = false, fora = 0; T.e.jogo_anda(T.jogo, 0, .7); for (let i = 0; i < 40 && !caiu; i++) { await anda(.1); caiu = T.n(49) > 0; q.push([T.n(3), T.n(4)]); } T.e.jogo_anda(T.jogo, 0, 0); const z = q.at(-1), l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1; if ((caiu || l < 9) && vez < 7) continue; for (const [x, y] of q) fora = Math.max(fora, Math.abs((x - a[0]) * (z[1] - a[1]) - (y - a[1]) * (z[0] - a[0])) / l); return [fora, l, vez]; } }); confere(reto[0] > .15 && reto[1] > 9, 'anda torto', `${reto[0].toFixed(2)} m fora em ${reto[1].toFixed(1)} m${reto[2] ? `, na ${reto[2] + 1}ª saída` : ''}`);
  const volante = await p.evaluate(async () => { const V = (i, k) => T.e.jogo_veiculo(T.jogo, i, k); for (let vez = 0; vez < 6 && T.n(7) !== 0; vez++) { const livres = []; for (let k = 0; k < T.n(14); k++) if (V(k, 3) === 2 && V(k, 4) === 0 && V(k, 18) === 0) livres.push(k); if (!livres.length) { await anda(1); continue; } const i = livres[(livres.length - 1 + vez) % livres.length]; await vai(V(i, 0) + 1.4 * Math.cos(V(i, 2)), V(i, 1) - 1.4 * Math.sin(V(i, 2))); T.e.jogo_carro(T.jogo); for (let s = 0; s < 12 && T.n(7) !== 0; s++) await anda(.5); } let fora = 0, l = 0; for (let vez = 0; vez < 3; vez++) { T.e.jogo_poe(T.jogo, 41.2, -27.8, -.84); await anda(1); const q = []; T.e.jogo_anda(T.jogo, 0, .5); for (let i = 0; i < 40; i++) { await anda(.1); q.push([T.n(3), T.n(4)]); } T.e.jogo_anda(T.jogo, 0, 0); const [a, z] = [q[0], q.at(-1)], reta = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1; l = Math.max(l, reta); for (const [x, y] of q) fora = Math.max(fora, Math.abs((x - a[0]) * (z[1] - a[1]) - (y - a[1]) * (z[0] - a[0])) / reta); } return [T.n(7), fora, l]; }); confere(volante[0] === 0 && volante[1] > .15 && volante[2] > 3, 'o carro puxa para o lado', `${volante[0] === 0 ? '' : 'não entrou no carro, '}${volante[1].toFixed(2)} m fora em ${volante[2].toFixed(1)} m`);
  await p.evaluate(([x, z]) => vai(x, z), QUIOSQUE); await aperta(p, 'KeyE'); for (let i = 0; i < 2 && await n(p, 54); i++) { await aperta(p, 'Digit3'); await passa(p, 3); } await passa(p, 5);
  let apagou = false; for (let i = 0; i < 20 && !apagou; i++) { await passa(p, .5); apagou = (await p.locator('#bigt').textContent()) === 'APAGOU'; } confere(apagou, 'bebendo mais, apaga'); await foto(p, 'apagou');
  await passa(p, 6); const depois = await n(p, 52); confere(depois > .1 && depois < .4, 'acorda de ressaca', depois.toFixed(2));
  // sem dinheiro não leva, e a hora cheia traz ajuda
  await p.evaluate(([x, z]) => vai(x, z), QUIOSQUE); await p.evaluate(() => T.e.jogo_grana(T.jogo, 3)); await aperta(p, 'KeyE'); await aperta(p, 'Digit1'); confere(await n(p, 51) === 3, 'liso não compra', await p.locator('#toast').textContent());
  await p.evaluate(() => T.e.jogo_tempo(T.jogo, 0, 15.999)); await passa(p, 2); confere(await n(p, 51) === 23, 'na hora cheia vem o Pix', String(await n(p, 51)));
  await p.close();
}
async function dedo() {
  const p = await abre({ viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true });
  await p.evaluate(([x, z]) => vai(x, z), QUIOSQUE); await p.locator('#tela').tap({ position: { x: 380, y: 150 } }); await passa(p, .2); confere(await p.locator('#usa').isVisible(), 'aparece o botão'); await foto(p, 'dedo-perto');
  await p.locator('#usa').tap({ timeout: 4000 }); await passa(p, .2); confere(await p.locator('#balcao').isVisible(), 'o toque abre a lista'); await foto(p, 'dedo-lista');
  const altos = await p.locator('#opcoes button').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [r.height, r.bottom <= innerHeight, r.left >= 0])); confere(altos.length === 4 && altos.every(([h, a, e]) => h >= 40 && a && e), 'os botões cabem na tela', JSON.stringify(altos));
  await p.locator('#opcoes button').nth(1).tap({ timeout: 4000 }); await passa(p, .3); confere(await n(p, 51) === 194, 'o toque compra a cachaça', String(await n(p, 51)));
  // o aviso aparece inteiro, fora da lista e por cima dela
  await p.evaluate(() => T.e.jogo_grana(T.jogo, 1)); await passa(p, 3);
  // o aviso some em 3,4 s: a página mede no primeiro quadro em que ele está inteiro, porque daqui, com a máquina cheia, a medida chegava tarde
  await p.evaluate(() => { window.AVISO = new Promise(r => { const fim = Date.now() + 60000, mede = () => { const t = document.getElementById('toast'), some = !/^Tá liso/.test(t.textContent) || +getComputedStyle(t).opacity < .9; if (some && Date.now() < fim) return requestAnimationFrame(mede); const a = t.getBoundingClientRect(), b = document.getElementById('balcao').getBoundingClientRect(), z = i => +getComputedStyle(document.getElementById(i)).zIndex; r({ texto: t.textContent, some, cobre: a.bottom > b.top && a.top < b.bottom, fora: a.bottom > innerHeight || a.left < 0 || a.right > innerWidth, porCima: z('hud') > z('balcao') }); }; mede(); }); });
  await p.locator('#opcoes button').nth(0).tap({ timeout: 4000 }); await passa(p, .3);
  const aviso = await p.evaluate('AVISO'); confere(/^Tá liso/.test(aviso.texto) && !aviso.some && !aviso.cobre && !aviso.fora && aviso.porCima, 'com a lista aberta dá para ler o aviso', JSON.stringify(aviso)); await foto(p, 'dedo-aviso');
  await p.locator('#balcaox').tap({ timeout: 4000 }); await passa(p, .2); confere(!await p.locator('#balcao').isVisible(), 'o toque fecha'); await p.close();
}
async function lugares() {
  const p = await abre({ viewport: { width: 640, height: 360 } }), L = await p.evaluate(() => T.lojas); confere(L.length >= 22, 'a página conhece os comércios', String(L.length));
  for (const [i, l] of L.entries()) { const [x, z, perto] = await p.evaluate(async ([x, z]) => { await vai(x, z); return [T.n(3), T.n(4), T.n(53)]; }, [l.x, l.z]), d = Math.hypot(x - l.x, z - l.z); confere(perto === i && d < 1.2, l.nome, `${d.toFixed(2)} m`); await foto(p, `lugar-${i}`); }
  await p.close();
}
await Promise.all([mesa(), dedo(), lugares()]); await b.close(); s.close(); process.exit(ruins ? 1 : 0);
