import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo, Sorte } from './base.mjs'; import { A, abre, anda, g, V } from './cidade.mjs';

const FOGE = 3, FUSCA = 2, MEIA = Math.PI / 2;
const carros = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i), povo = () => Array.from({ length: g.n(GAME.personCount) }, (_, i) => i);
const acha = num => carros().find(i => V(i, VEHICLE.id) === num) ?? -1;
const simula = (seg, depois, dt = 1 / 30) => { for (let t = 0; t < seg - 1e-9; t += dt) { g.e.jogo_simula(g.j, dt); if (depois(t) === false) return; } };
const vai = (x, z, yaw = 0) => { g.e.jogo_perdoa(g.j); g.vai(x, z, yaw, 15); };
const PRACAS = [[60, -85], [-42, -140], [200, -60], [41, -28], [0, -30], [-20, -90]];
const larga = (x, z, a, tipo = FUSCA) => {
  const y = a - MEIA, px = x - Math.sin(y) * 6, pz = z - Math.cos(y) * 6; g.e.jogo_vai(g.j, px, pz, y, 15);
  for (let i = 0; !g.e.jogo_surge(g.j, tipo); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); }
  g.e.jogo_vai(g.j, x - Math.cos(a) * 40, z + Math.sin(a) * 40, y, 15); return V(g.n(GAME.vehicleCount) - 1, VEHICLE.id);
};
const frente = (i, f, l = 0) => { const a = V(i, VEHICLE.heading); return [V(i, VEHICLE.x) + Math.sin(a) * f + Math.cos(a) * l, V(i, VEHICLE.z) + Math.cos(a) * f - Math.sin(a) * l]; };
const vindo = (s, serve) => {
  abre({ data: 1.79e9 + s.inteiro(0, 1e7) }); // a date of its own: on a single date every case would meet the same few vehicles
  for (let k = 0; k < 12; k++) {
    vai(...s.um(PRACAS)); simula(1 + s.u() * 2, () => { });
    const l = carros().filter(i => V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.speed) > 6.5 && V(i, VEHICLE.simulatedBy) === 0 && serve(V(i, VEHICLE.model)) && Math.hypot(V(i, VEHICLE.x) + 55, V(i, VEHICLE.z) + 148) > 90 && carros().every(k => { if (k === i) return true; const a = V(i, VEHICLE.heading), x = V(k, VEHICLE.x) - V(i, VEHICLE.x), z = V(k, VEHICLE.z) - V(i, VEHICLE.z), f = x * Math.sin(a) + z * Math.cos(a); return f < -8 || f > 45 || Math.abs(x * Math.cos(a) - z * Math.sin(a)) > 5; }));
    if (l.length) return V(s.um(l), VEHICLE.id);
  }
  return null;
};
const passagem = (e, q, seg) => {
  const de = [V(acha(e), VEHICLE.x), V(acha(e), VEHICLE.z)]; let mexeu = 0, forca = 0, aoLado = false, passou = false;
  simula(seg, () => {
    const i = acha(e), w = acha(q); if (i < 0 || w < 0) return false;
    const h = V(w, VEHICLE.heading), x = V(i, VEHICLE.x) - V(w, VEHICLE.x), z = V(i, VEHICLE.z) - V(w, VEHICLE.z), f = x * Math.sin(h) + z * Math.cos(h), d = Math.hypot(x, z);
    mexeu = Math.max(mexeu, Math.hypot(V(i, VEHICLE.x) - de[0], V(i, VEHICLE.z) - de[1])); if (mexeu > .05) forca = Math.max(forca, V(i, VEHICLE.speed));
    aoLado ||= d < 6; passou ||= aoLado && f < -3; return !(passou && d > 14);
  });
  return { mexeu, forca, aoLado, passou };
};

