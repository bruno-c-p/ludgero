// Mapa grande (M): a cidade em traço, com nome de rua e de lugar, os amigos da sala e o caminho até o ponto marcado.
// Quem calcula o caminho é blood/jogo/rota.blood; aqui só se desenha o que ele manda e se lê o mesmo world.json que o jogo já baixou.
const $ = i => document.getElementById(i), PRINCIPAL = /primary|secondary|tertiary/, CORES = ['#ff5c8f', '#4fd18b', '#5cb8ff', '#ffc53d', '#c792ff', '#ff8a4c', '#5ee0d8', '#e6e36a', '#ff7ad9', '#9ad14f', '#8fa8ff', '#ffb0a0'];
const LUGARES = [['Igreja Matriz São Ludgero', 13.6, -3.1], ['Pórtico', 2204, -928], ['Morro da Cruz', -1087, 3953.8]];
const meio = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / p.length * 2, z / p.length * 2]; };
const traco = (p, fecha) => { const t = new Path2D(); for (let i = 0; i < p.length; i += 2) t[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); if (fecha) t.closePath(); return t; };

function monta(d) {
  const ruas = [new Path2D(), new Path2D(), new Path2D()], nomes = new Map();
  for (const [classe, , piso, , , nome, p] of d.roads) {
    if (/service|unknown|footway|steps|path/.test(classe)) continue; const k = PRINCIPAL.test(classe) ? 2 : piso === 3 ? 0 : 1; ruas[k].addPath(traco(p)); if (!nome) continue;
    let l = 0; for (let i = 2; i < p.length; i += 2) l += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); const o = nomes.get(nome); if (o && o.l >= l) continue;
    let s = l / 2, i = 2; for (; i < p.length - 2; i += 2) { const q = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (s < q) break; s -= q; }
    const x = p[i] - p[i - 2], z = p[i + 1] - p[i - 1], q = Math.hypot(x, z) || 1; let a = Math.atan2(z, x); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; nomes.set(nome, { nome, l, a, x: p[i - 2] + x / q * s, z: p[i - 1] + z / q * s, k });
  }
  const lugares = [...LUGARES, ...d.parks.filter(p => p[0]).map(p => [p[0], ...meio(p[2])])]; for (const [n, re] of [['Rua Coberta', /Teresinha M/], ['Museu da Colonização', /Museu da Col/]]) { const o = d.bld.find(o => re.test(o[9])); if (o) lugares.push([n, ...o[3]]); }
  return { ruas, lugares, nomes: [...nomes.values()].sort((a, b) => b.l - a.l) };
}

