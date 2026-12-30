import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abre, anda, g, V } from './cidade.mjs';

test('o trânsito flui: em 10 minutos de jogo na avenida, na praça e no bairro, quase ninguém passa 60 s sem sair de um raio de 30 m, parado ou indo e voltando', async t => {
  const CALCADAS = [[200, -59], [51.8, -39.8], [-5.7, -93], [76, -58.1]], RAIO = 30, TEMPO = 60, LIMITE = 3; let parte = 0; const notas = [];
  for (const [x, z] of CALCADAS) {
    abre(); g.vai(x, z, 0, 15); const onde = new Map(); let todos = 0, presos = 0;
    for (let s = 0; s < 600; s++) {
      anda(30); const vivos = new Set();
      for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.model) < 72) { const n = V(i, VEHICLE.id), p = onde.get(n); vivos.add(n); todos++; if (!p || Math.hypot(V(i, VEHICLE.x) - p.x, V(i, VEHICLE.z) - p.z) > RAIO) onde.set(n, { x: V(i, VEHICLE.x), z: V(i, VEHICLE.z), s }); else if (s - p.s > TEMPO) presos++; }
      for (const n of onde.keys()) if (!vivos.has(n)) onde.delete(n);
    }
    assert.ok(todos > 3000, `só ${todos} carros-segundo: o caso não prova nada`); notas.push(`${(100 * presos / todos).toFixed(1)}% em (${x}, ${z})`); parte += 100 * presos / todos / CALCADAS.length;
  }
  t.diagnostic(notas.join(', ')); assert.ok(parte < LIMITE, `${parte.toFixed(1)}% do tempo dos carros foi sem sair de ${RAIO} m há mais de ${TEMPO} s: ${notas.join(', ')}`);
});

test('a bicicleta de morador não empurra para a avenida as motos estacionadas na praça', () => {
  for (const [px, pz] of [[51.8, -39.8], [-5.7, -93]]) {
    abre(); g.vai(px, pz, 0, 15); const motos = () => Array.from({ length: g.n(GAME.vehicleCount) }, (_, i) => i).filter(i => V(i, VEHICLE.driver) === 0 && [5, 6, 7, 8, 13].includes(V(i, VEHICLE.model)) && Math.hypot(V(i, VEHICLE.x) - 43, V(i, VEHICLE.z) + 54) < 12).map(i => [V(i, VEHICLE.id), V(i, VEHICLE.x), V(i, VEHICLE.z)]);
    const antes = motos(); assert.ok(antes.length >= 4, `só ${antes.length} motos na praça: o caso não prova nada`); let bicis = 0;
    for (let s = 0; s < 300; s++) { anda(30); for (let i = 0; i < g.n(GAME.vehicleCount); i++) bicis += V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.model) >= 72; }
    assert.ok(bicis > 100, 'nenhuma bicicleta andando: o caso não prova nada'); const depois = new Map(motos().map(([n, x, z]) => [n, [x, z]]));
    for (const [n, x, z] of antes) { const p = depois.get(n), d = p ? Math.hypot(p[0] - x, p[1] - z) : 99; assert.ok(d < .5, `a moto ${n} foi parar a ${d.toFixed(1)} m da vaga em 5 minutos`); }
  }
});
