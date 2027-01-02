export function inspect(sala) {
  const read = () => sala.session.engine.asked(() => sala.session.engine.call('room_inspect', sala.session.id)), byNumber = key => key.startsWith('#') ? +key.slice(1) : key;
  const budgets = ws => { const { hits, ...rest } = read().conns.find(c => c.slot === sala.session.slots.get(ws)); return { ...rest, hits: new Map(hits.map(([key, n]) => [byNumber(key), { n }])) }; };
  return Object.defineProperties(sala, {
    carros: { get: () => new Map(read().cars) }, vivos: { get: () => new Map(read().live.map(([id, k]) => [id, { ...k, sabe: new Set(k.sabe) }])) }, presentes: { get: () => new Set(read().conns.map(c => c.i).filter(Boolean)) },
    budgets: { value: { get: budgets } }, paces: { value: { clear: () => sala.session.engine.call('room_forget_paces', sala.session.id) } }, lista: { get: () => ({ pub: read().open }) },
  });
}
