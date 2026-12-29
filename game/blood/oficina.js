import { FROTA } from '../js/frota/catalogo.js';
const MODELOS = Object.keys(FROTA), nomeDe = t => FROTA[MODELOS[t]]?.ficha.nome || 'Carro';
const CASAS = { frente: ['ka', 0, 5], tras: ['ka', 5, 5], cambagem: ['ka', 10, 3], fora: ['ka', 13, 3], aro: ['ka', 16, 3], mola: ['ka', 19, 2], tinta: ['ka', 21, 3], pelicula: ['ka', 24, 3], motor: ['ka', 27, 2], asa: ['ka', 29, 3], som: ['kb', 29, 3], neon: ['kb', 0, 12], corRoda: ['kb', 12, 12], temCor: ['kb', 24, 1], pulsa: ['kb', 25, 1], roda: ['kb', 26, 3] };
export const le = (kit, peca) => { const [n, de, casas] = CASAS[peca]; return kit[n] >>> de & (1 << casas) - 1; };
export const poe = (kit, peca, v) => { const [n, de, casas] = CASAS[peca], m = (1 << casas) - 1; return { ...kit, [n]: (kit[n] & ~(m << de) | (v & m) << de) >>> 0 }; };
const daBarra = v => v < 0 ? -v : v > 0 ? 20 + v : 0, paraBarra = n => n <= 20 ? -n || 0 : n - 20;
const curta = c => [16, 8, 0].reduce((a, s) => a << 4 | Math.round((c >> s & 255) / 17), 0), longa = c => (c >> 8 & 15) * 0x110000 | (c >> 4 & 15) * 0x1100 | (c & 15) * 0x11, hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
const CORES = [0xececec, 0x121316, 0x7a7f85, 0xb30f17, 0xe8590c, 0xf4b400, 0xc6e01a, 0x128a3a, 0x0fa3a3, 0x1f6fe0, 0x14235e, 0x5b1fa8, 0xd61a7f, 0x5a2d12];
const NEONS = [0x00aaff, 0x2233ff, 0xaa00ff, 0xff0088, 0xff1100, 0xff6600, 0x33ff00, 0x00ffbb, 0xffffff], ARO = [0xe0e0e0, 0x18181a, 0x6a6e73, 0xc89b3c, 0x7a4a22, 0xb30f17, 0x1f6fe0, 0xececec];
const DESENHO = 'M50 50m-42 0a42 42 0 1 0 84 0a42 42 0 1 0-84 0', raios = (n, l, p = 0, t = 0) => Array.from({ length: n }, (_, i) => (p ? [-p, p] : [0]).map(q => `<path d="M${50 + q} 46L${50 + q + t} 11" stroke-width="${l}" transform="rotate(${i * 360 / n} 50 50)"/>`).join('')).join('');
const RODAS = [['Original', ''], ['Cinco pontas', raios(5, 13)], ['Palito', raios(16, 3)], ['Dupla', raios(5, 5, 6)], ['Turbina', raios(11, 5, 0, 16)], ['Estrela', raios(6, 8)], ['Três pontas', raios(3, 22)]];
const ASAS = [['Sem', ''], ['Rente', 'M14 80Q50 68 86 80'], ['Baixo', 'M10 62h80M18 62v20M82 62v20'], ['Alto', 'M8 44h84M28 44v38M72 44v38M8 36v16M92 36v16'], ['De pista', 'M4 30h92M34 30v52M66 30v52M4 18v28M96 18v28'], ['Duplo', 'M8 52h84M8 28h84M28 52v30M72 52v30M8 22v36M92 22v36']];

const SETA = { volta: 'M14 6l-6 6 6 6', vai: 'M10 6l6 6-6 6', menos: 'M5 12h14', mais: 'M12 5v14M5 12h14', fecha: 'M6 6l12 12M18 6L6 18', garagem: 'M3 11l9-6 9 6v9H3zM7 20v-6h10v6', desfaz: 'M8 6L3 11l5 5M3 11h11a5 5 0 0 1 0 10h-3', conserta: 'M20 7a5 5 0 0 1-7 5l-7 8-3-3 8-7a5 5 0 0 1 5-7l-2 4 2 2z' }, ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SETA[n]}"/></svg>`;
const ORDEM = ['altura', 'rodas', 'pintura', 'vidro', 'neon', 'motor', 'asa', 'som'];

