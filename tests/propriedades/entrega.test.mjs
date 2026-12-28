// Entrega, oficina, tiro e drone: o que já quebrou ali.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { importa, le, paraTodo } from './base.mjs';
import { A, anda, CAIDO, CLIENTE, DO_CENTRO, g, LOJA, lugar, naRua, noJogo, pega, PONTES, toca, V } from './cidade.mjs';

// o que o jogo pede à placa e à página passa por aqui: as fotos pedidas, e se algum desenho lê além do fim do buffer (a placa do iPhone e a do Mac o recusam)
const fotos = [], placa = { curtos: [], copias: 0 };
{
  const tam = new Map(), vaos = new Map(); let id = 1 << 20, buf = 0, vao = 0; const Original = WebAssembly.Instance;
  WebAssembly.Instance = function (m, imp) {
    const env = { ...imp.env }, mais = (nome, f) => { if (!env[nome]) return; const antes = env[nome]; env[nome] = (...a) => f(antes, ...a); }, novo = f => () => { const k = id++; return k; };
    mais('gl_buffer', novo()); mais('gl_vao', novo());
    mais('gl_liga_buffer', (f, alvo, b) => { if (alvo === 0x8892) buf = b; return f(alvo, b); }); mais('gl_liga_vao', (f, v) => { vao = v; return f(v); });
    mais('gl_dados', (f, alvo, p, n, uso) => { if (alvo === 0x8892) tam.set(buf, n * 4); return f(alvo, p, n, uso); }); mais('gl_dados_f', (f, alvo, p, n, uso) => { if (alvo === 0x8892) tam.set(buf, n * 4); return f(alvo, p, n, uso); });
    mais('gl_reserva', (f, alvo, n, uso) => { if (alvo === 0x8892) tam.set(buf, n); return f(alvo, n, uso); });
    mais('gl_atributo', (f, i, n, tipo, norma, passo, off, copia) => { if (i === 6) vaos.set(vao, copia ? { buf, off, passo } : null); return f(i, n, tipo, norma, passo, off, copia); });
    for (const nome of ['gl_elementos', 'gl_elementos_curtos']) mais(nome, (f, n, off, copias) => { const a = vaos.get(vao); if (a && tam.has(a.buf)) { placa.copias++; if (a.off + a.passo * Math.max(copias, 1) > tam.get(a.buf)) placa.curtos.push(`cópia no byte ${a.off} de um buffer de ${tam.get(a.buf)}`); } return f(n, off, copias); });
    mais('pagina_pede_foto', (f, k, p, n, t, fmt) => { fotos.push(Buffer.from(new Uint8Array(inst.exports.memory.buffer, p >>> 0, n)).toString()); return f(k, p, n, t, fmt); });
    const inst = new Original(m, { env }); return inst;
  };
}

