// Tabelas que o jogo (Blood), a página e a sala precisam ter iguais: nomes de veículo, poses, PROTO, corpos e código da sala.
// Domínio finito: cada caso é conferido, então o que passa é PROVADO. Uso: node provas/protocolo/tabelas.mjs
import { le, mod, fecha, RAIZ } from './_sala.mjs';

const frota = le('blood/jogo/frota.blood'), rede = le('blood/jogo/rede.blood'), salaJs = le('game/blood/sala.js'), servidor = le('servidor/src/sala.js');
const lista = (s, re) => JSON.parse('[' + s.match(re)[1].replace(/'/g, '"') + ']');
const NOMES = lista(frota, /pub const NOMES: \[str; \d+\] = \[([^\]]*)\]/);
const BICIS = +frota.match(/pub const BICIS: u64 = (\d+)/)[1];
const { FROTA } = await import(RAIZ + 'game/js/frota/catalogo.js');
const L = [];
const poe = (id, ok, esperado, frase) => L.push({ id, veredito: ok ? 'PROVED' : 'REFUTED', esperado, frase });

// T1: todo nome que rede.blood escreve (NOMES abaixo de BICIS, "bici" e "pm", linhas 1094 e 1658) a sala aceita. Pergunta à leCarro de verdade.
const escritos = [...NOMES.slice(0, BICIS), 'bici', 'pm'];
const carro = t => ['s9-1', t, 0, 0, 0, ...Array(16).fill(0)];
const recusados = escritos.filter(t => !mod.leCarro(carro(t)) || !mod.leVivo(['s9-1', t, ...Array(16).fill(0)]));
poe('T1', recusados.length === 0, 'PROVED', `a sala aceita os ${escritos.length} nomes de veículo que o jogo escreve${recusados.length ? `; recusa ${recusados.join(', ')}` : ''}`);

// T2: nenhum nome de veículo é "p" ou "v": a sala decide carro primeiro (TIPOS), o jogo decide "v" e "p" primeiro (rede.blood 796 e 812).
const ambiguo = [...Object.keys(FROTA), ...escritos].filter(t => t === 'p' || t === 'v');
poe('T2', ambiguo.length === 0, 'PROVED', 'nenhum veículo se chama "p" nem "v", então sala e jogo classificam cada vivo do mesmo jeito');

// T3: os nomes do Blood, até BICIS, estão na mesma ordem do catálogo da página (o número do modelo viaja como índice, rede.blood 1442 e 331).
const chaves = Object.keys(FROTA), fora = NOMES.slice(0, BICIS).map((n, i) => n === chaves[i] ? null : `${i}:${n}/${chaves[i]}`).filter(Boolean);
poe('T3', fora.length === 0 && chaves.length === BICIS, 'PROVED', `NOMES[0..${BICIS}) de frota.blood é igual, em ordem, às ${chaves.length} chaves de FROTA em catalogo.js${fora.length ? `; difere em ${fora.slice(0, 3)}` : ''}`);

// T4: poses. rede.blood escreve POSES[pose] (1626) e a sala recusa a pessoa inteira com pose desconhecida (sala.js 23), e com ela o estado.
const POSES = lista(rede, /const POSES: \[str; \d+\] = \[([^\]]*)\]/);
const POSES_SALA = JSON.parse(servidor.match(/const POSES = new Set\((\[[^\]]*\])\)/)[1].replace(/'/g, '"'));
const pessoa = pose => [0, 0, 0, 0, pose, 0, 0, 0, 0, 0];
const semPose = POSES.filter(p => !mod.lePessoa(pessoa(p)));
poe('T4', semPose.length === 0 && POSES.length === POSES_SALA.length && POSES_SALA.every(p => POSES.includes(p)), 'PROVED', `as ${POSES.length} poses do jogo e da sala são as mesmas`);

// T5: PROTO da página igual ao da sala.
const protoPagina = +salaJs.match(/const PROTO = (\d+)/)[1];
poe('T5', protoPagina === mod.PROTO, 'PROVED', `PROTO da página (${protoPagina}) igual ao da sala (${mod.PROTO})`);

// T6: corpo. A página oferece PESSOAS, a sala corta em [0, 14], o jogo corta em CORPOS - 1 (rede.blood 412 e 449).
const PESSOAS = JSON.parse(salaJs.match(/PESSOAS = (\[[^\]]*\])/)[1]);
const CORPOS = +le('blood/jogo/gente.blood').match(/pub const CORPOS: u64 = (\d+)/)[1];
const corte = a => Math.max(0, Math.min(14, a | 0)); // a conta de sala.js 118, conferida abaixo contra a sala de verdade
const { novaSala } = await import('./_sala.mjs');
const cortados = PESSOAS.filter(a => { const s = novaSala(), w = s.entra({ a }); const o = w.msgs.find(m => m.t === 'ola'); const w2 = s.entra({ a: 0 }); const g = w2.msgs.find(m => m.t === 'ola').g[0]; return !o || g.a !== a || corte(a) !== a || a >= CORPOS; });
poe('T6', cortados.length === 0, 'PROVED', `os ${PESSOAS.length} corpos da página passam pela sala e cabem em CORPOS = ${CORPOS}`);

// T7: código da sala. Todo código que a página aceita casa com a rota do servidor (index.js).
const idx = le('servidor/src/index.js'), reSrv = new RegExp('^' + idx.match(/\^\\\/sala\\\/\((\[[^)]*)\)\$/)[1] + '$');
const reCli = new RegExp(salaJs.match(/return \/(\^\[[^/]*\$)\/\.test/)[1]);
const sorteados = lista(salaJs, /const NOMES = \[([^\]]*)\]/).flatMap(n => [1000, 9999].map(k => `${n}-${k}`));
// as duas são uma classe de letras repetida: basta a mesma classe e o intervalo da página dentro do do servidor
const partes = re => re.source.match(/^\^(\[[^\]]*\])\{(\d+),(\d+)\}\$$/).slice(1);
const [cc, ca, cb] = partes(reCli), [sc, sa, sb] = partes(reSrv);
const dentro = cc === sc && +sa <= +ca && +cb <= +sb;
poe('T7', dentro && sorteados.every(s => reCli.test(s)), 'PROVED', `a página aceita ${cc}{${ca},${cb}} e o servidor ${sc}{${sa},${sb}}: todo código da página, e todo sorteado, abre a sala`);

fecha(L);