export function ligaOficina({ e, jogo, guarda, tela, faz, comando, toast }) {
  const caixa = document.getElementById('ofi'); let kit = null, novo = null, parte = null, pag = 0, dela = false, classe = 0;
  const numero = k => e.jogo_kit_de(jogo, k), aberta = () => !!kit;
  const bota = k => { kit = k; faz(() => { if (kit) e.jogo_kit(jogo, kit.ka, kit.kb, kit.cor); }); };
  const garagem = () => { const l = guarda.get('garagem', []); return Array.isArray(l) ? l.filter(c => c && MODELOS[c.tipo]) : []; };
  const igual = (a, b) => a.ka === b.ka && a.kb === b.kb && a.cor === b.cor;
  const salva = () => { const l = garagem().filter(c => c.tipo !== kit.tipo); if (kit.ka || kit.kb || kit.cor !== fabrica()) l.unshift({ tipo: kit.tipo, ka: kit.ka, kb: kit.kb, cor: kit.cor, fabrica: fabrica() }); guarda.set('garagem', l.slice(0, 24)); };
  const fabrica = () => novo.fabrica;

  const barra = (peca, nome, de, ate, diz, lido = v => v) => { const v = lido(le(kit, peca)); return `<label class="ofl"><span>${nome}<b>${diz(v)}</b></span><input type="range" min="${de}" max="${ate}" step="1" value="${v}" data-peca="${peca}"></label>`; };
  const passo = (peca, nome, ate, diz) => { const v = le(kit, peca); return `<div class="ofn"><span>${nome}</span><button type="button" data-peca="${peca}" data-v="${v - 1}" aria-label="${nome}: menos"${v ? '' : ' disabled'}>${ic('menos')}</button><b>${diz(v)}</b><button type="button" data-peca="${peca}" data-v="${v + 1}" aria-label="${nome}: mais"${v < ate ? '' : ' disabled'}>${ic('mais')}</button></div>`; };
  const escolha = (peca, nome, l) => `<div class="ofl"><span>${nome}</span><div class="ofs">${l.map(([v, t]) => `<button type="button" data-peca="${peca}" data-v="${v}" aria-pressed="${le(kit, peca) === v}">${t}</button>`).join('')}</div></div>`;
  const cores = (o, nome, l, atual, sem) => `<div class="ofl"><span>${nome}</span><div class="ofs ofc">${sem ? `<button type="button" class="sem" data-${o}="-1" aria-pressed="${atual === null}">${sem}</button>` : ''}${l.map(c => `<button type="button" data-${o}="${c}" style="--c:${hex(c)}" aria-label="Cor ${hex(c)}" aria-pressed="${atual === c}"></button>`).join('')}<label class="livre" style="--c:${hex(atual ?? 0x888888)}" aria-label="Outra cor"><input type="color" data-${o}="livre" value="${hex(atual ?? 0x888888)}"></label></div></div>`;
  const pecas = (peca, l, desenho) => `<div class="ofs ofr">${l.map(([n, d], i) => `<button type="button" data-peca="${peca}" data-v="${i}" aria-pressed="${le(kit, peca) === i}">${desenho(d)}${n}</button>`).join('')}</div>`;
  const NIVEL = v => v === 0 ? 'original' : v === -20 ? 'raspando no chão' : v < 0 ? `${Math.round(-v * 5)}% baixo` : `${v} de 11 mais alto`;
  const PARTES = {
    altura: ['Altura', () => '', [() => `<div class="ofs">${[['Original', 0], ['Baixo', -10], ['Socado', -16], ['Raspando', -20]].map(([t, v]) => `<button type="button" data-altura="${v}" aria-pressed="${['frente', 'tras'].every(p => paraBarra(le(kit, p)) === v)}">${t}</button>`).join('')}</div>` + barra('frente', 'Frente', -20, 11, NIVEL, paraBarra) + barra('tras', 'Traseira', -20, 11, NIVEL, paraBarra), () => escolha('mola', 'Mola', [[0, 'Original'], [1, 'Macia'], [2, 'Firme'], [3, 'De pista']])], 'Mola'],
    rodas: ['Rodas', () => RODAS[le(kit, 'roda')]?.[0] ?? '', [() => pecas('roda', RODAS, d => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${DESENHO}" stroke-width="6"/>${d || '<circle cx="50" cy="50" r="20"/>'}</svg>`) + passo('aro', 'Aro', 7, v => v ? `+${v}` : 'original'), () => cores('roda', 'Cor da roda', ARO.map(c => longa(curta(c))), le(kit, 'temCor') ? longa(le(kit, 'corRoda')) : null, 'Original') + passo('fora', 'Para fora', 7, v => v ? `${(v * .8).toFixed(1).replace('.', ',')} cm` : 'original') + passo('cambagem', 'Cambagem', 7, v => v ? `${(v * 1.2).toFixed(1).replace('.', ',')}°` : 'original')], 'Cor e ajuste'],
    pintura: ['Pintura', () => '', [() => cores('cor', 'Cor', CORES, kit.cor) + escolha('tinta', 'Acabamento', [[0, 'Original'], [1, 'Liso'], [2, 'Metálico'], [3, 'Fosco'], [4, 'Perolado'], [5, 'Cromado']])]],
    vidro: ['Vidro', () => '', [() => passo('pelicula', 'Película', 7, v => v ? v === 7 ? 'preto total' : `${Math.round(v * 100 / 7)}%` : 'sem')]],
    neon: ['Neon', () => '', [() => cores('neon', 'Cor', NEONS, le(kit, 'neon') ? longa(le(kit, 'neon')) : null, 'Sem') + escolha('pulsa', 'Jeito', [[0, 'Aceso'], [1, 'Pulsando']])]],
    motor: ['Motor', () => '', [() => escolha('motor', 'Preparação', [[0, 'Original'], [1, 'Estágio 1'], [2, 'Estágio 2'], [3, 'Estágio 3']]) + `<p class="ofp">${['Motor de fábrica.', 'Arranca 13% mais forte e corre 6% mais.', 'Arranca 26% mais forte e corre 12% mais.', 'Arranca 39% mais forte e corre 18% mais.'][le(kit, 'motor')]}</p>`]],
    asa: ['Aerofólio', () => ASAS[le(kit, 'asa')]?.[0] ?? '', [() => pecas('asa', ASAS, d => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M6 84h88" stroke-width="4"/><path d="${d}" stroke-width="6"/></svg>`)]],
    som: ['Som', () => '', [() => escolha('som', 'O que toca', [[0, 'Sem som'], [1, 'Funk'], [2, 'Eletrônico'], [3, 'Rap'], [4, 'Vanerão']]) + '<p class="ofp">Toca com alguém no carro, e quem está perto na sala ouve.</p>']],
    garagem: ['Garagem', () => '', [() => { const l = garagem(); return l.length ? `<ul class="ofg">${l.map((c, i) => `<li><i style="--c:${hex(c.cor)}"></i><b>${nomeDe(c.tipo)}</b>${kit && c.tipo === kit.tipo && dela ? '<span>é este</span>' : `<button type="button" data-traz="${i}">Trazer</button>`}</li>`).join('')}</ul>` : '<p class="ofp">Muda qualquer coisa num carro e ele fica guardado aqui. Depois é só trazer.</p>'; }]] };
  const pontos = () => !dela ? [] : classe === 1 ? ['pintura', 'motor'] : classe === 2 ? ['pintura', 'vidro', 'neon', 'motor', 'som'] : ORDEM;
  const mexido = () => dela && !!(kit.ka || kit.kb || kit.cor !== fabrica());
  const corpo = () => {
    const q = caixa.querySelector('.ofq'), o = caixa.querySelector('[data-original]'); if (o) o.hidden = !mexido(); q.hidden = !parte; if (!parte) return;
    const [nome, posto, pags, mais] = PARTES[parte], m = q.querySelector('.ofm'), c = q.querySelector('.ofb'), x = [...c.querySelectorAll('.ofs')].map(f => f.scrollLeft);
    q.querySelector('h3').textContent = nome; q.querySelector('header span').textContent = posto(); q.querySelector('[data-pag]').hidden = !pag; m.hidden = !mais || !!pag; m.firstChild.textContent = mais || '';
    c.innerHTML = pags[pag](); c.querySelectorAll('.ofs').forEach((f, i) => { if (x[i]) f.scrollLeft = x[i]; else f.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  };
  const lado = () => { const larga = caixa.clientWidth > caixa.clientHeight * 1.2; caixa.classList.toggle('alto', !larga); const k = parte && larga ? .8 : 0; faz(() => e.jogo_oficina_lado?.(jogo, k)); };
  const abreParte = (p, g = 0) => { parte = p; pag = g; for (const b of caixa.querySelectorAll('[data-parte]')) b.setAttribute('aria-pressed', b.dataset.parte === parte); caixa.querySelector('[data-garagem]')?.setAttribute('aria-pressed', parte === 'garagem'); caixa.classList.toggle('balao', !!parte); corpo(); lado(); };
  const monta = () => {
    caixa.innerHTML = `<div class="ofv"></div><header class="oft"><div><small>Oficina</small><h2>${dela ? nomeDe(kit.tipo) : 'Garagem'}</h2></div>${dela ? `<button type="button" data-garagem aria-pressed="false">${ic('garagem')}<span>Garagem</span></button>${numero(8) > 0 ? `<button type="button" data-conserta>${ic('conserta')}<span>Consertar</span></button>` : ''}<button type="button" data-original hidden>${ic('desfaz')}<span>Original</span></button>` : ''}<button type="button" class="ofx" data-fecha>Pronto</button></header>${pontos().map(p => `<button type="button" class="ofo" data-parte="${p}" aria-pressed="false" hidden><i></i><span>${PARTES[p][0]}</span></button>`).join('')}<section class="ofq" aria-label="Ajustes" hidden><header><button type="button" data-pag="0" aria-label="Voltar" hidden>${ic('volta')}</button><h3></h3><span></span><button type="button" class="ofm" data-pag="1" hidden> ${ic('vai')}</button><button type="button" data-balao aria-label="Fechar">${ic('fecha')}</button></header><div class="ofb"></div></section>${dela ? '<p class="ofh">Toca num ponto para mexer. Arrasta fora deles para girar.</p>' : ''}`;
    abreParte(dela ? null : 'garagem');
  };
  const muda = (peca, v) => { bota(poe(kit, peca, v)); salva(); };

  const poePontos = () => {
    const bs = [...caixa.querySelectorAll('.ofo')], W = caixa.clientWidth, H = caixa.clientHeight, ps = []; if (!bs.length || !W) return;
    for (const b of bs) { const v = e.jogo_parte ? e.jogo_parte(jogo, ORDEM.indexOf(b.dataset.parte)) : -1; if (v < 0) { b.hidden = true; continue; } ps.push({ b, x: Math.floor(v / 4096) / 4096 * W, y: v % 4096 / 4096 * H }); }
    for (let n = 0; n < 4; n++) for (let i = 0; i < ps.length; i++) for (let k = i + 1; k < ps.length; k++) { const a = ps[i], c = ps[k]; let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d >= 46) continue; if (d < .01) dx = 0, dy = d = 1; const f = (46 - d) / 2 / d; a.x -= dx * f; a.y -= dy * f; c.x += dx * f; c.y += dy * f; }
    const meio = ps.reduce((s, p) => s + p.x, 0) / (ps.length || 1);
    const postos = [], bate = (c, p) => ps.some(q => q !== p && q.x > c[0] - 14 && q.x < c[1] + 14 && Math.abs(q.y - p.y) < 25) || postos.some(o => o[0] < c[1] && o[1] > c[0] && Math.abs(o[2] - p.y) < 23);
    for (const p of ps) {
      const l = p.b.lastElementChild.offsetWidth || 60, lados = p.x < meio ? [1, 0] : [0, 1], cabe = lados.map(e => e ? [p.x - 18 - l, p.x - 18] : [p.x + 18, p.x + 18 + l]).findIndex(c => c[0] > 2 && c[1] < W - 2 && !bate(c, p)), e = lados[Math.max(0, cabe)];
      if (cabe >= 0) postos.push(e ? [p.x - 18 - l, p.x - 18, p.y] : [p.x + 18, p.x + 18 + l, p.y]);
      p.b.hidden = false; p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; p.b.classList.toggle('e', !!e); p.b.classList.toggle('m', cabe < 0 && p.b.dataset.parte !== parte);
    }
  };

  caixa.addEventListener('input', v => { const t = v.target, p = t.dataset.peca; if (t.type === 'range') { const n = +t.value, m = document.createElement('div'); muda(p, daBarra(n)); m.innerHTML = PARTES[parte][2][pag](); t.previousElementSibling.lastElementChild.textContent = m.querySelector(`input[data-peca=${p}]`).previousElementSibling.lastElementChild.textContent; } else if (t.type === 'color') { pinta(t, parseInt(t.value.slice(1), 16)); t.parentElement.style.setProperty('--c', t.value); } });
  caixa.addEventListener('change', () => corpo());
  function pinta(t, c) {
    if ('cor' in t.dataset) bota({ ...kit, cor: c }); else if ('neon' in t.dataset) bota(poe(kit, 'neon', c < 0 ? 0 : curta(c) || 1)); else if ('roda' in t.dataset) bota(poe(poe(kit, 'corRoda', c < 0 ? 0 : curta(c)), 'temCor', c < 0 ? 0 : 1)); salva();
  }
  caixa.addEventListener('click', v => {
    const b = v.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('fecha' in d) return fecha();
    if (d.parte) return abreParte(d.parte === parte ? null : d.parte);
    if ('garagem' in d) return abreParte(parte === 'garagem' ? null : 'garagem');
    if ('balao' in d) return dela ? abreParte(null) : fecha();
    if (d.pag) return abreParte(parte, +d.pag);
    if ('conserta' in d) { faz(() => e.jogo_conserta(jogo)); b.remove(); return toast('Consertado, novo em folha.'); }
    if ('original' in d) { bota({ ...kit, ka: 0, kb: 0, cor: fabrica() }); salva(); } else if (d.altura) { bota(poe(poe(kit, 'frente', daBarra(+d.altura)), 'tras', daBarra(+d.altura))); salva(); } else if (d.peca) muda(d.peca, +d.v); else if (d.traz) return traz(garagem()[+d.traz]); else pinta(b, +(d.cor ?? d.neon ?? d.roda));
    corpo();
  });
  const dedos = new Map(); let vao = 0, andou = 0;
  caixa.addEventListener('pointerdown', v => { if (!v.target.classList.contains('ofv')) return; dedos.set(v.pointerId, [TELA.x(v), TELA.y(v)]); vao = 0; if (dedos.size === 1) andou = 0; else andou = 99; try { v.target.setPointerCapture(v.pointerId); } catch { } });
  caixa.addEventListener('pointermove', v => { const a = dedos.get(v.pointerId); if (!a) return; const x = TELA.x(v), y = TELA.y(v); dedos.set(v.pointerId, [x, y]); andou += Math.abs(x - a[0]) + Math.abs(y - a[1]); if (dedos.size === 1) { faz(() => e.jogo_olha(jogo, (x - a[0]) * .006, (y - a[1]) * .004)); return; } const [p, q] = [...dedos.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]), k = vao; if (k) faz(() => e.jogo_aproxima(jogo, -Math.log(l / k))); vao = l; });
  for (const n of ['pointerup', 'pointercancel']) caixa.addEventListener(n, v => { if (!dedos.delete(v.pointerId)) return; vao = 0; if (n === 'pointerup' && !dedos.size && andou < 8 && parte && dela) abreParte(null); });
  // as faixas rolam sozinhas com o dedo; com o mouse, só com isto
  let puxa = null, arrastou = false;
  const faixaDe = v => { const f = v.target.closest('.ofs'); return f && f.scrollWidth > f.clientWidth ? f : null; };
  const desliza = p => { let x = p.f.scrollLeft, antes = 0; const passo = t => { if (puxa !== p) return; const dt = antes ? t - antes : 0; antes = t; p.f.scrollLeft = x += p.vel * dt; p.vel *= Math.exp(-dt / 120); if (Math.abs(p.vel) > .02) requestAnimationFrame(passo); }; requestAnimationFrame(passo); };
  caixa.addEventListener('pointerdown', v => { if (v.pointerType !== 'mouse') return; puxa = null; const f = v.button ? null : faixaDe(v), x = TELA.x(v); if (f) puxa = { f, x, de: x, rolou: f.scrollLeft, t: v.timeStamp, vel: 0, preso: true }; });
  caixa.addEventListener('pointermove', v => {
    const p = puxa; if (!p?.preso || v.pointerType !== 'mouse') return; if (!v.buttons) { puxa = null; return; }
    const x = TELA.x(v), dt = v.timeStamp - p.t; if (!arrastou) { if (Math.abs(x - p.de) < 6) return; arrastou = true; p.f.setPointerCapture(v.pointerId); }
    p.f.scrollLeft = p.rolou + p.de - x; if (dt > 0) { p.vel = p.vel * .4 + (p.x - x) / dt * .6; p.x = x; p.t = v.timeStamp; }
  });
  for (const n of ['pointerup', 'pointercancel']) caixa.addEventListener(n, v => { const p = puxa; if (!p?.preso || v.pointerType !== 'mouse') return; p.preso = false; if (arrastou && v.timeStamp - p.t < 60) desliza(p); setTimeout(() => arrastou = false); });
  caixa.addEventListener('click', v => { if (arrastou) { v.preventDefault(); v.stopPropagation(); } }, true);
  // em cima da faixa a roda não aproxima a câmera; na ponta, sobra para o painel
  caixa.addEventListener('wheel', v => { const f = faixaDe(v); if (!f) return; v.stopPropagation(); if (Math.abs(v.deltaX) >= Math.abs(v.deltaY)) return; const x = f.scrollLeft; f.scrollLeft += v.deltaY * (v.deltaMode ? 30 : 1); if (f.scrollLeft !== x) v.preventDefault(); }, { passive: false });
  addEventListener('resize', () => { if (kit) lado(); });

  function traz(c) { fecha(); let n = 0; const tenta = () => faz(() => { if (e.jogo_traz(jogo, c.tipo, c.ka, c.kb, c.cor)) return toast(nomeDe(c.tipo) + ' da garagem, na tua frente.'); if (!n) toast('Já vem...'); if (++n < 150) setTimeout(tenta, 100); }); tenta(); }
  function mostra() { document.body.classList.add('oficina'); comando().solta(); document.exitPointerLock?.(); caixa.hidden = false; monta(); }
  function abre() {
    if (kit) return; if (comando().estado() !== 'play') comando().joga();
    faz(() => {
      const t = e.jogo_oficina(jogo, 1); if (t === 99) return toast('Para o carro primeiro.');
      dela = t > 0; if (!dela) { if (!garagem().length) return toast('Entra num carro e abre a oficina para mexer nele.'); kit = { tipo: -1, ka: 0, kb: 0, cor: 0 }; novo = { fabrica: 0 }; return mostra(); }
      kit = { tipo: t - 1, ka: numero(1) >>> 0, kb: numero(2) >>> 0, cor: numero(3) >>> 0 }; classe = numero(4);
      const guardado = garagem().find(c => c.tipo === kit.tipo && igual(c, kit)); novo = { fabrica: guardado?.fabrica ?? kit.cor };
      mostra();
    });
  }
  function fecha() { if (!kit) return; kit = null; parte = null; dedos.clear(); puxa = null; arrastou = false; caixa.hidden = true; caixa.innerHTML = ''; caixa.classList.remove('balao', 'alto'); document.body.classList.remove('oficina'); faz(() => e.jogo_oficina(jogo, 0)); if (comando().estado() === 'play') comando().prende(); }
  setInterval(() => { if (kit && dela && numero(5) !== 1) faz(() => { if (kit && dela && numero(5) !== 1) fecha(); }); }, 500);
  return { abre, fecha, aberta, quadro: () => { if (kit) poePontos(); } };
}
