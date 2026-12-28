const [dias = '7', base = 'http://localhost:8787'] = process.argv.slice(2), chave = process.env.TELEMETRIA_CHAVE || 'local';
const r = await fetch(`${base.replace(/\/$/, '')}/telemetria/resumo?dias=${encodeURIComponent(dias)}`, { headers: { Authorization: `Bearer ${chave}` } }).catch(x => { console.error(`Não consegui falar com ${base}: ${x.cause?.code || x.message}`); process.exit(1); });
if (!r.ok) { console.error({ 400: 'Os dias vão de 1 a 14.', 401: 'A chave está errada (TELEMETRIA_CHAVE).', 404: 'A telemetria está desligada neste servidor.' }[r.status] || `O servidor respondeu ${r.status}.`); process.exit(1); }
const m = await r.json(), s = m.situacoes, NOME = { confirmada: 'FALHA CONFIRMADA', possivel: 'POSSÍVEL ENCERRAMENTO', erro: 'erro solto', fundo: 'placa solta em segundo plano' };
console.log(`Últimos ${m.dias} dias: ${m.total} eventos. ${s.confirmada} falhas confirmadas, ${s.possivel} possíveis encerramentos abruptos, ${s.erro} erros soltos, ${s.fundo} perdas de placa em segundo plano.`);
if (m.serie.length) {
  const soma = l => l.reduce((a, x) => ({ sessoes: a.sessoes + x.sessoes, confirmadas: a.confirmadas + x.confirmadas, possiveis: a.possiveis + x.possiveis }), { sessoes: 0, confirmadas: 0, possiveis: 0 });
  const taxa = l => { const t = soma(l), p = n => `${n} (${(100 * n / t.sessoes).toFixed(1).replace('.', ',')}%)`; return `${t.sessoes} sessões, ${p(t.confirmadas)} com falha confirmada, ${p(t.possiveis)} só com possível encerramento`; };
  console.log(`\nSessões por dia de início (UTC): ${taxa(m.serie)}.`);
  for (const [dia, l] of Map.groupBy(m.serie, x => x.dia)) console.log(`   ${dia}: ${taxa(l)}`);
}
for (const g of m.grupos) {
  const d = g.mediana, tem = (v, t) => v === null ? null : t;
  console.log(`\n${g.vezes}x ${NOME[g.situacao]} · ${g.tipo} · ${g.etapa}${g.fase === null ? '' : `, fase ${g.fase}`} · ${g.aparelho || 'aparelho não lido'} · ${g.navegador}, ${g.sistema}, placa ${g.gpu} · versão ${g.versao || 'sem número'} · última ${g.ultima.slice(0, 13)}h UTC`);
  if (g.erro) console.log(`   ${[g.erro, g.motivo, g.onde, tem(g.trap, `trap ${g.trap}, expr ${g.expr}`)].filter(Boolean).join(' · ')}`);
  console.log(`   mediana: ${[`${d.seg} s aberta`, tem(d.fps, `${d.fps} fps`), tem(d.baixo, `${d.baixo} fps nos piores momentos`), tem(d.wasm, `wasm ${d.wasm} MB`), tem(d.heap, `JS ${d.heap} MB`), tem(d.placa, `placa ~${d.placa} MB`), tem(d.pico, `pico ~${d.pico} MB`)].filter(Boolean).join(' · ')}`);
}
if (m.outros) console.log(`\nMais ${m.outros} grupos menores ficaram de fora.`);
