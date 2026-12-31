const $ = i => document.getElementById(i), CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c', '#5ee0d8', '#e6e36a', '#ff7ad9', '#9ad14f', '#8fa8ff', '#ffb0a0'];
const traco = (p, fecha) => { const t = new Path2D(); for (let i = 0; i < p.length; i += 2) t[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); if (fecha) t.closePath(); return t; };

import { busca } from './rede.js?v=';
const S = 8192, SZ = 12288, X0 = -4296, Z0 = -5244, COL = { 1: [150, 160, 172], 2: [150, 160, 172], 3: [104, 98, 90], 4: [58, 66, 78], 5: [40, 47, 58], 6: [27, 62, 92], 7: [150, 160, 172], 8: [36, 66, 50] };
async function abreMapa() {
  const b = await busca('mapa.bin'), c = new Uint8Array(await b.slice(0, 2).arrayBuffer()), l = (c[0] === 31 && c[1] === 139 ? b.stream().pipeThrough(new DecompressionStream('gzip')) : b.stream()).getReader();
  let d = null, n = 0, resto = []; for (;;) { const { done, value } = await l.read(); if (done) break; if (d) { d.set(value, n); n += value.length; continue; } resto.push(value); n += value.length; if (n < 16) continue; const k = new Uint8Array(await new Blob(resto).arrayBuffer()); d = new Uint8Array(new DataView(k.buffer).getUint32(0, true)); d.set(k); resto = null; }
  if (!d || n !== d.length) throw new Error('mapa.bin incompleto'); const [, texto, quantos] = new Uint32Array(d.buffer, 0, 4), qual = new Uint16Array(d.buffer, 16, 512 * SZ / 16), q = d.subarray(16 + qual.byteLength, 16 + qual.byteLength + quantos * 128), foto = new Uint16Array(d.buffer, q.byteOffset + q.length, 1024 * SZ / 8);
  const m = JSON.parse(new TextDecoder().decode(d.subarray(d.length - texto))); m.ruas = m.ruas.map(l => { const t = new Path2D(); for (const p of l) t.addPath(traco(p)); return t; });
  return [m, { foto, piso(x, z) { const k = qual[(z >> 4) * 512 + (x >> 4)]; if (k < 9) return k; const v = q[(k - 9) * 128 + (z & 15) * 8 + ((x & 15) >> 1)]; return x & 1 ? v >> 4 : v & 15; } }];
}
const COR = Object.entries(COL).reduce((l, [k, [r, v, b]]) => (l[k] = 0xff000000 | b << 16 | v << 8 | r, l), [0]);
function pinta({ piso, foto }, x0, z0, n, st, alto = n) {
  const c = document.createElement('canvas'); c.width = n; c.height = alto; const g = c.getContext('2d'), F = 128, im = g.createImageData(n, F), d = new Uint32Array(im.data.buffer);
  for (let y = 0; y < alto; y += F) {
    for (let j = 0, o = 0; j < F; j++) for (let i = 0; i < n; i++, o++) { const x = x0 + i * st, z = z0 + (y + j) * st; let s = piso(x, z); if (st > 2 && s !== 6 && s !== 5) s = 0; if (s) { d[o] = COR[s]; continue; } const b = foto[(z >> 3) * 1024 + (x >> 3)]; d[o] = 0xff000000 | 28 + (b >> 10) << 16 | 20 + (b >> 5 & 31) << 8 | 15 + (b & 31); }
    g.putImageData(im, 0, y);
  }
  return c;
}
function risca(g, ruas, k, so) { g.lineCap = g.lineJoin = 'round'; for (const [i, cor, m, f] of [[0, '#7d766b', 5, 1.1], [1, '#96a0ac', 5, 1.1], [3, '#96a0ac', 5, 1.1], [2, '#ece2be', 9, 2.4]]) { if (so && i < 2) continue; g.strokeStyle = cor; g.lineWidth = Math.max(m, f / k); g.stroke(ruas[i]); } }

