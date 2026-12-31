import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo, Sorte } from './base.mjs'; import { A, abre, anda, g, lugar, noJogo, V } from './cidade.mjs';

const CAIDO = 4, FOGE = 3, AMIGO = 6, ENTRA = 6, FUSCA = 2, CG = 13, MEIA = Math.PI / 2;
const carros = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), povo = () => Array.from({ length: g.n(GAME.personCount) }, (_, i) => i);
const acha = num => carros().find(i => V(i, VEHICLE.id) === num) ?? -1, gente = id => povo().find(i => A(i, PERSON.id) === id) ?? -1;
const roda = (seg, antes = () => { }, depois = () => { }, dt = 1 / 30) => { for (let t = 0; t < seg - 1e-9; t += dt) { antes(t); g.e.jogo_simula(g.j, dt); if (depois(t, dt) === false) return; } };
const vai = (x, z, yaw = 0) => { g.e.jogo_perdoa(g.j); g.vai(x, z, yaw, 15); };
const PRACAS = [[60, -85], [-42, -140], [200, -60], [41, -28], [0, -30], [-20, -90]];

let ms = 1000;
const diz = m => g.recado(JSON.stringify(m)), sai = () => g.e.jogo_sala(g.j, 0, 0, 0);
const entra = () => { g.e.jogo_sala(g.j, 1, 3, 77); diz({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 }); };
const amigoEm = ([x, y, z]) => diz({ t: 'e', i: 2, ms: ms += 33, c: [], v: [], r: [], p: [x, y, z, 0, 'idle', 0, 0, 0, '0', 0], u: [0, 0, 0] });

const larga = (x, z, a, tipo = FUSCA) => {
  const y = a - MEIA, px = x - Math.sin(y) * 6, pz = z - Math.cos(y) * 6; g.e.jogo_vai(g.j, px, pz, y, 15);
  for (let i = 0; !g.e.jogo_surge(g.j, tipo); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); }
  g.e.jogo_vai(g.j, x - Math.cos(a) * 40, z + Math.sin(a) * 40, y, 15); return V(g.n(GAME.vehicleCount) - 1, VEHICLE.id);
};
const frente = (i, f, l = 0) => { const a = V(i, VEHICLE.heading); return [V(i, VEHICLE.x) + Math.sin(a) * f + Math.cos(a) * l, V(i, VEHICLE.z) + Math.cos(a) * f - Math.sin(a) * l]; };
const vindo = (s, serve = () => true) => {
  for (let k = 0; k < 12; k++) {
    vai(...PRACAS[s.inteiro(0, PRACAS.length - 1)]); roda(1 + s.u() * 2);
    const l = carros().filter(i => V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.speed) > 6.5 && V(i, VEHICLE.simulatedBy) === 0 && serve(i) && Math.hypot(V(i, VEHICLE.x) + 55, V(i, VEHICLE.z) + 148) > 90 && carros().every(k => { if (k === i) return true; const a = V(i, VEHICLE.heading), x = V(k, VEHICLE.x) - V(i, VEHICLE.x), z = V(k, VEHICLE.z) - V(i, VEHICLE.z), f = x * Math.sin(a) + z * Math.cos(a); return f < -8 || f > 45 || Math.abs(x * Math.cos(a) - z * Math.sin(a)) > 5; }));
    if (l.length) return V(s.um(l), VEHICLE.id);
  }
  return null;
};
const sorte = s => ({ s: s.inteiro(1, 1e9) });

let batidas = 0;
test('1d0019ad: um carro no meio-fio não esconde de quem dirige o que está largado na faixa, e ninguém bate nele com força', async () => {
  let provados = 0;
  await paraTodo(30, sorte, noJogo(async (_, { s }) => {
    const S = new Sorte(s), q = vindo(S, i => Math.abs(V(i, VEHICLE.model) - 60) > 20); if (q === null) return;
    let i = acha(q); const a = V(i, VEHICLE.heading), D = Math.min(28, Math.max(18, V(i, VEHICLE.speed) * 2.2)), alvo = frente(i, D), perto = frente(i, D - 5);
    const meio = larga(...frente(i, D - 5, 6), a); i = acha(q); g.e.jogo_encosta(g.j, i, acha(meio), 1); const larguras = Math.hypot(V(acha(meio), VEHICLE.x) - V(i, VEHICLE.x), V(acha(meio), VEHICLE.z) - V(i, VEHICLE.z)) - .1;
    const faixa = larga(...alvo, a), lado = larga(perto[0] + Math.cos(a) * (larguras + .18), perto[1] - Math.sin(a) * (larguras + .18), a); if (acha(q) < 0 || acha(faixa) < 0 || acha(lado) < 0) return;
    const l0 = [V(acha(faixa), VEHICLE.x), V(acha(faixa), VEHICLE.z)]; let forca = 0, andou = 0;
    roda(6, () => { }, () => { const e = acha(faixa), w = acha(q); if (e < 0 || w < 0) return false; andou = Math.max(andou, Math.hypot(V(w, VEHICLE.x) - alvo[0], V(w, VEHICLE.z) - alvo[1]) < 6 ? 1 : 0); if (Math.hypot(V(e, VEHICLE.x) - l0[0], V(e, VEHICLE.z) - l0[1]) > .05) forca = Math.max(forca, V(e, VEHICLE.speed)); });
    provados++; batidas += andou; assert.ok(forca < 1.5, `bateu no largado da faixa e o empurrou a ${forca.toFixed(1)} m/s`);
  }));
  assert.ok(provados && batidas, 'ninguém chegou ao carro largado: o caso não prova nada');
});