// uma página de mentira para painel.js e comando.js
const nada = () => coisa, coisa = new Proxy(nada, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : k === 'contains' ? () => false : k === 'matches' ? false : coisa, set: () => true, apply: () => coisa });
function elemento() {
  const classes = new Set(), filhos = [], filho = i => filhos[i] ||= elemento(), o = { classList: { add: n => classes.add(n), remove: n => classes.delete(n), contains: n => classes.has(n), toggle: (n, f = !classes.has(n)) => { f ? classes.add(n) : classes.delete(n); return f; } }, style: {}, dataset: {}, textContent: '', hidden: false, className: '',
    children: new Proxy(filhos, { get: (l, k) => typeof k === 'string' && /^\d+$/.test(k) ? filho(+k) : Reflect.get(l, k) }), get firstChild() { return filho(0); }, get lastChild() { return filho(1); }, querySelector: () => filho(9), addEventListener() { }, append() { }, replaceChildren() { }, setAttribute() { }, getContext: () => coisa };
  return o;
}
const porId = new Map(), documento = { getElementById: i => porId.get(i) || porId.set(i, elemento()).get(i), createElement: elemento, querySelectorAll: () => [], querySelector: () => null, addEventListener() { }, body: elemento(), documentElement: elemento(), hidden: false };
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true }); Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() { } }, configurable: true });
Object.assign(globalThis, { window: globalThis, location: new URL('http://localhost/blood/'), document: documento, matchMedia: () => coisa, addEventListener() { } });
// painel.js traz o mapa e a rede, que sai baixando o jogo ao ser carregada: aqui não há rede, e o relógio dela não segura o processo
globalThis.fetch = () => new Promise(() => { }); const repete = setInterval; globalThis.setInterval = (...a) => { const t = repete(...a); t.unref(); return t; };
const { ligaPainel } = await importa('game/blood/painel.js'), { ligaComando } = await importa('game/blood/comando.js'), { FROTA } = await importa('game/js/frota/catalogo.js');
const painel = ligaPainel({ nomes: () => 'amigo', avisa() { }, balcao: { escolhe() { }, fecha() { }, guarda() { } }, guardaForma() { } });
const MODELOS = Object.keys(FROTA), num = i => V(i, 14), acha = n => { for (let i = 0; i < g.n(14); i++) if (num(i) === n) return i; return -1; };
/** Faz nascer o veículo `t` (+256: com motorista do trânsito) seis metros à frente de (x, z) olhando para `yaw`, atravessado. Devolve o número dele. */
function surge(t, x, z, yaw) {
  g.vai(x, z, yaw); anda(3); const antes = new Set(Array.from({ length: g.n(14) }, (_, i) => num(i)));
  for (let k = 0; !g.e.jogo_surge(g.j, t); k++) { assert.ok(k < 600, `o modelo ${t & 255} não chegou`); anda(1); }
  for (let i = 0; i < g.n(14); i++) if (!antes.has(num(i)) && V(i, 3) === (t & 255)) return num(i); assert.fail('o veículo não nasceu');
}
/** O veículo que quem joga dirige, ou -1. */
const meu = () => { for (let i = 0; i < g.n(14); i++) if (V(i, 4) === 1) return i; return -1; };
/** Chega do lado do veículo `n` e espera sentar. Devolve o número do que passou a dirigir, que pode ser um vizinho dele. */
function entra(n) { const i = acha(n), y = V(i, 2); g.vai(V(i, 0) + 1.9 * Math.cos(y), V(i, 1) - 1.9 * Math.sin(y), y); g.e.jogo_carro(g.j); for (let k = 0; g.n(7) !== 0 && k < 900; k++) anda(1); assert.ok(g.n(7) === 0 && meu() >= 0, 'não sentou: o caso não prova nada'); return num(meu()); }
/** O mesmo, com o veículo em (cx, cz) e a frente dele no rumo `a`. */
const poeCarro = (t, cx, cz, a) => surge(t, cx + 6 * Math.cos(a), cz - 6 * Math.sin(a), a - Math.PI / 2);
const praca = s => ({ x: -2 + s.entre(-4, 4), z: -60 + s.entre(-4, 4) });
const longe = () => { g.vai(900, 900); anda(5); };

// ---------- entrega ----------
let atropelados = 0;
test('953c6728: cliente que acabou de ser atropelado não paga, nem com quem joga do lado na mesma hora', () => paraTodo(4, s => ({ d: s.um([3.5, 4.5, 6]), v: s.entre(14, 24), lado: s.um([-2, 2]) }), noJogo((_, { d, v, lado }) => {
  if (g.n(60)) { g.vai(...LOJA()); anda(30); toca(17); anda(3); g.e.jogo_escolhe(g.j, 201); anda(4); } pega(); const cx = g.n(61), cz = g.n(62), grana = g.n(66); g.vai(cx + 20, cz); anda(60);
  const id = (() => { for (let i = 0; i < g.n(18); i++) if (A(i, 5) === CLIENTE) return A(i, 11); })(); assert.ok(id !== undefined, 'ninguém espera: o caso não prova nada'); const faz = () => { for (let i = 0; i < g.n(18); i++) if (A(i, 11) === id) return A(i, 5); return -1; };
  // do lado da rua ou ao longo da calçada: do outro há casa, e o carro nem chega
  const rosto = (() => { for (let i = 0; i < g.n(18); i++) if (A(i, 11) === id) return A(i, 3); })(); let caiu = false; for (const giro of [3.14, 1.57, -1.57]) {
    const r = rosto + giro, n = poeCarro(0, cx - d * Math.sin(r), cz - d * Math.cos(r), r); g.vai(cx + 20, cz);
    for (let k = 0; k < 40 && !caiu; k++) { const i = acha(n); if (i >= 0 && k < 25) g.e.jogo_empurra(g.j, i, v); anda(1, 1 / 60); caiu = faz() === CAIDO; }
    const i = acha(n); if (i >= 0) g.e.jogo_empurra(g.j, i, 0); if (caiu) break;
  }
  if (!caiu) return; assert.equal(g.n(66), grana, 'pagou sem ninguém do lado'); g.vai(cx + lado, cz);
  for (let k = 0; k < 60 && faz() === CAIDO; k++) { anda(1, 1 / 60); assert.equal(g.n(66), grana, `o cliente caído pagou R$ ${g.n(66) - grana}`); } atropelados++;
})).then(() => assert.ok(atropelados > 2, `só ${atropelados} atropelamentos: o caso não prova nada`)));

