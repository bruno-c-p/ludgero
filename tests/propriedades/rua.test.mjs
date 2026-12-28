// Trânsito e gente na rua: o que já quebrou com carro largado, viatura, pedestre, amigo da sala e moto da praça.
// As cenas são montadas com o jogo parado no lugar e andam com jogo_simula, que não povoa de novo: só o que está ali se mexe.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo, Sorte } from './base.mjs'; import { A, abre, anda, g, lugar, noJogo, V } from './cidade.mjs';

const CAIDO = 4, FOGE = 3, AMIGO = 6, ENTRA = 6, FUSCA = 2, CG = 13, MEIA = Math.PI / 2;
const carros = () => Array.from({ length: g.n(14) }, (_, i) => i), povo = () => Array.from({ length: g.n(18) }, (_, i) => i);
const acha = num => carros().find(i => V(i, 14) === num) ?? -1, gente = id => povo().find(i => A(i, 11) === id) ?? -1;
const roda = (seg, antes = () => { }, depois = () => { }, dt = 1 / 30) => { for (let t = 0; t < seg - 1e-9; t += dt) { antes(t); g.e.jogo_simula(g.j, dt); if (depois(t, dt) === false) return; } };
// o lugar em volta, sempre como o jogo o monta, e a pé
const vai = (x, z, yaw = 0) => { g.e.jogo_perdoa(g.j); g.vai(x, z, yaw, 15); };
const PRACAS = [[60, -85], [-42, -140], [200, -60], [41, -28], [0, -30], [-20, -90]];

// ---- sala de mentira: o jogo só ouve recados
let ms = 1000;
const diz = m => g.recado(JSON.stringify(m)), sai = () => g.e.jogo_sala(g.j, 0, 0, 0);
const entra = () => { g.e.jogo_sala(g.j, 1, 3, 77); diz({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 }); };
const amigoEm = ([x, y, z]) => diz({ t: 'e', i: 2, ms: ms += 33, c: [], v: [], r: [], p: [x, y, z, 0, 'idle', 0, 0, 0, '0', 0], u: [0, 0, 0] });

// ---- carros postos onde a cena pede
/** Um veículo vazio em (x, z), apontado para `a`; devolve o número dele. O jogador sai de perto depois. */
const larga = (x, z, a, tipo = FUSCA) => {
  const y = a - MEIA, px = x - Math.sin(y) * 6, pz = z - Math.cos(y) * 6; g.e.jogo_vai(g.j, px, pz, y, 15);
  for (let i = 0; !g.e.jogo_surge(g.j, tipo); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); }
  g.e.jogo_vai(g.j, x - Math.cos(a) * 40, z + Math.sin(a) * 40, y, 15); return V(g.n(14) - 1, 14);
};
/** (x, z) a `f` metros à frente e `l` à direita do veículo `i` (o `l` do motorista, em transito.blood). */
const frente = (i, f, l = 0) => { const a = V(i, 2); return [V(i, 0) + Math.sin(a) * f + Math.cos(a) * l, V(i, 1) + Math.cos(a) * f - Math.sin(a) * l]; };
/** Alguém do trânsito vindo depressa, sem curva de sinal nem ninguém pela frente; nulo se ali não há. */
const vindo = (s, serve = () => true) => {
  for (let k = 0; k < 12; k++) {
    vai(...PRACAS[s.inteiro(0, PRACAS.length - 1)]); roda(1 + s.u() * 2);
    const l = carros().filter(i => V(i, 4) === 2 && V(i, 5) > 6.5 && V(i, 10) === 0 && serve(i) && Math.hypot(V(i, 0) + 55, V(i, 1) + 148) > 90 && carros().every(k => { if (k === i) return true; const a = V(i, 2), x = V(k, 0) - V(i, 0), z = V(k, 1) - V(i, 1), f = x * Math.sin(a) + z * Math.cos(a); return f < -8 || f > 45 || Math.abs(x * Math.cos(a) - z * Math.sin(a)) > 5; }));
    if (l.length) return V(s.um(l), 14);
  }
  return null;
};
const sorte = s => ({ s: s.inteiro(1, 1e9) });

// ---------- trânsito ----------