test('9f369e93: caminhão com um carro largado já do lado da carroceria segue viagem', async () => {
  let provados = 0;
  await paraTodo(3, sorte, noJogo(async (_, { s }) => {
    const S = new Sorte(s), q = vindo(S, i => V(i, VEHICLE.model) >= 52 && V(i, VEHICLE.model) < 72); if (q === null) return;
    let i = acha(q); const a = V(i, VEHICLE.heading);
    const molde = larga(...frente(i, 0, 12), a); i = acha(q); g.e.jogo_encosta(g.j, i, acha(molde), 1); const larguras = Math.hypot(V(acha(molde), VEHICLE.x) - V(i, VEHICLE.x), V(acha(molde), VEHICLE.z) - V(i, VEHICLE.z)) - .1, lado = S.um([-1, 1]);
    g.e.jogo_empurra(g.j, i, 1); const outro = larga(...frente(i, -S.entre(.3, 1.5), lado * (larguras + .02)), a); i = acha(q); if (i < 0 || acha(outro) < 0) return;
    const de = [V(i, VEHICLE.x), V(i, VEHICLE.z)]; let d = 0; for (let t = 0; t < 14 && d <= 12; t += 2) { roda(2); i = acha(q); if (i < 0) return; d = Math.hypot(V(i, VEHICLE.x) - de[0], V(i, VEHICLE.z) - de[1]); }
    provados++; assert.ok(d > 12, `o caminhão andou só ${d.toFixed(1)} m em 14 s e está a ${V(i, VEHICLE.speed).toFixed(1)} m/s`);
  }));
  assert.ok(provados, 'nenhum caminhão no trânsito: o caso não prova nada');
});

test('carro parado com uma moto estacionada já do lado dele sai do lugar', async t => {
  let provados = 0;
  await paraTodo(6, sorte, ({ s }) => {
    abre({ data: 1.79e9 + s % 1e6 }); const S = new Sorte(s), q = vindo(S, i => V(i, VEHICLE.model) < 52); if (q === null) return;
    let i = acha(q); const a = V(i, VEHICLE.heading), lado = S.um([-1, 1]); larga(...frente(i, 0, 1.7 * lado), a + S.entre(.6, .9), CG); i = acha(q); if (i < 0) return; g.e.jogo_empurra(g.j, i, 0);
    const de = [V(i, VEHICLE.x), V(i, VEHICLE.z)]; roda(15); i = acha(q); if (i < 0) return; const d = Math.hypot(V(i, VEHICLE.x) - de[0], V(i, VEHICLE.z) - de[1]);
    provados++; assert.ok(d > 4, `andou só ${d.toFixed(1)} m em 15 s, modelo ${V(i, VEHICLE.model)}`);
  });
  abre(); t.diagnostic(`${provados} carros com a moto do lado`); assert.ok(process.env.SEMENTE || provados >= 3, `só ${provados} carros com a moto do lado: o caso não prova nada`);
});