test('dea6d6c5: Ir pra lá com pedido na mão fecha o mapa e avisa que é pela rua, com ou sem ponto marcado', () => paraTodo(4, s => ({ marcado: s.sim(), p: lugar(s) }), noJogo((_, { marcado, p: [x, z] }) => {
  pega(); g.e.jogo_destino(g.j, x, z, marcado ? 1 : 0); let aberto = true; const de = [g.n(3), g.n(4)];
  const c = ligaComando({ e: g.e, jogo: g.j, fraco: false, faz: f => f(), tela: coisa, painel, mapa: () => ({ aberto: () => aberto, abre: (s = !aberto) => { aberto = s; }, marcado: () => marcado ? [x, z] : null }), som: () => null, qualidade() { }, nitidez: { inicio: 100, maximo: 100, muda() { } }, pronto: () => true, oficina: () => ({ aberta: () => false, fecha() { }, abre() { } }) });
  c.poe('play'); anda(2); g.textos[10] = ''; c.vai(); anda(4);
  assert.equal(aberto, false, 'o botão não fez nada: o mapa ficou aberto'); assert.match(g.textos[10], /pela rua/, 'sem recado'); assert.ok(Math.hypot(g.n(3) - de[0], g.n(4) - de[1]) < 3, 'foi direto com o pedido');
})));

let juntos = 0;
test('734e9d66: com um carro parado do lado, o botão de usar do comércio não some, e o de entrar aparece junto', () => paraTodo(6, s => ({ q: s.u(), a: s.entre(-3.14, 3.14), d: s.entre(2, 3.2), y: s.entre(-3.14, 3.14) }), noJogo((_, { q, a, d, y }) => {
  LOJA(); const pontos = g.textos[13].split('\n').map(l => l.split('\t').map(Number)).filter(l => Math.hypot(l[0], l[1]) < 900), [x, z] = pontos[Math.floor(q * pontos.length)];
  surge(2, x + d * Math.sin(a) - 6 * Math.sin(y), z + d * Math.cos(a) - 6 * Math.cos(y), y); g.vai(x, z, y); anda(20); if (!g.textos[12]?.split('\t')[1] || !/^F:/.test(g.textos[2])) return;
  painel.diz(12, g.textos[12]); painel.diz(2, g.textos[2]); juntos++;
  assert.ok(documento.getElementById('usa').classList.contains('tem'), `o botão de usar sumiu (${g.textos[12].split('\t')[1]}; ${g.textos[2]})`); assert.ok(documento.getElementById('entra').classList.contains('tem'), 'o botão de entrar sumiu');
})).then(() => assert.ok(juntos > 2, 'nunca houve comércio e carro ao mesmo tempo: o caso não prova nada')));

