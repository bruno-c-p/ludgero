import { run as cars } from './cars.mjs'; import { run as street } from './street.mjs'; import { run as sleep } from './sleep.mjs';
const [ROOM, STATE, JOIN, STREET, UPDATE, EVENTS] = ['room', 'state', 'join', 'street', 'update', 'events'].map(f => `blood/server/${f}.blood`), opts = { para: true, segundos: 25 }, D = [
  ['whoever leaves the wheel still owns it', cars, [UPDATE, '        r.cars[n].driver = 0\n        r.cars[n].driving = false\n', '']],
  ['the room forgets to check who is at the wheel', cars, [UPDATE, 'if held || owner', 'if owner']],
  ['whoever drops out is still the driver', cars, [STATE, '    c.driving = false\n    c.driver = 0\n', '    c.driving = false\n']],
  ['whoever drops out is still the owner', cars, [ROOM, '        r.cars[c].owner = 0\n', '']],
  ['the empty room is not cleaned up', cars, [ROOM, 'if r.count() == 0 { r.reset() } else { r.review(number, now) }', 'r.review(number, now)']],
  ['repeated number', cars, [JOIN, 'while taken & bit(number) != 0 { number += 1 }', '']],
  ['a street car stays in the street after being taken', d => street('pega', d, opts), [UPDATE, 'if r.live.contains(c.id) { let _ = r.live.shift_remove(c.id) }', '']],
  ['whoever moves away is not forgotten', d => street('gente', d, opts), [STREET, 'all[n].known &= std.u64.MAX ^ me\n', '']],
  ['the new owner does not first receive what they did not know', d => street('gente', d, opts), [STREET, 'r.show(w, fresh, true)', '']],
  ['whoever leaves still owns the street', d => street('gente', d, opts), [STREET, 'else if present & bit(all[n].owner) == 0 || all[n].owner == left || o == NONE && all[n].fixed', 'else if o == NONE && all[n].fixed']],
  ['a car that gains a driver does not go to the database', sleep, [UPDATE, 'let store = fresh || turned || ', 'let store = ']],
  ['the room wakes up without a driver', sleep, [ROOM, 'c.owner = if drives { owner } else { 0 }', 'c.owner = 0']],
  ['hiding the tab does not save the place', sleep, [EVENTS, 'for c in 0..r.cars.len() { if r.cars[c].owner == number { r.save_car(c) } }', '']],
];
let ok = true; for (const [name, f, d] of D) { const r = await (f === cars || f === sleep ? f(d, opts) : f(d)); const [q] = r.quebras; ok &&= !!q; console.log(`${q ? 'caught' : 'NOT CAUGHT'}: ${name}${q ? ` -> ${q[0]} (${q[1].length} steps)` : ''}`); }
process.exitCode = ok ? 0 : 1;
