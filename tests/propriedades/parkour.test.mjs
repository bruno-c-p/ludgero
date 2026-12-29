import { GAME, VEHICLE, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, paraTodo } from './base.mjs'; import { anda, g, noJogo, V } from './cidade.mjs';

const FRENTE = 0, CORRE = 4, PULA = 5, MAO_E = 10, MAO_D = 14;
// x, z e topo do muro, para onde se cruza, e metade da espessura
const GRADIL = { x: -23.75, z: -65, topo: 49.675, yaw: -2.467, e: .08 }, MURO = { x: 43.71, z: -36.44, topo: 50.033, yaw: 2.372, e: .34 }, FINO = { x: -121.73, z: 183.48, topo: 49.536, yaw: -2.234, e: .1 }, PAREDE = { x: 53.24, z: -74.98, topo: 51.493, yaw: .841, e: .2 };
const eu = () => [g.n(GAME.x), g.n(GAME.bodyY), g.n(GAME.z)], passou = (m, [x, , z] = eu()) => (x - m.x) * Math.sin(m.yaw) + (z - m.z) * Math.cos(m.yaw);
const tecla = (...l) => { for (const [k, v] of l) g.e.jogo_tecla(g.j, k, v); }, solta = () => tecla([FRENTE, 0], [CORRE, 0], [PULA, 0]);
const poe = (m, longe, torto = 0) => { solta(); g.vai(m.x - Math.sin(m.yaw) * longe, m.z - Math.cos(m.yaw) * longe, m.yaw + torto); anda(15); };
/** Anda `n` quadros e confere, em cada um, que o corpo não está dentro do muro nem deu salto. */
function segue(m, n, dt, cada = () => { }) {
  let antes = eu();
  for (let q = 0; q < n; q++) {
    cada(q); anda(1, dt); const p = eu(), s = passou(m, p);
    assert.ok(Math.abs(s) > m.e || p[1] > m.topo - .8, `atravessou o muro com os pés ${(m.topo - p[1]).toFixed(2)} m abaixo do topo`);
    assert.ok(Math.hypot(...p.map((v, k) => v - antes[k])) < 11 * dt + .02, 'o corpo deu um salto'); antes = p;
  }
}
const sobe = (m, dt, corre) => { tecla([FRENTE, 1], [CORRE, +corre]); segue(m, Math.ceil(3.2 / dt), dt, () => { if (passou(m) > -m.e - .7) { tecla([PULA, 1]); if (g.n(GAME.bodyY) > m.topo - .7) solta(); } }); solta(); segue(m, 10, dt); };
const caso = s => ({ dt: s.um([1 / 30, 1 / 60, 1 / 144]), torto: s.entre(-.35, .35), corre: s.sim() });

