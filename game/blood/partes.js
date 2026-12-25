// O que pesa na placa do celular: ?partes desliga uma parte do quadro de cada vez, em dois lugares, e mostra tudo num quadro que cabe num print.
// A imagem sai errada de propósito enquanto mede. Só é baixado quando pedido. A primeira volta se repete no fim: se piorou, foi o aparelho que esquentou.
const espera = s => new Promise(r => setTimeout(r, s * 1000)), v1 = x => x.toFixed(1).replace('.', ',');
const LUGARES = [['avenida à noite', 60, -85, 2, 22], ['praça de dia', 41, 48, -.84, 15]];
// cada parte diz quais desenhos caem: s = no mapa de sombra, t = passe de tela cheia num alvo menor, q = o que o programa desenha (ver `quem`)
const sem = (...l) => ({ some: d => !d.s && l.includes(d.q) });
const PARTES = [
  ['tudo ligado', null],
  ['sombra vazia, mapa refeito', { some: d => d.s }],
  ['sem prédios', sem('prédio')],
  ['sem ruas e calçadas', sem('rua')],
  ['sem terreno', sem('terreno')],
  ['sem árvores de perto', sem('árvore')],
  ['sem arbustos e cercas vivas', sem('planta')],
  ['sem árvores de longe', sem('retrato')],
  ['sem objetos da rua', sem('objeto')],
  ['sem gente e bichos', sem('gente')],
  ['sem carros', sem('carro')],
  ['sem as sete de cima', sem('terreno', 'árvore', 'planta', 'retrato', 'objeto', 'gente', 'carro')],
  ['nada desenhado', { limpa: () => true, some: () => true }],
  ['imagem com 4x os pontos', { escala: 2 }],
  ['tudo ligado, no fim', null],
];
// quem é o programa, pelos nomes que ele recebe por vértice; árvore de malha, arbusto e capim se distinguem pelo texto
const quem = (a, v) => a === 'aP,aN,aC,aU,aW' ? 'prédio' : a === 'aP,aI' ? 'terreno' : a === 'aP,aN,aT,aC,aW' ? 'carro' : a === 'aP,aI,aG' && /uJ\.x-12/.test(v) ? 'retrato' : a === 'aP,aN,aC,aU,aI,aG' ? 'árvore' : /aX/.test(a) ? 'gente' : a === 'aP,aN,aT,aC,aU,aW,aI,aG' ? /float s8\(/.test(v) ? 'planta' : 'objeto' : /aI|aG/.test(a) ? 'planta' : /^aP,aN(,aC|,aA|$)/.test(a) ? 'rua' : '';
const K = 'gtasl_blood_partes', guarda = d => { try { localStorage.setItem(K, JSON.stringify(d)); } catch { } }, le = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
const abre = () => { const c = document.createElement('div'); c.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:8px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));max-height:100%;overflow:auto'; document.body.append(c); return c; };
function mostra(caixa, T, nota, versao) {
  caixa.textContent = ''; caixa.style.inset = '0'; const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums';
  for (const [i, l] of [['fps', ...LUGARES.flatMap(l => [l[0], 'ms', 'mi tri.'])], ...T].entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 10px 0 0;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); }
  const p = document.createElement('div'); p.style.marginTop = '6px'; p.textContent = `Cada linha: quadros por segundo com aquela parte desligada. ${nota} · Blood ${versao} · Manda um print deste quadro.`; caixa.append(q, p);
}
export async function mede({ e, jogo, tela, gl, versao, faz, ouve, escala, base }) {
  const n = k => e.jogo_numero(jogo, k), na = f => new Promise(r => faz(() => { f(); r(); })), d = { s: false, t: false, q: '' }, nomes = new WeakMap(); let regra = null, alvo = null, lado = [0, 0], tri = 0, mapa = 0;
  const nomeia = p => { if (!p) return ''; let a = nomes.get(p); if (a === undefined) { const v = gl.getShaderSource(gl.getAttachedShaders(p)[0]) || ''; nomes.set(p, a = quem([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v)); } return a; };
  const olha = () => { d.s = !!alvo && lado[0] === lado[1] && lado[0] >= 512; if (d.s) mapa = lado[0]; d.t = !!alvo && !d.s && lado[0] < tela.width; };
  const antes = (o, k, f) => { const v = o[k].bind(o); o[k] = (...a) => { if (f(...a) !== false) return v(...a); }; };
  antes(gl, 'useProgram', p => { d.q = nomeia(p); }); antes(gl, 'bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) { alvo = f; olha(); } }); antes(gl, 'viewport', (x, y, w, h) => { lado = [w, h]; olha(); });
  const passa = q => { if (regra?.some?.(d) && !(alvo === null && lado[0] === tela.width)) return false; tri += q; }; // o último passe, que põe a imagem na tela, sempre fica
  antes(gl, 'clear', () => !regra?.limpa?.(d)); antes(gl, 'drawElements', (m, c) => passa(c / 3)); antes(gl, 'drawArrays', (m, a, c) => passa(c / 3)); antes(gl, 'drawElementsInstanced', (m, c, t, o, i) => passa(c / 3 * i)); antes(gl, 'drawArraysInstanced', (m, a, c, i) => passa(c / 3 * i));
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) antes(md, 'multiDrawElementsWEBGL', (m, c, co, t, o, oo, q) => { let s = 0; for (let i = 0; i < q; i++) s += c[co + i]; return passa(s / 3); });
  const velho = le(); if (velho && !velho.fim && velho.T) { guarda({ fim: 1 }); mostra(abre(), velho.T, `A página fechou sozinha depois de: ${velho.parou}`, versao); return; }
  try { await navigator.wakeLock?.request('screen'); } catch { /* sem isso a tela pode apagar */ }
  while (!window.READY) await espera(.1);
  const caixa = abre();
  const quadros = s => new Promise(r => { const l = []; let t = 0; tri = 0; ouve(dt => { t += dt; l.push(dt); if (t > s * 1000) { ouve(null); r([l.length * 1000 / t, tri / l.length / 1e6]); } }); }), T = PARTES.map(p => [p[0]]), pontos = `${tela.width}×${tela.height}`;
  for (const [nome, x, z, yaw, hora] of LUGARES) {
    await na(() => e.jogo_vai(jogo, x, z, yaw, hora)); for (let i = 0; i < 100 && (await espera(.1), n(0) !== 1); i++); await espera(5); // o primeiro desenho de cada programa trava: fora da conta
    for (const [i, [parte, r]] of PARTES.entries()) { caixa.textContent = `Medindo ${nome}: ${parte} (${i + 1} de ${PARTES.length})`; regra = r; if (r?.escala) escala(base * r.escala); await espera(.8); const [f, m] = await quadros(2.5); T[i].push(v1(f), v1(1000 / f), v1(m)); regra = null; if (r?.escala) escala(base); guarda({ T, parou: `${nome}, ${parte}`, fim: 0 }); }
  }
  guarda({ T, fim: 1 }); mostra(caixa, T, `${pontos} · sombra ${mapa}`, versao); window.PARTES_ = T;
}