test('b343c140: o trânsito não freia por quem está muitos metros abaixo, como quem nada sob a ponte', async () => {
  let provados = 0;
  await paraTodo(4, s => ({ ...sorte(s), fundo: s.entre(5, 12), d: s.entre(14, 20) }), noJogo(async (_, { s, fundo, d }) => {
    const passa = async abaixo => {
      const q = vindo(new Sorte(s)); if (q === null) return null; entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' });
      let i = acha(q); const [x, z] = frente(i, d), p = [x, V(i, VEHICLE.y) - abaixo, z]; let menor = 99, passou = false;
      roda(3, () => amigoEm(p), () => { const w = acha(q); if (w < 0) return false; const a = V(w, VEHICLE.heading), f = (x - V(w, VEHICLE.x)) * Math.sin(a) + (z - V(w, VEHICLE.z)) * Math.cos(a); if (f > -2) menor = Math.min(menor, V(w, VEHICLE.speed)); else passou = true; return !passou; });
      sai(); return { menor, passou };
    };
    const emCima = await passa(0); if (!emCima || emCima.menor > 2) return; const embaixo = await passa(fundo); if (!embaixo) return;
    provados++; assert.ok(embaixo.menor > 3, `com alguém ${fundo.toFixed(1)} m abaixo, caiu para ${embaixo.menor.toFixed(1)} m/s`);
  }));
  assert.ok(provados, 'ninguém parou para quem está na pista, então nada se sabe do de baixo: o caso não prova nada');
});

test('7c44afab: a contagem de viaturas inclui as que andam na rua sem serviço, e não as vazias', () => paraTodo(3, s => ({ l: s.um(PRACAS), n: s.inteiro(1, 3) }), noJogo((_, { l, n }) => {
  vai(...l); const antes = g.n(GAME.patrolCarCount), nums = [];
  for (let k = 0; k < n; k++) { g.e.jogo_vai(g.j, l[0] + k * 9, l[1], 0, 15); for (let i = 0; !g.e.jogo_surge(g.j, FUSCA | 512); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); } nums.push(V(g.n(GAME.vehicleCount) - 1, VEHICLE.id)); }
  anda(45); const com = nums.filter(q => acha(q) >= 0 && V(acha(q), VEHICLE.driver) >= 2), livres = com.filter(q => V(acha(q), VEHICLE.driver) === 2);
  assert.ok(livres.length, 'nenhuma saiu de serviço: o caso não prova nada'); assert.ok(g.n(GAME.patrolCarCount) >= com.length && g.n(GAME.patrolCarCount) <= com.length + antes, `${g.n(GAME.patrolCarCount)} viaturas contadas, com ${com.length} na rua (${livres.length} sem serviço)`);
})));

test('c5b7a301: quem chega em cima de canteiro ou degrau já aparece na altura certa, sem subir aos poucos', async () => {
  let altos = 0; abre();
  await paraTodo(80, s => ({ l: s.sim() ? [s.entre(-90, 90), s.entre(-120, 40)] : lugar(s).slice(0, 2), yaw: s.entre(-3, 3) }), noJogo((_, { l, yaw }) => {
    g.e.jogo_vai(g.j, l[0], l[1], yaw, 15); for (let i = 0; g.n(GAME.loaded) !== 1; i++) { assert.ok(i < 900, 'não montou'); g.passo(.05); }
    const le = () => new Map(povo().map(i => [A(i, PERSON.id), [A(i, PERSON.x), A(i, PERSON.z), A(i, PERSON.y), A(i, PERSON.activity)]])), nasceu = le(); g.e.jogo_simula(g.j, 1 / 60); const um = le(); roda(.3, () => { }, () => { }, 1 / 60); const depois = le();
    for (const [id, [x, z, y, faz]] of um) {
      const d = depois.get(id), n = nasceu.get(id); if (!d || !n || faz === CAIDO || d[3] === CAIDO || Math.hypot(d[0] - x, d[1] - z) > .35 || Math.hypot(x - l[0], z - l[1]) > 60) continue;
      altos += Math.abs(d[2] - n[2]) > .08; assert.ok(!(Math.abs(y - n[2]) > .015 && Math.abs(d[2] - y) > .05 && (y - n[2]) * (d[2] - y) > 0), `nasceu a ${n[2].toFixed(2)} m, apareceu a ${y.toFixed(2)} e só depois chegou a ${d[2].toFixed(2)}, em (${x.toFixed(0)}, ${z.toFixed(0)})`);
    }
  }));
  assert.ok(altos, 'ninguém chegou em cima de um degrau: o caso não prova nada');
});

