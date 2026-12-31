import { readdirSync, readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { availableParallelism } from 'node:os'; import { fileURLToPath } from 'node:url';
import { BLOCKS, openBlock, saveBlock } from './detail/block_file.mjs'; import { Mesh, Frame, dice, hash } from './detail/mesh.mjs'; import { fill, addLane, roadNear, freeAt, plantWithin, clearSpot, TOWN } from './detail/town.mjs'; import { facesOf } from './detail/faces.mjs';
import { siteOf, isRural, planLane, drawLane, yardRect, drawEarth, drawApron, fence, furnish, silos, keepDoors, keepWays } from './detail/yards.mjs'; import { dress } from './detail/walls.mjs'; import { places, shops } from './detail/places.mjs'; import { nameOn, post, postSpot, lettered, cross } from './detail/signs.mjs';

import { finishSteps } from './detail/steps.mjs'; import { crown, roofOver } from './detail/roofs.mjs'; import { openStreets, pave, lotsAlong, stake, forSale, site } from './detail/lots.mjs'; import { NAMED, FARMS, FUEL, TOWN_HALL, grounds, pitchAt, ground, flags, totem } from './detail/landmarks.mjs';

const only = process.argv.slice(2).filter(a => !a.startsWith('--')), dry = process.argv.includes('--dry'), names = readdirSync(BLOCKS).filter(f => f.endsWith('.bin')).map(f => f.slice(0, -4)).sort();
const blocks = names.map(openBlock); fill(blocks);
const generated = name => /^b_|^z_gap/.test(name), rural = name => /^b_sitio|^b_resto|^z_gap/.test(name), early = readFileSync(new URL('blood/startup_files.json', import.meta.url), 'utf8'), OPENING = new Set([...early.matchAll(/arv\/q\/(\w+)\.bin/g)].map(m => m[1])), OPENING_FAR = new Set([...early.matchAll(/arv\/q\/longe\/(\w+)\.bin/g)].map(m => m[1])), QUIET = new Set(['igreja', 'trombc1', 'backs']);
const reached = new Map(), tally = { roof: {}, parapets: 0, skylights: 0, vents: 0, solar: 0, sidewalk: 0, stakes: 0, sales: 0, building: 0, railing: 0, blades: 0, steps: 0, crosses: 0, things: {}, windows: 0, doors: 0, shutters: 0, bases: 0, pipes: 0, walls: 0, fence: 0, fences: 0, gates: 0, silos: 0, signs: 0, awnings: 0, posts: 0, lanes: 0, lane: 0, yards: 0, aprons: 0 };
const reach = (rule, block, n = 1) => { if (!reached.has(rule)) reached.set(rule, { blocks: new Set(), n: 0 }); const r = reached.get(rule); r.blocks.add(block.name); r.n += n; };

const meshes = new Map(), meshOn = (block, work) => { if (!meshes.has(work)) meshes.set(work, { block, mesh: new Mesh(Frame.of(work), block.pool ||= new Map()) }); return meshes.get(work).mesh; };
for (const b of blocks) { b.props = []; b.sites = []; b.faces = new Map(); }
const groundOn = b => { if (!b.ground) { const first = b.head.obras[0], glued = b.head.obras.find(w => w.cola); b.ground = glued || { nome: 'detalhe', detail: 1, a: first.a, b: first.b, D: 1, cola: 1, alt: 0, malhas: [], plantas: [], solidos: [], luzes: [] }; if (!glued) b.head.obras.push(b.ground); } return meshOn(b, b.ground); };

for (const b of blocks) for (const w of b.head.obras) { if (w.cola) continue; const faces = facesOf(b, w); if (!faces.length) continue; b.faces.set(w, faces); const s = siteOf(w, faces); if (s) { s.block = b; s.kind = /^(galpao|aviario|rancho)/.test(w.nome) ? w.nome.split(' ')[0] : /^casa|^fundos/.test(w.nome) ? 'casa' : 'other'; b.sites.push(s); } }
const homes = [], sheds = [];
for (const b of blocks) if (rural(b.name)) for (const s of b.sites) { if (OPENING.has(b.name) || !isRural(s)) continue; const area = (s.box[1] - s.box[0]) * (s.box[3] - s.box[2]); if (s.kind === 'casa' && area > 30) homes.push(s); else if (['aviario', 'galpao'].includes(s.kind) && area > 90) sheds.push(s); }

const centres = blocks.map(b => ({ b, sites: b.sites.length ? b.sites.map(s => [s.cx, s.cz]) : b.head.obras.map(w => w.a) })), blockNear = (x, z) => { let best = null; for (const { b, sites } of centres) if (!OPENING.has(b.name)) for (const [cx, cz] of sites) { const d = Math.hypot(cx - x, cz - z); if (!best || d < best.d) best = { b, d }; } return best; };
for (const b of blocks) for (const s of b.sites) keepDoors(s);
for (const p of shops) addLane([[p.x, p.z], [p.x + .01, p.z]], p.reach);
const landmark = [];
for (const [name, x, z] of grounds) { const [away, pitch] = pitchAt(x, z); if (away > 60) continue; const { b } = blockNear(pitch[0], pitch[1]), made = ground(groundOn(b), name, pitch, b.props, tally, true, /^Est/.test(name) ? 2 : 0); landmark.push([name, b.name, made.join(', ')]); reach('landmarks', b); }
for (const f of FUEL) { const spot = postSpot(f[1], f[2], [f[1], f[2]]); if (!spot) { landmark.push([f[0], '', 'no room for a totem']); continue; } const { b } = blockNear(f[1], f[2]); totem(groundOn(b), f, ...spot, b.props); landmark.push([f[0], b.name, 'price totem']); reach('landmarks', b); }

{ const b = blocks.find(b => b.name === TOWN_HALL[0]), w = b.head.obras.find(w => TOWN_HALL[1].test(w.nome)), f = Frame.of(w), l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); let put = null; for (const v of [9, 7, 11, 13, 5]) for (const u of [l * .8, l * .2, l * .9, l * .1, l + 3, -3]) { const [x, z] = f.out(u, v); if (!put && [-2, 0, 2].every(d => freeAt(...f.out(u + d, v), .7) && !plantWithin(...f.out(u + d, v), 1) && clearSpot(Frame.facing(x, z, -f.s, f.e), [-2, 2, -.1, .1], 1.6))) put = [x, z]; } if (put) { flags(groundOn(b), ...put, -f.s, f.e, b.props); landmark.push(['Prefeitura', b.name, 'three flagpoles']); reach('landmarks', b); } }

