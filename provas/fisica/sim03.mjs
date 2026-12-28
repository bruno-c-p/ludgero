// SIM03: tira_vivo e troca_dono (rede.blood) nunca chamam some(0), o Fusca da praça. Prova por indução sobre todas as escritas,
// lida do código-fonte do jogo e da sala. Cada verificação percorre TODOS os lugares que mexem na coisa: um lugar novo muda o veredito.
// Uso: node provas/fisica/sim03.mjs [pasta com os .blood] [sala.js]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PASTA = process.argv[2] || path.resolve(AQUI, '../../blood/jogo');
const SALA = process.argv[3] || path.resolve(AQUI, '../../servidor/src/sala.js');
const arquivos = fs.readdirSync(PASTA).filter(f => f.endsWith('.blood') && !f.endsWith('_tests.blood')).sort();
const fonte = Object.fromEntries(arquivos.map(f => [f, fs.readFileSync(path.join(PASTA, f), 'utf8').split('\n')]));
const sala = fs.readFileSync(SALA, 'utf8');

// a função de cada linha: a última cabeça `fn` acima dela
const CABECA = /^(?:pub |priv )?fn (?:[A-Za-z_]\w*\.)?([A-Za-z_]\w*)\s*[(<]/;
const funcaoDe = (f, i) => { for (let k = i; k >= 0; k--) { const m = CABECA.exec(fonte[f][k]); if (m) return m[1]; } return '?'; };
const linhas = re => arquivos.flatMap(f => fonte[f].flatMap((t, i) => re.test(t) ? [{ f, i, t, fn: funcaoDe(f, i) }] : []));
const corpo = (f, nome) => { const l = fonte[f]; const i = l.findIndex(t => CABECA.exec(t)?.[1] === nome); let fim = i + 1; while (fim < l.length && !CABECA.test(l[fim])) fim++; return l.slice(i, fim).join('\n'); };

const falhas = [];
const confere = (ok, frase) => { if (!ok) falhas.push(frase); };

// 1. Todas as escritas do nid de um veículo. Esperado: estas funções e nenhuma outra.
const ESCRITAS = new Set(['assume', 'chega_carro', 'esvazia_sala', 'ouve', 'limpa_rua', 'chega_vivo', 'conta_rua', 'povoa']);
const nids = [...linhas(/\b(?:c|carros\[[^\]]+\])\.nid\s*=(?!=)/), ...linhas(/Carrinho \{[^}]*\bnid:/)];
for (const e of nids) confere(ESCRITAS.has(e.fn), `escrita nova do nid de veículo em ${e.f}:${e.i + 1} (${e.fn})`);

