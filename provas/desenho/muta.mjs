export function muta(tabela) {
  const id = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
  if (id && !tabela[id]) throw new Error(`--muta=${id} não existe aqui; há ${Object.keys(tabela).join(', ')}`);
  let usou = !id;
  return {
    id,
    texto(nome, t) {
      const m = id && tabela[id];
      if (!m || m[0] !== nome) return t;
      if (!t.includes(m[1])) throw new Error(`--muta=${id}: não achei ${JSON.stringify(m[1])} em ${nome}`);
      usou = true;
      return t.replace(m[1], m[2]);
    },
    espera(ESPERADO) {
      if (id) ESPERADO[id] = tabela[id][3] || 'REFUTED';
      return ESPERADO;
    },
    aplicada() { if (!usou) console.log(`ERRO --muta=${id}: a troca não foi aplicada`); return usou; },
  };
}
