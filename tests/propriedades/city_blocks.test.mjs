import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';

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
  for (const q of added) for (const w of q.obras) assert.ok(w.solidos?.length, `${q.nome}: a building without collision`);
});
