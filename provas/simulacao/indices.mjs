import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FOLDER = process.argv[2] || path.resolve(HERE, '../../blood/jogo');
const files = fs.readdirSync(FOLDER).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const source = Object.fromEntries(files.map(f => [f, fs.readFileSync(path.join(FOLDER, f), 'utf8').split('\n')]));

const HEADER = /^(?:pub |priv )?fn ([A-Za-z_][\w]*\.)?([A-Za-z_]\w*)\s*[(<]/;
const TOP_LEVEL = /^(?:pub |priv |linear |@|\/\/\/|const |struct |enum |namespace |fn |test )/;
const functions = [];
for (const f of files) {
  const l = source[f];
  for (let i = 0; i < l.length; i++) {
    const m = HEADER.exec(l[i]); if (!m) continue;
    let end = i + 1; while (end < l.length && !TOP_LEVEL.test(l[end])) end++;
    functions.push({ name: m[2], owner: (m[1] || '').slice(0, -1), f, start: i, end, body: l.slice(i, end).join('\n') });
  }
}
const callsIn = body => new Set([
  ...[...body.matchAll(/\bj\.([a-z_]\w*)\s*\(/g)].map(m => 'Jogo.' + m[1]),
  ...[...body.matchAll(/(?:^|[^\w.])([a-z_]\w*)\s*\(/g)].map(m => m[1]),
]);
const keyOf = fn => fn.owner ? `${fn.owner}.${fn.name}` : fn.name;
const reachesSome = new Set(['Jogo.some']);
for (let changed = true; changed;) {
  changed = false;
  for (const fn of functions) {
    if (reachesSome.has(keyOf(fn))) continue;
    const c = callsIn(fn.body.split('\n').slice(1).join('\n'));
    if ([...c].some(n => reachesSome.has(n))) { reachesSome.add(keyOf(fn)); changed = true; }
  }
}
const at = (f, i) => `${f}:${i + 1}`;
const linesMatching = re => files.flatMap(f => source[f].flatMap((t, i) => re.test(t) ? [{ f, i, t }] : []));

const verdicts = [];
const report = (id, expected, found, claim) => { verdicts.push({ id, expected, found }); console.log(`${found} ${id} ${claim}`); };

{
  const changes = linesMatching(/\b(?:carros|mots)\s*\.\s*(?:push|pop|remove|clear|insert|truncate|sort|sort_by|swap)\b|\b(?:j\.)?(?:carros|mots)\s*=(?!=)|mem\.(?:take|replace)\(mut j\.(?:carros|mots)/);
  const pairs = [];
  let ok = true;
  for (let k = 0; k < changes.length; k++) {
    const a = changes[k], b = changes[k + 1];
    const op = t => (/(?:carros|mots)\s*\.\s*(\w+)/.exec(t) || [])[1];
    if (b && a.f === b.f && b.i === a.i + 1 && /carros/.test(a.t) && /mots/.test(b.t) && op(a.t) === op(b.t)) { pairs.push(`${at(a.f, a.i)}+${b.i + 1} ${op(a.t)}`); k++; continue; }
    ok = false; console.error(`  no pair: ${at(a.f, a.i)} ${a.t.trim()}`);
  }
  const some = functions.find(fn => fn.name === 'some' && fn.owner === 'Jogo');
  const removal = /try \{ j\.carros\.remove\(i\)\? \} catch \{ _ => return \}\n\s*try \{ j\.mots\.remove\(i\)\? \} catch \{ _ => return \}/.test(some.body);
  report('SIM01', 'PROVED', ok && removal ? 'PROVED' : 'REFUTED', `carros.len() == mots.len() always: ${pairs.length} pairs of changes (${pairs.join(', ')}) and nothing else touches the two lists`);
}

{
  const writes = linesMatching(/\bj\.meu\s*(?:=(?!=)|-=|\+=)/);
  const onlyDecrement = writes.length === 1 && /if j\.meu > i \{ j\.meu -= 1 \}/.test(writes[0].t) && writes[0].f === 'vida.blood';
  const startsAtZero = /\bmeu: 0\b/.test(source['jogo.blood'].join('\n'));
  report('SIM02', 'PROVED', onlyDecrement && startsAtZero ? 'PROVED' : 'REFUTED', `j.meu starts at 0 and the only write is "if j.meu > i { j.meu -= 1 }" (${writes.map(x => at(x.f, x.i)).join(', ')}), false with meu 0: meu is constant 0`);
}

const someCalls = linesMatching(/\bj\.some\(/).map(x => ({ ...x, fn: functions.find(fn => fn.f === x.f && fn.start <= x.i && x.i < fn.end) }));
const context = (x, before) => source[x.f].slice(Math.max(x.fn.start, x.i - before), x.i + 1).join('\n');
const swapsTruck = x => /if v\.dono != \.Transito \|\| !FROTA\[v\.tipo\]\.caminhao \|\| [^\n]*\{ continue \}\n\s*j\.some\(k\)$/.test(context(x, 1));
const OWN_GUARDS = [
  ['povoa', x => swapsTruck(x) || /i == j\.meu \|\|/.test(context(x, 6)), 'fora is false with i == meu (vida.blood:212)'],
  ['acorda', x => /j\.carros\[i\]\.dono == \.Policia/.test(x.t), 'only a patrol car (.Policia); the Fusca is born without pm and only a patrol car becomes .Policia'],
  ['chama_policia', x => /!v\.pm \|\|/.test(context(x, 9)), 'skips whoever is not pm; the Fusca is never pm'],
  ['ouve', x => /c != j\.meu/.test(x.t), 'guard c != j.meu'],
  ['limpa_rua', x => /i == j\.meu \|\|/.test(context(x, 8)), 'guard i == j.meu'],
  ['esvazia_rua', x => /if i == j\.meu (?:\|\|[^{]*)?\{ i \+= 1 \} else \{ j\.some\(i\) \}/.test(x.t), 'guard i == j.meu'],
  ['tira_podres', x => /i == j\.meu/.test(context(x, 12)), 'guard i == j.meu'],
  ['tira_vivo', x => /c != j\.meu|== j\.meu/.test(context(x, 4)), 'only sala == false and longe > 0, without checking meu'],
  ['troca_dono', x => /!= j\.meu|== j\.meu/.test(context(x, 30)), 'only sala == false and dono != .Ninguem, without checking meu'],
];
const DRIVING_GUARDS = [
  ['povoa', x => swapsTruck(x) || /v\.dono == \.Jogador/.test(context(x, 6))],
  ['acorda', x => /j\.dirige = \.None/.test(x.fn.body) && /dono == \.Policia/.test(x.t)],
  ['chama_policia', x => /v\.dono == \.Jogador/.test(context(x, 9))],
  ['ouve', x => /j\.dirige != \.Some\(c\)/.test(x.t)],
  ['limpa_rua', x => /c\.dono == \.Jogador/.test(context(x, 8))],
  ['esvazia_rua', x => /\|\| j\.carros\[i\]\.dono == \.Jogador \{ i \+= 1 \} else \{ j\.some\(i\) \}/.test(x.t)],
  ['tira_podres', x => /c\.dono == \.Jogador/.test(context(x, 12))],
  ['tira_vivo', x => /j\.carros\[c\]\.longe == 0/.test(context(x, 3))],
  ['troca_dono', x => /if j\.carros\[i\]\.sala \{ return \}/.test(x.fn.body)],
];
{
  const unguarded = [], unknown = [];
  for (const x of someCalls) {
    const g = OWN_GUARDS.find(([n]) => n === x.fn.name);
    if (!g) { unknown.push(`${at(x.f, x.i)} in ${x.fn.name}`); continue; }
    if (!g[1](x)) unguarded.push(`${at(x.f, x.i)} ${x.fn.name}`);
  }
  const becomesPm = linesMatching(/\.pm = true|pm: true|\bc\.pm = /).map(x => at(x.f, x.i));
  const verdict = unknown.length ? 'OPEN' : unguarded.length === 2 && unguarded.every(s => /tira_vivo|troca_dono/.test(s)) ? 'OPEN' : unguarded.length === 0 ? 'PROVED' : 'REFUTED';
  if (unknown.length) console.error('  call to some without a rule:', unknown.join('; '));
  report('SIM03', 'OPEN', verdict, `some(i) never removes index 0 (meu): ${someCalls.length} calls; those of the local game are guarded, ${unguarded.join(' and ')} do not check meu and depend on the Fusca never having sala false and longe > 0 (pm only at ${becomesPm.join(', ')})`);
}
{
  const missing = [];
  for (const x of someCalls) { const g = DRIVING_GUARDS.find(([n]) => n === x.fn.name); if (!g || !g[1](x)) missing.push(`${at(x.f, x.i)} ${x.fn.name}`); }
  report('SIM04', 'PROVED', missing.length ? 'REFUTED' : 'PROVED', `some(i) never gets i == dirige (some does not adjust that case, vida.blood:154): every call excludes dono .Jogador, longe 0 or sala${missing.length ? '; unguarded: ' + missing.join(', ') : ''}`);
}
{
  const ownerWrites = linesMatching(/\.dono = \.(?!Jogador)/).filter(x => x.f !== 'piso.blood' && !/\bvs\[i\]\.dono/.test(x.t));
  const fn = x => functions.find(g => g.f === x.f && g.start <= x.i && x.i < g.end);
  const ACCEPTED = {
    'destroco.blood': x => /j\.dirige = \.None/.test(source[x.f].slice(x.i, x.i + 6).join('\n')),
    'estrago.blood': x => /c\.dono != \.Jogador/.test(source[x.f].slice(x.i - 4, x.i).join('\n')),
    'policia.blood': x => /j\.dirige = \.None/.test(source[x.f].slice(x.i, x.i + 8).join('\n')) || fn(x).name === 'chama_policia' && /v\.dono == \.Jogador/.test(fn(x).body),
    'porta.blood': x => /j\.dirige = \.None/.test(source[x.f][x.i + 1]) || fn(x).name === 'vai_ate' && /\.None => \{\n\s*if j\.embarque\.tem \{ return \}[\s\S]{0,300}j\.vai_ate\(q\)/.test(source['jogo.blood'].join('\n')),
    'povo.blood': x => /v\.dono == \.Jogador/.test(fn(x).body),
    'rede.blood': x => fn(x).name === 'apeia' ? /== \.Amigo/.test(source[x.f][x.i - 1]) : fn(x).name === 'chega_carro' || /\(j\.carros\[i\]\.sala \|\| j\.carros\[i\]\.dono == \.Jogador\) \{ return \}/.test(fn(x).body) || /j\.dirige = \.None/.test(source[x.f].slice(x.i, x.i + 3).join('\n')) || /longe != j\.sala\.am\[k\]\.i \+ 1/.test(fn(x).body),
    'vida.blood': x => /if j\.carros\[i\]\.dono == \.Jogador \{ j\.derruba\(\) \}/.test(source[x.f][x.i - 1]),
    'jogo.blood': x => /dirige = \.None/.test(fn(x).body) || /^\s*o\.dono/.test(x.t) || /v\.dono = \./.test(x.t),
  };
  const rejected = ownerWrites.filter(x => !(ACCEPTED[x.f] && ACCEPTED[x.f](x)));
  report('SIM04b', 'PROVED', rejected.length ? 'REFUTED' : 'PROVED', `dirige == Some(c) implies carros[c].dono == .Jogador: ${ownerWrites.length} writes of another owner checked${rejected.length ? '; no reason: ' + rejected.map(x => at(x.f, x.i)).join(', ') : ''} (only the test hook jogo_encosta, jogo.blood:427, escapes this)`);
}

{
  const uses = linesMatching(/eu\.sobre/).map(x => at(x.f, x.i));
  const ok = uses.length === 1 && uses[0].startsWith('cacamba.blood:');
  const game = source['jogo.blood'];
  const ia = game.findIndex(t => /j\.eu\.anda\(/.test(t)), ib = game.findIndex(t => /j\.fica_junto\(\)/.test(t));
  const walkCondition = /if j\.embarque\.tem \{ j\.embarcando\(dt\) \} else if j\.treinando\(\) \{ [^}]*\} else if !mole \{ j\.eu\.anda/.test(game[ia]);
  const togetherCondition = /if !mole && !j\.embarque\.tem && !j\.treinando\(\) \{ j\.fica_junto\(\) \}/.test(game[ib]);
  const between = game.slice(ia + 1, ib).join('\n');
  const clean = ![...callsIn(between)].some(n => reachesSome.has(n));
  const calledOnce = linesMatching(/fica_junto\(\)/).filter(x => !/fn Jogo\.fica_junto/.test(x.t)).length === 1;
  report('SIM05', 'PROVED', ok && walkCondition && togetherCondition && clean && calledOnce ? 'PROVED' : 'REFUTED', `eu.sobre, which some does not adjust, is only used as an index at ${uses.join(', ')}, by fica_junto, called once (jogo.blood:${ib + 1}) under the same condition as anda (jogo.blood:${ia + 1}) and with no removal between the two`);
}

{
  const q = source['queda.blood'].join('\n');
  const comparesIndex = /c\.solta_t > 0\.0 && c\.solta\.0 == i\)/.test(q);
  const keepsNum = /c\.solta\.1 = j\.carros\[op\.solta\]\.num/.test(q);
  const some = functions.find(fn => fn.name === 'some' && fn.owner === 'Jogo').body;
  const adjusts = /quedas/.test(some);
  const verdict = comparesIndex && !adjusts ? 'REFUTED' : 'PROVED';
  report('SIM06', 'REFUTED', verdict, `Queda.solta.0 is an index into carros (queda.blood:327) and some does not fix it${keepsNum ? "; the vehicle's num is already in solta.1 and is not used in the comparison" : ''}`);
}

{
  const bad = [], seen = [];
  for (const fn of functions) {
    const l = source[fn.f];
    const lengthVars = new Set();
    for (let i = fn.start; i < fn.end; i++) {
      const m = /let (\w+) = j\.carros\.len\(\)/.exec(l[i]); if (m) lengthVars.add(m[1]);
      const lp = /for \w+ in (?:\w+ \+ 1|0)\.\.(j\.carros\.len\(\)|\w+) \{/.exec(l[i]);
      if (!lp || !(lp[1] === 'j.carros.len()' || lengthVars.has(lp[1]))) continue;
      let depth = 0, k = i, body = [];
      for (; k < fn.end; k++) { body.push(l[k]); for (const ch of l[k]) { if (ch === '{') depth++; else if (ch === '}') depth--; } if (depth <= 0 && k > i) break; if (depth <= 0 && /\}\s*$/.test(l[k])) break; }
      const exits = t => /^\s*(?:return|break)\b/.test(t || ''), plainAssignment = t => /^\s*[\w.]+ = [^(){}]*$/.test(t || '');
      const withoutExit = body.filter((t, q) => !(exits(body[q + 1]) || plainAssignment(body[q + 1]) && exits(body[q + 2])));
      const c = [...callsIn(withoutExit.join('\n').replace(/^[^{]*\{/, ''))].filter(n => reachesSome.has(n));
      seen.push(at(fn.f, i));
      if (c.length) bad.push(`${at(fn.f, i)} calls ${c.join(',')}`);
    }
  }
  report('SIM07', 'PROVED', bad.length ? 'REFUTED' : 'PROVED', `(${reachesSome.size} functions reach some) none of the ${seen.length} loops "for i in 0..j.carros.len()" (or a saved n) calls anything that reaches some; whoever removes uses while with the length reread`);
  if (bad.length) console.error('  ' + bad.join('\n  '));
}

{
  const setsRide = linesMatching(/\bcarona = \.Some\(/).filter(x => !/c - 1/.test(x.t));
  const setsDrive = linesMatching(/\bdirige = \.Some\(/).filter(x => !/c - 1/.test(x.t));
  const functionOf = x => functions.find(g => g.f === x.f && g.start <= x.i && x.i < g.end);
  const callers = nome => linesMatching(new RegExp(`j\\.${nome}\\(`)).filter(x => !new RegExp(`fn Jogo\\.${nome}\\b`).test(x.t));
  const game = source['jogo.blood'].join('\n');
  const ok = setsRide.length === 1 && functionOf(setsRide[0]).name === 'embarca'
    && setsDrive.length === 1 && functionOf(setsDrive[0]).name === 'toma'
    && callers('embarca').length === 1 && /if j\.carona != \.None \{\n\s*j\.desce_carona\(\)\n\s*return\n\s*\}\n\s*match j\.dirige \{\n[^\n]*\n\s*\.None => \{\n\s*if j\.embarque\.tem \{ return \}\n[^\n]*\n\s*if a != NAO \{\n\s*j\.embarca\(a, lugar\)/.test(game)
    && callers('toma').every(x => functionOf(x).name === 'embarcando')
    && callers('embarcando').length === 1 && /\.None => if j\.carona == \.None \{[\s\S]{0,1600}if j\.embarque\.tem \{ j\.embarcando\(dt\) \}/.test(game);
  report('SIM14', 'PROVED', ok ? 'PROVED' : 'REFUTED', `dirige and carona are never both Some: carona only in embarca (${setsRide.map(x => at(x.f, x.i))}), with dirige .None and no boarding; dirige only in toma (${setsDrive.map(x => at(x.f, x.i))}), through embarcando, which only runs on foot and without carona`);
}

const wrong = verdicts.filter(v => v.expected !== v.found);
if (wrong.length) { console.error('changed: ' + wrong.map(v => `${v.id} expected ${v.expected}, got ${v.found}`).join('; ')); process.exit(1); }
