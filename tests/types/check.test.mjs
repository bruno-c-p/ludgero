import { test } from 'node:test'; import assert from 'node:assert/strict';
import { added, ignored, parse, plain } from './check.mjs'; import { engineTypes } from './engine.mjs';

const error = (file, line, message = 'm') => ({ file, line, column: 1, code: 'TS1', message });

test('an old error that moved is not new, and a second copy of it is', () => {
  const old = [error('a.js', 1)]; assert.deepEqual(added([error('a.js', 9)], old), []); assert.deepEqual(added([error('a.js', 1), error('a.js', 9)], old), [error('a.js', 9)]);
});
test('an old error follows a renamed file', () => assert.deepEqual(added([error('new.js', 1)], [error('old.js', 1)], new Map([['new.js', 'old.js']])), []));
test('a finished file accepts no error, not even an old one', () => assert.equal(added([error('a.js', 1)], [error('a.js', 1)], new Map(), ['a.js']).length, 1));
test('reads the output of the compiler, and refuses an error in the settings', () => {
  assert.deepEqual(parse("game/a.js(3,7): error TS2339: Property 'x' does not exist.\n  more detail\n"), [{ file: 'game/a.js', line: 3, column: 7, code: 'TS2339', message: "Property 'x' does not exist." }]);
  assert.throws(() => parse("error TS5023: Unknown compiler option 'x'."));
});
test('imports lose an empty checksum, as git keeps it', () => assert.equal(plain("import('./a.js?v=')"), "import('./a.js')"));
test('imports lose the checksum and nothing else', () => assert.equal(plain("import { a } from './a.js?v=0123abcdef45'; fetch('b.json?v=1');"), "import { a } from './a.js'; fetch('b.json?v=1');"));
test('finds a type comment that the compiler would ignore', () => {
  assert.equal(ignored('a.js', 'let a = 1; /** @type {string} */ let b;').length, 1);
  assert.deepEqual(ignored('a.js', '/** @type {string} */ let b;\nconst a = 1, /** @type {string} */ c = f(/** @type {any} */ (b));'), []);
});
test('engine calls: a list is two numbers and the game is a bigint', () => {
  const t = engineTypes(['@export("jogo_x")\npub fn x(h: u64, d: [f32]) -> u32 needs { placa.Gl } {\n', 'pub extern service Gl {\n    fn y(a: u32, s: [u8]) = "gl_y";\n}']);
  assert.match(t, /jogo_x\(h: bigint, d_at: number, d_length: number\): number;/); assert.match(t, /gl_y: \(a: number, s_at: number, s_length: number\) => unknown;/); assert.throws(() => engineTypes(['']));
});
