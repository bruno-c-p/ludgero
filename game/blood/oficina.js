import { FROTA } from '../js/frota/catalogo.js';
import { GAME } from '../js/readouts.js';
import { navega, escreveDicas } from '../js/menu.js';
import { dragStrips } from '../js/strip.js';
import { damageOf, isWrecked, priceOf, repairCost, resaleOf } from './economy.js?v=';
const MODELOS = Object.keys(FROTA), nomeDe = t => FROTA[MODELOS[t]]?.ficha.nome || 'Carro';
const CASAS = { frente: ['ka', 0, 5], tras: ['ka', 5, 5], cambagem: ['ka', 10, 3], fora: ['ka', 13, 3], aro: ['ka', 16, 3], mola: ['ka', 19, 2], tinta: ['ka', 21, 3], pelicula: ['ka', 24, 3], motor: ['ka', 27, 2], asa: ['ka', 29, 3], som: ['kb', 29, 3], neon: ['kb', 0, 12], corRoda: ['kb', 12, 12], temCor: ['kb', 24, 1], pulsa: ['kb', 25, 1], roda: ['kb', 26, 3] };
export const le = (kit, peca) => { const [n, de, casas] = CASAS[peca]; return kit[n] >>> de & (1 << casas) - 1; };
export const poe = (kit, peca, v) => { const [n, de, casas] = CASAS[peca], m = (1 << casas) - 1; return { ...kit, [n]: (kit[n] & ~(m << de) | (v & m) << de) >>> 0 }; };
const daBarra = v => v < 0 ? -v : v > 0 ? 20 + v : 0, paraBarra = n => n <= 20 ? -n || 0 : n - 20;
const curta = c => [16, 8, 0].reduce((a, s) => a << 4 | Math.round((c >> s & 255) / 17), 0), longa = c => (c >> 8 & 15) * 0x110000 | (c >> 4 & 15) * 0x1100 | (c & 15) * 0x11, hex = c => '#' + (c >>> 0).toString(16).padStart(6, '0');
const CORES = [[0xececec, 'Branco'], [0x121316, 'Preto'], [0x7a7f85, 'Cinza'], [0xb30f17, 'Vermelho'], [0xe8590c, 'Laranja'], [0xf4b400, 'Amarelo'], [0xc6e01a, 'Limão'], [0x128a3a, 'Verde'], [0x0fa3a3, 'Turquesa'], [0x1f6fe0, 'Azul'], [0x14235e, 'Marinho'], [0x5b1fa8, 'Roxo'], [0xd61a7f, 'Rosa'], [0x5a2d12, 'Marrom']];
const NEONS = [[0x00aaff, 'Azul'], [0x2233ff, 'Anil'], [0xaa00ff, 'Roxo'], [0xff0088, 'Rosa'], [0xff1100, 'Vermelho'], [0xff6600, 'Laranja'], [0x33ff00, 'Verde'], [0x00ffbb, 'Turquesa'], [0xffffff, 'Branco']];
const ARO = [[0xe0e0e0, 'Prata'], [0x18181a, 'Preto'], [0x6a6e73, 'Grafite'], [0xc89b3c, 'Dourado'], [0x7a4a22, 'Bronze'], [0xb30f17, 'Vermelho'], [0x1f6fe0, 'Azul'], [0xececec, 'Branco']].map(([c, n]) => [longa(curta(c)), n]);
const DESENHO = 'M50 50m-42 0a42 42 0 1 0 84 0a42 42 0 1 0-84 0', raios = (n, l, p = 0, t = 0) => Array.from({ length: n }, (_, i) => (p ? [-p, p] : [0]).map(q => `<path d="M${50 + q} 46L${50 + q + t} 11" stroke-width="${l}" transform="rotate(${i * 360 / n} 50 50)"/>`).join('')).join('');
const RODAS = [['Original', ''], ['Cinco pontas', raios(5, 13)], ['Palito', raios(16, 3)], ['Dupla', raios(5, 5, 6)], ['Turbina', raios(11, 5, 0, 16)], ['Estrela', raios(6, 8)], ['Três pontas', raios(3, 22)]];
const ASAS = [['Sem', ''], ['Rente', 'M14 80Q50 68 86 80'], ['Baixo', 'M10 62h80M18 62v20M82 62v20'], ['Alto', 'M8 44h84M28 44v38M72 44v38M8 36v16M92 36v16'], ['De pista', 'M4 30h92M34 30v52M66 30v52M4 18v28M96 18v28'], ['Duplo', 'M8 52h84M8 28h84M28 52v30M72 52v30M8 22v36M92 22v36']];