export const LETRA_FIXO = ['F', 'G', 'O', 'S', 'P', 'C', 'X', 'E', 'M', 'X', 'B', 'Z', 'H', 'b', 'b'];
const DRONE = 99, AMIGO = 100, DA_ENTREGA = 90, PEDIDO = { 90: { l: 'R', n: '', c: '#ff8a5c', s: 6 }, 91: { l: '!', n: 'Cliente', c: '#f6b93b', s: 9, fica: 1 }, 92: { l: 'C', n: '', c: '#5cb8ff', s: 6 }, 93: { l: 'T', n: '', c: '#5cb8ff', s: 6 }, 94: { l: 'G', n: '', c: '#5cb8ff', s: 6 }, 95: { l: '!', n: 'Serviço', c: '#f6b93b', s: 9, fica: 1 } }; export const cor = i => CORES[(i - 1) % CORES.length];
export const marca_ = (k, nomes) => PEDIDO[k] || (k === DRONE ? { l: 'D', n: 'Drone', c: '#fff', s: 8 } : k > AMIGO ? { l: [...nomes(k - AMIGO)][0].toUpperCase(), n: nomes(k - AMIGO), c: cor(k - AMIGO), s: 8, fica: 1 } : { l: LETRA_FIXO[k], n: '', c: '#e8ece6', s: 6, q: 1 });
export function selo(g, x, z, { l, c, q }, s) { g.fillStyle = c; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); if (q) g.rect(x - s, z - s, s * 2, s * 2); else g.arc(x, z, s, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.font = `900 ${s * 1.45}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, x, z + s * .08); }


const COR_ = { cal: '#f4eee1', giz: '#b3afa6', asfalto: '#0d0f11', siga: '#35c46f', atencao: '#f6b93b' };
// letra do pino, o que é, filtro e cor. Quem vem antes fica com a letra quando dois pinos se encostam
const TIPO = {
  cliente: ['!', 'Cliente da entrega', 'pontos', 'atencao'], servico: ['!', 'Destino do serviço', 'pontos', 'atencao'], trabalho: ['$', 'Trabalho', 'comercio', 'atencao'], amigo: ['N', 'Amigo, com a inicial', 'amigos', 'siga'], livre: ['+', 'Ponto no mapa', 'pontos', 'asfalto'], ponto: ['P', 'Ponto da cidade', 'pontos', 'asfalto'], drone: ['D', 'Drone', 'pontos', 'giz'],
  bar: ['B', 'Bar', 'comercio', 'cal'], loja: ['L', 'Loja', 'comercio', 'cal'], restaurante: ['R', 'Restaurante', 'comercio', 'cal'], academia: ['A', 'Academia', 'comercio', 'cal'], outro: ['C', 'Comércio', 'comercio', 'cal'], veiculo: ['V', 'Veículo parado', 'veiculos', 'giz'],
};
const VEZ = Object.keys(TIPO), RAMO = ['bar', 'loja', 'restaurante', 'academia', 'outro', 'trabalho'], CLIENTE = 91, SERVICO = 95, CHEGOU = 25;
const FIXO = ['Fusquinha', 'Gol bolinha', 'Opala 78', 'Sandero Stepway', 'Peugeot 307', 'Focus', 'Onix LT Turbo', 'Motinha elétrica', 'CG 160 Fan', 'XRE 300', 'Bicicleta motorizada', 'Biz 125', 'Hilux', 'Bicicleta', 'Bicicleta']; // na ordem de FIXOS, em marcos.blood
const metros = m => m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
const lajota = (g, x, z, s) => { g.beginPath(); for (const [a, b] of [[0, -1], [.87, -.5], [.87, .5], [0, 1], [-.87, .5], [-.87, -.5]]) g.lineTo(x + a * s, z + b * s); g.closePath(); };
const seta = (g, s) => { g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .7, s * .77); g.lineTo(0, s * .38); g.lineTo(-s * .7, s * .77); g.closePath(); };
const cria = (tag, classe, texto) => { const e = document.createElement(tag); e.className = classe; e.textContent = texto; return e; };
const pino = (letra, cor) => { const e = cria('i', 'pino', letra); e.dataset.cor = cor; return e; };

/** O mapa da pausa. `vai` leva direto, `marca` põe a rota no jogo e, sem lugar, tira. */
export function ligaMapa({ onde, marca, vai, nomes }) {
  const c = $('map'), g = c.getContext('2d'), dedos = new Map(), placas = new Map(), filtros = [...document.querySelectorAll('#mpa [data-filtro]')], botoes = new Map();
  let M = null, C = null, geral = null, aberto = false, cx = 0, cz = 0, k = .9, rota = [], andou = 0, abertura = 0, sujo = false, lido = 0, antes = 0;
  let P = /** @type {any} */ ({ x: 0, z: 0, yaw: 0, marcas: [] }), todos = [], filtro = 'tudo', atual = null, livre = null, alvo = null, target = null; // atual e alvo guardam o id: o lugar escolhido e o que tem a rota
  const longe = l => Math.hypot(l.x - P.x, l.z - P.z), acha = id => todos.find(l => l.id === id), passa = l => filtro === 'tudo' || TIPO[l.tipo][2] === filtro;

  function le() {
    P = onde(); todos = []; const poe = (id, tipo, nome, x, z, letra = TIPO[tipo][0]) => todos.push({ id, tipo, nome, x, z, letra }); let ja = '';
    (P.lojas || []).forEach((l, i) => { if (l.ramo === 3 && l.nome === ja) return; ja = l.nome; poe('l' + i, RAMO[l.ramo], l.nome, l.x, l.z); });
    for (const [n, x, z] of M?.lugares || []) poe('c' + n, 'ponto', n, x, z);
    for (const [x, z, i] of P.marcas) if (i === CLIENTE) poe('m' + i, 'cliente', 'Cliente', x, z); else if (i === SERVICO) poe('m' + i, 'servico', 'Destino do serviço', x, z); else if (i === DRONE) poe('m' + i, 'drone', 'Teu drone', x, z); else if (i > AMIGO) { const n = nomes(i - AMIGO); poe('m' + i, 'amigo', n, x, z, [...n][0].toUpperCase()); } else if (FIXO[i]) poe('m' + i, 'veiculo', FIXO[i], x, z);
    // A friend who left or a recalled drone leaves the route behind: keep it as a plain map point, so it can still be cleared
    if (alvo?.startsWith('m') && !acha(alvo)) { if (atual === alvo) atual = 'livre'; alvo = 'livre'; livre = target; }
    if (livre) poe('livre', 'livre', 'Ponto no mapa', ...livre);
  }
  function lista() {
    const l = todos.filter(passa).sort((a, b) => longe(a) - longe(b)), caixa = $('mlista'), foco = caixa.contains(document.activeElement) && document.activeElement;
    for (const [id, b] of botoes) if (!l.some(x => x.id === id)) { b.remove(); botoes.delete(id); }
    caixa.replaceChildren(...l.map(x => { let b = botoes.get(x.id); if (b) return b; b = cria('button', 'item', ''); b.type = 'button'; b.dataset.lugar = x.id; const n = cria('span', '', x.nome); n.append(cria('small', '', TIPO[x.tipo][1].split(',')[0])); b.append(pino(x.letra, TIPO[x.tipo][3]), n, cria('em', '', '')); botoes.set(x.id, b); return b; }));
    if (!l.some(x => x.id === atual)) atual = l[0]?.id ?? null; $('mperto').textContent = l.length ? 'Por perto' : filtro === 'amigos' ? 'Nenhum amigo na sala agora.' : 'Nada por aqui.'; conta();
    if (foco) (foco.isConnected ? foco : botoes.get(atual) || filtros[0]).focus({ preventScroll: true });
  }
  // o que muda sem mexer na ordem da lista: distâncias, o escolhido e a rota
  function conta() {
    for (const [id, b] of botoes) { const l = acha(id); b.lastChild.textContent = metros(longe(l)); b.setAttribute('aria-current', id === atual); }
    for (const b of filtros) b.setAttribute('aria-pressed', b.dataset.filtro === filtro);
    const l = acha(atual); $('mdet').hidden = !l; sujo = true; if (!l) return;
    const daEntrega = (l.tipo === 'cliente' || l.tipo === 'servico') && !alvo && rota.length > 3, minha = alvo === l.id, perto = longe(l) < CHEGOU, entrega = l.tipo === 'restaurante' && P.marcas.some(m => m[2] === DA_ENTREGA && Math.hypot(m[0] - l.x, m[1] - l.z) < 2);
    const shut = l.tipo === 'trabalho' && P.marcas.some(m => m[2] >= 92 && m[2] <= 94) && !P.marcas.some(m => m[2] >= 92 && m[2] <= 94 && Math.hypot(m[0] - l.x, m[1] - l.z) < 2);
    let anda = 0; for (let i = 2; i < rota.length; i += 2) anda += Math.hypot(rota[i] - rota[i - 2], rota[i + 1] - rota[i - 1]);
    $('mnome').textContent = l.nome; $('mtipo').textContent = TIPO[l.tipo][1].split(',')[0] + (entrega ? '. Tem entrega pra pegar aqui.' : shut ? '. Fechado agora.' : ''); $('mlonge').textContent = `${metros(longe(l))} daqui` + ((minha || daEntrega) && anda ? `, ${metros(anda)} pela rua` : '');
    const b = $('mrota'); b.textContent = minha ? 'Tirar a rota' : daEntrega ? 'Rota já marcada' : perto ? 'Perto demais' : 'Marcar rota'; b.setAttribute('aria-disabled', !minha && (daEntrega || perto));
  }
  const centra = l => { cx = l.x; cz = l.z; k = Math.max(k, .45); };
  const escolhe = (id, vaiLa) => { if (id !== 'livre' && livre && alvo !== 'livre') { livre = null; le(); atual = id; lista(); } atual = id; const l = acha(id); if (vaiLa && l) centra(l); conta(); };
  function toca(x, z, perto) { // o pino mais perto do dedo, ou o ponto livre
    const l = todos.filter(l => passa(l) && Math.hypot(l.x - x, l.z - z) * k < perto).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    if (l) escolhe(l.id); else { if (alvo === 'livre') { alvo = null; rota = []; marca(); } livre = [x, z]; if (filtro !== 'pontos') filtro = 'tudo'; le(); atual = 'livre'; lista(); }
    botoes.get(atual)?.scrollIntoView({ block: 'nearest' });
  }

  function desenha() {
    const r = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight, letra = parseFloat(getComputedStyle(c).fontSize) || 16, miudo = Math.max(12, letra * .82); if (!w || !h) return; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#10151c'; g.fillRect(0, 0, w, h); const X = x => (x - cx) * k + w / 2, Z = z => (z - cz) * k + h / 2; if (!M) { g.fillStyle = COR_.cal; g.font = `500 ${letra}px Archivo`; g.textAlign = 'center'; g.fillText(falhou ? 'O mapa não carregou. Troca de aba e volta.' : 'Abrindo o mapa…', w / 2, h / 2, w - 20); return; }
    if (C) {
      if (!geral) { geral = pinta(C, 0, 0, S / 4, 4, SZ / 4); const q = geral.getContext('2d'); q.scale(.25, .25); q.translate(-X0, -Z0); risca(q, M.ruas, .25); } g.drawImage(geral, X(X0), Z(Z0), S * k, SZ * k);
      const de = (c, m, o) => Math.max(0, Math.floor((c - m / 2 / k - o) / 512)), ate = (c, m, o, L = S) => Math.min(L / 512, Math.ceil((c + m / 2 / k - o) / 512));
      if (k > .55) for (let i = de(cx, w, X0); i < ate(cx, w, X0); i++) for (let j = de(cz, h, Z0); j < ate(cz, h, Z0, SZ); j++) {
        const n = i * 32 + j; let p = placas.get(n); if (!p) { p = pinta(C, i * 512, j * 512, 512, 1); const q = p.getContext('2d'); q.translate(-i * 512 - X0, -j * 512 - Z0); q.globalAlpha = .75; risca(q, M.ruas, 1, 1); if (placas.size > 24) { const [v, a] = placas.entries().next().value; a.width = a.height = 0; placas.delete(v); } placas.set(n, p); }
        g.drawImage(p, X(X0 + i * 512), Z(Z0 + j * 512), 512 * k + .6, 512 * k + .6);
      }
    }
    g.setTransform(r * k, 0, 0, r * k, r * (w / 2 - cx * k), r * (h / 2 - cz * k)); g.lineJoin = g.lineCap = 'round';
    if (rota.length > 3) { const t = traco(rota); g.strokeStyle = COR_.asfalto; g.lineWidth = 9 / k; g.stroke(t); g.strokeStyle = COR_.siga; g.lineWidth = 5 / k; g.stroke(t); }
    g.setTransform(r, 0, 0, r, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; const usado = [], s = letra * .82;
    const nome = (t, x, z, a, f, cor, sempre) => { if (x < -40 || z < 0 || x > w + 40 || z > h) return; g.font = f; const l = g.measureText(t).width / 2, mx = Math.abs(Math.cos(a)) * l + 8, mz = Math.abs(Math.sin(a)) * l + 9; if (!sempre && usado.some(u => Math.abs(u[0] - x) < u[2] + mx && Math.abs(u[1] - z) < u[3] + mz)) return; usado.push([x, z, mx, mz]); g.save(); g.translate(x, z); g.rotate(a); g.lineWidth = 4; g.strokeStyle = '#0d0f11e0'; g.strokeText(t, 0, 0); g.fillStyle = cor; g.fillText(t, 0, 0); g.restore(); };
    const vistos = todos.filter(l => (passa(l) || l.id === alvo) && X(l.x) > -s && X(l.x) < w + s && Z(l.z) > -s && Z(l.z) < h + s).map(l => ({ l, x: X(l.x), z: Z(l.z), s: 0, vez: l.id === atual ? -1 : VEZ.indexOf(l.tipo) })).sort((a, b) => a.vez - b.vez);
    const cheios = []; for (const v of vistos) { v.s = v.vez < 0 ? s * 1.45 : cheios.some(o => Math.hypot(o.x - v.x, o.z - v.z) < o.s + s * .7) ? 0 : s; if (v.s) { cheios.push(v); usado.push([v.x, v.z, v.s, v.s]); } }
    const rotulo = v => nome(v.l.nome, v.x, v.z + v.s + miudo * .75, 0, `700 ${miudo}px Archivo`, COR_.cal, v.vez < 0);
    for (const v of cheios) if (v.vez >= 0 && (k > .6 || v.l.tipo === 'ponto' && k > .16 || v.vez < VEZ.indexOf('ponto'))) rotulo(v);
    for (const o of M.nomes) if (o.l * k > (o.k === 2 ? 45 : 85)) nome(o.nome, X(o.x), Z(o.z), o.a, `500 ${miudo}px Archivo`, COR_.giz);
    for (const v of vistos.reverse()) { const cor = COR_[TIPO[v.l.tipo][3]], escuro = cor === COR_.asfalto, m = v.s || s * .42; lajota(g, v.x, v.z, m); g.fillStyle = cor; g.fill(); g.lineWidth = v.vez < 0 ? 3 : 1.5; g.strokeStyle = v.vez < 0 ? COR_.siga : escuro ? COR_.cal : COR_.asfalto; g.stroke(); if (v.s) { g.fillStyle = escuro ? COR_.cal : COR_.asfalto; g.font = `900 ${m}px Archivo`; g.fillText(v.l.letra, v.x, v.z + m * .06); } }
    g.save(); g.translate(X(P.x), Z(P.z)); g.rotate(Math.PI - P.yaw); seta(g, letra * .95); g.fillStyle = COR_.siga; g.fill(); g.lineWidth = 2; g.strokeStyle = COR_.asfalto; g.stroke(); g.restore(); if (cheios[0]?.vez < 0) rotulo(cheios[0]);
    if (document.activeElement === c && document.documentElement.dataset.modo !== 'toque') for (const [cor, l] of [[COR_.asfalto, 5], [COR_.cal, 2]]) { g.strokeStyle = cor; g.lineWidth = l; lajota(g, w / 2, h / 2, s * .8); g.stroke(); }
  }
  const zoom = (f, x = c.clientWidth / 2, y = c.clientHeight / 2) => { const n = Math.max(.09, Math.min(3, k * f)), a = x - c.clientWidth / 2, b = y - c.clientHeight / 2; cx += a / k - a / n; cz += b / k - b / n; k = n; sujo = true; };
  const move = (x, y) => { cx = Math.max(X0, Math.min(X0 + S, cx + x / k)); cz = Math.max(Z0, Math.min(Z0 + SZ, cz + y / k)); sujo = true; };
  function gira(t) {
    if (!aberto) return; requestAnimationFrame(gira); const dt = Math.min(50, t - antes) || 0, p = navigator.getGamepads?.()?.[0]; antes = t;
    if (p) { const e = i => Math.abs(p.axes[i] || 0) < .16 ? 0 : p.axes[i], x = e(2), y = e(3), q = (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0); if (x || y) move(x * dt * .9, y * dt * .9); if (Math.abs(q) > .1) zoom(Math.exp(q * dt * .002)); }
    if (t - lido > 500) { lido = t; const era = todos.map(l => l.id).join(); le(); if (todos.map(l => l.id).join() === era) conta(); else lista(); }
    if (sujo) { sujo = false; desenha(); }
  }
  // o Safari só devolve a memória de um desenho quando ele fica sem tamanho
  const larga = () => { for (const p of [geral, c, ...placas.values()]) if (p) p.width = p.height = 0; geral = null; placas.clear(); }; let falhou = false;
  async function abre(v = !aberto) {
    if (v === aberto) return; aberto = v; if (!v) { larga(); M = C = null; dedos.clear(); return; }
    falhou = false; filtro = 'tudo'; if (alvo !== 'livre') livre = null; atual = alvo; le(); k = Math.max(k, .9); cx = P.x; cz = P.z; abertura = lido = performance.now(); lista(); sujo = true; requestAnimationFrame(gira);
    const vez = abertura; try { const [m, q] = await abreMapa(); if (aberto && vez === abertura) { M = m; C = q; const era = atual; le(); lista(); if (era) atual = era; conta(); } } catch (x) { console.warn('sem mapa', x); falhou = true; sujo = true; }
  }

  const lugar = v => { const r = TELA.caixa(c); return [TELA.x(v) - r.left, TELA.y(v) - r.top]; };
  c.addEventListener('wheel', v => { v.preventDefault(); zoom(Math.exp(-v.deltaY * .0012), ...lugar(v)); }, { passive: false });
  // o segundo toque de quem abriu o mapa pelo mapinha não marca nada
  c.addEventListener('pointerdown', v => { if (v.timeStamp - abertura < 250) return; c.setPointerCapture(v.pointerId); andou = dedos.size ? 99 : 0; dedos.set(v.pointerId, lugar(v)); });
  c.addEventListener('pointermove', v => { const d = dedos.get(v.pointerId); if (!d) return; const n = lugar(v), x = n[0] - d[0], y = n[1] - d[1], o = [...dedos].find(([i]) => i !== v.pointerId)?.[1]; andou += Math.hypot(x, y); if (o) { const a = Math.hypot(d[0] - o[0], d[1] - o[1]), b = Math.hypot(n[0] - o[0], n[1] - o[1]); if (a > 10) zoom(b / a, (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); } else if (andou > 6) move(-x, -y); d[0] = n[0]; d[1] = n[1]; });
  c.addEventListener('pointerup', v => { const d = dedos.get(v.pointerId); if (!dedos.delete(v.pointerId) || dedos.size || andou > 6) return; toca((d[0] - c.clientWidth / 2) / k + cx, (d[1] - c.clientHeight / 2) / k + cz, 22); }); c.addEventListener('pointercancel', v => dedos.delete(v.pointerId));
  // com o mapa em foco, menu.js manda as setas e o Enter para cá
  c.addEventListener('anda', v => move(v.detail[0] * 60, v.detail[1] * 60)); c.addEventListener('click', v => { if (!v.detail) toca(cx, cz, 22); });
  for (const n of ['focus', 'blur']) c.addEventListener(n, () => sujo = true); addEventListener('resize', () => sujo = true);
  addEventListener('keydown', v => { if (!aberto || v.metaKey || v.ctrlKey || v.altKey) return; const f = '+='.includes(v.key) ? 1.25 : '-_'.includes(v.key) ? .8 : 0; if (f) zoom(f); });
  for (const [i, f] of [['mmais', 1.6], ['mmenos', 1 / 1.6]]) $(i).addEventListener('click', () => { zoom(f); if (document.documentElement.dataset.modo !== 'toque') c.focus({ preventScroll: true }); });
  for (const b of filtros) b.addEventListener('click', () => { filtro = b.dataset.filtro; atual = null; lista(); const l = acha(atual); if (l && (Math.abs(l.x - cx) * k > c.clientWidth / 2 || Math.abs(l.z - cz) * k > c.clientHeight / 2)) centra(l); });
  $('mlista').addEventListener('click', v => { const b = v.target.closest('button'); if (b) escolhe(b.dataset.lugar, true); });
  $('mrota').addEventListener('click', () => { const l = acha(atual); if (!l || $('mrota').getAttribute('aria-disabled') === 'true') return; rota = []; if (alvo === l.id) { alvo = null; marca(); } else { alvo = l.id; target = [l.x, l.z]; marca(l.x, l.z); } conta(); });
  $('mvai').addEventListener('click', () => { const l = acha(atual); if (l) vai(l.x, l.z); });
  $('mleg').replaceChildren(...[['', 'Tu', 'eu'], ...Object.entries(TIPO).filter(([t]) => t !== 'livre').map(([, [l, n, , cor]]) => [l, n, cor]), ['', 'Rota', 'rota']].map(([l, n, cor]) => { const p = cria('span', '', n); p.prepend(pino(l, cor)); return p; }));
  return { rota(d) { rota = Array.from(d); if (!d.length) alvo = null; if (aberto) conta(); }, abre, aberto: () => aberto };
}
