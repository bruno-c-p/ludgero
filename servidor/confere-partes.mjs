// Abre o ?partes num navegador e confere que a tabela chega ao fim e que cada linha "sem ..." tira da imagem só o que diz. Os fps daqui não valem.
// Se o jogo tem o botão, entra por Opções > Benchmark e, no fim, volta ao jogo e começa a jogar.
// Do 8b36915 em diante o botão abre o ?custo=benchmark, que mede de outro jeito: aí confere que a tabela sai inteira e que ele reconheceu cada parte da cidade.
// Uso: node confere-partes.mjs https://endereco  (precisa do playwright ou do playwright-core; CHROME diz onde está o navegador)
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT || '/usr/lib/node_modules/')(process.env.PLAYWRIGHT ? 'playwright-core' : 'playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } }), erros = []; p.on('pageerror', x => erros.push(String(x).slice(0, 300))); p.on('console', m => /sem benchmark/.test(m.text()) && erros.push(m.text().slice(0, 300)));
// conta na própria placa, por baixo do que o partes.js troca: quantos desenhos de cada programa saem fora da sombra em cada linha
await p.addInitScript(() => {
  const P = WebGL2RenderingContext.prototype, nomes = new WeakMap(), conta = window.CONTA = {}; let prog = null, alvo = null, lado = [0, 0];
  const nome = () => prog ? nomes.get(prog) || '' : '';
  // o jogo solta o texto dos programas depois de montados: o nome é tirado antes
  const liga = P.linkProgram; P.linkProgram = function (x) { const v = this.getShaderSource(this.getAttachedShaders(x)[0]) || ''; nomes.set(x, [...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(',') + (/float s8\(/.test(v) ? ' s8' : '') + (/uJ\.x-12/.test(v) ? ' longe' : '')); return liga.call(this, x); };
  const soma = g => { const t = window.LINHA; if (!t || alvo && lado[0] === lado[1] && lado[0] >= 512) return; const l = conta[t] ??= {}, k = nome(); l[k] = (l[k] || 0) + 1; };
  const troca = (k, f) => { const o = P[k]; P[k] = function (...a) { f(this, a); return o.apply(this, a); }; };
  troca('useProgram', (g, a) => { prog = a[0]; }); troca('bindFramebuffer', (g, a) => { if (a[0] !== g.READ_FRAMEBUFFER) alvo = a[1]; }); troca('viewport', (g, a) => { lado = [a[2], a[3]]; });
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) troca(k, soma);
  const ge = P.getExtension, feitos = new WeakSet(); P.getExtension = function (n) { const x = ge.call(this, n); if (x && n === 'WEBGL_multi_draw' && !feitos.has(x)) { feitos.add(x); const o = x.multiDrawElementsWEBGL, g = this; x.multiDrawElementsWEBGL = function (...a) { soma(g); return o.apply(x, a); }; } return x; };
  // o texto e a regra mudam juntos, entre dois quadros: basta ver o texto antes do quadro seguinte
  new MutationObserver(() => { const t = [...document.querySelectorAll('div,span')].map(d => d.childElementCount ? '' : d.textContent).find(s => /^Medindo /.test(s)); window.LINHA = t ? t.replace(/^Medindo /, '').replace(/ \(\d.*/, '') : ''; }).observe(document, { childList: true, subtree: true });
});
const base = process.argv[2].replace(/\/$/, ''), jogar = `[...document.querySelectorAll('button')].find(x => /^\\s*jogar/i.test(x.textContent) && x.offsetParent && !x.disabled)`;
const toca = t => p.evaluate(t => { const x = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === t && x.offsetParent); if (!x) throw Error('sem o botão ' + t); x.click(); }, t), pronto = () => p.waitForFunction(`window.READY && !!(${jogar})`, null, { timeout: 240e3, polling: 500 });
// o ?custo pinta uns 40 quadros por linha, e esta máquina não tem placa de vídeo: mede menos vezes, com o resto do arquivo como está no ar
let encurtou = false; await p.route(/\/custo\.js/, async r => { const x = await r.fetch(), t = await x.text(), c = t.replace('LOTE = 10, LOTES = 5, POUCOS = 3', 'LOTE = 1, LOTES = 1, POUCOS = 1').replace('i < 400', 'i < 60'); encurtou = c !== t; await r.fulfill({ response: x, body: c }); });
await p.goto(base + '/blood/?mudo'); await p.waitForSelector('#ops', { state: 'attached' }); const botao = await p.evaluate(() => !!document.getElementById('bmk'));
if (botao) { await pronto(); await toca('Opções'); await p.waitForTimeout(500); await toca('Rodar benchmark'); await p.waitForURL(/[?&](partes|custo)/, { timeout: 60e3 }); console.log('ok: o botão em Opções começa o benchmark'); } else await p.goto(base + '/blood/?partes&mudo');
const custo = /[?&]custo/.test(p.url()), fim = Date.now() + 22 * 60e3; let ultimo = '';
for (;;) { const s = await p.evaluate(() => ({ fim: !!(window.PARTES_ || window.CUSTO_ && document.querySelector('table')), l: window.LINHA })); if (s.l && s.l !== ultimo) console.log('medindo', ultimo = s.l); if (s.fim) break; if (erros.length || Date.now() > fim) { console.error('A tabela não chegou ao fim. Erros:', erros.join(' | ')); process.exit(1); } await new Promise(r => setTimeout(r, 500)); }
const { conta, T, nomes } = await p.evaluate(() => ({ conta: window.CONTA, T: window.PARTES_ || window.CUSTO_.T, nomes: window.CUSTO_?.nomes }));
let ruins = 0; const ruim = t => { ruins++; console.log('RUIM', t); };
// no ?custo, a primeira e a última linha não têm com o que comparar
if (T.some((l, i) => l.length !== 7 || l.slice(1).some((x, k) => !/\d/.test(x) && !(custo && k % 3 === 2 && (!i || i === T.length - 1))))) ruim('linha incompleta na tabela'); console.log(T.length, 'linhas na tabela');
const igual = (...l) => k => l.includes(k.replace(/^aL,/, 'aP,'));
const SOME = {
  'sem prédios': igual('aP,aN,aC,aU,aW', 'aP,aN,aT,aC,aU,aW'), 'sem ruas e calçadas': igual('aP,aN', 'aP,aN,aA', 'aP,aN,aA,aE', 'aP,aN,aA,aE,aJ', 'aP,aN,aC'), 'sem terreno': igual('aP,aI'),
  'sem árvores de perto': igual('aP,aN,aC,aU,aI,aG'), 'sem árvores de longe': igual('aP,aI,aG longe'), 'sem objetos da rua': igual('aP,aN,aT,aC,aU,aW,aI,aG'), 'sem carros': igual('aP,aN,aT,aC,aW'), 'sem gente e bichos': k => /aX/.test(k),
  'sem arbustos e cercas vivas': k => igual('aP,aN,aT,aC,aU,aW,aI,aG s8', 'aP,aI,aG', 'aP,aL,aI', 'aP,aL,aI,aG', 'aP,aN,aT,aI,aG')(k),
};
if (custo) {
  const faltam = ['prédio', 'terreno', 'rua', 'árvore', 'retrato', 'planta', 'objeto', 'gente', 'carro', 'céu'].filter(n => !nomes.includes(n)); if (faltam.length) ruim('não reconheceu: ' + faltam.join(', ')); else console.log('ok: reconheceu cada parte da cidade'); if (!encurtou) console.log('aviso: mediu pelo tempo inteiro');
  for (const l of T) console.log(l.join(' | '));
} else for (const lugar of ['avenida à noite', 'praça de dia']) {
  const tudo = conta[`${lugar}: tudo ligado`] || {}; if (!Object.keys(tudo).length) { ruim(`${lugar}: nada contado com tudo ligado`); continue; }
  for (const [linha, e] of Object.entries(SOME)) {
    const c = conta[`${lugar}: ${linha}`]; if (!c) { ruim(`${lugar}: ${linha}: nada contado`); continue; }
    const devia = Object.keys(tudo).filter(e), ficou = devia.filter(k => c[k]), sumiu = Object.keys(tudo).filter(k => /,/.test(k) && !e(k) && !c[k]);
    if (ficou.length) ruim(`${lugar}: ${linha}: continuou desenhando ${ficou.join(' e ')}`);
    if (sumiu.length) ruim(`${lugar}: ${linha}: sumiu também ${sumiu.join(' e ')}`);
    if (!ficou.length && !sumiu.length) console.log(devia.length ? 'ok' : 'nada para tirar', `${lugar}: ${linha}`, devia.map(k => `${k} ×${tudo[k]}`).join('; '));
  }
}
if (botao) {
  if (!await p.evaluate(() => document.querySelectorAll('table tr').length === 17)) ruim('a tabela não está na tela');
  await toca('Voltar pro jogo'); await p.waitForURL(u => !/partes|custo/.test(String(u)), { timeout: 60e3 }); await pronto(); if (await p.evaluate(() => !!document.querySelector('table'))) ruim('a tabela ficou por cima do jogo');
  await p.evaluate(`${jogar}.click()`); await p.waitForFunction(`!(${jogar}) && window.READY`, null, { timeout: 120e3, polling: 500 }); await p.waitForTimeout(3000); console.log('ok: volta ao jogo normal e Jogar entra na cidade');
}
if (erros.length) ruim('erro na página: ' + erros.join(' | '));
await b.close(); console.log(ruins ? `${ruins} defeitos` : `O ${custo ? 'Benchmark' : '?partes'} está certo`); process.exit(ruins ? 1 : 0);
