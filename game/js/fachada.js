// Peças de fachada em geometria de verdade: portas, vitrines, letreiros, calhas, grades, portões, ar-condicionado.
// O que é miúdo fica em células de 48 m montadas só quando o jogador chega perto (classe Perto).
import { THREE, hash2, hex, Geo, dataTex, rng, pick, clamp } from './core.js';
import { maciça, semCorpo } from './corpo.js';
import { H } from './world.js';

// ---------- detalhe por proximidade ----------
const CEL = 48;
const qualidade = () => { try { const u = new URLSearchParams(location.search).get('q'); return clamp((u ?? JSON.parse(localStorage.getItem('gtasl_opt') || '{}').q ?? 1) | 0, 0, 2); } catch { return 1; } };
export class Perto extends THREE.Object3D {
  constructor() { super(); this.isLOD = true; this.autoUpdate = true; this.matrixAutoUpdate = false; this.mat = null; this.cel = new Map(); this.vivas = new Set(); this.raio = [55, 78, 115][qualidade()]; this.pos = new THREE.Vector3(1e9, 0, 0); this.ult = new THREE.Vector3(1e9, 0, 0); }
  // guarda uma função f(A, B): A recebe peças com sombra, B as miudezas sem sombra
  add(x, z, f) { const i = Math.floor(x / CEL), j = Math.floor(z / CEL), k = i + ',' + j; (this.cel.get(k) || this.cel.set(k, { i, j, fs: [], n: 0, A: null, B: null, m: null }).get(k)).fs.push(f); }
  // o renderizador chama isto a cada quadro antes de desenhar
  update(cam) {
    if (!this.mat) return; const p = this.pos.setFromMatrixPosition(cam.matrixWorld), pulo = p.distanceTo(this.ult) > 25; this.ult.copy(p); const alt = Math.max(0, p.y - H(p.x, p.z) - 12), R = this.raio;
    const dist = c => Math.hypot(Math.max(0, Math.abs(p.x - (c.i + .5) * CEL) - CEL / 2), Math.max(0, Math.abs(p.z - (c.j + .5) * CEL) - CEL / 2), alt);
    for (const c of this.vivas) { const d = dist(c); if (c.m) for (const m of c.m) { m.visible = d < R; m.castShadow = m.sombra && d < 14; } if (d > R + 70) { this.vivas.delete(c); if (c.m) for (const m of c.m) { semCorpo(m); this.remove(m); m.geometry.dispose(); } c.A = c.B = c.m = null; c.n = 0; } }
    const n = Math.ceil(R / CEL), ci = Math.floor(p.x / CEL), cj = Math.floor(p.z / CEL), fila = []; for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { const c = this.cel.get(i + ',' + j); if (c && !c.m && dist(c) < R) fila.push(c); }
    if (!fila.length) return; fila.sort((a, b) => dist(a) - dist(b)); const t = performance.now();
    for (const c of fila) { this.vivas.add(c); c.A ||= new Geo(); c.B ||= new Geo(); while (c.n < c.fs.length) { if (!pulo && performance.now() - t > 3) return; c.A.m = c.B.m = null; c.fs[c.n++](c.A, c.B); }
      c.m = []; for (const [g, s] of [[c.A, 1], [c.B, 0]]) if (g.i.length) { const m = new THREE.Mesh(g.build(), this.mat); m.sombra = !!s; m.castShadow = !!s && dist(c) < 14; m.receiveShadow = true; m.matrixAutoUpdate = false; this.add_(m); maciça(m); c.m.push(m); } c.A = c.B = null; if (!pulo) return; }
  }
  add_(m) { super.add(m); }
}

// ---------- ferramentas de desenho no plano da fachada: x para a direita de quem olha, y para cima, z para a rua ----------
export const frente = (e, y) => { const X = (e.p[0] - e.q[0]) / e.l, Z = (e.p[1] - e.q[1]) / e.l; return new THREE.Matrix4().set(X, 0, e.nx, e.q[0], 0, 1, 0, y, Z, 0, e.nz, e.q[1], 0, 0, 0, 1); };
export const noMundo = (e, x, z) => [e.q[0] + (e.p[0] - e.q[0]) * x / e.l + e.nx * z, e.q[1] + (e.p[1] - e.q[1]) * x / e.l + e.nz * z];
export const cor = (G, t, c, s = 0, w = 1, h = 1) => { G.par = [t, s, w, h]; G.col = typeof c === 'number' ? hex(c) : c; };
// bloco por limites; faces: 1 frente, 2 direita, 4 esquerda, 8 topo, 16 baixo, 32 trás
export function bl(G, x0, x1, y0, y1, z0, z1, f = 31) {
  if (f & 1) G.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); if (f & 2) G.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); if (f & 4) G.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  if (f & 8) G.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); if (f & 16) G.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); if (f & 32) G.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
}
const quadro = (G, x0, x1, y0, y1, e, z0, z1, baixo = true) => { bl(G, x0, x0 + e, y0, y1, z0, z1); bl(G, x1 - e, x1, y0, y1, z0, z1); bl(G, x0 + e, x1 - e, y1 - e, y1, z0, z1); if (baixo) bl(G, x0 + e, x1 - e, y0, y0 + e, z0, z1); };
const tubo = (G, a, b, r, n = 6, t = false) => G.cyl(a, b, r, r, n, t);

// ---------- janelas: mesma conta do shader ----------
export const JAN = { por: 3.1, pe: 2.95 };
export const semente = (SB, i, mk = 0) => (SB & 255) * 16 + (i & 15) + 4096 * mk;
export const corCaixilho = SB => { const t = hash2(SB, 9); return t < .42 ? 0 : t < .66 ? 1 : t < .82 ? 2 : 3; }; // branco, preto, madeira, alumínio
export const CAIX = [0xdcdcd8, 0x2b2c2e, 0x74492a, 0xa9adb0];
export const temSacada = (S, n, ci) => n < 2 || (ci + (S & 4095)) % 2 === 0;
export function janelas(SB, i, L, HT, tipo, mk = 0) {
  const o = [], n = Math.max(1, Math.floor(L / JAN.por)), cw = L / n, fm = Math.floor(HT / JAN.pe + .15), S = semente(SB, i); if (L <= 2.2) return o;
  for (let fl = 0; fl < fm; fl++) for (let ci = 0; ci < n; ci++) {
    if (!fl && ci < 11 && mk >> ci & 1) continue; const id = S * 131 + ci * 17 + fl * 1009, k = hash2(id, 1), cx = (ci + .5) * cw; if (tipo === 8 && fl && temSacada(S, n, ci)) { o.push({ x: cx, y: fl * JAN.pe + 1.09, w: Math.min(cw * .4, 1.05), h: 1.07, fl, ci, id, sac: 1 }); continue; }
    if (k <= .1 && n > 1) continue; const wc = k > .86; o.push({ x: cx, y: fl * JAN.pe + 1.55 + (wc ? .28 : 0), w: wc ? .35 : Math.min(cw * .4, .62 + .4 * hash2(SB, 4)), h: wc ? .3 : .6, fl, ci, id, wc, fech: hash2(id, 3) < .2 });
  } return o;
}
// quais janelas do térreo somem por causa de portas e garagens
export function mascara(L, vaos, SB) { const n = Math.max(1, Math.floor(L / JAN.por)), cw = L / n, b = Math.min(cw * .4, .62 + .4 * hash2(SB, 4)) + .16; let m = 0; for (let ci = 0; ci < Math.min(n, 11); ci++) { const x = (ci + .5) * cw; if (vaos.some(v => v.x1 > x - b && v.x0 < x + b)) m |= 1 << ci; } return m; }

