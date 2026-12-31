import test from 'node:test'; import assert from 'node:assert/strict'; import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { comments, isOurs, problems, strip } from '../comments.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), GAME = 'blood/jogo/jogo.blood', kinds = (f, s) => comments(f, s).map(c => c.exception ?? 'comment');

const CAUGHT = {
  'game/a.js': ['let a = 1 // why\nlet b\n', 'let a = 1\nlet b\n'],
  'tests/a.mjs': ['a[1 /* why */ + 2]\n', 'a[1 + 2]\n'],
  'tests/types/a.d.ts': ['type A = {\n  /** why */\n  a: number }\n', 'type A = {\n  a: number }\n'],
  'blood/jogo/a.blood': ['/// why\nfn a() -> i32 { 1 }\n', 'fn a() -> i32 { 1 }\n'],
  'pipeline/a.py': ['def a():\n    """why"""\n    return 1  # why\n', 'def a():\n    return 1\n'],
  'pipeline/a.sh': ['#!/bin/sh\n# why\necho a # why\n', '#!/bin/sh\necho a\n'],
  'game/a.css': ['a { b: c } /* why */\n', 'a { b: c }\n'],
  'game/a.html': ['<!-- why -->\n<style>a {} /* why */</style><script>let b // why\n</script>\n', '<style>a {} </style><script>let b\n</script>\n'],
  'servidor/a.jsonc': ['{\n  // why\n  "a": 1\n}\n', '{\n  "a": 1\n}\n'],
  'experiments/a.wgsl': ['var a: f32 // why\n', 'var a: f32\n'],
  'game/_headers': ['# why\n/a/*\n  B: c\n', '/a/*\n  B: c\n'],
};
test('a comment in each language is caught with its line, and the script removes only it', () => {
  for (const [f, [dirty, clean]] of Object.entries(CAUGHT)) {
    assert.ok(problems(f, dirty).length, f); assert.match(problems(f, dirty)[0], new RegExp(`^${f}:\\d+: a comment\\. Remove it`)); assert.equal(strip(f, dirty), clean, f); assert.deepEqual(problems(f, clean), [], f); assert.equal(strip(f, clean), clean, f);
  }
  assert.match(problems('game/a.js', 'let a\n\nlet b // why\n')[0], /^game\/a\.js:3:/);
});

test('each exception is accepted, and only where something reads it', () => {
  const type = '/** @type {string[]} */\nlet a\n', arm = 'priv fn mede(j: i32) {\n    match k {\n        48 => j.near // nearVehicle: what it is\n        // why\n    }\n}\n', html = '<!--pre--><!--/pre-->', data = '# Sources: a survey, CC BY 4.0\n';
  assert.deepEqual(kinds('game/a.js', type), ['type']); assert.deepEqual(kinds('servidor/src/a.js', type), ['type']); assert.deepEqual(kinds('tests/a.mjs', type), ['comment']);
  assert.deepEqual(kinds(GAME, arm), ['label', 'comment']); assert.deepEqual(kinds('blood/jogo/other.blood', arm), ['comment', 'comment']);
  assert.deepEqual(kinds('game/blood/index.html', html), ['marker', 'marker']); assert.deepEqual(kinds('pipeline/a.py', data), ['licence']);
  assert.deepEqual(kinds('pipeline/a.sh', '#!/bin/sh\n'), ['directive']); assert.deepEqual(kinds('game/a.js', '// @ts-check\nlet a\n//# sourceMappingURL=a.map\n'), ['directive', 'directive']);
  const header = '// how to use it\nlet a\nimport b\n'; assert.deepEqual(kinds('tests/affected.mjs', header), ['usage']); assert.deepEqual(kinds('tests/a.mjs', header), ['comment']);
});

test('a type comment has tags and no prose', () => {
  for (const s of ['@param {(a: string) => void} f @returns {Promise<{ a: any }>}', '@template S', '@param {number} [n]', '@satisfies {A}']) assert.deepEqual(problems('game/a.js', `/** ${s} */\nlet a\n`), [], s);
  for (const s of ['What it is. @type {number}', '@param {number} n how many', '@returns {number} the sum']) assert.match(problems('game/a.js', `/** ${s} */\nlet a\n`)[0] ?? '', /prose in a type comment/, s);
});

test('a comment marker inside a string, a template or a regular expression is not a comment', () => {
  const js = [String.raw`const a = 'http://b', c = "/* d */", e = /[/]\/\/*/g, f = a / 2 / 3;`, 'const g = `// ${h(`/* ${"//"} */`)} #`;', String.raw`if (a) /\/*b/.test(c);`, 'const i = [1][0] / 2, j = (3) / 4, k = { a: 1 }.a / 5;', 'x = y++ / 2; return /"/;'].join('\n');
  const clean = { 'game/a.js': js, 'blood/jogo/a.blood': 'const A: str = r"\n#version 300 es\n// kept\n"\nlet b = "http://c"; let d = \'"\'; let e = "//"\n', 'pipeline/a.py': 'a = "#fff" + \'\'\'# b\'\'\'; c = 7 // 2\nd = f(\n  """e""")\n', 'pipeline/a.sh': 'echo "# a" \'# b\' $# ${a#b} c#d\ncat <<E\n# f\nE\n', 'game/a.css': 'a { b: url(http://c/*.png); d: "/*" }\n', 'servidor/a.jsonc': '{ "a": "http://b/*" }\n', 'game/a.html': '<a href="http://b">c</a><script>f("<!-- //")</script>\n' };
  for (const [f, s] of Object.entries(clean)) { assert.deepEqual(comments(f, s), [], f); assert.equal(strip(f, s), s, f); }
});

test('third-party code, workflows and documents are left alone', () => {
  for (const f of ['pipeline/gerador/vendor/three.core.js', 'pipeline/simplifier.mjs', '.github/workflows/regras.yml', 'README.md', 'game/blood/BLOOD-LICENSE.txt']) assert.equal(isOurs(f), false, f);
});

test('the rules fail on a comment in a new file and name it', () => {
  const f = 'tests/planted_comment.mjs', at = path.join(ROOT, f);
  fs.writeFileSync(at, 'let a = 1 // why\n'); let r; try { r = spawnSync(process.execPath, ['tests/regras.mjs'], { cwd: ROOT, encoding: 'utf8' }); } finally { fs.rmSync(at); } assert.equal(r.status, 1); assert.match(r.stdout, /tests\/planted_comment\.mjs:1: a comment\. Remove it/);
});