const named_ = places(), trade = named_.filter(p => !FARMS.test(p.name) && p.group !== 'church');
for (const s of homes) { const r = roadNear(s.cx, s.cz, 95); s.near = r ? r.edge : 999; }
homes.sort((a, b) => a.near - b.near || a.cx - b.cx);
for (const s of homes) { const r = planLane(s); if (r) { tally.lanes++; for (let i = 0; i + 1 < r.path.length; i++) tally.lane += Math.hypot(r.path[i + 1][0] - r.path[i][0], r.path[i + 1][1] - r.path[i][1]); } }
for (const s of sheds) if (s.doors.some(d => d.w > 2.1)) { const r = planLane(s); if (r) { tally.lanes++; } }
for (const s of [...homes, ...sheds]) keepWays(s);
for (const s of [...homes, ...sheds]) if (s.lane) { drawLane(groundOn(s.block), s.lane, hash(s.cx, s.cz)); reach('drives', s.block); }
for (const s of sheds) if (s.kind === 'aviario') { silos(groundOn(s.block), s, dice(s.cx, s.cz, 9), s.block.props, tally); reach('silos', s.block); }
for (const s of homes) {
  const roll = dice(s.cx, s.cz, 1), mesh = groundOn(s.block), near = homes.filter(o => Math.abs(o.cx - s.cx) < 60 && Math.abs(o.cz - s.cz) < 60);
  yardRect(s, roll, near); drawEarth(mesh, s, roll); tally.yards++; reach('yards', s.block); if (fence(mesh, s, roll, s.block.props, tally)) reach('fences', s.block);
  if (!trade.some(p => Math.hypot(p.x - s.cx, p.z - s.cz) < 28) && furnish(mesh, s, roll, s.block.props, tally)) reach('yard things', s.block);
}
for (const s of sheds) { drawApron(groundOn(s.block), s, dice(s.cx, s.cz, 2)); tally.aprons++; reach('aprons', s.block); }

