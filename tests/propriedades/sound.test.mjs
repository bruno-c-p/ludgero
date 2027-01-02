import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { openCopy, makeSounds } from '../../game/blood/sound_relay.js'; import { TIPOS, engineNumbers } from '../../game/js/som/engines.js';

const program = new WebAssembly.Module(fs.readFileSync(process.env.LUDGERO_WASM || new URL('../../game/blood/jogo.wasm', import.meta.url)));
const ORIGINAL = JSON.parse(fs.readFileSync(new URL('./sounds.json', import.meta.url), 'utf8')), LOOPS = ['rola_asfalto', 'rola_lajota', 'rola_terra', 'derrapa', 'derrapa_terra', 'raspa', 'drone', 'folhas', 'vento', 'chuva', 'pingos', 'teto', 'rio'];
const power = d => { let s = 0; for (const v of d) s += v * v; return 10 * Math.log10(s / d.length + 1e-30); }, peak = d => d.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
const crossings = d => { let z = 0; for (let i = 1; i < d.length; i++) if (d[i] * d[i - 1] < 0) z++; return z / d.length; };
const sounds = new Map([...makeSounds({ program })].map(m => [m.n, m]));

const e = openCopy(program), OUT = 65536, out = e.blood_alloc(OUT * 4, 16) >>> 0;
const heard = (n, at = 0) => new Float32Array(e.memory.buffer, out + at * 4, n).slice();
function engine(type, rate = 48000, seed = 3) {
  const numbers = engineNumbers(type), p = e.blood_alloc(numbers.length * 8, 16) >>> 0; new Float64Array(e.memory.buffer, p, numbers.length).set(numbers); const h = e.jogo_engine_new(rate, seed, p, numbers.length); e.blood_free(p, numbers.length * 8);
  return (n, rpm, load = 0, starter = 0, fire = 1) => { e.jogo_engine_render(h, rpm, load, starter, fire, out, n); return heard(n); };
}

test('every sound of the game before Blood is made, with the same length, level and brightness', () => {
  assert.deepEqual([...sounds.keys()].sort(), Object.keys(ORIGINAL).sort());
  for (const [n, [rate, length, level, top, bright]] of Object.entries(ORIGINAL)) {
    const { d, sr } = sounds.get(n); assert.equal(sr, rate, n); assert.equal(d.length, length, n);
    assert.ok(Math.abs(power(d) - level) < .05, `${n}: ${power(d)} dB, was ${level}`); assert.ok(Math.abs(peak(d) - top) < .005, `${n}: peak ${peak(d)}, was ${top}`);
    assert.ok(Math.abs(crossings(d) * sr - bright) <= 2 + bright * .01, `${n}: ${crossings(d) * sr} crossings a second, was ${bright}`);
  }
});

test('a sound that repeats has no step where it starts over', () => {
  for (const n of LOOPS) { const { d } = sounds.get(n); let step = 0; for (let i = 1; i < d.length; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1])); assert.ok(Math.abs(d[0] - d.at(-1)) <= step, n); }
});

test('the samples weak phones keep are the same sound in 16 bits', () => {
  for (const { n, d } of makeSounds({ program, lean: true })) { const full = sounds.get(n).d; assert.ok(d instanceof Int16Array); assert.equal(d.length, full.length); for (let i = 0; i < d.length; i += 7) assert.ok(Math.abs(d[i] / 32767 - full[i]) < 1 / 32767, `${n} at ${i}`); }
});

test('reverbs come at the rate of the device, in stereo, and weak phones get a shorter church', () => {
  for (const rate of [44100, 48000]) {
    const [street, church] = makeSounds({ program, rooms: rate }), [, short] = makeSounds({ program, rooms: rate, lean: true });
    for (const r of [street, church, short]) { assert.equal(r.sr, rate); assert.equal(r.d2.length, r.d.length); assert.notDeepEqual(r.d.slice(0, 4000), r.d2.slice(0, 4000)); }
    assert.ok(Math.abs(street.d.length / rate - 1.3) < .001 && Math.abs(church.d.length / rate - 3.6) < .001); assert.ok(short.d.length < church.d.length * .7); assert.ok(short.d.at(-1) === 0);
  }
});

test('each car stereo style lasts four bars and is its own music', () => {
  const songs = [[1, 130], [2, 128], [3, 88], [4, 124]].map(([style, bpm]) => { const [{ d, sr }] = makeSounds({ program, style }); assert.equal(d.length, Math.round(960 / bpm * sr)); assert.ok(power(d) > -16 && peak(d) <= .8, `style ${style}: ${power(d)} dB`); return crossings(d); });
  assert.equal(new Set(songs).size, 4);
});

test('an engine fires as many times per turn as it has cylinders', () => {
  for (const [type, rpm] of [['gol', 3000], ['onix', 3000], ['hilux', 2400], ['actros', 1500]]) {
    const run = engine(type); run(48000, rpm, .8); const d = run(48000, rpm, .8);
    const goertzel = f => { const c = 2 * Math.cos(2 * Math.PI * f / 48000); let x = 0, y = 0; for (let i = 0; i < d.length; i++) { const v = d[i] * (.5 - .5 * Math.cos(2 * Math.PI * i / d.length)) + c * x - y; y = x; x = v; } return x * x + y * y - c * x * y; };
    const fires = rpm / 120 * TIPOS[type].cil; assert.ok(goertzel(fires) > 20 * goertzel(fires * 1.12), `${type}: no note at ${fires} Hz`);
  }
});

test('an engine sounds the same whatever the size of the block', () => {
  const whole = engine('fusca')(12800, 2200, .6), run = engine('fusca'); for (let i = 0; i < 100; i++) assert.deepEqual(run(128, 2200, .6), whole.slice(i * 128, i * 128 + 128));
});

test('an engine is quiet when off, idles low and gets louder with the throttle', () => {
  const off = engine('gol'); off(48000, 0, 0, 0, 0); assert.ok(power(off(48000, 0, 0, 0, 0)) < -70);
  const run = engine('gol'); run(48000, 850); const idle = power(run(48000, 850)); run(48000, 4000, 1); const pulling = power(run(48000, 4000, 1)); assert.ok(idle > -50 && pulling > idle + 4, `${idle} dB idle, ${pulling} dB pulling`);
  const starter = engine('gol'); assert.ok(power(starter(24000, 212, .5, 1, 0)) > -50);
});

test('no vehicle, at any rate and any throttle, leaves the range of the speaker', () => {
  let seed = 1; const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const type of Object.keys(TIPOS)) for (const rate of [22050, 48000]) { const run = engine(type, rate, 7); for (let i = 0; i < 40; i++) { const d = run(512, chance() < .2 ? 0 : chance() * 13000, chance(), chance() < .2 ? 1 : 0, chance()); assert.ok(d.every(v => Number.isFinite(v) && Math.abs(v) < 2), `${type} at ${rate}`); } }
});

test('a bicycle ticks 18 times each turn of the wheel when coasting, and is silent when stopped', () => {
  const h = e.jogo_ratchet_new(48000), run = (n, speed, pedal) => { e.jogo_ratchet_render(h, speed, pedal, out, n); return heard(n); };
  assert.equal(peak(run(48000, 0, 0)), 0); run(48000, 4.2, 0); const d = run(48000, 4.2, 0); let ticks = 0, wait = 0; const top = peak(d); for (const v of d) { if (wait-- <= 0 && Math.abs(v) > top * .3) { ticks++; wait = 600; } }
  assert.ok(Math.abs(ticks - 36) <= 2, `${ticks} ticks in a second`);
});
