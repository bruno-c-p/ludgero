// O jogo inteiro rodando, em lugares, horas e ações sorteados.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { A, anda, CAIDO, lugar, naRua, noJogo, pega, PONTES } from './cidade.mjs';

// quem já existe longe só ganha o corpo inteiro ao chegar perto, e é nessa hora que nascia com o quadril no chão: por isso o vaivém, sem esperar a rua
test('a73b949a: quem entra no alcance não aparece enterrado até o joelho', () => paraTodo(4, s => ({ dx: s.entre(-12, 12), dz: s.entre(-12, 12), longe: s.entre(110, 170), yaw: s.entre(-3, 3), hora: s.entre(9, 18) }), noJogo((g, { dx, dz, longe, yaw, hora }) => {
  let vistos = 0; const x = 36 + dx, z = -20 + dz; g.vai(x, z, yaw, hora); for (let volta = 0; volta < 4; volta++) { g.e.jogo_vai(g.j, volta % 2 ? x : x + longe, z, yaw, hora); for (let i = 0; i < 60; i++) { anda(1, 1 / 60); for (let q = 0; q < g.n(18); q++) { const h = A(q, 14); if (h > -1) { vistos++; assert.ok(h > .6, `quadril a ${h.toFixed(2)} m no quadro ${i}`); } } } }
  assert.ok(vistos, 'ninguém por perto: o caso não prova nada');
})));
test('2b8b506f: Ir pra lá logo depois de um tombo leva o jogador, e o corpo caído não o puxa de volta', () => paraTodo(8, s => ({ de: lugar(s), para: lugar(s), v: [s.entre(-9, 9), s.entre(2, 6), s.entre(-9, 9)], espera: s.inteiro(1, 20) }), noJogo((g, { de, para, v, espera }) => {
  g.vai(...de); anda(5); g.e.jogo_tomba(g.j, ...v); anda(espera); assert.ok(g.n(49) > 0, 'não caiu: o caso não prova nada'); g.e.jogo_destino(g.j, para[0], para[1], 1); g.e.jogo_ir(g.j); g.passo(.02); g.pronto(); anda(20);
  const d = Math.hypot(g.n(3) - para[0], g.n(4) - para[1]); assert.ok(d < 9, `ficou a ${d.toFixed(1)} m do lugar marcado`);
})));
const naPonte = depois => noJogo((g, { p, t }) => {
  const r = PONTES[p], q = r.p, [x, z] = naRua(r, Math.floor(q.length / 4) - (q.length === 4), t); g.vai(x, z); g.e.jogo_vai(g.j, x, z, 0, 15); depois(g); // com o lugar montado, a altura das cabeceiras vale
  const pontas = Math.min(g.e.jogo_altura(g.j, q[0], q[1]), g.e.jogo_altura(g.j, q.at(-2), q.at(-1))), y = g.n(47); assert.ok(y > pontas - 1, `${r.nome || r.classe}: está a ${y.toFixed(1)} m, e as cabeceiras a ${pontas.toFixed(1)}`);
}), ponte = s => ({ p: s.inteiro(0, PONTES.length - 1), t: s.entre(.3, .7) });
test('8c7d9298: quem é posto em cima de uma ponte chega ao tabuleiro, e não ao leito do rio', () => paraTodo(8, ponte, naPonte(() => { })));
test('8c7d9298: e continua nela depois que a rua em volta termina de montar', () => paraTodo(8, ponte, naPonte(g => { g.passo(.02); g.pronto(); anda(3); })));
test('19e789d2: com pedido na mão, Ir pra lá não sai do lugar, para qualquer destino', () => paraTodo(6, lugar, noJogo((g, [x, z]) => {
  pega(); const a = [g.n(3), g.n(4)], grana = g.n(66); g.e.jogo_destino(g.j, x, z, 1); g.e.jogo_ir(g.j); anda(15); assert.ok(Math.hypot(g.n(3) - a[0], g.n(4) - a[1]) < 5, 'foi direto'); assert.equal(g.n(66), grana, 'pagou');
})));
let encontros = 0;
test('80d0569a: correndo em qualquer rumo contra alguém em pé, o jogador não passa por dentro', () => paraTodo(8, s => ({ l: lugar(s), q: s.u(), rumo: s.entre(-3.14, 3.14) }), noJogo((g, { l, q, rumo }) => {
  g.vai(...l, 14); anda(10); const vale = i => A(i, 5) !== CAIDO && A(i, 8) === 0, P = Array.from({ length: g.n(18) }, (_, i) => i).filter(vale); if (!P.length) return; const id = A(P[Math.floor(q * P.length)], 11), acha = () => { for (let i = 0; i < g.n(18); i++) if (A(i, 11) === id) return i; return -1; };
  let i = acha(); const x = A(i, 0) - Math.sin(rumo) * 5, z = A(i, 1) - Math.cos(rumo) * 5; g.e.jogo_vai(g.j, x, z, rumo, 14); g.e.jogo_tecla(g.j, 0, 1); g.e.jogo_tecla(g.j, 4, 1); let perto = 9;
  try { for (let k = 0; k < 90; k++) { anda(1, 1 / 60); i = acha(); if (i < 0 || !vale(i)) break; const d = Math.hypot(A(i, 0) - g.n(3), A(i, 1) - g.n(4)); if (g.n(49) <= 0 && Math.abs(A(i, 2) - g.n(47)) < 1) perto = Math.min(perto, d); } } finally { g.e.jogo_tecla(g.j, 0, 0); g.e.jogo_tecla(g.j, 4, 0); }
  assert.ok(perto > .22, `chegou a ${perto.toFixed(2)} m do meio da pessoa`); encontros += perto < .7;
})).then(() => assert.ok(encontros, 'não encostou em ninguém: o teste não prova nada')));
test('77b4a42b: aberto há qualquer tempo, o jogo segue', () => paraTodo(12, s => ({ quadro: s.sim(.3) ? 4294967296 - s.inteiro(0, 30) : Math.floor(2 ** s.entre(8, 34)), l: lugar(s) }), noJogo((g, { quadro, l }) => {
  g.vai(...l); g.e.jogo_idade(g.j, quadro, Math.min(quadro / 60, 86400)); anda(40); assert.equal(g.n(0), 1);
})));