for (const b of blocks) if (generated(b.name) && !OPENING.has(b.name)) { const n = finishSteps(w => meshOn(b, w), b, tally); if (n) reach('steps', b, n); }
const streets = openStreets(() => true);
for (const st of streets) {
  const mid = st.run[st.run.length >> 1], { b, d } = blockNear(mid.x, mid.z); if (d > 320) continue; const roll = dice(mid.x, mid.z, 41); pave(() => groundOn(b), st, tally); reach('sidewalks', b);
  const lots = lotsAlong(st); lots.forEach((l, i) => { stake(groundOn(b), l, roll, tally); if (l.level < 2.2 && roll() < .13) { site(groundOn(b), l, roll, b.props, tally); reach('building sites', b); } else if (roll() < .16) forSale(groundOn(b), l, b.props, tally); }); if (lots.length) reach('lot markers', b, lots.length);
}

const commercial = (b, w) => { const [x, z] = w.a; if (Math.hypot(x - TOWN[0], z - TOWN[1]) > 900) return false; const r = roadNear(x, z, 30); return !!r && ['primary', 'secondary', 'tertiary'].includes(r.road.class); };
const named = [], spots = []; const seenFrom = (name, x, z, dx, dz, far = 13) => { const l = Math.hypot(dx, dz) || 1; spots.push([name.replace(/\W+/g, '_'), +(x + dx / l * far).toFixed(1), +(z + dz / l * far).toFixed(1), +Math.atan2(-dx, -dz).toFixed(3), 2.2]); };
for (const p of [...shops, ...NAMED, ...named_]) {
  let best = null; for (const b of blocks) { if (QUIET.has(b.name)) continue; for (const [w, faces] of b.faces) { const f = faces[0]; if (Math.abs(f.frame.x - p.x) > 90 || Math.abs(f.frame.z - p.z) > 90) continue; const s = b.sites.find(s => s.work === w); if (!s) continue; const [u, v] = s.frame.into(p.x, p.z), d = Math.hypot(Math.max(s.box[0] - u, u - s.box[1], 0), Math.max(s.box[2] - v, v - s.box[3], 0)); if (d < (p.known ? 14 : p.landmark ? 40 : 26) && (!best || d < best.d)) best = { b, w, faces, d, s }; } }
  if (!best) { tally.homeless = (tally.homeless || 0) + 1; continue; } if ((!generated(best.b.name) || OPENING.has(best.b.name)) && !p.known && !p.landmark) { tally.handmade = (tally.handmade || 0) + 1; continue; } if (lettered(best.faces)) { tally.already = (tally.already || 0) + 1; named.push([p.name, best.b.name, 'has a sign']); continue; }
  best.w.names = (best.w.names || 0) + 1; if (best.w.names > 3) continue;
  const on = nameOn(() => meshOn(best.b, best.w), best.faces, p, tally); if (on) { const g = on.f.frame, u = on.l ? (on.l[0] + on.l[1]) / 2 : on.f.W / 2; seenFrom(p.name, ...g.out(u, on.f.plane), -g.s, g.e); reach('signs', best.b); named.push([p.name, best.b.name, best.w.nome]); if (p.group === 'church') { const f = on.f, h = Frame.of(best.w), [u, v] = h.into(...f.frame.out(f.W / 2, f.plane - .35)), y = roofOver(best.b, best.w, u, v); if (y > 2) { const mesh = meshOn(best.b, best.w); mesh.in(f.frame.at(f.W / 2, f.plane - .35), () => cross(mesh, 0, y - .1, 0, 1.9, 0x3a3630, .08)); tally.crosses++; } } continue; }
  const spot = postSpot(best.s.cx, best.s.cz, [best.s.cx, best.s.cz]); if (spot && best.w.names < 2) { seenFrom(p.name, ...spot, 9); post(groundOn(best.b), ...spot, p.name, FARMS.test(p.name) ? 'farm' : p.group, tally, best.b.props); reach('signs', best.b); named.push([p.name, best.b.name, 'post']); } else named.push([p.name, best.b.name, 'NO ROOM']);
}
for (const b of blocks) for (const [w, faces] of b.faces) {
  if (QUIET.has(b.name) || OPENING.has(b.name)) continue; const shed = /^(galpao|aviario)/.test(w.nome); if (/^(aviario|silo|miudo|rancho|aberto)/.test(w.nome)) continue;
  const kind = shed ? 'shed' : rural(b.name) ? 'farm' : 'house'; let n = 0; for (const f of faces) n += dress(meshOn(b, w), f, kind, commercial(b, w), tally); if (n) reach(shed ? 'shed walls' : 'walls', b);
}

