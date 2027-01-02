import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreSala, importa, le, paraTodo } from './base.mjs';
const { MAX_JOGADORES } = await importa('servidor/src/sala.js');
const pessoa = (x, carro = 0) => [x, 1, 2, 0, carro ? 'sit' : 'walk', 3, 0, 0, carro, 0], carro = (id, dirige, toma, n = Array(16).fill(0)) => [id, 'fusca', 0x3b7f9e, dirige, toma, ...n], e = (p, ...c) => ({ t: 'e', ms: 1, p, c });

test('855b1125: quem pega o carro sabe da sala que ficou com ele, uma vez por pedido; quem perde ouve não', () => paraTodo(120, s => s.lista(1, 40, s => ({ q: s.inteiro(0, 2), dirige: s.inteiro(0, 1), toma: s.inteiro(0, 1) })), async passos => {
  const { sala, entra } = await abreSala(), J = [entra('A'), entra('B'), entra('C')];
  for (const { q, dirige, toma } of passos) {
    const antes = sala.carros.get('a-1')?.mot || 0; J[q].msgs.length = 0; J[q].diz(e(pessoa(1, dirige ? 'a-1' : 0), carro('a-1', dirige, toma))); const k = sala.carros.get('a-1'), teu = J[q].msgs.filter(m => m.t === 'teu').length, nao = J[q].msgs.filter(m => m.t === 'n').length;
    if (antes && antes !== J[q].i) assert.equal(k.mot, antes, 'tirou do volante quem dirigia'); if (toma) { assert.equal(teu + nao, 1, `${teu} "teu" e ${nao} "não"`); assert.equal(teu, +(k.dono === J[q].i)); } else assert.equal(teu, 0);
  }
}));
test('855b1125: quem volta com a mesma chave antes de a sala notar a queda não deixa um fantasma no volante', () => paraTodo(200, s => ({ outros: s.inteiro(0, 4), voltas: s.inteiro(1, 4), dirige: s.lista(4, 4, s => s.sim()) }), async ({ outros, voltas, dirige }) => {
  const { sala, entra } = await abreSala(); for (let i = 0; i < outros; i++) entra('X' + i); let eu = entra('Eu', { k: 'chave-1' });
  for (let v = 0; v < voltas; v++) { eu.diz(e(pessoa(1, dirige[v] ? 'a-1' : 0), carro('a-1', +dirige[v], 1))); eu = entra('Eu', { k: 'chave-1' }); assert.equal(sala.presentes.size, outros + 1, 'a mesma pessoa está duas vezes na sala'); assert.equal(sala.carros.get('a-1')?.mot || 0, 0, 'fantasma no volante'); }
}));
test('969ec09e: o carro de quem cai dirigindo fica parado, sem velocidade, giro nem curva', () => paraTodo(300, s => Array.from({ length: 16 }, () => s.entre(-25, 25)), async n => {
  const { sala, entra } = await abreSala(), a = entra('A'); entra('B'); a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1, n))); assert.equal(sala.carros.get('a-1').mot, a.i); a.sai();
  const { c, mot } = sala.carros.get('a-1'); assert.equal(mot, 0); assert.deepEqual([3, 11, 12, 13, 18, 19, 20].map(k => c[k]), Array(7).fill(0)); assert.deepEqual(c.slice(5, 11), n.slice(0, 6));
}));
test('c4f52e3a: com qualquer entra e sai, nunca passam de 32, e quem sobra ouve que está cheia', () => paraTodo(150, s => s.lista(1, 90, s => s.sim(.8) ? -1 : s.inteiro(0, 31)), async passos => {
  assert.equal(MAX_JOGADORES, 32); assert.match(le('game/blood/sala.js').toString(), /MAX_PEOPLE = 32,/); const { sala, entra } = await abreSala(), dentro = [];
  for (const p of passos) if (p >= 0) dentro.splice(p, 1)[0]?.sai(); else { const j = entra('J'); if (dentro.length < 32) { assert.equal(j.msgs[0].t, 'ola'); dentro.push(j); } else { assert.deepEqual(j.msgs, [{ t: 'nao', por: 'cheia' }]); assert.equal(j.i, 0); } assert.equal(sala.presentes.size, dentro.length); }
}));
test('87d37373: a explosão de um carro da rua chega a todos os outros, e só o dono a anuncia', () => paraTodo(200, s => ({ n: s.inteiro(2, 6), dono: s.inteiro(0, 5), quem: s.inteiro(0, 5), rua: s.sim() }), async ({ n, dono, quem, rua }) => {
  const { entra } = await abreSala(), J = Array.from({ length: n }, (_, i) => entra('J' + i)); dono %= n; quem %= n; for (const j of J) j.diz(e(pessoa(1)));
  J[dono].diz(rua ? { ...e(pessoa(1)), v: [['r1', 'fusca', 5, 1, 2, ...Array(13).fill(0), { l: {} }]] } : e(pessoa(1), carro('r1', 0, 1))); for (const j of J) j.msgs.length = 0; J[quem].diz({ t: 'b', id: 'r1' });
  J.forEach((j, i) => assert.equal(j.msgs.filter(m => m.t === 'b').length, +(quem === dono && i !== quem)));
}));
test('a fault in the engine drops one message, and the room goes on with the same players, cars and host', async () => {
  const { sala, entra } = await abreSala(), a = entra('A', { k: 'ka' }), b = entra('B'), warn = console.error; a.diz(e(pessoa(1, 'a-1'), carro('a-1', 1, 1))); const { engine } = sala.session, lost = []; console.error = (...l) => lost.push(l);
  try { engine.wasm = { ...engine.wasm, room_message() { throw new WebAssembly.RuntimeError('unreachable'); } }; a.diz({ t: 'k', por: 0 }); } finally { console.error = warn; }
  assert.equal(lost.length, 1); assert.notEqual(sala.session.engine, engine); assert.deepEqual([...sala.presentes], [a.i, b.i]); assert.deepEqual([sala.carros.get('a-1').mot, sala.carros.get('a-1').dono], [a.i, a.i]); assert.ok(b.msgs.some(m => m.t === 'acordou'));
  b.msgs.length = 0; a.diz({ t: 'm', h: 5, c: 0 }); assert.equal(b.msgs.find(m => m.t === 'm')?.h, 5);
});