// ---------- quem nada e os comandos de teste ----------
test('71b83912: quem está nadando vê os botões de nadar', () => paraTodo(4, s => ({ p: s.inteiro(0, PONTES.length - 1), t: s.entre(.35, .65), lado: s.um([-1, 1]) * s.entre(25, 45) }), noJogo((_, { p, t, lado }) => {
  const r = PONTES.filter(r => r.classe !== 'footway')[p % (PONTES.length - 2)], [mx, mz, rumo] = naRua(r, Math.floor(r.p.length / 4) - (r.p.length === 4), t), x = mx + Math.cos(rumo) * lado, z = mz - Math.sin(rumo) * lado;
  g.vai(x, z); g.vai(x, z); if (g.e.jogo_piso(g.j, x, z) !== 6) return; anda(60); painel.recebe(g.relatos[4]); assert.equal(documento.body.dataset.m45, 'agua', `no meio do rio os botões são os de ${documento.body.dataset.m45}`); naAgua++;
})).then(() => assert.ok(naAgua > 1, 'ninguém caiu na água: o caso não prova nada')));
let naAgua = 0;
test('71b83912: empurrar ou encostar um carro que já não existe não derruba o jogo', () => paraTodo(12, s => ({ mais: s.inteiro(0, 500), i: s.inteiro(0, 3), v: s.entre(-30, 30), qual: s.inteiro(0, 2) }), noJogo((_, { mais, i, v, qual }) => {
  g.vai(36, -20); const n = g.n(14); assert.ok(n > 0, 'não há carro nenhum: o caso não prova nada'); const fora = n + mais, dentro = i % n;
  if (qual === 0) g.e.jogo_empurra(g.j, fora, v); else if (qual === 1) g.e.jogo_encosta(g.j, fora, dentro, 1); else g.e.jogo_encosta(g.j, dentro, fora, -1); anda(2); assert.equal(g.n(0), 1);
})));

// ---------- oficina ----------
test('f85b2e6d: o carro tirado da garagem não nasce dentro de outro carro nem atrás de parede', () => paraTodo(6, s => ({ l: lugar(s), yaw: s.entre(-3.14, 3.14), tipo: s.um([0, 2, 4, 22]) }), noJogo((_, { l, yaw, tipo }) => {
  const [x, z] = l; surge(2, x, z, yaw); anda(5); const antes = new Set(Array.from({ length: g.n(14) }, (_, i) => num(i)));
  const eu = [g.n(3), g.n(47), g.n(4)]; assert.ok(Array.from({ length: g.n(14) }, (_, i) => Math.hypot(V(i, 0) - eu[0] - 6 * Math.sin(yaw), V(i, 1) - eu[2] - 6 * Math.cos(yaw))).some(d => d < 2.5), 'o lugar da frente está vazio: o caso não prova nada');
  for (let k = 0; !g.e.jogo_traz(g.j, tipo, 0, 0, 0x123456); k++) { assert.ok(k < 600, 'o modelo não chegou'); anda(1); }
  const novo = Array.from({ length: g.n(14) }, (_, i) => i).filter(i => !antes.has(num(i)) && V(i, 22) === 0x123456); assert.equal(novo.length, 1, 'a garagem não trouxe o carro'); const k = novo[0], [cx, cz, cy] = [V(k, 0), V(k, 1), V(k, 11)];
  for (let i = 0; i < g.n(14); i++) if (i !== k && Math.abs(V(i, 11) - cy) < 1.5) { const d = Math.hypot(V(i, 0) - cx, V(i, 1) - cz); assert.ok(d > 1.5, `nasceu a ${d.toFixed(2)} m do meio de outro carro`); }
  assert.ok(g.e.jogo_parede(g.j, eu[0], eu[1] + 1, eu[2], cx, cy + 1, cz) > .95, 'há parede entre quem joga e o carro');
})));


