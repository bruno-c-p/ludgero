import { GAME } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib'; import { abreJogo, le } from './base.mjs';
import { unpack } from '../../pipeline/pack.mjs';

const MODELS = ['arvores', 'sibipiruna', 'jeriva', 'igreja', 'canteiro', 'objetos'], NEAR = /arv\/(\w+)\.perto\.bin/, VBO = 0x8892, IBO = 0x8893, isNear = name => name.split('_').includes('perto');
const readModel = f => { const b = unpack(zlib.gunzipSync(le(f))), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), body = b.subarray(28 + n); return { j, view: a => { const v = j.bufferViews[j.accessors[a].bufferView]; return body.subarray(v.byteOffset, v.byteOffset + v.byteLength); }, parts: j.nodes.map(q => ({ name: q.name, near: q.near, ...j.meshes[q.mesh].primitives[0] })) }; };

function watchDraws() {
  const buffers = new Map(), ofArray = new Map(), draws = [], vertices = new Set(); let array = 0, bound = 0, boundVertices = 0, filled = 0;
  const zeroRuns = d => { const l = []; for (let i = 0; i < d.length; i++) { if (d[i]) continue; let e = i; while (e < d.length && !d[e]) e++; if (e - i >= 6) l.push([i, e - i]); i = e; } return l; };
  const gl = {
    gl_liga_vao: (mem, v) => { array = v; bound = ofArray.get(v) || 0; }, gl_liga_buffer: (mem, a, b) => { if (a === VBO) boundVertices = b; else if (a === IBO) { bound = b; ofArray.set(array, b); } },
    gl_dados: (mem, a, p, n) => { const d = new Uint32Array(mem(), p >>> 0, n); if (a === VBO) vertices[zeroRuns(d).some(r => r[1] >= 42) ? 'add' : 'delete'](boundVertices); else if (a === IBO) buffers.set(bound, { d: d.slice(), late: zeroRuns(d) }); },
    gl_reserva: (mem, a) => { if (a === IBO) buffers.delete(bound); else vertices.delete(boundVertices); },
    gl_dados_em: (mem, a, off, p, n) => { const q = a === IBO && buffers.get(bound); if (q) q.d.set(new Uint32Array(mem(), p >>> 0, n), off / 4); if (q && q.late.length || a === VBO && vertices.has(boundVertices)) filled += n; },
    gl_elementos: (mem, n, off) => { const q = buffers.get(ofArray.get(array)); if (q?.late.length) draws.push({ q, at: off / 4, n }); },
  };
  const inLate = d => d.q.late.some(([at, n]) => d.at < at + n && at < d.at + d.n), empty = d => !d.q.d[d.at] && !d.q.d[d.at + (d.n >> 1)] && !d.q.d[d.at + d.n - 1];
  return { gl, take: () => draws.splice(0), inLate, empty, late: () => [...buffers.values()].filter(q => q.late.length).length, filled: () => { const n = filled; filled = 0; return n; } };
}

