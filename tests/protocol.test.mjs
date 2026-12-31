import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import * as protocol from '../pipeline/blood/protocol.mjs'; import { contract } from '../pipeline/blood/contract.mjs';
const ROOT = path.resolve(import.meta.dirname, '..'), { ROWS, OBJECTS, TO_SERVER, TO_PLAYERS, LIMITS, VALUES, IDS, problem } = protocol, files = new Map(), read = f => { if (!files.has(f)) files.set(f, fs.readFileSync(path.join(ROOT, f), 'utf8')); return files.get(f); };
const NOW = contract(read), ENGINE = 'blood/jogo/rede.blood', SERVER = 'servidor/src/sala.js', FLEET = 'blood/jogo/frota.blood', PLACES = 'blood/jogo/lugares.blood', MARKS = 'blood/jogo/marcos.blood';
const edited = (file, from, to) => { const s = read(file); assert.ok(s.includes(from), `"${from}" is not in ${file}`); return contract(f => f === file ? s.replace(from, () => to) : read(f)); };
// The edits to the declaration are hundreds, and each one hashes everything again: a map of two roads and two rows of the table are enough for them.
const small = new Map([['game/blood/mundo.json', JSON.stringify({ roads: JSON.parse(read('game/blood/mundo.json')).roads.slice(0, 2) })], ['blood/prova/sala_tabela.blood', 'SALA: x = [[1], [2]]'], ['pipeline/blood/room_relay.json', '[]']]), few = f => small.get(f) ?? read(f), FEW = contract(few);
const withDeclaration = change => { const p = JSON.parse(JSON.stringify({ ...protocol })); change(p); return contract(few, p); };

// The room of this code with one edit, in a folder of its own: records its answers again, as room_table.mjs does, and takes the version from them.
function serverWith(...edits) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'protocol-')); try {
    const put = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); }; for (const f of ['game/js/proto.js', 'pipeline/blood/protocol.mjs', 'pipeline/blood/room_table.mjs', 'servidor/src/apelido.js', 'servidor/src/indice.js']) put(f, read(f)); fs.mkdirSync(path.join(dir, 'blood/prova'), { recursive: true }); fs.symlinkSync(path.join(ROOT, 'game/js/frota'), path.join(dir, 'game/js/frota'));
    let s = read(SERVER); for (const [from, to] of edits) { assert.ok(s.includes(from), `"${from}" is not in ${SERVER}`); s = s.replaceAll(from, () => to); } put(SERVER, s); execFileSync(process.execPath, ['pipeline/blood/room_table.mjs'], { cwd: dir, stdio: 'pipe' });
    return contract(f => fs.existsSync(path.join(dir, f)) ? fs.readFileSync(path.join(dir, f), 'utf8') : read(f));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('a comment in the code leaves the version alone', () => {
  for (const f of [SERVER, 'game/blood/sala.js']) assert.equal(contract(g => g === f ? `/** a note */\n${read(g)}` : read(g)), NOW, f);
  for (const f of [ENGINE, 'blood/regras/posse.blood', FLEET, PLACES, MARKS, 'blood/jogo/patios.blood', 'blood/README.md']) assert.equal(contract(g => g === f ? `// a note\n${read(g)}` : read(g)), NOW, f);
  assert.equal(edited(PLACES, 'Papel { x: 38.67', '// who talks at the door\n    Papel { x: 38.670'), NOW); assert.equal(edited(MARKS, '(70.18, 1.38,', '(70.180, 1.38,'), NOW);
});
test('a refactor of the server leaves the version alone', () => {
  assert.equal(serverWith(['/** @type {Map<string, SharedCar>} */ ', ''], ['comDono', 'withOwner'], ['texto(', 'cleanText('], ['const texto =', 'const cleanText ='], ['const o = []; for (let k = i; k < i + n; k++) { const v = num(a[k]); if (v === null) return null; o.push(v); } return o;', 'const o = a.slice(i, i + n).map(v => num(v)); return o.length < n || o.includes(null) ? null : o;'], ['  get presentes() {', '  // who is here\n  get presentes() {']), NOW);
});
test('tuning a limit that only the server uses leaves the version alone', () => assert.equal(serverWith(['VISTA = 350, LONGE = 180', 'VISTA = 380, LONGE = 200'], ['Math.min(60, j[JOLT.force])', 'Math.min(130, j[JOLT.force])']), NOW));
test('another decision of the server changes the version', () => {
  assert.notEqual(serverWith(['if (eu.i !== this.host) return; ', '']), NOW, 'anyone changes the time'); assert.notEqual(serverWith(['if (preso ||', 'if (']), NOW, 'whoever asks takes the wheel');
  assert.notEqual(serverWith(["case 'pub': if (this.host !== eu.i) return; ", "case 'pub': "]), NOW, 'anyone makes the room public'); assert.notEqual(serverWith(['order: returned ? 0 : kept', 'order: kept']), NOW, 'who is the host when the creator returns');
  assert.notEqual(serverWith(["this.manda({ t: 'k', i: eu.i, por: m.por | 0 }, ws)", "this.manda({ t: 'k', i: eu.i, por: m.por | 0 })"]), NOW, 'who hears a message');
});

