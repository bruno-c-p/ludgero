import test from 'node:test'; import assert from 'node:assert/strict';
import { shapeProblems } from '../blood_shape.mjs'; import { lintProblems } from '../../pipeline/blood/lint.mjs';

const KNOWN = { 'catch-all': {}, parameters: {}, depth: {} }, problems = (source, known = KNOWN) => shapeProblems(`namespace jogo\n\n${source}`, 'a.blood', known);
const hidden = 'fn f(k: Kind) -> u32 {\n    match k {\n        .One => 1\n        _ => 0\n    }\n}\n';

test('a match that hides variants of an enum behind _ is caught, and a match on a number is not', () => {
  assert.match(problems(hidden)[0], /^a\.blood:6: jogo\.f: /); assert.deepEqual(problems(hidden.replace('.One', '1')), []); assert.deepEqual(problems(hidden.replace('_ =>', '.Two =>')), []);
});
test('a function already in the list may keep what it has, and not one more', () => {
  const known = { ...KNOWN, 'catch-all': { 'jogo.f': 1 } }, twice = hidden.replace('}\n}\n', '}\n    match k {\n        .One => 1\n        _ => 0\n    }\n}\n');
  assert.deepEqual(problems(hidden, known), []); assert.equal(problems(twice, known).length, 1);
});
test('the tenth parameter and the sixth level of nesting are caught', () => {
  const list = n => Array.from({ length: n }, (_, i) => `p${i}: [(u32, f32); 3]`).join(', '), nest = n => 'fn f() {\n' + Array.from({ length: n }, (_, i) => `${'    '.repeat(i + 1)}if a {\n`).join('');
  assert.deepEqual(problems(`fn f(${list(9)}) {\n}\n`), []); assert.match(problems(`fn f(${list(10)}) {\n}\n`)[0], /10 parameters/);
  assert.deepEqual(problems(nest(5)), []); assert.match(problems(nest(6))[0], /6 levels/);
});
test('a shader inside a string is not read as Blood', () => assert.deepEqual(problems('const S: str = r"\nfn x(a, b, c, d, e, f, g, h, i, j, k) {\n                                match k {\n"\n'), []));
test('a new lint finding, a new dead name and a complex function are caught', () => {
  const clean = { findings: [], dead: { dead: [] } }, known = { findings: { shadowed_param: 1 }, dead: ['jogo.OLD'], complexity: { 'jogo.big': 50 } }, found = { rule: 'shadowed_param', def_name: 'jogo.f', message: 'm', span: { file: 'a.blood', line: 1 } };
  assert.deepEqual(lintProblems({ ...clean, findings: [found] }, [], known), []); assert.match(lintProblems({ ...clean, findings: [found, found] }, [], known)[0], /^shadowed_param: 2 found, the limit is 1/);
  assert.match(lintProblems({ ...clean, findings: [{ ...found, rule: 'silent_catch' }] }, [], known)[0], /the limit is 0/);
  assert.deepEqual(lintProblems({ ...clean, dead: { dead: [{ name: 'jogo.OLD' }] } }, [], known), []); assert.match(lintProblems({ ...clean, dead: { dead: [{ name: 'jogo.NEW', file: 'a.blood', line: 2 }] } }, [], known)[0], /nothing uses jogo\.NEW/);
  assert.deepEqual(lintProblems(clean, [{ name: 'jogo.big', cc: 50, file: 'a' }, { name: 'jogo.f', cc: 40, file: 'a' }], known), []); assert.equal(lintProblems(clean, [{ name: 'jogo.big', cc: 51, file: 'a' }, { name: 'jogo.f', cc: 41, file: 'a' }], known).length, 2);
});