test('9f369e93: caminhão passa pelo carro largado na faixa sem voltar para cima dele, em três de cada quatro vezes ou mais', async () => {
  let provados = 0; const ruins = [];
  await paraTodo(20, s => ({ s: s.inteiro(1, 1e9), t: s.entre(1.4, 2.6), lado: s.entre(-.7, .7) }), ({ s, t, lado }) => {
    const q = vindo(new Sorte(s), m => m >= 52 && m < 72); if (q === null) return;
    const i = acha(q), a = V(i, VEHICLE.heading), e = larga(...frente(i, Math.max(14, V(i, VEHICLE.speed) * t), lado), a); if (acha(q) < 0 || acha(e) < 0) return;
    const r = passagem(e, q, 14); if (!r.aoLado) return;
    provados++; if (r.mexeu >= .05) ruins.push(`empurrou ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`); else if (!r.passou) ruins.push('não passou');
  });
  assert.ok(provados >= 8, `${provados} caminhões chegaram ao carro largado: o caso não prova nada`); assert.ok(ruins.length <= provados * .25, `de ${provados} caminhões, ${ruins.length} não passaram limpo pelo largado: ${ruins.join('; ')}`);
});

test('1d0019ad: quem ainda está virando vê o carro largado a tempo de não empurrá-lo', async () => {
  const S = new Sorte(43 * 7919 + 1), q = vindo(S, () => true); assert.ok(q !== null, 'ninguém vindo: o caso não prova nada');
  const i = acha(q), a = V(i, VEHICLE.heading), e = larga(...frente(i, Math.max(12, V(i, VEHICLE.speed) * S.entre(1.3, 2.8)), S.entre(-1, 1)), a); assert.ok(acha(q) >= 0 && acha(e) >= 0, 'um dos dois sumiu: o caso não prova nada');
  const r = passagem(e, q, 20); assert.ok(r.aoLado, 'não chegou ao largado: o caso não prova nada');
  assert.ok(r.mexeu < .05, `empurrou o largado ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`); assert.ok(r.passou, 'não passou do largado');
});

const METADE = { 0: 2.175, 1: 1.905, 4: 2.6275 }, METADE_FUSCA = 2;

test('1d0019ad: quem está preso atrás de um carro largado não dá ré em cima de outro que está logo atrás', async () => {
  let provados = 0;
  await paraTodo(6, s => ({ s: s.inteiro(1, 1e9), antes: s.entre(.1, .4), depois: s.entre(.2, .6), lado: s.entre(-.2, .2) }), ({ s, antes, depois, lado }) => {
    const q = vindo(new Sorte(s), m => m in METADE); if (q === null) return;
    let i = acha(q); const a = V(i, VEHICLE.heading), meio = METADE[V(i, VEHICLE.model)] + METADE_FUSCA; g.e.jogo_empurra(g.j, i, 0);
    const na = frente(i, meio + antes, lado), atras = frente(i, -meio - depois, lado), f = larga(...na, a), e = larga(...atras, a);
    i = acha(q); if (i < 0 || acha(f) < 0 || acha(e) < 0) return; g.e.jogo_empurra(g.j, i, 0);
    const r = passagem(e, q, 8); provados++; assert.ok(r.mexeu < .05, `deu ré no largado de trás e o empurrou ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`);
  });
  assert.ok(provados, 'ninguém ficou entre os dois largados: o caso não prova nada');
});

const defronte = () => {
  const l = carros().filter(i => V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.simulatedBy) === 0 && V(i, VEHICLE.speed) > 6.5 && V(i, VEHICLE.model) < 72);
  for (const i of l) for (const k of l) {
    const a = V(i, VEHICLE.heading), x = V(k, VEHICLE.x) - V(i, VEHICLE.x), z = V(k, VEHICLE.z) - V(i, VEHICLE.z), f = x * Math.sin(a) + z * Math.cos(a), d = x * Math.cos(a) - z * Math.sin(a);
    if (f > 48 && f < 75 && d > 2 && d < 6 && Math.cos(V(k, VEHICLE.heading) - a) < -.95 && V(i, VEHICLE.model) < 54) return [V(i, VEHICLE.id), V(k, VEHICLE.id)];
  }
  return null;
};