let batidas = 0;
// um encostão de raspão ainda acontece hoje (tests/blood/parado.mjs também o tolera): a regra é não bater com força
test('c6b4335c: um carro no meio-fio não esconde de quem dirige o que está largado na faixa, e ninguém bate nele com força', async () => {
  let provados = 0;
  await paraTodo(30, sorte, noJogo(async (_, { s }) => {
    const S = new Sorte(s), q = vindo(S, i => Math.abs(V(i, 3) - 60) > 20); if (q === null) return;
    // quanto de lado fica um fusca encostado nele: a largura dos dois
    let i = acha(q); const a = V(i, 2), D = Math.min(28, Math.max(18, V(i, 5) * 2.2)), alvo = frente(i, D), perto = frente(i, D - 5);
    const meio = larga(...frente(i, D - 5, 6), a); i = acha(q); g.e.jogo_encosta(g.j, i, acha(meio), 1); const larguras = Math.hypot(V(acha(meio), 0) - V(i, 0), V(acha(meio), 1) - V(i, 1)) - .1;
    // o do meio-fio fica a 15 cm de raspar: perto, mas fora do caminho
    const faixa = larga(...alvo, a), lado = larga(perto[0] + Math.cos(a) * (larguras + .18), perto[1] - Math.sin(a) * (larguras + .18), a); if (acha(q) < 0 || acha(faixa) < 0 || acha(lado) < 0) return;
    const l0 = [V(acha(faixa), 0), V(acha(faixa), 1)]; let forca = 0, andou = 0;
    roda(6, () => { }, () => { const e = acha(faixa), w = acha(q); if (e < 0 || w < 0) return false; andou = Math.max(andou, Math.hypot(V(w, 0) - alvo[0], V(w, 1) - alvo[1]) < 6 ? 1 : 0); if (Math.hypot(V(e, 0) - l0[0], V(e, 1) - l0[1]) > .05) forca = Math.max(forca, V(e, 5)); });
    provados++; batidas += andou; assert.ok(forca < 1.5, `bateu no largado da faixa e o empurrou a ${forca.toFixed(1)} m/s`);
  }));
  assert.ok(provados && batidas, 'ninguém chegou ao carro largado: o caso não prova nada');
});

test('f7102f6d: caminhão com um carro largado já do lado da carroceria segue viagem', async () => {
  let provados = 0;
  await paraTodo(3, sorte, noJogo(async (_, { s }) => {
    const S = new Sorte(s), q = vindo(S, i => V(i, 3) >= 52 && V(i, 3) < 72); if (q === null) return;
    let i = acha(q); const a = V(i, 2);
    const molde = larga(...frente(i, 0, 12), a); i = acha(q); g.e.jogo_encosta(g.j, i, acha(molde), 1); const larguras = Math.hypot(V(acha(molde), 0) - V(i, 0), V(acha(molde), 1) - V(i, 1)) - .1, lado = S.um([-1, 1]);
    // o molde vai embora, o caminhão quase para e o carro aparece encostado na carroceria, atrás da cabine
    g.e.jogo_empurra(g.j, i, 1); const outro = larga(...frente(i, -S.entre(.3, 1.5), lado * (larguras + .02)), a); i = acha(q); if (i < 0 || acha(outro) < 0) return;
    const de = [V(i, 0), V(i, 1)]; roda(6); i = acha(q); if (i < 0) return; const d = Math.hypot(V(i, 0) - de[0], V(i, 1) - de[1]);
    provados++; assert.ok(d > 12, `o caminhão andou só ${d.toFixed(1)} m em 6 s e está a ${V(i, 5).toFixed(1)} m/s`);
  }));
  assert.ok(provados, 'nenhum caminhão no trânsito: o caso não prova nada');
});

test('2b8b506f: o trânsito não freia por quem está muitos metros abaixo, como quem nada sob a ponte', async () => {
  let provados = 0;
  await paraTodo(4, s => ({ ...sorte(s), fundo: s.entre(5, 12), d: s.entre(14, 20) }), noJogo(async (_, { s, fundo, d }) => {
    /** A menor rapidez de quem passa por um amigo posto `abaixo` metros sob a pista, no caminho. */
    const passa = async abaixo => {
      const q = vindo(new Sorte(s)); if (q === null) return null; entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' });
      let i = acha(q); const [x, z] = frente(i, d), p = [x, V(i, 11) - abaixo, z]; let menor = 99, passou = false;
      roda(3, () => amigoEm(p), () => { const w = acha(q); if (w < 0) return false; const a = V(w, 2), f = (x - V(w, 0)) * Math.sin(a) + (z - V(w, 1)) * Math.cos(a); if (f > -2) menor = Math.min(menor, V(w, 5)); else passou = true; return !passou; });
      sai(); return { menor, passou };
    };
    const emCima = await passa(0); if (!emCima || emCima.menor > 2) return; const embaixo = await passa(fundo); if (!embaixo) return;
    provados++; assert.ok(embaixo.passou && embaixo.menor > 3, `com alguém ${fundo.toFixed(1)} m abaixo, caiu para ${embaixo.menor.toFixed(1)} m/s${embaixo.passou ? '' : ' e não passou'}`);
  }));
  assert.ok(provados, 'ninguém parou para quem está na pista, então nada se sabe do de baixo: o caso não prova nada');
});