test('1a65d975: peça de rua derrubada com a câmera dentro do carro é desenhada sem a placa recusar', () => paraTodo(1, s => ({ voltas: s.inteiro(0, 3) }), noJogo((_, { voltas }) => {
  longe(); const feito = surge(2, -2, -60, 3.14); anda(5); const n = entra(feito);
  // a câmera de dentro é a última antes de voltar à primeira
  for (let i = 0; i < 3; i++) toca(16); anda(60); placa.curtos.length = 0; const antes = placa.copias; let quedas = 0;
  for (let k = 0; k < 60 && quedas < 6; k++) {
    anda(1 + (k + voltas) % 2); const x = g.n(45), z = g.n(46), h = k % 4 * Math.PI / 2; g.e.jogo_poe(g.j, x - Math.sin(h) * 3.2, z - Math.cos(h) * 3.2, h);
    for (let i = 0; i < 8; i++) { const no = g.n(44), eu = acha(n); assert.ok(eu >= 0, 'o carro sumiu: o caso não prova nada'); g.e.jogo_empurra(g.j, eu, 11); anda(1); if (g.n(44) > no) { quedas++; break; } }
  }
  assert.ok(quedas > 2 && placa.copias > antes, `${quedas} peças derrubadas: o caso não prova nada`); assert.deepEqual(placa.curtos.slice(0, 2), [], 'a placa recusaria o desenho');
})));

test('72670fb1: ao sentar num carro, a imagem dos números do painel já foi pedida', () => paraTodo(4, s => ({ t: s.um(MODELOS.map((k, i) => i).filter(i => !FROTA[MODELOS[i]].moto && le(`game/blood/relogios/${MODELOS[i]}.webp`))) }), noJogo((_, { t }) => {
  longe(); const n = surge(t, -2, -60, 3.14); anda(2); entra(n); const nome = MODELOS[V(meu(), 3)];
  assert.equal(fotos.filter(u => u.startsWith('relogios/')).at(-1), `relogios/${nome}.webp`, `sentou no ${nome} sem a imagem dos mostradores`);
})));

// ---------- tiro ----------
/** Um tiro no peito de quem dirige o veículo `n`. */
function atira(n) {
  toca(20); for (let k = 0; k < 20; k++) { const i = acha(n); if (i < 0) return; g.e.jogo_mira(g.j, i, 0, -1, 0); anda(1, 1 / 60); if (V(acha(n), 4) === 2) g.e.jogo_empurra(g.j, acha(n), 0); }
  g.e.jogo_tecla(g.j, 11, 1); anda(1, 1 / 60); g.e.jogo_tecla(g.j, 11, 0); anda(1, 1 / 60);
}
const gente = () => new Set(Array.from({ length: g.n(18) }, (_, i) => A(i, 11))), moto = i => FROTA[MODELOS[i]].moto;
test('87d37373: tiro em quem vai de moto derruba a pessoa', () => paraTodo(4, s => ({ t: s.um(MODELOS.map((k, i) => i).filter(moto)), p: praca(s) }), noJogo((_, { t, p }) => {
  longe(); const n = surge(t + 256, p.x, p.z, 3.14), antes = gente(); assert.equal(V(acha(n), 4), 2, 'ninguém na moto: o caso não prova nada'); atira(n);
  assert.ok(V(acha(n), 4) === 0 && [...gente()].some(i => !antes.has(i)), `${MODELOS[t]}: continua em cima da moto`);
})));
test('87d37373: carro com o motorista baleado foge ou para: assustado corre, e no segundo tiro morre e o carro para sozinho', () => paraTodo(4, s => ({ t: s.um([0, 1, 2, 3, 9, 10, 11, 21, 24, 28, 49, 50]), p: praca(s), v: s.entre(7, 12) }), noJogo((_, { t, p, v }) => {
  longe(); const n = surge(t + 256, p.x, p.z, 3.14); atira(n); let i = acha(n); assert.ok(V(i, 35) > 0, `${MODELOS[t]}: o tiro não pegou em quem dirige`); assert.ok(V(i, 36) > 0 || V(i, 4) === 0, `${MODELOS[t]}: levou o tiro e não reagiu`);
  if (V(i, 4) !== 2) return; atira(n); i = acha(n); if (V(i, 4) !== 2) return; assert.equal(V(i, 35), 99, `${MODELOS[t]}: dois tiros no peito e continua dirigindo`);
  g.e.jogo_empurra(g.j, i, v); anda(450, 1 / 60); i = acha(n); assert.ok(V(i, 5) < .5, `o carro do morto segue a ${V(i, 5).toFixed(1)} m/s`);
})));

