// Acusa arquivo gerado por pipeline/blood que ficou velho: o que o gerador lê mudou e a saída que vem dali não. Essa saída é a principal (a primeira
// da lista), menos para as entradas de "para", que dizem a saída de cada uma. A tabela é origens.json.
//   node pipeline/blood/origens.mjs              confere a tabela no último commit: caminhos que existem, todo script listado
//   node pipeline/blood/origens.mjs <base>       e julga os commits de <base>...HEAD, como o CI faz num PR
// Mudança que não muda a saída, ou refeita que deu o mesmo arquivo: uma linha num commit do PR, "Gerado-ok: pele.mjs: <por quê>".
import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = fileURLToPath(new URL('../..', import.meta.url)), git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
const linhas = s => s ? s.split('\n') : [], memo = new Map(), uma = (k, f) => memo.has(k) ? memo.get(k) : (memo.set(k, f()), memo.get(k));
const arquivos = rev => uma('ls ' + rev, () => new Set(linhas(git('ls-tree', '-r', '--name-only', rev))));
const texto = (rev, f) => uma(rev + ':' + f, () => git('show', `${rev}:${f}`));
const casa = (rev, p) => { if (!p.includes('*')) return arquivos(rev).has(p) ? [p] : []; const d = path.posix.dirname(p), r = new RegExp('^' + path.posix.basename(p).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$');
  return [...arquivos(rev)].filter(f => path.posix.dirname(f) === d && r.test(path.posix.basename(f))); };
const IMPORT = /(?:^|[;\s])(?:import|export)\s[^;'"`]*?from\s*['"](\.[^'"]+)['"]|(?:^|[;\s])import\s*\(?\s*['"](\.[^'"]+)['"]/g;
const imports = (rev, f, vistos = new Set()) => { if (vistos.has(f) || !arquivos(rev).has(f)) return vistos; vistos.add(f);
  if (/\.m?js$/.test(f)) for (const m of texto(rev, f).matchAll(IMPORT)) imports(rev, path.posix.join(path.posix.dirname(f), m[1] || m[2]), vistos); return vistos; };
const acha = (rev, u) => ['pipeline/gerador', 'game'].map(r => r + u).find(f => arquivos(rev).has(f));
export const entradas = (T, rev, nome) => { const g = T.geradores[nome];
  return new Set([...imports(rev, 'pipeline/blood/' + nome), ...[...(g.le || []), ...Object.keys(g.para || {})].flatMap(p => casa(rev, p)), ...(g.pagina || []).map(u => acha(rev, u)).filter(Boolean)]); };

export function tabela(T, rev) {
  const e = [], scripts = [...arquivos(rev)].filter(f => /^pipeline\/blood\/[^/]+\.(mjs|py)$/.test(f)).map(f => path.posix.basename(f));
  for (const f of scripts) if (!T.geradores[f] && !T.fora[f]) e.push(`pipeline/blood/${f} não está em pipeline/blood/origens.json. Se ele grava arquivo para o jogo, ponha-o em "geradores" com o que grava ("saidas", a principal primeiro), o comando que refaz ("refaz") e o que ele lê além dos imports com caminho fixo ("le" para arquivos, "pagina" para módulos do jogo antigo que ele usa no navegador). Se não grava, ponha em "fora" com o porquê.`);
  for (const [nome, g] of Object.entries(T.geradores)) {
    if (!scripts.includes(nome)) e.push(`origens.json cita ${nome}, que não existe em pipeline/blood.`);
    for (const p of [...g.saidas, ...(g.le || []), ...Object.entries(g.para || {}).flat()]) if (!casa(rev, p).length) e.push(`${nome}: não achei ${p}. Se ele mudou de nome ou saiu, atualize pipeline/blood/origens.json.`);
    for (const u of g.pagina || []) if (!acha(rev, u)) e.push(`${nome}: não achei ${u} em pipeline/gerador nem em game. Se ele mudou de nome ou saiu, atualize "pagina" em pipeline/blood/origens.json.`);
  }
  return e;
}

export function julga(T, base, head) {
  const mudou = new Set(linhas(git('diff', '--name-only', '--no-renames', `${base}...${head}`))), e = [], ok = new Map();
  for (const m of git('log', '--format=%B', `${base}..${head}`).matchAll(/^Gerado-ok:[ \t]*([^:\s]*)[ \t]*:?[ \t]*(.*)$/gm)) {
    if (!T.geradores[m[1]]) e.push(`"Gerado-ok: ${m[1]}" cita um gerador que não está em origens.json. Os que há: ${Object.keys(T.geradores).join(', ')}.`);
    else if (!m[2].trim()) e.push(`"Gerado-ok: ${m[1]}" precisa do motivo: Gerado-ok: ${m[1]}: <por que a saída não precisa mudar>.`);
    else ok.set(m[1], m[2].trim());
  }
  for (const [nome, g] of Object.entries(T.geradores)) {
    if (ok.has(nome)) continue;
    const para = Object.entries(g.para || {}), falta = new Map();
    for (const f of entradas(T, head, nome)) if (mudou.has(f)) { const s = (para.find(([p]) => casa(head, p).includes(f)) || [, g.saidas[0]])[1], l = casa(head, s);
      if (l.length && !l.some(x => mudou.has(x))) falta.set(s, [...(falta.get(s) || []), f]); }
    for (const [s, lidos] of falta) e.push(`${s} não foi refeito, mas o que ${nome} lê para ele mudou:\n${lidos.slice(0, 8).map(f => '  ' + f).join('\n')}${lidos.length > 8 ? `\n  e mais ${lidos.length - 8}` : ''}\n  refaça: ${g.refaz}${g.aviso ? `\n  atenção: ${g.aviso}` : ''}\n  se a mudança não muda a saída, ou refazer deu o mesmo arquivo, ponha num commit deste PR a linha\n    Gerado-ok: ${nome}: <por quê>`);
  }
  return e;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const T = JSON.parse(texto('HEAD', 'pipeline/blood/origens.json')), [base] = process.argv.slice(2), e = tabela(T, 'HEAD');
  if (base) e.push(...julga(T, base, 'HEAD'));
  if (e.length) { console.error(e.join('\n\n') + '\n\nNão é visto: mudança só num módulo do jogo antigo que o gerador não nomeia em "pagina" (o resto do que a página carrega), ou num arquivo que esses módulos baixam e que não está em "le".'); process.exit(1); }
  console.log(base ? `origens: nenhum arquivo gerado ficou velho em ${base}...HEAD` : `origens: a tabela confere com ${Object.keys(T.geradores).length} geradores`);
}
