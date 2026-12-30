import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala } from './base.mjs'; import { TO_PLAYERS, TO_SERVER, problem } from '../../pipeline/blood/protocol.mjs';
import { abre, anda, g, V } from './cidade.mjs'; import { rain } from './wet.mjs';

function watch(x, z, wet, seconds, day) {
  abre({ data: 1.79e9 + day * 86413 }); g.vai(x, z, 0, 15); if (wet) rain(true, 64); const last = new Map(); let bumps = 0, wear = 0, speed = 0, seen = 0;
  for (let s = 0; s < seconds; s++) {
    g.e.jogo_tempo(g.j, +wet, -1); anda(30);
    for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.model) < 72) { const n = V(i, VEHICLE.id), w = V(i, VEHICLE.wear), d = V(i, VEHICLE.damage), o = last.get(n); if (o && (w > o.w + 1e-4 || d !== o.d)) { bumps++; wear += Math.max(0, w - o.w); } last.set(n, { w, d }); seen++; speed += V(i, VEHICLE.speed); }
  }
  assert.ok(seen > seconds * 5, `only ${seen} car-seconds: the case proves nothing`); return { bumps, wear, speed: speed / seen, seen };
}
test('traffic slows down in the rain and does not crash more than on a dry day', t => {
  const sum = wet => [[200, -59], [-5.7, -93], [76, -58.1], [1127, 154], [-274, -565]].flatMap(([x, z]) => [1, 2].map(day => watch(x, z, wet, 200, day))).reduce((a, b) => ({ bumps: a.bumps + b.bumps, wear: a.wear + b.wear, speed: a.speed + b.speed / 10 }), { bumps: 0, wear: 0, speed: 0 }), dry = sum(false), wet = sum(true);
  const all = `dry ${dry.bumps} bumps, wear ${dry.wear.toFixed(2)}, ${(dry.speed * 3.6).toFixed(1)} km/h; wet ${wet.bumps}, ${wet.wear.toFixed(2)}, ${(wet.speed * 3.6).toFixed(1)} km/h`; t.diagnostic(all);
  assert.ok(wet.bumps <= dry.bumps * 1.25 && wet.wear <= dry.wear * 1.25, all); assert.ok(wet.speed < dry.speed, all);
});
test('everyone in the room has the same wetness, also who joins in the middle of the rain or while the road dries', async () => {
  const open = () => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; }, games = [open(), open()], room = await abreSala(games[0].agora), wet = g => g.n(GAME.wetness);
  const join = (g, i) => { g.vai(30 + i * 3, 20); g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.c = room.entra('J' + i, { a: i + 6, h: g.n(GAME.hour), c: g.n(GAME.rainTarget), w: wet(g) }); };
  const run = seconds => { for (let n = 0; n < seconds * 20; n++) { for (const g of games) { g.e.jogo_perdoa(g.j); g.passo(.05); for (const s of g.sai.splice(0)) { const m = JSON.parse(s); assert.equal(problem(m, TO_SERVER), null, s.slice(0, 200)); g.c.diz(m); } } for (const g of games) for (const m of g.c.msgs.splice(0)) { assert.equal(problem(m, TO_PLAYERS), null, JSON.stringify(m).slice(0, 200)); g.recado(JSON.stringify(m)); } } };
  const same = when => { const all = games.map(wet); assert.ok(Math.max(...all) - Math.min(...all) < .03, `${when}: ${all.map(w => w.toFixed(3)).join(', ')}`); return all[0]; };
  games.forEach(join); run(2); games[0].e.jogo_tempo(games[0].j, 1, -1); run(25); const early = same('25 s into the rain'); assert.ok(early > .3 && early < .5, `wetness ${early}`);
  games.push(open()); assert.equal(wet(games[2]), 0); join(games[2], 2); run(2); same('joined in the rain'); run(50); assert.equal(same('soaked'), 1);
  games[0].e.jogo_tempo(games[0].j, 0, -1); run(30); games.push(open()); join(games[3], 3); run(2); const drying = same('joined while it dries'); assert.ok(drying > .4 && drying < .75, `wetness ${drying}`);
});