// ---------- viaturas ----------

test('c086cd4c: a contagem de viaturas inclui as que andam na rua sem serviço, e não as vazias', () => paraTodo(3, s => ({ l: s.um(PRACAS), n: s.inteiro(1, 3) }), noJogo((_, { l, n }) => {
  vai(...l); const antes = g.n(22), nums = [];
  for (let k = 0; k < n; k++) { g.e.jogo_vai(g.j, l[0] + k * 9, l[1], 0, 15); for (let i = 0; !g.e.jogo_surge(g.j, FUSCA | 512); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); } nums.push(V(g.n(14) - 1, 14)); }
  anda(45); const com = nums.filter(q => acha(q) >= 0 && V(acha(q), 4) >= 2), livres = com.filter(q => V(acha(q), 4) === 2);
  assert.ok(livres.length, 'nenhuma saiu de serviço: o caso não prova nada'); assert.ok(g.n(22) >= com.length && g.n(22) <= com.length + antes, `${g.n(22)} viaturas contadas, com ${com.length} na rua (${livres.length} sem serviço)`);
})));

// ---------- gente ----------

test('31374294: quem chega em cima de canteiro ou degrau já aparece na altura certa, sem subir aos poucos', async () => {
  let altos = 0; abre();
  await paraTodo(80, s => ({ l: s.sim() ? [s.entre(-90, 90), s.entre(-120, 40)] : lugar(s).slice(0, 2), yaw: s.entre(-3, 3) }), noJogo((_, { l, yaw }) => {
    g.e.jogo_vai(g.j, l[0], l[1], yaw, 15); for (let i = 0; g.n(50) !== 1; i++) { assert.ok(i < 900, 'não montou'); g.passo(.05); }
    // como nasceu, depois do primeiro passo dele, e um terço de segundo depois
    const le = () => new Map(povo().map(i => [A(i, 11), [A(i, 0), A(i, 1), A(i, 2), A(i, 5)]])), nasceu = le(); g.e.jogo_simula(g.j, 1 / 60); const um = le(); roda(.3, () => { }, () => { }, 1 / 60); const depois = le();
    for (const [id, [x, z, y, faz]] of um) {
      const d = depois.get(id), n = nasceu.get(id); if (!d || !n || faz === CAIDO || d[3] === CAIDO || Math.hypot(d[0] - x, d[1] - z) > .35 || Math.hypot(x - l[0], z - l[1]) > 60) continue;
      // andou só uma parte do caminho no primeiro passo e o resto depois: estava subindo aos poucos
      altos += Math.abs(d[2] - n[2]) > .08; assert.ok(!(Math.abs(y - n[2]) > .015 && Math.abs(d[2] - y) > .05 && (y - n[2]) * (d[2] - y) > 0), `nasceu a ${n[2].toFixed(2)} m, apareceu a ${y.toFixed(2)} e só depois chegou a ${d[2].toFixed(2)}, em (${x.toFixed(0)}, ${z.toFixed(0)})`);
    }
  }));
  assert.ok(altos, 'ninguém chegou em cima de um degrau: o caso não prova nada');
});

