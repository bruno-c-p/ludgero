// The contract between the game and the room server. This is the only place that declares it:
//   versao.mjs writes game/js/proto.js from here, with the positions that servidor/src/sala.js reads and the version (contract.mjs)
//   tests/types/check.mjs makes the types of the messages from here
//   tests/protocol.test.mjs and tests/propriedades/protocol.test.mjs compare it with the code of the engine and with real messages
// An edit here changes the version, and pages that are open get "versão nova" at the next deploy. Comments do not count.
// A "?" at the end of a type means that the field may be missing.

/** Lists: what each position holds. `sizes` are the lengths in use. A swap of two fields counts as a change even when both are numbers. */
export const ROWS = {
  PLAYER: { sizes: [10, 15], fields: [
    ['x', 'number'], ['y', 'number'], ['z', 'number'], ['yaw', 'number'], ['pose', 'pose'], ['speed', 'number'], ['aim', 'number'], ['hand', 'bits:hand'], ['vehicle', 'id|0'], ['seat', 'number'],
    // on top of a vehicle, and where on it
    ['mount', 'id'], ['mountX', 'number'], ['mountY', 'number'], ['mountZ', 'number'], ['mountYaw', 'number']] },
  // what a player sends, and `e` passes on
  CAR: { sizes: [21, 24, 25], fields: [
    ['id', 'id'], ['model', 'model'], ['color', 'color'], ['driving', 'flag'], ['claims', 'flag'], ['x', 'number'], ['y', 'number'], ['z', 'number'], ['yaw', 'number'], ['pitch', 'number'], ['roll', 'number'],
    ['vx', 'number'], ['vy', 'number'], ['vz', 'number'], ['steering', 'number'], ['rpm', 'number'], ['modelAndWear', 'index.wear'], ['marks', 'bits:sharedCar'], ['turn', 'number'], ['accel', 'number'], ['travel', 'number'],
    // the player sends 0 here, and the server fills in who has the car
    ['owner', 'number'], ['partsA', 'bits:partsA'], ['partsB', 'bits:partsB'], ['damage', 'bits:damage']] },
  // from the server, always with the owner
  get OWNED_CAR() { return { sizes: [22, 24, 25], fields: this.CAR.fields }; },
  // cars, people and cows of the city. The last item, with the details, only goes when it changed
  LIVE_CAR: { sizes: [18, 19], fields: [
    ['id', 'id'], ['model', 'model'], ['x', 'number'], ['y', 'number'], ['z', 'number'], ['yaw', 'number'], ['pitch', 'number'], ['roll', 'number'], ['vx', 'number'], ['vy', 'number'], ['vz', 'number'],
    ['steering', 'number'], ['rpm', 'number'], ['modelAndWear', 'index.wear'], ['marks', 'bits:cityCar'], ['turn', 'number'], ['accel', 'number'], ['travel', 'number'], ['details', '{CAR_DETAILS}']] },
  LIVE_PERSON: { sizes: [8, 9], fields: [['id', 'id'], ['kind', '"p"'], ['x', 'number'], ['y', 'number'], ['z', 'number'], ['yaw', 'number'], ['mode', 'code:personMode'], ['speed', 'number'], ['details', '{PERSON_DETAILS}']] },
  LIVE_COW: { sizes: [8, 9], fields: [['id', 'id'], ['kind', '"v"'], ['x', 'number'], ['y', 'number'], ['z', 'number'], ['yaw', 'number'], ['mode', 'number'], ['speed', 'number'], ['details', '{COW_DETAILS}']] },
  OWNED: { sizes: [2], fields: [['owner', 'number'], ['live', '[LIVE]']] },
  VELOCITY: { sizes: [3], fields: [['vx', 'number'], ['vy', 'number'], ['vz', 'number']] },
  SHOT: { sizes: [6], fields: [['fromX', 'number'], ['fromY', 'number'], ['fromZ', 'number'], ['toX', 'number'], ['toY', 'number'], ['toZ', 'number']] },
  JOLT: { sizes: [5], fields: [['vx', 'number'], ['vz', 'number'], ['x', 'number'], ['z', 'number'], ['force', 'number']] },
  PLACE: { sizes: [2], fields: [['x', 'number'], ['z', 'number']] },
  // the server passes it on, but no game sends or reads it yet
  DRONE: { sizes: [8], fields: [['state', 'number'], ['a', 'number'], ['b', 'number'], ['c', 'number'], ['d', 'number'], ['e', 'number'], ['f', 'number'], ['g', 'number']] },
};