test('the game opens without the near level of the models, the medium one stands in up close, and the near one comes in without the world waiting', () => {
  const startup = Object.values(JSON.parse(le('pipeline/blood/startup_files.json'))).flat(2); assert.ok(!startup.some(u => NEAR.test(u)), 'startup downloads a near level');
  const asked = new Set(), w = watchDraws(), g = abreJogo({ traffic: false, gl: w.gl, hold: u => NEAR.test(u) && !!asked.add(NEAR.exec(u)[1]) }); g.e.jogo_estado(g.j, 1);
  assert.equal(w.late(), MODELS.length, 'the models did not leave room for their near level'); assert.equal(g.n(GAME.nearMissing), MODELS.length);
  const clock = g.n(GAME.clock); w.take(); for (let i = 0; i < 120; i++) g.passo();
  assert.ok(asked.size > 0, 'no near level was asked for: this case proves nothing'); assert.ok(asked.size === 1, 'more than one near level was asked for at a time'); assert.ok(g.n(GAME.clock) !== clock, 'the world waited for a level that only draws'); assert.equal(g.textos[0] || '', '', 'the waiting notice came up for a near level');
  assert.ok(g.n(GAME.nearStandIns) > 0, 'nothing close to the player has a near level: this case proves nothing');
  const before = w.take(); assert.ok(before.length > 0, 'no model was drawn: this case proves nothing'); assert.ok(!before.some(w.inLate), 'a near level was drawn before it arrived: a hole where the model should be');
  g.holdFiles(null); for (let i = 0; i < 900 && g.n(GAME.nearMissing); i++) g.passo(); assert.equal(g.n(GAME.nearMissing), 0, 'the near levels were let through and did not all reach the GPU');
  w.take(); g.passo(); const after = w.take(); assert.equal(g.n(GAME.nearStandIns), 0, 'a medium level still stands in after the near one arrived');
  assert.ok(after.some(w.inLate), 'the near levels arrived and nothing draws them'); assert.ok(!after.some(w.empty), 'a draw reads indices that never arrived');
});

test('a near level goes to the GPU a slice a frame, never the whole file at once', () => {
  const w = watchDraws(), g = abreJogo({ traffic: false, hold: u => NEAR.test(u), gl: w.gl }); g.e.jogo_estado(g.j, 1); for (let i = 0; i < 30; i++) g.passo();
  w.filled(); g.holdFiles(u => NEAR.test(u) && !/igreja/.test(u)); const busy = []; for (let i = 0; i < 300 && g.n(GAME.nearMissing) === MODELS.length; i++) { g.passo(); const n = w.filled(); if (n) busy.push(n); }
  assert.equal(g.n(GAME.nearMissing), MODELS.length - 1, 'the church did not arrive: this case proves nothing'); const words = busy.reduce((a, n) => a + n, 0);
  assert.ok(words > 500000, `only ${words} buffer words of the near church were seen: this case proves nothing`); assert.ok(Math.max(...busy) <= 60000, `one frame sent ${Math.max(...busy)} buffer words of a near level`);
});

test('a weak phone downloads the near level of a model only when the player gets close to one, and other devices bring them all', () => {
  const asked = weakPhone => { const l = new Set(), g = abreJogo({ traffic: false, peso: weakPhone ? 4 : 2, weakPhone, hold: u => { if (NEAR.test(u)) l.add(NEAR.exec(u)[1]); return false; } }); g.e.jogo_estado(g.j, 1); for (let i = 0; i < 400; i++) g.passo(); return { l, g }; };
  assert.deepEqual([...asked(false).l].sort(), [...MODELS].sort(), 'an ordinary device left a near level behind');
  const { l, g } = asked(true); assert.ok(!l.has('igreja') && l.size < MODELS.length, `a weak phone at the spawn asked for ${[...l]}`);
  const far = new Set(l); g.vai(13.6, -3.1, 0, 15); for (let i = 0; i < 400 && !l.has('igreja'); i++) g.passo(); assert.ok(l.has('igreja'), 'a weak phone next to the church never asked for its near level');
  for (let i = 0; i < 400; i++) g.passo(); assert.ok(g.n(GAME.nearMissing) <= MODELS.length - l.size, 'a near level a weak phone asked for did not reach the GPU'); assert.ok(far.size < l.size);
});

