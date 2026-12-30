const QUALITY = ['Leve', 'Médio', 'Bonito'], list = o => Object.entries(o).map(([k, n]) => `${k} (${n})`).join(', ');

/** The `visits` part of the telemetry summary as text, one block per browser, system and GPU. */
export function visitLines(groups) {
  if (!groups?.length) return ['', 'No visits recorded.'];
  const out = ['', `Visits: ${groups.reduce((n, g) => n + g.visits, 0)}, ${groups.reduce((n, g) => n + g.playable, 0)} reached playable.`];
  const frozen = f => f.visits ? `${f.visits} visits, typically ${f.count} each, longest ${f.longest} s` : 'none';
  for (const g of groups) {
    out.push('', `${g.navegador}, ${g.sistema}, GPU ${g.gpu}: ${g.visits} visits, ${g.playable} playable${g.load ? `, median ${g.load.median} s to playable (worst ${g.load.worst} s)` : ''}${g.away ? `, ${g.away} spent part of loading in the background` : ''}${g.late ? `, ${g.late} ended before the first notice and were told by the next visit` : ''}`);
    out.push(`   stages, median (worst): ${Object.entries(g.stages).map(([k, s]) => `${k} ${s.median} s (${s.worst})`).join(' · ')}`);
    for (const [k, s] of Object.entries(g.stopped)) out.push(`   STOPPED after "${k}": ${s.visits} visits, last heard ${s.after} s after opening`);
    for (const p of g.play) out.push(`   playing on ${QUALITY[p.q]} at ${p.scale}%${p.auto < 100 ? `, lowered to ${p.auto}% of that automatically` : ''}${p.eased ? ', quality lowered automatically' : ''}${p.fold ? ', frame doubling' : ''}${p.limit ? `, limit ${p.limit}` : ''}: ${p.fps} fps, slowest tenth ${p.low} fps (${p.visits} visits)`, `      each frame: engine ${p.engine} ms, other JavaScript ${p.js} ms, ${p.draws} draw calls, GPU ${p.gpu === null ? 'not measured' : `${p.gpu} ms`}`);
    out.push(g.freezes.watched ? `   freezes over 1 s: loading ${frozen(g.freezes.loading)}; playing ${frozen(g.freezes.playing)}${g.freezes.frozenAtLast ? `; ${g.freezes.frozenAtLast} STILL FROZEN when last heard` : ''}` : '   freezes: not measured');
    if (g.contextLost) out.push(`   GPU context lost: ${g.contextLost} visits`);
    const machine = [Object.keys(g.models).length && `GPU ${list(g.models)}`, Object.keys(g.memory).length && `memory in GB ${list(g.memory)}`].filter(Boolean).join(' · '); if (machine) out.push(`   ${machine}`);
  }
  return out;
}
