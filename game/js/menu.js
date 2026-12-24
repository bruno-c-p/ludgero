// Menus e carregamento: porcentagem, dicas, teclado e controle. A ligação com o jogo (jogar, pausar, opções) fica no main.js.
import { VERSAO } from './versao.js';
const $ = i => document.getElementById(i), menu = $('menu'), abas = [...menu.querySelectorAll('.tab')], bot = () => [...menu.querySelectorAll('nav button')].filter(b => b.offsetParent);
for (const e of document.querySelectorAll('[data-ver]')) e.textContent = 'versão ' + VERSAO;

// carregamento: número ao lado da barra, o fio embaixo do letreiro e as luzes dele. O letreiro é o semáforo:
// vermelho enquanto a cidade baixa, amarelo quando falta pouco, verde na hora em que dá para ir, e depois as três acesas
const barf = $('barf'), pct = $('pct'), raiz = document.documentElement; let abriu = 0;
const luz = () => { const v = Math.round(parseFloat(barf.style.width) || 0); pct.textContent = v + '%'; $('cid').textContent = `Preparando a cidade · ${v}%`; $('cidb').style.width = v + '%'; if (!abriu) raiz.dataset.luz = v < 60 ? 'pare' : 'atencao'; };
new MutationObserver(luz).observe(barf, { attributes: true, attributeFilter: ['style'] }); luz();
const abre = setInterval(() => { if (!window.READY) return; clearInterval(abre); abriu = 1; raiz.dataset.luz = 'siga'; setTimeout(() => raiz.dataset.luz = 'todas', 2600); }, 200);
const DICAS = ['F entra e sai do carro, da moto e da bicicleta.', 'M abre o mapa. Clica num lugar e aperta Enter pra ir direto pra lá.', 'Z solta o drone. Espaço sobe, Q desce e Z chama ele de volta.', 'C troca a câmera. A roda do mouse aproxima e afasta.', 'Dentro do carro, L liga o farol e H buzina.', 'Se o jogo travar, vai em Opções e escolhe Leve.', 'Digita FUSCA no meio do jogo pra ver o que acontece.'];
let nd = 0; const tip = $('tip'), td = setInterval(() => { if (window.READY) return clearInterval(td); tip.style.opacity = 0; setTimeout(() => { tip.textContent = DICAS[++nd % DICAS.length]; tip.style.opacity = 1; }, 300); }, 4500);

// a barra de volume se enche até o botão dela. O main.js e o audio.js põem os valores sem avisar, então ela confere de novo a cada vez que o menu ou uma aba abre
const barras = [...menu.querySelectorAll('input[type=range]')], enche = i => i.style.setProperty('--v', (i.value - i.min) / (i.max - i.min) * 100 + '%'); for (const i of barras) i.addEventListener('input', () => enche(i));
// abas: marca o botão da aba aberta e fecha tudo quando o menu some
const fecha = () => { for (const t of abas) t.classList.remove('on'); }, aberta = () => abas.find(t => t.classList.contains('on'));
const marca = () => { for (const b of menu.querySelectorAll('[data-tab]')) b.classList.toggle('ab', $(b.dataset.tab).classList.contains('on')); barras.forEach(enche); };
for (const t of abas) new MutationObserver(marca).observe(t, { attributes: true, attributeFilter: ['class'] });
for (const b of menu.querySelectorAll('[data-fechar]')) b.addEventListener('click', () => { const t = aberta(); fecha(); menu.querySelector(`[data-tab=${t?.id}]`)?.focus(); });
let ligado = false; new MutationObserver(() => { const on = menu.classList.contains('on'); if (on === ligado) return; ligado = on; if (on) { $('play').focus({ preventScroll: true }); barras.forEach(enche); requestAnimationFrame(pad); } else fecha(); }).observe(menu, { attributes: true, attributeFilter: ['class'] });

// o mouse leva o foco junto quando se mexe, para a luz verde da lista ficar sempre num item só (parado em cima de um item, quem manda é o teclado)
menu.querySelector('nav').addEventListener('pointermove', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse' && document.activeElement !== b && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)) b.focus({ preventScroll: true }); });
// teclado: setas ou W e S escolhem, Enter confirma (é o clique do botão em foco), Esc fecha a aba
const anda = d => { const b = bot(), i = b.indexOf(document.activeElement); b[(i < 0 ? (d > 0 ? 0 : b.length - 1) : i + d + b.length) % b.length].focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (!ligado) return; const k = e.code, campo = /^(INPUT|SELECT)$/.test(e.target.tagName); if (k === 'Escape' && aberta()) { $('ctl').parentNode.querySelector('.tab.on [data-fechar]').click(); return; } if (campo && k !== 'ArrowUp' && k !== 'ArrowDown') return; if (k === 'ArrowDown' || (k === 'KeyS' && !campo)) { e.preventDefault(); anda(1); } else if (k === 'ArrowUp' || (k === 'KeyW' && !campo)) { e.preventDefault(); anda(-1); } });

// controle: direcional ou analógico escolhem, A confirma, B fecha a aba
let ant = {}; function pad() { if (!ligado) return; requestAnimationFrame(pad); const g = navigator.getGamepads?.()?.[0]; if (!g) return; const y = g.axes[1] || 0, a = { c: g.buttons[12]?.pressed || y < -.6, b: g.buttons[13]?.pressed || y > .6, ok: g.buttons[0]?.pressed, v: g.buttons[1]?.pressed }; if (a.c && !ant.c) anda(-1); if (a.b && !ant.b) anda(1); if (a.ok && !ant.ok && ant.ok !== undefined) (bot().includes(document.activeElement) ? document.activeElement : $('play')).click(); if (a.v && !ant.v && aberta()) fecha(); ant = a; }
