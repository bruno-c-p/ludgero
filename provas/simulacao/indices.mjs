// Índices de veículo guardados através de `Jogo.some` (blood/jogo/vida.blood), lidos direto do código-fonte.
// Cada verificação percorre TODOS os lugares que mexem na coisa, então um lugar novo sem a mesma guarda muda o veredito.
// Uso: node provas/simulacao/indices.mjs [pasta com os .blood]   (padrão: blood/jogo)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PASTA = process.argv[2] || path.resolve(AQUI, '../../blood/jogo');
const arquivos = fs.readdirSync(PASTA).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const fonte = Object.fromEntries(arquivos.map(f => [f, fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')]));

// ---------- funções: nome, arquivo, linhas ----------
const CABECA = /^(?:pub |priv )?fn ([A-Za-z_][\w]*\.)?([A-Za-z_]\w*)\s*[(<]/;
const TOPO = /^(?:pub |priv |linear |@|\/\/\/|const |struct |enum |namespace |fn |test )/;
const funcoes = [];
for (const f of arquivos) {
  const l = fonte[f];
  for (let i = 0; i < l.length; i++) {
    const m = CABECA.exec(l[i]); if (!m) continue;
    let fim = i + 1; while (fim < l.length && !TOPO.test(l[fim])) fim++;
    funcoes.push({ nome: m[2], dono: (m[1] || '').slice(0, -1), f, ini: i, fim, corpo: l.slice(i, fim).join('\n') });
  }
}
// chamada `j.x(` é Jogo.x; chamada solta `x(` é a função livre x. Método de outro valor não recebe o Jogo e não chega a some.
const chamadas = corpo => new Set([
  ...[...corpo.matchAll(/\bj\.([a-z_]\w*)\s*\(/g)].map(m => 'Jogo.' + m[1]),
  ...[...corpo.matchAll(/(?:^|[^\w.])([a-z_]\w*)\s*\(/g)].map(m => m[1]),
]);
const chave = fn => fn.dono ? `${fn.dono}.${fn.nome}` : fn.nome;
// quem chega até `some`, até parar de crescer
const chegaSome = new Set(['Jogo.some']);
for (let mudou = true; mudou;) {
  mudou = false;
  for (const fn of funcoes) {
    if (chegaSome.has(chave(fn))) continue;
    const c = chamadas(fn.corpo.split('\n').slice(1).join('\n'));
    if ([...c].some(n => chegaSome.has(n))) { chegaSome.add(chave(fn)); mudou = true; }
  }
}
const onde = (f, i) => `${f}:${i + 1}`;
const linhas = re => arquivos.flatMap(f => fonte[f].flatMap((t, i) => re.test(t) ? [{ f, i, t }] : []));

const vereditos = [];
const diz = (id, esperado, achado, frase) => { vereditos.push({ id, esperado, achado }); console.log(`${achado} ${id} ${frase}`); };

// ---------- SIM01: carros e mots andam juntas ----------
{
  const muda = linhas(/\b(?:carros|mots)\s*\.\s*(?:push|pop|remove|clear|insert|truncate|sort|sort_by|swap)\b|\b(?:j\.)?(?:carros|mots)\s*=(?!=)|mem\.(?:take|replace)\(mut j\.(?:carros|mots)/);
  const pares = [];
  let ok = true;
  for (let k = 0; k < muda.length; k++) {
    const a = muda[k], b = muda[k + 1];
    const op = t => (/(?:carros|mots)\s*\.\s*(\w+)/.exec(t) || [])[1];
    if (b && a.f === b.f && b.i === a.i + 1 && /carros/.test(a.t) && /mots/.test(b.t) && op(a.t) === op(b.t)) { pares.push(`${onde(a.f, a.i)}+${b.i + 1} ${op(a.t)}`); k++; continue; }
    ok = false; console.error(`  sem par: ${onde(a.f, a.i)} ${a.t.trim()}`);
  }
  // o remove de some: o primeiro falha só com i fora da lista, e aí o segundo nem roda
  const some = funcoes.find(fn => fn.nome === 'some' && fn.dono === 'Jogo');
  const remocao = /try \{ j\.carros\.remove\(i\)\? \} catch \{ _ => return \}\n\s*try \{ j\.mots\.remove\(i\)\? \} catch \{ _ => return \}/.test(some.corpo);
  diz('SIM01', 'PROVED', ok && remocao ? 'PROVED' : 'REFUTED', `carros.len() == mots.len() sempre: ${pares.length} pares de mudança (${pares.join(', ')}) e nada mais mexe nas duas listas`);
}

// ---------- SIM02: meu é sempre 0 ----------
{
  const escreve = linhas(/\bj\.meu\s*(?:=(?!=)|-=|\+=)/);
  const soDecremento = escreve.length === 1 && /if j\.meu > i \{ j\.meu -= 1 \}/.test(escreve[0].t) && escreve[0].f === 'vida.blood';
  const comeca = /\bmeu: 0\b/.test(fonte['jogo.blood'].join('\n'));
  diz('SIM02', 'PROVED', soDecremento && comeca ? 'PROVED' : 'REFUTED', `j.meu começa 0 e a única escrita é "if j.meu > i { j.meu -= 1 }" (${escreve.map(x => onde(x.f, x.i)).join(', ')}), falsa com meu 0: meu é constante 0`);
}

// ---------- SIM03 e SIM04: quem chama some(i), e com que guarda ----------
// Cada chamada é conferida pelo texto da guarda que a protege. Uma chamada nova ou uma guarda a menos muda o veredito.
const chamaSome = linhas(/\bj\.some\(/).map(x => ({ ...x, fn: funcoes.find(fn => fn.f === x.f && fn.ini <= x.i && x.i < fn.fim) }));
const contexto = (x, antes) => fonte[x.f].slice(Math.max(x.fn.ini, x.i - antes), x.i + 1).join('\n');
// a troca de caminhão do trânsito (povoa) só passa por carro do trânsito que é caminhão: nem o Fusca nem o carro de quem dirige
const trocaCaminhao = x => /if v\.dono != \.Transito \|\| !FROTA\[v\.tipo\]\.caminhao \|\| [^\n]*\{ continue \}\n\s*j\.some\(k\)$/.test(contexto(x, 1));
// meu (índice 0, o Fusca da praça): por que cada chamada não o tira
const GUARDA_MEU = [
  ['povoa', x => trocaCaminhao(x) || /i == j\.meu \|\|/.test(contexto(x, 6)), 'fora é falso com i == meu (vida.blood:212)'],
  ['acorda', x => /j\.carros\[i\]\.dono == \.Policia/.test(x.t), 'só viatura (.Policia); o Fusca nasce sem pm e só viatura vira .Policia'],
  ['chama_policia', x => /!v\.pm \|\|/.test(contexto(x, 9)), 'pula quem não é pm; o Fusca nunca é pm'],
  ['ouve', x => /c != j\.meu/.test(x.t), 'guarda c != j.meu'],
  ['limpa_rua', x => /i == j\.meu \|\|/.test(contexto(x, 8)), 'guarda i == j.meu'],
  ['tira_podres', x => /i == j\.meu/.test(contexto(x, 12)), 'guarda i == j.meu'],
  ['tira_vivo', x => /c != j\.meu|== j\.meu/.test(contexto(x, 4)), 'só sala == false e longe > 0, sem olhar meu'],
  ['troca_dono', x => /!= j\.meu|== j\.meu/.test(contexto(x, 30)), 'só sala == false e dono != .Ninguem, sem olhar meu'],
];
// dirige: o carro de quem dirige tem dono .Jogador (SIM04b) e longe 0 (rede.blood:304); cada chamada exclui um dos dois
const GUARDA_DIRIGE = [
  ['povoa', x => trocaCaminhao(x) || /v\.dono == \.Jogador/.test(contexto(x, 6))],
  ['acorda', x => /j\.dirige = \.None/.test(x.fn.corpo) && /dono == \.Policia/.test(x.t)],
  ['chama_policia', x => /v\.dono == \.Jogador/.test(contexto(x, 9))],
  ['ouve', x => /j\.dirige != \.Some\(c\)/.test(x.t)],
  ['limpa_rua', x => /c\.dono == \.Jogador/.test(contexto(x, 8))],
  ['tira_podres', x => /c\.dono == \.Jogador/.test(contexto(x, 12))],
  ['tira_vivo', x => /j\.carros\[c\]\.longe == 0/.test(contexto(x, 3))],
  ['troca_dono', x => /if j\.carros\[i\]\.sala \{ return \}/.test(x.fn.corpo)],
];
{
  const semGuarda = [], desconhecidas = [];
  for (const x of chamaSome) {
    const g = GUARDA_MEU.find(([n]) => n === x.fn.nome);
    if (!g) { desconhecidas.push(`${onde(x.f, x.i)} em ${x.fn.nome}`); continue; }
    if (!g[1](x)) semGuarda.push(`${onde(x.f, x.i)} ${x.fn.nome}`);
  }
  // quem pode virar pm ou .Policia: só veículo novo, ou viatura que já era pm
  const viraPm = linhas(/\.pm = true|pm: true|\bc\.pm = /).map(x => onde(x.f, x.i));
  const veredito = desconhecidas.length ? 'OPEN' : semGuarda.length === 2 && semGuarda.every(s => /tira_vivo|troca_dono/.test(s)) ? 'OPEN' : semGuarda.length === 0 ? 'PROVED' : 'REFUTED';
  if (desconhecidas.length) console.error('  chamada de some sem regra:', desconhecidas.join('; '));
  diz('SIM03', 'OPEN', veredito, `some(i) nunca tira o índice 0 (meu): ${chamaSome.length} chamadas; as do jogo local têm guarda, ${semGuarda.join(' e ')} não olham meu e dependem do Fusca nunca estar com sala falso e longe > 0 (pm só em ${viraPm.join(', ')})`);
}
{
  const falta = [];
  for (const x of chamaSome) { const g = GUARDA_DIRIGE.find(([n]) => n === x.fn.nome); if (!g || !g[1](x)) falta.push(`${onde(x.f, x.i)} ${x.fn.nome}`); }
  diz('SIM04', 'PROVED', falta.length ? 'REFUTED' : 'PROVED', `some(i) nunca recebe i == dirige (some não ajusta esse caso, vida.blood:154): toda chamada exclui dono .Jogador, longe 0 ou sala${falta.length ? '; sem guarda: ' + falta.join(', ') : ''}`);
}
// dirige ⇒ dono == .Jogador: toda escrita de dono que não é .Jogador acontece num carro que não é o dirigido ou junto de dirige = .None
{
  const escritas = linhas(/\.dono = \.(?!Jogador)/).filter(x => x.f !== 'piso.blood' && !/\bvs\[i\]\.dono/.test(x.t));
  const fn = x => funcoes.find(g => g.f === x.f && g.ini <= x.i && x.i < g.fim);
  const ACEITA = {
    'destroco.blood': x => /j\.dirige = \.None/.test(fonte[x.f].slice(x.i, x.i + 6).join('\n')),
    'estrago.blood': x => /c\.dono != \.Jogador/.test(fonte[x.f].slice(x.i - 4, x.i).join('\n')),
    'policia.blood': x => /j\.dirige = \.None/.test(fonte[x.f].slice(x.i, x.i + 8).join('\n')) || fn(x).nome === 'chama_policia' && /v\.dono == \.Jogador/.test(fn(x).corpo),
    // vai_ate só é chamado no ramo .None de `match j.dirige` (jogo.blood, tecla ENTRA)
    'porta.blood': x => /j\.dirige = \.None/.test(fonte[x.f][x.i + 1]) || fn(x).nome === 'vai_ate' && /\.None => \{\n\s*if j\.embarque\.tem \{ return \}[\s\S]{0,300}j\.vai_ate\(q\)/.test(fonte['jogo.blood'].join('\n')),
    'povo.blood': x => /v\.dono == \.Jogador/.test(fn(x).corpo),
    'rede.blood': x => fn(x).nome === 'apeia' ? /== \.Amigo/.test(fonte[x.f][x.i - 1]) : fn(x).nome === 'chega_carro' || /\(j\.carros\[i\]\.sala \|\| j\.carros\[i\]\.dono == \.Jogador\) \{ return \}/.test(fn(x).corpo) || /j\.dirige = \.None/.test(fonte[x.f].slice(x.i, x.i + 3).join('\n')) || /longe != j\.sala\.am\[k\]\.i \+ 1/.test(fn(x).corpo),
    'vida.blood': x => /if j\.carros\[i\]\.dono == \.Jogador \{ j\.derruba\(\) \}/.test(fonte[x.f][x.i - 1]),
    'jogo.blood': x => /dirige = \.None/.test(fn(x).corpo) || /^\s*o\.dono/.test(x.t) || /v\.dono = \./.test(x.t),
  };
  const fora = escritas.filter(x => !(ACEITA[x.f] && ACEITA[x.f](x)));
  diz('SIM04b', 'PROVED', fora.length ? 'REFUTED' : 'PROVED', `dirige == Some(c) implica carros[c].dono == .Jogador: ${escritas.length} escritas de outro dono conferidas${fora.length ? '; sem razão: ' + fora.map(x => onde(x.f, x.i)).join(', ') : ''} (só o gancho de teste jogo_encosta, jogo.blood:427, foge disso)`);
}

// ---------- SIM05: eu.sobre só vira índice logo depois de Pessoa.anda recalcular ----------
{
  const usos = linhas(/eu\.sobre/).map(x => onde(x.f, x.i));
  const ok = usos.length === 1 && usos[0] === 'cacamba.blood:134';
  const jogo = fonte['jogo.blood'];
  const ia = jogo.findIndex(t => /j\.eu\.anda\(/.test(t)), ib = jogo.findIndex(t => /j\.fica_junto\(\)/.test(t));
  const condAnda = /if j\.embarque\.tem \{ j\.embarcando\(dt\) \} else if j\.treinando\(\) \{ [^}]*\} else if !mole \{ j\.eu\.anda/.test(jogo[ia]);
  const condJunto = /if !mole && !j\.embarque\.tem && !j\.treinando\(\) \{ j\.fica_junto\(\) \}/.test(jogo[ib]);
  // entre as duas linhas, nada que chegue a some
  const meio = jogo.slice(ia + 1, ib).join('\n');
  const limpo = ![...chamadas(meio)].some(n => chegaSome.has(n));
  const chamaJunto = linhas(/fica_junto\(\)/).filter(x => !/fn Jogo\.fica_junto/.test(x.t)).length === 1;
  diz('SIM05', 'PROVED', ok && condAnda && condJunto && limpo && chamaJunto ? 'PROVED' : 'REFUTED', `eu.sobre, que some não ajusta, só é usado como índice em ${usos.join(', ')}, por fica_junto, chamado uma vez (jogo.blood:${ib + 1}) com a mesma condição de anda (jogo.blood:${ia + 1}) e sem remoção entre os dois`);
}

// ---------- SIM06: o corpo que caiu de um veículo guarda o índice dele ----------
{
  const q = fonte['queda.blood'].join('\n');
  const comparaIndice = /c\.solta_t > 0\.0 && c\.solta\.0 == i\)/.test(q);
  const guardaNum = /c\.solta\.1 = j\.carros\[op\.solta\]\.num/.test(q);
  const some = funcoes.find(fn => fn.nome === 'some' && fn.dono === 'Jogo').corpo;
  const ajusta = /quedas/.test(some);
  const veredito = comparaIndice && !ajusta ? 'REFUTED' : 'PROVED';
  diz('SIM06', 'REFUTED', veredito, `Queda.solta.0 é índice de carros (queda.blood:327) e some não o acerta${guardaNum ? '; o num do veículo já fica em solta.1 e não é usado na comparação' : ''}`);
}

// ---------- SIM07: laço que guarda o tamanho de carros não chama nada que tire veículo ----------
{
  const ruins = [], vistos = [];
  for (const fn of funcoes) {
    const l = fonte[fn.f];
    const nVem = new Set();
    for (let i = fn.ini; i < fn.fim; i++) {
      const m = /let (\w+) = j\.carros\.len\(\)/.exec(l[i]); if (m) nVem.add(m[1]);
      const lp = /for \w+ in (?:\w+ \+ 1|0)\.\.(j\.carros\.len\(\)|\w+) \{/.exec(l[i]);
      if (!lp || !(lp[1] === 'j.carros.len()' || nVem.has(lp[1]))) continue;
      // corpo do laço por contagem de chaves
      let prof = 0, k = i, corpo = [];
      for (; k < fn.fim; k++) { corpo.push(l[k]); for (const ch of l[k]) { if (ch === '{') prof++; else if (ch === '}') prof--; } if (prof <= 0 && k > i) break; if (prof <= 0 && /\}\s*$/.test(l[k])) break; }
      // uma remoção seguida de return ou break, com no máximo uma conta simples no meio, sai do laço antes de usar o tamanho velho
      const sai = t => /^\s*(?:return|break)\b/.test(t || ''), conta = t => /^\s*[\w.]+ = [^(){}]*$/.test(t || '');
      const semSaida = corpo.filter((t, q) => !(sai(corpo[q + 1]) || conta(corpo[q + 1]) && sai(corpo[q + 2])));
      const c = [...chamadas(semSaida.join('\n').replace(/^[^{]*\{/, ''))].filter(n => chegaSome.has(n));
      vistos.push(onde(fn.f, i));
      if (c.length) ruins.push(`${onde(fn.f, i)} chama ${c.join(',')}`);
    }
  }
  diz('SIM07', 'PROVED', ruins.length ? 'REFUTED' : 'PROVED', `(${chegaSome.size} funções chegam a some) nenhum dos ${vistos.length} laços "for i in 0..j.carros.len()" (ou n guardado) chama algo que chegue a some; quem tira usa while com o tamanho relido`);
  if (ruins.length) console.error('  ' + ruins.join('\n  '));
}

// ---------- SIM14: dirige e carona nunca valem juntas ----------
// carona só vira Some em embarca, chamada no ramo .None de `match j.dirige` depois de sair se já havia carona;
// dirige só vira Some em toma, chamada só por embarcando, que só roda no ramo .None de dirige com carona .None (jogo.blood, mexe)
{
  const poeCarona = linhas(/\bcarona = \.Some\(/).filter(x => !/c - 1/.test(x.t));
  const poeDirige = linhas(/\bdirige = \.Some\(/).filter(x => !/c - 1/.test(x.t));
  const fnDe = x => funcoes.find(g => g.f === x.f && g.ini <= x.i && x.i < g.fim);
  const chamadores = nome => linhas(new RegExp(`j\\.${nome}\\(`)).filter(x => !new RegExp(`fn Jogo\\.${nome}\\b`).test(x.t));
  const jogo = fonte['jogo.blood'].join('\n');
  const ok = poeCarona.length === 1 && fnDe(poeCarona[0]).nome === 'embarca'
    && poeDirige.length === 1 && fnDe(poeDirige[0]).nome === 'toma'
    && chamadores('embarca').length === 1 && /if j\.carona != \.None \{\n\s*j\.desce_carona\(\)\n\s*return\n\s*\}\n\s*match j\.dirige \{\n[^\n]*\n\s*\.None => \{\n\s*if j\.embarque\.tem \{ return \}\n[^\n]*\n\s*if a != NAO \{\n\s*j\.embarca\(a, lugar\)/.test(jogo)
    && chamadores('toma').every(x => fnDe(x).nome === 'embarcando')
    && chamadores('embarcando').length === 1 && /\.None => if j\.carona == \.None \{[\s\S]{0,1600}if j\.embarque\.tem \{ j\.embarcando\(dt\) \}/.test(jogo);
  diz('SIM14', 'PROVED', ok ? 'PROVED' : 'REFUTED', `dirige e carona nunca são Some juntas: carona só em embarca (${poeCarona.map(x => onde(x.f, x.i))}), com dirige .None e sem embarque; dirige só em toma (${poeDirige.map(x => onde(x.f, x.i))}), por embarcando, que só roda a pé e sem carona`);
}

const errados = vereditos.filter(v => v.esperado !== v.achado);
if (errados.length) { console.error('mudou: ' + errados.map(v => `${v.id} esperado ${v.esperado}, deu ${v.achado}`).join('; ')); process.exit(1); }
