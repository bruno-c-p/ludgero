// O Safari do iPhone fecha a página sem dizer nada quando ela passa do que o aparelho aguenta, e abre de novo sozinho até desistir.
// Aqui fica anotado onde a página estava e quanto já tinha pedido à placa; se ela fechou no meio, a próxima abertura mostra isso e espera um toque.
const NOME = 'ludgero_blood_diario', MB = 1048576, le = () => { try { return JSON.parse(localStorage[NOME] || 'null'); } catch { return null; } };
const PONTO = { 0x8058: 4, 0x8C43: 4, 0x881A: 8, 0x8814: 16, 0x8C3A: 4, 0x8C3D: 4, 0x8CAC: 4, 0x81A6: 4, 0x81A5: 2, 0x8229: 1, 0x822B: 2, 0x822D: 2, 0x822F: 4, 0x822E: 4, 0x8230: 8, 0x8D7C: 4, 0x8D70: 16, 0x8D76: 8, 0x822A: 2, 0x822C: 4, 0x8232: 1, 0x8238: 2, 0x8236: 4 };

/** Conta o que a página pede à placa. Devolve { malhas, fotos, alvos } em MB, o maior total e como parar de contar. */
export function conta(gl) {
  const s = { malhas: 0, fotos: 0, alvos: 0, pico: 0 }, tam = new WeakMap(), liga = {}, foto = {}; let lugar = 0, alvo = null; const trocados = [];
  const soma = (o, tipo, n) => { if (!o) return; const v = tam.get(o); if (v) s[v[0]] -= v[1]; tam.set(o, [tipo, n]); s[tipo] += n; s.pico = Math.max(s.pico, s.malhas + s.fotos + s.alvos); }, tira = o => { const v = o && tam.get(o); if (v) { s[v[0]] -= v[1]; tam.delete(o); } };
  const olha = (k, f) => { const o = gl[k]; trocados.push([k, o]); gl[k] = function (...a) { f(...a); return o.apply(gl, a); }; };
  const pilha = (n, w, h, d, b) => { let t = 0; for (let i = 0; i < n; i++) { t += w * h * d * b; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1); } return t / MB; };
  olha('bindBuffer', (a, b) => { liga[a] = b; }); olha('bufferData', (a, d, u, i, n) => soma(a === gl.ELEMENT_ARRAY_BUFFER ? gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING) : liga[a], 'malhas', (typeof d === 'number' ? d : n ? n * d.BYTES_PER_ELEMENT : d?.byteLength || 0) / MB)); olha('deleteBuffer', tira);
  olha('activeTexture', u => { lugar = u; }); olha('bindTexture', (a, t) => { foto[lugar + '.' + a] = t; }); olha('deleteTexture', tira);
  olha('texStorage2D', (a, n, f, w, h) => soma(foto[lugar + '.' + a], 'fotos', pilha(n, w, h, a === gl.TEXTURE_CUBE_MAP ? 6 : 1, PONTO[f] ?? 1))); // comprimida: 1 byte por ponto (4×4)
  olha('texStorage3D', (a, n, f, w, h, d) => soma(foto[lugar + '.' + a], 'fotos', pilha(n, w, h, d, PONTO[f] ?? 1)));
  olha('bindRenderbuffer', (a, r) => { alvo = r; }); olha('renderbufferStorage', (a, f, w, h) => soma(alvo, 'alvos', pilha(1, w, h, 1, PONTO[f] ?? 4))); olha('renderbufferStorageMultisample', (a, m, f, w, h) => soma(alvo, 'alvos', pilha(1, w, h, m, PONTO[f] ?? 4))); olha('deleteRenderbuffer', tira);
  return { s, para: () => { for (const [k, o] of trocados) gl[k] = o; } };
}

