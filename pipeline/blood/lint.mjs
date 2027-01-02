import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const MAX_COMPLEXITY = 40;
export const KNOWN = {
  findings: { large_copy_struct: 40, unmarked_copy: 15, shadowed_param: 12, bool_param_flag: 6, while_push_grow: 4, manual_for_else: 3, silent_catch: 3, conditional_assert: 2, remove_front_in_loop: 2, clone_then_clear: 1, checked_arith_in_wrap_helper: 1, silent_try_discard: 1 },
  dead: ['jogo.FAIXAS_PE', 'jogo.AGUA_'],
  complexity: { 'jogo.dirige': 208, 'jogo.Atleta.vive': 144, 'jogo.povoa_gente': 109, 'jogo.mede': 106, 'jogo.movimenta': 102, 'jogo.carros': 100, 'jogo.um_quadro': 96, 'jogo.mexe': 84, 'jogo.transita': 83, 'jogo.Jogo.embarcando': 77, 'jogo.ouve': 74, 'jogo.Pessoa.anda': 69, 'jogo.Carrinho.rodar': 68, 'jogo.Jogo.conta_rua': 66, 'jogo.Gente.posa': 64, 'jogo.pilotos': 58, 'jogo.veiculo': 58, 'jogo.traz': 57, 'jogo.Atleta.pesa': 56, 'jogo.miudezas': 53, 'jogo.povoa_veiculos': 52, 'jogo.Jogo.chama_policia': 51, 'jogo.Jogo.send_visitors': 51, 'jogo.Jogo.step_tow': 50, 'jogo.Carrinho.pilotar': 48, 'jogo.abre_um': 48, 'jogo.Jogo.persegue': 47, 'jogo.Jogo.visits': 47, 'jogo.sorteia_folhas': 47, 'jogo.Gente.posa_montado': 46, 'jogo.desenha': 45, 'jogo.Bosque.brota': 44, 'jogo.pose': 44, 'jogo.Jogo.answer_scene': 43, 'jogo.camera': 43, 'jogo.painel': 43, 'jogo.tampas_de': 43, 'jogo.Jogo.look_at_cars': 42, 'jogo.add_sill_stains': 41 },
};

export function lintProblems({ findings, dead }, functions, known = KNOWN) {
  const byRule = Map.groupBy(findings, f => f.rule), problems = [];
  for (const [rule, found] of byRule) {
    const limit = known.findings[rule] ?? 0; if (found.length <= limit) continue;
    problems.push(`${rule}: ${found.length} found, the limit is ${limit}. ${found[0].suggestion ?? ''}`, ...found.map(f => `  blood/${f.span?.file}:${f.span?.line}: ${f.def_name}: ${f.message}`));
  }
  for (const d of dead.dead) if (!known.dead.includes(d.name)) problems.push(`blood/${d.file}:${d.line}: nothing uses ${d.name}. Remove it.`);
  for (const f of functions) { const limit = known.complexity[f.name] ?? MAX_COMPLEXITY; if (f.cc > limit) problems.push(`blood/${f.file}: ${f.name} has complexity ${f.cc}, the limit is ${limit}. Split it, or replace flags with an enum.`); }
  return problems;
}

if (process.argv[1] === import.meta.filename) {
  const cwd = path.resolve(import.meta.dirname, '../../blood'), [, , built] = process.argv, db = built ?? fs.mkdtempSync(path.join(os.tmpdir(), 'lint-'));
  const json = (...a) => {
    const r = spawnSync('blood', [...a, '--json', '--db', db], { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.error) throw r.error;
    try { return JSON.parse(r.stdout); } catch { throw new Error(`blood ${a.join(' ')} failed: ${r.stderr || r.stdout}`); }
  };
  try {
    const packages = [...fs.readFileSync(path.join(cwd, 'workspace.blood'), 'utf8').match(/members: \[(.*?)\]/)[1].matchAll(/"(.+?)"/g)].map(m => m[1]);
    const functions = json('map', '--hotspots', '--limit', '200', ...packages).hotspots.find(h => h.metric === 'cc').defs.filter(f => packages.includes(f.file.split('/')[0]));
    const problems = lintProblems(json('lint', '--dead'), functions);
    if (fs.existsSync(path.join(cwd, 'blood-lint.json'))) problems.push('blood/blood-lint.json silences rules. Remove it: what is accepted is counted in pipeline/blood/lint.mjs.');
    console.log(problems.length ? problems.join('\n') : 'Blood lint: nothing new.');
    process.exitCode = problems.length && (!built || process.env.GITHUB_EVENT_NAME === 'pull_request') ? 1 : 0;
  } finally { if (!built) fs.rmSync(db, { recursive: true, force: true }); }
}
