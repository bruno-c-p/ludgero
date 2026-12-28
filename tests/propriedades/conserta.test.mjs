// O que os testes de propriedade do trânsito e de quem anda na rua ainda deixavam passar: o carro largado na faixa e a quina da fuga.
// As cenas são montadas como em rua.test.mjs, mas cada caso abre um jogo: o que acontece nele não depende dos casos de antes.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo, Sorte } from './base.mjs'; import { A, abre, anda, g, V } from './cidade.mjs';

const FOGE = 3, FUSCA = 2, MEIA = Math.PI / 2;
const carros = () => Array.from({ length: g.n(14) }, (_, i) => i), povo = () => Array.from({ length: g.n(18) }, (_, i) => i);
const acha = num => carros().find(i => V(i, 14) === num) ?? -1;
const simula = (seg, depois, dt = 1 / 30) => { for (let t = 0; t < seg - 1e-9; t += dt) { g.e.jogo_simula(g.j, dt); if (depois(t) === false) return; } };
const vai = (x, z, yaw = 0) => { g.e.jogo_perdoa(g.j); g.vai(x, z, yaw, 15); };
const PRACAS = [[60, -85], [-42, -140], [200, -60], [41, -28], [0, -30], [-20, -90]];
/** Um veículo vazio em (x, z), apontado para `a`; devolve o número dele. */
const larga = (x, z, a, tipo = FUSCA) => {
  const y = a - MEIA, px = x - Math.sin(y) * 6, pz = z - Math.cos(y) * 6; g.e.jogo_vai(g.j, px, pz, y, 15);
  for (let i = 0; !g.e.jogo_surge(g.j, tipo); i++) { assert.ok(i < 40, 'o modelo não chegou: o caso não prova nada'); g.passo(.05); }
  g.e.jogo_vai(g.j, x - Math.cos(a) * 40, z + Math.sin(a) * 40, y, 15); return V(g.n(14) - 1, 14);
};
/** (x, z) a `f` metros à frente e `l` à direita do veículo `i`. */
const frente = (i, f, l = 0) => { const a = V(i, 2); return [V(i, 0) + Math.sin(a) * f + Math.cos(a) * l, V(i, 1) + Math.cos(a) * f - Math.sin(a) * l]; };
/** Jogo novo, e nele alguém do trânsito vindo depressa, sem ninguém pela frente; nulo se não apareceu. */
const vindo = (s, serve) => {
  abre();
  for (let k = 0; k < 12; k++) {
    vai(...s.um(PRACAS)); simula(1 + s.u() * 2, () => { });
    const l = carros().filter(i => V(i, 4) === 2 && V(i, 5) > 6.5 && V(i, 10) === 0 && serve(V(i, 3)) && Math.hypot(V(i, 0) + 55, V(i, 1) + 148) > 90 && carros().every(k => { if (k === i) return true; const a = V(i, 2), x = V(k, 0) - V(i, 0), z = V(k, 1) - V(i, 1), f = x * Math.sin(a) + z * Math.cos(a); return f < -8 || f > 45 || Math.abs(x * Math.cos(a) - z * Math.sin(a)) > 5; }));
    if (l.length) return V(s.um(l), 14);
  }
  return null;
};
/** Anda `seg` segundos olhando o largado `e` e quem vem, `q`: o quanto o largado saiu do lugar e se quem vem o deixou para trás. */
const passagem = (e, q, seg) => {
  const de = [V(acha(e), 0), V(acha(e), 1)]; let mexeu = 0, forca = 0, aoLado = false, passou = false;
  simula(seg, () => {
    const i = acha(e), w = acha(q); if (i < 0 || w < 0) return false;
    const h = V(w, 2), x = V(i, 0) - V(w, 0), z = V(i, 1) - V(w, 1), f = x * Math.sin(h) + z * Math.cos(h), d = Math.hypot(x, z);
    mexeu = Math.max(mexeu, Math.hypot(V(i, 0) - de[0], V(i, 1) - de[1])); if (mexeu > .05) forca = Math.max(forca, V(i, 5));
    aoLado ||= d < 6; passou ||= aoLado && f < -3; return !(passou && d > 14);
  });
  return { mexeu, forca, aoLado, passou };
};

test('9f369e93: caminhão passa pelo carro largado na faixa sem voltar para cima dele', async () => {
  let provados = 0;
  await paraTodo(10, s => ({ s: s.inteiro(1, 1e9), t: s.entre(1.4, 2.6), lado: s.entre(-.7, .7) }), ({ s, t, lado }) => {
    const q = vindo(new Sorte(s), m => m >= 52 && m < 72); if (q === null) return;
    const i = acha(q), a = V(i, 2), e = larga(...frente(i, Math.max(14, V(i, 5) * t), lado), a); if (acha(q) < 0 || acha(e) < 0) return;
    const r = passagem(e, q, 14); if (!r.aoLado) return;
    provados++; assert.ok(r.mexeu < .05, `o caminhão encostou no largado e o empurrou ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`);
    assert.ok(r.passou, 'o caminhão não passou do largado');
  });
  assert.ok(provados >= 2, `${provados} caminhões chegaram ao carro largado: o caso não prova nada`);
});