const svg = d => `<svg viewBox="0 0 100 100" aria-hidden="true">${d}</svg>`, LATARIA = 'M5 60c0-9 4-13 14-15l12-2c8-10 14-14 25-14h10c11 0 17 6 22 14 5 1 8 5 8 10v7z';
const RODINHAS = '<circle cx="28" cy="64" r="9"/><circle cx="74" cy="64" r="9"/>', doLado = (desce = 0) => svg(`<path d="${LATARIA}" transform="translate(0 ${desce})"/>${RODINHAS}`);
const cheio = tipo => svg(FROTA[MODELOS[tipo]].moto ? '<g stroke-width="7"><circle cx="22" cy="64" r="13"/><circle cx="78" cy="64" r="13"/><path d="M22 64l16-20h26l14 20M38 44l12 18h12M64 44l-5-14h-9"/></g>' : `<path d="${LATARIA}" fill="currentColor" stroke="rgba(244,238,225,.6)" stroke-width="2"/><g fill="#0d0f11">${RODINHAS}</g>`);
const NOTA = 'M38 72V26l36-8v44M38 72a11 9 0 1 1-22 0a11 9 0 1 1 22 0M74 62a11 9 0 1 1-22 0a11 9 0 1 1 22 0';
const ORDEM = ['altura', 'rodas', 'pintura', 'vidro', 'neon', 'motor', 'asa', 'som'];