/** Objects inside a list. `f` keeps the entity with its owner: the server never hands it over. */
export const OBJECTS = {
  CAR_DETAILS: { c: 'color', g: 'seed', d: 'code:driver', f: 'flag?', ka: 'bits:partsA?', kb: 'bits:partsB?', l: 'bits:damage?' },
  PERSON_DETAILS: { r: 'seed', k: 'flag', f: 'flag?' },
  COW_DETAILS: { k: 'flag' },
  FRIEND: { i: 'number', n: 'text', a: 'number', p: '[PLAYER]|null' },
};

/** What a player tells the server. `e` may carry the others inside `ev`. Its `j` says that `p` is far from the last one because the player jumped. */
export const TO_SERVER = {
  // `pub` opens a public room, and only counts for whoever opens it
  oi: { v: 'number', k: 'text', n: 'text', a: 'number', h: 'number', c: 'number', w: 'number?', p: '[PLACE]?', pub: 'flag' },
  e: { ms: 'number', p: '[PLAYER]', j: 'flag?', u: '[VELOCITY]?', c: '[CAR][]', v: '[LIVE][]?', r: 'id[]?', ev: 'event[]?', q: 'id[]?', d: '[DRONE]?' },
  // only the host: whether the room is in the public list, and who leaves it
  pub: { v: 'flag' }, tira: { i: 'number' },
  x: { id: 'id' }, b: { id: 'id' }, fora: {}, k: { por: 'number' }, s: { p: '[SHOT]' }, m: { h: 'number', c: 'number', w: 'number?' },
  h: { a: 'number', d: 'number', x: 'number', z: 'number' }, pf: { id: 'id', d: 'number', x: 'number', z: 'number' }, d: { id: 'id', d: 'number', l: 'bits:damage?' }, bt: { id: 'id', de: 'id?', j: '[JOLT]' },
};

/** What the server tells the players. */
export const TO_PLAYERS = {
  nao: { por: '"versao"|"cheia"|"tirado"' }, acordou: {}, lista: { pub: 'flag' },
  // `n` is the nickname that the server accepted
  ola: { i: 'number', n: 'text', host: 'number', pub: 'flag', g: '{FRIEND}[]', c: '[OWNED_CAR][]', vs: '[OWNED][]', h: 'number', ch: 'number', w: 'number?', ha: 'number' },
  chega: { i: 'number', host: 'number', n: 'text', a: 'number' }, tchau: { i: 'number', host: 'number' },
  e: { i: 'number', ms: 'number', p: '[PLAYER]?', u: '[VELOCITY]?', c: '[CAR][]', v: '[LIVE][]?', r: 'id[]?', d: '[DRONE]?' },
  vs: { vs: '[OWNED][]' }, some: { ids: 'id[]' }, dono: { i: 'number', ids: 'id[]' }, n: { id: 'id', c: '[OWNED_CAR]' }, teu: { id: 'id' }, x: { id: 'id' }, b: { id: 'id' },
  k: { i: 'number', por: 'number' }, s: { i: 'number', p: '[SHOT]' }, m: { h: 'number', c: 'number', w: 'number?', i: 'number' },
  h: { i: 'number', d: 'number', x: 'number', z: 'number' }, pf: { id: 'id', d: 'number', x: 'number', z: 'number' }, d: { id: 'id', d: 'number', l: 'bits:damage?' }, bt: { id: 'id', de: 'text', j: '[JOLT]' },
};

/** How much of each list of `e` the server reads. The engine stops before these. */
export const LIMITS = { cars: 6, events: 40, live: 400, gone: 400, asks: 20 };

export const HOLDS = { car: 1, farCar: 3, friend: 1.5, walker: 1.6 };