// uma cena achada entre 300: quem sai da curva ainda virando só via o largado quando já estava em cima dele
test('1d0019ad: quem ainda está virando vê o carro largado a tempo de não empurrá-lo', async () => {
  const S = new Sorte(43 * 7919 + 1), q = vindo(S, () => true); assert.ok(q !== null, 'ninguém vindo: o caso não prova nada');
  const i = acha(q), a = V(i, 2), e = larga(...frente(i, Math.max(12, V(i, 5) * S.entre(1.3, 2.8)), S.entre(-1, 1)), a); assert.ok(acha(q) >= 0 && acha(e) >= 0, 'um dos dois sumiu: o caso não prova nada');
  const r = passagem(e, q, 20); assert.ok(r.aoLado, 'não chegou ao largado: o caso não prova nada');
  assert.ok(r.mexeu < .05, `empurrou o largado ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`); assert.ok(r.passou, 'não passou do largado');
});

// comprimento de cada metade, de frota.blood: os modelos 0, 1 e 4 e o fusca
const METADE = { 0: 2.175, 1: 1.905, 4: 2.6275 }, METADE_FUSCA = 2;

test('1d0019ad: quem está preso atrás de um carro largado não dá ré em cima de outro que está logo atrás', async () => {
  let provados = 0;
  await paraTodo(6, s => ({ s: s.inteiro(1, 1e9), antes: s.entre(.1, .4), depois: s.entre(.2, .6), lado: s.entre(-.2, .2) }), ({ s, antes, depois, lado }) => {
    const q = vindo(new Sorte(s), m => m in METADE); if (q === null) return;
    let i = acha(q); const a = V(i, 2), meio = METADE[V(i, 3)] + METADE_FUSCA; g.e.jogo_empurra(g.j, i, 0);
    const na = frente(i, meio + antes, lado), atras = frente(i, -meio - depois, lado), f = larga(...na, a), e = larga(...atras, a);
    i = acha(q); if (i < 0 || acha(f) < 0 || acha(e) < 0) return; g.e.jogo_empurra(g.j, i, 0);
    const r = passagem(e, q, 8); provados++; assert.ok(r.mexeu < .05, `deu ré no largado de trás e o empurrou ${r.mexeu.toFixed(2)} m, a ${r.forca.toFixed(2)} m/s`);
  });
  assert.ok(provados, 'ninguém ficou entre os dois largados: o caso não prova nada');
});

// a quina em que dois se juntavam fica para o sul da praça: quem atira está perto dela
test('bbfc7971: dois que fogem para a mesma quina não ficam um no lugar do outro', async () => {
  let perto = 0;
  await paraTodo(8, s => ({ x: s.entre(-10, 10), z: s.entre(-57, -37), yaw: s.entre(-3, 3) }), ({ x: px, z: pz, yaw }) => {
    abre(); vai(px, pz, yaw); anda(60); const diz = m => g.recado(JSON.stringify(m));
    g.e.jogo_sala(g.j, 1, 3, 77); diz({ t: 'ola', i: 1, g: [], c: [], vs: [], h: 15, ha: 0, ch: 0 });
    const x = g.n(3), y = g.n(6), z = g.n(4); diz({ t: 's', i: 2, p: [x, y + 1, z, x, y, z] });
    const juntos = new Map(); let pior = 0, quem = '';
    simula(8, () => {
      const f = povo().filter(i => A(i, 5) === FOGE && Math.hypot(A(i, 0) - x, A(i, 1) - z) < 45), agora = new Set();
      for (const a of f) for (const b of f) if (A(a, 11) < A(b, 11) && Math.abs(A(a, 2) - A(b, 2)) < 1) {
        const d = Math.hypot(A(a, 0) - A(b, 0), A(a, 1) - A(b, 1)), k = `${A(a, 11)} e ${A(b, 11)}`; perto += d < .8;
        if (d < .2) { agora.add(k); juntos.set(k, (juntos.get(k) || 0) + 1 / 30); if (juntos.get(k) > pior) { pior = juntos.get(k); quem = `${k}, em (${A(a, 0).toFixed(1)}, ${A(a, 1).toFixed(1)}),`; } }
      }
      for (const k of juntos.keys()) if (!agora.has(k)) juntos.delete(k);
    });
    g.e.jogo_sala(g.j, 0, 0, 0); assert.ok(pior < 1.5, `${quem} ficaram ${pior.toFixed(1)} s no mesmo lugar`);
  });
  assert.ok(perto, 'ninguém se aproximou de ninguém na fuga: o caso não prova nada');
});
