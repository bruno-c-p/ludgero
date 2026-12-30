import { GAME } from '../js/readouts.js';
import { VERSAO } from '../js/versao.js';
const $ = i => document.getElementById(i), raiz = document.documentElement, corta = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const guarda = { get(k, d) { try { return JSON.parse(localStorage.getItem('gtasl_' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('gtasl_' + k, JSON.stringify(v)); } catch { } } };
const T = { KeyW: 0, ArrowUp: 0, Dedo: 0, KeyS: 1, ArrowDown: 1, KeyA: 2, ArrowLeft: 2, KeyD: 3, ArrowRight: 3, ShiftLeft: 4, ShiftRight: 4, Space: 5, KeyF: 6, KeyL: 8, KeyH: 9, Fogo: 11, Mira: 12, KeyQ: 13, KeyZ: 14, Desce: 15, KeyC: 16, KeyE: 17, AltLeft: 18, Digit1: 19, Digit2: 20 };

export function ritmo(antes, muda, guarda, fraco = false, mais = () => { }) {
  const LENTO = 1000 / 45, FOLGADO = 1000 / 50, GANHO = .92, POUCO = 1000 / (fraco ? 52 : 45), ASSENTA = 500, OLHADA = 1000, PROVAS = fraco ? 5 : 3;
  let modo = 'sem', sem = antes?.sem || 0, com = antes?.com || 0, primeira = 0, folga = false, vistas = [], sinal = 0, falta = 0, recuo = 10e3, volta = 30e3, pula = 0, t = 0, lista = [], lentas = 0;
  const vai = (m, liga) => { modo = m; pula = ASSENTA; t = 0; lista = []; if (liga !== undefined) muda(liga); }, grava = liga => guarda({ liga, sem: Math.round(sem * 10) / 10, com: Math.round(com * 10) / 10 });
  if (antes?.liga) { vai('com', true); falta = volta; }
  return ms => {
    if (!(ms > 0) || ms > 250) { t = 0; lista = []; return; }
    if (falta > 0) falta -= ms; if (pula > 0) { pula -= ms; return; }
    t += ms; lista.push(ms); if (t < OLHADA) return;
    const n = lista.length, comum = [...lista].sort((a, b) => a - b)[n * 3 >> 2], vale = lista.filter(x => x < comum * 2), v = vale.reduce((a, x) => a + x * x, 0) / vale.reduce((a, x) => a + x, 0);
    const media = vale.reduce((a, x) => a + x, 0) / vale.length; t = 0; lista = [];
    if (modo === 'sem') { vistas.push(media); if (vistas.length > 8) vistas.shift(); if (vistas.length >= 4 && falta <= 0 && media > LENTO && vistas.reduce((a, x) => a + x, 0) / vistas.length > LENTO) { primeira = v; vai('prova', true); } }
    else if (modo === 'prova') { com = v; vai('depois', false); }
    else if (modo === 'depois') {
      sem = (primeira + v) / 2; const serve = media > FOLGADO && com < sem * GANHO;
      if (serve) { sinal = 0; falta = volta = 30e3; vai('com', true); } else { falta = recuo; recuo = Math.min(recuo * 2, 480e3); modo = 'sem'; } grava(serve);
    }
    else if (modo === 'com') { if (falta <= 0) { primeira = v; vai('confere', false); } else if ((lentas = media > POUCO ? lentas + 1 : 0) === 4) mais(2); }
    else if (modo === 'confere') { sem = v; folga = media < FOLGADO; vai('volta', true); }
    else {
      com = (primeira + v) / 2; modo = 'com';
      lentas = 0; mais(1); if (!folga && com < sem * GANHO) { sinal = 0; recuo = 10e3; volta = Math.min(volta * 2, 480e3); falta = volta; grava(true); }
      else if ((sinal += folga ? 2 : 1) < PROVAS) falta = 5e3;
      else { sinal = 0; vistas = []; volta = 30e3; falta = recuo; recuo = Math.min(recuo * 2, 480e3); vai('sem', false); grava(false); }
    }
  };
}

export function ligaComando({ e, jogo, fraco, faz, tela, painel, mapa, som, opt, grava, qualidade, nitidez, pronto, oficina }) {
  const apertadas = new Map(); let estado = 'load', quer = false, indo = false, arrasta = false, mira = false, preso = false, falta = false;
  const manda = (k, sim) => { faz(() => e.jogo_tecla(jogo, k, sim)); if (!sim && k === T.KeyH) som()?.releaseHorns(true); }, tecla = (c, sim) => { if (c === 'KeyQ') tecla('Desce', sim); const k = T[c]; if (k === undefined) return false; let s = apertadas.get(k); if (!s) apertadas.set(k, s = new Set()); const havia = s.size > 0; sim ? s.add(c) : s.delete(c); if (s.size > 0 !== havia) manda(k, sim ? 1 : 0); if (c === 'Mira') mira = !!sim; return true; };
  const solta = () => { for (const [k, s] of apertadas) if (s.size) { s.clear(); manda(k, 0); } mira = false; faz(() => e.jogo_anda(jogo, 0, 0)); };
  // Depois do Esc o navegador só entrega o mouse num gesto novo: se este pedido falhar, a próxima tecla do jogo pede de novo
  const prende = () => { if (document.body.classList.contains('dedo')) return; falta = true; try { tela.requestPointerLock?.()?.catch?.(() => { }); } catch { } };
  const poe = s => { estado = s; solta(); document.body.classList.toggle('jogando', s === 'play'); faz(() => e.jogo_estado(jogo, s === 'play' ? 1 : s === 'pause' ? 2 : 0)); };
  function pausa() { if (estado !== 'play') return; oficina().fecha(); poe('pause'); document.exitPointerLock?.(); raiz.classList.add('pausa'); $('menu').className = 'on pause'; desiste(); }
  const diz = (i, t) => { if ($(i).textContent !== t) $(i).textContent = t; }, agora = () => { const m = Math.floor(e.jogo_numero(jogo, GAME.hour) * 60) % 1440; diz('hora', `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`); diz('bolso', $('grana').textContent); };
  function joga() {
    TELA.cheia();    som()?.initAudio(); if (!pronto()) { quer = true; $('menu').className = ''; $('loading').style.display = ''; return; } const capa = estado !== 'pause' && estado !== 'play';
    if (capa && !indo && $('menu').classList.contains('on')) { indo = true; prende(); $('menu').classList.add('sai'); $('fade').className = 'on'; setTimeout(() => { joga(); setTimeout(() => $('fade').className = '', 140); }, 470); return; }
    prendeBotoes(); poe('play'); raiz.classList.remove('pausa'); $('menu').className = ''; painel.mostra(); prende(); if (capa) som()?.sfx.bell();
  }
  const naOficina = () => oficina().aberta();
  const dbg = $('dbg'), desiste = () => { dbg.firstChild.textContent = 'Desbugar'; dbg.classList.remove('ab'); };
  dbg.onclick = () => { if (!dbg.classList.contains('ab')) { dbg.firstChild.textContent = 'Soltar o boneco?'; dbg.classList.add('ab'); return; } desiste(); faz(() => e.jogo_desbuga(jogo)); joga(); }; dbg.onblur = desiste;
  $('play').onclick = $('segue').onclick = joga; $('sai').onclick = v => { if (estado === 'pause') { voltou = v.timeStamp; joga(); } };
  const qb = [...document.querySelectorAll('[data-q]')].filter(b => b.closest('#ops')), marca = q => qb.forEach(b => b.classList.toggle('on', +b.dataset.q === q)); qb.forEach(b => b.onclick = () => { opt.q = +b.dataset.q; grava(); marca(opt.q); qualidade(opt.q); });
  const esc = $('esc'), dizEsc = () => $('escn').textContent = esc.value + '%'; esc.max = nitidez.maximo; esc.value = opt.esc || nitidez.inicio; dizEsc(); esc.oninput = dizEsc; esc.onchange = () => { opt.esc = +esc.value; grava(); nitidez.muda(opt.esc); };
  if (nitidez.automatic) { $('auto-row').hidden = false; $('auto').checked = !!opt.auto; $('auto').onchange = v => { opt.auto = v.target.checked ? 1 : 0; grava(); nitidez.automatic(); }; }
  $('sens').value = opt.sens; $('sens').oninput = v => { opt.sens = +v.target.value; grava(); }; $('inv').checked = !!opt.inv; $('inv').onchange = v => { opt.inv = v.target.checked ? 1 : 0; grava(); };

  const qs = new URLSearchParams(location.search), preso_ = qs.has('dobra'), dobra = sim => { document.body.dataset.dobra = sim ? 1 : ''; faz(() => e.jogo_dobra(jogo, sim ? 1 : 0)); };
  const pode = !preso_ && !['teste', 'custo', 'partes', 'medir'].some(k => qs.has(k)); let sozinho = null;
  if (preso_ && qs.get('dobra') !== '0') dobra(true); let ultimo = 0;
  const olhaRitmo = () => { const t = performance.now(), ms = t - ultimo; ultimo = t; if (!pode || estado !== 'play' || !window.READY || document.hidden || !document.body.classList.contains('dedo')) return;
    // O limite de 30 já dá o tempo do quadro inteiro: dobrar deixaria só 15
    if (opt.limite === 30) { if (sozinho) { sozinho = null; dobra(false); faz(() => e.jogo_dobra_vezes(jogo, 1)); } return; }
    (sozinho ||= ritmo(fraco ? { ...guarda.get('ritmo', {}), liga: true } : guarda.get('ritmo', null), dobra, r => guarda.set('ritmo', r), fraco, n => faz(() => e.jogo_dobra_vezes(jogo, n))))(ms);
  };

  addEventListener('keydown', v => {
    if (v.repeat || estado === 'load') return; const k = v.code, campo = v.target.tagName === 'INPUT' && !v.target.readOnly && !/^(range|checkbox)$/.test(v.target.type); if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'AltLeft'].includes(k) && estado === 'play') v.preventDefault();
    if (naOficina()) { if (['Escape', 'Tab', 'KeyP', 'KeyF'].includes(k)) { v.preventDefault(); oficina().fecha(); } return; }
    if (k === 'Tab' && estado === 'play' && !mapa().aberto()) { oficina().abre(); return; }
    if (k === 'KeyM' && estado === 'play') { mapa().abre(); if (mapa().aberto()) document.exitPointerLock?.(); else prende(); return; }
    if (k === 'Escape' && estado === 'play' && painel.balcao.aberto()) { faz(() => e.jogo_fecha_balcao(jogo)); return; }
    if (k === 'Escape' || k === 'KeyP') { if (mapa().aberto()) fechaMapa(); else if (estado === 'play') pausa(); else if (estado === 'pause' && k === 'KeyP' && !campo) joga(); return; }
    if (estado === 'play' && painel.balcao.aberto() && !mapa().aberto()) { const n = +/^(?:Digit|Numpad)([1-9])$/.exec(k)?.[1]; if (n) { painel.balcao.escolhe(n - 1); return; } if (k === 'ArrowUp' || k === 'ArrowDown') { painel.balcao.anda(k === 'ArrowDown' ? 1 : -1); return; } if (k === 'Enter' || k === 'NumpadEnter') { painel.balcao.usa(); return; } }
    if (estado !== 'play' || v.metaKey) return; if (mapa().aberto()) { if (k === 'Enter') vai(); return; } if (falta) prende(); tecla(k, 1);
  });
  addEventListener('keyup', v => tecla(v.code, 0)); addEventListener('blur', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) { solta(); som()?.releaseHorns(); } }); addEventListener('contextmenu', v => v.preventDefault());
  addEventListener('mousedown', v => { if (estado !== 'play' || naOficina() || mapa().aberto() || document.body.classList.contains('dedo')) return; if (document.pointerLockElement !== tela) { arrasta = true; prende(); } if (v.button === 0) tecla('Fogo', 1); if (v.button === 2) tecla('Mira', 1); });
  addEventListener('mouseup', v => { arrasta = false; if (v.button === 0) tecla('Fogo', 0); if (v.button === 2) tecla('Mira', 0); });
  const olha = (x, y) => { const s = .0021 * opt.sens * (mira ? .55 : 1); faz(() => e.jogo_olha(jogo, corta(x, -250, 250) * s, corta(y, -250, 250) * s * (opt.inv ? -1 : 1))); };
  const arrastaDedo = (x, y) => { const s = .006 * opt.sens; faz(() => e.jogo_olha(jogo, x * s, y * s * (opt.inv ? -1 : 1))); };
  addEventListener('mousemove', v => { if (estado === 'play' && !naOficina() && !mapa().aberto() && (document.pointerLockElement === tela || arrasta)) olha(v.movementX, v.movementY); });
  addEventListener('wheel', v => { if (estado === 'play' && !mapa().aberto()) faz(() => e.jogo_aproxima(jogo, v.deltaY * .001)); }, { passive: true });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) { preso = true; falta = false; } else if (preso && estado === 'play' && !naOficina() && !mapa().aberto()) pausa(); });
  function vai() { const pedido = e.jogo_numero(jogo, GAME.deliveryActive); if (!pedido && !mapa().marcado()) return; mapa().abre(false); if (pedido) { prende(); faz(() => e.jogo_ir(jogo)); return; } $('fade').className = 'on'; prende(); setTimeout(() => faz(() => { e.jogo_ir(jogo); const t = performance.now(), abre = setInterval(() => { if (e.jogo_numero(jogo, GAME.placeReady) !== 1 && performance.now() - t < 15e3) return; clearInterval(abre); setTimeout(() => $('fade').className = '', 250); }, 60); }), 500); }

  // o botão que fechou o menu só vale no jogo depois de solto: sem isso o A que confirma pula, e o Start pausa de novo
  const antes = {}, presos = new Set(), fechaMapa = () => { mapa().abre(false); prende(); }; let andava = false, voltou = -1e3; const prendeBotoes = () => navigator.getGamepads?.()?.[0]?.buttons.forEach((b, i) => { if (b.value > .1) presos.add(i); }); const segura = {};
  const passo = () => { olhaRitmo(); if (estado === 'pause') agora(); };
  function readGamepad(dt) {
    const g = estado === 'play' && !naOficina() && navigator.getGamepads?.()?.[0]; if (!g) return; if (g.buttons.some(b => b.pressed)) raiz.dataset.modo = 'pad'; const d = v => Math.abs(v) < .16 ? 0 : v, b = i => { const v = g.buttons[i]?.value || 0; if (presos.has(i)) { if (v > .1) return 0; presos.delete(i); } return v; }, novo = i => { const v = b(i) > .5, o = antes[i]; antes[i] = v; return v && !o; }, m = document.body.dataset.m45, carro = m === 'carro' || m === 'moto', voa = m === 'voo';
    const x = d(g.axes[0]), z = carro ? b(7) - b(6) : -d(g.axes[1]); if (x || z || andava) faz(() => e.jogo_anda(jogo, x, z)); andava = !!(x || z); const lx = d(g.axes[2]), ly = d(g.axes[3]); if (lx || ly) faz(() => e.jogo_olha(jogo, lx * 2.7 * dt, ly * 1.8 * dt));
    const toca = c => { tecla(c, 1); setTimeout(() => tecla(c, 0), 60); }, fica = (c, on) => { if (!!segura[c] !== !!on) { segura[c] = on; tecla(c, on ? 1 : 0); } };
    if (painel.balcao.aberto()) { if (novo(12)) painel.balcao.anda(-1); if (novo(13)) painel.balcao.anda(1); if (novo(0)) painel.balcao.usa(); if (novo(1) || novo(2)) faz(() => e.jogo_fecha_balcao(jogo)); return; }
    fica('Space', b(0) > .5 || voa && b(7) > .4); fica('ShiftRight', b(1) > .5 && !voa || b(10) > .5); fica('Desce', voa && (b(1) > .5 || b(6) > .4)); if (!carro && !voa) { fica('Mira', b(6) > .4); fica('Fogo', b(7) > .4); }
    if (novo(12)) toca('KeyZ'); if (novo(3)) toca('KeyF'); if (novo(2)) toca('KeyE'); if (novo(4)) toca('KeyQ'); if (novo(8)) toca('KeyC'); if (novo(9)) if (mapa().aberto()) fechaMapa(); else pausa();
  }
  marca(opt.q);
  return { tecla, solta, prendeBotoes, olha, dedo: arrastaDedo, prende, passo, readGamepad, pausa, joga, vai, opt, estado: () => estado, voltou: () => voltou, poe,
    abre() { $('loading').style.display = 'none'; $('menu').className = 'on carrega'; },
    chegou() { estado = 'menu'; $('ver').textContent = 'versão ' + VERSAO; raiz.classList.add('cidade'); $('loading').style.display = 'none'; if (quer) joga(); else $('menu').className = 'on'; } };
}