test('the model files hold no near level, the near files hold nothing else, and every near part has a medium part to stand in for it', () => {
  const f32 = Math.fround, bits = x => new Uint32Array(new Float32Array([x]).buffer)[0];
  for (const name of MODELS) {
    const late = readModel(`game/arv/${name}.perto.bin`); assert.ok(!late.j.images && !late.j.materials, `${name}: the near file carries photos`);
    for (const folder of ['m', 'c']) {
      const open = readModel(`game/arv/${folder}/${name}.bin`), names = open.parts.map(p => p.name), shared = new Set(open.parts.filter(p => !p.near).flatMap(p => [p.indices, ...Object.values(p.attributes)]));
      assert.ok(open.parts.some(p => p.near), `${folder}/${name} was not split: run python3 pipeline/blood/models.py near`);
      assert.deepEqual(late.parts.map(p => p.name), names, `${folder}/${name}: the near file lists other parts`);
      open.parts.forEach((p, k) => {
        assert.equal(!!p.near, isNear(p.name), `${folder}/${name}: ${p.name} is in the wrong file`); const q = late.parts[k];
        if (!p.near) { for (const a of [p.indices, ...Object.values(p.attributes)]) assert.ok(open.view(a).length > 0, `${folder}/${name}: ${p.name} has no data at startup`); return; }
        assert.ok(names.includes(p.name.replace('perto', 'medio')), `${folder}/${name}: nothing stands in for ${p.name}`);
        for (const a of [p.indices, ...Object.values(p.attributes)]) if (!shared.has(a)) assert.equal(open.view(a).length, 0, `${folder}/${name}: ${p.name} is still downloaded at startup`);
        const pos = late.view(q.attributes.POSITION), ix = late.view(q.indices); let r = 0, low = f32(1e9), high = f32(-1e9); assert.ok(pos.length > 0 && ix.length > 0, `${name}: the near file misses ${p.name}`);
        for (let i = 0; i < ix.length; i += 2) { const v = ix.readUInt16LE(i) * 12, x = pos.readFloatLE(v), y = pos.readFloatLE(v + 4), z = pos.readFloatLE(v + 8); r = Math.max(r, f32(Math.sqrt(f32(f32(x * x) + f32(z * z))))); low = Math.min(low, y); high = Math.max(high, y); }
        assert.deepEqual(p.near, [r, low, high].map(bits), `${folder}/${name}: the measures of ${p.name} are not those of its mesh`);
      });
    }
  }
});

test('the canopy of a tree is darker in its core than at its edge, the edge faces outwards, and only the near level carries the near mark', () => {
  for (const name of ['arvores', 'sibipiruna', 'jeriva']) for (const file of [`game/arv/m/${name}.bin`, `game/arv/${name}.perto.bin`]) {
    const { j, view, parts } = readModel(file); if (!file.endsWith('.perto.bin')) assert.equal(j.lit, 1, `${file}: the canopy light was not baked`);
    for (const p of parts) {
      const pos = view(p.attributes.POSITION), nor = view(p.attributes.NORMAL), col = view(p.attributes.COLOR_0), n = pos.length / 12, c = [0, 0, 0]; if (!n) continue;
      for (let i = 0; i < n; i++) assert.equal(col[i * 4 + 3], isNear(p.name) ? 255 : 0, `${file}: ${p.name} has the wrong near mark`); if (!/(medio|perto)_folha$/.test(p.name)) continue;
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[k] += pos.readFloatLE(i * 12 + k * 4) / n;
      const v = Array.from({ length: n }, (_, i) => { const d = [0, 1, 2].map(k => pos.readFloatLE(i * 12 + k * 4) - c[k]), r = Math.hypot(...d); return { r, light: col[i * 4], out: [0, 1, 2].reduce((s, k) => s + nor.readInt8(i * 4 + k) * d[k], 0) / (r || 1) / 127 }; }).sort((a, b) => a.r - b.r);
      const mean = (l, f) => l.reduce((s, x) => s + f(x), 0) / l.length, core = v.slice(0, n >> 2), edge = v.slice(-(n >> 2));
      assert.ok(mean(core, x => x.light) < mean(edge, x => x.light) * .8, `${file}: the core of ${p.name} is as bright as its edge`); assert.ok(mean(edge, x => x.out) > .8, `${file}: the edge of ${p.name} does not face outwards`);
    }
  }
});
