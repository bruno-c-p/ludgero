import { GAME, PERSON } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, paraTodo } from './base.mjs';

const g = abreJogo(), { e, j, n } = g; e.jogo_estado(j, 1); g.vai(5, -12);
let hora = 1000; const PAREDE = [5.08, 48.15, -11.56], ESPERA = 30, eu = () => [n(GAME.x), n(GAME.y), n(GAME.z)], longe = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const longe3 = (a, b) => Math.hypot(...a.map((v, k) => v - b[k])), simula = (seg, antes = () => { }) => { for (let t = 0; t < seg - 1e-9; t += .05) { antes(); e.jogo_simula(j, .05); } }, espera = () => { hora += 100; e.jogo_idade(j, 0, hora); };
const alcance = () => { const p = eu(); let max = 0; for (let k = 0; k < 8 && max < 1.5; k++) { e.jogo_enfia(j, ...p); e.jogo_olha(j, Math.PI / 4, 0); e.jogo_anda(j, 0, 1); simula(1); e.jogo_anda(j, 0, 0); max = Math.max(max, longe(p, eu())); } return max; };
const desbuga = () => { e.jogo_desbuga(j); return eu(); };
function livre(onde) { // parede empurra e chão levanta quem está dentro deles: quem fica parado no lugar está fora dos dois
  assert.equal(n(GAME.onFoot), 1, 'a pé'); assert.equal(n(GAME.fallen), 0, 'em pé'); const p = eu(); simula(.5); const q = eu();
  assert.ok(longe(p, q) < .05 && Math.abs(p[1] - q[1]) < .1, `${onde}: não parou no lugar, de ${p} para ${q}`); const a = alcance(); assert.ok(a >= 1.5, `${onde}: só andou ${a.toFixed(2)} m`);
}
const vaiAoFusca = () => { g.vai(n(GAME.ownCarX) + 1.9 * Math.cos(n(GAME.ownCarHeading)), n(GAME.ownCarZ) - 1.9 * Math.sin(n(GAME.ownCarHeading)), n(GAME.ownCarHeading)); e.jogo_carro(j); for (let i = 0; i < 600 && (n(GAME.onFoot) !== 0 || i < 120); i++) { e.jogo_perdoa(j); g.passo(1 / 30); } assert.equal(n(GAME.onFoot), 0, 'não entrou no carro: o caso não prova nada'); };

test('preso na parede da igreja não sai andando, e desbugado sai', () => { e.jogo_enfia(j, ...PAREDE); simula(.2); const p = eu(), a = alcance(); assert.ok(a < 1.2, `andou ${a.toFixed(2)} m: o caso não prova nada`); espera(); e.jogo_enfia(j, ...p); const q = desbuga(); assert.ok(longe(p, q) < 40); livre('igreja'); });
test('embaixo do chão, caído e no carro: fica em pé, a pé e com controle', () => {
  espera(); g.vai(30, 20); e.jogo_enfia(j, 30, n(GAME.y) - 30, 20); desbuga(); livre('embaixo do chão');
  espera(); e.jogo_tomba(j, 3, 2, 0); simula(.3); assert.ok(n(GAME.fallen) > 0, 'não caiu: o caso não prova nada'); desbuga(); livre('caído');
  espera(); vaiAoFusca(); desbuga(); livre('no carro');
});
test('no meio do salto da mureta e da escalada do muro, solta e não termina o movimento', () => {
  const FRENTE = 0, CORRE = 4, PULA = 5;
  for (const [nome, x, z, yaw, longe, teclas, de, ate] of [['salto', -23.75, -65, -2.467, 5, [FRENTE, CORRE], .15, .6], ['escalada', 43.71, -36.44, 2.372, 1, [PULA], .5, 1.5]]) {
    const poe = () => { espera(); g.vai(x - Math.sin(yaw) * longe, z - Math.cos(yaw) * longe, yaw); simula(.5); const y = n(GAME.bodyY); for (const k of teclas) e.jogo_tecla(j, k, 1); let q = 0; while (q++ < 100 && !(n(GAME.bodyY) - y > de && n(GAME.bodyY) - y < ate)) e.jogo_simula(j, 1 / 60); for (const k of teclas) e.jogo_tecla(j, k, 0); assert.ok(q < 100, `${nome}: não chegou no meio, o caso não prova nada`); return eu(); };
    const meio = poe(); simula(.3); assert.ok(longe3(meio, eu()) > .3, `${nome}: sem desbugar o movimento não seguiu, o caso não prova nada`);
    poe(); desbuga(); livre(nome);
  }
});
test('de novo, só depois de 30 segundos de jogo', () => {
  espera(); g.vai(30, 20); desbuga(); e.jogo_enfia(j, ...PAREDE); assert.ok(longe(PAREDE, desbuga()) < .01, 'andou no intervalo');
  simula(ESPERA - 1); e.jogo_enfia(j, ...PAREDE); assert.ok(longe(PAREDE, desbuga()) < .01, 'andou antes da hora'); simula(1.2); e.jogo_enfia(j, ...PAREDE); assert.ok(longe(PAREDE, desbuga()) > 1.9, 'não soltou depois do intervalo');
});
test('não cura, não paga e não tira o procurado', () => {
  espera(); g.vai(30, 20); e.jogo_encrenca(j); e.jogo_encrenca(j); e.jogo_tomba(j, 12, 6, 0); simula(1); const antes = [GAME.stars, GAME.health, GAME.money].map(n); assert.ok(antes[0] > 0, 'sem estrelas: o caso não prova nada');
  const p = eu(); assert.ok(longe(p, desbuga()) > 1.9, 'não desbugou'); assert.deepEqual([GAME.stars, GAME.health, GAME.money].map(n), antes); e.jogo_perdoa(j);
});
test('de qualquer ponto do centro cai perto, fora de parede e com controle', () => paraTodo(60, s => [s.entre(-180, 180), s.entre(-180, 180), s.sim() ? -30 : 0], ([x, z, y]) => {
  espera(); e.jogo_enfia(j, x, y, z); const d = longe([x, y, z], desbuga()); assert.ok(d < 41, `foi parar a ${d.toFixed(1)} m`); livre(`${x}, ${z}`);
}));
test('na sala, o amigo vê a posição nova', async () => {
  const b = abreJogo(), sala = await abreSala(), dois = [g, b]; b.e.jogo_estado(b.j, 1); espera(); for (const k of dois) k.vai(30, 20);
  for (const [i, k] of dois.entries()) { k.sai.length = 0; k.e.jogo_sala(k.j, 1, i + 1, 1000 + i); k.c = sala.entra('J' + i, { a: i + 1 }); }
  const quadros = q => { for (let i = 0; i < q; i++) { for (const k of dois) { k.e.jogo_perdoa(k.j); k.passo(1 / 30); for (const m of k.sai.splice(0)) k.c.diz(m); } for (const k of dois) for (const m of k.c.msgs.splice(0)) k.recado(JSON.stringify(m)); } };
  const visto = () => { for (let i = 0; i < b.n(GAME.personCount); i++) if (b.e.jogo_alguem(b.j, i, PERSON.friendNumber) > 0) return [PERSON.x, PERSON.y, PERSON.z].map(k => b.e.jogo_alguem(b.j, i, k)); assert.fail('o amigo não aparece: o caso não prova nada'); };
  quadros(90); const antes = visto(), p = desbuga(); quadros(90); assert.ok(longe(antes, p) > 1.9, 'não saiu do lugar'); assert.ok(longe(visto(), p) < .5, `amigo em ${visto()}, eu em ${p}`);
});
