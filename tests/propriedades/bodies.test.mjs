import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import zlib from 'node:zlib'; import { abreJogo, le, RAIZ } from './base.mjs';
import { watchDraws } from './draws.mjs'; import { streams } from '../../pipeline/blood/split_bodies.mjs';

const BODY = /gente\/body\/(\d\d)\.bin/, OTHERS = 14, late = u => BODY.test(u) && !u.includes('/06.'), open = f => { const b = zlib.gunzipSync(le(f)), n = b.readUInt32LE(0); return { j: JSON.parse(b.subarray(4, 4 + n)), blob: b.subarray(4 + n), whole: b }; };

test('the game opens with one body, everyone else is drawn with it until their own arrives, and nobody is a hole', () => {
  const startup = Object.values(JSON.parse(le('pipeline/blood/startup_files.json'))).flat(2); assert.deepEqual(startup.filter(u => /gente\//.test(u) && /\.bin$/.test(u)), ['../gente/people.bin', '../gente/body/06.bin'], 'startup downloads other bodies');
  const asked = new Set(), w = watchDraws(), g = abreJogo({ traffic: false, gl: w.gl, hold: u => late(u) && !!asked.add(u) }); g.e.jogo_estado(g.j, 1); assert.equal(g.n(GAME.bodiesMissing), OTHERS);
  const clock = g.n(GAME.clock); w.take(); for (let i = 0; i < 60; i++) g.passo(); assert.equal(asked.size, OTHERS, 'the other bodies were not asked for when the game opened'); assert.ok(g.n(GAME.clock) !== clock, 'the world waited for a body'); assert.equal(g.textos[0] || '', '');
  assert.ok(g.n(GAME.personCount) > 10, 'the square is empty: this case proves nothing'); assert.ok(g.n(GAME.peopleStandIns) > 5, `only ${g.n(GAME.peopleStandIns)} people needed a body that has not arrived: this case proves nothing`);
  assert.ok(!w.take().some(d => d.hole), 'someone was drawn with a body that has not arrived');
  g.holdFiles(null); for (let i = 0; i < 300 && g.n(GAME.bodiesMissing); i++) g.passo(); assert.equal(g.n(GAME.bodiesMissing), 0, 'the bodies were let through and did not all reach the GPU');
  for (let i = 0; i < 240 && g.n(GAME.peopleStandIns); i++) g.passo(); assert.equal(g.n(GAME.peopleStandIns), 0, 'someone still wears the stand-in body 4 s after their own arrived'); w.take(); g.passo(); assert.ok(!w.take().some(d => d.hole));
});

test('the body the player chose is there when the game opens, and a body picked later is worn when it arrives', () => {
  const g = abreJogo({ traffic: false, firstBody: 9, hold: u => late(u) && !u.includes('/09.') }); assert.equal(g.n(GAME.bodiesMissing), OTHERS - 1); g.e.jogo_wear(g.j, 9); assert.equal(g.n(GAME.playerBody), 9, 'the chosen body was not there when the game opened');
  assert.throws(() => abreJogo({ traffic: false, firstBody: 9, hold: late }), /não ficou pronto/, 'the game opened without the body the player chose');
  const h = abreJogo({ traffic: false, hold: late }); h.e.jogo_estado(h.j, 1); h.e.jogo_wear(h.j, 3); for (let i = 0; i < 30; i++) h.passo(); assert.equal(h.n(GAME.playerBody), 6, 'the player wears a body that has not arrived');
  h.e.jogo_wear(h.j, 11); h.holdFiles(null); for (let i = 0; i < 120 && h.n(GAME.playerBody) !== 11; i++) h.passo(); assert.equal(h.n(GAME.playerBody), 11, 'the last body picked was not worn when it arrived');
});

test('muscle that arrives before its body is still on the body', () => {
  const faces = held => { const buffers = new Map(); let bound = 0; const gl = { gl_liga_buffer: (mem, a, b) => { if (a === 0x8892) bound = b; }, gl_dados: (mem, a, p, n) => { if (a === 0x8892) buffers.set(bound, Buffer.from(new Uint8Array(mem(), p >>> 0, n * 4))); }, gl_dados_em: (mem, a, off, p, n) => { const d = a === 0x8892 && buffers.get(bound); if (d) Buffer.from(new Uint8Array(mem(), p >>> 0, n * 4)).copy(d, off); } };
    const g = abreJogo({ traffic: false, gl, hold: held ? late : null }); g.e.jogo_estado(g.j, 1); for (let i = 0; i < 60; i++) g.passo(); const missing = g.n(GAME.bodiesMissing);
    g.entrega(700 + 3, zlib.gunzipSync(le('game/gente/musculo/3.bin'))); for (let i = 0; i < 10; i++) g.passo(); g.holdFiles(null); for (let i = 0; i < 300; i++) g.passo();
    return { missing, sums: [...buffers.values()].map(d => createHash('sha1').update(d).digest('hex')).sort() }; };
  const soon = faces(false), after = faces(true); assert.equal(soon.missing, 0); assert.equal(after.missing, OTHERS, 'the bodies were not held: this case proves nothing'); assert.deepEqual(after.sums, soon.sums);
});

test('the body files hold every mesh stream of gente.bin once, people.bin holds none, and the room left for each body is what the engine builds', () => {
  const whole = open('game/gente/gente.bin'), people = open('game/gente/people.bin'), m = new WebAssembly.Module(le('game/blood/jogo.wasm')), e = new WebAssembly.Instance(m, { env: Object.fromEntries(WebAssembly.Module.imports(m).map(i => [i.name, () => 0])) }).exports; e.__wasm_call_ctors?.();
  assert.equal(people.blob.length, whole.blob.length); const mesh = Buffer.alloc(whole.blob.length);
  whole.j.av.forEach((a, k) => {
    const body = open(`game/gente/body/${String(k).padStart(2, '0')}.bin`), mine = streams(body.j); assert.equal(body.j.k, k);
    streams(a).forEach((s, i) => { assert.ok(whole.blob.subarray(s.at, s.at + s.bytes).equals(body.blob.subarray(mine[i].at, mine[i].at + s.bytes)), `body ${k}: stream ${i} is not the one in gente.bin: run node pipeline/blood/split_bodies.mjs`); assert.ok(people.blob.subarray(s.at, s.at + s.bytes).every(x => x === 0), `body ${k}: stream ${i} is still downloaded at startup`); mesh.fill(1, s.at, s.at + s.bytes); });
    const p = e.blood_alloc(body.whole.length, 16) >>> 0; new Uint8Array(e.memory.buffer).set(body.whole, p); const r = e.jogo_body_room(p, body.whole.length); assert.deepEqual(people.j.av[k].room, [Number(r & 0xFFFFFFFFn), Number(r >> 32n)], `body ${k}: the room left is not what the engine builds`);
    const { room, ...rest } = people.j.av[k]; assert.deepEqual(rest, a, `body ${k}: people.bin changed something else`);
  });
  for (let i = 0; i < mesh.length; i++) if (!mesh[i] && people.blob[i] !== whole.blob[i]) assert.fail(`people.bin differs from gente.bin outside the meshes, at byte ${i}`);
});