test('quem vem de frente freia para quem está contornando um carro largado, em vez de bater nele embalado', async () => {
  let provados = 0; const ruins = []; abre();
  await paraTodo(30, s => ({ folga: s.entre(3, 8), s: s.inteiro(4000, 1e9) }), ({ s, folga }) => {
    const S = new Sorte(s); let par = null;
    for (let k = 0; k < 6 && !par; k++) { vai(...S.um(PRACAS)); simula(8, t => !(t > 1 && (par = defronte()))); }
    if (!par) return; const [q, w] = par, i = acha(q), e = larga(...frente(i, 8 + V(i, VEHICLE.speed) ** 2 / 10 + folga), V(i, VEHICLE.heading)); if ([q, w, e].some(n => acha(n) < 0)) return;
    const b0 = acha(w), h = V(b0, VEHICLE.heading); if (carros().some(k => { const x = V(k, VEHICLE.x) - V(b0, VEHICLE.x), z = V(k, VEHICLE.z) - V(b0, VEHICLE.z), f = x * Math.sin(h) + z * Math.cos(h); return V(k, VEHICLE.driver) === 0 && V(k, VEHICLE.id) !== e && f > 0 && f < 70 && Math.abs(x * Math.cos(h) - z * Math.sin(h)) < 3; })) return;
    const dano = () => [q, w, e].map(n => V(acha(n), VEHICLE.wear)); let antes = dano(); let cruzou = false, bateu = 0, vinha = 0;
    simula(8, () => {
      const a = acha(q), b = acha(w), c = acha(e); if (a < 0 || b < 0 || c < 0) return false;
      const d = Math.hypot(V(a, VEHICLE.x) - V(b, VEHICLE.x), V(a, VEHICLE.z) - V(b, VEHICLE.z)), contorna = Math.hypot(V(a, VEHICLE.x) - V(c, VEHICLE.x), V(a, VEHICLE.z) - V(c, VEHICLE.z)) < 10 && Math.cos(V(a, VEHICLE.heading) - V(c, VEHICLE.heading)) > .9; cruzou ||= d < 14 && contorna;
      const agora = dano(), novo = agora.map((v, k) => v - antes[k]); antes = agora; if (d < 12 && contorna && !novo[2]) bateu = Math.max(0, novo[0], novo[1]); if (bateu) return false; vinha = V(b, VEHICLE.speed);
    });
    provados += cruzou; if (cruzou && bateu && vinha > 7) ruins.push(`a ${vinha.toFixed(1)} m/s`);
  });
  assert.ok(provados >= 8, `${provados} se cruzaram ao lado do largado: o caso não prova nada`); assert.deepEqual(ruins, [], `de ${provados} que se cruzaram, ${ruins.length} bateram embalados`);
});

test('caminhão que contorna um carro largado e acha outro no meio-fio não atravessa por cima do primeiro', async () => {
  let provados = 0; const ruins = [];
  await paraTodo(16, s => ({ s: s.inteiro(1, 1e9), f: s.entre(18, 24), adiante: s.entre(2, 6), lado: s.entre(2.6, 3.4) }), ({ s, f, adiante, lado }) => {
    const q = vindo(new Sorte(s), m => m >= 52 && m < 72); if (q === null) return;
    const i = acha(q), a = V(i, VEHICLE.heading), na = frente(i, f), fio = frente(i, f + adiante, -lado), e = larga(...na, a), o = larga(...fio, a); if ([q, e, o].some(n => acha(n) < 0)) return;
    const r = passagem(e, q, 12); if (!r.aoLado) return; provados++; if (r.mexeu >= .05) ruins.push(`empurrou ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`);
  });
  assert.ok(provados >= 8, `${provados} caminhões chegaram ao carro largado: o caso não prova nada`); assert.deepEqual(ruins, [], `de ${provados} caminhões, ${ruins.length} empurraram o largado`);
});