// ---------- letreiros ----------
// nome, linha de baixo, estilo (0 caixa de luz, 1 letra em relevo), fundo, letra, fonte, ícone, interior (0 prateleiras, 1 roupas, 2 balcão, 3 escritório)
const L_ = [
  ['Padaria da Oma', 'pão • cuca • café passado', 0, '#5a2d16', '#ffe9c2', 4, 'pao', 2], ['MERCADO ZÉ DA CUCA', 'aberto de domingo a domingo', 0, '#b3261e', '#ffffff', 0, 'cesto', 0], ['Açougue Boi Bravo', 'carnes e embutidos', 0, '#f1ece2', '#a31712', 1, 'boi', 2], ['BAR DO ALEMÃO', 'chopp gelado', 1, '#1f2a24', '#e8c468', 1, 'caneca', 2],
  ['FARMÁCIA SARA LOGO', 'medicamentos e perfumaria', 0, '#f6f7f5', '#0b7a3b', 3, 'cruz', 0], ['LOTÉRICA PÉ QUENTE', 'jogos • contas • recargas', 0, '#0d5c9e', '#ffd84a', 0, 'trevo', 3], ['Barbearia Navalha', 'desde 1987', 1, '#17191c', '#e9e4d8', 6, 'poste', 2], ['Pizzaria do Nono', 'forno a lenha', 0, '#1d5a34', '#fff4dc', 4, 'pizza', 2],
  ['AGROPECUÁRIA VACA FELIZ', 'rações • sementes • ferramentas', 0, '#e9b81c', '#16401f', 2, 'folha', 0], ['AUTO PEÇAS CAPOTEI', 'nacionais e importados', 0, '#20242a', '#f2a01d', 2, 'roda', 0], ['Sorveteria Geladão', '32 sabores', 0, '#f3d3dc', '#a02358', 4, 'sorvete', 2], ['ÓTICA OLHO VIVO', 'exame • armações • lentes', 1, '#e8e9e7', '#1d3557', 3, 'oculos', 3],
  ['TUDO POR 10', 'utilidades • presentes • brinquedos', 0, '#ffd21f', '#c4161c', 0, '', 0], ['Confecções da Tia', 'moda feminina e infantil', 1, '#efe7dc', '#6b3b4c', 6, '', 1], ['MÓVEIS TORA', 'madeira maciça sob medida', 1, '#4a2f1d', '#f0d9b0', 1, 'folha', 3], ['BANCO DO COLONO', 'cooperativa de crédito', 1, '#0f5132', '#ffffff', 3, 'folha', 3],
  ['Choperia Ein Prosit', 'comida alemã', 1, '#2b2320', '#e4b04a', 6, 'caneca', 2], ['PET SHOP BICHO SOLTO', 'banho e tosa • rações', 0, '#1b8a8f', '#ffffff', 3, 'pata', 0], ['MECÂNICA GAMBIARRA', 'freios • suspensão • injeção', 0, '#d9d9d5', '#1b1d20', 2, 'roda', 0], ['Papelaria Riscadinho', 'escolar • xerox • presentes', 0, '#ffffff', '#0d5c9e', 3, 'lapis', 0],
  ['LANCHES X-MONSTRO', 'xis no prato e no pão', 0, '#c2410c', '#fff2d6', 0, '', 2], ['ACADEMIA FRANGO NUNCA', 'musculação • funcional', 1, '#16181b', '#a3e635', 2, 'peso', 3], ['IMOBILIÁRIA LOTE BOM', 'venda • locação • CRECI 0000', 1, '#f2f2f0', '#12355b', 7, 'casa', 3], ['Floricultura da Vó', 'flores • arranjos • coroas', 0, '#e9f0e2', '#3c6b2f', 4, 'folha', 0],
  ['Café Colonial Serra Abaixo', 'cuca • linguiça • nata', 1, '#6b4a2c', '#fbeed0', 6, 'caneca', 2], ['BORRACHARIA FURÔ', '24 horas', 0, '#f4c20d', '#111111', 2, 'roda', 0], ['CELULAR & CIA', 'conserto na hora', 0, '#5b21b6', '#ffffff', 7, '', 3], ['MATERIAIS TIJOLÃO', 'do alicerce ao telhado', 0, '#a63d17', '#ffffff', 0, 'casa', 0],
  ['Calçados Pisa Firme', 'couro legítimo', 1, '#d9cbb5', '#4a2a16', 1, '', 1], ['ELETRO CHOQUE', 'instalações e material elétrico', 0, '#0b3a6e', '#ffe14a', 2, 'raio', 0], ['Restaurante Kilo Bom', 'buffet livre e por quilo', 0, '#7f1d1d', '#fff1cf', 1, '', 2], ['ADVOCACIA & PEPINOS', 'cível • trabalhista', 1, '#dcdad3', '#2d2a26', 6, '', 3],
  ['Salão da Neide', 'cabelo • unha • fofoca', 1, '#f0d7dd', '#7a1f4a', 4, '', 3], ['VIDRAÇARIA BOA VISTA', 'box • espelhos • sacadas', 0, '#e6f1f4', '#0f5f78', 7, '', 0], ['Sapataria do Tio Bento', 'consertos em geral', 0, '#3b2a1e', '#f3dcae', 1, '', 0], ['CASA DAS LINHAS', 'aviamentos • tecidos', 0, '#ffffff', '#9d174d', 6, '', 1],
  ['GELA GOELA', 'distribuidora de bebidas', 0, '#0a4da2', '#ffffff', 0, 'caneca', 0], ['Estofaria Sofá Velho', 'reforma de estofados', 0, '#ede6d6', '#51361f', 3, '', 1], ['VERDURÃO DO VALE', 'direto da roça', 0, '#2f7d32', '#ffffff', 0, 'folha', 0], ['Bicicletaria Pedal Torto', 'venda e conserto', 1, '#eceae4', '#b3261e', 3, 'roda', 0],
];
export const INDUSTRIAS = ['COPÃO PLÁSTICOS', 'EMBALA TUDO S.A.', 'PLASTVALE DO SUL', 'MADEIREIRA TORA', 'DESCARTÁVEIS LUDGERO', 'SACOLÃO IND.', 'METAL VALE', 'RAÇÕES BOM COCHO'];
const BAND = { 'Padaria da Oma': 17, 'MERCADO ZÉ DA CUCA': 31, 'Açougue Boi Bravo': 28, 'BAR DO ALEMÃO': 20, 'FARMÁCIA SARA LOGO': 18, 'LOTÉRICA PÉ QUENTE': 29, 'Barbearia Navalha': 30, 'Pizzaria do Nono': 25, 'Sorveteria Geladão': 24, 'ÓTICA OLHO VIVO': 21, 'Choperia Ein Prosit': 20, 'PET SHOP BICHO SOLTO': 19, 'IMOBILIÁRIA LOTE BOM': 26, 'Floricultura da Vó': 23, 'Café Colonial Serra Abaixo': 16, 'BORRACHARIA FURÔ': 22, 'ELETRO CHOQUE': 27, 'VERDURÃO DO VALE': 31 }; // placa de bandeira que combina com a loja
export const LETREIROS = L_.map(l => ({ nome: l[0], relevo: l[2], fundo: parseInt(l[3].slice(1), 16), letra: parseInt(l[4].slice(1), 16), dentro: l[7], band: BAND[l[0]] }));
const FONTES = ['"Arial Black","Inter Display Black","DejaVu Sans",sans-serif', 'Georgia,"DejaVu Serif",serif', 'Impact,"Arial Narrow","Carlito",sans-serif', '"Trebuchet MS","DejaVu Sans",sans-serif', '"Brush Script MT","Segoe Script","Caladea",cursive', '"Courier New",monospace', '"Palatino Linotype","Bitstream Charter",Georgia,serif', 'Verdana,"DejaVu Sans",sans-serif'];
function icone(g, k, x, y, s) { // desenhos simples de traço grosso
  const c = (a, b, r) => { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); }, r = (a, b, w, h) => g.fillRect(x + a * s, y + b * s, w * s, h * s), ln = (...p) => { g.lineWidth = s * .1; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); g.stroke(); }, ar = (a, b, q, w = .1) => { g.lineWidth = s * w; g.beginPath(); g.arc(x + a * s, y + b * s, q * s, 0, 7); g.stroke(); };
  if (k === 'cruz') { r(-.13, -.42, .26, .84); r(-.42, -.13, .84, .26); } else if (k === 'caneca') { r(-.3, -.25, .45, .62); ar(.2, .05, .17, .08); c(-.22, -.27, .13); c(-.06, -.32, .15); c(.1, -.27, .12); } else if (k === 'pata') { c(0, .16, .22); c(-.28, -.05, .1); c(-.1, -.25, .11); c(.12, -.25, .11); c(.3, -.05, .1); } else if (k === 'roda') { ar(0, 0, .34, .14); c(0, 0, .1); for (let i = 0; i < 5; i++) ln([0, 0], [Math.cos(i * 1.257) * .32, Math.sin(i * 1.257) * .32]); }
  else if (k === 'folha') { g.beginPath(); g.ellipse(x, y, s * .2, s * .42, .6, 0, 7); g.fill(); ln([-.3, .42], [.1, -.1]); } else if (k === 'oculos') { ar(-.22, 0, .17, .08); ar(.22, 0, .17, .08); ln([-.06, -.04], [.06, -.04]); } else if (k === 'casa') { g.beginPath(); g.moveTo(x - .42 * s, y); g.lineTo(x, y - .4 * s); g.lineTo(x + .42 * s, y); g.fill(); r(-.28, 0, .56, .36); } else if (k === 'pao') { g.beginPath(); g.ellipse(x, y, s * .44, s * .24, -.3, 0, 7); g.fill(); }
  else if (k === 'boi') { c(0, .08, .24); ar(-.24, -.26, .16, .08); ar(.24, -.26, .16, .08); } else if (k === 'raio') { g.beginPath(); [[.1, -.45], [-.25, .08], [0, .08], [-.1, .45], [.27, -.1], [.02, -.1]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s)); g.fill(); } else if (k === 'peso') { r(-.3, -.05, .6, .1); r(-.4, -.25, .13, .5); r(.27, -.25, .13, .5); } else if (k === 'cesto') { ln([-.4, -.25], [-.25, -.25], [-.12, .15], [.28, .15], [.38, -.15], [-.2, -.15]); c(-.08, .32, .07); c(.22, .32, .07); }
  else if (k === 'trevo') { c(-.15, -.15, .17); c(.15, -.15, .17); c(-.15, .13, .17); c(.15, .13, .17); } else if (k === 'sorvete') { c(0, -.15, .24); g.beginPath(); g.moveTo(x - .2 * s, y); g.lineTo(x + .2 * s, y); g.lineTo(x, y + .48 * s); g.fill(); } else if (k === 'pizza') { g.beginPath(); g.moveTo(x - .38 * s, y - .25 * s); g.quadraticCurveTo(x, y - .5 * s, x + .38 * s, y - .25 * s); g.lineTo(x, y + .45 * s); g.fill(); } else if (k === 'poste') { r(-.12, -.4, .24, .8); } else if (k === 'lapis') { ln([-.3, .3], [.3, -.3]); c(-.33, .33, .07); }
  else c(0, 0, .25);
}
export const AT = { w: 2048, h: 4096, cw: 1024, ch: 160 };
// atlas: 48 faixas de 1024x160, depois quadradinhos de 128. O alfa guarda o contorno das letras, usado no relevo
export function atlas() {
  const mk = () => { const c = document.createElement('canvas'); c.width = AT.w; c.height = AT.h; return c.getContext('2d', { willReadFrequently: true }); }, A = mk(), B = mk(); A.fillStyle = '#ddd'; A.fillRect(0, 0, AT.w, AT.h); B.fillStyle = '#000'; B.fillRect(0, 0, AT.w, AT.h); B.fillStyle = B.strokeStyle = '#fff';
  const faixa = (i, l) => {
    const [nome, sub, est, fundo, letra, f, ic] = l, x = (i % 2) * AT.cw, y = Math.floor(i / 2) * AT.ch, W = AT.cw, Hh = AT.ch; A.fillStyle = fundo; A.fillRect(x, y, W, Hh);
    if (!est) { A.globalAlpha = .13; A.fillStyle = letra; const v = i % 4; if (v === 0) { A.beginPath(); A.moveTo(x + W, y); A.lineTo(x + W, y + Hh); A.lineTo(x + W - 260, y + Hh); A.lineTo(x + W - 170, y); A.fill(); } else if (v === 1) A.fillRect(x, y + Hh - 34, W, 34); else if (v === 2) { A.beginPath(); A.arc(x + 80, y + 80, 150, 0, 7); A.save(); A.clip(); A.fillRect(x, y, 240, Hh); A.restore(); } else { A.fillRect(x + 10, y + 10, W - 20, 6); A.fillRect(x + 10, y + Hh - 16, W - 20, 6); } A.globalAlpha = 1; }
    for (const g of [A, B]) { g.save(); g.beginPath(); g.rect(x, y, W, Hh); g.clip(); if (g === A) g.fillStyle = g.strokeStyle = letra; g.textBaseline = 'middle'; g.textAlign = 'left'; const x0 = ic ? 170 : 40, larg = W - x0 - 40; let t = est ? 104 : 94; const it = f === 4 ? 'italic ' : ''; do g.font = `${it}bold ${t}px ${FONTES[f]}`; while (g.measureText(nome).width > larg * 1.12 && (t -= 3) > 30); const w = g.measureText(nome).width, k = Math.min(1, larg / w), off = Math.max(0, (larg - w * k) / 2) * (ic ? .55 : 1);
      if (ic) icone(g, ic, x + 95 + off * .5, y + Hh / 2, 120); g.save(); g.translate(x + x0 + off, y + (est ? .49 : .43) * Hh); g.scale(k, 1); g.fillText(nome, 0, 0); g.restore(); if (!est) { g.font = `28px ${FONTES[3]}`; g.fillText(sub, x + x0 + off + 4, y + Hh * .83, larg); } g.restore(); }
  };
  L_.forEach((l, i) => faixa(i, l)); INDUSTRIAS.forEach((n, i) => faixa(L_.length + i, [n, '', 1, i % 2 ? '#0c4a86' : '#e9eae8', i % 2 ? '#ffffff' : '#0c3f74', [2, 0, 7][i % 3], ['', 'folha', 'roda'][i % 3]]));
  // quadradinhos: 0-9 números, 10 placa ABERTO, 11 fechado, 12 aluga, 13 vende, 14 interfone, 15 campainha/relógio, 16-31 placas de bandeira
  const quadr = (i, f) => { const x = (i % 16) * 128, y = 3840 + Math.floor(i / 16) * 128; for (const g of [A, B]) { g.save(); g.beginPath(); g.rect(x, y, 128, 128); g.clip(); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle'; f(g, g === A); g.restore(); } };
  for (let i = 0; i < 10; i++) quadr(i, (g, a) => { if (a) { g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128); } g.fillStyle = '#fff'; g.font = `bold 128px ${FONTES[i > 99 ? 0 : 3]}`; g.fillText(i, 64, 70); });
  const plaquinha = (i, t1, t2, b, c) => quadr(i, (g, a) => { if (a) { g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillStyle = c; } g.font = `bold ${t1.length > 6 ? 23 : 27}px ${FONTES[3]}`; g.fillText(t1, 64, t2 ? 48 : 64, 118); g.font = `16px ${FONTES[3]}`; t2 && g.fillText(t2, 64, 84, 118); });
  plaquinha(10, 'ABERTO', 'pode entrar', '#0b6b3a', '#fff'); plaquinha(11, 'FECHADO', 'já volto', '#a31712', '#fff'); plaquinha(12, 'ALUGA-SE', 'tratar aqui', '#ffd21f', '#111'); plaquinha(13, 'VENDE-SE', 'direto c/ dono', '#ffffff', '#b3261e');
  quadr(14, (g, a) => { if (a) { g.fillStyle = '#c9ccce'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#23272b'; g.fillRect(24, 14, 80, 34); g.fillStyle = '#6d7378'; for (let k = 0; k < 9; k++) g.fillRect(30 + (k % 3) * 25, 58 + Math.floor(k / 3) * 20, 18, 14); } }); quadr(15, (g, a) => { if (a) { g.fillStyle = '#b9bdbf'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1d2226'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.fillStyle = '#e8e8e2'; g.fillRect(34, 48, 60, 22); g.fillStyle = '#111'; g.font = 'bold 18px monospace'; g.fillText('04817', 64, 60); } });
  [['CAFÉ', '#5a2d16', '#ffe9c2', 'caneca'], ['PÃO QUENTE', '#8a3b12', '#fff0cf', 'pao'], ['FARMÁCIA', '#ffffff', '#0b7a3b', 'cruz'], ['PET', '#1b8a8f', '#fff', 'pata'], ['CHOPP', '#1f2a24', '#e8c468', 'caneca'], ['ÓTICA', '#1d3557', '#fff', 'oculos'], ['PNEUS', '#111', '#f4c20d', 'roda'], ['FLORES', '#e9f0e2', '#3c6b2f', 'folha'], ['SORVETE', '#f3d3dc', '#a02358', 'sorvete'], ['PIZZA', '#1d5a34', '#fff4dc', 'pizza'], ['IMÓVEIS', '#12355b', '#fff', 'casa'], ['ELÉTRICA', '#0b3a6e', '#ffe14a', 'raio'], ['AÇOUGUE', '#f1ece2', '#a31712', 'boi'], ['LOTÉRICA', '#0d5c9e', '#ffd84a', 'trevo'], ['BARBEIRO', '#17191c', '#e9e4d8', 'poste'], ['MERCADO', '#b3261e', '#fff', 'cesto']].forEach(([t, b, c, ic], i) => quadr(16 + i, (g, a) => { if (a) { g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillStyle = g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(6, 6, 116, 116); } icone(g, ic, 64, 52, 74); g.font = `bold 20px ${FONTES[3]}`; g.fillText(t, 64, 106, 108); }));
  const a = A.getImageData(0, 0, AT.w, AT.h).data, b = B.getImageData(0, 0, AT.w, AT.h).data, d = new Uint8Array(a.buffer); for (let i = 3; i < d.length; i += 4) d[i] = b[i - 1]; return dataTex(d, AT.w, AT.h, { srgb: 1, clamp: 1 });
}
const uvFaixa = i => { const u = (i % 2) / 2, v = Math.floor(i / 2) * AT.ch / AT.h, a = AT.ch / AT.h; return [u + .001, v + a - .0006, u + .499, v + a - .0006, u + .499, v + .0006, u + .001, v + .0006]; };
const uvQuad = i => { const u = (i % 16) / 16, v = (3840 + Math.floor(i / 16) * 128) / AT.h, a = 1 / 16, b = 128 / AT.h; return [u + .0008, v + b - .0004, u + a - .0008, v + b - .0004, u + a - .0008, v + .0004, u + .0008, v + .0004]; };
export const plaquinha = (G, i, x0, x1, y0, y1, z) => { G.par = [20, 3, x1 - x0, y1 - y0]; G.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], uvQuad(i)); };
// letreiro na parede, no referencial da fachada. Devolve a altura
export function letreiro(G, i, xc, w, y, z, rel) {
  const h = w * AT.ch / AT.cw, x0 = xc - w / 2, x1 = xc + w / 2, esp = rel ? .1 : .2; G.par = [20, rel ? 1 : 0, w, h]; G.quad([x0, y, z + esp], [x1, y, z + esp], [x1, y + h, z + esp], [x0, y + h, z + esp], uvFaixa(i)); cor(G, 27, rel ? (LETREIROS[i]?.fundo ?? 0xb9bdc0) : 0xa9adb0); bl(G, x0, x1, y, y + h, z, z + esp, 30); return h;
}
// número da casa em algarismos soltos ou plaquinha esmaltada
export function numero(G, n, x, y, z, est) { const t = String(n), h = est || t.length < 3 ? .13 : .11, w = h * .62; if (est) { cor(G, 24, 0x123a6b); bl(G, x - t.length * w / 2 - .03, x + t.length * w / 2 + .03, y - .03, y + h + .03, z, z + .012); z += .013; } cor(G, 20, est ? 0xf5f5f0 : 0x2a2a2c, 2, w, h); [...t].forEach((c, i) => { const x0 = x + (i - t.length / 2) * w; const m = (h - w) / 2; G.quad([x0 - m, y, z + .004], [x0 + w + m, y, z + .004], [x0 + w + m, y + h, z + .004], [x0 - m, y + h, z + .004], uvQuad(+c)); }); }

// ---------- peças ----------
// porta de casa: v = vão {x0,x1,y0,y1,d}, folha recuada d metros
export function portaCasa(A, B, v, s, corP, moldura) {
  const r = rng(s), { x0, x1, y1, d } = v, est = v.est, z = -d + .005, w = x1 - x0; cor(A, moldura ? 4 : 13, moldura || corP); // alizar por fora do vão
  if (moldura) { const m = .11, t = .05; bl(A, x0 - m, x0, 0, y1 + m, 0, t); bl(A, x1, x1 + m, 0, y1 + m, 0, t); bl(A, x0 - m - .04, x1 + m + .04, y1, y1 + m + .03, 0, t + .03); }
  cor(B, 13, corP.map ? corP.map(c => c * .8) : corP); quadro(B, x0, x1, 0, y1, .055, z, z + .07, false); const a = x0 + .07, b = x1 - .07, h = y1 - .06;
  const painel = (p, q, y, Y) => { cor(B, 26, corP, 1); quadro(B, p, q, y, Y, .035, z, z + .028); bl(B, p + .06, q - .06, y + .06, Y - .06, z, z + .018); };
  if (est === 0) { const m = (a + b) / 2; painel(a + .03, m - .02, .12, .72); painel(m + .02, b - .03, .12, .72); painel(a + .03, m - .02, .82, 1.5); painel(m + .02, b - .03, .82, 1.5); painel(a + .03, b - .03, 1.6, h - .06); }
  else if (est === 1) { cor(B, 13, corP); for (let x = a; x < b - .02; x += .102) bl(B, x + .004, Math.min(b, x + .098), .03, h, z, z + .022, 31); cor(B, 14, 0x2c363c); bl(B, a + .12, a + .28, .35, h - .3, z, z + .03); cor(B, 27, 0x9a9da0); quadro(B, a + .1, a + .3, .33, h - .28, .02, z, z + .038); }
  else if (est === 2) { cor(B, 27, 0xd6d7d4); quadro(B, a, b, .02, h, .07, z, z + .035); bl(B, a + .07, b - .07, .95, 1.03, z, z + .035); cor(B, 14, 0x55666c); bl(B, a + .07, b - .07, 1.03, h - .07, z, z + .012); cor(B, 27, 0xd6d7d4); for (let y = .12; y < .94; y += .1) bl(B, a + .07, b - .07, y, y + .085, z, z + .02); }
  else { painel(a + .03, b - .03, .12, .85); const y = .95, Y = h - .1; cor(B, 14, 0x46545a); bl(B, a + .1, b - .1, y, Y, z, z + .01); cor(B, 13, corP); quadro(B, a + .07, b - .07, y, Y, .04, z, z + .035); bl(B, a + .1, b - .1, (y + Y) / 2 - .015, (y + Y) / 2 + .015, z, z + .03); bl(B, (a + b) / 2 - .015, (a + b) / 2 + .015, y, Y, z, z + .03); }
  // maçaneta, espelho e olho mágico
  const mx = v.dir ? a + .07 : b - .07, sg = v.dir ? 1 : -1; cor(B, 22, est === 0 ? 0xb08d4a : 0xb4b7b9); bl(B, mx - .022, mx + .022, .93, 1.15, z, z + .035); tubo(B, [mx, 1.06, z + .03], [mx, 1.06, z + .085], .011, 6); tubo(B, [mx, 1.06, z + .08], [mx + sg * .12, 1.06, z + .08], .01, 6, true); B.cyl([mx, .97, z + .03], [mx, .97, z + .04], .012, .012, 8); if (est < 2) B.cyl([(a + b) / 2, 1.55, z + .01], [(a + b) / 2, 1.55, z + .035], .014, .014, 8);
  // soleira de granito e capacho
  cor(A, 28, 0x8b8782); bl(A, x0 - .03, x1 + .03, -.02, .025, -d, .05); if (r() < .6) { cor(B, 19, pick(r, [0x4a3a2c, 0x3a3f45, 0x6b4a2a]), 0); bl(B, x0 + .1, x1 - .1, .01, .035, .08, .5); }
}
// arandela ao lado da porta
export function arandela(A, B, x, y, est) { cor(A, 27, 0x26282a); if (est) { bl(A, x - .05, x + .05, y - .11, y + .11, 0, .09); cor(B, 23, 0xb89468); for (const s of [-1, 1]) B.quad([x - .035, y + s * .112, .02], [x + .035, y + s * .112, .02], [x + .035, y + s * .112, .08], [x - .035, y + s * .112, .08]); B.quad([x - .035, y - .112, .08], [x + .035, y - .112, .08], [x + .035, y - .112, .02], [x - .035, y - .112, .02]); } else { bl(A, x - .04, x + .04, y - .04, y + .12, 0, .02); tubo(A, [x, y + .08, 0], [x, y + .1, .13], .009, 5); A.cyl([x, y + .06, .13], [x, y + .11, .13], .07, .015, 8); cor(B, 23, 0xb89468); B.cyl([x, y - .08, .13], [x, y + .06, .13], .035, .055, 8); } }
// janela: peitoril, moldura, grade ou veneziana sobre a janela do shader
export function janela(A, B, j, o) {
  const { x, y, w, h } = j, x0 = x - w, x1 = x + w, y0 = y - h, y1 = y + h;
  if (!j.sac) { cor(A, o.pedra ? 28 : 4, o.pedra ? 0x9b958c : 0xdcd8ce); const Z = o.pedra ? .06 : .09; bl(A, x0 - .07, x1 + .07, y0 - .06, y0, -.02, Z); }
  if (o.moldura) { const m = .1, t = .035; cor(A, 4, o.moldura); bl(A, x0 - m, x0, y0, y1 + m, 0, t, 31); bl(A, x1, x1 + m, y0, y1 + m, 0, t, 31); bl(A, x0 - m - (o.pinga ? .05 : 0), x1 + m + (o.pinga ? .05 : 0), y1, y1 + m, 0, t + (o.pinga ? .045 : 0), 31); }
  else { cor(B, 27, o.caix); quadro(B, x0 - .012, x1 + .012, y0, y1 + .012, .03, -.05, .012); }
  if (o.venez && !j.wc && !j.sac) { for (const s of [-1, 1]) { const v = Math.min(w, .62, (s < 0 ? o.esq : o.dir) - .07); if (v < .28) continue; const a = s < 0 ? x0 - v - .05 : x1 + .05, b = a + v; cor(A, 13, o.venez); quadro(A, a, b, y0, y1, .055, .015, .055); cor(B, 26, o.venez, 0, v, h * 2); B.quad([a + .05, y0 + .05, .035], [b - .05, y0 + .05, .035], [b - .05, y1 - .05, .035], [a + .05, y1 - .05, .035]); } }
  if (o.grade && !j.sac) { cor(A, 27, o.grade); cor(B, 27, o.grade); const a = x0 + .02, b = x1 - .02, Z = .045, n = Math.max(2, Math.round((b - a) / .125)); for (const Y of [y0 + .08, y1 - .08]) bl(A, a - .04, b + .04, Y - .01, Y + .01, Z - .006, Z + .006, 59); if (h > .4) bl(A, a - .04, b + .04, y - .01, y + .01, Z - .006, Z + .006, 59); for (let i = 0; i <= n; i++) { const X = a + (b - a) * i / n; bl(B, X - .006, X + .006, y0 + .02, y1 - .02, Z - .006, Z + .006, 39); if (o.lanca && i % 2 && h > .4) { B.torus(X + (b - a) / n / 2, y, Z + .006, .045, .006, 'z', 8, 4); } } }
}
// condensadora de split com suporte, tubulação e dreno
export function split(A, B, x, y, x2, yf) {
  cor(A, 24, 0xe9e8e2); bl(A, x - .4, x + .4, y, y + .54, .1, .38, 63); cor(B, 27, 0x3a3e41); B.cyl([x - .1, y + .27, .375], [x - .1, y + .27, .386], .225, .225, 18); cor(B, 24, 0xd9d8d2); for (const R of [.07, .13, .19]) B.torus(x - .1, y + .27, .39, R, .006, 'z', 16, 4); for (let i = 0; i < 4; i++) { const a = i * .785; tubo(B, [x - .1 - Math.cos(a) * .22, y + .27 - Math.sin(a) * .22, .392], [x - .1 + Math.cos(a) * .22, y + .27 + Math.sin(a) * .22, .392], .005, 4); } for (let i = 0; i < 6; i++) bl(B, x + .2, x + .36, y + .12 + i * .055, y + .135 + i * .055, .38, .386);
  cor(A, 27, 0xc4c6c6); for (const s of [-.28, .28]) { bl(A, x + s - .018, x + s + .018, y - .035, y, 0, .4); A.quad([x + s, y - .3, .01], [x + s, y - .035, .34], [x + s, y - .035, .3], [x + s, y - .3, .0]); A.quad([x + s, y - .3, .0], [x + s, y - .035, .3], [x + s, y - .035, .34], [x + s, y - .3, .01]); }
  cor(A, 24, 0xdedcd4); bl(A, x + .4, x2 + .035, y + .1, y + .16, .02, .09); bl(A, x2 - .035, x2 + .035, yf, y + .16, 0, .055);
}
// tubo de queda com joelhos, abraçadeiras e curva no pé
export function tuboQueda(A, x, yt, zt, yb, z = .06, c = 0xd9d7d0) { const R = .042; cor(A, 24, c); if (zt > .15) { tubo(A, [x, yt, zt], [x, yt - .1, zt], R, 7); tubo(A, [x, yt - .1, zt], [x, yt - .1 - (zt - z) * .6, z], R, 7); yt -= .1 + (zt - z) * .6; } tubo(A, [x, yb + .12, z], [x, yt, z], R, 7); tubo(A, [x, yb + .14, z], [x, yb + .02, z + .16], R * 1.05, 7, true); cor(A, 27, 0x8f9294); for (let y = yb + .7; y < yt; y += 1.5) A.cyl([x, y, z], [x, y + .035, z], R + .008, R + .008, 7, false); }
// calha meia-cana ao longo do beiral
export function calha(A, x0, x1, y, z, c = 0xc9cbca) { cor(A, 27, c); bl(A, x0, x1, y - .1, y - .02, z, z + .1); bl(A, x0, x1, y - .024, y, z + .085, z + .112, 27); }
// pontas das telhas capa-e-canal vistas da rua
export function bicoTelha(A, x0, x1, y, z, inc, c, s) { cor(A, 10, c, s); const P = .21, n = Math.round((x1 - x0) / P), L = .3; for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n, R = .075; let a = null; for (let k = 0; k <= 3; k++) { const t = k / 3 * Math.PI, q = [x - Math.cos(t) * R, y + .012 + Math.sin(t) * .062, z + .05], b = [q[0], q[1] + L * inc, z + .05 - L]; if (a) { A.quad(a[0], q, b, a[1], [0, 0, .07, 0, .07, .3, 0, .3]); A.tri(q, a[0], [x, y - .01, z + .045]); } a = [q, b]; } } }
export const cumeeira = (A, a, b, c, s) => { cor(A, 10, c, s); const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L / .42)), f = t => a.map((v, i) => v + (b[i] - v) * t); for (let i = 0; i < n; i++) A.cyl(f(i / n), f(Math.min(1, (i + 1.12) / n)), .125, .1, 7, false); };
// padrão de energia: caixa, visor, eletroduto e bengala
export function medidor(A, B, x, y, yt) { cor(A, 27, 0xb7babb); bl(A, x - .19, x + .19, y, y + .52, 0, .13); cor(B, 27, 0x8b8f91); quadro(B, x - .175, x + .175, y + .015, y + .505, .015, .13, .137); plaquinha(B, 15, x - .1, x + .1, y + .23, y + .43, .1325); cor(A, 24, 0x55585a); if (yt > y + .6) { tubo(A, [x, y + .5, .05], [x, yt, .05], .024, 6); tubo(A, [x, yt, .05], [x, yt + .07, .16], .024, 6); tubo(A, [x, yt + .07, .16], [x, yt - .05, .22], .024, 6, true); } }
export function interfone(B, x, y, z) { cor(B, 24, 0x8c9092); bl(B, x - .05, x + .05, y, y + .16, z, z + .025); plaquinha(B, 14, x - .043, x + .043, y + .012, y + .148, z + .027); }
export function correio(A, B, x, y, z, c = 0x3d4246) { cor(A, 27, c); bl(A, x - .15, x + .15, y, y + .24, z, z + .09); cor(B, 24, 0x0c0d0e); bl(B, x - .11, x + .11, y + .16, y + .185, z + .09, z + .092); cor(B, 27, 0xb0b3b5); bl(B, x - .13, x + .13, y + .188, y + .2, z + .09, z + .11); }
// antena parabólica e espinha de peixe, em coordenadas do mundo
export function antena(A, x, y, z, a) { cor(A, 22, 0x9a9a9a); tubo(A, [x, y - .3, z], [x, y + 1.8, z], .018, 5); const c = Math.cos(a), s = Math.sin(a); tubo(A, [x - c * .6, y + 1.6, z - s * .6], [x + c * .6, y + 1.62, z + s * .6], .01, 4); for (let i = 0; i < 8; i++) { const t = -.55 + i * .155, l = .42 - i * .032; tubo(A, [x + c * t - s * l, y + 1.61, z + s * t + c * l], [x + c * t + s * l, y + 1.61, z + s * t - c * l], .006, 4); } }
export function parabolica(A, x, y, z, a, R = .42) { const m = A.m; A.m = new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z); cor(A, 27, 0xb9bcbd); tubo(A, [0, -.5, -.12], [0, .1, -.12], .025, 6); cor(A, 24, 0xd5d5d0); const n = 14, P = (r, t) => [Math.cos(t) * r * R, .25 + Math.sin(t) * r * R * .95 + (r * r) * .02, -.1 + r * r * .13 - Math.sin(t) * r * R * .35]; for (let i = 0; i < n; i++) { const t = i / n * 6.2832, u = (i + 1) / n * 6.2832; for (const [p, q] of [[0, .55], [.55, 1]]) { A.quad(P(p, t), P(q, t), P(q, u), P(p, u)); A.quad(P(p, u), P(q, u), P(q, t), P(p, t)); } } cor(A, 27, 0x8b8f91); tubo(A, P(1, -1.57), [0, .33, .3], .009, 5); bl(A, -.035, .035, .28, .38, .26, .36, 63); A.m = m; }
// caixa-d'água de polietileno
export function caixaAgua(G, x, y, z, k = 1) { cor(G, 24, 0x2f6fb0); const R = .66 * k; G.cyl([x, y, z], [x, y + .9 * k, z], R * .86, R, 14, false); G.cyl([x, y + .9 * k, z], [x, y + .96 * k, z], R * 1.07, R * 1.07, 14); G.cyl([x, y + .96 * k, z], [x, y + 1.12 * k, z], R * 1.03, R * .35, 14); }