// 2. Cada escrita só dá 1 << 32 ao Fusca, e o Fusca só recebe 0 ou 1 << 32.
const rede = 'rede.blood';
const assume = corpo(rede, 'assume'), chegaCarro = corpo(rede, 'chega_carro'), chegaVivo = corpo(rede, 'chega_vivo'), contaRua = corpo(rede, 'conta_rua');
confere(/c\.nid = if i == j\.meu \{ 1u64 << 32 \} else if vaga > 0 \{ \(2u64 << 32\) \| vaga\.to_u64\(\) \} else \{ \(j\.sala\.sess << 32\) \| j\.sala\.n \}/.test(assume), 'assume: 1 << 32 só para j.meu');
confere(/if i == NAO && nid == 1u64 << 32 \{ i = j\.meu \}/.test(chegaCarro), 'chega_carro: 1 << 32 vai sempre para j.meu');
confere(!/1u64 << 32/.test(chegaVivo), 'chega_vivo não mapeia 1 << 32 para j.meu');
confere(/if i != NAO && \(j\.carros\[i\]\.sala \|\| j\.carros\[i\]\.dono == \.Jogador\) \{ return \}/.test(chegaVivo), 'chega_vivo pula carro da sala e o que eu dirijo');
// conta_rua: o laço dos carros pula j.meu, e só ele põe nid novo de carro na lista v
confere(/if c\.sala \|\| c\.longe > 0 \|\| i == j\.meu \|\|/.test(contaRua), 'conta_rua pula j.meu');
confere(/c\.nid = if j\.mots\[i\]\.vaga > 0 \{ \(2u64 << 32\)[^\n]*else \{ \(j\.sala\.sess << 32\) \| j\.sala\.n \}/.test(contaRua), 'conta_rua dá nid de vaga (2 << 32) ou da sessão');
// sessão: só nasce em [9, 0xFFFFF8], então (sess << 32) | n nunca é 1 << 32
const sess = linhas(/sala\.sess\s*=(?!=)|\bs\.sess\s*=(?!=)/);
confere(sess.length === 2 && sess.some(e => /j\.sala\.sess = \(sorte\.to_u64\(\) % 0xFFFFF0\) \+ 9/.test(e.t)) && sess.some(e => /s\.sess = j\.sala\.sess/.test(e.t)), `sessão escrita fora de jogo_sala: ${sess.map(e => `${e.f}:${e.i + 1}`).join(', ')}`);
// povoa refaz o Fusca com o mesmo nid; nada mais põe nid em literal de Carrinho
for (const e of linhas(/Carrinho \{[^}]*\bnid:/)) confere(/nid: f\.nid/.test(e.t) && e.fn === 'povoa' && /let f = j\.carros\[j\.meu\]/.test(fonte[e.f].slice(e.i - 3, e.i).join('\n')), `literal de Carrinho com nid em ${e.f}:${e.i + 1}`);
// limpa_rua pula j.meu
confere(/if i == j\.meu \|\| c\.sala/.test(corpo(rede, 'limpa_rua')), 'limpa_rua pula j.meu');

// 3. A vaga do Fusca fica 0, senão chega_carro e chega_vivo achariam o índice 0 pela vaga.
for (const e of linhas(/Motorista \{[^}]*\bvaga\b/)) {
  const nova = /entra_carro\(/.test(e.t), copia = /vaga: j\.mots\[i\]\.vaga/.test(e.t), declara = /pub struct Motorista/.test(e.t);
  confere(nova || copia || declara, `Motorista com vaga fora de entra_carro em ${e.f}:${e.i + 1}`);
}
confere(/j\.mots\.push\(Motorista \{ fixo: 1 \}\)/.test(fonte['jogo.blood'].join('\n')), 'o Fusca nasce com Motorista { fixo: 1 }, vaga 0');
confere(/pub vaga: u32 = 0/.test(fonte['transito.blood'].join('\n')), 'vaga padrão é 0');
const vagaEscrita = linhas(/\.vaga\s*=(?!=)/).filter(e => /mots/.test(e.t));
confere(vagaEscrita.length === 0, `vaga de Motorista escrita direto: ${vagaEscrita.map(e => `${e.f}:${e.i + 1}`).join(', ')}`);

// 4. tira_vivo e troca_dono acham o carro só por carro_da_rede, que não acha nid 0.
const tira = corpo(rede, 'tira_vivo'), troca = corpo(rede, 'troca_dono');
confere(/if nid == 0 \{ return \}/.test(tira) && /let c = j\.carro_da_rede\(nid\)/.test(tira), 'tira_vivo acha o carro por carro_da_rede');
confere(/if nid == 0 \{ return \}/.test(troca) && /let i = j\.carro_da_rede\(nid\)/.test(troca), 'troca_dono acha o carro por carro_da_rede');
confere(/if nid == 0 \{ return NAO \}/.test(corpo(rede, 'carro_da_rede')), 'carro_da_rede não acha nid 0');

// 5. A sala só manda some, r e dono com ids da lista v de algum jogador: vivos nasce só em cidade(), da lista v,
//    e o some de cidade() devolve ao próprio remetente ids da lista v dele.
const sets = sala.match(/this\.vivos\.set\(/g) || [];
const cidade = /\n  cidade\(ws, eu, lista\) \{[\s\S]*?\n  \}\n/.exec(sala)?.[0] || '';
confere(sets.length === 1 && /this\.vivos\.set\(/.test(cidade), 'vivos ganha id fora de cidade()');
confere(/this\.cidade\(ws, eu, m\.v\.slice\(0, 400\)\)/.test(sala), 'cidade() lê a lista v');
const somes = sala.match(/t: 'some'/g) || [], donos = sala.match(/t: 'dono'/g) || [];
confere(somes.length === 3 && donos.length === 1, `some (${somes.length}) ou dono (${donos.length}) mandados de lugar novo`);
confere(/if \(meu\.length\) ws\.send\(JSON\.stringify\(\{ t: 'some', ids: meu \}\)\)/.test(cidade) && /if \(v\) meu\.push\(v\[0\]\)/.test(cidade), 'o some de cidade() só devolve ids da própria lista v');
confere(/const k = this\.vivos\.get\(id\); if \(k\?\.dono === eu\.i\) \{ this\.vivos\.delete\(id\); R\.push/.test(sala), 'r só leva ids de vivos');

const ok = falhas.length === 0;
for (const f of falhas) console.error('  ' + f);
console.log(`${ok ? 'PROVED' : 'OPEN'} SIM03 com jogadores que rodam este código, tira_vivo e troca_dono nunca chamam some(0): o Fusca só tem nid 0 ou 1 << 32, 1 << 32 nunca entra numa lista v, e a sala só manda some, r e dono de ids de lista v`);
// SIM03b: o que fica de fora da prova. povoa refaz o Fusca morto com o nid antigo e sala falso; uma lista v forjada com 1 << 32
// chega por chega_vivo (longe > 0) e depois um some tira o índice 0. Lido, não repetido: precisa de um cliente que não roda este código.
const portaAberta = /nid: f\.nid/.test(fonte['vida.blood'].join('\n')) && !/Carrinho \{[^}]*nid: f\.nid[^}]*sala:/.test(fonte['vida.blood'].join('\n')) && !/1u64 << 32/.test(chegaVivo);
console.log(`${portaAberta ? 'LATENT' : 'OPEN'} SIM03b um cliente forjado que manda 1 << 32 na lista v faz os outros tirarem o Fusca, se o Fusca deles foi refeito por povoa (nid antigo, sala falso)`);
process.exit(ok && portaAberta ? 0 : 1);