// quem fica preso numa quina acaba no mesmo ponto de outro preso ali: por isso só conta quem está mesmo correndo
test('6b600ec2: quem foge não corre por dentro de outra pessoa', async () => {
  let cruzaram = 0; abre();
  await paraTodo(24, s => ({ x: s.entre(-40, 40), z: s.entre(-60, 0), yaw: s.entre(-3, 3) }), noJogo((_, { x: px, z: pz, yaw }) => {
    sai(); vai(px, pz, yaw); anda(60); entra(); const x = g.n(3), y = g.n(6), z = g.n(4); diz({ t: 's', i: 2, p: [x, y + 1, z, x, y, z] });
    const juntos = new Map(), rastro = new Map(); let pior = 0, quem = '';
    // correndo: saiu mais de um metro e meio do lugar no último segundo
    const corre = i => { const h = rastro.get(A(i, 11)); return h.length > 30 && Math.hypot(h.at(-1)[0] - h.at(-31)[0], h.at(-1)[1] - h.at(-31)[1]) > 1.5; };
    roda(5, () => { }, (_, dt) => {
      for (const i of povo()) { const id = A(i, 11); if (!rastro.has(id)) rastro.set(id, []); rastro.get(id).push([A(i, 0), A(i, 1)]); }
      const f = povo().filter(i => A(i, 5) === FOGE && Math.hypot(A(i, 0) - x, A(i, 1) - z) < 45 && corre(i)), agora = new Set();
      for (const a of f) for (const b of f) if (A(a, 11) < A(b, 11) && Math.abs(A(a, 2) - A(b, 2)) < 1) { const d = Math.hypot(A(a, 0) - A(b, 0), A(a, 1) - A(b, 1)), k = `${A(a, 11)} e ${A(b, 11)}`; cruzaram += d < .8; if (d < .4) { agora.add(k); juntos.set(k, (juntos.get(k) || 0) + dt); if (juntos.get(k) > pior) { pior = juntos.get(k); quem = k; } } }
      for (const k of juntos.keys()) if (!agora.has(k)) juntos.delete(k);
    });
    sai(); assert.ok(pior < .7, `${quem} correram ${pior.toFixed(1)} s um dentro do outro`);
  }));
  assert.ok(cruzaram, 'ninguém se aproximou de ninguém na fuga: o caso não prova nada');
});

/** Entra no veículo em (x, z). */
const monta = (x, z) => { vai(x, z); g.e.jogo_tecla(g.j, ENTRA, 1); g.e.jogo_tecla(g.j, ENTRA, 0); roda(5); assert.equal(g.n(7), 0, 'não entrou no carro: o caso não prova nada'); return carros().find(i => V(i, 4) === 1); };

test('31fe3da8: amigo da sala não sai correndo quando o jogador atropela alguém perto dele', async () => {
  let fugiram = 0, atropelos = 0;
  await paraTodo(3, s => ({ q: s.u(), longe: s.entre(3, 9), lado: s.um([-1, 1]), v: s.entre(8, 12) }), noJogo((_, { q, longe, lado, v }) => {
    abre(); // o susto do caso anterior esvaziaria a praça
    vai(60, -85); const posto = larga(60, -85, 0); let c = monta(60 + 2, -85); assert.equal(V(c, 14), posto, 'entrou em outro carro: o caso não prova nada'); const num = posto;
    const em_pe = i => A(i, 5) !== CAIDO && A(i, 5) !== AMIGO && Math.hypot(A(i, 0) - g.n(3), A(i, 1) - g.n(4)) < 80, vizinhos = i => povo().filter(k => k !== i && em_pe(k) && Math.hypot(A(k, 0) - A(i, 0), A(k, 1) - A(i, 1)) < 11).length;
    const P = povo().filter(i => em_pe(i) && vizinhos(i)); assert.ok(P.length, 'ninguém com companhia por perto: o caso não prova nada'); const vit = A(P[Math.floor(q * P.length)], 11); let i = gente(vit);
    const rumo = Math.atan2(A(i, 0) - g.n(3), A(i, 1) - g.n(4)), p = [A(i, 0) + Math.cos(rumo) * longe * lado, A(i, 2), A(i, 1) - Math.sin(rumo) * longe * lado];
    entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' }); roda(.5, () => amigoEm(p)); const amigo = () => povo().find(k => A(k, 9) === 2) ?? -1; let k = amigo(); assert.ok(k >= 0 && Math.hypot(A(k, 0) - p[0], A(k, 1) - p[2]) < 1, 'o amigo não apareceu: o caso não prova nada');
    i = gente(vit); const x = A(i, 0), z = A(i, 1); g.e.jogo_poe(g.j, x - Math.sin(rumo) * 2.6, z - Math.cos(rumo) * 2.6, rumo); c = acha(num); g.e.jogo_empurra(g.j, c, v);
    let caiu = false, correu = false, pior = 0; roda(2, () => amigoEm(p), () => { const a = gente(vit); caiu ||= a >= 0 && A(a, 5) === CAIDO; correu ||= povo().some(b => A(b, 5) === FOGE); const f = amigo(); if (f >= 0) { pior = Math.max(pior, Math.hypot(A(f, 0) - p[0], A(f, 1) - p[2])); assert.equal(A(f, 5), AMIGO, `o amigo, a ${longe.toFixed(1)} m do atropelado, virou pedestre em fuga`); } });
    sai(); atropelos += caiu; fugiram += caiu && correu; assert.ok(pior < 1, `o amigo foi parar a ${pior.toFixed(1)} m de onde está`);
  }));
  assert.ok(atropelos && fugiram, `${atropelos} atropelamentos e ${fugiram} sustos: o caso não prova nada`);
});