test('bbfc7971: quem foge não corre por dentro de outra pessoa', async () => {
  let cruzaram = 0; abre();
  await paraTodo(24, s => ({ x: s.entre(-40, 40), z: s.entre(-60, 0), yaw: s.entre(-3, 3) }), noJogo((_, { x: px, z: pz, yaw }) => {
    sai(); vai(px, pz, yaw); anda(60); entra(); const x = g.n(GAME.x), y = g.n(GAME.y), z = g.n(GAME.z); diz({ t: 's', i: 2, p: [x, y + 1, z, x, y, z] });
    const juntos = new Map(), rastro = new Map(); let pior = 0, quem = '';
    const corre = i => { const h = rastro.get(A(i, PERSON.id)); return h.length > 30 && Math.hypot(h.at(-1)[0] - h.at(-31)[0], h.at(-1)[1] - h.at(-31)[1]) > 1.5; };
    roda(5, () => { }, (_, dt) => {
      for (const i of povo()) { const id = A(i, PERSON.id); if (!rastro.has(id)) rastro.set(id, []); rastro.get(id).push([A(i, PERSON.x), A(i, PERSON.z)]); }
      const f = povo().filter(i => A(i, PERSON.activity) === FOGE && Math.hypot(A(i, PERSON.x) - x, A(i, PERSON.z) - z) < 45 && corre(i)), agora = new Set();
      for (const a of f) for (const b of f) if (A(a, PERSON.id) < A(b, PERSON.id) && Math.abs(A(a, PERSON.y) - A(b, PERSON.y)) < 1) { const d = Math.hypot(A(a, PERSON.x) - A(b, PERSON.x), A(a, PERSON.z) - A(b, PERSON.z)), k = `${A(a, PERSON.id)} e ${A(b, PERSON.id)}`; cruzaram += d < .8; if (d < .4) { agora.add(k); juntos.set(k, (juntos.get(k) || 0) + dt); if (juntos.get(k) > pior) { pior = juntos.get(k); quem = k; } } }
      for (const k of juntos.keys()) if (!agora.has(k)) juntos.delete(k);
    });
    sai(); assert.ok(pior < .7, `${quem} correram ${pior.toFixed(1)} s um dentro do outro`);
  }));
  assert.ok(cruzaram, 'ninguém se aproximou de ninguém na fuga: o caso não prova nada');
});

const monta = (x, z) => { vai(x, z); g.e.jogo_tecla(g.j, ENTRA, 1); g.e.jogo_tecla(g.j, ENTRA, 0); roda(5); assert.equal(g.n(GAME.onFoot), 0, 'não entrou no carro: o caso não prova nada'); return carros().find(i => V(i, VEHICLE.driver) === 1); };

test('483fa435: amigo da sala não sai correndo quando o jogador atropela alguém perto dele', async () => {
  let fugiram = 0, atropelos = 0;
  await paraTodo(3, s => ({ q: s.u(), longe: s.entre(3, 9), lado: s.um([-1, 1]), v: s.entre(8, 12) }), noJogo((_, { q, longe, lado, v }) => {
    abre();
    vai(60, -85); const posto = larga(60, -85, 0); let c = monta(60 + 2, -85); assert.equal(V(c, VEHICLE.id), posto, 'entrou em outro carro: o caso não prova nada'); const num = posto;
    const em_pe = i => A(i, PERSON.activity) !== CAIDO && A(i, PERSON.activity) !== AMIGO && Math.hypot(A(i, PERSON.x) - g.n(GAME.x), A(i, PERSON.z) - g.n(GAME.z)) < 80, vizinhos = i => povo().filter(k => k !== i && em_pe(k) && Math.hypot(A(k, PERSON.x) - A(i, PERSON.x), A(k, PERSON.z) - A(i, PERSON.z)) < 11).length;
    const P = povo().filter(i => em_pe(i) && vizinhos(i)); assert.ok(P.length, 'ninguém com companhia por perto: o caso não prova nada'); const vit = A(P[Math.floor(q * P.length)], PERSON.id); let i = gente(vit);
    const rumo = Math.atan2(A(i, PERSON.x) - g.n(GAME.x), A(i, PERSON.z) - g.n(GAME.z)), p = [A(i, PERSON.x) + Math.cos(rumo) * longe * lado, A(i, PERSON.y), A(i, PERSON.z) - Math.sin(rumo) * longe * lado];
    entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' }); roda(.5, () => amigoEm(p)); const amigo = () => povo().find(k => A(k, PERSON.friendNumber) === 2) ?? -1; let k = amigo(); assert.ok(k >= 0 && Math.hypot(A(k, PERSON.x) - p[0], A(k, PERSON.z) - p[2]) < 1, 'o amigo não apareceu: o caso não prova nada');
    i = gente(vit); const x = A(i, PERSON.x), z = A(i, PERSON.z); g.e.jogo_poe(g.j, x - Math.sin(rumo) * 2.6, z - Math.cos(rumo) * 2.6, rumo); c = acha(num); g.e.jogo_empurra(g.j, c, v);
    let caiu = false, correu = false, pior = 0; roda(2, () => amigoEm(p), () => { const a = gente(vit); caiu ||= a >= 0 && A(a, PERSON.activity) === CAIDO; correu ||= povo().some(b => A(b, PERSON.activity) === FOGE); const f = amigo(); if (f >= 0) { pior = Math.max(pior, Math.hypot(A(f, PERSON.x) - p[0], A(f, PERSON.z) - p[2])); assert.equal(A(f, PERSON.activity), AMIGO, `o amigo, a ${longe.toFixed(1)} m do atropelado, virou pedestre em fuga`); } });
    sai(); atropelos += caiu; fugiram += caiu && correu; assert.ok(pior < 1, `o amigo foi parar a ${pior.toFixed(1)} m de onde está`);
  }));
  assert.ok(atropelos && fugiram, `${atropelos} atropelamentos e ${fugiram} sustos: o caso não prova nada`);
});

