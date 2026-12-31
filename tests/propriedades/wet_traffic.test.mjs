import { GAME, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo, abreSala, le } from './base.mjs'; import { TO_PLAYERS, TO_SERVER, problem } from '../../pipeline/blood/protocol.mjs';
import { abre, anda, g, V } from './cidade.mjs'; import { rain } from './wet.mjs';

function watch(x, z, wet, seconds, day) {
  abre({ data: 1.79e9 + day * 86413 }); g.vai(x, z, 0, 15); if (wet) rain(true, 64); const last = new Map(); let bumps = 0, wear = 0, speed = 0, seen = 0;
  for (let s = 0; s < seconds; s++) {
    g.e.jogo_tempo(g.j, +wet, -1); anda(30);
    for (let i = 0; i < g.n(GAME.vehicleCount); i++) if (V(i, VEHICLE.driver) === 2 && V(i, VEHICLE.model) < 72) { const n = V(i, VEHICLE.id), w = V(i, VEHICLE.wear), d = V(i, VEHICLE.damage), o = last.get(n); if (o && (w > o.w + 1e-4 || d !== o.d)) { bumps++; wear += Math.max(0, w - o.w); } last.set(n, { w, d }); seen++; speed += V(i, VEHICLE.speed); }
  }
  assert.ok(seen > seconds * 5, `only ${seen} car-seconds: the case proves nothing`); return { bumps, wear, speed: speed / seen, seen };
}
const WET_GRIP = JSON.parse(/const WET_GRIP: \[f32; \d+\] = (\[[^\]]+\])/.exec(String(le('blood/jogo/mundo.blood')))[1]), PAVED = [1, 2, 3], CAREFUL = Math.sqrt(Math.max(...PAVED.map(k => WET_GRIP[k]))), SECONDS = 140, TWICE = 2;
test('traffic slows down in the rain by at least half of what its caution asks for, and does not crash twice as often as on a dry day', t => {
  const sum = wet => [[200, -59], [-5.7, -93], [76, -58.1], [1127, 154], [-274, -565]].flatMap(([x, z]) => [1, 2].map(day => watch(x, z, wet, SECONDS, day))).reduce((a, b) => ({ bumps: a.bumps + b.bumps, wear: a.wear + b.wear, speed: a.speed + b.speed / 10 }), { bumps: 0, wear: 0, speed: 0 }), dry = sum(false), wet = sum(true);
  const all = `dry ${dry.bumps} bumps, wear ${dry.wear.toFixed(2)}, ${(dry.speed * 3.6).toFixed(1)} km/h; wet ${wet.bumps}, ${wet.wear.toFixed(2)}, ${(wet.speed * 3.6).toFixed(1)} km/h`; t.diagnostic(all);
  assert.ok(dry.bumps >= 15, `only ${dry.bumps} bumps on the dry day: the case proves nothing`); assert.ok(wet.bumps <= dry.bumps * TWICE, all);
  assert.ok(wet.speed < dry.speed * (1 + CAREFUL) / 2, `${all}; careful drivers keep to ${(CAREFUL * 100).toFixed(0)}% of the dry speed`);
});
const wetness = g => g.n(GAME.wetness), open = () => { const g = abreJogo(); g.e.jogo_estado(g.j, 1); g.passo(); return g; };
async function roomOf(places) {
  const games = places.map(open), room = await abreSala(games[0].agora);
  const join = (g, [x, z]) => { const i = games.indexOf(g); g.vai(x, z); g.sai.length = 0; g.e.jogo_sala(g.j, 1, i + 6, 1000 + i); g.heard = []; g.c = room.entra('J' + i, { a: i + 6, h: g.n(GAME.hour), c: g.n(GAME.rainTarget), w: wetness(g) }); };
  const listen = g => { for (const m of g.c.msgs.splice(0)) { assert.equal(problem(m, TO_PLAYERS), null, JSON.stringify(m).slice(0, 200)); g.heard.push(m); g.recado(JSON.stringify(m)); } };
  const run = (seconds, each = () => { }) => { for (let n = 0; n < seconds * 20; n++) { for (const g of games) { if (g.hidden) continue; g.e.jogo_perdoa(g.j); g.passo(.05); for (const s of g.sai.splice(0)) { const m = JSON.parse(s); assert.equal(problem(m, TO_SERVER), null, s.slice(0, 200)); g.c.diz(m); } } for (const g of games) if (!g.hidden) listen(g); each(); } };
  const same = (when, slack = .01) => { const all = games.map(wetness); assert.ok(Math.max(...all) - Math.min(...all) < slack, `${when}: ${all.map(w => w.toFixed(3)).join(', ')}`); return all[0]; };
  for (const [i, place] of places.entries()) join(games[i], place); return { games, join, listen, run, same, rain: on => games[0].e.jogo_tempo(games[0].j, +on, -1) };
}
test('everyone in the room has the same wetness, also who joins in the middle of the rain or while the road dries', async () => {
  const { games, join, run, same, rain } = await roomOf([[30, 20], [33, 20]]);
  run(2); rain(true); run(25); const early = same('25 s into the rain'); assert.ok(early > .3 && early < .5, `wetness ${early}`);
  games.push(open()); assert.equal(wetness(games[2]), 0); join(games[2], [36, 20]); run(2); same('joined in the rain'); run(50); assert.equal(same('soaked'), 1);
  rain(false); run(30); games.push(open()); join(games[3], [39, 20]); run(2); const drying = same('joined while it dries'); assert.ok(drying > .4 && drying < .75, `wetness ${drying}`);
});
for (const [distance, z, most] of [[500, 520, 7], [1500, 1520, 1.5]]) test(`a player ${distance} m away hears the others less often, and gets the rain and the wet road without waiting`, async () => {
  const { games: [host, far], run, same, rain } = await roomOf([[30, 20], [30, z]]); run(3); far.heard.length = 0; run(20); const rate = far.heard.filter(m => m.t === 'e').length / 20; assert.ok(rate > .2 && rate < most, `${rate} updates per second: distance does not pace them, and the case proves nothing`);
  far.heard.length = 0; rain(true); run(.1); const [news] = far.heard.filter(m => m.t === 'm'); assert.ok(news, 'the rain waited for the distance'); assert.deepEqual([news.c, typeof news.w], [1, 'number']);
  run(65, () => same(`${distance} m away, while it gets wet`)); assert.equal(wetness(far), 1); const told = far.heard.filter(m => m.t === 'm'); assert.ok(told.length > 1 && told.at(-1).w > .9, 'the host did not repeat the wetness'); rain(false); run(30, () => same(`${distance} m away, while it dries`)); assert.ok(wetness(host) < .7);
});
for (const [what, before, during] of [['the rain started before the tab was hidden', true, null], ['the rain starts while the tab is hidden', false, true], ['the rain stops while the tab is hidden', true, false]]) test(`a tab that comes back finds the road as wet as the others: ${what}`, async () => {
  const { games: [host, tab], listen, run, same, rain } = await roomOf([[30, 20], [30, 1520]]); run(2); if (before) { rain(true); run(10); }
  const was = wetness(tab), since = () => { const m = tab.c.msgs.findLastIndex(m => m.t === 'm'); return m < 0 ? 0 : m + 1; }; tab.hidden = true; tab.c.diz({ t: 'fora' }); let away = 0, heard = 0; const pass = seconds => run(seconds, () => { away += .05; if (since() !== heard) { heard = since(); away = 0; } });
  pass(8); if (during !== null) rain(during); pass(22); assert.equal(wetness(tab), was, 'the hidden tab moved: the case proves nothing'); assert.ok(Math.abs(wetness(host) - was) > .1, 'the wetness did not change meanwhile: the case proves nothing');
  tab.hidden = false; listen(tab); tab.e.jogo_catch_up(tab.j, away); same('back', .02); run(5, () => same('after coming back', .02));
});
test('a page from before the wet road is told to reload, and never enters half-working', async () => {
  const { entra, sala } = await abreSala(), { PROTO } = await import('../../servidor/src/sala.js'); assert.notEqual(PROTO, 0); const old = entra('Old', { v: PROTO - 1 }); assert.deepEqual(old.msgs, [{ t: 'nao', por: 'versao' }]); assert.equal(old.ws.readyState, 3); assert.equal(sala.presentes.size, 0);
});