/** What the numbers and texts inside the fields mean. Bits are [first, how many]. */
export const VALUES = {
  poses: ['aim', 'air', 'down', 'fall', 'idle', 'run', 'sit', 'swim', 'walk'],
  driver: { nobody: 0, traffic: 2, police: 3, resident: 4 },
  personMode: { walking: 0, still: 1, aiming: 2, fallen: 3, seated: 4 }, // 3.x: thrown in the direction x of a turn. With 4, the speed holds the seat
  hand: { gun: [0, 1], punch: [1, 1], gymStation: [2, 4], muscle: [6, 6] },
  sharedCar: { handbrake: [0, 1], brake: [1, 1], gas: [2, 1], horn: [3, 1], siren: [4, 1], wheelie: [5, 8] }, // brake and gas together: someone is getting in
  cityCar: { handbrake: [0, 1], brake: [1, 1], gas: [2, 1], horn: [3, 1], siren: [4, 1], deadDriver: [5, 1], burning: [6, 1] }, // motorcycles use sharedCar
  partsA: { front: [0, 5], rear: [5, 5], camber: [10, 3], offset: [13, 3], rim: [16, 3], springs: [19, 2], finish: [21, 3], tint: [24, 3], engine: [27, 2], spoiler: [29, 3] },
  partsB: { neon: [0, 12], wheelColor: [12, 12], hasWheelColor: [24, 1], pulsing: [25, 1], wheel: [26, 3], stereo: [29, 3] },
  springs: ['original', 'soft', 'firm', 'track'], finish: ['original', 'smooth', 'metallic', 'matte', 'pearl', 'chrome'],
  damage: { dents: [0, 24], rearGlass: [24, 1], leftGlass: [25, 1], hood: [26, 1], leftDoor: [27, 1], rightDoor: [28, 1], windshield: [29, 1], burnt: [30, 1], rightGlass: [31, 1] }, // dents: eight parts of 3 bits
};

/** How both sides number the same thing without talking first: a letter or a session number, "-" and the number. The tables behind the numbers are in contract.mjs. */
export const IDS = {
  prefixes: { f: 1, v: 2, p: 3, c: 4 }, // the player's own first car (f-0), a parked car, a position in PAPEIS, a cow
  // on the street, road * street + place + 1, with a place every so many meters. Off the street, a base plus the position in VAGAS, FIXOS, PATIOS or CARGAS
  parked: { street: 1000, marked: 6.2, unmarked: 9, square: 0x40000000, fixed: 0x40000000 + 1000, lots: 0x40000000 + 2000, trucks: 0x40000000 + 3000 },
  cow: { cell: 90, x: [14, 10], z: [4, 10], which: [0, 4] }, // bits of the number. The cell counts from -512
};

/** What the engine does when the server says that `owner` has a car. One letter for each of the 64 cases, from regras.ao_ouvir in blood/regras/posse.blood:
 *  bit 0 the owner has a lower number than I, 1 they drive, 2 they are getting in, 3 I drive, 4 I am getting in, 5 the server insists.
 *  I ignore, R ask again, D give up, L let go of the wheel, A accept. blood/prova/sala_tests.blood compares it with the code. */
export const ANSWERS = 'AAAAAAAA' + 'IIIIIIII' + 'RRAARDAA' + 'IIIIIIII' + 'AAAAAAAA' + 'IILLIILL' + 'RRAARDAA' + 'IILLIILL';

/** @param {string} type */
const parts = type => ({ base: type.replace(/\?$/, ''), optional: type.endsWith('?') });
const SCALAR = { number: 'number', text: 'string', id: 'string', 'id|0': 'string | 0', flag: 'number', color: 'number | null', model: 'string', pose: 'string', seed: 'number', 'index.wear': 'number' };