test('the engine predicts for as long as the version says', () => {
  const { HOLDS } = protocol, engine = read(ENGINE); for (const [name, seconds] of Object.entries({ CAR_HOLDS: HOLDS.car, FAR_CAR_HOLDS: HOLDS.farCar, FRIEND_HOLDS: HOLDS.friend, WALKER_HOLDS: HOLDS.walker })) assert.equal(+new RegExp(`^pub const ${name}: f32 = ([\\d.]+)$`, 'm').exec(engine)?.[1], seconds, name);
  assert.notEqual(withDeclaration(p => { p.HOLDS.car = .85; }), FEW);
});
test('adding, removing, reordering or retyping any field of a list changes the version', () => {
  let edits = 0; const changes = (what, f) => { edits++; assert.notEqual(withDeclaration(f), FEW, what); };
  for (const [name, { fields }] of Object.entries(ROWS)) for (const i of fields.keys()) {
    const of = p => p.ROWS[name].fields; changes(`${name} without ${fields[i][0]}`, p => of(p).splice(i, 1)); changes(`${name} with one more at ${i}`, p => of(p).splice(i, 0, ['fuel', 'number'])); changes(`${name}.${fields[i][0]} as text`, p => { of(p)[i][1] = 'text'; });
    if (i) changes(`${name}: ${fields[i][0]} before ${fields[i - 1][0]}`, p => of(p).splice(i - 1, 2, of(p)[i], of(p)[i - 1]));
  }
  assert.ok(edits > 300, `only ${edits} edits`);
});
test('adding, removing, renaming or retyping any field with a key changes the version, and so does a kind', () => {
  for (const group of ['TO_SERVER', 'TO_PLAYERS', 'OBJECTS']) { assert.notEqual(withDeclaration(p => { p[group].news = {}; }), FEW); for (const [name, fields] of Object.entries(protocol[group])) {
    assert.notEqual(withDeclaration(p => { delete p[group][name]; }), FEW, `no ${name}`); assert.notEqual(withDeclaration(p => { p[group][name].fuel = 'number'; }), FEW, `${name} with one more`);
    for (const k in fields) for (const f of [o => { delete o[k]; }, o => { o[k] = 'text[]'; }, o => { o.other = o[k]; delete o[k]; }, o => { o[k] = o[k].endsWith('?') ? o[k].slice(0, -1) : o[k] + '?'; }]) assert.notEqual(withDeclaration(p => f(p[group][name])), FEW, `${name}.${k}`);
  } }
});
test('the order of fields that have a key does not matter, because it does not on the wire', () => assert.equal(withDeclaration(p => { for (const g of ['TO_SERVER', 'TO_PLAYERS', 'OBJECTS']) p[g] = Object.fromEntries(Object.entries(p[g]).reverse().map(([k, o]) => [k, Object.fromEntries(Object.entries(o).reverse())])); }), FEW));
test('limits, values, ids and who keeps a car change the version', () => {
  for (const f of [p => { p.LIMITS.cars = 5; }, p => { p.VALUES.partsB.wheel[0] = 27; }, p => { p.VALUES.poses.push('dance'); }, p => { p.IDS.prefixes.c = 5; }, p => { p.IDS.parked.lots++; }, p => { p.ANSWERS = p.ANSWERS.replace('D', 'R'); }]) assert.notEqual(withDeclaration(f), FEW, String(f));
});
test('the tables behind the ids change the version, and the rest of the map does not', () => {
  for (const [f, a, b] of [[FLEET, '"focus", "gol"', '"gol", "focus"'], [PLACES, 'Papel { x: 38.67', 'Papel { x: 39.67'], [MARKS, '(78.49, -4.21,', '(79.49, -4.21,'], [MARKS, '"l1113"', '"fh540"']]) assert.notEqual(edited(f, a, b), NOW, `${f}: ${b}`);
  const roads = change => { const m = JSON.parse(read('game/blood/mundo.json')); change(m.roads); return contract(f => f === 'game/blood/mundo.json' ? JSON.stringify(m) : read(f)); };
  assert.notEqual(roads(r => r.reverse()), NOW); assert.notEqual(roads(r => { r[3][6][0]++; }), NOW); assert.equal(roads(r => { r[3][5] = 'Rua Nova'; }), NOW, 'the name of a street');
  assert.equal(edited(MARKS, '"Praça Encosta do Sol"', '"Praça do Sol"'), NOW); assert.equal(edited(PLACES, '(-45.76, 201.4,', '(-46.76, 201.4,'), NOW, 'a speed bump');
});
test('the version in proto.js is the one of this code', () => assert.equal(+/PROTO = (\d+)/.exec(read('game/js/proto.js'))[1], NOW));

