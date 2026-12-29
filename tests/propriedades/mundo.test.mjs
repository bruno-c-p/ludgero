import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { paraTodo } from './base.mjs'; import { A, anda, CAIDO, lugar, naRua, noJogo, pega, PONTES } from './cidade.mjs';

test('bce9bb4e: quem entra no alcance não aparece enterrado até o joelho', () => paraTodo(4, s => ({ dx: s.entre(-12, 12), dz: s.entre(-12, 12), longe: s.entre(110, 170), yaw: s.entre(-3, 3), hora: s.entre(9, 18) }), noJogo((g, { dx, dz, longe, yaw, hora }) => {
  let vistos = 0; const x = 36 + dx, z = -20 + dz; g.vai(x, z, yaw, hora); for (let volta = 0; volta < 4; volta++) { g.e.jogo_vai(g.j, volta % 2 ? x : x + longe, z, yaw, hora); for (let i = 0; i < 60; i++) { anda(1, 1 / 60); for (let q = 0; q < g.n(GAME.personCount); q++) { const h = A(q, PERSON.hipHeight); if (h > -1) { vistos++; assert.ok(h > .6, `quadril a ${h.toFixed(2)} m no quadro ${i}`); } } } }
  assert.ok(vistos, 'ninguém por perto: o caso não prova nada');
})));
test('b343c140: Ir pra lá logo depois de um tombo leva o jogador, e o corpo caído não o puxa de volta', () => paraTodo(8, s => ({ de: lugar(s), para: lugar(s), v: [s.entre(-9, 9), s.entre(2, 6), s.entre(-9, 9)], espera: s.inteiro(1, 20) }), noJogo((g, { de, para, v, espera }) => {
  g.vai(...de); anda(5); g.e.jogo_tomba(g.j, ...v); anda(espera); assert.ok(g.n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); g.e.jogo_destino(g.j, para[0], para[1], 1); g.e.jogo_ir(g.j); g.passo(.02); g.pronto(); anda(20);
  const d = Math.hypot(g.n(GAME.x) - para[0], g.n(GAME.z) - para[1]); assert.ok(d < 9, `ficou a ${d.toFixed(1)} m do lugar marcado`);
})));
const naPonte = depois => noJogo((g, { p, t }) => {
  const r = PONTES[p], q = r.p, [x, z] = naRua(r, Math.floor(q.length / 4) - (q.length === 4), t); g.vai(x, z); g.e.jogo_vai(g.j, x, z, 0, 15); depois(g);
  const pontas = Math.min(g.e.jogo_altura(g.j, q[0], q[1]), g.e.jogo_altura(g.j, q.at(-2), q.at(-1))), y = g.n(GAME.bodyY); assert.ok(y > pontas - 1, `${r.nome || r.classe}: está a ${y.toFixed(1)} m, e as cabeceiras a ${pontas.toFixed(1)}`);
}), ponte = s => ({ p: s.inteiro(0, PONTES.length - 1), t: s.entre(.3, .7) });
test('e9aa4566: quem é posto em cima de uma ponte chega ao tabuleiro, e não ao leito do rio', () => paraTodo(8, ponte, naPonte(() => { })));
test('e9aa4566: e continua nela depois que a rua em volta termina de montar', () => paraTodo(8, ponte, naPonte(g => { g.passo(.02); g.pronto(); anda(3); })));
test('15697977: com pedido na mão, Ir pra lá não sai do lugar, para qualquer destino', () => paraTodo(6, lugar, noJogo((g, [x, z]) => {
  pega(); const a = [g.n(GAME.x), g.n(GAME.z)], grana = g.n(GAME.deliveryMoney); g.e.jogo_destino(g.j, x, z, 1); g.e.jogo_ir(g.j); anda(15); assert.ok(Math.hypot(g.n(GAME.x) - a[0], g.n(GAME.z) - a[1]) < 5, 'foi direto'); assert.equal(g.n(GAME.deliveryMoney), grana, 'pagou');
})));
let encontros = 0;
test('bcd2fa01: correndo em qualquer rumo contra alguém em pé, o jogador não passa por dentro', () => paraTodo(8, s => ({ l: lugar(s), q: s.u(), rumo: s.entre(-3.14, 3.14) }), noJogo((g, { l, q, rumo }) => {
  g.vai(...l, 14); anda(10); const vale = i => A(i, PERSON.activity) !== CAIDO && A(i, PERSON.simulatedBy) === 0, P = Array.from({ length: g.n(GAME.personCount) }, (_, i) => i).filter(vale); if (!P.length) return; const id = A(P[Math.floor(q * P.length)], PERSON.id), acha = () => { for (let i = 0; i < g.n(GAME.personCount); i++) if (A(i, PERSON.id) === id) return i; return -1; };
  let i = acha(); const x = A(i, PERSON.x) - Math.sin(rumo) * 5, z = A(i, PERSON.z) - Math.cos(rumo) * 5; g.e.jogo_vai(g.j, x, z, rumo, 14); g.e.jogo_tecla(g.j, 0, 1); g.e.jogo_tecla(g.j, 4, 1); let perto = 9;
  try { for (let k = 0; k < 90; k++) { anda(1, 1 / 60); i = acha(); if (i < 0 || !vale(i)) break; const d = Math.hypot(A(i, PERSON.x) - g.n(GAME.x), A(i, PERSON.z) - g.n(GAME.z)); if (g.n(GAME.fallen) <= 0 && Math.abs(A(i, PERSON.y) - g.n(GAME.bodyY)) < 1) perto = Math.min(perto, d); } } finally { g.e.jogo_tecla(g.j, 0, 0); g.e.jogo_tecla(g.j, 4, 0); }
  assert.ok(perto > .22, `chegou a ${perto.toFixed(2)} m do meio da pessoa`); encontros += perto < .7;
})).then(() => assert.ok(encontros, 'não encostou em ninguém: o teste não prova nada')));
test('41587044: aberto há qualquer tempo, o jogo segue', () => paraTodo(12, s => ({ quadro: s.sim(.3) ? 4294967296 - s.inteiro(0, 30) : Math.floor(2 ** s.entre(8, 34)), l: lugar(s) }), noJogo((g, { quadro, l }) => {
  g.vai(...l); g.e.jogo_idade(g.j, quadro, Math.min(quadro / 60, 86400)); anda(40); assert.equal(g.n(GAME.placeReady), 1);
})));