const linhasDe = (d, versao) => ['A página fechou sozinha da última vez. Manda um print deste quadro.', `Parou em: ${d.etapa}, ${d.seg} s depois de começar`, `Placa: malhas ${d.malhas} MB, texturas ${d.fotos} MB, imagens de tela ${d.alvos} MB, pico ${d.pico} MB`, `Programa: ${d.wasm} MB · fase ${d.fase} · ${d.faltam} imagens por subir · ${d.quadros} quadros`, `Tela ${d.tela} · compressão ${d.comprime} · placa ${d.placa || '?'} · versão ${d.versao}${d.versao === versao ? '' : ', agora ' + versao}`, `Fechou ${d.vezes} ${d.vezes > 1 ? 'vezes seguidas' : 'vez'}`];
/** O que ficou anotado da última queda, para o aviso e para quem toca na versão. */
export let queda = null;
let aoPerder = null;
/** O aparelho desligou a placa de vídeo. Com a página atrás de outra coisa é normal e não conta; na frente, conta como queda. Depois disto nada mais é anotado. */
export const perdeu = atras => aoPerder?.(atras);
/** Se a página fechou sozinha da última vez, volta no gráfico leve; na segunda seguida, mostra onde estava e só segue com um toque. */
export async function confere(versao) {
  const d = le(); if (!d || d.saiu || new URLSearchParams(location.search).has('medir')) return;
  // caiu no meio do benchmark (partes.js): foi o teste que pesou, não o gráfico escolhido. A tabela até ali aparece no lugar deste aviso
  let teste = null; try { teste = JSON.parse(localStorage.gtasl_blood_partes || 'null'); } catch { } if (teste?.T && !teste.fim) return void (localStorage[NOME] = JSON.stringify({ ...d, saiu: 1 }));
  const o = JSON.parse(localStorage.gtasl_opt || '{}'); delete o.esc; localStorage.gtasl_opt = JSON.stringify({ ...o, q: 0 }); // caiu com o que estava escolhido: volta no gráfico leve
  if (d.vezes < 2) return void (queda = linhasDe(d, versao)); // caiu uma vez: abre de novo no leve e só avisa. Caiu de novo: para e mostra, em vez de insistir
  const q = document.createElement('div'); q.style.cssText = 'position:fixed;inset:0;z-index:60;background:#0d0f11;color:#fff;padding:24px max(24px,env(safe-area-inset-left));font:15px/1.45 Arial,sans-serif;overflow:auto';
  const linhas = linhasDe(d, versao);
  for (const [i, l] of linhas.entries()) { const p = document.createElement('p'); p.textContent = l; p.style.cssText = i ? 'margin:0 0 6px' : 'margin:0 0 12px;font-weight:700;font-size:17px'; q.append(p); }
  const b = document.createElement('button'); b.textContent = 'Abrir mesmo assim'; b.style.cssText = 'margin-top:12px;padding:12px 20px;border:0;border-radius:6px;background:#fff;color:#000;font:700 16px Arial'; q.append(b); document.body.append(q);
  await new Promise(r => b.addEventListener('click', r)); q.remove();
}

/** Anota já e a cada dois segundos; devolve como anotar na hora. diz() devolve o que muda. */
export function anota(versao, diz) {
  let trancado = false; const antes = le(), vezes = antes && !antes.saiu ? antes.vezes + 1 : 1, t0 = performance.now(); let fim = 0;
  const grava = saiu => { if (fim || trancado) return; fim = saiu; let d; try { d = diz(); } catch { d = { etapa: 'preparando a placa', malhas: 0, fotos: 0, alvos: 0, pico: 0, wasm: 0, fase: -1, faltam: 0, quadros: 0, tela: innerWidth + '×' + innerHeight, comprime: 'ainda não' }; } try { localStorage[NOME] = JSON.stringify({ ...d, versao, vezes, saiu, seg: Math.round((performance.now() - t0) / 1000) }); } catch { } };
  aoPerder = atras => { fim = 0; grava(atras ? 1 : 0); trancado = true; };
  let ultima = 0; const passa = () => { const t = performance.now(); if (document.hidden || t - ultima < 120) return; ultima = t; grava(0); };
  grava(0); setInterval(passa, 2000);
  // sair de propósito não conta. Página escondida também não: o iPhone fecha as que ficam atrás, e isso é normal
  addEventListener('pagehide', () => grava(1)); addEventListener('visibilitychange', () => { fim = 0; grava(document.hidden ? 1 : 0); if (document.hidden) fim = 1; }); addEventListener('pageshow', v => { if (v.persisted) { fim = 0; grava(0); } });
  return passa;
}