// From here on: the engine against the declaration. Without this, a change in rede.blood would go out under the same version.
const code = read(ENGINE).slice(0, read(ENGINE).indexOf('\ntest "')), body = head => { const from = code.indexOf(head), to = code.indexOf('\n}\n', from); assert.ok(from >= 0 && to > from, `"${head}" moved in ${ENGINE}`); return code.slice(from, to); };
const keys = s => [...new Set([...s.matchAll(/\\"(\w+)\\":/g)].map(m => m[1]))].sort(), names = o => Object.keys(o).sort(), CHANGED = `${ENGINE} and pipeline/blood/protocol.mjs disagree. If the message changed, change the declaration too: the version follows`;
test('the engine writes the declared kinds and keys', () => {
  const sent = new Map(); for (const m of code.matchAll(/\{\\"t\\":\\"(\w+)\\"/g)) { const end = code.indexOf('j.conta_sala(', m.index); sent.set(m[1], keys(code.slice(m.index, m[1] === 'e' ? code.indexOf('\n}\n', m.index) : code.startsWith('j.conta_sala(', m.index - 14) ? code.indexOf('\n', m.index) : end))); }
  const page = ['fora', 'oi', 'pub', 'tira'], notYet = { e: ['d', 'q'], bt: ['de'] }; assert.deepEqual([...sent.keys(), ...page].sort(), names(TO_SERVER), CHANGED);
  for (const [t, k] of sent) if (t !== 'e') assert.deepEqual(k, ['t', ...names(TO_SERVER[t]).filter(x => !notYet[t]?.includes(x))].sort(), `${t}: ${CHANGED}`);
  const street = body('priv fn Jogo.conta_rua('); assert.deepEqual([...new Set([...sent.get('e'), 'r', 'v'])].sort(), ['t', ...names(TO_SERVER.e).filter(k => !notYet.e.includes(k))].sort(), CHANGED);
  assert.deepEqual([...street.matchAll(/,\{\\"[^\n]*/g)].map(m => keys(m[0])), [OBJECTS.CAR_DETAILS, OBJECTS.PERSON_DETAILS, OBJECTS.COW_DETAILS].map(names), CHANGED); assert.deepEqual([...street.matchAll(/",\\"(\w+)\\":\[/g)].map(m => m[1]), ['v', 'r'], CHANGED);
});
test('the engine and the page read only declared kinds and keys', () => {
  const branches = body('priv fn ouve(').split(/m\.eh\(t, /).slice(1).map(s => [/^"(\w+)"/.exec(s)[1], s]), page = read('game/blood/sala.js'), read_ = s => [...s.matchAll(/m\.em\(0, "(\w+)"\)/g)].map(m => m[1]);
  assert.deepEqual([...branches.map(b => b[0]), 'k', 'lista', 'nao'].sort(), names(TO_PLAYERS), CHANGED); for (const [, t] of page.matchAll(/m\.t === '(\w+)'/g)) assert.ok(t in TO_PLAYERS, `the page reads ${t}`);
  for (const [t, s] of branches) { for (const k of read_(s)) assert.ok(k in TO_PLAYERS[t], `${t}.${k}: ${CHANGED}`); if (/\bi\b/.test(s.replace(/for i in|let i\b/g, '')) && /\bi\)|\(i,/.test(s)) assert.ok('i' in TO_PLAYERS[t], `${t}.i: ${CHANGED}`); }
  for (const [, k] of body('priv fn ouve(').matchAll(/m\.em\(g, "(\w+)"\)/g)) assert.ok(k in OBJECTS.FRIEND, CHANGED); for (const [, k] of body('priv fn Jogo.chega_vivo(').matchAll(/m\.em\(x, "(\w+)"\)/g)) assert.ok(k in OBJECTS.CAR_DETAILS || k in OBJECTS.PERSON_DETAILS, CHANGED);
});
// Lists of plain numbers that tests/propriedades/protocol.test.mjs does not see go by. The text is compared as it is: a refactor of these lines only has to update them here.
test('the engine fills the short lists, the ids and the limits as declared', () => {
  const has = (f, ...l) => { for (const x of l) assert.ok(read(f).includes(x), `${f} no longer has "${x}". If only the text changed, update this test. If the meaning changed, change pipeline/blood/protocol.mjs too`); };
  has(ENGINE, '[a[0], a[1], a[2], b[0], b[1], b[2]]', '[nova.vx - antes.vx, nova.vz - antes.vz, antes.x, antes.z, f]', `n >= ${LIMITS.cars} { continue }`, ...Object.entries(IDS.prefixes).map(([p, n]) => `q == ${n} { "\\"${p}-$n\\"" }`)); assert.deepEqual([names(protocol.ROWS.SHOT.fields.map(f => f[0])).length, ROWS.JOLT.fields.map(f => f[0]).join()], [6, 'vx,vz,x,z,force']);
  const { parked: P, cow } = IDS; has('blood/jogo/vida.blood', `const DA_PRACA: u32 = 0x${P.square.toString(16)}`, `(i * ${P.street} + k + 1).to_u32()`, `if vaga > 0 { ${P.marked} } else { ${P.unmarked}.0 }`, 'DA_PRACA + k.to_u32()', ...[P.fixed, P.lots, P.trucks].map(n => `DA_PRACA + ${n - P.square} + k.to_u32()`));
  has('blood/jogo/vacas.blood', `const PASTO: f32 = ${cow.cell}.0`, `& 1023) << ${cow.x[0]}) | (((casa.1 + 512).to_u64() & 1023) << ${cow.z[0]}) | (q.to_u64() & 15)`);
  has(ENGINE, '.Transito => 2', '.Policia => 3', '.Morador => 4', 'if c.mao { 1 } else { 0 }', 'if c.entrando { 6 } else if c.pe < 0.0 { 2 } else if c.pe > 0.0 { 4 }', 'if buzina { m += 8 }', 'if c.sirene { m += 16 }', '* 100.0).to_u32() * 32', '{ 32u32 } else { 0u32 }) + (if c.queima() { 64u32 }', '(if j.pol.arma { 1u32 } else { 0u32 }) + (if j.pol.soco < 0.2 { 2u32 }'); has('blood/jogo/treino.blood', 'k << 2 | (', '}) << 6');
});
test('poses, damage and workshop parts have the declared values in the code', () => {
  assert.deepEqual(JSON.parse(/const POSES: [^=]*= (\[[^\]]*\])/.exec(code)[1]).sort(), [...VALUES.poses].sort());
  const bit = { SEM_VIDRO_TRAS: 'rearGlass', SEM_VIDRO_E: 'leftGlass', SEM_CAPO: 'hood', SEM_PORTA_E: 'leftDoor', SEM_PORTA_D: 'rightDoor', SEM_PARABRISA: 'windshield', QUEIMADO: 'burnt', SEM_VIDRO_D: 'rightGlass' }, wreck = [...read('blood/jogo/destroco.blood').matchAll(/^pub const (\w+): u32 = 1 << (\d+)/gm)];
  assert.deepEqual(Object.fromEntries(wreck.map(([, n, b]) => [bit[n] ?? n, [+b, 1]])), Object.fromEntries(Object.entries(VALUES.damage).filter(([k]) => k !== 'dents')));
  const part = { frente: 'front', tras: 'rear', cambagem: 'camber', fora: 'offset', aro: 'rim', mola: 'springs', tinta: 'finish', pelicula: 'tint', motor: 'engine', asa: 'spoiler', som: 'stereo', neon: 'neon', corRoda: 'wheelColor', temCor: 'hasWheelColor', pulsa: 'pulsing', roda: 'wheel' }, page = Function(`return ${/const CASAS = (\{[^}]*\})/.exec(read('game/blood/oficina.js'))[1]}`)();
  assert.deepEqual(Object.fromEntries(Object.entries(page).map(([k, [w, ...b]]) => [`${w} ${part[k] ?? k}`, b])), Object.fromEntries([['ka', VALUES.partsA], ['kb', VALUES.partsB]].flatMap(([w, o]) => Object.entries(o).map(([k, b]) => [`${w} ${k}`, b]))));
  const options = k => new RegExp(`deLista\\('${k}', '[^']*', (\\[[^\\]]*\\])`).exec(read('game/blood/oficina.js'))[1].split(',').length; assert.equal(options('mola'), VALUES.springs.length); assert.equal(options('tinta'), VALUES.finish.length);
});
test('what the real room answers has the declared shape', () => {
  const heard = JSON.parse(read('pipeline/blood/room_relay.json')).flatMap(s => Object.values(s.heard).flat()).filter(m => !m.closed); assert.deepEqual(heard.map(m => problem(m, TO_PLAYERS)).filter(Boolean), []);
  const seen = new Set(heard.map(m => m.t)); assert.deepEqual(names(TO_PLAYERS).filter(t => !seen.has(t)), [], 'kinds that the recorded scenes never show');
});
