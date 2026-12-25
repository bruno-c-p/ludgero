// Oficina: o painel que muda o carro e a garagem que guarda os que já foram feitos. As peças viram dois números, ka e kb, com as mesmas casas descritas em blood/jogo/oficina.blood.
import { FROTA } from '../js/frota/catalogo.js';
const MODELOS = Object.keys(FROTA), nomeDe = t => FROTA[MODELOS[t]]?.ficha.nome || 'Carro';
// de cada peça: em qual número mora, a partir de que casa e quantas casas ocupa
const CASAS = { frente: ['ka', 0, 5], tras: ['ka', 5, 5], cambagem: ['ka', 10, 3], fora: ['ka', 13, 3], aro: ['ka', 16, 3], mola: ['ka', 19, 2], tinta: ['ka', 21, 3], pelicula: ['ka', 24, 3], motor: ['ka', 27, 2], asa: ['ka', 29, 3], som: ['kb', 29, 3], neon: ['kb', 0, 12], corRoda: ['kb', 12, 12], temCor: ['kb', 24, 1], pulsa: ['kb', 25, 1], roda: ['kb', 26, 3] };
export const le = (kit, peca) => { const [n, de, casas] = CASAS[peca]; return kit[n] >>> de & (1 << casas) - 1; };
export const poe = (kit, peca, v) => { const [n, de, casas] = CASAS[peca], m = (1 << casas) - 1; return { ...kit, [n]: (kit[n] & ~(m << de) | (v & m) << de) >>> 0 }; };
// 0 é a altura de fábrica; de 1 a 20 desce e de 21 a 31 sobe. A barra vai de -20 (no chão) a 11 (alto)
const daBarra = v => v < 0 ? -v : v > 0 ? 20 + v : 0, paraBarra = n => n <= 20 ? -n || 0 : n - 20;
const curta = c => [16, 8, 0].reduce((a, s) => a << 4 | Math.round((c >> s & 255) / 17), 0), longa = c => (c >> 8 & 15) * 0x110000 | (c >> 4 & 15) * 0x1100 | (c & 15) * 0x11, hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
const CORES = [0xececec, 0x121316, 0x7a7f85, 0xb30f17, 0xe8590c, 0xf4b400, 0xc6e01a, 0x128a3a, 0x0fa3a3, 0x1f6fe0, 0x14235e, 0x5b1fa8, 0xd61a7f, 0x5a2d12];
const NEONS = [0x00aaff, 0x2233ff, 0xaa00ff, 0xff0088, 0xff1100, 0xff6600, 0x33ff00, 0x00ffbb, 0xffffff], ARO = [0xe0e0e0, 0x18181a, 0x6a6e73, 0xc89b3c, 0x7a4a22, 0xb30f17, 0x1f6fe0, 0xececec];
const DESENHO = 'M50 50m-42 0a42 42 0 1 0 84 0a42 42 0 1 0-84 0', raios = (n, l, p = 0, t = 0) => Array.from({ length: n }, (_, i) => (p ? [-p, p] : [0]).map(q => `<path d="M${50 + q} 46L${50 + q + t} 11" stroke-width="${l}" transform="rotate(${i * 360 / n} 50 50)"/>`).join('')).join('');
const RODAS = [['Original', ''], ['Cinco pontas', raios(5, 13)], ['Palito', raios(16, 3)], ['Dupla', raios(5, 5, 6)], ['Turbina', raios(11, 5, 0, 16)], ['Estrela', raios(6, 8)], ['Três pontas', raios(3, 22)]];
const ASAS = [['Sem', ''], ['Rente', 'M14 80Q50 68 86 80'], ['Baixo', 'M10 62h80M18 62v20M82 62v20'], ['Alto', 'M8 44h84M28 44v38M72 44v38M8 36v16M92 36v16'], ['De pista', 'M4 30h92M34 30v52M66 30v52M4 18v28M96 18v28'], ['Duplo', 'M8 52h84M8 28h84M28 52v30M72 52v30M8 22v36M92 22v36']];

