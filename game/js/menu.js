import { VERSAO } from './versao.js';
const $ = i => document.getElementById(i), menu = $('menu');
for (const e of document.querySelectorAll('[data-ver]')) e.textContent = 'versão ' + VERSAO;

const barf = $('barf'), pct = $('pct'), raiz = document.documentElement; let abriu = 0;
const luz = () => { const v = Math.round(parseFloat(barf.style.width) || 0); pct.textContent = $('cidp').textContent = v + '%'; $('cid').textContent = $('load').textContent; $('cidb').style.width = v + '%'; if (!abriu) raiz.dataset.luz = v < 60 ? 'pare' : 'atencao'; };
{ const o = new MutationObserver(luz); o.observe(barf, { attributes: true, attributeFilter: ['style'] }); o.observe($('load'), { childList: true }); } luz();
const abre = setInterval(() => { if (!window.READY) return; clearInterval(abre); abriu = 1; raiz.dataset.luz = 'siga'; setTimeout(() => raiz.dataset.luz = 'todas', 2600); }, 200);
const DICAS = ['F entra e sai do carro, da moto e da bicicleta.', 'M abre o mapa. Escolhe um lugar pra marcar a rota ou ir direto pra lá.', 'Z solta o drone. Espaço sobe, Q desce e Z chama ele de volta.', 'C troca a câmera. A roda do mouse aproxima e afasta.', 'Dentro do carro, L liga o farol e H buzina.', 'Tá liso? No mapa, os pinos de Trabalho são frete, táxi e guincho.', 'Se o jogo travar, vai em Opções e escolhe Leve.'];
let nd = 0; const tip = $('tip'), td = setInterval(() => { if (window.READY) return clearInterval(td); tip.style.opacity = 0; setTimeout(() => { tip.textContent = DICAS[++nd % DICAS.length]; tip.style.opacity = 1; }, 300); }, 4500);

const barras = [...menu.querySelectorAll('input[type=range]')], enche = i => { i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); const n = i.nextElementSibling; if (n?.matches('b:not([id])')) n.textContent = Math.round(i.value * 100) + '%'; }; for (const i of barras) i.addEventListener('input', () => enche(i));

// A casca: #menu[data-aba] diz qual painel está aberto. Sem data-aba é a capa. Na pausa sempre há um aberto.
const abas = [...menu.querySelectorAll('[role=tab]')], paineis = [...menu.querySelectorAll('.tab')], dialogo = $('dialogo'), LISTA = '.item[data-sub],.item[data-grupo],.item[data-lugar],.item[data-parte]';
/** Tabs that do something when they open and close, by name: { open, close, spin }. @type {Record<string, any>} */
export const SCREENS = {};
let outra = null, ligado = false, abriu_ = 0, noMenu = false, ultimo = null, veio = null, lastInList = null;
const texto = e => !!e?.matches?.('input:not([type=range],[type=checkbox],[type=color],[readonly])'), naPausa = () => menu.classList.contains('pause'), painel = () => menu.dataset.aba && $(menu.dataset.aba);
const alvos = (r = dialogo.hidden ? painel() : dialogo) => [...(r || menu).querySelectorAll(r ? 'button:not(.zoom *),input,.rola,.stepper,#map' : 'nav button'), ...(r === dialogo ? [] : $('aviso').querySelectorAll('button'))].filter(e => !e.disabled && e.offsetParent && !e.matches('.stepper button') && (!e.matches('.rola') || e.scrollHeight > e.clientHeight + 1));
const atual = () => painel()?.querySelector('.col .item:is(.on,[aria-current=true])');
const inicial = () => { const l = alvos(); return l.find(e => 'inicio' in e.dataset) || dialogo.hidden && atual() || l.find(e => !texto(e)) || l[0]; };