/** The types of the messages, for tests/types. The lists stay loose: the compiler cannot follow a list that is cut and joined. */
export function messageTypes() {
  const type = t => {
    if (t === '[LIVE]') return 'LiveState'; if (t === '[PLAYER]') return 'PlayerState'; if (t === '[CAR]' || t === '[OWNED_CAR]') return 'CarState'; if (t === '[OWNED]') return '[number, LiveState]'; if (t === '{FRIEND}') return 'RoomPlayer';
    if (t.endsWith('[]')) return `${type(t.slice(0, -2))}[]`; if (t.endsWith('|null')) return `${type(t.slice(0, -5))} | null`; if (/^\[\w+\]$/.test(t)) return 'number[]'; if (t === 'event') return 'object';
    if (t[0] === '"') return t.replaceAll('"', '\'').replaceAll('|', ' | '); if (/^(bits|code):/.test(t)) return 'number'; if (!SCALAR[t]) throw Error(`protocol.mjs: no TypeScript type for "${t}"`); return SCALAR[t];
  };
  const body = o => Object.entries(o).map(([k, t]) => `${k}${parts(t).optional ? '?' : ''}: ${type(parts(t).base)};`).join(' '), union = (name, all) => `type ${name} =\n${Object.entries(all).map(([t, o]) => `  | { t: '${t}'; ${body(o)} }`).join('\n')};\n`;
  return `/** Made from pipeline/blood/protocol.mjs on every run. */\ninterface RoomPlayer { ${body(OBJECTS.FRIEND)} }\n${union('RoomMessage', TO_PLAYERS)}${union('PlayerMessage', TO_SERVER)}type HelloMessage = Extract<PlayerMessage, { t: 'oi' }>;\n`;
}

/** What is wrong with a message, or null. `ways` is TO_SERVER or TO_PLAYERS. */
export function problem(m, ways) {
  const shape = ways[m?.t]; if (!shape) return `unknown message ${JSON.stringify(m)?.slice(0, 80)}`;
  const object = (o, fields, at) => { for (const k in o) if (!(k in fields)) return `${at}.${k} is not declared`; for (const k in fields) { const { base, optional } = parts(fields[k]); if (o[k] === undefined) { if (!optional) return `${at}.${k} is missing`; continue; } const e = value(o[k], base, `${at}.${k}`); if (e) return e; } return null; };
  const row = (v, name, at) => {
    if (!Array.isArray(v)) return `${at} is not a list`; if (name === 'LIVE') name = v[1] === 'p' ? 'LIVE_PERSON' : v[1] === 'v' ? 'LIVE_COW' : 'LIVE_CAR';
    const { sizes, fields } = ROWS[name]; if (!sizes.includes(v.length)) return `${at} has ${v.length} items, and ${name} has ${sizes.join(' or ')}`; for (let i = 0; i < v.length; i++) { const e = value(v[i], fields[i][1], `${at}.${fields[i][0]}`); if (e) return e; } return null;
  };
  const value = (v, t, at) => {
    if (t.endsWith('[]')) { if (!Array.isArray(v)) return `${at} is not a list`; for (const [i, x] of v.entries()) { const e = value(x, t.slice(0, -2), `${at}[${i}]`); if (e) return e; } return null; }
    if (t.endsWith('|null')) return v === null ? null : value(v, t.slice(0, -5), at); if (/^\[\w+\]$/.test(t)) return row(v, t.slice(1, -1), at); if (/^\{\w+\}$/.test(t)) return v && typeof v === 'object' && !Array.isArray(v) ? object(v, OBJECTS[t.slice(1, -1)], at) : `${at} is not an object`;
    if (t === 'event') return v?.t === 'e' || v?.t === 'oi' ? `${at} cannot be ${v.t}` : problem(v, TO_SERVER);
    const isId = typeof v === 'string' && /^(?:[fvpc]|s\d+)-\d+$/.test(v), ok = t === 'text' ? typeof v === 'string' : t === 'id' ? isId : t === 'id|0' ? v === 0 || isId : t === 'model' ? typeof v === 'string' && v !== 'p' && v !== 'v' : t === 'pose' ? VALUES.poses.includes(v) : t === 'color' ? v === null || Number.isInteger(v) : t === 'flag' ? v === 0 || v === 1 : t[0] === '"' ? t.split('|').includes(`"${v}"`) : typeof v === 'number' && Number.isFinite(v);
    return ok ? null : `${at} is ${JSON.stringify(v)}, not ${t}`;
  };
  const { t, ...rest } = m; return object(rest, shape, t);
}