for (const b of blocks) for (const [w] of b.faces) { if (QUIET.has(b.name) || OPENING.has(b.name) || /^(miudo|aberto|rancho|silo)/.test(w.nome)) continue; const near = Math.hypot(w.a[0] - TOWN[0], w.a[1] - TOWN[1]) < 1900 && !/^b_sitio/.test(b.name), n = crown(() => meshOn(b, w), b, w, near, tally); if (n) reach('roofs', b); }
for (const w of blocks.flatMap(b => b.head.obras)) delete w.names;
let triangles = 0, changed = []; const waiting = new Map(); for (const [work, { block, mesh }] of meshes) { triangles += mesh.count(); if (!waiting.has(block)) waiting.set(block, []); waiting.get(block).push([work, mesh]); }
if (!dry) for (const b of blocks) { if (only.length && !only.includes(b.name)) continue; if (b.props.length) b.head.props = b.props.map(([f, s]) => { const [x, z] = f.out((s[0] + s[1]) / 2, (s[2] + s[3]) / 2); return [x, z, f.e, f.s, (s[1] - s[0]) / 2, (s[3] - s[2]) / 2, s[4], s[5]].map((v, i) => +v.toFixed(i === 2 || i === 3 ? 4 : 2)); }); if (saveBlock(b, waiting.get(b) || [], b.pool, OPENING_FAR.has(b.name))) changed.push(b.name); }
if (process.argv.includes('--names')) for (const n of named) console.log(n.join(' | '));
if (process.argv.includes('--names')) for (const l of landmark) console.log('landmark |', l.join(' | ')); const out = process.argv.find(a => a.startsWith('--spots=')); if (out) writeFileSync(out.slice(8), JSON.stringify({ spots, yards: homes.filter(s => s.lane && s.gate).map(s => ({ block: s.block.name, house: s.work.nome, lane: s.lane.map(p => p.map(v => +v.toFixed(1))), gate: [s.gate.p, s.gate.q], box: s.box, a: s.work.a, b: s.work.b, fence: s.fence })) })); console.log(JSON.stringify(tally)); for (const [rule, r] of reached) console.log(rule.padEnd(14), r.blocks.size, 'blocks', r.n); console.log(changed.length, 'blocks written,', triangles, 'triangles,', blocks.reduce((n, b) => n + b.props.length, 0), 'solids'); if (!dry && process.argv.includes('--list')) console.log(changed.join(' '));
