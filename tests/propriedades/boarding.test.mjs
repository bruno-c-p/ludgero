import { test } from 'node:test'; import assert from 'node:assert/strict';
import { abre, anda, g, toca, V } from './cidade.mjs';

const ENTER = 6, TRAFFIC = 2, find = num => { for (let i = 0; i < g.n(14); i++) if (V(i, 14) === num) return i; return -1; }, onFoot = () => g.n(7) !== 0;
// [x, z, direction, model, side of the car the thief starts on, frame]. In each one a wall or the car itself stops the thief on the way to the door.
const BLOCKED = [
  [62.1076, -82.6646, -2.9145, 3, -1.57, .05], [39.8773, -34.22, 1.6201, 7, .4, .0167], [200.5708, -57.0476, -3.0011, 9, .4, .05], [67.3647, -80.1196, -3.0961, 11, 1.57, .05],
  [60.3818, -80.2077, 1.6792, 1, -1.57, .0333], [-43.526, -144.2995, 1.9389, 0, .4, .0333], [199.8624, -54.1302, 1.2835, 8, -1.57, .05], [66.1362, -85.4072, .034, 10, -1.57, .0333],
];
/** Pulls out the driver of a car spawned on an empty street. Gives the seconds until the thief is at the wheel, up to 14. */
function steal([x, z, yaw, model, side, dt]) {
  if (!onFoot()) { toca(ENTER); anda(90); } assert.ok(onFoot(), 'did not leave the last car: proves nothing');
  g.e.jogo_rua_vazia(g.j); g.vai(x, z, yaw); g.e.jogo_rua_vazia(g.j); const before = new Set(Array.from({ length: g.n(14) }, (_, i) => V(i, 14)));
  for (let k = 0; k < 40 && !g.e.jogo_surge(g.j, 256 + model); k++) anda(1, .05);
  const num = Array.from({ length: g.n(14) }, (_, i) => V(i, 14)).find(q => !before.has(q)); assert.ok(num, 'the car did not appear: proves nothing');
  const y = V(find(num), 2); g.e.jogo_vai(g.j, V(find(num), 0) + 1.8 * Math.sin(y + side), V(find(num), 1) + 1.8 * Math.cos(y + side), 0, 15); g.passo(.01); g.e.jogo_empurra(g.j, find(num), 0);
  assert.deepEqual([g.n(48), V(find(num), 4)], [find(num), TRAFFIC], 'the car is not within reach, or has no driver: proves nothing'); toca(ENTER); let t = 0; for (; onFoot() && t < 14; t += dt) anda(1, dt); return t;
}
test('a thief stopped by a wall or by the car on the way to the door still gets the car', () => {
  abre(); const slow = BLOCKED.map(c => [c, steal(c)]).filter(([, t]) => t > 8);
  assert.deepEqual(slow.map(([c, t]) => `model ${c[3]} at ${c[0]}, ${c[1]}: ${t < 14 ? `took ${t.toFixed(1)} s` : 'pulled the driver out and never got in'}`), []);
});
