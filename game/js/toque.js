// Jogar com o dedo: direcional que nasce onde o polegar encosta, botões, pedais, mapa e tela cheia. O main.js só baixa este arquivo em tela de toque (ou com ?toque).
// Cada dedo tem dono pelo pointerId, então andar, olhar e atirar valem ao mesmo tempo. passo() roda em cada passo do jogo e entrega tudo nos mesmos campos do controle de videogame (I.gx, I.gz, I.gr...).
import { clamp } from './core.js'; import { G } from './veh.js'; import { ui } from './ui.js';
const $ = i => document.getElementById(i), raiz = document.documentElement, OLHAR = 2.3; // um ponto do dedo gira isto a mais que um do mouse
const cria = (t, a = {}, html = '') => { const e = document.createElement(t); for (const k in a) e.setAttribute(k, a[k]); e.innerHTML = html; return e; };

// [nome, letreiro, desenho, onde aparece]. p: a pé, v: qualquer veículo no comando, m: só moto e bicicleta, c: carona, d: comandando o drone
const ICO = {
  pular: '<path d="M12 17V4M6.500 9.500 12 4l5.500 5.500M5 21h14"/>', soco: '<path d="M6 11V7.500a1.800 1.800 0 0 1 3.600 0V6a1.800 1.800 0 0 1 3.600 0v.7a1.800 1.800 0 0 1 3.600 0v1a1.700 1.700 0 0 1 3.200.8V13a7 7 0 0 1-7 7h-1.500A6.500 6.500 0 0 1 5 13.500c0-1.700 1-2.500 2.500-2.500H12a1.700 1.700 0 0 1 0 3.400H9.500"/>',
  tiro: '<path class="cheio" d="M2 6h19.500l1 1v3.200H14c-.2 2-1.500 3.200-3.500 3.200H9.300L8 19.500H2.800L4.800 11H2z"/>', mirar: '<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>', arma: '<path d="M4 9h14M14 4.500 18.500 9 14 13.500M20 16H6M10 11.800 5.500 16l4.500 4.500"/>',
  carro: '<path d="M13 4h6v16h-6M3 12h11M10 7.500 14.500 12 10 16.500"/>', sair: '<path d="M11 4H5v16h6M9 12h12M16.500 7.500 21 12l-4.500 4.500"/>', falar: '<path d="M4 5h16v11h-9l-5 4v-4H4z"/>',
  mao: '<circle cx="12" cy="12" r="6"/><path d="M5 5.500a9.500 9.500 0 0 0 0 13M19 5.500a9.500 9.500 0 0 1 0 13M10.700 15.200V8.800h1.700a1.900 1.900 0 0 1 0 3.800h-1.700"/>', buzina: '<path d="M3 10v4h4l7 4.500v-13L7 10zM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11"/>',
  drone: '<circle cx="5" cy="6.500" r="3"/><circle cx="19" cy="6.500" r="3"/><circle cx="5" cy="17.500" r="3"/><circle cx="19" cy="17.500" r="3"/><path d="M7.200 8.500 9.500 10.500M16.800 8.500l-2.300 2M7.200 15.500l2.300-2M16.800 15.500l-2.300-2M9.500 9.500h5v5h-5z"/>', subir: '<path d="M12 20V5M5.500 11 12 4.500 18.500 11"/>', descer: '<path d="M12 4v15M5.500 13l6.500 6.500 6.500-6.500"/>',
  grau: '<circle cx="6" cy="17" r="3.500"/><circle cx="16.500" cy="7" r="3.500"/><path d="M6 17l4-6 6.500-4M10 11 8 6.500M21 20.500H2"/>', camera: '<path d="M3 7h4l1.500-2.500h7L17 7h4v12H3z"/><circle cx="12" cy="13" r="3.600"/>', pausa: '<path d="M8 5v14M16 5v14"/>',
};
const BOT = [['pular', 'Pular', 'pular', 'p'], ['fogo', 'Soco', 'soco', 'p'], ['mirar', 'Mirar', 'mirar', 'p'], ['arma', 'Arma', 'arma', 'p'], ['carro', 'Entrar', 'carro', 'p'], ['falar', 'Falar', 'falar', 'p'], ['acel', 'Acelera', '', 'v'], ['freio', 'Freio', '', 'v'], ['mao', 'Freio de mão', 'mao', 'v'], ['buzina', 'Buzina', 'buzina', 'v'], ['grau', 'Grau', 'grau', 'm'], ['sair', 'Sair', 'sair', 'vc'], ['drone', 'Drone', 'drone', 'pd'], ['subir', 'Sobe', 'subir', 'd'], ['descer', 'Desce', 'descer', 'd'], ['camera', 'Câmera', 'camera', 'pvcd'], ['pausa', 'Pausa', 'pausa', 'pvcd'], ['mapa', 'Mapa', '', 'pvcd']];
const PEDAIS = ['acel', 'freio', 'mao']; // o dedo pode escorregar de um para o outro sem levantar
const DICAS = ['O lado esquerdo da tela anda e vira. O direito olha em volta.', 'Empurra o direcional até a borda pra correr.', 'Toca no mapinha pra abrir o mapa. Escolhe um lugar e vai direto pra lá.', 'O botão Drone solta o drone. Com ele no ar, o direcional voa e Sobe e Desce mudam a altura.', 'De moto, segura Grau pra empinar e escorrega o dedo pra baixo pra equilibrar.', 'Pra jogar em tela cheia no iPhone: Compartilhar, Adicionar à Tela de Início.', 'Se o jogo travar, vai em Opções e escolhe Leve.'];