// ---------- carro por carro ----------
// nascer cada modelo é a parte cara: uma passagem só serve ao capô e à bala
let passagem; const porModelo = () => passagem ||= (() => {
  const l = [];
  for (const [t, nome] of MODELOS.entries()) if (!FROTA[nome].moto) {
    longe(); const sobrou = g.n(150), n = surge(t + 256, -2, -60, 3.14), i = acha(n), { em, quadril } = FROTA[nome].lugares[0], { h, hx } = FROTA[nome].ficha; let erradas = 0, balas = 0;
    // o corpo vai do quadril ao alto da cabeça; o olho fica a 8 m, de um lado ou do outro, mais alto que o ponto quanto `desce` manda
    for (const lado of [-1, 1]) for (const k of [.2, .4, .6, .8]) for (const desce of [0, .04, .08, .12, .16, .2, .25, .3]) {
      const x = em[0], y = quadril + .8 * k, z = em[2] - .12 * k; if (y + desce * (hx - lado * x) > h - .08) continue; // entraria pelo teto
      balas++; if (g.e.jogo_bala(g.j, i, x + lado * 8, y + 8 * desce, z, x, y, z) !== 2) erradas++;
    }
    const seguraram = [-1, 1].map(de => g.e.jogo_bala(g.j, i, em[0], .5, de * 12, em[0], .5, em[2]) === 1); anda(3); g.e.jogo_lata(g.j, acha(n), 1 << 26); anda(1); l.push({ nome, sobrou, erradas, balas, seguraram, voaram: g.n(150) });
  }
  return l;
})();
test('b6b79545: batida de frente que solta o capô faz o capô voar, em todo carro que tem capô', () => paraTodo(1, () => null, noJogo(() => {
  // de cara chata, sem capô: a Kombi, a HR e os caminhões
  const capos = porModelo().filter(c => !FROTA[c.nome].caminhao && !['kombi', 'hr', 'daily'].includes(c.nome)); assert.ok(capos.length > 25, 'poucos carros: o caso não prova nada'); assert.ok(capos.every(c => !c.sobrou), 'sobrou peça de antes: o caso não prova nada');
  assert.deepEqual(capos.filter(c => c.voaram !== 1).map(c => c.nome), [], 'o capô não voou');
})));
test('87d37373: de lado, pela porta ou pelo vidro, a bala pega quem dirige, em todo carro; de frente e por trás a lata segura', () => paraTodo(1, () => null, noJogo(() => {
  const carros = porModelo(); assert.ok(carros.length > 40 && carros.reduce((a, c) => a + c.balas, 0) > 1000, 'poucas balas: o caso não prova nada');
  assert.deepEqual(carros.flatMap(c => [...c.erradas ? [`${c.nome}: ${c.erradas} balas de lado não pegam quem dirige`] : [], ...c.seguraram.flatMap((ok, k) => ok ? [] : [`${c.nome}: a lata ${k ? 'da frente' : 'de trás'} não segurou`])]), []);
})));