// ---------- a moto da praça ----------

// marcos.blood: a CG da fila perto da praça, a oitava dos FIXOS; na sala ela é `v-<número da vaga>`
const CG_EM = [43.62, -53.28], CG_VAGA = 0x40000000 + 1000 + 8;
const motosNaVaga = () => carros().filter(i => V(i, 3) === CG && V(i, 4) === 0 && Math.hypot(V(i, 0) - CG_EM[0], V(i, 1) - CG_EM[1]) < 1.5).length;
/** Muito depois, o lugar é montado de novo: quantas CG há no jogo perto da praça. */
const volta = () => { g.e.jogo_idade(g.j, 1e5, 5000 + ms / 1000); vai(CG_EM[0] + 14, CG_EM[1] + 14); anda(30); return { vaga: motosNaVaga(), paradas: carros().filter(i => V(i, 3) === CG && V(i, 4) !== 2 && Math.hypot(V(i, 0) - CG_EM[0], V(i, 1) - CG_EM[1]) < 90).length }; };
const paradas = () => carros().filter(i => V(i, 3) === CG && V(i, 4) !== 2 && Math.hypot(V(i, 0) - CG_EM[0], V(i, 1) - CG_EM[1]) < 90).length;
/** Jogo novo na praça, com a CG no lugar; devolve quantas CG paradas há em volta. */
const praca = () => { vai(CG_EM[0] + 6, CG_EM[1] + 6); anda(10); assert.equal(motosNaVaga(), 1, 'a moto da praça não está lá: o caso não prova nada'); return paradas(); };
const mesma = antes => { vai(CG_EM[0] + 14, CG_EM[1] + 14); anda(20); assert.equal(motosNaVaga(), 0, 'nasceu outra CG no lugar de onde esta saiu'); assert.ok(paradas() <= antes, `eram ${antes} CG paradas e agora são ${paradas()}`); };
// muito depois: a sala guarda a vaga por dez minutos
const tempoPassa = () => g.e.jogo_idade(g.j, 1e5, 5000);

test('2b8b506f: a moto da praça que um amigo leva embora continua sendo a mesma, e outra não nasce no lugar', () => paraTodo(1, s => ({ dx: s.entre(20, 45), dz: s.entre(20, 45) }), async ({ dx, dz }) => {
  abre(); await noJogo(() => {
    const antes = praca(), i = carros().find(i => V(i, 3) === CG && Math.hypot(V(i, 0) - CG_EM[0], V(i, 1) - CG_EM[1]) < 1.5), y = V(i, 11);
    entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' });
    diz({ t: 'e', i: 2, ms: ms += 33, c: [['v-' + CG_VAGA, 'cg160', 0x9C1008, 0, 0, CG_EM[0] + dx, y, CG_EM[1] + dz, 1, 0, 0, 0, 0, 0, 0, 0, CG, 0, 0, 0, 0]], v: [], r: [], p: [], u: [0, 0, 0] });
    roda(.5); assert.equal(motosNaVaga(), 0, 'o amigo não levou a moto: o caso não prova nada'); sai(); tempoPassa(); mesma(antes);
  })();
}));

test('2b8b506f: a moto da praça que cai andando continua sendo a mesma, e outra não nasce no lugar', () => paraTodo(1, s => ({ dx: s.entre(-1, 1) }), async ({ dx }) => {
  abre(); await noJogo(() => {
    const antes = praca(); const c = monta(CG_EM[0] + dx * .2, CG_EM[1] + 1); assert.equal(V(c, 3), CG, 'não subiu na CG: o caso não prova nada'); const num = V(c, 14);
    for (const k of [0, 4]) g.e.jogo_tecla(g.j, k, 1); let caiu = false; try { roda(20, () => g.e.jogo_perdoa(g.j), () => { caiu = g.n(7) === 1; return !caiu; }); } finally { for (const k of [0, 4]) g.e.jogo_tecla(g.j, k, 0); }
    assert.ok(caiu, 'não caiu da moto: o caso não prova nada'); roda(1); assert.ok(acha(num) >= 0 && motosNaVaga() === 0, 'a moto caiu no próprio lugar: o caso não prova nada'); tempoPassa(); mesma(antes);
  })();
}));
