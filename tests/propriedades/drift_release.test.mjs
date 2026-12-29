import { test } from 'node:test'; import assert from 'node:assert/strict'; import { comeca, DIREITA, ESQUERDA, FRENTE, MAO, monta, passo, tecla } from './pista.mjs';

const REAR = { fusca: 2, opala: 3, chevette: 33 }, FRONT = { gol: 1, onix: 11 }, DEG = 180 / Math.PI, HZ = 60;
const sample = () => { const m = passo(); return { drift: Math.atan2(m.l, Math.abs(m.f)) * DEG, yaw: m.giro, lateral: m.l, kmh: m.v * 3.6 }; };
// Slides to the right with the handbrake at 58 km/h, releases it, and keeps only the keys in `keep`. Turning right: drift is positive and yaw negative.
function release(keep, seconds = 2.5) {
  comeca(16); for (const k of [FRENTE, DIREITA, MAO]) tecla(k, 1); let last; for (let i = 0; i < .75 * HZ; i++) last = sample();
  tecla(MAO, 0); for (const k of [FRENTE, DIREITA, ESQUERDA]) tecla(k, keep.includes(k)); return { at: last, after: Array.from({ length: seconds * HZ }, sample) };
}
const closed = l => { const i = l.findLastIndex(m => m.drift > 10); return (i + 1) / HZ; }, show = l => l.filter((_, i) => i % 12 === 0).map(m => `${m.drift.toFixed(0)}/${m.yaw.toFixed(1)}`).join(' ');

for (const [name, type] of Object.entries({ ...REAR, ...FRONT })) {
  test(`${name}: releasing the handbrake while still steering and accelerating does not snap the car straight`, () => {
    monta(type); const { at, after } = release([FRENTE, DIREITA]), s = `drift/yaw every 0.2 s: ${show(after)}`; assert.ok(at.drift > 12, `only ${at.drift.toFixed(0)} degrees at release: the case proves nothing`);
    assert.ok(after[.5 * HZ].drift > at.drift * .6, `went from ${at.drift.toFixed(0)} to ${after[.5 * HZ].drift.toFixed(0)} degrees in half a second. ${s}`);
    if (name in REAR) assert.ok(after.slice(0, .5 * HZ).every(m => m.yaw < .3), `the car turned left while the player steered right. ${s}`); else assert.ok(closed(after) < 2, `front-wheel drive kept sliding. ${s}`);
  });
  test(`${name}: with the hands off the wheel the slide closes gradually and stays closed`, () => {
    monta(type); for (const keep of [[], [FRENTE]]) { const { after } = release(keep), s = `drift/yaw every 0.2 s: ${show(after)}`, step = Math.max(...after.slice(1).map((m, i) => Math.abs(m.drift - after[i].drift))); assert.ok(closed(after) > .3 && closed(after) < .9, `closed in ${closed(after).toFixed(2)} s. ${s}`); assert.ok(step < 3.5, `jumped ${step.toFixed(1)} degrees in one frame. ${s}`); }
  });
  test(`${name}: countersteering brings the car back through straight, and lifting off ends the slide`, () => {
    monta(type); const { after } = release([FRENTE, ESQUERDA]), i = after.findIndex(m => m.drift < 0 || Math.abs(m.drift) < 2); assert.ok(i > .4 * HZ && i < 1.7 * HZ, `crossed straight after ${(i / HZ).toFixed(2)} s. ${show(after)}`);
    const lift = release([DIREITA], 4).after; assert.ok(closed(lift) < 3.5 || lift.at(-1).kmh < 8, `still sliding at ${lift.at(-1).kmh.toFixed(0)} km/h without throttle. ${show(lift)}`);
  });
}
test('an ordinary corner, with no handbrake before it, does not spin a rear-wheel-drive car', () => {
  for (const [name, type] of Object.entries(REAR)) {
    monta(type); for (const kmh of [60, 80, 100]) {
      comeca(kmh / 3.6); let speed = kmh, peak = 0; for (let i = 0; i < 6 * HZ; i++) { tecla(FRENTE, speed < kmh); if (i === 1.5 * HZ) tecla(DIREITA, 1); const m = sample(); speed = m.kmh; peak = Math.max(peak, Math.abs(m.drift)); }
      assert.ok(peak < 25, `${name} slid to ${peak.toFixed(0)} degrees holding ${kmh} km/h`);
    }
  }
});
