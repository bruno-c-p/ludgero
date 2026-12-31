import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readdirSync } from 'node:fs'; import { GAME } from '../../game/js/readouts.js'; import { abre, g } from './cidade.mjs';
import { BLOCKS, openBlock } from '../../pipeline/detail/block_file.mjs'; import { Frame } from '../../pipeline/detail/mesh.mjs'; import { facesOf, doors } from '../../pipeline/detail/faces.mjs'; import { siteOf, isRural, route } from '../../pipeline/detail/yards.mjs';
import { fill, addProp, propWithin, solidWithin, roadEdge, roadNear, surfaceAt, heightAt, SIDEWALK, WATER } from '../../pipeline/detail/town.mjs';

const kept = [], blocks = readdirSync(BLOCKS).filter(f => f.endsWith('.bin')).sort().map(f => { const b = openBlock(f.slice(0, -4)); return b; });
for (const b of blocks) { const props = JSON.parse(b.was).props || []; for (const v of props) kept.push({ block: b.name, frame: new Frame(v[0], v[1], v[2], v[3]), box: [-v[4], v[4], -v[5], v[5], v[6], v[7]] }); }
fill(blocks);
const outline = ({ frame, box }) => { const out = [], n = Math.max(1, Math.ceil((box[1] - box[0]) / .5)), m = Math.max(1, Math.ceil((box[3] - box[2]) / .5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) out.push(frame.out(box[0] + (box[1] - box[0]) * i / n, box[2] + (box[3] - box[2]) * j / m)); return out; };
const sites = blocks.flatMap(b => b.head.obras.filter(w => !w.cola).flatMap(w => { const faces = facesOf(b, w), s = faces.length && siteOf(w, faces); return s ? [Object.assign(s, { block: b.name })] : []; }));

test('no fence, gate or yard thing stands in a street or on a sidewalk', () => {
  assert.ok(kept.length > 10000, 'the props were not read');
  const bad = new Set();
  for (const p of kept) if (p.box[5] > .3) for (const [x, z] of outline(p)) { const s = surfaceAt(x, z), edge = roadEdge(x, z), why = edge <= .9 ? `${edge.toFixed(1)} m from a street` : s === SIDEWALK ? 'on a sidewalk' : s === WATER ? 'in water' : null; if (why) bad.add(`${p.block}: a prop ${why} at ${p.frame.x}, ${p.frame.z}`); }
  assert.deepEqual([...bad], []);
});

for (const p of kept) if (p.box[5] > .3) addProp(p.frame, p.box, heightAt(p.frame.x, p.frame.z), 'prop');

test('nothing stands in front of a door', () => {
  let looked = 0; const bad = new Set();
  for (const s of sites) for (const d of s.doors) { if (!d.ground) continue; looked++; for (const out of [.5, 1, 1.5]) for (const side of [-.3, 0, .3]) { const x = d.x + d.nx * out + d.nz * d.w * side, z = d.z + d.nz * out - d.nx * d.w * side; if (propWithin(x, z, .05)) bad.add(`${s.block} ${s.work.nome} at ${d.x.toFixed(1)}, ${d.z.toFixed(1)}`); } }
  assert.ok(looked > 4000, `only ${looked} doors`); assert.deepEqual([...bad], []);
});

const walks = props => (x, z) => surfaceAt(x, z) !== WATER && !solidWithin(x, z, props ? .4 : .5) && !(props && propWithin(x, z, .4)), drives = props => (x, z) => surfaceAt(x, z) !== WATER && !solidWithin(x, z, props ? 1.15 : 1.25) && !(props && propWithin(x, z, 1.15));
const yards = sites.filter(s => /^b_sitio|^b_resto|^z_gap/.test(s.block) && /^casa/.test(s.work.nome) && isRural(s, () => false) && (roadNear(s.cx, s.cz, 60)?.edge ?? 99) < 45);
const clearAlong = (path, fits) => path.every(([x, z], i) => !i || Array.from({ length: 20 }, (_, k) => k / 19).every(t => fits(path[i - 1][0] + (x - path[i - 1][0]) * t, path[i - 1][1] + (z - path[i - 1][1]) * t)));
const cutOff = (list, starts, fits, reach) => { const bad = []; let compared = 0; for (const s of list) for (const p of starts(s)) { if (!fits(false)(...p)) continue; const before = route([p], fits(false), reach); if (!before) continue; compared++; if (!clearAlong(before.path, fits(true)) && !route([p], fits(true), reach) && !route([p], fits(true), reach, true, .5)) bad.push(`${s.block} ${s.work.nome}`); } return { bad, compared }; };

test('every yard can be reached on foot from its road', () => {
  const { bad, compared } = cutOff(yards, s => s.doors.filter(d => d.ground).slice(0, 1).map(d => [d.x + d.nx, d.z + d.nz]), walks, 60); assert.ok(compared > 600, `only ${compared} yards`); assert.deepEqual(bad, []);
});

test('cars reach every garage they reached before', () => {
  const { bad, compared } = cutOff(yards, s => s.doors.filter(d => d.ground && d.w > 2.1).map(d => [d.x + d.nx * 2.6, d.z + d.nz * 2.6]), drives, 60); assert.ok(compared > 50, `only ${compared} garages`); assert.deepEqual(bad, []);
});

test('the fences that arrive with a block stop people from both sides', () => {
  const fences = kept.filter(p => p.box[5] > .9 && p.box[5] < 1.3 && p.box[3] < .1 && p.box[1] > 2 && [-1.4, 1.4].every(v => { const [x, z] = p.frame.out(0, v); return surfaceAt(x, z) === 0 && !solidWithin(x, z, .6); })).filter((_, i, l) => i % Math.floor(l.length / 12) === 0).slice(0, 12); assert.ok(fences.length > 8, 'no fences to try');
  abre(); const through = [];
  for (const { frame: f } of fences) for (const side of [1, -1]) {
    const [x, z] = f.out(0, side), a = Math.atan2(f.x - x, f.z - z); g.vai(x, z, a, 15); for (let i = 0; i < 40; i++) g.passo(1 / 30); g.e.jogo_rua_vazia(g.j); g.e.jogo_enfia(g.j, x, g.e.jogo_altura(g.j, x, z), z);
    g.e.jogo_anda(g.j, 0, 1); for (let t = 0; t < 1.1; t += 1 / 30) { g.e.jogo_perdoa(g.j); g.e.jogo_simula(g.j, 1 / 30); } g.e.jogo_anda(g.j, 0, 0); const [, v] = f.into(g.n(GAME.x), g.n(GAME.z)); if (v * side < .05) through.push(`${f.x},${f.z} from side ${side}: ${v.toFixed(2)}`); else assert.ok(v * side < .6, `did not walk to the fence at ${f.x}, ${f.z}: the case proves nothing`);
  }
  assert.deepEqual(through, []);
});