// ---------- comércio ----------
// moldura de alumínio com montantes, porta, puxador, peitoril; v = vão {x0,x1,y1,d,fech,porta}
export function vitrine(A, B, v, o) {
  const { x0, x1, y1, d } = v, z = -d, w = x1 - x0, C = o.alu; cor(A, 28, o.soleira); bl(A, x0, x1, -.03, .03, z - .02, .04);
  if (v.fech) { // porta de enrolar abaixada: guias, soleira de borracha, puxador e cadeado
    cor(A, 27, 0x8e9294); bl(A, x0, x0 + .06, 0, y1, z, z + .08); bl(A, x1 - .06, x1, 0, y1, z, z + .08); bl(A, x0, x1, y1 - .28, y1, z, z + .24); cor(B, 27, 0x5f6366); bl(B, x0 + .06, x1 - .06, .03, .12, z, z + .045); bl(B, (x0 + x1) / 2 - .02, (x0 + x1) / 2 + .02, .12, .3, z, z + .05); cor(B, 22, 0xc9a24a); bl(B, (x0 + x1) / 2 - .035, (x0 + x1) / 2 + .035, .05, .11, z + .045, z + .07); return;
  }
  const e = .05, t = .06, H0 = y1; cor(A, 27, C); quadro(A, x0, x1, .03, H0, e, z, z + t); const band = Math.min(2.12, H0 - .3); bl(A, x0 + e, x1 - e, band, band + .045, z, z + t); // bandeira
  const pw = Math.min(1.7, w * .55), p0 = v.porta === 0 ? x0 + e : v.porta === 1 ? (x0 + x1 - pw) / 2 : x1 - e - pw, p1 = p0 + pw, base = o.mureta; const mont = X => bl(A, X - .02, X + .02, .03, H0 - e, z, z + t);
  if (p0 > x0 + .2) { mont(p0); for (let n = Math.round((p0 - x0) / 1.5), i = 1; i < n; i++) mont(x0 + (p0 - x0) * i / n); if (base) { cor(A, base === 2 ? 28 : 27, base === 2 ? o.soleira : C); bl(A, x0 + e, p0, .03, .42, z, z + .04); bl(A, x0 + e, p0, .42, .46, z, z + .09); cor(A, 27, C); } }
  if (p1 < x1 - .2) { mont(p1); for (let n = Math.round((x1 - p1) / 1.5), i = 1; i < n; i++) mont(p1 + (x1 - p1) * i / n); if (base) { cor(A, base === 2 ? 28 : 27, base === 2 ? o.soleira : C); bl(A, p1, x1 - e, .03, .42, z, z + .04); bl(A, p1, x1 - e, .42, .46, z, z + .09); cor(A, 27, C); } }
  // porta de duas folhas de correr/abrir com puxador tubular
  const pm = (p0 + p1) / 2; for (const [a, b] of [[p0 + .025, pm - .006], [pm + .006, p1 - .025]]) { cor(B, 27, C); quadro(B, a, b, .04, band - .01, .055, z, z + .045); bl(B, a + .055, b - .055, .1, .24, z, z + .04); } cor(A, 22, 0xc7cacc); for (const s of [-1, 1]) { const X = pm + s * .085; tubo(A, [X, .82, z + .1], [X, 1.42, z + .1], .014, 6, true); for (const Y of [.9, 1.34]) tubo(B, [X, Y, z + .04], [X, Y, z + .1], .009, 5); }
  // adesivos: aberto, horário
  if (o.aberto) plaquinha(B, 10, pm + .2, pm + .46, 1.47, 1.73, z + .02); if (o.rolo) { cor(A, 27, 0x9da1a3); bl(A, x0 - .02, x1 + .02, H0 - .02, H0 + .3, -.02, .2); cor(B, 27, 0x6f7375); bl(B, x0, x1, H0 - .035, H0 - .02, .05, .16, 63); for (const X of [x0 + .02, x1 - .06]) bl(A, X, X + .04, 0, H0, z + .08, z + .14); }
}
// marquise: laje fina com testeira metálica e luminárias embutidas
export function marquise(G, x0, x1, y, dz, c, metal) { cor(G, metal ? 31 : 4, c); bl(G, x0, x1, y, y + (metal ? .34 : .16), 0, dz, 31); cor(G, 12, 0x8f8c86); bl(G, x0 + .06, x1 - .06, y + (metal ? .34 : .16), y + (metal ? .345 : .165), 0, dz - .06, 8); cor(G, 27, 0xb9bcbd); bl(G, x0 - .015, x1 + .015, y + (metal ? .34 : .16), y + (metal ? .37 : .19), dz - .05, dz + .02, 63 - 8 + 8); }
export function luzesMarquise(B, x0, x1, y, dz) { const n = Math.max(2, Math.round((x1 - x0) / 1.6)); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n, z = dz * .6; cor(B, 27, 0xd9dad8); B.cyl([x, y + .005, z], [x, y - .012, z], .085, .085, 10); cor(B, 23, 0xffe2b0); B.cyl([x, y - .011, z], [x, y - .016, z], .06, .06, 8); } }
// toldo de lona esticado sobre armação, com sanefa e laterais
export function toldo(A, x0, x1, y, dz, c, s) { const cai = .55, Y = y - cai, sa = .22; const lado = (a, b, cc, d, uv) => { A.quad(a, b, cc, d, uv); A.quad(b, a, d, cc, uv && [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]); }; cor(A, 19, c, s); const w = x1 - x0; lado([x0, Y, dz], [x1, Y, dz], [x1, y, .02], [x0, y, .02], [0, 0, w, 0, w, 1, 0, 1]); const n = Math.max(3, Math.round(w / .3)); for (let i = 0; i < n; i++) { const a = x0 + w * i / n, b = x0 + w * (i + 1) / n, m = (a + b) / 2; A.quad([a, Y - sa * .7, dz], [m, Y - sa, dz], [m, Y, dz], [a, Y, dz], [a - x0, 0, m - x0, 0, m - x0, 1, a - x0, 1]); A.quad([m, Y - sa, dz], [b, Y - sa * .7, dz], [b, Y, dz], [m, Y, dz], [m - x0, 0, b - x0, 0, b - x0, 1, m - x0, 1]); A.quad([m, Y - sa, dz], [a, Y - sa * .7, dz], [a, Y, dz], [m, Y, dz]); A.quad([b, Y - sa * .7, dz], [m, Y - sa, dz], [m, Y, dz], [b, Y, dz]); } for (const x of [x0, x1]) { A.tri([x, Y, .02], [x, Y, dz], [x, y, .02]); A.tri([x, Y, dz], [x, Y, .02], [x, y, .02]); } }
export function bracosToldo(A, x0, x1, y, dz) { cor(A, 22, 0xb9bcbe); const Y = y - .55; tubo(A, [x0, Y, dz - .01], [x1, Y, dz - .01], .018, 6); for (const x of [x0 + .06, (x0 + x1) / 2, x1 - .06]) { tubo(A, [x, Y - .35, .02], [x, Y, dz - .02], .014, 5); tubo(A, [x, y - .03, .02], [x, Y, dz - .02], .012, 5); bl(A, x - .03, x + .03, Y - .4, Y - .3, 0, .02); } }
// placa de bandeira presa na parede por dois braços
export function bandeira(A, B, i, x, y, l = .8) { cor(A, 27, 0x2b2d2f); for (const Y of [y + .12, y + l - .12]) tubo(A, [x, Y, 0], [x, Y, .3], .016, 5); bl(A, x - .012, x + .012, y + .04, y + l - .04, 0, .02); cor(A, 27, 0x9b9fa2); bl(A, x - .06, x + .06, y, y + l, .25, .25 + l, 63 - 6); const uv = uvQuad(i); B.par = [20, 3.5, l, l]; B.quad([x + .061, y, .25 + l], [x + .061, y, .25], [x + .061, y + l, .25], [x + .061, y + l, .25 + l], uv); B.quad([x - .061, y, .25], [x - .061, y, .25 + l], [x - .061, y + l, .25 + l], [x - .061, y + l, .25], uv); }
export function refletores(A, B, x0, x1, y, z) { const n = Math.max(2, Math.round((x1 - x0) / 2)); for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + .5) / n; cor(A, 27, 0x232527); tubo(A, [x, y + .06, z], [x, y + .16, z + .42], .01, 5); bl(A, x - .08, x + .08, y + .08, y + .15, z + .38, z + .48, 63); cor(B, 23, 0xffe0b0); B.quad([x - .06, y + .078, z + .39], [x + .06, y + .078, z + .39], [x + .06, y + .078, z + .47], [x - .06, y + .078, z + .47]); } }