// O chão é o mesmo de game/js/ui.js: o tipo de cada metro em surf.bin e, onde não há cidade, a foto do terreno bem escurecida.
const S = 8192, X0 = -4296, Z0 = -3196, COL = { 1: [150, 160, 172], 2: [150, 160, 172], 3: [104, 98, 90], 4: [58, 66, 78], 5: [40, 47, 58], 6: [27, 62, 92], 7: [150, 160, 172], 8: [36, 66, 50] };
// O arquivo aberto tem 67 MB, um byte por metro. Ele é lido aos poucos, e quadrado de 16 m de um tipo só vira um número: ficam 6 MB, com dois metros em cada byte.
async function pisos() {
  const b = await (await fetch('../data/surf.bin')).blob(), c = new Uint8Array(await b.slice(0, 2).arrayBuffer()), r = (c[0] === 31 && c[1] === 139 ? b.stream().pipeThrough(new DecompressionStream('gzip')) : b.stream()).getReader();
  const qual = new Uint16Array(512 * 512), faixa = new Uint8Array(S * 16); let q = new Uint8Array(1 << 20), n = 0, cheia = 0, linha = 0;
  const guarda = () => { for (let i = 0; i < 512; i++) { const t = faixa[i * 16]; let igual = t < 9; for (let y = 0; igual && y < 16; y++) for (let x = 0; x < 16; x++) if (faixa[y * S + i * 16 + x] !== t) { igual = false; break; } if (igual) { qual[linha * 512 + i] = t; continue; } if ((n + 1) * 128 > q.length) { const m = new Uint8Array(q.length + (1 << 20)); m.set(q); q = m; } for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) q[n * 128 + y * 8 + x] = faixa[y * S + i * 16 + x * 2] | faixa[y * S + i * 16 + x * 2 + 1] << 4; qual[linha * 512 + i] = 9 + n++; } linha++; };
  for (;;) { const { done, value } = await r.read(); if (done) break; for (let k = 0; k < value.length;) { const m = Math.min(faixa.length - cheia, value.length - k); faixa.set(value.subarray(k, k + m), cheia); cheia += m; k += m; if (cheia === faixa.length) { guarda(); cheia = 0; } } }
  if (linha !== 512) throw new Error('mapa de pisos incompleto'); return (x, z) => { const k = qual[(z >> 4) * 512 + (x >> 4)]; if (k < 9) return k; const v = q[(k - 9) * 128 + (z & 15) * 8 + ((x & 15) >> 1)]; return x & 1 ? v >> 4 : v & 15; };
}
async function chao() {
  const [piso, foto] = await Promise.all([pisos(), new Promise((ok, x) => { const i = new Image(); i.onload = () => ok(i); i.onerror = x; i.src = '../data/ground.jpg'; })]);
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(foto, 0, 0, 1024, 1024); return { piso, foto: g.getImageData(0, 0, 1024, 1024).data };
}
function pinta({ piso, foto }, x0, z0, n, st) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), d = new Uint32Array(im.data.buffer), cor = Object.entries(COL).reduce((l, [k, [r, v, b]]) => (l[k] = 0xff000000 | b << 16 | v << 8 | r, l), [0]);
  for (let j = 0, o = 0; j < n; j++) for (let i = 0; i < n; i++, o++) { const x = x0 + i * st, z = z0 + j * st; let s = piso(x, z); if (st > 2 && s !== 6 && s !== 5) s = 0; if (s) { d[o] = cor[s]; continue; } const b = ((z >> 3) * 1024 + (x >> 3)) * 4; d[o] = 0xff000000 | 28 + foto[b + 2] * .08 << 16 | 20 + foto[b + 1] * .1 << 8 | 15 + foto[b] * .07; }
  g.putImageData(im, 0, 0); return c;
}
function risca(g, ruas, k, so) { g.lineCap = g.lineJoin = 'round'; for (const [i, cor, m, f] of [[0, '#7d766b', 5, 1.1], [1, '#96a0ac', 5, 1.1], [2, '#ece2be', 9, 2.4]]) { if (so && i < 2) continue; g.strokeStyle = cor; g.lineWidth = Math.max(m, f / k); g.stroke(ruas[i]); } }

