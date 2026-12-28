// Imita um Android de placa limitada e confere que o jogo abre e pinta. Uso: node tests/blood/android.mjs [pasta para as fotos]
// 1. A placa Mali recusa tabela escrita dentro do programa (game/blood/tabelas.js): nenhum programa pode chegar nela com uma. Aqui a placa aceita, por isso o texto é que é conferido.
// 2. Sem EXT_color_buffer_float a cena tem que ser pintada em outro formato (game/blood/aparelho.js), e a praça tem que sair igual à do celular comum.
// 3. Foto sem compressão ocupa mais que o dobro da memória e fechava a página num Galaxy: com o shader da compressão recusado, o processador monta os blocos (game/blood/aperta.js), e a praça sai igual.
// 4. Placa que o sistema desliga: a página avisa e abre de novo sozinha.
// 5. Placa fraca (aqui, a que diz ser uma Mali-G57) usa programas próprios, mais curtos (#define FRACO), e a praça tem que continuar parecida.
// 6. O que o ponto e o pixel leem com o mesmo nome tem que ter a mesma precisão nos dois: esta placa aceita diferente, outras recusam o programa inteiro.
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { createRequire } from 'module';
const { chromium } = createRequire('/usr/lib/node_modules/')('playwright'), R = path.resolve(import.meta.dirname, '../../game'), FOTOS = process.argv[2], M = { html: 'text/html', js: 'text/javascript', css: 'text/css', wasm: 'application/wasm', json: 'application/json', webp: 'image/webp' };
const s = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/blood/vazia') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(''); } if (u.endsWith('/')) u += 'index.html'; const f = path.join(R, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
let ruins = 0; const confere = (ok, nome, mais = '') => { console.log(ok ? 'ok' : 'RUIM', nome, mais); if (!ok) ruins++; };
const b = await chromium.launch({ args: ['--use-gl=angle', process.platform === 'darwin' ? '--use-angle=metal' : '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// as fotos que um programa lê, com a precisão de cada uma, depois de resolver os #ifdef
function fotosDe(t) {
  const nomes = new Set(), pilha = [], fotos = new Map(); let padrao = 'lowp';
  for (const l of t.split('\n')) {
    const d = /^\s*#\s*(ifdef|ifndef|if|else|elif|endif|define)\b\s*(\w*)/.exec(l), vale = pilha.every(x => x);
    if (d) { const [, c, n] = d; if (c === 'define') vale && nomes.add(n); else if (c === 'ifdef') pilha.push(nomes.has(n)); else if (c === 'ifndef') pilha.push(!nomes.has(n)); else if (c === 'if') pilha.push(true); else if (c === 'else') pilha.push(!pilha.pop()); else if (c === 'endif') pilha.pop(); continue; }
    if (vale) for (const m of l.matchAll(/precision (\w+) sampler2D;|uniform (?:(\w+) )?sampler2D ([^;]+);/g)) if (m[1]) padrao = m[1]; else for (const n of m[3].split(',')) fotos.set(n.trim(), m[2] || padrao);
  }
  return fotos;
}
const TABELA = /\b(?:float|uint|u?vec[234]|mat[234])\s*\[\d*\]\s*\(/;

async function abre(nome, android, placa = '') {
  const c = await b.newContext({ viewport: { width: 480, height: 216 }, hasTouch: true, isMobile: true, ...android ? { userAgent: 'Mozilla/5.0 (Linux; Android 13; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' } : { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0.0.0' } }), p = await c.newPage();
  p.on('pageerror', e => confere(false, nome + ': erro na página', String(e).slice(0, 300)));
  await p.addInitScript(([android, placa]) => {
    const P = WebGL2RenderingContext.prototype, pede = P.getExtension, texto = P.shaderSource, diz = P.getParameter; window.TEXTOS = []; window.PARES = []; if (placa) P.getParameter = function (k) { return k === 37446 ? placa : diz.call(this, k); };
    if (android) P.getExtension = function (n) { return ['EXT_color_buffer_float', 'OES_texture_float_linear', 'EXT_texture_compression_bptc', 'WEBGL_compressed_texture_etc'].includes(n) ? null : pede.call(this, n); };
    P.shaderSource = function (h, t) { TEXTOS.push(t); h.texto = t; if (android && t.includes('void pontas(')) t = t.replace('void main', 'recusado void main'); return texto.call(this, h, t); };
    const junta = P.linkProgram; P.linkProgram = function (p) { PARES.push(this.getAttachedShaders(p).map(h => h.texto || '')); return junta.call(this, p); };
    let semente = 7; Math.random = () => (semente = semente * 16807 % 2147483647) / 2147483647;
  }, [android && !placa, placa]);
  await p.goto(`http://127.0.0.1:${s.address().port}/blood/?teste&mudo&escala=.5`); await p.waitForFunction('window.T&&T.jogo', null, { timeout: 90000, polling: 200 });
  // abre sem pintar, que aqui é lento, e pinta só os últimos quadros. Quantos quadros a abertura leva depende da máquina, e com eles andam a hora e a câmera:
  // antes da foto as duas páginas vão para o mesmo lugar, na mesma hora, e esperam o lugar ficar pronto: antes disso o jogo não pinta e a foto sai preta
  // com tela de dedo a abertura ainda vira a vista para os quatro lados, para a placa montar os programas (aquece, em ponte.js): quem começa antes do READY fotografa outro lado
  // o tempo do jogo muda sozinho a cada poucos minutos: sem tempo seco a cada quadro, a página que demorou mais pegava chuva e saía cinza
  // o mapinha fica fora da foto: o zoom dele anda aos poucos, e nas duas páginas parava em pontos diferentes
  // o mapa de sombra guardado pode ter sido feito com a pintura calada, sem nada dentro: sem ele, sete quadros refazem as três faixas
  const foto = await p.evaluate(`(async()=>{const G=T.gl,md=G.getExtension('WEBGL_multi_draw'),comeco=Date.now(),fim=comeco+240000;let pinta=0;
    for(const k of ['drawElementsInstanced','drawElements']){const v=G[k].bind(G);G[k]=(...a)=>{if(pinta)v(...a)}}if(md){const v=md.multiDrawElementsWEBGL.bind(md);md.multiDrawElementsWEBGL=(...a)=>{if(pinta)v(...a)}}
    const espera=async()=>{while(T.n(0)!==1||T.n(10)!==0&&Date.now()<comeco+60000){if(Date.now()>fim)return false;T.e.jogo_tempo(T.jogo,0,-1);T.quadro(.05);await new Promise(r=>setTimeout(r,10))}return true},vai=()=>T.e.jogo_vai(T.jogo,20,-20,0,12);
    try{await T.pronto(240000,()=>T.e.jogo_tempo(T.jogo,0,-1))}catch{return null}if(!await espera())return null;T.e.jogo_estado(T.jogo,1);vai();if(!await espera())return null;vai();while(T.n(0)!==1){if(Date.now()>fim)return null;T.quadro(.001);await new Promise(r=>setTimeout(r,10))}while(G.getError());T.e.jogo_mapinha(T.jogo,0,0,0,0);pinta=1;T.e.jogo_sem_guarda(T.jogo);for(let i=0;i<7;i++)T.quadro(.001);const erro=G.getError(),w=G.drawingBufferWidth,h=G.drawingBufferHeight,v=new Uint8Array(w*h*4);T.quadro(.001);G.readPixels(0,0,w,h,G.RGBA,G.UNSIGNED_BYTE,v);const url=document.getElementById('tela').toDataURL('image/jpeg',.9);pinta=0;
    const N=12,q=Array(N*N*3).fill(0),n=Array(N*N).fill(0);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*N/h|0)*N+(x*N/w|0);n[k]++;for(let c=0;c<3;c++)q[k*3+c]+=v[(y*w+x)*4+c]}
    return{url,q:q.map((x,i)=>x/n[i/3|0]),erro,placa:PLACA(),programas:TEXTOS.length}})()`);
  confere(foto && foto.erro === 0, nome + ': abre e pinta sem erro da placa', foto ? `erro ${foto.erro} · ${foto.placa}` : 'não abriu'); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, `android-${nome}.png`), timeout: 60000 });
  return { p, foto };
}
const [comum, fraco] = await Promise.all([abre('comum', false), abre('limitado', true)]);
if (comum.foto && fraco.foto) {
  confere(/RGBA16F/.test(fraco.foto.placa) && /R11F/.test(comum.foto.placa), 'troca o formato da cor só onde falta'); confere(/nenhum desenho recusado/.test(fraco.foto.placa), 'nenhum programa recusado'); confere(/ASTC pelo processador/.test(fraco.foto.placa), 'compressão recusada vai para o processador');
  const media = fraco.foto.q.reduce((a, x) => a + x, 0) / fraco.foto.q.length, dif = fraco.foto.q.reduce((a, x, i) => a + Math.abs(x - comum.foto.q[i]), 0) / fraco.foto.q.length;
  const igual = media > 40 && dif < 4; let onde = '';
  // na falha, as duas fotos ficam guardadas para ver o que mudou
  if (!igual) { const d = FOTOS || fs.mkdtempSync(path.join(os.tmpdir(), 'praca-android-')); for (const [n, f] of [['comum', comum.foto], ['limitado', fraco.foto]]) fs.writeFileSync(path.join(d, `praca-${n}.jpg`), Buffer.from(f.url.split(',')[1], 'base64')); onde = `, fotos em ${d}`; }
  confere(igual, 'a praça sai igual', `claro ${media.toFixed(1)}, diferença média ${dif.toFixed(2)} de 255${onde}`);
}
const curta = await abre('fraca', true, 'ANGLE (ARM, Mali-G57 MC2, OpenGL ES 3.2)');
if (comum.foto && curta.foto) {
  confere(/luz curta/.test(curta.foto.placa) && /nenhum desenho recusado/.test(curta.foto.placa) && !/luz curta/.test(comum.foto.placa), 'programas curtos só na placa fraca', curta.foto.placa);
  const dif = curta.foto.q.reduce((a, x, i) => a + Math.abs(x - comum.foto.q[i]), 0) / curta.foto.q.length; confere(dif < 8, 'a praça sai parecida na placa fraca', `diferença média ${dif.toFixed(2)} de 255`);
}
const trocadas = []; for (const p of [comum.p, fraco.p, curta.p]) for (const [v, f] of await p.evaluate('PARES')) { const a = fotosDe(v), b = fotosDe(f); for (const [n, x] of a) if (b.has(n) && b.get(n) !== x) trocadas.push(`${n}: ${x} e ${b.get(n)}`); }
confere(!trocadas.length, 'a mesma precisão nos pontos e nos pixels', [...new Set(trocadas)].join(', '));
await curta.p.close();
// os textos da compressão (aperta.js) para placa de computador também estão aqui, porque esta placa aceita BC7; no Android eles não são usados
const presos = (await fraco.p.evaluate('TEXTOS')).filter(t => TABELA.test(t) && !/uvec4 sete\(/.test(t)).map(t => TABELA.exec(t)[0] + ' em ' + t.slice(TABELA.exec(t).index - 40, TABELA.exec(t).index + 40).replace(/\n/g, ' '));
confere(!presos.length, 'nenhuma tabela dentro dos programas', presos.slice(0, 3).join(' | '));
await fraco.p.evaluate(() => { window.VELHA = 1; T.gl.getExtension('WEBGL_lose_context').loseContext(); });
const voltou = await fraco.p.waitForFunction('!window.VELHA', null, { timeout: 15000, polling: 200 }).then(() => true, () => false); confere(voltou, 'abre de novo quando a placa é desligada');
if (voltou) confere(await fraco.p.waitForFunction(`JSON.parse(localStorage.gtasl_opt||'{}').q===0`, null, { timeout: 15000, polling: 200 }).then(() => true, () => false), 'volta no gráfico leve'); // a página nova escolhe o gráfico só depois de baixar os programas
// cada caminho da compressão, numa imagem com cor, degrau e transparência: o que volta da placa tem que parecer com o que foi
const v = await b.newPage(); await v.goto(`http://127.0.0.1:${s.address().port}/blood/vazia`);
for (const [nome, sem, recusa, tipo] of [['inteira', [], '', 'ASTC'], ['sem EAC', ['WEBGL_compressed_texture_etc'], '', 'ASTC também no relevo'], ['EAC recusado', [], 'uvec2 um(int', 'ASTC também no relevo'], ['shaders recusados', [], 'void pontas(', 'ASTC pelo processador']]) {
  const r = await v.evaluate(async ([sem, recusa]) => {
    const gl = document.createElement('canvas').getContext('webgl2'), pede = gl.getExtension.bind(gl), texto = gl.shaderSource.bind(gl); gl.getExtension = n => /bptc|rgtc/.test(n) || sem.includes(n) ? null : pede(n); gl.shaderSource = (h, t) => texto(h, recusa && t.includes(recusa) ? t.replace('void main', 'recusado void main') : t);
    const C = (await import('./aperta.js')).compressorDe(gl), N = 256, d = new Uint8ClampedArray(N * N * 4); if (!C) return { tipo: 'nada' };
    for (let i = 0; i < N * N; i++) { const x = i % N, y = i / N | 0; d.set([128 + 90 * Math.sin(x * .1) + 20 * Math.sin(y * .9), 128 + 80 * Math.cos(y * .07 + x * .02), (x >> 5 & 1) * 160 + 40, y < 128 ? 255 : 255 * Math.abs(Math.sin(x * .05))], i * 4); }
    let pior = 0; for (const dois of [false, true]) {
      const t = gl.createTexture(), a = gl.createTexture(), f = gl.createFramebuffer(), p = gl.createProgram(), r = new Uint8Array(N * N * 4); C(t, new ImageData(d, N, N), false, dois); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      for (const [k, s] of [[gl.VERTEX_SHADER, 'void main(){gl_Position=vec4(vec2(gl_VertexID<<1&2,gl_VertexID&2)*2.-1.,0.,1.);}'], [gl.FRAGMENT_SHADER, 'precision highp float;uniform sampler2D u;out vec4 o;void main(){o=texelFetch(u,ivec2(gl_FragCoord.xy),0);}']]) { const h = gl.createShader(k); texto(h, '#version 300 es\n' + s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, a); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a, 0); gl.useProgram(p); gl.viewport(0, 0, N, N); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, r); gl.activeTexture(gl.TEXTURE0);
      let e = 0, n = 0; for (let i = 0; i < r.length; i++) if (!dois || i % 4 < 2) { e += (r[i] - d[i]) ** 2; n++; } pior = Math.max(pior, Math.sqrt(e / n));
    } return { tipo: C.tipo, pior, erro: gl.getError() };
  }, [sem, recusa]);
  confere(r.tipo === tipo && r.pior < 6 && !r.erro, 'compressão ' + nome, JSON.stringify(r));
}
await b.close(); process.exit(ruins ? 1 : 0);
