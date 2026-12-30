import { test } from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync, spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib';

const ROOT = path.resolve(import.meta.dirname, '../..'), COPIED = ['pipeline/generate.sh', 'pipeline/elevation_tiles.py', 'pipeline/world_bounds.py', 'pipeline/raw/water.json.gz'];
const CHURCH = [-49.1761, -28.3266], BRACO_DO_NORTE = [-49.165833, -28.275];
const PYTHON = execFileSync('python3', ['-c', 'import sys; print(sys.executable)'], { encoding: 'utf8' }).trim();
const kx = 111320 * Math.cos(CHURCH[1] * Math.PI / 180) * 1.0011, KZ = 110860;
const toLocal = ([lon, lat]) => [(lon - CHURCH[0]) * kx, (CHURCH[1] - lat) * KZ], toDegrees = ([x, z]) => [CHURCH[0] + x / kx, CHURCH[1] - z / KZ];
const tileOf = ([lon, lat]) => { const a = lat * Math.PI / 180; return [(lon + 180) / 360 * 16384, (1 - Math.log(Math.tan(a) + 1 / Math.cos(a)) / Math.PI) / 2 * 16384].map(Math.floor); };
const dryRun = region => JSON.parse(execFileSync(PYTHON, [path.join(ROOT, 'pipeline/elevation_tiles.py'), region, '--dry-run'], { encoding: 'utf8' }));
const inside = ([x0, z0, x1, z1], [x, z]) => x >= x0 && x <= x1 && z >= z0 && z <= z1;
const covers = (plan, [x, y]) => x >= plan.x[0] && x <= plan.x[1] && y >= plan.y[0] && y <= plan.y[1];

function png(side) {
  const chunk = (type, body) => { const b = Buffer.alloc(body.length + 12); b.writeUInt32BE(body.length); b.write(type, 4, 'latin1'); body.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, body.length + 8)), body.length + 8); return b; };
  const head = Buffer.alloc(13); head.writeUInt32BE(side); head.writeUInt32BE(side, 4); head.set([8, 2], 8);
  return Buffer.concat([Buffer.from('\x89PNG\r\n\x1a\n', 'latin1'), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.alloc(side * (side * 3 + 1)))), chunk('IEND', Buffer.alloc(0))]);
}

function cleanCheckout(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elevation-')), bin = path.join(dir, 'bin'), log = path.join(dir, 'log'); t.after(() => fs.rmSync(dir, { recursive: true }));
  for (const f of COPIED) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(dir, f)); }
  fs.mkdirSync(bin); fs.writeFileSync(path.join(dir, 'tile.png'), png(256));
  const script = (name, body) => fs.writeFileSync(path.join(bin, name), '#!/bin/sh\n' + body, { mode: 0o755 });
  script('curl', `while [ $# -gt 1 ]; do [ "$1" = -o ] && out=$2; shift; done\necho "$1" >> "${log}"\ncp "${dir}/tile.png" "$out"\n`);
  script('python3', `case "$1" in ../elevation_tiles.py) exec "${PYTHON}" "$@";; esac\necho "$1" >> "${log}"\n`);
  const dem = path.join(dir, 'pipeline/raw/dem');
  return { dir, dem, tiles: () => fs.readdirSync(dem).sort(), generate() {
    fs.writeFileSync(log, ''); const r = spawnSync('sh', [path.join(dir, 'pipeline/generate.sh')], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    const steps = fs.readFileSync(log, 'utf8').split('\n').filter(Boolean); return { ...r, downloads: steps.filter(s => s.startsWith('https:')), steps };
  } };
}

test('each region covers every corner of the terrain, the horizon and the river', () => {
  for (const region of ['current', 'braco-corridor', 'braco-do-norte']) {
    const plan = dryRun(region);
    for (const [x0, z0, x1, z1] of [plan.terrain, plan.far, plan.river]) for (const corner of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) assert.ok(covers(plan, tileOf(toDegrees(corner))), `${region}: ${corner}`);
    assert.equal(plan.tiles, (plan.x[1] - plan.x[0] + 1) * (plan.y[1] - plan.y[0] + 1));
  }
});

test('the current region matches the published world', () => {
  const w = JSON.parse(fs.readFileSync(path.join(ROOT, 'game/data/world.json'))), { terrain, far } = dryRun('current');
  assert.deepEqual(terrain, [w.X0, w.Z0, w.X0 + (w.N - 1) * w.C, w.Z0 + (w.NZ - 1) * w.C]);
  assert.equal(((far[2] - far[0]) / 125 + 1) * ((far[3] - far[1]) / 125 + 1), w.longe.length);
});

test('Braço do Norte is in the last region only, and the corridor stops short of its center', () => {
  const center = toLocal(BRACO_DO_NORTE), church = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'pipeline/raw/poi.json.gz')))).find(p => p.names.primary === 'Igreja Matriz De Braço Do Norte');
  const mapped = toLocal(church.wkt.match(/-?[\d.]+/g).map(Number)); assert.ok(Math.hypot(mapped[0] - center[0], mapped[1] - center[1]) < 300);
  for (const p of [center, mapped]) {
    assert.ok(inside(dryRun('braco-do-norte').terrain, p)); assert.ok(covers(dryRun('braco-do-norte'), tileOf(toDegrees(p))));
    for (const region of ['current', 'braco-corridor']) assert.ok(!inside(dryRun(region).terrain, p), region);
  }
});

test('the new regions extend the current one by whole 2048 m strips', () => {
  const [x0, z0, x1, z1] = dryRun('current').terrain;
  assert.deepEqual(dryRun('braco-corridor').terrain, [x0, z0 - 2048, x1, z1]); assert.deepEqual(dryRun('braco-do-norte').terrain, [x0, z0 - 4096, x1, z1]);
});

test('generate.sh on a clean checkout downloads exactly the tiles of the map before it builds', t => {
  const c = cleanCheckout(t), plan = dryRun('current'), r = c.generate(), expected = [];
  for (let x = plan.x[0]; x <= plan.x[1]; x++) for (let y = plan.y[0]; y <= plan.y[1]; y++) expected.push(`${x}-${y}.png`);
  assert.equal(r.status, 0, r.stderr); assert.deepEqual(c.tiles(), expected.sort()); assert.equal(r.downloads.length, expected.length);
  assert.ok(r.steps.indexOf('../build.py') >= expected.length); assert.equal(c.generate().downloads.length, 0);
});

test('a damaged tile is downloaded again and a bad download stops the build', t => {
  const c = cleanCheckout(t); assert.equal(c.generate().status, 0);
  const [cut, flipped] = c.tiles(), file = f => path.join(c.dem, f), whole = fs.readFileSync(file(cut)), broken = Buffer.from(whole); broken[60] ^= 1;
  fs.writeFileSync(file(cut), whole.subarray(0, -20)); fs.writeFileSync(file(flipped), broken);
  assert.equal(c.generate().downloads.length, 2); assert.deepEqual(fs.readFileSync(file(cut)), whole); assert.deepEqual(fs.readFileSync(file(flipped)), whole);
  fs.rmSync(file(cut)); fs.writeFileSync(path.join(c.dir, 'tile.png'), png(128)); const r = c.generate();
  assert.notEqual(r.status, 0); assert.match(r.stderr, /did not return a complete/); assert.ok(!r.steps.includes('../build.py')); assert.ok(!fs.existsSync(file(cut)));
});