test('correndo contra a mureta, salta por cima sem parar', () => paraTodo(8, s => ({ dt: s.um([1 / 30, 1 / 60, 1 / 144]), torto: s.entre(-.3, .3) }), noJogo((_, { dt, torto }) => {
  poe(GRADIL, 5, torto); tecla([FRENTE, 1], [CORRE, 1]); let lento = 9; segue(GRADIL, Math.ceil(2 / dt), dt, () => { if (Math.abs(passou(GRADIL)) < 1) lento = Math.min(lento, g.n(GAME.speed)); }); solta();
  assert.ok(passou(GRADIL) > 2, 'ficou preso na mureta'); assert.ok(lento > 3.5, `quase parou: ${lento.toFixed(1)} m/s`);
})));
test('andando contra a mureta, para nela', noJogo(() => { poe(GRADIL, 3); tecla([FRENTE, 1]); segue(GRADIL, 150, 1 / 60); solta(); assert.ok(passou(GRADIL) < -.3); }));
for (const [nome, m] of [['muro largo de 1,8 m', MURO], ['muro fino de 2 m', FINO]]) test(`com o pulo, termina de pé em cima do ${nome}, e dali desce do outro lado`, () => paraTodo(8, caso, noJogo((_, { dt, torto, corre }) => {
  poe(m, 3, torto); sobe(m, dt, corre); assert.ok(Math.abs(g.n(GAME.bodyY) - m.topo) < .05, `os pés ficaram a ${(g.n(GAME.bodyY) - m.topo).toFixed(2)} m do topo`); assert.ok(Math.abs(passou(m)) < m.e + .1, 'não está em cima');
  anda(60); assert.ok(Math.abs(g.n(GAME.bodyY) - m.topo) < .05, 'escorregou de cima'); tecla([FRENTE, 1]); segue(m, Math.ceil(1.2 / dt), dt); solta(); assert.ok(passou(m) > m.e && g.n(GAME.bodyY) < m.topo - 1, 'não desceu do outro lado');
})));
test('parede de 3 m não se sobe nem se atravessa', () => paraTodo(6, caso, noJogo((_, { dt, torto, corre }) => {
  poe(PAREDE, 2.4, torto); const y = g.n(GAME.bodyY); let alto = 0; tecla([FRENTE, 1], [CORRE, +corre]); segue(PAREDE, Math.ceil(4 / dt), dt, q => { tecla([PULA, q * dt % .5 < .25 ? 1 : 0]); alto = Math.max(alto, g.n(GAME.bodyY) - y); }); solta();
  assert.ok(passou(PAREDE) < -.3, 'passou da parede'); assert.ok(alto < 1.1, `subiu ${alto.toFixed(2)} m`);
})));
test('subindo, as duas mãos ficam na borda do muro', noJogo(() => {
  poe(MURO, 1); let juntas = 0; segue(MURO, 130, 1 / 60, () => {
    tecla([PULA, 1]); const falta = MURO.topo - g.n(GAME.bodyY); if (falta > 1.5 || falta < .6 || passou(MURO) > -.5) return;
    if ([MAO_E, MAO_D].every(b => { const [x, y, z] = [PERSON.playerBoneX, PERSON.playerBoneY, PERSON.playerBoneZ].map(k => g.e.jogo_alguem(g.j, b, k)); return Math.abs(y - MURO.topo) < .16 && Math.abs(passou(MURO, [x, y, z]) + MURO.e) < .2; })) juntas++;
  }); solta(); assert.ok(juntas > 15, `as mãos só ficaram na borda por ${juntas} quadros`);
}));
test('no salto, a mão se apoia na mureta', noJogo(() => {
  poe(GRADIL, 5); tecla([FRENTE, 1], [CORRE, 1]); let juntas = 0; segue(GRADIL, 110, 1 / 60, () => { const [x, y, z] = [PERSON.playerBoneX, PERSON.playerBoneY, PERSON.playerBoneZ].map(k => g.e.jogo_alguem(g.j, MAO_E, k)); juntas += Math.abs(y - GRADIL.topo) < .1 && Math.abs(passou(GRADIL, [x, y, z])) < .12; }); solta(); assert.ok(juntas >= 6, `a mão só ficou na mureta por ${juntas} quadros`);
}));
const ALTO_DO_OPALA = 1.385;
test('com o pulo, sobe no capô do carro parado, e do capô no teto; pelo lado, vai direto ao teto', noJogo(() => {
  g.vai(41, -28, 0); for (let k = 0; !g.e.jogo_surge(g.j, 3); k++) { assert.ok(k < 600, 'o modelo não chegou'); anda(1); }
  const i = g.n(GAME.vehicleCount) - 1, [cx, cz, y] = [VEHICLE.x, VEHICLE.z, VEHICLE.heading].map(k => V(i, k)), s = Math.sin(y), c = Math.cos(y), ao = (l, f) => [cx + c * l + s * f, cz - s * l + c * f], pula = () => { tecla([PULA, 1]); anda(8, 1 / 60); tecla([PULA, 0]); anda(110, 1 / 60); }; anda(20);
  g.vai(...ao(0, 3), y + Math.PI); anda(15); const chao = g.n(GAME.bodyY); pula(); const capo = g.n(GAME.bodyY) - chao; assert.ok(capo > .8 && capo < 1.05, `no capô, os pés ficaram a ${capo.toFixed(2)} m do chão`);
  tecla([FRENTE, 1]); anda(25, 1 / 60); tecla([FRENTE, 0]); pula(); assert.ok(Math.abs(g.n(GAME.bodyY) - chao - ALTO_DO_OPALA) < .12, `do capô, foi parar a ${(g.n(GAME.bodyY) - chao).toFixed(2)} m`);
  g.vai(...ao(1.5, 0), y - Math.PI / 2); anda(15); pula(); assert.ok(Math.abs(g.n(GAME.bodyY) - chao - ALTO_DO_OPALA) < .12, `pelo lado, foi parar a ${(g.n(GAME.bodyY) - chao).toFixed(2)} m`);
}));
test('na sala, o amigo é visto subindo o muro, e o pulo no meio da rua continua sendo pulo', async () => {
  const { entra } = await abreSala(), J = ['Ana', 'Beto'].map(n => { const j = abreJogo(); j.e.jogo_estado(j.j, 1); j.passo(); const c = entra(n); return { ...j, c }; }), [A, B] = J;
  const passa = (n, cada = () => { }) => { for (let q = 0; q < n; q++) { cada(q); for (const j of J) { j.e.jogo_perdoa(j.j); j.passo(1 / 60); for (const s of j.sai.splice(0)) j.c.diz(s); } for (const j of J) for (const m of j.c.msgs.splice(0)) j.recado(JSON.stringify(m)); } };
  const poe = (j, m, longe, lado) => j.vai(m.x - Math.sin(m.yaw) * longe + Math.cos(m.yaw) * lado, m.z - Math.cos(m.yaw) * longe - Math.sin(m.yaw) * lado, m.yaw);
  poe(A, MURO, 1, 0); poe(B, MURO, 4, 1); passa(90);
  const ve = k => { for (let i = 0; i < B.n(GAME.personCount); i++) if (B.e.jogo_alguem(B.j, i, PERSON.friendNumber) > 0) return B.e.jogo_alguem(B.j, i, k); return NaN; };
  let subindo = 0; A.e.jogo_tecla(A.j, PULA, 1); passa(20); A.e.jogo_tecla(A.j, PULA, 0); passa(130, () => { subindo += ve(PERSON.vaulting) === 1; });
  assert.ok(Math.abs(A.n(GAME.bodyY) - MURO.topo) < .05, 'quem sobe não chegou em cima'); assert.ok(Math.abs(ve(PERSON.y) - MURO.topo) < .1, 'o amigo não foi visto em cima do muro'); assert.ok(subindo > 40, `só ${subindo} quadros com a pose de subir`); assert.equal(ve(PERSON.vaulting), 0, 'continuou na pose depois de subir');
  A.vai(20, -45, 0); B.vai(20, -50, 0); passa(90); let pulo = 0, noAr = 0; const y = ve(PERSON.y); A.e.jogo_tecla(A.j, PULA, 1); passa(15); A.e.jogo_tecla(A.j, PULA, 0); passa(60, () => { pulo += ve(PERSON.vaulting) === 1; noAr = Math.max(noAr, ve(PERSON.y) - y); });
  assert.ok(noAr > .5, 'o amigo não pulou: o caso não prova nada'); assert.equal(pulo, 0, 'pulou na rua com a pose de quem sobe um muro');
});
