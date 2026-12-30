import { run as cars } from './cars.mjs'; import { run as street } from './street.mjs'; import { run as sleep } from './sleep.mjs';
const opts = { para: true, segundos: 25 }, D = [
  ['whoever leaves the wheel still owns it', cars, ["{ k.mot = 0; k.c[CAR.driving] = 0; this.grava(id, k); }\n    eu.p", "{ }\n    eu.p"]],
  ['the room forgets to check who is at the wheel', cars, ['if (preso ||', 'if (']],
  ['whoever drops out is still the driver', cars, ['if (k.mot) { k.mot = 0; k.c[CAR.driving] = 0;', 'if (k.mot) { k.c[CAR.driving] = 0;']],
  ['whoever drops out is still the owner', cars, ['k.dono = 0; this.grava(id, k); }', 'this.grava(id, k); }']],
  ['the empty room is not cleaned up', cars, ['if (!this.todos.length) this.zera(); else this.revisa(eu.i);', 'this.revisa(eu.i);']],
  ['repeated number', cars, ['while (gente.some(g => g.i === i)) i++;', '']],
  ['a street car stays in the street after being taken', d => street('pega', d, opts), ['this.vivos.delete(id);\n', '\n']],
  ['whoever moves away is not forgotten', d => street('gente', d, opts), ['{ k.sabe.delete(eu.i); vai.push(id); }', 'vai.push(id);']],
  ['the new owner does not first receive what they did not know', d => street('gente', d, opts), ['this.mostra(w, i, K.filter(k => !k.sabe.has(i)), 0);', ';']],
  ['whoever leaves still owns the street', d => street('gente', d, opts), ['else if (!nomes.has(k.dono) || k.dono === saiu || !o && k.x?.f)', 'else if (!o && k.x?.f)']],
  ['a car that gains a driver does not go to the database', sleep, ['novo || trocou || ', '']],
  ['the room wakes up without a driver', sleep, ['{ c, dono: mot, mot }', '{ c, dono: 0, mot: 0 }']],
  ['hiding the tab does not save the place', sleep, ['if (k.dono === eu.i) this.grava(id, k); return', 'return']],
];
let ok = true; for (const [name, f, d] of D) { const r = await (f === cars || f === sleep ? f(d, opts) : f(d)); const [q] = r.quebras; ok &&= !!q; console.log(`${q ? 'caught' : 'NOT CAUGHT'}: ${name}${q ? ` -> ${q[0]} (${q[1].length} steps)` : ''}`); }
process.exitCode = ok ? 0 : 1;
