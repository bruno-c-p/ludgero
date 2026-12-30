import { visitLines } from './visit-lines.mjs';
const [days = '7', base = 'http://localhost:8787'] = process.argv.slice(2), key = process.env.TELEMETRIA_CHAVE || 'local';
const r = await fetch(`${base.replace(/\/$/, '')}/telemetria/resumo?dias=${encodeURIComponent(days)}`, { headers: { Authorization: `Bearer ${key}` } }).catch(x => { console.error(`Could not reach ${base}: ${x.cause?.code || x.message}`); process.exit(1); });
if (!r.ok) { console.error({ 400: 'Days must be from 1 to 14.', 401: 'The key is wrong (TELEMETRIA_CHAVE).', 404: 'Telemetry is off on this server.' }[r.status] || `The server answered ${r.status}.`); process.exit(1); }
const m = await r.json(), s = m.situacoes, LABEL = { confirmada: 'CONFIRMED FAILURE', possivel: 'POSSIBLE CRASH', erro: 'isolated error', fundo: 'GPU context lost in background' };
console.log(`Last ${m.dias} days: ${m.total} events. ${s.confirmada} confirmed failures, ${s.possivel} possible crashes, ${s.erro} isolated errors, ${s.fundo} GPU contexts lost in background.`);
if (m.serie.length) {
  const sum = l => l.reduce((a, x) => ({ sessions: a.sessions + x.sessoes, confirmed: a.confirmed + x.confirmadas, possible: a.possible + x.possiveis }), { sessions: 0, confirmed: 0, possible: 0 });
  const rate = l => { const t = sum(l), p = n => `${n} (${(100 * n / t.sessions).toFixed(1)}%)`; return `${t.sessions} sessions, ${p(t.confirmed)} with a confirmed failure, ${p(t.possible)} with only a possible crash`; };
  console.log(`\nSessions by start day (UTC): ${rate(m.serie)}.`);
  for (const [day, l] of Map.groupBy(m.serie, x => x.dia)) console.log(`   ${day}: ${rate(l)}`);
}
for (const g of m.grupos) {
  const d = g.mediana, ifPresent = (v, t) => v === null ? null : t;
  console.log(`\n${g.vezes}x ${LABEL[g.situacao]} · ${g.tipo} · ${g.etapa}${g.fase === null ? '' : `, phase ${g.fase}`} · ${g.aparelho || 'unknown device'} · ${g.navegador}, ${g.sistema}, GPU ${g.gpu} · version ${g.versao || 'unnumbered'} · last ${g.ultima.slice(0, 13)}h UTC`);
  if (g.erro) console.log(`   ${[g.erro, g.motivo, g.onde, ifPresent(g.trap, `trap ${g.trap}, expr ${g.expr}`)].filter(Boolean).join(' · ')}`);
  console.log(`   median: ${[`open for ${d.seg} s`, ifPresent(d.fps, `${d.fps} fps`), ifPresent(d.baixo, `${d.baixo} fps at worst`), ifPresent(d.wasm, `wasm ${d.wasm} MB`), ifPresent(d.heap, `JS ${d.heap} MB`), ifPresent(d.placa, `GPU ~${d.placa} MB`), ifPresent(d.pico, `peak ~${d.pico} MB`)].filter(Boolean).join(' · ')}`);
}
if (m.outros) console.log(`\n${m.outros} smaller groups were left out.`);
for (const l of visitLines(m.visits)) console.log(l);
