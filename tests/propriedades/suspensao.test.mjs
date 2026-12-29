import { VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { g, V } from './cidade.mjs'; import { FRENTE, MAO, meu, monta, solta, tecla } from './pista.mjs';

const CARROS = { fusca: [2, 2.4, .77], opala: [3, 2.667, .88], onix: [11, 2.551, .87], hilux: [4, 3.085, .915], actros: [58, 0, 0] }, GRAU = 180 / Math.PI;
// Uma lombada de 10 cm numa reta, e a guia da calçada 3,6 m ao lado do meio da rua.
const X = -187.03, Z = -272.03, TX = -.758, TZ = -.652, RUMO = Math.atan2(TX, TZ), LONGE = 60, em = (d, lado = 0) => [X - TX * d + Math.cos(RUMO) * lado, Z - TZ * d - Math.sin(RUMO) * lado, RUMO];
const simula = () => { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, 1 / 60); const i = meu(), v = k => V(i, k); return { y: v(VEHICLE.y), sobe: v(VEHICLE.bodyHeave), rola: v(VEHICLE.bodyRoll) * GRAU, mergulha: v(VEHICLE.bodyPitch) * GRAU, f: v(VEHICLE.forwardSpeed), yaw: v(VEHICLE.heading), ar: v(VEHICLE.airTime), pitch: v(VEHICLE.pitch), roll: v(VEHICLE.roll), chao: [VEHICLE.groundFrontLeft, VEHICLE.groundFrontRight, VEHICLE.groundRearLeft, VEHICLE.groundRearRight].map(v), carga: [VEHICLE.loadFrontLeft, VEHICLE.loadFrontRight, VEHICLE.loadRearLeft, VEHICLE.loadRearRight].map(v), solta: [VEHICLE.offsetFrontLeft, VEHICLE.offsetFrontRight, VEHICLE.offsetRearLeft, VEHICLE.offsetRearRight].map(v) }; };
function poe(onde, kmh) { solta(); g.e.jogo_poe(g.j, ...onde); g.e.jogo_empurra(g.j, meu(), 0); tecla(MAO, 1); for (let k = 0; k < 150; k++) simula(); tecla(MAO, 0); g.e.jogo_poe(g.j, ...onde); g.e.jogo_empurra(g.j, meu(), kmh / 3.6); }
function passa(kmh, seg, onde = em(14)) { poe(onde, kmh); let f = kmh / 3.6; return Array.from({ length: Math.round(seg * 60) }, () => { tecla(FRENTE, f < kmh / 3.6); const m = simula(); f = m.f; return m; }); }
const maior = (l, f) => l.reduce((s, m) => Math.max(s, f(m)), -Infinity), junta = (l, k) => l.reduce((s, m) => s + m[k], 0) / l.length;

