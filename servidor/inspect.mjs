export const stateOf = ({ session: { engine, id } }) => engine.asked(() => engine.call('room_inspect', id));

export function inspect(sala) {
  const read = () => stateOf(sala), byNumber = key => key.startsWith('#') ? +key.slice(1) : key;
  const budgets = ws => { const { hits, paces, looked, spoke, ...rest } = read().conns.find(c => c.slot === sala.session.slots.get(ws)); return { ...rest, hits: new Map(hits.map(([key, n]) => [byNumber(key), { n }])) }; };
  return Object.defineProperties(sala, {
    carros: { get: () => new Map(read().cars) }, vivos: { get: () => new Map(read().live.map(([id, k]) => [id, { ...k, sabe: new Set(k.sabe) }])) }, presentes: { get: () => new Set(read().conns.map(c => c.i).filter(Boolean)) },
    budgets: { value: { get: budgets } }, paces: { value: { clear: () => sala.session.engine.call('room_forget_paces', sala.session.id) } }, lista: { get: () => ({ pub: read().open }) },
  });
}

export function copyOf(sala, sockets, ctx) {
  const { session } = sala, { engine } = session, room = Object.assign(Object.create(Object.getPrototypeOf(sala)), { ctx, env: sala.env, avisos: Promise.resolve() }), slots = [...session.slots].map(([ws, slot]) => [sockets(ws), slot]);
  const copy = Object.assign(Object.create(Object.getPrototypeOf(session)), { ctx, settled: Promise.resolve(), room, last: session.last, id: session.id, slots: new Map(slots), sockets: new Map(slots.map(([ws, slot]) => [slot, ws])) }), twin = copy.engine = new engine.constructor(copy), from = engine.bytes;
  const missing = (from.length - twin.bytes.length) / 65536; if (missing > 0) twin.wasm.memory.grow(missing); twin.bytes.set(from); twin.at = engine.at; twin.room = engine.room; room.session = copy; return room;
}
