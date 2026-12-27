// O que pesa na placa do celular: ?partes desliga uma parte do quadro de cada vez, em dois lugares, e mostra tudo num quadro que cabe num print.
// A tela do Benchmark de Opções também mora aqui (faixa, tabela, botões e o que fica guardado), mas quem mede lá é custo.js: o botão abre a página com ?custo=benchmark.
// A imagem sai errada de propósito enquanto mede. Só é baixado quando pedido. A primeira volta se repete no fim: se piorou, foi o aparelho que esquentou.
const espera = s => new Promise(r => setTimeout(r, s * 1000)), v1 = x => x.toFixed(1).replace('.', ',');
const LUGARES = [['avenida à noite', 29.5, -70.3, -2.29, 22], ['praça de dia', 41, -28, 0, 15]];
// cada parte diz quais desenhos caem: s = no mapa de sombra, t = passe de tela cheia num alvo menor, q = o que o programa desenha (ver `quem`)
const sem = (...l) => ({ some: d => !d.s && l.includes(d.q) });
const PARTES = [
  ['tudo ligado', null],
  // os três suspeitos, um de cada vez: com 1 triângulo por desenho sobram só os pedidos; com a tesoura num ponto, só não se pinta
  ['só os pedidos, 1 triângulo cada', { um: true }],
  ['sem pintar os pontos', { tesoura: true }],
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
  ['imagem com 4x os pontos', { escala: 2 }],
  ['sem limite de fila', { fila: true }],
  ['tudo ligado, no fim', null],
];
// quem é o programa, pelos nomes que ele recebe por vértice; árvore de malha, arbusto e capim se distinguem pelo texto
// quem tem a posição apertada em inteiros a chama de aL no lugar de aP; o de seis nomes sem aI é a igreja
const quem = (l, v) => { const a = l.replace(/^aL,/, 'aP,'); return a === 'aP,aN,aC,aU,aW' || a === 'aP,aN,aT,aC,aU,aW' ? 'prédio' : a === 'aP,aI' ? 'terreno' : a === 'aP,aN,aT,aC,aW' ? 'carro' : a === 'aP,aI,aG' && /uJ\.x-12/.test(v) ? 'retrato' : a === 'aP,aN,aC,aU,aI,aG' ? 'árvore' : /aX/.test(a) ? 'gente' : a === 'aP,aN,aT,aC,aU,aW,aI,aG' ? /float s8\(/.test(v) ? 'planta' : 'objeto' : /aI|aG/.test(a) ? 'planta' : /^aP,aN(,aC|,aA|$)/.test(a) ? 'rua' : ''; };
// `saindo`: a medida segue até a página nova chegar, e o que ela gravasse nesse meio tempo faria a nova achar que esta fechou sozinha
let saindo = false;
const K = 'gtasl_blood_partes', guarda = d => { if (saindo) return; try { localStorage.setItem(K, JSON.stringify(d)); } catch { } }, le = () => { try { return JSON.parse(localStorage.getItem(K)); } catch { return null; } };
/** Para o print dizer se a imagem se movia um quadro sim, outro não (?dobra), e o que o jogo achou disso jogando (ritmo, em comando.js). */
const dobra = () => { if (!document.body.classList.contains('dedo')) return ''; let r; try { r = JSON.parse(localStorage.getItem('gtasl_ritmo')); } catch { } const f = x => Math.round(1000 / x); return (document.body.dataset.dobra ? ' · medido com meio quadro' : '') + (r?.sem && r?.com ? ` · Jogando: ${f(r.sem)} fps com quadro inteiro, ${f(r.com)} com meio, ficou no ${r.liga ? 'meio' : 'inteiro'}` : ''); };
/** Recarrega a página com ou sem o benchmark. Fora da sala: os amigos entrariam na conta. */
export const vai = medindo => { const u = new URL(location.href); if (medindo) guarda({ ...le(), fim: 1 }); saindo = true; u.searchParams.delete('sala'); for (const k of ['partes', 'custo']) u.searchParams.delete(k); if (medindo) u.searchParams.set('custo', 'benchmark'); location.replace(u.href); };
const botao = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.style.cssText = 'position:static;width:auto;height:auto;margin:0 0 0 8px;padding:9px 14px;border:0;border-radius:6px;background:#f4eee1;color:#0d0f11;font:600 13px/1 system-ui,sans-serif;cursor:pointer'; b.onclick = f; return b; };
const abre = () => { const c = document.createElement('div'); c.dataset.medida = ''; c.style.cssText = 'position:fixed;inset:auto 0 0 0;z-index:99;background:#0b0f14;color:#fff;font:12px/1.4 system-ui,sans-serif;padding:8px max(16px,env(safe-area-inset-right)) 8px max(16px,env(safe-area-inset-left));max-height:100%;overflow:auto'; document.body.append(c); return c; };
// duas tabelas: a do ?partes conta quadros por segundo, a do ?custo espera a placa terminar
const CABS = { partes: [['fps', ...LUGARES.flatMap(l => [l[0], 'jogo ms', 'espera'])], 'Cada linha: quadros por segundo com aquela parte desligada. Jogo: ms do processador por quadro. Espera: vezes por segundo em que a tela pediu um quadro e a placa ainda devia três.'],
  custo: [['', ...LUGARES.flatMap(l => [`${l[0]}, fps`, 'ms', 'diferença'])], 'Fps: quantos quadros por segundo daria sem o limite da tela. Ms: tempo até a placa terminar um quadro. Diferença: no tempo, contra tudo ligado.'] };