export function ligaOficina({ e, jogo, guarda, economy, garage, withCash, tela, faz, comando, toast }) {
  const caixa = document.getElementById('ofi'), $ = l => caixa.querySelector(l), todos = l => [...caixa.querySelectorAll(l)]; let kit = null, novo = null, parte = 'altura', naGaragem = false, carro = 0, dela = false, mine = false, selling = -1, classe = 0, fotografa = 0, antes = 0;
  const numero = k => e.jogo_kit_de(jogo, k), aberta = () => !!kit;
  const bota = k => { kit = k; faz(() => { if (kit) e.jogo_kit(jogo, kit.ka, kit.kb, kit.cor); }); };
  const garagem = () => economy.cars().filter(c => MODELOS[c.tipo]), price = () => priceOf(FROTA[MODELOS[kit.tipo]]), reais = v => `R$ ${v.toLocaleString('pt-BR')}`, cash = () => e.jogo_numero(jogo, GAME.money);
  const igual = (a, b) => a.ka === b.ka && a.kb === b.kb && a.cor === b.cor;
  const current = () => ({ ...kit, fabrica: fabrica() }), salva = () => { if (mine && economy.keep(current())) fotografa = performance.now() + 400; };
  const fabrica = () => novo.fabrica;

  const posto = (l, c, sem) => l.find(x => x[0] === c)?.[1] ?? sem, nivel = v => v === 0 ? 'Original' : v === -20 ? 'Raspando no chão' : v < 0 ? `${Math.round(-v * 5)}% baixo` : `${v} de 11 mais alto`, altura = p => paraBarra(le(kit, p)), por = v => v ? v === 7 ? 'Preto total' : `${Math.round(v * 100 / 7)}%` : 'Sem';
  const carta = (dado, aceso, nome, cima, cor) => `<button type="button" class="carta" tabindex="-1" ${dado} aria-pressed="${aceso}"${cor ? ` style="--c:${cor}"` : ''}><i>${cima}</i><b>${nome}</b></button>`;
  const faixa = (nome, cartas, mais = '') => `<div class="cartas${mais}" role="group" aria-label="${nome}">${cartas.join('')}</div>`;
  const pecas = (peca, l, cima, cor = () => '') => l.map((n, i) => carta(`data-peca="${peca}" data-v="${i}"`, le(kit, peca) === i, n, cima(i), cor(i)));
  const cores = (dado, l, atual, sem) => [...sem ? [carta(`data-${dado}="-1"`, atual === null, sem, svg('<path d="M20 80L80 20"/>'))] : [], ...l.map(([c, n]) => carta(`data-${dado}="${c}"`, atual === c, n, '', hex(c))), `<label class="carta livre"><i></i><b>Outra</b><input type="color" tabindex="-1" aria-label="Outra cor" data-${dado}="livre" value="${hex(atual ?? 0x888888)}"></label>`];
  const barra = (peca, nome) => `<label class="row"><span class="titulo">${nome}<small>${nivel(altura(peca))}</small></span><input type="range" tabindex="-1" min="-20" max="11" step="1" value="${altura(peca)}" style="--v:${(altura(peca) + 20) / .31}%" data-peca="${peca}"></label>`;
  const escolha = (peca, nome, ate, diz) => { const v = le(kit, peca), t = diz(v), seta = (d, s, rotulo) => `<button type="button" tabindex="-1" data-peca="${peca}" data-v="${v + d}" aria-label="${nome}: ${rotulo}"${v + d < 0 || v + d > ate ? ' disabled' : ''}>${s}</button>`; return `<div class="escolha" tabindex="-1" role="group" aria-label="${nome}: ${t}"><span>${nome}</span>${seta(-1, '‹', 'antes')}<b>${t}</b>${seta(1, '›', 'depois')}</div>`; };
  const deLista = (peca, nome, l) => escolha(peca, nome, l.length - 1, v => l[v] ?? 'Original'), medida = (k, u) => v => v ? (v * k).toFixed(1).replace('.', ',') + u : 'Original', neon = () => le(kit, 'neon') ? longa(le(kit, 'neon')) : null, corDaRoda = () => le(kit, 'temCor') ? longa(le(kit, 'corRoda')) : null;
  const MOTOR = ['Original', 'Estágio 1', 'Estágio 2', 'Estágio 3'], SOM = ['Sem som', 'Funk', 'Eletrônico', 'Rap', 'Vanerão'], ALTURAS = [['Original', 0], ['Baixo', -10], ['Socado', -16], ['Raspando', -20]];
  // cada parte: o nome, como está agora, as cartas de baixo e os ajustes do lado
  const PARTES = {
    altura: ['Altura', () => nivel(altura('frente')), () => ALTURAS.map(([n, v]) => carta(`data-altura="${v}"`, altura('frente') === v && altura('tras') === v, n, doLado(-v * .3))), () => barra('frente', 'Frente') + barra('tras', 'Traseira') + deLista('mola', 'Mola', ['Original', 'Macia', 'Firme', 'De pista'])],
    rodas: ['Rodas', () => RODAS[le(kit, 'roda')]?.[0] ?? '', () => pecas('roda', RODAS.map(r => r[0]), i => svg(`<path d="${DESENHO}"/>${RODAS[i][1] || '<circle cx="50" cy="50" r="20"/>'}`)), () => faixa('Cor da roda', cores('roda', ARO, corDaRoda(), 'Original'), ' miuda') + escolha('aro', 'Aro', 7, v => v ? `+${v}` : 'Original') + escolha('fora', 'Para fora', 7, medida(.8, ' cm')) + escolha('cambagem', 'Cambagem', 7, medida(1.2, '°'))],
    pintura: ['Pintura', () => posto(CORES, kit.cor, kit.cor === fabrica() ? 'De fábrica' : 'Outra cor'), () => cores('cor', CORES, kit.cor), () => deLista('tinta', 'Acabamento', ['Original', 'Liso', 'Metálico', 'Fosco', 'Perolado', 'Cromado'])],
    vidro: ['Vidro', () => por(le(kit, 'pelicula')), () => pecas('pelicula', Array.from({ length: 8 }, (_, v) => por(v)), () => '', i => `hsl(200 ${38 - i * 4}% ${78 - i * 10.4}%)`), () => '<p>A película escurece os vidros de trás e dos lados.</p>'],
    neon: ['Neon', () => neon() === null ? 'Sem' : posto(NEONS, neon(), 'Outra cor'), () => cores('neon', NEONS, neon(), 'Sem'), () => deLista('pulsa', 'Jeito', ['Aceso', 'Pulsando'])],
    motor: ['Motor', () => MOTOR[le(kit, 'motor')], () => pecas('motor', MOTOR, i => i ? `+${i * 13}%` : '0'), () => `<p>${['Motor de fábrica.', 'Arranca 13% mais forte e corre 6% mais.', 'Arranca 26% mais forte e corre 12% mais.', 'Arranca 39% mais forte e corre 18% mais.'][le(kit, 'motor')]}</p>`],
    asa: ['Aerofólio', () => ASAS[le(kit, 'asa')]?.[0] ?? '', () => pecas('asa', ASAS.map(a => a[0]), i => svg(`<path d="M6 84h88" stroke-width="4"/><path d="${ASAS[i][1]}"/>`)), () => '<p>Aparece na traseira, para ti e para quem está na sala.</p>'],
    som: ['Som', () => SOM[le(kit, 'som')], () => pecas('som', SOM, i => svg(i ? `<path d="${NOTA}"/>` : '<path d="M20 80L80 20"/>')), () => '<p>Toca com alguém no carro, e quem está perto na sala ouve.</p>'],
  };
  const pontos = () => !dela ? [] : classe === 1 ? ['pintura', 'motor'] : classe === 2 ? ['pintura', 'vidro', 'neon', 'motor', 'som'] : ORDEM;
  const mexido = () => dela && !!(kit.ka || kit.kb || kit.cor !== fabrica()), eEste = c => mine && c.tipo === kit.tipo;
  const resumo = c => { const k = p => le(c, p), l = [k('roda') && `roda ${RODAS[k('roda')]?.[0].toLowerCase()}`, paraBarra(k('frente')) < 0 && 'rebaixado', k('neon') && 'neon', k('asa') && `aerofólio ${ASAS[k('asa')]?.[0].toLowerCase()}`, k('motor') && `motor no estágio ${k('motor')}`, k('som') && SOM[k('som')].toLowerCase()].filter(Boolean).join(', '); return l ? l[0].toUpperCase() + l.slice(1) + '.' : c.cor === c.fabrica ? 'Do jeito que saiu da fábrica.' : 'Só a cor mudou.'; };
  const offer = () => {
    if (!dela || mine) return ''; const name = nomeDe(kit.tipo);
    if (economy.owns(kit.tipo)) return `<p>Este aqui não é o teu ${name}.</p>`;
    if (economy.inRoom()) return `<p>${name} ainda não é teu. Dá para comprar jogando sozinho.</p>`;
    return `<p>${name} ainda não é teu. Comprado, sai consertado e fica guardado aqui com tudo que tu mexer.</p><div class="botoes"><button type="button" class="botao sim" tabindex="-1" data-compra>Comprar por ${reais(price())}</button></div>`;
  };
  const missing = value => toast(`Tá liso! Faltam ${reais(value - cash())}.`);
  const purchase = () => faz(() => {
    if (!kit || !dela || mine) return; const name = nomeDe(kit.tipo), result = withCash(() => economy.buy(current(), price()));
    if (result === 'bought') { e.jogo_adopt(jogo); mine = true; carro = 0; fotografa = performance.now() + 400; toast(`${name} agora é teu.`); return monta(naGaragem); }
    if (result === 'poor') missing(price()); else if (result === 'unsaved') toast('O navegador não deixou guardar a compra. Nada foi cobrado.');
    corpo();
  });
  const refused = (result, value) => { if (result === 'poor') missing(value); else if (result === 'unsaved') toast('O navegador não deixou guardar. Nada mudou.'); else if (result === 'gone') toast('Esse já não está na tua garagem.'); else if (result === 'changed') toast('O estado dele mudou. Olha o preço de novo.'); monta(naGaragem); };
  const repair = (tipo, value) => faz(() => {
    if (!kit) return; garage.track(); const car = economy.find(tipo), result = withCash(() => economy.repair(tipo, value)); if (result !== 'repaired') return refused(result, value);
    if (isWrecked(car)) e.jogo_put_away(jogo, tipo); else e.jogo_set_damage(jogo, tipo, 0, 0);
    toast('Conserto feito, novo em folha.'); monta(naGaragem);
  });
  const sale = (tipo, value) => faz(() => {
    if (!kit) return; selling = -1; garage.track(); const current = mine && tipo === kit.tipo, result = withCash(() => economy.sell(tipo, value)); if (result !== 'sold') return refused(result, value);
    e.jogo_put_away(jogo, tipo); if (current || !dela && !garagem().length) fecha(); else corpo(true);
    toast(`Venda feita: ${nomeDe(tipo)} por ${reais(value)}.`);
  });
  const action = (data, label, main = false) => `<button type="button" class="botao${main ? ' sim' : ''}" tabindex="-1" ${data}>${label}</button>`;
  const daGaragem = () => {
    const l = garagem(), fotos = guarda.get('garagem_fotos', {}); carro = Math.max(0, Math.min(carro, l.length - 1)); if (!l.length) return ['', `<h3>Garagem vazia</h3>${offer()}`];
    const c = l[carro], solo = !economy.inRoom(), wrecked = solo && isWrecked(c), cost = repairCost(c), value = resaleOf(c), name = nomeDe(c.tipo), cards = faixa('Carros guardados', l.map((c, i) => carta(`data-carro="${i}"`, i === carro, nomeDe(c.tipo), fotos[c.tipo] ? '' : cheio(c.tipo), fotos[c.tipo] && `url(${fotos[c.tipo]})`).replace('"carta"', `"carta larga" data-tinta="${hex(c.cor)}"`)));
    if (selling === c.tipo && solo) return [cards, `<h3>Vender ${name}?</h3><p>Tu recebe ${reais(value)}, e a garagem fica sem ${name}.${cost ? ' Com o conserto, vale mais.' : ''}</p><div class="botoes">${action('data-fica', 'Não vender', true)}${action(`data-vende="${value}"`, 'Vender')}</div>`];
    const where = eEste(c) ? 'É este aqui.' : garage.out().some(o => o.tipo === c.tipo) ? 'Na rua, onde tu deixou.' : 'Na garagem.';
    const state = !solo ? 'Na sala vem sem estrago, e batida daqui não conta.' : wrecked ? 'Perda total. Só volta a andar depois do conserto.' : cost ? `${Math.ceil(damageOf(c) * 100)}% de estrago. ${where}` : `Sem estrago. ${where}`;
    const actions = [eEste(c) || wrecked ? '' : action(`data-traz="${carro}"`, 'Trazer', true), solo && cost ? action(`data-paga="${cost}"`, `Consertar por ${reais(cost)}`, wrecked) : '', solo ? action('data-oferece', `Vender por ${reais(value)}`) : ''].join('');
    return [cards, `<h3>${name}</h3><p><b>${state}</b></p><p>${resumo(c)}</p>${actions && `<div class="botoes">${actions}</div>`}${solo ? `<p>Tu tem ${reais(cash())}.</p>` : ''}${offer()}`];
  };

  /* desenha o que muda e devolve a rolagem e o foco a quem estava com eles */
  const FOCAVEIS = '.item,.carta:not(label),.livre input,.escolha,.row input,.botao', modo = () => document.documentElement.dataset.modo;
  const foca = b => { if (!b || modo() === 'toque') return; b.focus({ preventScroll: true }); (b.closest('.livre') || b).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  const visto = b => !!b.offsetParent && !b.disabled, itens = () => todos('.item'), linhas = () => todos('.cartas,.escolha,.row,.lado .botao'), linhaDe = b => b.closest('.cartas,.escolha,.row,.lado .botao');
  const alvoDe = l => l && (l.matches('.cartas') ? l.querySelector('[aria-pressed=true]') || l.querySelector('.carta') : l.matches('.row') ? l.querySelector('input') : l);
  const daLista = () => $('.item[aria-current=true]'), inicial = () => daLista() || alvoDe(linhas()[0]) || $('[data-fecha]'), garante = () => { const a = document.activeElement; if (!caixa.contains(a) || !visto(a)) foca(inicial()); };
  // para onde o Esc volta antes de sair: a lista, se o foco está fora dela. A dica do rodapé lê daqui também
  const recuo = () => { const b = daLista(); return b !== document.activeElement && b; };
  function dicas() {
    const a = document.activeElement, muda = a.matches?.('.escolha,[type=range]'); for (const o of todos('.ombro')) o.textContent = modo() === 'pad' ? o.dataset.pad : o.dataset.tecla;
    escreveDicas($('.dicas'), [['↑ ↓', '✚', 'Escolher'], muda ? ['← →', '◀ ▶', 'Mudar'] : ['Enter', 'A', 'Confirmar'], ['Esc', 'B', recuo() ? 'Voltar' : 'Voltar pro jogo'], ...dela ? [[', .', 'R', 'Girar'], ['Q E', 'LB RB', 'Trocar de aba']] : []]);
  }
  function corpo(outra = false) {
    const i = todos(FOCAVEIS).indexOf(document.activeElement), rolou = todos('.cartas').map(f => f.scrollLeft), desceu = $('.lado').scrollTop;
    for (const b of itens()) { b.querySelector('small').textContent = PARTES[b.dataset.parte][1](); b.setAttribute('aria-current', b.dataset.parte === parte); } for (const b of todos('.ofo')) b.setAttribute('aria-pressed', b.dataset.ponto === parte); $('[data-original]').hidden = !mexido();
    const [cartas, lado] = naGaragem ? daGaragem() : [faixa(PARTES[parte][0], PARTES[parte][2]()), `<h3>${PARTES[parte][0]}</h3>${PARTES[parte][3]()}`]; $('.meio').innerHTML = (dela ? '<p class="ofh">Arrasta para girar</p>' : '') + cartas; $('.lado').innerHTML = lado; for (const c of todos('[data-tinta]')) c.firstChild.style.color = c.dataset.tinta;
    todos('.cartas').forEach((f, n) => { if (!outra && rolou[n]) f.scrollLeft = rolou[n]; else f.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); if (!outra) $('.lado').scrollTop = desceu; if (i >= 0) foca(todos(FOCAVEIS)[i]); garante(); if (outra) mede();
  }
  // o carro fica no vão entre os painéis
  const vao = () => { const m = TELA.caixa($('.meio')), f = $('.meio .cartas'), baixo = f ? TELA.caixa(f).top : m.bottom, W = caixa.clientWidth, H = caixa.clientHeight; return [(m.left + m.width / 2) / W, (m.top + baixo) / 2 / H, m.width / W, (baixo - m.top) / H]; };
  const mede = () => { if (!dela) return; const v = vao(); faz(() => e.jogo_oficina_vao(jogo, ...v)); };
  const abreParte = p => { parte = p; naGaragem = false; corpo(true); };
  const monta = g => {
    naGaragem = g || !dela; const aba = (d, n, on) => `<button type="button" role="tab" tabindex="-1" data-${d} aria-selected="${on}">${n}</button>`, ombro = (t, b) => dela ? `<kbd class="ombro" data-tecla="${t}" data-pad="${b}">${t}</kbd>` : '';
    caixa.innerHTML = `<div class="ofv"></div>${naGaragem ? '' : pontos().map(p => `<button type="button" class="ofo" tabindex="-1" data-ponto="${p}" aria-pressed="false" hidden><i></i><span>${PARTES[p][0]}</span></button>`).join('')}<div class="casca"><header class="casca-topo">${ombro('Q', 'LB')}<div class="abas" role="tablist">${dela ? aba('oficina', 'Oficina', !naGaragem) : ''}${aba('garagem', 'Garagem', naGaragem)}</div>${ombro('E', 'RB')}<span class="ofa"></span>${dela && numero(8) > 0 && !(mine && naGaragem) ? `<button type="button" class="botao" tabindex="-1" data-conserta="${bill()}">Consertar${bill() ? ` ${reais(bill())}` : ''}</button>` : ''}<button type="button" class="botao" tabindex="-1" data-original hidden>Original</button><button type="button" class="botao sim" tabindex="-1" data-fecha>Pronto</button></header>
<section class="tab on${naGaragem ? ' solta' : ''}">${naGaragem ? '' : `<div class="col"><h2>${nomeDe(kit.tipo)}</h2>${pontos().map(p => `<button type="button" class="item" tabindex="-1" data-parte="${p}"><span>${PARTES[p][0]}<small></small></span></button>`).join('')}</div>`}<div class="meio"></div><div class="lado"></div></section><footer class="dicas"></footer></div>`;
    corpo(true); dicas();
  };
  const bill = () => { const car = mine && !economy.inRoom() && economy.find(kit.tipo); return car ? repairCost(car) : 0; };
  const muda = (peca, v) => { bota(poe(kit, peca, v)); salva(); };

  const poePontos = () => {
    const bs = todos('.ofo'), W = caixa.clientWidth, H = caixa.clientHeight, ps = []; if (!bs.length || !W) return;
    for (const b of bs) { const v = e.jogo_parte(jogo, ORDEM.indexOf(b.dataset.ponto)); if (v < 0) { b.hidden = true; continue; } ps.push({ b, x: Math.floor(v / 4096) / 4096 * W, y: v % 4096 / 4096 * H }); }
    for (let n = 0; n < 4; n++) for (let i = 0; i < ps.length; i++) for (let k = i + 1; k < ps.length; k++) { const a = ps[i], c = ps[k]; let dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d >= 46) continue; if (d < .01) dx = 0, dy = d = 1; const f = (46 - d) / 2 / d; a.x -= dx * f; a.y -= dy * f; c.x += dx * f; c.y += dy * f; }
    const meio = ps.reduce((s, p) => s + p.x, 0) / (ps.length || 1);
    for (const p of ps) { p.b.hidden = false; p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; p.b.classList.toggle('e', p.x > meio); }
  };
  // a foto do carro na garagem é o próprio quadro do jogo, no vão da oficina; fica à parte para nunca atrapalhar o que está guardado
  const tiraFoto = () => {
    fotografa = 0; const [x, y, l, a] = vao(), W = tela.width, H = tela.height, h = Math.min(a * H, l * W / 1.6), w = h * 1.6, c = Object.assign(document.createElement('canvas'), { width: 224, height: 140 });
    c.getContext('2d').drawImage(tela, x * W - w / 2, y * H - h / 2, w, h, 0, 0, 224, 140); const tipos = garagem().map(g => g.tipo); guarda.set('garagem_fotos', Object.fromEntries(Object.entries({ ...guarda.get('garagem_fotos', {}), [kit.tipo]: c.toDataURL('image/webp', .75) }).filter(([t]) => tipos.includes(+t)))); if (naGaragem) corpo();
  };

  /* teclado e controle, com as teclas que menu.js entrega: a lista, depois as cartas e os ajustes, linha a linha */
  const TECLAS = {
    anda(dx, dy) {
      const a = document.activeElement; if (!caixa.contains(a) || !visto(a) || a.matches('.ofo')) return foca(inicial());
      const topo = todos('.casca-topo .botao').filter(visto), lista = itens();
      if (topo.includes(a)) return foca(dx ? topo[topo.indexOf(a) + dx] : dy > 0 && inicial());
      if (a.matches('.item')) { if (dx > 0) return foca(alvoDe(linhas()[0])); if (!dy) return; const i = lista.indexOf(a) + dy; if (i < 0) return foca(topo[0]); const b = lista[i % lista.length]; b.click(); return foca(b); }
      const l = linhas(), linha = linhaDe(a), i = l.indexOf(linha); if (i < 0) return foca(inicial());
      if (dy) return foca(dy < 0 && !i && !lista.length ? topo[0] : alvoDe(l[(i + dy + l.length) % l.length]));
      if (a.type === 'range') { dx > 0 ? a.stepUp() : a.stepDown(); for (const t of ['input', 'change']) a.dispatchEvent(new Event(t, { bubbles: true })); return; }
      if (linha.matches('.escolha')) return linha.querySelector(`button:${dx < 0 ? 'first' : 'last'}-of-type`).click();
      const c = [...linha.querySelectorAll('.carta')].filter(visto), b = c[c.indexOf(a.closest('.carta')) + dx]; if (!b) return dx < 0 ? foca(daLista()) : undefined;
      foca(b.querySelector('input') || b); if (b.dataset.carro) b.click();
    },
    confirma() { const a = document.activeElement; if (!caixa.contains(a) || !visto(a)) return foca(inicial()); if (a.matches('.item')) foca(alvoDe(linhas()[0])); else if (a.dataset.carro) { const b = $('[data-traz]'); if (b) b.click(); else foca(alvoDe(linhas()[1])); } else if (!a.matches('.escolha,[type=range]')) a.click(); },
    recua() { const b = recuo(); if (b) foca(b); else fecha(); },
    aba() { if (dela) monta(!naGaragem); }, direto: () => fecha(), gira: d => faz(() => e.jogo_olha(jogo, d * .16, 0)), troca() { garante(); dicas(); },
  };

  caixa.addEventListener('focusin', dicas);
  // clicar no carro ou no vazio de um painel não tira o foco de onde estava
  caixa.addEventListener('mousedown', v => { if (!v.target.closest('button,input,label')) v.preventDefault(); });
  caixa.addEventListener('input', v => { const t = v.target, p = t.dataset.peca; if (t.type === 'range') { muda(p, daBarra(+t.value)); t.style.setProperty('--v', (altura(p) + 20) / .31 + '%'); t.previousElementSibling.lastElementChild.textContent = nivel(altura(p)); } else if (t.type === 'color') pinta(t, parseInt(t.value.slice(1), 16)); });
  caixa.addEventListener('change', () => corpo());
  function pinta(t, c) {
    if ('cor' in t.dataset) bota({ ...kit, cor: c }); else if ('neon' in t.dataset) bota(poe(kit, 'neon', c < 0 ? 0 : curta(c) || 1)); else if ('roda' in t.dataset) bota(poe(poe(kit, 'corRoda', c < 0 ? 0 : curta(c)), 'temCor', c < 0 ? 0 : 1)); salva();
  }
  caixa.addEventListener('click', v => {
    const b = v.target.closest('button'); if (!b) return; const d = b.dataset; if (modo() !== 'toque') (b.closest('.escolha') || b).focus({ preventScroll: true }); // o Safari não dá foco a botão clicado
    if ('fecha' in d) return fecha();
    if (d.parte) return abreParte(d.parte);
    if (d.ponto) { abreParte(d.ponto); return foca(daLista()); }
    if ('garagem' in d || 'oficina' in d) return monta('garagem' in d);
    if ('conserta' in d && +d.conserta) return repair(kit.tipo, +d.conserta);
    if ('conserta' in d) { faz(() => e.jogo_conserta(jogo)); b.remove(); garante(); return toast('Consertado, novo em folha.'); }
    if ('compra' in d) return purchase();
    if ('paga' in d) return repair(garagem()[carro].tipo, +d.paga);
    if ('vende' in d) return sale(selling, +d.vende);
    if ('oferece' in d || 'fica' in d) { selling = 'oferece' in d ? garagem()[carro].tipo : -1; corpo(); return foca($('[data-fica]') || $('[data-oferece]')); }
    selling = -1;
    if (d.traz) return traz(garagem()[+d.traz]);
    if (d.carro) carro = +d.carro; else if ('original' in d) { bota({ ...kit, ka: 0, kb: 0, cor: fabrica() }); salva(); } else if (d.altura) { bota(poe(poe(kit, 'frente', daBarra(+d.altura)), 'tras', daBarra(+d.altura))); salva(); } else if (d.peca) muda(d.peca, +d.v); else pinta(b, +(d.cor ?? d.neon ?? d.roda));
    corpo();
  });
  const dedos = new Map(); let abertos = 0;
  caixa.addEventListener('pointerdown', v => { if (!v.target.classList.contains('ofv')) return; dedos.set(v.pointerId, [TELA.x(v), TELA.y(v)]); abertos = 0; try { v.target.setPointerCapture(v.pointerId); } catch { } });
  caixa.addEventListener('pointermove', v => { const a = dedos.get(v.pointerId); if (!a) return; const x = TELA.x(v), y = TELA.y(v); dedos.set(v.pointerId, [x, y]); caixa.classList.add('girou'); if (dedos.size === 1) { faz(() => e.jogo_olha(jogo, (x - a[0]) * .006, (y - a[1]) * .004)); return; } const [p, q] = [...dedos.values()], l = Math.hypot(p[0] - q[0], p[1] - q[1]), k = abertos; if (k) faz(() => e.jogo_aproxima(jogo, -Math.log(l / k))); abertos = l; });
  for (const n of ['pointerup', 'pointercancel']) caixa.addEventListener(n, v => { if (!dedos.delete(v.pointerId)) return; abertos = 0; });
  const releaseStrip = dragStrips(caixa);
  addEventListener('resize', () => { if (kit) mede(); });

  function traz({ tipo }) { fecha(); let n = 0; const tenta = () => faz(() => { garage.track(); const c = economy.find(tipo), room = economy.inRoom(); if (!c || !room && isWrecked(c)) return; if (e.jogo_traz(jogo, c.tipo, c.ka, c.kb, c.cor, room ? 0 : c.dents, room ? 0 : c.wear)) return toast(nomeDe(c.tipo) + ' da garagem, na tua frente.'); if (!n) toast('Já vem...'); if (++n < 150) setTimeout(tenta, 100); }); tenta(); }
  function mostra() { document.body.classList.add('oficina'); comando().solta(); document.exitPointerLock?.(); caixa.hidden = false; fotografa = 0; if (!pontos().includes(parte)) parte = pontos()[0] || 'altura'; monta(false); navega(TECLAS); }
  function abre() {
    if (kit) return; if (comando().estado() !== 'play') comando().joga();
    faz(() => {
      garage.track(); mine = false; selling = -1; const t = e.jogo_oficina(jogo, 1); if (t === 99) return toast('Para o carro primeiro.');
      dela = t > 0; if (!dela) { if (!garagem().length) return toast('Entra num carro e abre a oficina para mexer nele ou comprar.'); kit = { tipo: -1, ka: 0, kb: 0, cor: 0 }; novo = { fabrica: 0 }; return mostra(); }
      kit = { tipo: t - 1, ka: numero(1) >>> 0, kb: numero(2) >>> 0, cor: numero(3) >>> 0 }; classe = numero(4); mine = garage.out().some(c => c.driving);
      const guardado = garagem().find(c => c.tipo === kit.tipo && (mine || igual(c, kit))); novo = { fabrica: guardado?.fabrica ?? kit.cor };
      mostra();
    });
  }
  function fecha() { if (!kit) return; if (mexido() && !mine) toast(`${nomeDe(kit.tipo)} não é teu: as mudanças não ficam na garagem.`); kit = null; navega(null); comando().prendeBotoes(); dedos.clear(); releaseStrip(); caixa.hidden = true; caixa.innerHTML = ''; caixa.classList.remove('girou'); document.body.classList.remove('oficina'); faz(() => e.jogo_oficina(jogo, 0)); if (comando().estado() === 'play') comando().prende(); }
  setInterval(() => { if (kit && dela && numero(5) !== 1) faz(() => { if (kit && dela && numero(5) !== 1) fecha(); }); }, 500);
  // a alavanca direita gira e os gatilhos aproximam, como no jogo
  const alavanca = () => { const agora = performance.now(), dt = Math.min(.05, (agora - antes) / 1000), g = navigator.getGamepads?.()?.[0]; antes = agora; if (!g || !dela) return; const d = v => Math.abs(v) < .16 ? 0 : v || 0, x = d(g.axes[2]), y = d(g.axes[3]), z = (g.buttons[6]?.value || 0) - (g.buttons[7]?.value || 0); if (x || y) faz(() => e.jogo_olha(jogo, x * 2.7 * dt, y * 1.8 * dt)); if (Math.abs(z) > .16) faz(() => e.jogo_aproxima(jogo, z * dt)); };
  return { abre, fecha, aberta, quadro: () => { if (!kit) return; poePontos(); alavanca(); if (fotografa && dela && performance.now() > fotografa) tiraFoto(); } };
}
