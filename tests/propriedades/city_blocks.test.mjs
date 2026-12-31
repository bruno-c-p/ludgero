import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { readPlants } from '../../pipeline/blood/split_plants.mjs';

const read = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8'), blocks = JSON.parse(read('game/blood/quadras.json')), world = JSON.parse(read('game/data/world.json'));
const place = (w, u, v) => { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, e = (w.b[0] - w.a[0]) / l, s = (w.b[1] - w.a[1]) / l; return [w.a[0] + e * u - s * v, w.a[1] + s * u + e * v]; };
const middle = (w, s) => place(w, (s[0] + s[1]) / 2, (s[2] + s[3]) / 2), area = s => (s[1] - s[0]) * (s[3] - s[2]);
const bodies = blocks.flatMap(q => q.obras.filter(w => !w.cola).flatMap(w => (w.solidos || []).filter(s => s[5] > 1.5 && area(s) > 4).map(s => ({ block: q.nome, w, s, at: middle(w, s) }))));
const pitches = [...read('blood/jogo/pitches.blood').matchAll(/^ {4}\[([-\d., ]+)\],$/gm)].map(m => m[1].split(',').map(Number));

test('no building stands on a sports pitch', () => {
  assert.ok(pitches.length > 20, 'the pitch table is empty');
  for (const { block, w, s } of bodies) for (const u of [s[0], (s[0] + s[1]) / 2, s[1]]) for (const v of [s[2], (s[2] + s[3]) / 2, s[3]]) {
    const [x, z] = place(w, u, v), hit = pitches.find(([X, Z, e, n, hx, hz]) => Math.abs((x - X) * e + (z - Z) * n) < hx - 2 && Math.abs((z - Z) * e - (x - X) * n) < hz - 2);
    assert.ok(!hit, `${block}: a building reaches the pitch at ${hit?.slice(0, 2)}`);
  }
});

test('a house-sized building with nobody around is not a tower', () => {
  const near = ([x, z]) => world.bld.filter(b => Math.hypot(b[3][0] - x, b[3][1] - z) < 60).length;
  for (const { block, s, at } of bodies) if (s[5] > 9 && area(s) < 300) assert.ok(near(at) >= 4, `${block}: ${s[5]} m tall over ${area(s).toFixed(0)} m² at ${at.map(Math.round)}, alone`);
});

test('every building that fills an empty footprint is solid', () => {
  const added = blocks.filter(q => q.nome.startsWith('z_gap')); assert.ok(added.length, 'no fill-in blocks');
  for (const q of added) for (const w of q.obras.filter(w => !w.cola)) assert.ok(w.solidos?.length, `${q.nome}: a building without collision`);
});

test('no tree or bush grows inside a building or on a pitch', () => {
  const list = JSON.parse(read('game/arv/q/lista.json')).filter(q => q && q.nome), raw = f => fs.readFileSync(new URL('../../game/blood/' + f, import.meta.url)), plants = [], cells = new Map(), size = 32;
  for (const { squares } of [readPlants(raw('mato.bin'), raw('far_plants.bin'))]) for (const q of squares) for (let at = 0; at < q.plants.length; at += 14) plants.push([q.plants.readFloatLE(at), q.plants.readFloatLE(at + 4), 'recorded']);
  for (const q of list) for (const w of q.obras) {
    for (const t of w.plantas) plants.push([...place(w, t[1], t[2]), q.nome]);
    for (const s of w.solidos) if (s[5] > 1.5 && Math.min(s[1] - s[0], s[3] - s[2]) > 1.3) { const [x, z] = middle(w, s), r = Math.hypot(s[1] - s[0], s[3] - s[2]) / 2; for (let i = Math.floor((x - r) / size); i <= Math.floor((x + r) / size); i++) for (let j = Math.floor((z - r) / size); j <= Math.floor((z + r) / size); j++) { const k = i + ',' + j; (cells.get(k) || cells.set(k, []).get(k)).push([w, s]); } }
  }
  assert.ok(plants.length > 50000, 'the plants were not read');
  for (const [x, z, from] of plants) {
    assert.ok(!pitches.some(([X, Z, e, n, hx, hz]) => Math.abs((x - X) * e + (z - Z) * n) < hx - .1 && Math.abs((z - Z) * e - (x - X) * n) < hz - .1), `${from}: a plant on a pitch at ${x.toFixed(1)}, ${z.toFixed(1)}`);
    for (const [w, s] of cells.get(Math.floor(x / size) + ',' + Math.floor(z / size)) || []) { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]) || 1, e = (w.b[0] - w.a[0]) / l, n = (w.b[1] - w.a[1]) / l, u = (x - w.a[0]) * e + (z - w.a[1]) * n, v = (z - w.a[1]) * e - (x - w.a[0]) * n; assert.ok(!(u > s[0] + .1 && u < s[1] - .1 && v > s[2] + .1 && v < s[3] - .1), `${from}: a plant inside a building at ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  }
});
