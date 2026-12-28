// --muta=ID: a prova lê uma cópia mudada de um texto, na memória (nunca o arquivo), e a verificação ID tem de cair.
// Cada prova dá a sua tabela: ID -> [nome do texto, o que trocar, pelo quê, veredito esperado (REFUTED se faltar)].

/** Lê --muta da linha de comando. Devolve { id, texto(nome, t), espera(ESPERADO), aplicada() }. */
export function muta(tabela) {
  const id = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
  if (id && !tabela[id]) throw new Error(`--muta=${id} não existe aqui; há ${Object.keys(tabela).join(', ')}`);
  let usou = !id;
  return {
    id,
    /** O texto `t`, com a troca desta mutação quando ela é dele. */
    texto(nome, t) {
      const m = id && tabela[id];
      if (!m || m[0] !== nome) return t;
      if (!t.includes(m[1])) throw new Error(`--muta=${id}: não achei ${JSON.stringify(m[1])} em ${nome}`);
      usou = true;
      return t.replace(m[1], m[2]);
    },
    /** Com mutação, a verificação dela tem de dar o que a tabela diz (REFUTED, ou PROVED quando a troca conserta um defeito conhecido). */
    espera(ESPERADO) {
      if (id) ESPERADO[id] = tabela[id][3] || 'REFUTED';
      return ESPERADO;
    },
    /** No fim: a troca foi mesmo feita? Uma mutação que não pegou em nada não prova nada. */
    aplicada() { if (!usou) console.log(`ERRO --muta=${id}: a troca não foi aplicada`); return usou; },
  };
}
