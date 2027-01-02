import { read, mod, relayedCar, relayedLive, relayedPlayer, finish, ROOT } from './_room.mjs';

const fleet = read('blood/jogo/frota.blood'), net = read('blood/jogo/rede.blood'), roomJs = read('game/blood/sala.js');
const list = (s, re) => JSON.parse('[' + s.match(re)[1].replace(/'/g, '"') + ']');
const NAMES = list(fleet, /pub const NOMES: \[str; \d+\] = \[([^\]]*)\]/);
const BIKES = +fleet.match(/pub const BICIS: u64 = (\d+)/)[1];
const { FROTA } = await import(ROOT + 'game/js/frota/catalogo.js');
const L = [];
const put = (id, ok, expected, claim) => L.push({ id, verdict: ok ? 'PROVED' : 'REFUTED', expected, claim });

const written = [...NAMES.slice(0, BIKES), 'bici', 'pm'];
const car = t => ['s9-1', t, 0, 0, 0, ...Array(16).fill(0)];
const refused = written.filter(t => !relayedCar(car(t)) || !relayedLive(['s9-1', t, ...Array(16).fill(0), { c: 1 }]));
put('T1', refused.length === 0, 'PROVED', `the room accepts the ${written.length} vehicle names the game writes${refused.length ? `; it refuses ${refused.join(', ')}` : ''}`);

const ambiguous = [...Object.keys(FROTA), ...written].filter(t => t === 'p' || t === 'v');
put('T2', ambiguous.length === 0, 'PROVED', 'no vehicle is called "p" or "v", so room and game classify each live entity the same way');

const keys = Object.keys(FROTA), mismatched = NAMES.slice(0, BIKES).map((n, i) => n === keys[i] ? null : `${i}:${n}/${keys[i]}`).filter(Boolean);
put('T3', mismatched.length === 0 && keys.length === BIKES, 'PROVED', `NOMES[0..${BIKES}) in frota.blood equals, in order, the ${keys.length} keys of FROTA in catalogo.js${mismatched.length ? `; it differs at ${mismatched.slice(0, 3)}` : ''}`);

const POSES = list(net, /const POSES: \[str; \d+\] = \[([^\]]*)\]/);
const { POSES: ROOM_POSES } = await import(ROOT + 'game/js/proto.js');
const person = pose => [0, 0, 0, 0, pose, 0, 0, 0, 0, 0];
const unknownPoses = POSES.filter(p => !relayedPlayer(person(p)));
put('T4', unknownPoses.length === 0 && POSES.length === ROOM_POSES.length && ROOM_POSES.every(p => POSES.includes(p)), 'PROVED', `the ${POSES.length} poses of the game and of the room are the same`);

const pageProto = /^import \{ PROTO \} from '\.\.\/js\/proto\.js'/m.test(roomJs) ? +read('game/js/proto.js').match(/PROTO = (\d+)/)[1] : NaN;
put('T5', pageProto === mod.PROTO, 'PROVED', `PROTO on the page (${pageProto}) equals the one in the room (${mod.PROTO})`);

const { BODIES: PEOPLE } = await import(ROOT + 'game/blood/body.js');
const BODIES = +read('blood/jogo/gente.blood').match(/pub const CORPOS: u64 = (\d+)/)[1];
const clamp = a => Math.max(0, Math.min(14, a | 0));
const { newRoom } = await import('./_room.mjs');
const clamped = PEOPLE.filter(a => { const s = newRoom(), w = s.enter({ a }); const o = w.msgs.find(m => m.t === 'ola'); const w2 = s.enter({ a: 0 }); const g = w2.msgs.find(m => m.t === 'ola').g[0]; return !o || g.a !== a || clamp(a) !== a || a >= BODIES; });
put('T6', clamped.length === 0, 'PROVED', `the ${PEOPLE.length} page bodies pass through the room and fit in CORPOS = ${BODIES}`);

const gate = read('blood/server/gate.blood'), [, shortest, longest] = /fn is_room_name[^]*?s\.len\(\) < (\d+) \|\| s\.len\(\) > (\d+)/.exec(gate), reSrv = new RegExp(`^[a-z0-9-]{${shortest},${longest}}$`);
const reCli = new RegExp(roomJs.match(/return \/(\^\[[^/]*\$)\/\.test/)[1]);
const drawn = list(roomJs, /const NOMES = \[([^\]]*)\]/).flatMap(n => [1000, 9999].map(k => `${n}-${k}`));
const parts = re => re.source.match(/^\^(\[[^\]]*\])\{(\d+),(\d+)\}\$$/).slice(1);
const [cc, ca, cb] = parts(reCli), [sc, sa, sb] = parts(reSrv);
const inside = cc === sc && +sa <= +ca && +cb <= +sb;
put('T7', inside && drawn.every(s => reCli.test(s)), 'PROVED', `the page accepts ${cc}{${ca},${cb}} and the server ${sc}{${sa},${sb}}: every page code, and every drawn one, opens the room`);

finish(L);
