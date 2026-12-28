// Regras que o Blood herdou de consertos cujo código em three.js saiu do repositório: a praça, a sala, o trânsito, o corpo e a área rural.
// Um número de V(i, k) é jogo_veiculo e de A(i, k) jogo_alguem: as listas de k estão em blood/jogo/jogo.blood.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib'; import { abreJogo, le, paraTodo } from './base.mjs';
import { CAIDO, DO_CENTRO, naRua, noJogo, roads } from './cidade.mjs';

const FRENTE = 0, CORRE = 4, ENTRA = 6, FOGO = 11, PISTOLA = 20, MAO_LIVRE = 19, PASSEIO = 2, BICI = 72, TRANSITO = 2;
let g; const com = f => noJogo((jogo, c) => { g = jogo; return f(c); });
// os ajudantes de cidade.mjs falam sempre com o jogo de todos: aqui há também o da sala e o do modelo que não chega
const V = (i, k) => g.e.jogo_veiculo(g.j, i, k), A = (i, k) => g.e.jogo_alguem(g.j, i, k), tecla = (k, v) => g.e.jogo_tecla(g.j, k, v), toca = k => { tecla(k, 1); tecla(k, 0); };
const anda = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { g.e.jogo_perdoa(g.j); g.passo(dt); } };
/** Soco e tiro só contam com o botão ainda apertado no quadro. */
const ataca = () => { tecla(FOGO, 1); anda(2); tecla(FOGO, 0); };
const todos = n => Array.from({ length: g.n(n) }, (_, i) => i), gente = () => todos(18), carros = () => todos(14);
const acha = id => gente().find(i => A(i, 11) === id) ?? -1, veic = num => carros().find(i => V(i, 14) === num) ?? -1;
const eu = () => [g.n(3), g.n(4)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** O lugar (x, z) no sistema do veículo `i`: para o lado e para a frente. */
const noCarro = (i, [x, z]) => { const y = V(i, 2), s = Math.sin(y), c = Math.cos(y), dx = x - V(i, 0), dz = z - V(i, 1); return [dx * c - dz * s, dx * s + dz * c]; };
/** Quem um caso deixou no chão levanta antes do próximo: caído, o corpo puxa de volta quem é posto em outro lugar. */
const levanta = () => { for (let k = 0; k < 600 && g.n(49) > 0; k++) anda(1); assert.ok(!(g.n(49) > 0), 'não levantou'); };
/** Põe quem joga a `d` metros de (x, z), vindo pelo rumo `r` e olhando para lá. Sem quadro no meio. */
const diante = ([x, z], r, d) => g.e.jogo_vai(g.j, x - Math.sin(r) * d, z - Math.cos(r) * d, r, 14);
/** Faz aparecer um veículo seis metros à frente da câmera e devolve o número dele. */
const surge = tipo => {
  const antes = new Set(carros().map(i => V(i, 14)));
  for (let k = 0; !g.e.jogo_surge(g.j, tipo); k++) { assert.ok(k < 600, 'o modelo do veículo não chegou'); anda(1); }
  return carros().map(i => V(i, 14)).find(n => !antes.has(n));
};

// ---------- a praça: quem passeia e quem pedala ----------
const praca = () => { g.vai(36, -20, 0, 14); anda(60); }, passeando = () => gente().filter(i => A(i, 5) === PASSEIO && A(i, 8) === 0).map(i => A(i, 11));
const naPraca = s => ({ q: s.u(), rumo: s.entre(-3.14, 3.14) });
function alguemPasseando(q) { praca(); const l = passeando(); assert.ok(l.length, 'ninguém passeando na praça: o caso não prova nada'); return l[Math.floor(q * l.length)]; }
const onde = id => { const i = acha(id); return [A(i, 0), A(i, 1)]; };
const inteiro = id => { const i = acha(id); assert.ok(i < 0 || [0, 1, 2].every(k => Number.isFinite(A(i, k))), 'a pessoa ficou sem lugar no mundo'); };
const caiu = id => { const i = acha(id); return i >= 0 && A(i, 5) === CAIDO; };

test('2c0bd6b6: quem passeia na praça e leva soco cai', () => paraTodo(4, naPraca, com(({ q, rumo }) => {
  const id = alguemPasseando(q); let socos = 0;
  for (; socos < 5 && !caiu(id) && acha(id) >= 0; socos++) { anda(12); diante(onde(id), rumo, .9); ataca(); for (let k = 0; k < 14 && !caiu(id); k++) anda(1); inteiro(id); }
  assert.ok(caiu(id), `levou ${socos} socos e continua de pé`);
})));
let atirados = 0, noPrimeiro = 0;
test('2c0bd6b6: quem passeia na praça e leva tiro cai', () => paraTodo(8, naPraca, com(({ q, rumo }) => {
  const id = alguemPasseando(q); toca(PISTOLA); let yaw, sobe, tiros = 0;
  try {
    for (; tiros < 8 && !caiu(id) && acha(id) >= 0; tiros++) {
      diante(onde(id), rumo, 3); yaw = rumo; anda(8);
      for (let v = 0; v < 6 && acha(id) >= 0; v++) { // a mira: vira a vista até o meio da pessoa ficar no meio da tela
        const i = acha(id), dx = A(i, 0) - g.n(70), dz = A(i, 1) - g.n(72), d = Math.hypot(dx, dz), quer = Math.atan2(dx, dz), alto = Math.atan2(A(i, 2) + 1 - g.n(71), d);
        g.e.jogo_olha(g.j, Math.atan2(Math.sin(yaw - quer), Math.cos(yaw - quer)), v ? 0 : -.12 - alto); yaw = quer; sobe = alto; anda(1);
      }
      ataca(); anda(8); inteiro(id); if (!tiros) { atirados++; noPrimeiro += caiu(id) || acha(id) < 0; }
    }
    assert.ok(caiu(id), `levou ${tiros} tiros mirados e continua de pé (mira a ${sobe.toFixed(2)} rad)`);
  } finally { toca(MAO_LIVRE); }
})).then(() => assert.ok(noPrimeiro >= atirados * .5, `só ${noPrimeiro} de ${atirados} caíram no primeiro tiro mirado`)));
test('2c0bd6b6: quem passeia na praça e é pego por um carro cai', () => paraTodo(8, naPraca, com(({ q }) => {
  const id = alguemPasseando(q), [px, pz] = onde(id), h = A(acha(id), 3) + Math.PI; // de frente para a pessoa, depressa e de perto: não dá tempo de pular
  diante([px - Math.sin(h) * 4.5, pz - Math.cos(h) * 4.5], h - 1.57, 6); const num = surge(1); let coberto = false;
  for (let k = 0; k < 40 && !caiu(id) && acha(id) >= 0; k++) {
    const c = veic(num); g.e.jogo_empurra(g.j, c, 11); anda(1, 1 / 60); inteiro(id);
    if (acha(id) >= 0) { const [l, f] = noCarro(veic(num), onde(id)); coberto ||= Math.abs(l) < .6 && Math.abs(f) < 1.5; }
  }
  if (!coberto && !caiu(id)) return; // saiu da frente
  assert.ok(caiu(id), 'o carro passou por cima e a pessoa continua de pé'); pegos++;
})).then(() => assert.ok(pegos, 'o carro não alcançou ninguém: o caso não prova nada')));
let pegos = 0;

const ciclistas = () => carros().filter(i => V(i, 3) >= BICI && V(i, 4) === TRANSITO && V(i, 15) >= 0);
function umCiclista(q, min = 0) {
  let l = []; for (let v = 0; v < 4 && !l.length; v++) { if (v) { g.vai(900, 900); anda(30); } praca(); for (let k = 0; k < 10 && !(l = ciclistas().filter(i => V(i, 5) >= min)).length; k++) anda(30); } // praça sem ninguém pedalando: sai dali e volta, que ela enche de novo
  assert.ok(l.length, 'ninguém pedalando na praça: o caso não prova nada'); return V(l[Math.floor(q * l.length)], 14);
}
let derrubados = 0, miradas = 0;
test('2c0bd6b6: quem pedala na praça e leva tiro cai da bicicleta', () => paraTodo(8, naPraca, com(({ q, rumo }) => {
  const num = umCiclista(q); toca(PISTOLA);
  try {
    let i = veic(num); const antes = new Set(gente().map(k => A(k, 11))); diante([V(i, 0), V(i, 1)], rumo, 4); anda(4);
    for (let t = 0; t < 8 && (i = veic(num)) >= 0 && V(i, 15) >= 0; t++) { for (let k = 0; k < 8 && veic(num) >= 0; k++) { g.e.jogo_mira(g.j, veic(num), 0, -1, 0); anda(1); } ataca(); anda(9); }
    i = veic(num); if (i < 0) return; miradas++;
    if (V(i, 15) >= 0) { assert.ok(!V(i, 35), `ferido ${V(i, 35)} e continua em cima da bicicleta`); return; } // gente, árvore ou muro na frente: o tiro não chegou
    const no_chao = gente().filter(k => !antes.has(A(k, 11)) && Math.hypot(A(k, 0) - V(i, 0), A(k, 1) - V(i, 1)) < 8);
    assert.ok(no_chao.length && no_chao.every(k => Number.isFinite(A(k, 0) + A(k, 1) + A(k, 2))), 'quem pedalava sumiu em vez de cair'); derrubados++;
  } finally { toca(MAO_LIVRE); }
})).then(() => assert.ok(miradas && derrubados >= miradas * .6, `de ${miradas} ciclistas na mira só ${derrubados} caíram da bicicleta`)));

let rentes = 0;
test('2c0bd6b6: corpo caído no caminho de uma bicicleta de morador continua no mundo e levanta ali', () => paraTodo(5, s => ({ q: s.u(), frente: s.entre(.9, 1.8), lado: s.entre(-.2, .2), v: [s.entre(-1, 1), s.entre(1.5, 3), s.entre(-1, 1)] }), com(({ q, frente, lado, v }) => {
  const num = umCiclista(q, .5); let i = veic(num); const y = V(i, 2), p = [V(i, 0) + Math.sin(y) * frente + Math.cos(y) * lado, V(i, 1) + Math.cos(y) * frente - Math.sin(y) * lado];
  g.e.jogo_vai(g.j, ...p, y, 14); anda(1); g.e.jogo_tomba(g.j, ...v); assert.ok(g.n(49) > 0, 'não caiu: o caso não prova nada'); const de = eu(); let perto = 9, quadril = 0;
  for (let k = 0; k < 240 && g.n(49) > 0; k++) {
    anda(1); assert.ok([g.n(3), g.n(4), g.n(47)].every(Number.isFinite), 'o corpo ficou sem lugar no mundo');
    i = veic(num); if (i >= 0) perto = Math.min(perto, dist(eu(), [V(i, 0), V(i, 1)])); if (k >= 20 && k < 32) quadril = Math.max(quadril, A(0, 121) - g.n(47));
  }
  if (perto < 2) assert.ok(quadril < .6, `o corpo não ficou no chão: um segundo depois o quadril estava a ${quadril.toFixed(2)} m`);
  rentes += perto < 2; assert.ok(dist(eu(), de) < 6, `o corpo foi parar a ${dist(eu(), de).toFixed(1)} m de onde caiu`);
})).then(() => assert.ok(rentes, 'nenhuma bicicleta passou perto do corpo: o caso não prova nada')));

let trombadas = 0;
test('709dc5b0: correndo contra a bicicleta de um morador, o jogador não passa por dentro dela', () => paraTodo(8, s => ({ q: s.u(), lado: s.um([-1, 1]), desvio: s.entre(-.3, .3) }), com(({ q, lado, desvio }) => {
  const num = umCiclista(q); let i = veic(num); diante([V(i, 0), V(i, 1)], V(i, 2) + lado * 1.57 + desvio, 2.2); tecla(FRENTE, 1); tecla(CORRE, 1); let fundo = 0, perto = 9;
  try {
    for (let k = 0; k < 75; k++) {
      i = veic(num); if (i < 0 || V(i, 15) < 0 || g.n(49) > 0) break;
      anda(1, 1 / 60); i = veic(num); if (i < 0) break; const [l, f] = noCarro(i, eu()); perto = Math.min(perto, Math.hypot(l, f));
      if (Math.abs(f) < .55) fundo = Math.max(fundo, .5 - Math.abs(l));
    }
  } finally { tecla(FRENTE, 0); tecla(CORRE, 0); }
  trombadas += perto < .9; assert.ok(fundo < .2, `entrou ${fundo.toFixed(2)} m na bicicleta`);
})).then(() => assert.ok(trombadas > 2, `só ${trombadas} chegaram na bicicleta: o caso não prova nada`)));

// ---------- o corpo contra muretas ----------
/** O ponto está dentro de uma parede? jogo_parede olha o meio de um trecho de quatro metros. */
const dentro = (x, y, z) => g.e.jogo_parede(g.j, x - 2, y, z, x + 2, y, z) === .5;
let muretas = 0;
test('0918669d: andando de encontro a uma mureta, o corpo não a atravessa', () => paraTodo(10, s => ({ l: naRua(s.um(DO_CENTRO), s.inteiro(0, 50), s.u()), rumos: Array.from({ length: 16 }, () => s.entre(-3.14, 3.14)) }), com(({ l: [x, z], rumos }) => {
  g.vai(x, z, 0, 14); anda(5); const y = g.n(47);
  for (const r of rumos) { // procura, a partir da rua, o primeiro trecho de mureta: parede na canela e nada na cabeça
    const em = d => [x + Math.sin(r) * d, z + Math.cos(r) * d], chao = d => g.e.jogo_altura(g.j, ...em(d)); let d = 2;
    while (d < 14 && !dentro(em(d)[0], chao(d) + .6, em(d)[1])) d += .1;
    if (d >= 14 || Math.abs(chao(d) - y) > .4 || Math.abs(chao(d - 1.4) - y) > .4 || dentro(em(d)[0], chao(d) + 1.5, em(d)[1]) || [.2, .8, 1.4].some(k => dentro(em(d - k)[0], chao(d - k) + .6, em(d - k)[1]))) continue;
    g.e.jogo_vai(g.j, ...em(d - 1.4), r, 14); tecla(FRENTE, 1); let pior = 0, andou = 0; const de = eu();
    try { for (let k = 0; k < 60; k++) { anda(1, 1 / 30); const p = eu(), h = g.n(47); if (g.n(49) <= 0 && dentro(p[0], h + .6, p[1])) pior++; andou = dist(p, de); } } finally { tecla(FRENTE, 0); }
    muretas += andou > .5; assert.equal(pior, 0, `o corpo passou ${pior} quadros dentro da mureta em ${em(d).map(v => v.toFixed(1))}`); return;
  }
})).then(() => assert.ok(muretas > 2, `só ${muretas} muretas achadas: o caso não prova nada`)));

// ---------- o trânsito ----------
// num jogo só dele: os carros que os outros testes largam na rua mudam a conta
let tr = null; const noDele = f => async c => { if (!tr) { tr = abreJogo(); tr.e.jogo_estado(tr.j, 1); tr.passo(); } const antes = g; g = tr; try { return await f(c); } catch (e) { if (e instanceof WebAssembly.RuntimeError) tr = null; throw e; } finally { g = antes; } };
/** Um minuto do trânsito em volta de um lugar, sem desenhar: por carro, [t, x, z, rumo, rapidez, piso]. */
function transito(l) {
  g.vai(...l, 15); const C = new Map();
  for (let k = 0; k < 1800; k++) {
    g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, 1 / 30); if (k % 3) continue;
    for (const i of carros()) { if (V(i, 4) !== TRANSITO || V(i, 3) >= BICI || Math.hypot(V(i, 0) - g.n(3), V(i, 1) - g.n(4)) > 120) continue; const n = V(i, 14); if (!C.has(n)) C.set(n, []); C.get(n).push([k / 30, V(i, 0), V(i, 1), V(i, 2), V(i, 5), V(i, 7)]); }
  }
  return [...C.values()];
}
const volta = a => Math.atan2(Math.sin(a), Math.cos(a)), emRua = s => ({ l: naRua(s.um(DO_CENTRO), s.inteiro(0, 50), s.u()) });
/** Junta `olha(carros)` de vários lugares, e cobra o total: um carro sozinho pode apanhar de outro. */
async function noTransito(vezes, olha, cobra) { const t = { n: 0, mau: 0 }; tr = null; await paraTodo(vezes, emRua, noDele(({ l }) => { for (const c of transito(l)) olha(c, t); })); cobra(t, t.n ? t.mau / t.n : 0); }
test('629026dd: o trânsito faz as esquinas sem subir na calçada nem raspar', () => noTransito(10, (c, t) => { for (const q of c) { t.n++; t.mau += q[5] < 1 || q[5] > 3; } }, (t, f) => {
  assert.ok(t.n > 8000, 'quase nenhum trânsito: o caso não prova nada'); assert.ok(f < .02, `${(f * 100).toFixed(1)}% do tempo fora da pista`);
}));
test('d8f98bb9: o trânsito termina a curva antes de acelerar', () => noTransito(10, (c, t) => {
  for (let k = 1; k < c.length; k++) { const [a, b] = [c[k - 1], c[k]]; if (b[0] - a[0] > .2 || b[4] < 1 || Math.abs(volta(b[3] - a[3])) / (b[0] - a[0]) < .6) continue; t.n++; t.mau += b[4] > 6.5; }
}, (t, f) => { assert.ok(t.n > 300, 'quase nenhuma curva: o caso não prova nada'); assert.ok(f < .06, `em ${(f * 100).toFixed(0)}% da curva o carro já passa de 23 km/h`); }));
// ---------- a Rua Álvaro Becker ----------
const BECKER = roads.map(([, larg, , , , nome, p]) => ({ larg, nome, p })).filter(r => r.nome === 'Rua Álvaro Becker');
test('440e933d: nada atravessado nas faixas da Rua Álvaro Becker segura o trânsito', () => paraTodo(12, s => ({ r: s.inteiro(0, BECKER.length - 1), k: s.inteiro(0, 30), t: s.u() }), com(({ r, k, t }) => {
  assert.ok(BECKER.length, 'o mapa não tem mais a rua: o caso não prova nada'); const rua = BECKER[r], [x, z, rumo] = naRua(rua, k, t); g.vai(x, z, rumo, 14); anda(3);
  for (let d = -25; d <= 25; d += .4) for (const lado of [-rua.larg / 4, rua.larg / 4]) {
    const px = x + Math.sin(rumo) * d + Math.cos(rumo) * lado, pz = z + Math.cos(rumo) * d - Math.sin(rumo) * lado, i = k % (rua.p.length / 2 - 1) * 2, [x0, z0, x1, z1] = rua.p.slice(i, i + 4), ao = ((px - x0) * (x1 - x0) + (pz - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2);
    if (ao < 0 || ao > 1) continue; const y = g.e.jogo_altura(g.j, px, pz);
    assert.ok(!dentro(px, y + .6, pz), `parede no meio da faixa em ${px.toFixed(1)}, ${pz.toFixed(1)}`);
  }
})));

// ---------- o veículo cujo modelo não chegou, e a sala ----------
/** O recado que a sala manda a quem entra: os amigos e os carros que já estão lá. */
const entraNaSala = (jogo, amigos = [], c = []) => { jogo.e.jogo_sala(jogo.j, 1, 6, 12345); jogo.recado(JSON.stringify({ t: 'ola', i: 2, g: amigos, c, vs: [], h: 15, ha: 0, ch: 0 })); };
const num2 = v => Math.round(v * 100) / 100;
/** Um carro como a sala conta: parado, sem ninguém. */
const carroDaSala = (nid, tipo, x, y, z, yaw) => [nid, 'x', 0, 0, 0, x, y, z, yaw, 0, 0, 0, 0, 0, 0, 0, tipo, 0, 0, 0, 0, 0, 0, 0, 0].map(v => typeof v === 'number' ? num2(v) : v);
// picapes: as que o trânsito ainda não trouxe quando o jogo abre servem para segurar o modelo
let segura = false, h = null, livres = []; const PICAPES = [4, 23, 29, 38, 42, 62, 71], presos = [];
test('eade795e: parado junto ou entrando num veículo cujo modelo não chegou, o corpo não quebra', () => paraTodo(8, s => ({ k: s.inteiro(0, 6), lado: s.um([-1, 1]), f: s.entre(-2.4, 1), pula: s.sim() }), async ({ k, lado, f, pula }) => {
  if (!h) { segura = false; h = abreJogo({ troca: (u, b) => segura && /data\/frota\//.test(u) ? (presos.push(u), null) : b }); h.e.jogo_estado(h.j, 1); h.passo(); segura = true; livres = PICAPES.filter(t => !h.e.jogo_surge(h.j, t)); }
  assert.ok(livres.length, 'todas as picapes já chegaram: o caso não prova nada'); const tipo = livres[k % livres.length];
  const antes = g; g = h;
  try {
    const x = 0, z = -40, nid = 's9-' + (100 + tipo);
    g.vai(x + 14, z, 0, 14); entraNaSala(g, [], [carroDaSala(nid, tipo, x, g.e.jogo_altura(g.j, x, z), z, 0)]); anda(1);
    const i = carros().find(k => V(k, 3) === tipo); assert.ok(i !== undefined, 'o veículo da sala não veio'); const n = V(i, 14); anda(30); // o modelo só é pedido a cada doze quadros
    assert.ok(presos.length && !g.e.jogo_surge(g.j, tipo), 'o modelo chegou: o caso não prova nada');
    g.e.jogo_vai(g.j, x + lado * 1.7, z + f, -lado * 1.57, 14); anda(30); if (pula) { toca(5); anda(40); } toca(ENTRA); anda(150);
    tecla(FRENTE, 1); anda(30); tecla(FRENTE, 0);
    assert.ok([g.n(3), g.n(4), g.n(6)].every(Number.isFinite), 'o corpo ficou sem lugar no mundo'); assert.ok(g.n(7) === 0 || Math.abs(g.n(6) - g.e.jogo_altura(g.j, g.n(3), g.n(4))) < 2.5, 'o corpo não está no chão');
    if (g.n(7) === 0) { toca(ENTRA); anda(150); } assert.ok(veic(n) >= 0, 'o veículo sumiu');
  } catch (e) { if (e instanceof WebAssembly.RuntimeError) { h = null; assert.fail(`o jogo parou junto do veículo sem modelo: ${e.message}`); } throw e; } finally { h?.e.jogo_sala(h.j, 0, 6, 0); g = antes; }
}));

let r = null;
/** Outro jogo, para a sala não sobrar no jogo dos outros testes. */
const naSala = f => async c => {
  if (!r) { r = abreJogo(); r.e.jogo_estado(r.j, 1); r.passo(); } const antes = g; g = r;
  try { return await f(c); } catch (e) { if (e instanceof WebAssembly.RuntimeError) r = null; throw e; } finally { r?.e.jogo_estado(r.j, 1); r?.e.jogo_sala(r.j, 0, 6, 0); g = antes; }
};
const pessoa = (x, y, z, pose) => [x, y, z, 0, pose, 0, 0, 0, 0, 0].map(v => typeof v === 'number' ? num2(v) : v);
let ms = 0; const diz = (p, u = [0, 0, 0]) => { g.recado(JSON.stringify({ t: 'e', i: 1, ms: ms += 66, p, u })); };
test('e5be718a: o amigo da sala que cai aparece no chão, termina onde ele diz que está, e levanta', () => paraTodo(5, s => ({ dx: s.entre(-6, 6), dz: s.entre(-6, 6), rumo: s.entre(-3.14, 3.14), longe: s.entre(1.5, 3) }), naSala(({ dx, dz, rumo, longe }) => {
  const x = 8 + dx, z = -52 + dz; g.vai(x - 4, z - 4, .8, 14); const y = g.e.jogo_altura(g.j, x, z); ms = 0; entraNaSala(g, [{ i: 1, a: 7, p: pessoa(x, y, z, 'idle') }]);
  const amigo = () => gente().find(i => A(i, 9) === 1); const manda = (p, q) => { for (let k = 0; k < q; k++) { diz(p); anda(2, 1 / 30); } };
  manda(pessoa(x, y, z, 'idle'), 30); const id = A(amigo(), 11); assert.ok(A(amigo(), 14) > .6, 'o amigo não está de pé: o caso não prova nada');
  // ele diz que caiu e que foi parar mais adiante
  const fx = x + Math.sin(rumo) * longe, fz = z + Math.cos(rumo) * longe; manda(pessoa(fx, g.e.jogo_altura(g.j, fx, fz), fz, 'down'), 75);
  let i = acha(id); assert.ok(A(i, 14) < .55, `o quadril do amigo ficou a ${A(i, 14).toFixed(2)} m`); const d = dist([A(i, 0), A(i, 1)], [fx, fz]); assert.ok(d < 1.1, `caiu a ${d.toFixed(1)} m de onde ele diz que está`);
  manda(pessoa(fx, g.e.jogo_altura(g.j, fx, fz), fz, 'idle'), 90); i = acha(id); assert.ok(A(i, 14) > .6, 'o amigo não levantou');
})));
let cobertos = 0, sentidos = 0;
test('e5be718a: o carro que passa em cima de um corpo caído mexe com ele, em vez de atravessá-lo', () => paraTodo(12, s => ({ h: s.entre(-3.14, 3.14), v: s.entre(6, 9), lado: s.um([-.7, .7]) }), com(({ h, v, lado }) => {
  const x = 0, z = -40; levanta(); g.vai(x, z, h, 14); anda(5); diante([x - Math.sin(h) * 5, z - Math.cos(h) * 5], h - 1.57, 6); const num = surge(1), empurra = () => { g.e.jogo_empurra(g.j, veic(num), v); anda(1); };
  for (let k = 0; k < 6; k++) empurra(); // o corpo cai na linha em que o carro já vem andando, do lado de uma roda
  const i = veic(num), a = V(i, 2); g.e.jogo_vai(g.j, V(i, 0) + Math.sin(a) * 6.5 + Math.cos(a) * lado, V(i, 1) + Math.cos(a) * 6.5 - Math.sin(a) * lado, h, 14); g.e.jogo_tomba(g.j, 0, 1, 0);
  let embaixo = false, baixo, antes, sobe = 0, arrasta = 0;
  for (let k = 0; k < 50; k++) {
    empurra(); const [l, f] = noCarro(veic(num), eu()), p = eu(), passo = antes ? dist(p, antes) : 0; antes = p; if (Math.abs(f) > 2.2 || Math.abs(l) > 1.2) continue;
    embaixo = true; const q = A(0, 121) - g.n(47); baixo ??= q; sobe = Math.max(sobe, q - baixo); arrasta += passo > .08 && passo < .5; // o passo grande é o de quem se levanta
  }
  if (embaixo) { cobertos++; sentidos += sobe > .15 || arrasta >= 3; }
})).then(() => { assert.ok(cobertos > 3, 'o carro não passou em cima de ninguém: o caso não prova nada'); assert.ok(sentidos >= cobertos * .3, `o carro passou em cima de ${cobertos} corpos e só mexeu com ${sentidos}`); }));

test('65f8df0d: na tela do amigo, a bicicleta aparece onde está agora, e não no passado', () => paraTodo(6, s => ({ x: s.entre(-10, 10), z: s.entre(-55, -30), rumo: s.entre(-3.14, 3.14), v: s.entre(3, 6), cada: s.um([2, 6, 12]) }), naSala(({ x, z, rumo, v, cada }) => {
  g.vai(x + 8, z + 8, 0, 14); entraNaSala(g, [{ i: 1, a: 7, p: pessoa(x + 20, 0, z, 'idle') }]); const s = Math.sin(rumo), c = Math.cos(rumo), y = g.e.jogo_altura(g.j, x, z), em = t => [x + s * v * t, z + c * v * t]; let pior = 0, t = 0;
  for (let k = 0; k < 90; k++) {
    if (k % cada === 0) { const [px, pz] = em(t - .04); g.recado(JSON.stringify({ t: 'e', i: 1, ms: num2(1000 + t * 1000), c: [], v: [['s9-7', 'bici', ...[px, y, pz, rumo, 0, 0, s * v, 0, c * v, 0, 0, BICI + 1, 0, 0, 0, 0].map(num2), { c: 0, g: 5, d: 4 }]], p: pessoa(x + 20, 0, z, 'idle'), u: [0, 0, 0] })); }
    anda(1, 1 / 60); t += 1 / 60; const i = carros().find(n => V(n, 3) === BICI + 1 && V(n, 10) > 0); assert.ok(i !== undefined, 'a bicicleta da sala não veio: o caso não prova nada');
    if (k > 45) pior = Math.max(pior, dist([V(i, 0), V(i, 1)], em(t)));
  }
  assert.ok(pior < .45, `a ${v.toFixed(1)} m/s apareceu a ${pior.toFixed(2)} m de onde está`);
})));

test('33981c59: na sala o mundo segue atrás do menu de pausa; sozinho, para', () => paraTodo(3, s => emRua(s), naSala(({ l }) => {
  const anda_ = () => { const de = new Map(carros().filter(i => V(i, 4) === TRANSITO).map(i => [V(i, 14), [V(i, 0), V(i, 1)]])), hora = g.n(15); anda(90); return { carros: [...de].reduce((m, [n, p]) => veic(n) < 0 ? m : Math.max(m, dist(p, [V(veic(n), 0), V(veic(n), 1)])), 0), hora: g.n(15) - hora }; };
  g.vai(...l, 14); anda(30); const jogando = anda_(); assert.ok(jogando.carros > 2, 'nenhum carro andando: o caso não prova nada');
  g.e.jogo_estado(g.j, 2); const so = anda_(); assert.ok(so.carros < .01, `sozinho e em pausa, um carro andou ${so.carros.toFixed(1)} m`);
  entraNaSala(g); anda(5); const junto = anda_(); assert.ok(junto.carros > 2, `na sala e em pausa, o trânsito parou (${junto.carros.toFixed(2)} m em 3 s)`); assert.ok(junto.hora > so.hora, 'na sala o relógio não seguiu');
})));

// ---------- a área rural ----------
/** O relevo de onde saem os pedaços que o jogo baixa: um ponto a cada 4 m. */
function relevo() {
  const w = JSON.parse(le('game/data/world.json')), b = zlib.gunzipSync(le('game/data/height.bin')), n = b.length / 2, N = w.N, a = new Float64Array(n);
  for (let k = 0; k < n; k++) { const e = b[k] | b[n + k] << 8; a[k] = e & 1 ? -(e >> 1) - 1 : e >> 1; }
  for (let k = 0; k < n; k++) if (k % N) a[k] += a[k - 1]; for (let k = N; k < n; k++) a[k] += a[k - N];
  const H = (i, j) => a[j * N + i] / 50, alt = (x, z) => { const u = (x - w.X0) / 4, v = (z - w.Z0) / 4, i = u | 0, j = v | 0, p = u - i, q = v - j; return p + q < 1 ? H(i, j) + (H(i + 1, j) - H(i, j)) * p + (H(i, j + 1) - H(i, j)) * q : H(i + 1, j + 1) + (H(i, j + 1) - H(i + 1, j + 1)) * (1 - p) + (H(i + 1, j) - H(i + 1, j + 1)) * (1 - q); };
  return { H, alt, i: x => Math.round((x - w.X0) / 4), j: z => Math.round((z - w.Z0) / 4) };
}
let T, rurais; const campo = () => { T ??= relevo(); rurais ??= JSON.parse(le('game/blood/quadras.json')).filter(q => q && /^(q_)?b_(sitio|resto)/.test(q.nome)); };
const obrasDe = q => q.obras.filter(o => !o.cola && o.solidos);
/** O ponto do mapa em (x ao longo da frente, z para o fundo) de uma obra. */
const naObra = (o, x, z) => { const [ax, az] = o.a, L = Math.hypot(o.b[0] - ax, o.b[1] - az), c = (o.b[0] - ax) / L, s = (o.b[1] - az) / L; return [ax + c * x - s * z, az + s * x + c * z]; };
const sorteiaQuadras = s => { campo(); return { q: Array.from({ length: 60 }, () => s.inteiro(0, rurais.length - 1)) }; };

let comparados = 0;
test('o relevo que o jogo mostra é o do height.bin, de onde saem as medidas das construções rurais', () => paraTodo(5, s => { campo(); return { q: s.inteiro(0, rurais.length - 1) }; }, com(({ q }) => {
  const o = obrasDe(rurais[q])[0]; if (!o) return; const [x, z] = naObra(o, 0, 6); levanta(); g.vai(x, z); anda(3);
  for (const d of [0, 3, 6]) { const [px, pz] = naObra(o, d, 6); if (g.e.jogo_piso(g.j, px, pz) === 0) comparados++, assert.ok(Math.abs(g.e.jogo_altura(g.j, px, pz) - T.alt(px, pz)) < .15, `em ${px.toFixed(1)}, ${pz.toFixed(1)} o jogo mostra outro chão`); }
})).then(() => assert.ok(comparados > 3, 'quase nada comparado: o caso não prova nada')));
test('530b206f: construção rural de encosta não fica com um canto enterrado no morro', () => paraTodo(3, sorteiaQuadras, ({ q }) => {
  let n = 0, fundas = 0, pior = '';
  for (const k of q) for (const o of obrasDe(rurais[k])) for (const [x0, x1, z0, z1, , alto] of o.solidos) {
    if (alto < 2.2 || (x1 - x0) * (z1 - z0) < 8) continue; n++;
    const enterra = Math.max(...[x0, x1].flatMap(x => [z0, z1].map(z => T.alt(...naObra(o, x, z))))) - o.y; if (enterra > 1.5) { fundas++; pior = `${rurais[k].nome}: ${enterra.toFixed(1)} m`; }
  }
  assert.ok(n > 300, 'poucas construções: o caso não prova nada'); assert.ok(fundas / n < .025, `${fundas} de ${n} corpos com um canto mais de 1,5 m dentro do morro, como ${pior}`);
}));
test('8a99c51b: a encosta em volta das construções rurais sai lisa, sem morrinho', () => paraTodo(3, sorteiaQuadras, ({ q }) => {
  const perto = new Set(), sob = new Set();
  for (const k of q) for (const o of obrasDe(rurais[k])) { const i0 = T.i((o.a[0] + o.b[0]) / 2), j0 = T.j((o.a[1] + o.b[1]) / 2); for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) { const c = (j0 + j) * 65536 + i0 + i; perto.add(c); if (i * i + j * j < 9) sob.add(c); } }
  const memo = new Map(), fundo = (i, j) => { const c = j * 65536 + i; let v = memo.get(c); if (v === undefined) { v = 1e9; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) v = Math.min(v, T.H(i + a, j + b)); memo.set(c, v); } return v; };
  let n = 0, m = 0;
  for (const c of perto) { if (sob.has(c)) continue; const i = c % 65536, j = (c - i) / 65536; let topo = -1e9; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) topo = Math.max(topo, fundo(i + a, j + b)); n++; m += T.H(i, j) - topo > .8; } // o que sobra acima de um chão alisado a 20 m
  assert.ok(n > 20000, 'pouco chão olhado: o caso não prova nada'); assert.ok(m / n < .0095, `${(m / n * 100).toFixed(2)}% do chão em volta é morrinho`);
}));