for (const [nome, [t, wb, hx]] of Object.entries(CARROS)) {
  test(`${nome}: parado, assenta na altura dele e não se mexe mais`, () => {
    monta(t, em(LONGE)); poe(em(LONGE), 0); tecla(MAO, 1); for (let k = 0; k < 120; k++) simula(); const l = Array.from({ length: 120 }, simula);
    for (const k of ['sobe', 'rola', 'mergulha']) assert.ok(maior(l, m => m[k]) + maior(l, m => -m[k]) < (k === 'sobe' ? .001 : .05), `${k} ainda balança ${(maior(l, m => m[k]) + maior(l, m => -m[k])).toFixed(3)}`);
    assert.ok(Math.abs(l[0].sobe) < .01, `parou a ${(l[0].sobe * 100).toFixed(1)} cm da altura dele`); assert.ok(l[0].carga.every(c => Math.abs(c - 1) < .03), `cada roda carrega ${l[0].carga.map(c => c.toFixed(2))}`);
  });
  for (const kmh of [30, 55, 80]) test(`${nome}: passa na lombada a ${kmh} km/h, a mola trabalha, e o carro não capota, não afunda nem sai do rumo`, () => {
    monta(t, em(LONGE)); const l = passa(kmh, 4), alto = maior(l, m => Math.max(...m.chao) - Math.min(...m.chao)); assert.ok(alto > .06, 'não passou na lombada: o caso não prova nada');
    assert.ok(maior(l, m => Math.abs(m.pitch * GRAU + m.mergulha)) < 9 && maior(l, m => Math.abs(m.roll * GRAU + m.rola)) < 6, `inclinou ${maior(l, m => Math.abs(m.pitch * GRAU + m.mergulha)).toFixed(1)} e ${maior(l, m => Math.abs(m.roll * GRAU + m.rola)).toFixed(1)} graus`);
    assert.ok(maior(l, m => -m.sobe) < .12 && maior(l, m => m.sobe) < .12, `a carroceria foi de ${(-maior(l, m => -m.sobe) * 100).toFixed(1)} a ${(maior(l, m => m.sobe) * 100).toFixed(1)} cm`);
    assert.ok(maior(l, m => m.sobe) + maior(l, m => -m.sobe) > .025, 'a carroceria foi colada nas rodas, sem mola'); assert.ok(maior(l, m => Math.max(...m.carga)) > 1.25 && maior(l, m => -Math.min(...m.carga)) > -.8, 'nenhuma roda pesou nem aliviou');
    assert.ok(maior(l, m => Math.abs(Math.atan2(Math.sin(m.yaw - RUMO), Math.cos(m.yaw - RUMO)))) * GRAU < 3, 'saiu do rumo');
  });
  test(`${nome}: depois da lombada para de balançar em 2,5 s`, () => {
    monta(t, em(LONGE)); const l = passa(40, 6), subiu = l.findLastIndex(m => Math.max(...m.chao) - Math.min(...m.chao) > .06); assert.ok(subiu > 0 && subiu < 200, 'não passou na lombada: o caso não prova nada');
    const antes = maior(l.slice(0, subiu + 30), m => Math.abs(m.sobe)), fim = maior(l.slice(subiu + 150), m => Math.abs(m.sobe)); assert.ok(fim < Math.max(.006, antes * .25), `balançou ${(antes * 100).toFixed(1)} cm na lombada e ainda ${(fim * 100).toFixed(1)} cm 2,5 s depois`);
  });
  if (wb) test(`${nome}: com um lado na guia, cada roda fica no seu chão e a carroceria se inclina menos que ele`, () => {
    monta(t, em(LONGE)); const l = passa(30, 3, em(14, 3.6)).slice(4), lado = m => (m.chao[0] + m.chao[2] - m.chao[1] - m.chao[3]) / 2; assert.ok(maior(l, m => Math.abs(m.chao[0] - m.chao[1])) > .08, 'nenhuma roda subiu na guia: o caso não prova nada');
    const roda = (m, n) => m.y + Math.tan(m.pitch) * (n < 2 ? wb / 2 : -wb / 2) + Math.tan(m.roll) * (n % 2 ? -.85 : .85) * hx + m.solta[n] - m.chao[n], fora = maior(l, m => m.ar ? 0 : Math.max(...[0, 1, 2, 3].map(n => Math.abs(roda(m, n))))); assert.ok(fora < .02, `uma roda ficou a ${(fora * 100).toFixed(1)} cm do chão`);
    const chao = l.map(m => Math.atan2(lado(m), 1.7 * hx) * GRAU), corpo = l.map(m => m.roll * GRAU + m.rola), salto = a => maior(a.slice(1).map((x, i) => Math.abs(x - a[i])), x => x); assert.ok(salto(corpo) < salto(chao) * .6, `a carroceria virou ${salto(corpo).toFixed(2)} graus num quadro, e o chão ${salto(chao).toFixed(2)}`);
  });
}
test('o Opala, de mola macia, usa mais curso que o Onix na mesma lombada, e os dois voltam à altura deles', () => {
  const curso = {}; for (const n of ['opala', 'onix']) { monta(CARROS[n][0], em(LONGE)); const l = passa(30, 5); curso[n] = maior(l, m => m.sobe) + maior(l, m => -m.sobe); assert.ok(Math.abs(junta(l.slice(-60), 'sobe')) < .01, `${n} acabou fora da altura`); }
  assert.ok(curso.opala > curso.onix * 1.1, `Opala ${(curso.opala * 100).toFixed(1)} cm e Onix ${(curso.onix * 100).toFixed(1)} cm`);
});