// ---------- drone ----------
const solta = () => { toca(14); anda(1); assert.ok(g.n(25) === 1 || g.n(25) === 2, `o drone não saiu (estado ${g.n(25)}): o caso não prova nada`); };
const guarda = () => { g.vai(900, 900); anda(10); assert.equal(g.n(25), 0); };
test('b343c140: o drone se apoia na mão de qualquer um dos personagens', () => paraTodo(1, () => null, noJogo(() => {
  const ruins = [];
  for (let av = 0; av < 15; av++) {
    g.vai(36, -20, 0); g.e.jogo_retrato(g.j, av, 1, 0, 0, 0, 1, 0, 0); anda(20); if (g.n(25)) guarda(); g.vai(36, -20, 0); anda(10); solta(); anda(30); assert.equal(g.n(25), 1, 'já saiu da mão: o caso não prova nada');
    const d = Math.hypot(g.n(26) - g.n(151), g.n(27) - g.n(152) - .09, g.n(28) - g.n(153)); if (!(d < .03)) ruins.push(`corpo ${av} a ${(d * 100).toFixed(0)} cm`); anda(60); guarda();
  }
  assert.deepEqual(ruins, [], 'o drone fica fora da mão');
})));
test('e9aa4566: o drone pousa no tabuleiro da ponte, e não atravessa até o rio', () => paraTodo(4, s => ({ p: s.inteiro(0, PONTES.length - 1), t: s.entre(.35, .65) }), noJogo((_, { p, t }) => {
  const r = PONTES.filter(r => r.classe !== 'footway')[p % (PONTES.length - 2)], [x, z] = naRua(r, Math.floor(r.p.length / 4) - (r.p.length === 4), t); if (g.n(25)) guarda(); g.vai(x, z); g.vai(x, z); anda(10); const chao = g.n(47); solta(); anda(120);
  assert.equal(g.n(25), 2, 'não chegou a voar: o caso não prova nada'); g.e.jogo_tecla(g.j, 15, 1); try { anda(200); } finally { g.e.jogo_tecla(g.j, 15, 0); }
  const fora = Math.hypot(g.n(26) - x, g.n(28) - z); assert.ok(fora < 3, `desceu a ${fora.toFixed(1)} m dali: o caso não prova nada`); assert.ok(g.n(27) > chao, `o drone foi a ${g.n(27).toFixed(1)} m, e o tabuleiro está a ${chao.toFixed(1)}`); guarda();
})));
const PASSARELAS = PONTES.filter(r => r.classe === 'footway');
test('e9aa4566: andando de lado na passarela o corrimão segura, e ninguém cai no rio', () => paraTodo(4, s => ({ p: s.inteiro(0, PASSARELAS.length - 1), t: s.entre(.35, .65), lado: s.um([-1.57, 1.57]), corre: s.sim() }), noJogo((_, { p, t, lado, corre }) => {
  const r = PASSARELAS[p], [x, z, rumo] = naRua(r, Math.floor(r.p.length / 4) - (r.p.length === 4), t); g.vai(x, z); g.vai(x, z, rumo + lado); anda(10); const y = g.n(47);
  g.e.jogo_tecla(g.j, 0, 1); g.e.jogo_tecla(g.j, 4, corre ? 1 : 0); try { anda(90); } finally { g.e.jogo_tecla(g.j, 0, 0); g.e.jogo_tecla(g.j, 4, 0); }
  const andou = Math.hypot(g.n(3) - x, g.n(4) - z); assert.ok(andou > .2, 'não saiu do lugar: o caso não prova nada'); assert.ok(g.n(47) > y - 1, `caiu de ${y.toFixed(1)} para ${g.n(47).toFixed(1)} m`);
})));
test('e9aa4566: quem desce do carro em cima da ponte fica na ponte', () => paraTodo(4, s => ({ p: s.inteiro(0, PONTES.length - 1), t: s.entre(.3, .7), volta: s.sim() }), noJogo((_, { p, t, volta }) => {
  const r = PONTES.filter(r => r.classe !== 'footway')[p % (PONTES.length - 2)], [x, z, rumo] = naRua(r, Math.floor(r.p.length / 4) - (r.p.length === 4), t), yaw = rumo + (volta ? Math.PI : 0);
  longe(); g.vai(x, z); const n = surge(2, x - 6 * Math.sin(yaw), z - 6 * Math.cos(yaw), yaw); g.vai(x - 2 * Math.sin(yaw), z - 2 * Math.cos(yaw), yaw); anda(5); let i = acha(n); const deck = V(i, 11);
  g.e.jogo_carro(g.j); for (let k = 0; g.n(7) !== 0; k++) { if (k > 600) return; anda(1); } anda(30); g.e.jogo_carro(g.j); for (let k = 0; g.n(7) !== 1; k++) { assert.ok(k < 600, 'não desceu: o caso não prova nada'); anda(1); } anda(60); desceu++;
  assert.ok(g.n(47) > deck - 1, `desceu a ${g.n(47).toFixed(1)} m, com o carro a ${deck.toFixed(1)}`);
})).then(() => assert.ok(desceu > 1, 'não entrou no carro na ponte: o caso não prova nada')));
let desceu = 0;