test('bbfc7971: dois que fogem para a mesma quina não ficam um no lugar do outro', async () => {
  let perto = 0;
  await paraTodo(8, s => ({ x: s.entre(-10, 10), z: s.entre(-57, -37), yaw: s.entre(-3, 3) }), ({ x: px, z: pz, yaw }) => {
    abre(); vai(px, pz, yaw); anda(60); const diz = m => g.recado(JSON.stringify(m));
    g.e.jogo_sala(g.j, 1, 3, 77); diz({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 });
    const x = g.n(GAME.x), y = g.n(GAME.y), z = g.n(GAME.z); diz({ t: 's', i: 2, p: [x, y + 1, z, x, y, z] });
    const juntos = new Map(); let pior = 0, quem = '';
    simula(8, () => {
      const f = povo().filter(i => A(i, PERSON.activity) === FOGE && Math.hypot(A(i, PERSON.x) - x, A(i, PERSON.z) - z) < 45), agora = new Set();
      for (const a of f) for (const b of f) if (A(a, PERSON.id) < A(b, PERSON.id) && Math.abs(A(a, PERSON.y) - A(b, PERSON.y)) < 1) {
        const d = Math.hypot(A(a, PERSON.x) - A(b, PERSON.x), A(a, PERSON.z) - A(b, PERSON.z)), k = `${A(a, PERSON.id)} e ${A(b, PERSON.id)}`; perto += d < .8;
        if (d < .2) { agora.add(k); juntos.set(k, (juntos.get(k) || 0) + 1 / 30); if (juntos.get(k) > pior) { pior = juntos.get(k); quem = `${k}, em (${A(a, PERSON.x).toFixed(1)}, ${A(a, PERSON.z).toFixed(1)}),`; } }
      }
      for (const k of juntos.keys()) if (!agora.has(k)) juntos.delete(k);
    });
    g.e.jogo_sala(g.j, 0, 0, 0); assert.ok(pior < 1.5, `${quem} ficaram ${pior.toFixed(1)} s no mesmo lugar`);
  });
  assert.ok(perto, 'ninguém se aproximou de ninguém na fuga: o caso não prova nada');
});

test('quem vai contornar um carro largado só entra na outra faixa se der para sair antes de chegar quem vem de frente', t => {
  const FAIXAS = [6008, 6256, 6264, 6288, 6312, 6400], batidas = []; let cruzaram = 0;
  for (const faixa of FAIXAS) {
    abre();
    for (let n = faixa; n < faixa + 8; n++) {
      const S = new Sorte(n * 7919 + 13), folga = S.entre(3, 8); let par = null; for (let k = 0; k < 6 && !par; k++) { vai(...S.um(PRACAS)); simula(8, t => !(t > 1 && (par = defronte()))); }
      if (!par) continue; const [q, w] = par, i = acha(q), e = larga(...frente(i, 8 + V(i, VEHICLE.speed) ** 2 / 10 + folga), V(i, VEHICLE.heading)); if ([q, w, e].some(n => acha(n) < 0)) continue;
      const dano = () => [q, w, e].map(n => V(acha(n), VEHICLE.wear)), longe = (a, b) => Math.hypot(V(a, VEHICLE.x) - V(b, VEHICLE.x), V(a, VEHICLE.z) - V(b, VEHICLE.z)); let antes = dano(), perto = 99;
      simula(10, () => {
        const a = acha(q), b = acha(w), c = acha(e); if (a < 0 || b < 0 || c < 0) return false; perto = Math.min(perto, longe(a, b));
        const agora = dano(), [dq, dw, de] = agora.map((v, k) => v - antes[k]); antes = agora;
        if (dw > 0 && ((dq > 0 && longe(a, b) < 12) || (de > 0 && longe(b, c) < 12))) { batidas.push(n); return false; } return !(perto < 14 && longe(a, b) > 40);
      });
      cruzaram += perto < 14;
    }
  }
  t.diagnostic(`${batidas.length} batidas em ${cruzaram} cruzamentos`); assert.ok(cruzaram >= 24, `${cruzaram} se cruzaram: o caso não prova nada`); assert.ok(batidas.length <= 2, `${batidas.length} batidas em ${cruzaram} cruzamentos: ${batidas}`);
});
