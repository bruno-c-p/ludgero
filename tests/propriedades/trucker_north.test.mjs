import { test } from 'node:test'; import assert from 'node:assert/strict'; import { GAME } from '../../game/js/readouts.js';
import { anda, g } from './cidade.mjs'; import { card, choose, day, fresh, glide, money, notice, openMenu, places, sit, still, target, working } from './shift.mjs';
fresh(); const gates = places().filter(p => /^Expedição/.test(p.name)), finish = () => { for (let k = 0; k < 4 && working(); k++) { glide(...target()); still(4); } };

test('the load to Braço do Norte goes up the right road, and costs the same before and after the north loads', () => {
  const north = () => { for (let h = 7.2; h < 19; h++) { day.hour = h; for (const gate of gates.slice(0, 3)) { const o = openMenu(gate).find(o => /Norte/.test(o.name)); if (o) return { gate, o, h }; } } }, found = north(); assert.ok(found, 'nobody sends anything north');
  const { gate, o, h } = found; choose(gate, o.code); const [x, z] = target(); assert.ok(z > -3200 && Math.abs(x - 2482) < 5, `sent to ${x}, ${z} before the corridor is there`); assert.match(card()[2], /km/); const before = o.price; sit(); glide(x, z, 30); anda(60); assert.ok(working(), notice()); assert.ok(target()[1] < -4800, `still sent to ${target()}`);
  const cash = money(), full = g.n(GAME.workPay); finish(); assert.ok(money() - cash > full * .3, notice()); day.hour = h; const again = openMenu(gate).find(q => q.name.replace(/, .*/, '') === o.name.replace(/, .*/, '')); if (again) assert.equal(again.price, before); 
});
