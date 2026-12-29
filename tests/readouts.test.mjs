import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { readouts } from '../pipeline/blood/readouts.mjs';
const ROOT = path.resolve(import.meta.dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), GAME_FILE = 'blood/jogo/jogo.blood', DELIVERY_FILE = 'blood/jogo/entrega.blood';
const planted = (file, from, to) => () => readouts(f => { const s = read(f); if (f !== file) return s; assert.equal(s.split(from).length, 2, `"${from}" has to be in ${file} once`); return s.replace(from, () => to); });
const FRIEND_ARM = '            18 => p.vida // health\n', LAST_ARM = '        17 => { // trafficSpeedSum';

test('two pull requests that take the same number for different things', () => {
  assert.throws(planted(GAME_FILE, FRIEND_ARM, `${FRIEND_ARM}            18 => p.pv // pace\n`), /jogo_alguem 18 is already taken at blood\/jogo\/jogo\.blood:\d+/);
  assert.throws(planted(GAME_FILE, LAST_ARM, `        65 => j.tempo.to_f64() // elapsed\n${LAST_ARM}`), /entrega\.blood:\d+: jogo_numero 65 is already taken at blood\/jogo\/jogo\.blood/);
  assert.throws(planted(GAME_FILE, FRIEND_ARM, `${FRIEND_ARM}            121 => p.pv // pace\n`), /jogo_alguem 121 is already taken/);
});
test('one name for two numbers, an arm without a name, and a hole in a range', () => {
  assert.throws(planted(GAME_FILE, FRIEND_ARM, `${FRIEND_ARM}            20 => p.pv // health\n`), /PERSON\.health is already the name of jogo_alguem 18/);
  assert.throws(planted(GAME_FILE, FRIEND_ARM, `${FRIEND_ARM}            20 => p.pv\n`), /jogo_alguem 20 has no name/);
  assert.throws(planted(DELIVERY_FILE, '// 69 deliveryDistance', '// deliveryDistance'), /needs its number[^]*jogo_numero 69 is in this range and nothing declares it/);
});
test('an arm with several numbers has as many names, and one that cannot be read stops', () => {
  const several = to => planted(GAME_FILE, FRIEND_ARM, `${FRIEND_ARM}            ${to}\n`); assert.deepEqual(['front', 'rear'].map(n => several('20 | 21 => p.pv // front, rear: pace')()['PERSON'].names.get(n).k), [20, 21]);
  assert.throws(several('20 | 21 => p.pv // front'), /2 numbers and 1 names/); assert.throws(several('20 | 18 => p.pv // front, rear'), /jogo_alguem 18 is already taken/); assert.throws(several('20..22 => p.pv // front'), /cannot read this arm/);
});
test('every name the page, the tests and the proofs use is declared in Blood', () => { // a name that does not exist reads number 0 without an error
  const tables = readouts(read), files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'game/blood/*.js', 'tests', 'provas'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(f => /\.m?js$/.test(f) && fs.existsSync(path.join(ROOT, f)));
  const uses = files.flatMap(f => read(f).split('\n').flatMap((l, i) => [...l.matchAll(/\b(GAME|VEHICLE|PERSON)\.(\w+)/g)].map(([, t, name]) => ({ at: `${f}:${i + 1}`, t, name }))));
  assert.ok(uses.length > 1000, `found only ${uses.length} uses`); assert.deepEqual(uses.filter(u => !tables[u.t].names.has(u.name)).map(u => `${u.at}: ${u.t}.${u.name}`), []);
});
