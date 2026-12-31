import { GAME, PERSON, VEHICLE } from '../../game/js/readouts.js';
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { abreJogo } from './base.mjs';

// Far bodies get a new pose only on some frames. These tests read what reaches the GPU: the bones of every body and the list of bodies drawn.
const POINTS = 110, ROWS = 112, BONES = 48 * 8, SQUARE = [15, -30], AVENUE = [120, -120], FALLEN = 4;
function open() {
  const Before = WebAssembly.Instance, seen = { bones: new Float32Array(POINTS * ROWS * 4), drawn: [], sent: 0 }; let mem, bound, bodies, posing = false;
  const floats = (p, n) => new Float32Array(mem.buffer, p >>> 0, n >>> 0).slice();
  WebAssembly.Instance = function (m, { env }) {
    const made = new Before(m, { env: { ...env,
      gl_sobe_tex_f: (...a) => { if (a[3] === POINTS) { seen.bones.set(floats(a[6], a[7]), a[2] * POINTS * 4); seen.sent += a[4]; posing = true; } return 0; },
      gl_liga_buffer: (_, id) => { bound = id; if (posing) { bodies = id; posing = false; } return 0; },
      gl_dados_f: (...a) => { if (bound === bodies) { const d = floats(a[1], a[2]); seen.drawn = Array.from({ length: d.length / 8 }, (_, i) => ({ x: d[i * 8], z: d[i * 8 + 2], row: d[i * 8 + 4] })).filter(b => b.row); } return 0; },
    } }).exports; mem = made.memory; return { exports: made };
  };
  try { const g = abreJogo({ celular: 0, peso: 1 }); g.e.jogo_estado(g.j, 1); g.passo(); return Object.assign(g, { seen }); } finally { WebAssembly.Instance = Before; }
}
const every = (d, rider) => rider ? d < 25 ? 1 : d < 60 ? 2 : 4 : d < 22 ? 1 : d < 45 ? 2 : d < 80 ? 4 : 8;
let game;
/** Runs `frames`, calling `move(i)` before each. Counts poses, and checks that every body drawn has a pose from its last turn or later. */
function run(place, frames, move = () => {}) {
  const g = game ??= open(), V = (i, k) => g.e.jogo_veiculo(g.j, i, k), P = (i, k) => g.e.jogo_alguem(g.j, i, k);
  g.vai(...place, 0, 15); for (let i = 0; i < 60; i++) { g.e.jogo_perdoa(g.j); g.passo(); }
  let before = g.seen.bones.slice(); const posed = new Map(), away = new Map(), out = { checked: 0, revealed: 0 }; let last = new Set();
  for (let i = 0; i < frames; i++) {
    move(i, g); g.e.jogo_perdoa(g.j); const x0 = g.n(GAME.x), z0 = g.n(GAME.z); g.passo();
    const now = g.seen.bones.slice(), drawn = new Set(g.seen.drawn.map(b => b.row)), changed = r => { for (let k = r * POINTS * 4, e = k + BONES; k < e; k++) if (now[k] !== before[k]) return true; return false; };
    for (let r = 1; r < ROWS; r++) if (changed(r)) posed.set(r, i);
    const x = g.n(GAME.x), z = g.n(GAME.z), people = new Map(), riders = new Map();
    for (let k = 0; k < g.n(GAME.personCount); k++) people.set(`${Math.fround(P(k, PERSON.x))},${Math.fround(P(k, PERSON.z))}`, P(k, PERSON.activity));
    for (let k = 0; k < g.n(GAME.vehicleCount); k++) riders.set(`${Math.fround(V(k, VEHICLE.x))},${Math.fround(V(k, VEHICLE.z))}`, V(k, VEHICLE.speed));
    // A car can knock the player metres away within a step. People take their distance before that and riders after it, so the farther of the two counts.
    // 4 m of margin: whoever just crossed into a nearer range still waits for the turn of the farther one
    for (const b of g.seen.drawn) {
      const at = `${b.x},${b.z}`, d = Math.max(Math.hypot(b.x - x, b.z - z), Math.hypot(b.x - x0, b.z - z0)), person = people.get(at), rides = riders.get(at);
      if (person === undefined ? !(rides > 1) : person === FALLEN) continue;
      if (i < 8) continue; // when each body last got its pose is known only from here on
      if (!last.has(b.row)) out.revealed++;
      const age = i - (posed.get(b.row) ?? -99), was = away.get(b.row) ?? d; away.set(b.row, d); out.checked++;
      assert.ok(age < every(Math.max(d, was) + 4, person === undefined), `frame ${i}: ${person === undefined ? 'a rider' : 'a person'} ${d.toFixed(0)} m away is drawn with a pose ${age < 99 ? age + ' frames' : 'long'} old`);
    }
    before = now; last = drawn;
  }
  return out;
}

const cut = (i, g) => { if (i % 20 === 10) g.e.jogo_olha(g.j, Math.PI, 0); };
test('when the camera cuts to the other side, everyone who comes into view already has a current pose', () => {
  const a = run(SQUARE, 240, cut); assert.ok(a.revealed > 20, `only ${a.revealed} bodies came into view: the case proves nothing`);
});
test('the same on the avenue, with riders', () => {
  const a = run(AVENUE, 240, cut); assert.ok(a.revealed > 20, `only ${a.revealed} bodies came into view: the case proves nothing`);
});
test('coming closer never shows a pose older than the distance allows', () => {
  const a = run(SQUARE, 240, (i, g) => { g.e.jogo_enfia(g.j, SQUARE[0] + 100 - i * .4, g.n(GAME.y), SQUARE[1]); });
  assert.ok(a.checked > 500, `only ${a.checked} poses checked: the case proves nothing`);
});
