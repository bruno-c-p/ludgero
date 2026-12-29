export function muta(table) {
  const id = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
  if (id && !table[id]) throw new Error(`--muta=${id} does not exist here; there are ${Object.keys(table).join(', ')}`);
  let used = !id;
  return {
    id,
    texto(name, t) {
      const m = id && table[id];
      if (!m || m[0] !== name) return t;
      if (!t.includes(m[1])) throw new Error(`--muta=${id}: did not find ${JSON.stringify(m[1])} in ${name}`);
      used = true;
      return t.replace(m[1], m[2]);
    },
    espera(EXPECTED) {
      if (id) EXPECTED[id] = table[id][3] || 'REFUTED';
      return EXPECTED;
    },
    aplicada() { if (!used) console.log(`ERROR --muta=${id}: the swap was not applied`); return used; },
  };
}