export function ligaOficina({ e, jogo, guarda, tela, faz, comando, toast }) {
  const caixa = document.getElementById('ofi'); let kit = null, novo = null, aba = 'altura', dela = false, moto = false;
  const numero = k => e.jogo_kit_de(jogo, k), aberta = () => !!kit;
  const bota = k => { kit = k; faz(() => { if (kit) e.jogo_kit(jogo, kit.ka, kit.kb, kit.cor); }); };
  const garagem = () => { const l = guarda.get('garagem', []); return Array.isArray(l) ? l.filter(c => c && MODELOS[c.tipo]) : []; };
  const igual = (a, b) => a.ka === b.ka && a.kb === b.kb && a.cor === b.cor;
  // um de cada modelo, o mais novo na frente; o que voltou ao original sai da garagem
  const salva = () => { const l = garagem().filter(c => c.tipo !== kit.tipo); if (kit.ka || kit.kb || kit.cor !== fabrica()) l.unshift({ tipo: kit.tipo, ka: kit.ka, kb: kit.kb, cor: kit.cor, fabrica: fabrica() }); guarda.set('garagem', l.slice(0, 24)); };
  const fabrica = () => novo.fabrica;

  const barra = (peca, nome, de, ate, diz, lido = v => v, posto = v => v) => { const v = lido(le(kit, peca)); return `<label class="ofl"><span>${nome}<b>${diz(v)}</b></span><input type="range" min="${de}" max="${ate}" step="1" value="${v}" data-peca="${peca}"></label>`; };
  const escolha = (peca, nome, l) => `<div class="ofl"><span>${nome}</span><div class="ofs">${l.map(([v, t]) => `<button type="button" data-peca="${peca}" data-v="${v}" aria-pressed="${le(kit, peca) === v}">${t}</button>`).join('')}</div></div>`;
  const cores = (o, nome, l, atual, sem) => `<div class="ofl"><span>${nome}</span><div class="ofc">${sem ? `<button type="button" class="sem" data-${o}="-1" aria-pressed="${atual === null}">${sem}</button>` : ''}${l.map(c => `<button type="button" data-${o}="${c}" style="--c:${hex(c)}" aria-label="Cor ${hex(c)}" aria-pressed="${atual === c}"></button>`).join('')}<label class="livre" style="--c:${hex(atual ?? 0x888888)}" aria-label="Outra cor"><input type="color" data-${o}="livre" value="${hex(atual ?? 0x888888)}"></label></div></div>`;
  const NIVEL = v => v === 0 ? 'original' : v === -20 ? 'raspando no chão' : v < 0 ? `${Math.round(-v * 5)}% baixo` : `${v} de 11 mais alto`;
  const ABAS = {
    altura: ['Altura', () => `<div class="ofp">${[['Original', 0], ['Baixo', -10], ['Socado', -16], ['Raspando', -20]].map(([t, v]) => `<button type="button" data-altura="${v}" aria-pressed="${['frente', 'tras'].every(p => paraBarra(le(kit, p)) === v)}">${t}</button>`).join('')}</div>` + barra('frente', 'Frente', -20, 11, NIVEL, paraBarra) + barra('tras', 'Traseira', -20, 11, NIVEL, paraBarra) + escolha('mola', 'Mola', [[0, 'Original'], [1, 'Macia'], [2, 'Firme'], [3, 'De pista']])],
    rodas: ['Rodas', () => `<div class="ofr">${RODAS.map(([n, d], i) => `<button type="button" data-peca="roda" data-v="${i}" aria-pressed="${le(kit, 'roda') === i}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${DESENHO}" stroke-width="6"/>${d || '<circle cx="50" cy="50" r="20"/>'}</svg>${n}</button>`).join('')}</div>` + barra('aro', 'Tamanho do aro', 0, 7, v => v ? `+${v}` : 'original') + cores('roda', 'Cor da roda', ARO.map(c => longa(curta(c))), le(kit, 'temCor') ? longa(le(kit, 'corRoda')) : null, 'Original') + barra('fora', 'Roda para fora', 0, 7, v => v ? `${(v * .8).toFixed(1).replace('.', ',')} cm` : 'original') + barra('cambagem', 'Cambagem', 0, 7, v => v ? `${(v * 1.2).toFixed(1).replace('.', ',')}°` : 'original')],
    asa: ['Aerofólio', () => `<div class="ofr">${ASAS.map(([n, d], i) => `<button type="button" data-peca="asa" data-v="${i}" aria-pressed="${le(kit, 'asa') === i}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M6 84h88" stroke-width="4"/><path d="${d}" stroke-width="6"/></svg>${n}</button>`).join('')}</div>`],
    pintura: ['Pintura', () => cores('cor', 'Cor', CORES, kit.cor) + escolha('tinta', 'Acabamento', [[0, 'Original'], [1, 'Liso'], [2, 'Metálico'], [3, 'Fosco'], [4, 'Perolado'], [5, 'Cromado']])],
    som: ['Som', () => escolha('som', 'O que toca', [[0, 'Sem som'], [1, 'Funk'], [2, 'Eletrônico'], [3, 'Rap'], [4, 'Vanerão']]) + '<p class="ofn">Toca com alguém no carro, e quem está perto na sala ouve.</p>'],
    luz: ['Vidro e neon', () => barra('pelicula', 'Película', 0, 7, v => v ? v === 7 ? 'preto total' : `${Math.round(v * 100 / 7)}%` : 'sem') + cores('neon', 'Neon', NEONS, le(kit, 'neon') ? longa(le(kit, 'neon')) : null, 'Sem') + escolha('pulsa', 'Jeito do neon', [[0, 'Aceso'], [1, 'Pulsando']])],
    motor: ['Motor', () => escolha('motor', 'Preparação', [[0, 'Original'], [1, 'Estágio 1'], [2, 'Estágio 2'], [3, 'Estágio 3']]) + `<p class="ofn">${[['Motor de fábrica.'], ['Arranca 13% mais forte e corre 6% mais.'], ['Arranca 26% mais forte e corre 12% mais.'], ['Arranca 39% mais forte e corre 18% mais.']][le(kit, 'motor')][0]}</p>`],
    garagem: ['Garagem', () => { const l = garagem(); return l.length ? `<ul class="ofg">${l.map((c, i) => `<li><i style="--c:${hex(c.cor)}"></i><b>${nomeDe(c.tipo)}</b>${kit && c.tipo === kit.tipo && dela ? '<span>é este</span>' : `<button type="button" data-traz="${i}">Trazer</button>`}</li>`).join('')}</ul>` : '<p class="ofn">Muda qualquer coisa num carro e ele fica guardado aqui. Depois é só trazer.</p>'; }] };
  const abas = () => !dela ? ['garagem'] : moto ? ['pintura', 'motor', 'garagem'] : Object.keys(ABAS);
  // só o corpo da aba é refeito, e nunca com o dedo numa barra: a barra sumiria no meio do arrasto
  const corpo = () => { const c = caixa.querySelector('.ofb'), y = c.scrollTop; c.innerHTML = ABAS[aba][1](); c.scrollTop = y; const o = caixa.querySelector('[data-original]'); if (o) o.hidden = !dela || !(kit.ka || kit.kb || kit.cor !== fabrica()); };
  const monta = () => { caixa.innerHTML = `<div class="ofv"></div><section class="ofq" aria-label="Oficina"><header><h2>${dela ? nomeDe(kit.tipo) : 'Garagem'}</h2><button type="button" class="ofx" data-fecha>Pronto</button></header><nav role="tablist">${abas().map(a => `<button type="button" role="tab" data-aba="${a}" aria-selected="${a === aba}">${ABAS[a][0]}</button>`).join('')}</nav><div class="ofb"></div><footer><button type="button" data-original>Voltar ao original</button></footer></section>`; corpo(); caixa.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); };
  const muda = (peca, v) => { bota(poe(kit, peca, v)); salva(); };

  caixa.addEventListener('input', v => { const t = v.target, p = t.dataset.peca; if (t.type === 'range') { const n = +t.value, altura = p === 'frente' || p === 'tras'; muda(p, altura ? daBarra(n) : n); const m = document.createElement('div'); m.innerHTML = ABAS[aba][1](); t.previousElementSibling.lastElementChild.textContent = m.querySelector(`input[data-peca=${p}]`).previousElementSibling.lastElementChild.textContent; } else if (t.type === 'color') { pinta(t, parseInt(t.value.slice(1), 16)); t.parentElement.style.setProperty('--c', t.value); } });
  caixa.addEventListener('change', () => corpo());
  function pinta(t, c) {
    if ('cor' in t.dataset) bota({ ...kit, cor: c }); else if ('neon' in t.dataset) bota(poe(kit, 'neon', c < 0 ? 0 : curta(c) || 1)); else if ('roda' in t.dataset) bota(poe(poe(kit, 'corRoda', c < 0 ? 0 : curta(c)), 'temCor', c < 0 ? 0 : 1)); salva();
  }
  caixa.addEventListener('click', v => {
    const b = v.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('fecha' in d) return fecha();
    if (d.aba) { aba = d.aba; return monta(); }
    if ('original' in d) { bota({ ...kit, ka: 0, kb: 0, cor: fabrica() }); salva(); } else if (d.altura) { bota(poe(poe(kit, 'frente', daBarra(+d.altura)), 'tras', daBarra(+d.altura))); salva(); } else if (d.peca) muda(d.peca, +d.v); else if (d.traz) return traz(garagem()[+d.traz]); else pinta(b, +(d.cor ?? d.neon ?? d.roda));
    corpo();
  });
  // arrastar fora do painel gira a câmera; dois dedos ou a roda do mouse chegam perto
  const dedos = new Map(); let vao = 0;
  caixa.addEventListener('pointerdown', v => { if (!v.target.classList.contains('ofv')) return; dedos.set(v.pointerId, [TELA.x(v), TELA.y(v)]); vao = 0; try { v.target.setPointerCapture(v.pointerId); } catch { /* dedo que já saiu */ } });
  caixa.addEventListener('pointermove', v => { const a = dedos.get(v.pointerId); if (!a) return; const x = TELA.x(v), y = TELA.y(v); dedos.set(v.pointerId, [x, y]); if (dedos.size === 1) { faz(() => e.jogo_olha(jogo, (x - a[0]) * .006, (y - a[1]) * .004)); return; } const [p, q] = [...dedos.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]); if (vao) faz(() => e.jogo_aproxima(jogo, -Math.log(l / k))); const k = vao; vao = l; });
  for (const n of ['pointerup', 'pointercancel']) caixa.addEventListener(n, v => { dedos.delete(v.pointerId); vao = 0; });

  function traz(c) { fecha(); let n = 0; const tenta = () => faz(() => { if (e.jogo_traz(jogo, c.tipo, c.ka, c.kb, c.cor)) return toast(nomeDe(c.tipo) + ' da garagem, na tua frente.'); if (!n) toast('Já vem...'); if (++n < 150) setTimeout(tenta, 100); }); tenta(); }
  function mostra() { document.body.classList.add('oficina'); comando().solta(); document.exitPointerLock?.(); caixa.hidden = false; monta(); }
  // fora do carro abre só a garagem
  function abre() {
    if (kit) return; if (comando().estado() !== 'play') comando().joga();
    faz(() => {
      const t = e.jogo_oficina(jogo, 1); if (t === 99) return toast('Para o carro primeiro.');
      dela = t > 0; if (!dela) { if (!garagem().length) return toast('Entra num carro e abre a oficina para mexer nele.'); kit = { tipo: -1, ka: 0, kb: 0, cor: 0 }; novo = { fabrica: 0 }; aba = 'garagem'; return mostra(); }
      kit = { tipo: t - 1, ka: numero(1) >>> 0, kb: numero(2) >>> 0, cor: numero(3) >>> 0 }; moto = numero(4) > 0;
      // a cor com que o carro chegou é a de fábrica; o que veio da garagem traz anotada a que tinha
      const guardado = garagem().find(c => c.tipo === kit.tipo && igual(c, kit)); novo = { fabrica: guardado?.fabrica ?? kit.cor };
      if (!abas().includes(aba)) aba = abas()[0]; mostra();
    });
  }
  function fecha() { if (!kit) return; kit = null; dedos.clear(); caixa.hidden = true; caixa.innerHTML = ''; document.body.classList.remove('oficina'); faz(() => e.jogo_oficina(jogo, 0)); if (comando().estado() === 'play') comando().prende(); }
  // quem perde o carro com a oficina aberta (outro entrou, a polícia levou) volta para a rua
  setInterval(() => { if (kit && dela && numero(5) !== 1) faz(() => { if (kit && dela && numero(5) !== 1) fecha(); }); }, 500);
  return { abre, fecha, aberta };
}