// ---------- grades, portões, sacadas ----------
// painel de grade entre x0 e x1 no referencial local; est: 0 tubos, 1 lanças, 2 lâminas horizontais, 3 chapa ripada vertical
export function grade(A, B, x0, x1, y0, y1, z, est, c, portao) {
  const w = x1 - x0; cor(A, 27, c); cor(B, 27, c); const t = portao ? .025 : .018; if (portao) quadro(A, x0, x1, y0, y1, .045, z - t, z + t); else { bl(A, x0, x1, y0, y0 + .035, z - t, z + t, 59); bl(A, x0, x1, y1 - .035, y1, z - t, z + t, 59); }
  const a = y0 + .035, b = y1 - .035; if (est === 2) { for (let y = a + .03; y < b - .05; y += .115) bl(A, x0 + .03, x1 - .03, y, y + .085, z - .009, z + .009, 57); for (let x = x0 + 1.2; x < x1 - .4; x += 1.2) bl(B, x - .015, x + .015, a, b, z - .03, z - .009, 39); }
  else if (est === 3) { for (let x = x0 + .05; x < x1 - .06; x += .1) bl(A, x, Math.min(x + .088, x1 - .045), a, b, z - .008, z + .008, 39); }
  else { const n = Math.max(1, Math.round(w / .125)); for (let i = 1; i < n; i++) { const x = x0 + w * i / n; bl(A, x - .0085, x + .0085, a, b + (est === 1 ? .12 : 0), z - .0085, z + .0085, 39); if (est === 1) { B.par = A.par; B.col = A.col; B.cyl([x, b + .1, z], [x, b + .2, z], .017, .002, 4, false); } } if (portao || est === 1) bl(A, x0, x1, (a + b) / 2 - .015, (a + b) / 2 + .015, z - .012, z + .012, 59); }
}
export function guardaCorpo(A, x0, x1, y, dz, est, c) { // sacada: tubos verticais ou só montantes do vidro
  cor(A, est ? 22 : 27, est ? 0xc3c6c8 : c); const P = [[x0 + .03, .05, x0 + .03, dz - .04], [x0 + .03, dz - .04, x1 - .03, dz - .04], [x1 - .03, dz - .04, x1 - .03, .05]]; const pas = est ? 1.15 : .115; for (const [a, b, d, e] of P) { const L = Math.hypot(d - a, e - b), n = Math.max(1, Math.round(L / pas)), q = est ? .016 : .008; for (let i = 0; i <= n; i++) { const X = a + (d - a) * i / n, Z = b + (e - b) * i / n; bl(A, X - q, X + q, y + .1, y + 1.05, Z - q, Z + q, 39); } if (!est) { const m = q; bl(A, Math.min(a, d) - m, Math.max(a, d) + m, y + .13, y + .155, Math.min(b, e) - m, Math.max(b, e) + m, 63); } }
}
// degraus até a porta; desce de y=0 até o chão
export function degraus(A, x0, x1, z, alt, c = 0xa8a399) { const n = Math.min(12, Math.ceil(alt / .175)); if (n < 1) return; const hh = alt / n; cor(A, 4, c); for (let i = 0; i < n - 1; i++) { const y = -hh * (i + 1); bl(A, x0, x1, -alt - .3, y, z + i * .29, z + (i + 1) * .29, 15); cor(A, 28, 0x9a958c); bl(A, x0 - .015, x1 + .015, y - .03, y + .004, z + i * .29, z + (i + 1) * .29 + .02, 31); cor(A, 4, c); } if (n > 4) { cor(A, 22, 0x4a4d50); const Z = z + (n - 1) * .29; for (const x of [x0 + .04, x1 - .04]) { tubo(A, [x, .9, z], [x, .9 - alt + hh, Z], .02, 6, true); tubo(A, [x, -.05, z + .03], [x, .9, z + .03], .016, 5); tubo(A, [x, -alt, Z - .05], [x, .95 - alt + hh, Z - .05], .016, 5); } } }