const CG_EM = [43.62, -53.28], CG_VAGA = 0x40000000 + 1000 + 8;
const motosNaVaga = () => carros().filter(i => V(i, VEHICLE.model) === CG && V(i, VEHICLE.driver) === 0 && Math.hypot(V(i, VEHICLE.x) - CG_EM[0], V(i, VEHICLE.z) - CG_EM[1]) < 1.5).length;
const paradas = () => carros().filter(i => V(i, VEHICLE.model) === CG && V(i, VEHICLE.driver) !== 2 && Math.hypot(V(i, VEHICLE.x) - CG_EM[0], V(i, VEHICLE.z) - CG_EM[1]) < 90).length;
const praca = () => { vai(CG_EM[0] + 6, CG_EM[1] + 6); anda(10); assert.equal(motosNaVaga(), 1, 'a moto da praça não está lá: o caso não prova nada'); return paradas(); };
const mesma = antes => { vai(CG_EM[0] + 14, CG_EM[1] + 14); anda(20); assert.equal(motosNaVaga(), 0, 'nasceu outra CG no lugar de onde esta saiu'); assert.ok(paradas() <= antes, `eram ${antes} CG paradas e agora são ${paradas()}`); };
const tempoPassa = () => g.e.jogo_idade(g.j, 1e5, 5000);

test('b343c140: a moto da praça que um amigo leva embora continua sendo a mesma, e outra não nasce no lugar', () => paraTodo(1, s => ({ dx: s.entre(20, 45), dz: s.entre(20, 45) }), async ({ dx, dz }) => {
  abre(); await noJogo(() => {
    const antes = praca(), i = carros().find(i => V(i, VEHICLE.model) === CG && Math.hypot(V(i, VEHICLE.x) - CG_EM[0], V(i, VEHICLE.z) - CG_EM[1]) < 1.5), y = V(i, VEHICLE.y);
    entra(); diz({ t: 'chega', i: 2, a: 3, n: 'B' });
    diz({ t: 'e', i: 2, ms: ms += 33, c: [['v-' + CG_VAGA, 'cg160', 0x9C1008, 0, 0, CG_EM[0] + dx, y, CG_EM[1] + dz, 1, 0, 0, 0, 0, 0, 0, 0, CG, 0, 0, 0, 0]], v: [], r: [], p: [], u: [0, 0, 0] });
    roda(.5); assert.equal(motosNaVaga(), 0, 'o amigo não levou a moto: o caso não prova nada'); sai(); tempoPassa(); mesma(antes);
  })();
}));

test('b343c140: a moto da praça que cai andando continua sendo a mesma, e outra não nasce no lugar', () => paraTodo(1, s => ({ dx: s.entre(-1, 1) }), async ({ dx }) => {
  abre(); await noJogo(() => {
    const antes = praca(); const c = monta(CG_EM[0] + dx * .2, CG_EM[1] + 1); assert.equal(V(c, VEHICLE.model), CG, 'não subiu na CG: o caso não prova nada'); const num = V(c, VEHICLE.id);
    for (const k of [0, 4]) g.e.jogo_tecla(g.j, k, 1); let caiu = false; try { roda(20, () => g.e.jogo_perdoa(g.j), () => { caiu = g.n(GAME.onFoot) === 1; return !caiu; }); } finally { for (const k of [0, 4]) g.e.jogo_tecla(g.j, k, 0); }
    assert.ok(caiu, 'não caiu da moto: o caso não prova nada'); roda(1); assert.ok(acha(num) >= 0 && motosNaVaga() === 0, 'a moto caiu no próprio lugar: o caso não prova nada'); tempoPassa(); mesma(antes);
  })();
}));