export function liga(jogo) { // jogo: o que o main.js empresta (estado, olha, useCar, proxCam, para, resume, codigo, forcado)
  const { I, keys } = jogo, dedos = new Map(), aperta = {}, B = {}; let modo = '', mira = 0, umTiro = 0, umPulo = 0, gx = 0, gz = 0, corre = 0, puxa = 0, n = 0, volta = 0;
  document.head.append(cria('link', { rel: 'stylesheet', href: './toque.css' }));

  // ---- botões ----
  const camada = cria('div', { id: 'toque' }), pau = cria('div', { id: 'pau', 'aria-hidden': 'true' }, '<i></i>'), miolo = pau.firstChild; camada.append(pau);
  for (const [k, nome, ico, onde] of BOT) { const b = B[k] = cria('button', { type: 'button', class: 'bt b-' + k, 'data-b': k, tabindex: -1 }, `${ico ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[ico]}</svg>` : ''}<span>${nome}</span>`); b.onde = onde; b.ico = ico; camada.append(b); }
  const mapat = cria('div', { id: 'mapat' }, '<button type="button" class="ir" hidden></button><button type="button" class="fe">Fechar</button>'), ir = mapat.firstChild, vira = cria('div', { id: 'vira' }, '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="7" width="22" height="40" rx="4"/><path d="M36 12c11 1 18 8 19 18M50 25l5 6 5-6"/><rect class="d" x="20" y="35" width="40" height="22" rx="4"/></svg><b class="grossa">Vira o celular</b><p>O jogo é com a tela deitada. Se não virar sozinha, solta a trava de rotação do aparelho.</p><button type="button">Ver o menu</button>');
  document.body.append(camada, mapat, vira);
  const mostra = (k, on) => { const b = B[k]; if (b.on === on) return; b.on = on; b.classList.toggle('on', on); if (!on) for (const [id, d] of dedos) if (d.b === k) larga(id); };
  const troca = (k, nome, ico) => { const b = B[k]; if (b.nome !== nome) { b.nome = nome; b.lastChild.textContent = nome; } if (ico && b.ico !== ico) { b.ico = ico; b.firstChild.innerHTML = ICO[ico]; } };
  const acende = (k, on) => { aperta[k] = on; B[k].classList.toggle('ap', !!on); };

  // ---- dedos ----
  const tam = () => pau.offsetWidth / 2 || 56;
  function desce(k, e) { // o que cada botão faz na hora em que o dedo encosta
    acende(k, 1); const P = G.P;
    if (k === 'pular') { umPulo = 1; I.jumpP = 1; } else if (k === 'fogo') umTiro = I.click = 1; else if (k === 'mirar') mira = !mira; else if (k === 'arma') { if (!P.car && !P.carona) P.wpn = 1 - P.wpn; } else if (k === 'carro' || k === 'sair') jogo.useCar(); else if (k === 'falar') I.e = 1; else if (k === 'buzina') keys.KeyH = 1; else if (k === 'camera') jogo.proxCam(); else if (k === 'drone') jogo.drone(); else if (k === 'grau') { puxa = 1; e.y0 = e.y; }
  }
  function sobe(k) { acende(k, 0); if (k === 'buzina') keys.KeyH = 0; else if (k === 'grau') puxa = 0; else if (k === 'pausa') jogo.pause(); else if (k === 'mapa') ui.toggleMap(true); } // pausa e mapa só ao soltar: abrir tela com o dedo encostado clicaria no que aparece embaixo dele
  function larga(id, fora) { const d = dedos.get(id); if (!d) return; dedos.delete(id); if (d.t === 'pau') { gx = gz = corre = 0; pau.className = ''; pau.style.transform = miolo.style.transform = ''; } else if (d.t === 'b') { if (fora && (d.b === 'pausa' || d.b === 'mapa')) acende(d.b, 0); else sobe(d.b); } }
  function solta() { for (const id of [...dedos.keys()]) larga(id, 1); umTiro = umPulo = mira = 0; for (const k in aperta) if (aperta[k]) acende(k, 0); }
  function manche(d) { // o direcional segue o dedo que passa da borda: voltar para trás responde na hora
    const R = tam(), carro = modo !== 'p' && modo !== 'd', dx = d.x - d.x0, dy = carro ? 0 : d.y - d.y0, L = Math.hypot(dx, dy), m = Math.min(1, L / R); if (L > R) { d.x0 += dx * (1 - R / L); d.y0 += dy * (1 - R / L); } if (carro) d.y0 = d.y;
    const ux = L ? dx / L * m : 0, uy = L ? dy / L * m : 0; pau.style.transform = `translate(${d.x0 - R}px,${d.y0 - R}px)`; miolo.style.transform = `translate(${ux * R * .62}px,${uy * R * .62}px)`;
    if (carro) { gx = Math.abs(ux) < .06 ? 0 : Math.sign(ux) * Math.abs(ux) ** 1.35; gz = corre = 0; } else { gx = m < .16 ? 0 : ux; gz = m < .16 ? 0 : -uy; corre = m > .96 ? 1 : 0; } pau.className = 'on' + (corre ? ' corre' : '');
  }
  const dentro = (k, x, y) => { if (!B[k].on) return 0; const r = B[k].getBoundingClientRect(); return x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6; };
  const vale = e => e.pointerType !== 'mouse' || jogo.forcado && e.button === 0;
  camada.addEventListener('pointerdown', e => {
    if (!vale(e) || jogo.estado() !== 'play') return; e.preventDefault(); try { camada.setPointerCapture(e.pointerId); } catch { /* dedo que já saiu */ } larga(e.pointerId, 1);
    const k = e.target.closest?.('[data-b]')?.dataset.b, d = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }, tem = t => [...dedos.values()].some(q => q.t === t);
    if (k) { d.t = 'b'; d.b = k; dedos.set(e.pointerId, d); desce(k, d); } else if (e.clientX < innerWidth * .42) { if (tem('pau') || modo === 'c') return; d.t = 'pau'; dedos.set(e.pointerId, d); pau.className = 'on'; manche(d); } else if (!tem('olha')) { d.t = 'olha'; dedos.set(e.pointerId, d); }
  });
  camada.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    if (d.t === 'pau') manche(d); else if (d.t === 'olha' || d.b === 'fogo') { const s = OLHAR * (mira ? .55 : 1); jogo.olha(dx * s, dy * s); } // atira e acerta a mira com o mesmo dedo
    else if (d.b === 'grau') puxa = clamp(1 - (d.y - d.y0) / (tam() * .75), -1, 1); else if (PEDAIS.includes(d.b) && !dentro(d.b, d.x, d.y)) { const k = PEDAIS.find(k => dentro(k, d.x, d.y)); if (k) { sobe(d.b); d.b = k; desce(k, d); } }
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) camada.addEventListener(t, e => larga(e.pointerId, t !== 'pointerup'));
  for (const e of [camada, $('map'), vira]) e.addEventListener('touchstart', ev => { if (!ev.target.closest('#vira button')) ev.preventDefault(); }, { passive: false }); // sem isto o navegador repete o toque como clique do mouse

  // ---- o que o jogo lê ----
  const api = {
    passo() {
      const P = G.P, v = P.car, m = v ? (v.moto ? 'm' : 'v') : P.carona ? 'c' : G.drone?.voa ? 'd' : 'p', a = aperta;
      if (m !== modo) { modo = m; camada.className = 'm-' + m; for (const k in B) if (!/carro|falar|mirar/.test(k)) { const o = B[k].onde; mostra(k, o.includes(m) || m === 'm' && o.includes('v')); } mira = 0; for (const d of dedos.values()) if (d.t === 'pau') { d.x0 = d.x; d.y0 = d.y; manche(d); } n = 0; }
      if (n-- <= 0) { // botões que dependem do que tem por perto
        n = 5; const pe = m === 'p' && !P.dead && !P.enter, t = pe && /^F: (\S+)/.exec(G.prompt || ''); mostra('carro', !!t); if (t) troca('carro', { roubar: 'Roubar', pegar: 'Carona' }[t[1]] || 'Entrar'); mostra('falar', pe && G.peds.some(p => !p.down && !p.cop && Math.hypot(p.x - P.x, p.z - P.z) < 3.5)); mostra('mirar', m === 'p' && !!P.wpn); if (!P.wpn) mira = 0; troca('fogo', P.wpn ? 'Tiro' : 'Soco', P.wpn ? 'tiro' : 'soco'); B.mirar.classList.toggle('li', !!mira); troca('drone', G.drone?.est ? 'Voltar' : 'Drone');
      }
      if ([...dedos.values()].some(d => d.t === 'olha')) jogo.olha(0, 0); // dedo parado olhando para o lado segura a câmera
      if (ui.map) return; if (gx || gz) { I.gx = gx; I.gz = v ? I.gz : gz; } if (corre) I.gr = true;
      if (v) { if (a.acel || a.freio) I.gz = (a.acel ? 1 : 0) - (a.freio ? 1 : 0); if (a.grau && m === 'm') { I.gr = true; if (!a.freio) I.gz = puxa; } if (a.mao) I.gj = true; } else if (m === 'p') { if (a.pular || umPulo) I.gj = true; if (a.fogo || umTiro) I.gf = true; if (mira) I.ga = true; } else if (m === 'd') { if (a.subir) I.gj = true; if (a.descer) I.gd = true; } umPulo = umTiro = 0;
    },
    frase: t => t.replace(/^F: (.)/, (_, c) => c.toUpperCase()).replace('Espaço: pular na caçamba', 'Pular sobe na caçamba'),
    mapa(on) { solta(); mapat.classList.toggle('on', !!on); if (on) alvo(); },
  };

  // ---- mapa: um dedo arrasta, dois dão zoom, toque marca ----
  const M = $('map'), md = new Map(); let andou = 0, pinta = 0; const desenha = () => { pinta ||= requestAnimationFrame(() => { pinta = 0; if (ui.map) ui.drawMap(); }); };
  const lugar = (x, y) => { let b = null, bd = 26; for (const [X, Z, nome, dy] of [...ui.names.map(q => [q[1], q[2], q[0], ui.mk > .16 ? -15 : 0]), ...[...(G.marks || []), ...(G.amigos || [])].map(q => [q.x, q.z, q.n || '', 0])]) { const px = (X - ui.mx) * ui.mk + innerWidth / 2, py = (Z - ui.mz) * ui.mk + innerHeight / 2, d = Math.min(Math.hypot(px - x, py - y), Math.hypot((px - x) * .4, py + dy - y)); if (d < bd) { bd = d; b = { px, py, nome }; } } return b; };
  let destino = ''; function alvo() { ir.hidden = !G.way; if (G.way) ir.textContent = destino ? 'Ir pra ' + destino : 'Ir pra lá'; }
  M.addEventListener('pointerdown', e => { if (!vale(e)) return; try { M.setPointerCapture(e.pointerId); } catch { /* dedo que já saiu */ } if (!md.size) andou = 0; md.set(e.pointerId, [e.clientX, e.clientY]); if (md.size > 1) andou = 99; });
  M.addEventListener('pointermove', e => {
    const d = md.get(e.pointerId); if (!d) return; const x = e.clientX, y = e.clientY; if (md.size === 1) { andou += Math.abs(x - d[0]) + Math.abs(y - d[1]); if (andou < 9) return; ui.mx -= (x - d[0]) / ui.mk; ui.mz -= (y - d[1]) / ui.mk; }
    else { const o = [...md.entries()].find(q => q[0] !== e.pointerId)[1], a = Math.hypot(d[0] - o[0], d[1] - o[1]) || 1, b = Math.hypot(x - o[0], y - o[1]) || 1, cx = (d[0] + o[0]) / 2 - innerWidth / 2, cy = (d[1] + o[1]) / 2 - innerHeight / 2, wx = ui.mx + cx / ui.mk, wz = ui.mz + cy / ui.mk; ui.mk = clamp(ui.mk * b / a, .09, 3); ui.mx = wx - ((x + o[0]) / 2 - innerWidth / 2) / ui.mk; ui.mz = wz - ((y + o[1]) / 2 - innerHeight / 2) / ui.mk; }
    d[0] = x; d[1] = y; desenha();
  });
  M.addEventListener('pointerup', e => { if (!md.delete(e.pointerId) || andou >= 9 || !ui.map) return; const l = lugar(e.clientX, e.clientY); destino = l?.nome || ''; ui.click(l ? { clientX: l.px, clientY: l.py } : e); alvo(); }); for (const t of ['pointercancel', 'lostpointercapture']) M.addEventListener(t, e => md.delete(e.pointerId));
  ir.onclick = () => ui.ir(); mapat.lastChild.onclick = () => ui.toggleMap(false);

  // ---- tela cheia, deitada, e o aviso para quem segura o celular em pé ----
  const emPe = matchMedia('(orientation:portrait)'), ligado = () => G.toque === api;
  async function cheia() { try { if (!document.fullscreenElement && !document.webkitFullscreenElement) await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen?.()); } catch { /* o iPhone não deixa */ } try { await screen.orientation?.lock?.('landscape'); } catch { /* nem isto */ } }
  function confere() { if (!ligado()) return; if (emPe.matches) { if (jogo.estado() === 'play') { if (ui.map) ui.toggleMap(false); jogo.para(); volta = 1; vira.className = 'on'; } } else if (vira.className) { vira.className = ''; if (volta) jogo.resume(); volta = 0; } }
  emPe.addEventListener('change', () => { solta(); confere(); setTimeout(() => dispatchEvent(new Event('resize')), 350); }); // o iPhone só acerta o tamanho da janela um instante depois de virar
  vira.lastChild.onclick = () => { vira.className = ''; volta = 0; };
  new MutationObserver(() => { solta(); if (ligado() && jogo.estado() === 'play') { cheia(); setTimeout(confere, 900); } }).observe($('menu'), { attributes: true, attributeFilter: ['class'] });
  for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { if (ligado() && !document.fullscreenElement && !document.webkitFullscreenElement && jogo.estado() === 'play') jogo.para(); });
  addEventListener('blur', solta); addEventListener('pagehide', solta); document.addEventListener('visibilitychange', () => { if (!document.hidden) return; solta(); if (ligado()) jogo.para(); });
  for (const t of ['gesturestart', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(t, e => { if (ligado() && e.target.tagName !== 'INPUT') e.preventDefault(); }, { passive: false });

  // ---- menus ----
  for (const s of document.querySelectorAll('#ctl .cods span')) s.addEventListener('click', () => ligado() && jogo.estado() === 'pause' && jogo.codigo(s.textContent));
  for (const i of ['sln', 'slc', 'sll']) $(i).addEventListener('blur', () => scrollTo(0, 0)); // o teclado do celular empurra a página
  const tip = cria('span', { class: 'so-dedo' }, DICAS[0]); $('tip').after(tip); let nd = 0; const td = setInterval(() => { if (window.READY) clearInterval(td); else tip.textContent = DICAS[++nd % DICAS.length]; }, 4800);

  // quem tem dedo e mouse troca de um para o outro na hora
  function usa(on) { if (on === ligado()) return; solta(); G.toque = on ? api : null; raiz.classList.toggle('toque', on); mapat.classList.toggle('on', on && !!ui.map); if (!on) vira.className = ''; }
  G.toque = null; usa(true); if (!jogo.forcado) { addEventListener('pointerdown', e => usa(e.pointerType !== 'mouse'), true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) usa(false); }, true); }
}
