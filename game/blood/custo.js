// Quanto a placa gasta com cada parte do quadro, em ms: ?custo. Ao contrário de ?partes, não conta quadros por segundo: pinta vários quadros seguidos,
// espera a placa terminar e divide o tempo, então serve também onde o jogo já bate no limite da tela. São vários de uma vez porque o relógio do Safari só anda de 1 em 1 ms. Cada linha é comparada com o quadro inteiro medido logo antes e logo depois,
// porque o aparelho quente vai ficando mais lento. A imagem sai errada de propósito enquanto mede. Só é baixado quando pedido.
const espera = s => new Promise(r => setTimeout(r, s * 1000)), v1 = x => x.toFixed(1).replace('.', ',');
const LUGARES = [['avenida à noite', 29.5, -70.3, -2.29, 22], ['praça de dia', 41, -28, 0, 15]];
// cada linha é comparada com o quadro inteiro em pares alternados e curtos, para o calor e o relógio do aparelho não entrarem na conta: até 8 pares de 4 quadros de cada lado,
// ou 4 pares em aparelho lento. Onde a tela é refeita a cada troca (amostras e tamanho), 3 pares de 10
const LOTE = 4, PARES = 8, POUCOS = 4, BASTA = 1600, REFAZ = [3, 10];
// `uTeste` liga cada desvio dentro dos programas da cena; com 0 a conta é a de sempre
const LISA = 1, SOMBRA = 2, NEVOA = 4, REFLEXO = 8, POSTES = 16, FOTOS = 32, SO_POSTES = 64, SO_FAROIS = 128, PISOS = 256;
const sem = (...l) => ({ some: d => d.c && l.includes(d.q) });
const PARTES = [
  ['nada mudado', {}],
  ['pontos de uma cor só', { teste: LISA }],
  ['prédios de uma cor só', { teste: LISA, de: 'prédio' }], ['terreno de uma cor só', { teste: LISA, de: 'terreno' }], ['ruas de uma cor só', { teste: LISA, de: 'rua' }],
  ['sem ler a sombra', { teste: SOMBRA }],
  ['sem névoa', { teste: NEVOA }],
  ['sem reflexo e luz do céu', { teste: REFLEXO }],
  ['sem postes e faróis', { teste: POSTES }],
  ['sem fotos dos materiais', { teste: FOTOS }],
  ['bordas com 4 amostras', { amostras: 4 }],
  ['sem suavizar as bordas', { amostras: 0 }],
  ['sem pintar os pontos', { tesoura: true }],
  ['1 triângulo por desenho', { um: true }],
  ['sem desenhar nada', { some: () => true }],
  ['sombra vazia', { some: d => d.s }],
  ['sem os efeitos depois da cena', { some: d => d.t }],
  ['sem prédios', sem('prédio')], ['sem ruas e calçadas', sem('rua')], ['sem terreno', sem('terreno')], ['sem árvores de perto', sem('árvore')], ['sem plantas', sem('planta')],
  ['sem árvores de longe', sem('retrato')], ['sem objetos da rua', sem('objeto')], ['sem gente', sem('gente')], ['sem carros', sem('carro')], ['sem céu', sem('céu')],
  ['metade dos triângulos', { parte: .5 }], ['um quarto dos triângulos', { parte: .25 }], ['sem pintar, metade dos triângulos', { parte: .5, tesoura: true }], ['sombra com metade dos triângulos', { parte: .5, de: 'sombra' }],
  ['com metade dos pontos', { escala: Math.SQRT1_2 }],
  ['com o dobro dos pontos', { escala: Math.SQRT2 }],
];
// `?custo=provas`: poucas linhas, para repetir várias vezes. As que não mudam nada mostram o quanto a medida balança
const PROVAS = [
  ['nada mudado', {}], ['pontos de uma cor só', { teste: LISA }],
  ['prédios de uma cor só', { teste: LISA, de: 'prédio' }],
  ['terreno de uma cor só', { teste: LISA, de: 'terreno' }],
  ['ruas de uma cor só', { teste: LISA, de: 'rua' }],
  ['árvores de perto de uma cor só', { teste: LISA, de: 'árvore' }],
  ['plantas de uma cor só', { teste: LISA, de: 'planta' }],
  ['árvores de longe de uma cor só', { teste: LISA, de: 'retrato' }],
  ['objetos da rua de uma cor só', { teste: LISA, de: 'objeto' }],
  ['carros de uma cor só', { teste: LISA, de: 'carro' }],
  ['gente de uma cor só', { teste: LISA, de: 'gente' }],
  ['céu de uma cor só', { teste: LISA, de: 'céu' }],
  ['sem ler a sombra', { teste: SOMBRA }], ['sem névoa', { teste: NEVOA }], ['sem reflexo e luz do céu', { teste: REFLEXO }], ['sem postes e faróis', { teste: POSTES }], ['sem fotos dos materiais', { teste: FOTOS }],
  ['sem fotos de rua, terreno e parede', { teste: PISOS }],
  ['sem postes', { teste: SO_POSTES }], ['sem faróis', { teste: SO_FAROIS }],
  ...['prédio', 'terreno', 'rua', 'árvore', 'planta', 'objeto', 'carro', 'gente'].map(q => [`${q}: 1 triângulo por desenho`, { um: true, de: q }]), ['sombra: 1 triângulo por desenho', { um: true, de: 'sombra' }], ['sombra vazia', { some: d => d.s }],
  ['sem borda macia nas folhas', { firme: true }], ['1 triângulo por desenho', { um: true }], ['nada mudado, de novo', {}],
];
// `?custo=triangulos`, na tela do Benchmark, para caber num print do celular e ficar guardada: o tempo cresce com os triângulos, com os desenhos ou com os pontos da tela? Cada desenho sai com uma parte dos triângulos dele, na mesma quantidade de desenhos.
// É a conta que diz, no celular, quanto renderia uma malha mais simples, e ela não se tira das medidas do computador
const TRIANGULOS = ['nada mudado', 'metade dos triângulos', 'um quarto dos triângulos', '1 triângulo por desenho', 'sem desenhar nada', 'sem pintar os pontos', 'sem pintar, metade dos triângulos', 'pontos de uma cor só', 'sombra vazia', 'sem suavizar as bordas', 'com metade dos pontos', 'com o dobro dos pontos', 'nada mudado, de novo'];
// as linhas do Benchmark de Opções, que tem de caber num print do celular
const CURTAS = ['nada mudado', 'pontos de uma cor só', 'prédios de uma cor só', 'terreno de uma cor só', 'sem ler a sombra', 'sem postes e faróis', 'bordas com 4 amostras', 'sem pintar os pontos', 'sem desenhar nada', 'sombra vazia', 'sem os efeitos depois da cena', 'sem árvores de perto', 'sem plantas'];
// quem é o programa, pelos nomes que ele recebe por vértice, como em partes.js; a cidade e o que fica na frente dela têm nomes iguais nas duas formas de lugar
const quem = (l, v, f) => { const a = l.replace(/^aL,/, 'aP,'); return a === 'aP,aN,aC,aU,aW' || a === 'aP,aN,aT,aC,aU,aW' ? 'prédio' : a === 'aP,aI' ? 'terreno' : a === 'aP,aN,aT,aC,aW' ? 'carro' : a === 'aP,aI,aG' && /uJ\.x-12/.test(v) ? 'retrato' : a === 'aP,aN,aC,aU,aI,aG' ? 'árvore' : /aX/.test(a) ? 'gente' : a === 'aP,aN,aT,aC,aU,aW,aI,aG' ? /float s8\(/.test(v) ? 'planta' : 'objeto' : /aI|aG/.test(a) ? 'planta' : /^aP,aN(,aC|,aA|$)/.test(a) ? 'rua' : !a && /ceu|nuvem/i.test(f) ? 'céu' : ''; };
const nomes = new WeakMap(), lugares = new WeakMap();
/// Põe os desvios no texto de um programa da cena.
export function marca(f) {
  const s = f.match(/out vec4 (\w+)/); if (!s) return f;
  const poe = (de, por) => { f = f.replace(de, m => m + por); };
  poe(/float sombra\(vec3 P,vec3 N\)\{/, 'if((uTeste&2)!=0)return 1.;'); poe(/vec3 nevoa\(vec3 c,vec3 P\)\{/, 'if((uTeste&4)!=0)return c;');
  poe(/vec3 env\(vec3 d,float R\)\{/, 'if((uTeste&8)!=0)return vec3(.2);'); poe(/vec3 irr\(vec3 d\)\{/, 'if((uTeste&8)!=0)return vec3(.2);');
  poe(/void acesas\([^)]*\)\{E=Ef=B0=B1=vec3\(0\.\);/, 'if((uTeste&16)!=0)return;');
  f = f.replace('if(acende>0.&&k.x>=0', 'if((uTeste&64)==0&&acende>0.&&k.x>=0').replace('int nf=int(uC[37].w+.5);', 'int nf=(uTeste&128)!=0?0:int(uC[37].w+.5);');
  poe(/void esc[GL]?\(int l,vec2 p[^)]*\)\{/, 'if((uTeste&256)!=0){mA=mB=vec4(.5);return;}'); poe(/vec2 escL\(vec2 q\)\{/, 'if((uTeste&256)!=0){mA=mB=vec4(.5);return vec2(.5);}');
  poe(/void le\(int k,vec2 u\)\{/, 'if((uTeste&32)!=0){mA=mB=vec4(.5);return;}'); poe(/void esc_\(int l,vec2 p\)\{/, 'if((uTeste&32)!=0){mA=mB=vec4(.5);return;}');
  return f.replace(/precision highp float;/, m => m + 'uniform highp int uTeste;').replace(/void main\(\)/, 'void inteiro_()') + `\nvoid main(){if((uTeste&1)!=0){${s[1]}=vec4(.2,.25,.3,1.);return;}inteiro_();}\n`;
}
export function anota(p, v, f) { nomes.set(p, quem([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v, f)); }

/// `fora`: quem mostra no lugar desta página, para o Benchmark. `passo(texto)` a cada linha, `salva(T, texto)` com a tabela até ali, e `fim(T, nota)`.
/// Cada linha de T: nome e, por lugar, fps e ms do quadro sem aquela parte e a diferença no tempo, em %.
export async function mede({ tela, gl, versao, quadro, vai, entra, escala, base, livre, fora }) {
  while (!window.READY) await espera(.1);
  livre(); // o diário da memória devolve as funções da placa ao parar, e levaria junto as trocas daqui
  const d = { s: false, t: false, c: false, q: '' }, ligados = new Set(); let regra = null, alvo = null, lado = [0, 0], mapa = 0, contados = 0;
  // a cena é o que se pinta com a profundidade ligada; no computador o alvo dela é menor que a tela, então o tamanho não serve
  let fundo = gl.isEnabled(gl.DEPTH_TEST); const olha = () => { d.s = !!alvo && lado[0] === lado[1] && lado[0] >= 512; if (d.s) mapa = lado[0]; d.c = !!alvo && !d.s && fundo; d.t = !!alvo && !d.s && !fundo; };
  const antes = (k, f) => { const v = gl[k].bind(gl); gl[k] = (...a) => { f(...a); return v(...a); }; };
  const usa = gl.useProgram.bind(gl); gl.useProgram = p => { usa(p); if (!p) return; d.q = nomes.get(p) || ''; if (!lugares.has(p)) lugares.set(p, gl.getUniformLocation(p, 'uTeste')); const l = lugares.get(p); if (l) gl.uniform1i(l, d.s || regra?.de && regra.de !== d.q ? 0 : regra?.teste || 0); };
  antes('bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) { alvo = f; olha(); } }); antes('enable', x => { if (x === gl.DEPTH_TEST) { fundo = true; olha(); } }); antes('disable', x => { if (x === gl.DEPTH_TEST) { fundo = false; olha(); } }); antes('viewport', (x, y, w, h) => { lado = [w, h]; olha(); });
  // os alvos com amostras: guarda como foram feitos, para refazer sem amostras e de volta
  const am = gl.renderbufferStorageMultisample.bind(gl); let feitos = []; gl.renderbufferStorageMultisample = (a, n, ...r) => { const b = gl.getParameter(gl.RENDERBUFFER_BINDING); feitos = feitos.filter(x => x[0] !== b); feitos.push([b, n, r]); am(a, n, ...r); };
  antes('deleteRenderbuffer', b => { feitos = feitos.filter(x => x[0] !== b); });
  const amostras = n => { for (const [b, m, r] of feitos) { gl.bindRenderbuffer(gl.RENDERBUFFER, b); am(gl.RENDERBUFFER, n ?? m, ...r); } };
  const passa = () => { if (regra?.some?.(d)) return false; if (d.c) ligados.add(d.q); contados++; return true; };
  const vale = () => !regra.de || regra.de === (d.s ? 'sombra' : d.c ? d.q : ''), corta = () => regra?.um && vale();
  // `parte`: só o começo de cada malha, em triângulos inteiros e nunca menos de um; as cópias ficam todas. Vale na sombra e na cena, e não no que é tela inteira ou efeito
  const menos = n => Math.max(3, Math.floor(n * regra.parte / 3) * 3), parte = () => regra?.parte && (d.s || d.c) && vale();
  const desenho = (k, um, pouco) => { const v = gl[k].bind(gl); gl[k] = (...a) => { if (passa()) v(...(k === 'drawArrays' ? a : corta() ? um(a) : parte() ? pouco(a) : a)); }; };
  desenho('drawElements', a => [a[0], 3, a[2], a[3]], a => [a[0], menos(a[1]), a[2], a[3]]); desenho('drawArrays'); desenho('drawElementsInstanced', a => [a[0], 3, a[2], a[3], 1], a => [a[0], menos(a[1]), a[2], a[3], a[4]]); desenho('drawArraysInstanced', a => [a[0], a[1], 3, 1], a => [a[0], a[1], menos(a[2]), a[3]]);
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) { const v = md.multiDrawElementsWEBGL.bind(md); md.multiDrawElementsWEBGL = (m, c, ...r) => { if (passa()) v(m, corta() ? new Int32Array(c.length).fill(3) : parte() ? Int32Array.from(c, menos) : c, ...r); }; }
  const liga = gl.enable.bind(gl); gl.enable = x => { if (!regra?.firme || x !== gl.SAMPLE_ALPHA_TO_COVERAGE) liga(x); };
  window.PARADO = 1; let passo = 1 / 60, proc = 0; const px = new Uint8Array(4), pinta = (n = 1) => { const t = performance.now(); for (let i = 0; i < n; i++) quadro(passo); proc = (performance.now() - t) / n; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / n; };
  // botões e placar ficam fora da tela enquanto mede: juntar a página também gasta placa
  const escondido = document.createElement('style'); escondido.textContent = 'body>:not(#game):not([data-medida]),#game>:not(#tela){visibility:hidden!important}'; document.head.append(escondido);
  entra(); // sem sair da capa, a câmera é a dela, e não a de quem está na rua
  escala(base * .9); pinta(); escala(base); pinta(); // refaz os alvos, agora anotados
  const meio = l => l.sort((a, b) => a - b)[l.length >> 1];
  const poe_ = r => { regra = r; if (r.tesoura) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } if ('amostras' in r) amostras(r.amostras); if (r.escala) escala(base * r.escala); };
  const tira = r => { if (r.tesoura) gl.disable(gl.SCISSOR_TEST); if ('amostras' in r) amostras(); if (r.escala) escala(base); regra = null; };
  const inteiro = async () => { const l = [], c = []; pinta(3); for (let i = 0; i < PARES; i++) { l.push(pinta(LOTE)); c.push(proc); await espera(0); } return [meio(l), meio(c)]; };
  // devolve o meio dos tempos sem a parte e o meio das razões de cada par, para um tropeço do aparelho não contar. Quem vai primeiro se alterna
  const compara = async r => {
    const refaz = 'amostras' in r || r.escala, [pares, lote] = refaz ? REFAZ : [PARES, LOTE], ms = [], razao = []; let t = 0;
    const sem = () => { poe_(r); pinta(refaz ? 3 : 1); const m = pinta(lote); tira(r); return m; }, com = () => { pinta(refaz ? 3 : 1); return pinta(lote); };
    for (let i = 0; i < pares && (refaz || i < POUCOS || t < BASTA); i++) { const s0 = i % 2 ? sem() : 0, c = com(), s = i % 2 ? s0 : sem(); ms.push(s); razao.push(s / c); t += (s + c) * lote; await espera(0); }
    await espera(.1); return [meio(ms), meio(razao)];
  };
  const modo = new URLSearchParams(location.search).get('custo'), partes = modo === 'triangulos' ? PARTES.filter(p => TRIANGULOS.includes(p[0])).sort((a, b) => TRIANGULOS.indexOf(a[0]) - TRIANGULOS.indexOf(b[0])).concat([['nada mudado, de novo', {}]]) : fora ? PARTES.filter(p => CURTAS.includes(p[0])) : modo === 'provas' ? PROVAS : PARTES, caixa = document.createElement('div'); caixa.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:11px/1.35 system-ui,sans-serif;padding:8px 16px;max-height:100%;overflow:auto'; caixa.dataset.medida = ''; if (!fora) document.body.append(caixa);
  const T = [['tudo ligado, no começo'], ...partes.map(p => [p[0]]), ['tudo ligado, no fim'], ['só o processador']], diz = t => fora ? fora.passo(t) : caixa.textContent = t, poe = (i, m, dif) => T[i].push(v1(1000 / m), v1(m), dif);
  for (const [nome, x, z, yaw, hora] of LUGARES) {
    diz(`Medindo ${nome}`); passo = 1 / 60; vai(x, z, yaw, hora); for (let i = 0; i < 400; i++) { pinta(); if (i % 5 === 0) await espera(0); }
    passo = -1; // daqui em diante o mundo fica parado: carro e gente andando mudariam o quadro de uma linha para a outra
    poe(0, (await inteiro())[0], '');
    for (const [i, [parte, r]] of partes.entries()) { const t = `${nome}: ${parte}`; diz(`Medindo ${t} (${i + 1} de ${partes.length})`); const [m, k] = await compara(r); poe(i + 1, m, `${Math.round((k - 1) * 100)}%`); fora?.salva(T, t); }
    const [m, c] = await inteiro(); poe(T.length - 2, m, ''); T.at(-1).push('', v1(c), `${Math.round(c / m * 100)}%`);
  }
  escondido.remove(); window.PARADO = 0; const pontos = `${tela.width}×${tela.height}`, nota = `${pontos} · sombra ${mapa}`; window.CUSTO_ = { T, nomes: [...ligados], pontos };
  if (fora) return fora.fim(T, nota);
  caixa.textContent = ''; caixa.style.inset = '0'; const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums';
  for (const [i, l] of [['', ...LUGARES.flatMap(l => [`${l[0]}, fps`, 'ms', 'diferença'])], ...T].entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 10px 0 0;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); }
  const p = document.createElement('div'); p.textContent = `Tempo até a placa terminar o quadro, e os quadros por segundo que ele daria sem o limite da tela. Diferença no tempo: contra o quadro inteiro, em pares alternados. ${nota} · Blood ${versao}`; caixa.append(q, p);
}