function mostra(caixa, T, nota, versao, volta = () => vai(false), tipo = 'partes') {
  const [cab, texto] = CABS[tipo] || CABS.partes;
  caixa.textContent = ''; caixa.style.inset = '0'; if (window.TELA?.h < 400) caixa.style.font = '11px/1.35 system-ui,sans-serif'; /* Safari deitado: a tabela inteira num print */ const q = document.createElement('table'); q.style.cssText = 'border-spacing:0;font-variant-numeric:tabular-nums';
  for (const [i, l] of [cab, ...T].entries()) { const r = q.insertRow(); l.forEach((s, k) => { const c = r.insertCell(); c.textContent = s; c.style.cssText = `padding:0 10px 0 0;${k ? 'text-align:right;' : ''}${i ? '' : 'font-weight:700'}`; }); }
  // os botões ficam ao lado da tabela ou, se não couberem, numa linha embaixo dela
  const bs = document.createElement('div'), meio = document.createElement('div'); meio.style.cssText = 'display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px'; bs.style.cssText = 'flex:1 1 130px;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px 0'; bs.append(botao('Voltar pro jogo', volta), botao('Medir de novo', () => vai(true))); meio.append(q, bs);
  const p = document.createElement('div'); p.style.marginTop = '6px'; p.textContent = `${texto} ${nota} · Blood ${versao} · Manda um print deste quadro.`; caixa.append(meio, p);
}
/** A última tabela guardada, inteira ou até onde a página aguentou, por cima do jogo que está aberto. */
export function ultima(versao) {
  const d = le(); if (!d?.T) return; if (!d.fim) guarda({ ...d, fim: 1 }); const c = abre();
  const u = new URL(location.href); if (u.searchParams.has('custo')) { u.searchParams.delete('custo'); history.replaceState(null, '', u.href); } // recarregar depois daqui abre o jogo, não outra medição
  mostra(c, d.T, d.nota || `A página fechou sozinha depois de: ${d.parou}`, d.versao || versao, () => c.remove(), d.tipo);
}
// a faixa de baixo enquanto mede. O menu fica atrás dela: um toque nele começaria o jogo no meio da conta
function faixa() {
  document.getElementById('menu').inert = true; const caixa = abre(), diz = document.createElement('span'); caixa.style.display = 'flex'; caixa.style.alignItems = 'center'; caixa.style.justifyContent = 'space-between'; diz.textContent = 'Benchmark: esperando a cidade abrir';
  caixa.append(diz, botao('Parar', () => { const d = le(); if (d?.T && !d.fim) guarda({ ...d, nota: `Parado depois de: ${d.parou}${dobra()}`, fim: 1 }); vai(false); })); return [caixa, diz];
}
/** O que custo.js chama no lugar de desenhar a própria tabela. `cena()`: o tamanho da cena, quando ela é menor que a tela. */
export function telaDoCusto(versao, cena) {
  const [caixa, diz] = faixa(); let comecou = false; navigator.wakeLock?.request('screen').catch(() => { }); // sem isso a tela pode apagar
  return {
    passo(t) { diz.textContent = t; if (!comecou) { comecou = true; guarda({ T: [], parou: 'começar', tipo: 'custo', versao, fim: 0 }); } },
    salva(T, parou) { guarda({ T, parou, tipo: 'custo', versao, fim: 0 }); },
    fim(T, nota) { nota = cena() + 'tela ' + nota + dobra(); guarda({ T, nota, tipo: 'custo', versao, fim: 1 }); caixa.style.display = 'block'; mostra(caixa, T, nota, versao, undefined, 'custo'); },
  };
}
export async function mede({ entra, e, jogo, tela, gl, versao, faz, ouve, escala, base, espera: esperas, fila }) {
  const n = k => e.jogo_numero(jogo, k), na = f => new Promise(r => faz(() => { f(); r(); })), d = { s: false, t: false, q: '' }, nomes = new WeakMap(); let regra = null, alvo = null, lado = [0, 0], mapa = 0;
  const nomeia = p => { if (!p) return ''; let a = nomes.get(p); if (a === undefined) { const v = gl.getShaderSource(gl.getAttachedShaders(p)[0]) || ''; nomes.set(p, a = quem([...v.matchAll(/layout\(location=\d+\) in \w+ (\w+)/g)].map(m => m[1]).join(','), v)); } return a; };
  const olha = () => { d.s = !!alvo && lado[0] === lado[1] && lado[0] >= 512; if (d.s) mapa = lado[0]; d.t = !!alvo && !d.s && lado[0] < tela.width; };
  const antes = (o, k, f) => { const v = o[k].bind(o); o[k] = (...a) => { if (f(...a) !== false) return v(...a); }; };
  antes(gl, 'useProgram', p => { d.q = nomeia(p); }); antes(gl, 'bindFramebuffer', (t, f) => { if (t !== gl.READ_FRAMEBUFFER) { alvo = f; olha(); } }); antes(gl, 'viewport', (x, y, w, h) => { lado = [w, h]; olha(); });
  const passa = () => !(regra?.some?.(d) && !(alvo === null && lado[0] === tela.width)); // o último passe, que põe a imagem na tela, sempre fica
  const desenho = (k, um) => { const v = gl[k].bind(gl); gl[k] = (...a) => { if (passa()) v(...(regra?.um ? um(a) : a)); }; };
  desenho('drawElements', a => [a[0], 3, a[2], a[3]]); desenho('drawArrays', a => [a[0], a[1], 3]); desenho('drawElementsInstanced', a => [a[0], 3, a[2], a[3], 1]); desenho('drawArraysInstanced', a => [a[0], a[1], 3, 1]);
  antes(gl, 'clear', () => !regra?.limpa?.(d));
  const md = gl.getExtension('WEBGL_multi_draw'); if (md) { const v = md.multiDrawElementsWEBGL.bind(md); md.multiDrawElementsWEBGL = (m, c, co, ...r) => { if (passa()) v(m, regra?.um ? new Int32Array(c.length).fill(3) : c, co, ...r); }; }
  const muda = r => { regra = r; fila(!!r?.fila); if (r?.tesoura) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); } else gl.disable(gl.SCISSOR_TEST); if (r?.escala) escala(base * r.escala); };
  const velho = le(); if (velho && !velho.fim && velho.T) { guarda({ ...velho, fim: 1 }); mostra(abre(), velho.T, `A página fechou sozinha depois de: ${velho.parou}`, velho.versao || versao); return; }
  const [caixa, diz] = faixa();
  try { await navigator.wakeLock?.request('screen'); } catch { /* sem isso a tela pode apagar */ }
  while (!window.READY) await espera(.1);
  const quadros = s => new Promise(r => { let n = 0, t = 0, c = 0; const e0 = esperas(); ouve((dt, js) => { t += dt; c += js; n++; if (t > s * 1000) { ouve(null); r([n * 1000 / t, c / n, (esperas() - e0) * 1000 / t]); } }); }), T = PARTES.map(p => [p[0]]), pontos = `${tela.width}×${tela.height}`;
  await na(entra); // sem sair da capa, a câmera é a dela, e não a de quem está na rua
  for (const [nome, x, z, yaw, hora] of LUGARES) {
    await na(() => e.jogo_vai(jogo, x, z, yaw, hora)); for (let i = 0; i < 100 && (await espera(.1), n(0) !== 1); i++); await espera(5); // o primeiro desenho de cada programa trava: fora da conta
    for (const [i, [parte, r]] of PARTES.entries()) { diz.textContent = `Medindo ${nome}: ${parte} (${i + 1} de ${PARTES.length})`; muda(r); await espera(.8); const [f, c, q] = await quadros(2.5); T[i].push(v1(f), v1(c), v1(q)); muda(null); if (r?.escala) escala(base); guarda({ T, parou: `${nome}, ${parte}`, versao, fim: 0 }); }
  }
  const nota = `${pontos} · sombra ${mapa}`; guarda({ T, nota, versao, fim: 1 }); caixa.style.display = 'block'; mostra(caixa, T, nota, versao); window.PARTES_ = T;
}