/* foco único: com teclado e controle sempre há um item em foco; no toque, nenhum ganha foco sozinho */
const modo = () => raiz.dataset.modo, foca = (e, rola = true) => { if (!e || !ligado || modo() === 'toque') return; e.focus({ preventScroll: true }); if (rola) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
const garante = (rola = true) => { const a = document.activeElement; if (!ligado || a !== document.body && a?.offsetParent && menu.contains(a) && (dialogo.hidden || dialogo.contains(a))) return; foca(alvos().includes(ultimo) ? ultimo : inicial(), rola); };
const poeModo = m => { if (m === modo()) return; raiz.dataset.modo = m; if (outra) return outra.troca(); garante(); dicas(); };
/** As dicas do rodapé: cada uma é [teclas, botões do controle, o que faz]. */
export const escreveDicas = (onde, l) => { const pad = modo() === 'pad'; onde.innerHTML = l.map(([teclas, botoes, diz]) => `<span>${(pad ? botoes : teclas).split(' ').map(t => `<kbd>${t}</kbd>`).join('')}${diz}</span>`).join(''); };
function dicas() {
  const pad = modo() === 'pad', a = document.activeElement, aba = !!painel();
  for (const o of menu.querySelectorAll('.ombro')) o.textContent = pad ? o.dataset.pad : o.dataset.tecla;
  escreveDicas(menu.querySelector(aba ? '.dicas' : '.pe .so-tecla'), [a?.id === 'map' ? ['← ↑ ↓ →', '✚', 'Mover'] : ['↑ ↓', '✚', 'Escolher'], a?.matches('[type=range],.stepper') ? ['← →', '◀ ▶', 'Mudar'] : ['Enter', 'A', 'Confirmar'],
    ...aba ? [['Esc', 'B', !dialogo.hidden ? 'Cancelar' : naPausa() && !recuo(a) && !texto(a) ? 'Voltar pro jogo' : 'Voltar']] : [], ...menu.dataset.aba === 'mpa' ? [['− +', 'LT RT', 'Aproximar']] : [], ...CASCA.gira ? [[', .', 'R', 'Girar']] : [], ...aba && dialogo.hidden ? [['Q E', 'LB RB', 'Trocar de aba']] : [], ...!aba && !$('aviso').hidden ? [$('aviso').contains(a) ? ['←', '◀', 'Menu'] : ['→', '▶', 'Aviso']] : []]);
}

function mostra(aba, sub) {
  const previous = menu.dataset.aba; if (previous !== (aba || undefined)) SCREENS[previous]?.close();
  if (aba) menu.dataset.aba = aba; else delete menu.dataset.aba; ultimo = null;
  for (const t of paineis) t.classList.toggle('on', t.id === aba); for (const b of abas) b.setAttribute('aria-selected', b.dataset.tab === aba); menu.dispatchEvent(new CustomEvent('aba', { detail: aba }));
  if (sub) escolhe($(aba).querySelector(`[data-sub=${sub}]`)); barras.forEach(enche); foca(aba ? inicial() : veio || $('play')); if (!aba) veio = null; dicas(); if (previous !== aba) SCREENS[aba]?.open();
}
const passaAba = d => { const l = abas.filter(b => b.offsetParent); l[(l.findIndex(b => b.dataset.tab === menu.dataset.aba) + d + l.length) % l.length]?.click(); };
const escolhe = b => { for (const i of b.closest('.tab').querySelectorAll('[data-sub]')) { i.setAttribute('aria-current', i === b); $(i.dataset.sub).hidden = i !== b; } };
for (const b of menu.querySelectorAll('[data-tab]')) b.addEventListener('click', () => { if (!abas.includes(b) && !painel()) veio = b; mostra(b.dataset.tab, b.dataset.ir); });
for (const b of menu.querySelectorAll('[data-sub]')) b.addEventListener('click', () => escolhe(b));
// na pausa quem volta pro jogo é comando.js; na capa, só fecha a casca
$('sai').addEventListener('click', () => { if (!naPausa()) mostra(null); });

// stepper: ‹ and › stop at the ends; confirming goes to the next value and wraps around
const step = (row, by, wrap) => { const l = [...row.querySelectorAll('.seg button:not([hidden])')], i = l.findIndex(b => b.classList.contains('on')) + by; l[wrap ? i % l.length : Math.max(0, Math.min(l.length - 1, i))].click(); };
for (const b of menu.querySelectorAll('.stepper>button')) b.addEventListener('click', e => { e.stopPropagation(); /* the value's own click bubbles instead, so the sound plays once */ step(b.parentNode, b.matches('.next') ? 1 : -1); });

/* uma navegação só para teclado e controle: na lista, item a item; no resto, o vizinho mais perto na tela */
const recuo = a => dialogo.hidden && !a?.closest?.('.col') && painel()?.contains(a) && (atual() || painel().querySelector('.col .item'));
const entra = certo => { const l = alvos().filter(e => !e.closest('.col') && !$('aviso').contains(e)); foca(certo && alvos().find(e => 'entra' in e.dataset) || l.find(e => e.matches('.carta[aria-pressed=true]')) || l[0]); };
function anda(dx, dy) {
  const a = /** @type {any} */ (document.activeElement), l = alvos(); if (!l.includes(a)) return foca(inicial());
  if (dx && a.type === 'range') { const n = Math.max(1, Math.floor((a.max - a.min) / a.step / 14)); dx > 0 ? a.stepUp(n) : a.stepDown(n); for (const t of ['input', 'change']) a.dispatchEvent(new Event(t, { bubbles: true })); return; }
  if (a.id === 'map') return void a.dispatchEvent(new CustomEvent('anda', { detail: [dx, dy] }));
  if (dx && a.matches('.stepper')) return step(a, dx);
  if (dy && a.matches('.rola')) return a.scrollBy(0, dy * 60);
  const lista = a.closest('.col,nav');
  if (!painel() && dialogo.hidden && dx) { const inNotice = $('aviso').contains(a); if (dx > 0 && !inNotice) return foca(l.find(e => $('aviso').contains(e))); if (dx < 0 && a === $('avisook')) return foca(lastInList || $('play')); } // cover: → goes to the notice and ← comes back, wherever the window puts it
  if (lista && dy) { const i = l.filter(e => lista.contains(e)), b = i[(i.indexOf(a) + dy + i.length) % i.length]; foca(b); if (b.matches(LISTA)) b.click(); return; }
  if (lista && dx > 0 && a.matches(LISTA)) return entra();
  const caixa = e => { const { left, top, bottom, width } = TELA.caixa(e); return { left, top, bottom, right: left + width, meio: left + width / 2 }; }, p = caixa(a), caixas = l.filter(e => e !== a && !(recuo(a) && e.closest('.col'))).map(e => [e, caixa(e)]);
  const longe = r => dy ? dy > 0 ? r.top - p.bottom : p.top - r.bottom : dx > 0 ? r.left - p.right : p.left - r.right;
  const column = dy && /** @type {Element} */ (a).closest('.corpo,.lado'), inColumn = l => { const m = l.filter(([e]) => column && column.contains(e)); return m.length ? m : l; }; // up and down leave the column only when it ends
  const la = inColumn(caixas.filter(([, r]) => longe(r) > -3 && (dy || r.top < p.bottom - 2 && r.bottom > p.top + 2))).sort((x, y) => longe(x[1]) - longe(y[1])), perto = la[0]?.[1];
  if (!perto) return dx < 0 && recuo(a) ? foca(recuo(a)) : dx > 0 && lista ? entra() : undefined;
  const b = dx ? la[0][0] : la.filter(([, r]) => r.top < perto.bottom - 2 && r.bottom > perto.top + 2).sort((m, n) => Math.abs(m[1].meio - p.meio) - Math.abs(n[1].meio - p.meio))[0][0]; foca(b); if ('live' in b.dataset) b.click(); // on the people strip, moving already chooses
}
const confirma = () => { const a = /** @type {any} */ (document.activeElement); if (!alvos().includes(a)) return foca(inicial()); if (a.matches(LISTA + ',#map')) { a.click(); entra(true); } else if (a.matches('.stepper')) step(a, 1, true); else if (!texto(a) && !a.matches('.rola,[type=range]')) a.click(); };
const recua = () => { if (!dialogo.hidden) return $('dinao').click(); const a = document.activeElement, c = recuo(a) || texto(a) && inicial(); if (texto(a)) a.blur(); if (c) foca(c); else if (painel()) $('sai').click(); };

// o Tab dá a volta só no que se pode usar: no diálogo, os dois botões dele
const passa = d => { const l = alvos(); if (dialogo.hidden && painel()) l.push($('sai')); const i = l.indexOf(document.activeElement); foca(i < 0 ? inicial() : l[(i + d + l.length) % l.length]); };

// quem recebe as teclas e os botões: a casca, ou a tela que pediu por navega()
const CASCA = { anda, confirma, recua, aba: d => { if (dialogo.hidden && painel()) passaAba(d); }, direto: () => { if (painel()) $('sai').click(); }, get gira() { return dialogo.hidden ? SCREENS[menu.dataset.aba]?.spin : null; } };
const quem = () => outra || (ligado && !menu.inert ? CASCA : null);
/** Entrega teclado e controle a outra tela, com { anda, confirma, recua, aba, direto, gira, troca }, até navega(null). */
export function navega(t) { outra = t; if (t) ligaPad(); }

const SETAS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
// Antes de comando.js, e a tecla atendida para aqui: o Esc que volta pro jogo não pode chegar lá e pausar de novo
addEventListener('keydown', e => {
  const k = e.code, campo = texto(e.target); if (!(campo && modo() === 'toque')) poeModo('teclas'); const n = quem(); if (!n || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  const d = SETAS[k]; let faz = null; if (d) { if (!campo || k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' && !e.target.selectionEnd || k === 'ArrowRight' && e.target.selectionStart === e.target.value.length) faz = () => n.anda(...d); }
  else if (k === 'Tab') { if (modo() !== 'toque' && !outra) faz = () => passa(e.shiftKey ? -1 : 1); }
  // o Esc que pausou solta o mouse, e em alguns navegadores a tecla ainda chega aqui
  else if (k === 'Escape') faz = () => { if (!e.repeat && performance.now() - abriu_ > 250) n.recua(); };
  else if (campo) return;
  else if (k === 'Enter' || k === 'NumpadEnter') { if (outra || e.target.matches?.(`${LISTA},#map,[type=checkbox],.stepper`)) faz = () => { if (!e.repeat) n.confirma(); }; }
  else if (k === 'Space' && (outra || /** @type {any} */ (e.target).matches?.('.stepper'))) faz = () => { if (!e.repeat) n.confirma(); };
  else if ((k === 'Comma' || k === 'Period') && n.gira) faz = () => n.gira(k === 'Period' ? 1 : -1);
  else if ((k === 'KeyQ' || k === 'KeyE') && (outra || painel() && dialogo.hidden)) faz = () => { if (!e.repeat) n.aba(k === 'KeyE' ? 1 : -1); };
  if (faz) { e.preventDefault(); e.stopPropagation(); faz(); }
}, true);
addEventListener('pointerdown', e => { noMenu = ligado && (e.pointerType === 'mouse' || menu.dataset.aba !== 'mpa' || e.timeStamp - abriu_ > 250); poeModo(e.pointerType === 'mouse' ? 'teclas' : 'toque'); }, true);
// o dedo que tocou em Pausa sobe já em cima do menu, e esse clique cairia no botão Voltar. Quem abre pelo mapinha tem a lista embaixo do dedo, e o segundo toque rápido também não vale
addEventListener('click', e => { if (!e.detail || !menu.contains(e.target)) return; if (!noMenu) { e.preventDefault(); e.stopPropagation(); return; }
  const t = /** @type {any} */ (e.target), b = t.closest('.stepper') || t.closest('button,input'); if (b && alvos().includes(b)) foca(b, false); // o Safari não dá foco a botão clicado
}, true);
menu.addEventListener('click', () => garante(false)); menu.addEventListener('focusin', e => { if (dialogo.hidden && !abas.includes(e.target) && e.target !== $('sai')) ultimo = e.target; if (e.target.closest('nav')) lastInList = e.target; dicas(); });
menu.querySelector('nav').addEventListener('pointermove', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse' && document.activeElement !== b) b.focus({ preventScroll: true }); });

let ant = null, repete = 0, volteia = 0;
function ligaPad() { ant = null; repete = Infinity; cancelAnimationFrame(volteia); volteia = requestAnimationFrame(pad); }
function pad(t) {
  if (!ligado && !outra) return; volteia = requestAnimationFrame(pad); const g = navigator.getGamepads?.()?.[0]; if (!g) { ant = {}; return; } const n = quem(); if (!n) return; const b = i => !!g.buttons[i]?.pressed, x = g.axes[0] || 0, y = g.axes[1] || 0;
  const a = { cima: b(12) || y < -.6, baixo: b(13) || y > .6, esq: b(14) || x < -.6, dir: b(15) || x > .6, A: b(0), B: b(1), LB: b(4), RB: b(5), Start: b(9) }; if (Object.values(a).some(Boolean)) poeModo('pad');
  const novo = k => a[k] && !ant[k]; ant ||= a; // o botão que abriu o menu ainda está apertado
  for (const [k, d] of [['cima', [0, -1]], ['baixo', [0, 1]], ['esq', [-1, 0]], ['dir', [1, 0]]]) if (novo(k)) { n.anda(...d); repete = t + 380; } else if (a[k] && t > repete) { n.anda(...d); repete = t + 90; }
  for (const [k, f] of [['A', () => n.confirma()], ['B', () => n.recua()], ['LB', () => n.aba(-1)], ['RB', () => n.aba(1)], ['Start', () => n.direto()]]) if (novo(k)) f(); ant = a;
}
new MutationObserver(() => {
  const on = menu.classList.contains('on'); if (on === ligado) { garante(); return dicas(); } ligado = on;
  if (on) { abriu_ = performance.now(); ligaPad(); mostra(naPausa() ? menu.dataset.aba || 'jog' : null); } else { if (!dialogo.hidden) $('dinao').click(); mostra(null); }
}).observe(menu, { attributes: true, subtree: true, attributeFilter: ['class', 'hidden'] });
poeModo(raiz.classList.contains('toque') || matchMedia('(pointer:coarse)').matches ? 'toque' : 'teclas');