// onde() devolve { x, z, yaw, marcas: [[x, z, qual]] }; nomes(i): apelido do amigo; marca(x, z) pede o caminho e marca() desiste; solta() larga as teclas que estavam apertadas
// os veículos que ficam à mão pela cidade, na ordem de FIXOS em blood/jogo/lugares.blood, com as letras de game/js/mundo.js
export const LETRA_FIXO = ['F', 'G', 'O', 'S', 'P', 'C', 'X', 'E', 'M', 'X', 'B', 'Z', 'H', 'b', 'b'];
const DRONE = 99, AMIGO = 100; export const cor = i => CORES[(i - 1) % CORES.length];
// uma marca k de blood/jogo/jogo.blood: { l: letra, n: nome, c: cor, s: tamanho, q: quadrada, fica: na beirada quando está longe }
export const marca_ = (k, nomes) => k === DRONE ? { l: 'D', n: 'Drone', c: '#fff', s: 8 } : k > AMIGO ? { l: [...nomes(k - AMIGO)][0].toUpperCase(), n: nomes(k - AMIGO), c: cor(k - AMIGO), s: 8, fica: 1 } : { l: LETRA_FIXO[k], n: '', c: '#e8ece6', s: 6, q: 1 };
export function selo(g, x, z, { l, c, q }, s) { g.fillStyle = c; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); if (q) g.rect(x - s, z - s, s * 2, s * 2); else g.arc(x, z, s, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.font = `900 ${s * 1.45}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(l, x, z + s * .08); }

export function ligaMapa({ onde, marca, solta, nomes }) {
  const c = $('map'), g = c.getContext('2d'), dedos = new Map(); let M = null, C = null, geral = null; const placas = new Map(); let  aberto = false, cx = 0, cz = 0, k = .3, alvo = null, rota = [], andou = 0, abertura = 0;
  function desenha() {
    if (!aberto) return; const r = Math.min(2, devicePixelRatio), w = TELA.w, h = TELA.h; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.fillStyle = '#10151c'; g.fillRect(0, 0, w, h); const X = x => (x - cx) * k + w / 2, Z = z => (z - cz) * k + h / 2; if (!M) return;
    if (C) {
      if (!geral) { geral = pinta(C, 0, 0, 2048, 4); const q = geral.getContext('2d'); q.scale(.25, .25); q.translate(-X0, -Z0); risca(q, M.ruas, .25); } g.drawImage(geral, X(X0), Z(Z0), S * k, S * k);
      const de = (c, m, o) => Math.max(0, Math.floor((c - m / 2 / k - o) / 512)), ate = (c, m, o) => Math.min(16, Math.ceil((c + m / 2 / k - o) / 512));
      if (k > .55) for (let i = de(cx, w, X0); i < ate(cx, w, X0); i++) for (let j = de(cz, h, Z0); j < ate(cz, h, Z0); j++) {
        const n = i * 16 + j; let p = placas.get(n); if (!p) { p = pinta(C, i * 512, j * 512, 512, 1); const q = p.getContext('2d'); q.translate(-i * 512 - X0, -j * 512 - Z0); q.globalAlpha = .75; risca(q, M.ruas, 1, 1); if (placas.size > 24) { const [v, a] = placas.entries().next().value; a.width = a.height = 0; placas.delete(v); } placas.set(n, p); }
        g.drawImage(p, X(X0 + i * 512), Z(Z0 + j * 512), 512 * k + .6, 512 * k + .6);
      }
    }
    g.setTransform(r * k, 0, 0, r * k, r * (w / 2 - cx * k), r * (h / 2 - cz * k)); g.lineJoin = g.lineCap = 'round';
    if (rota.length > 3) { g.strokeStyle = '#b24bff'; g.lineWidth = 5 / k; g.stroke(traco(rota)); }
    g.setTransform(r, 0, 0, r, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; const usado = [], P = onde();
    const nome = (t, x, z, a, f, cor) => { if (x < -40 || z < 0 || x > w + 40 || z > h) return; g.font = f; const l = g.measureText(t).width / 2, mx = Math.abs(Math.cos(a)) * l + 8, mz = Math.abs(Math.sin(a)) * l + 9; if (usado.some(u => Math.abs(u[0] - x) < u[2] + mx && Math.abs(u[1] - z) < u[3] + mz)) return; usado.push([x, z, mx, mz]); g.save(); g.translate(x, z); g.rotate(a); g.lineWidth = 4; g.strokeStyle = '#10151ce0'; g.strokeText(t, 0, 0); g.fillStyle = cor; g.fillText(t, 0, 0); g.restore(); };
    for (const [x, z] of P.marcas) usado.push([X(x), Z(z), 12, 12]); if (k > .16) for (const [t, x, z] of M.lugares) nome(t, X(x), Z(z) - 15, 0, 'italic 600 13px Georgia', '#fff3cf'); for (const o of M.nomes) if (o.l * k > (o.k === 2 ? 45 : 85)) nome(o.nome, X(o.x), Z(o.z), o.a, '600 11px Arial', '#fff');
    for (const [x, z, i] of P.marcas) { const m = marca_(i, nomes); selo(g, X(x), Z(z), m, m.s); if (k > .2 && m.n) { g.font = '700 12px Arial'; g.lineWidth = 3; g.strokeStyle = '#111'; g.strokeText(m.n, X(x), Z(z) + 20); g.fillStyle = '#ffe27a'; g.fillText(m.n, X(x), Z(z) + 20); } } const bola = (x, z, cor, m) => { g.beginPath(); g.arc(X(x), Z(z), m, 0, 7); g.fillStyle = cor; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0c0f14'; g.stroke(); }; if (alvo) bola(alvo[0], alvo[1], '#b24bff', 8);
    g.save(); g.translate(X(P.x), Z(P.z)); g.rotate(Math.PI - P.yaw); g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(0, 5); g.lineTo(-9, 10); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0c0f14'; g.stroke(); g.restore();
  }
  const gira = () => { if (!aberto) return; desenha(); setTimeout(() => requestAnimationFrame(gira), 120); };
  // o Safari só devolve a memória de um desenho quando ele fica sem tamanho
  const larga = () => { for (const p of [geral, c, ...placas.values()]) if (p) p.width = p.height = 0; geral = null; placas.clear(); };
  async function abre(v = !aberto) {
    if (v === aberto) return; aberto = v; document.body.classList.toggle('mapa', v); $('map').style.display = $('maph').style.display = v ? 'block' : 'none'; if (!v) { larga(); return; } solta(); const p = onde(); cx = p.x; cz = p.z; k = Math.max(k, .28); abertura = performance.now(); gira();
    if (!C) try { const [d, q] = await Promise.all([fetch('../data/world.json').then(r => r.json()), chao()]); M = monta(d); C = q; } catch (x) { console.warn('sem mapa', x); }
  }
  const zoom = (f, x, y) => { const n = Math.max(.09, Math.min(3, k * f)), a = x - TELA.w / 2, b = y - TELA.h / 2; cx += a / k - a / n; cz += b / k - b / n; k = n; desenha(); };
  c.addEventListener('wheel', v => { v.preventDefault(); zoom(Math.exp(-v.deltaY * .0012), TELA.x(v), TELA.y(v)); }, { passive: false });
  c.addEventListener('pointerdown', v => { c.setPointerCapture(v.pointerId); if (!dedos.size) andou = 0; else andou = 99; dedos.set(v.pointerId, [TELA.x(v), TELA.y(v)]); });
  c.addEventListener('pointermove', v => { const d = dedos.get(v.pointerId); if (!d) return; const x = TELA.x(v) - d[0], y = TELA.y(v) - d[1], o = [...dedos].find(([i]) => i !== v.pointerId)?.[1]; andou += Math.hypot(x, y); if (o) { const a = Math.hypot(d[0] - o[0], d[1] - o[1]), b = Math.hypot(TELA.x(v) - o[0], TELA.y(v) - o[1]); if (a > 10) zoom(b / a, (TELA.x(v) + o[0]) / 2, (TELA.y(v) + o[1]) / 2); } else { cx -= x / k; cz -= y / k; } d[0] = TELA.x(v); d[1] = TELA.y(v); desenha(); });
  c.addEventListener('pointerup', v => { if (dedos.delete(v.pointerId) && !dedos.size && andou < 8 && performance.now() - abertura > 250) { const x = (TELA.x(v) - TELA.w / 2) / k + cx, z = (TELA.y(v) - TELA.h / 2) / k + cz; if (alvo && Math.hypot(alvo[0] - x, alvo[1] - z) * k < 16) { alvo = null; rota = []; marca(); } else { alvo = [x, z]; marca(x, z); } desenha(); } }); c.addEventListener('pointercancel', v => dedos.delete(v.pointerId));
  $('mm').addEventListener('click', () => abre()); addEventListener('resize', desenha);
  // o caminho novo chega a cada segundo e pouco; vazio quer dizer que se chegou
  return { rota(d) { rota = Array.from(d); if (!d.length) alvo = null; }, abre, aberto: () => aberto, marcado: () => !!alvo };
}
