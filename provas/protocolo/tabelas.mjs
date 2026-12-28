import { le, mod, fecha, RAIZ } from './_sala.mjs';

const frota = le('blood/jogo/frota.blood'), rede = le('blood/jogo/rede.blood'), salaJs = le('game/blood/sala.js'), servidor = le('servidor/src/sala.js');
const lista = (s, re) => JSON.parse('[' + s.match(re)[1].replace(/'/g, '"') + ']');
const NOMES = lista(frota, /pub const NOMES: \[str; \d+\] = \[([^\]]*)\]/);
const BICIS = +frota.match(/pub const BICIS: u64 = (\d+)/)[1];
const { FROTA } = await import(RAIZ + 'game/js/frota/catalogo.js');
const L = [];
const poe = (id, ok, esperado, frase) => L.push({ id, veredito: ok ? 'PROVED' : 'REFUTED', esperado, frase });

const escritos = [...NOMES.slice(0, BICIS), 'bici', 'pm'];
const carro = t => ['s9-1', t, 0, 0, 0, ...Array(16).fill(0)];
const recusados = escritos.filter(t => !mod.leCarro(carro(t)) || !mod.leVivo(['s9-1', t, ...Array(16).fill(0)]));
poe('T1', recusados.length === 0, 'PROVED', `a sala aceita os ${escritos.length} nomes de veículo que o jogo escreve${recusados.length ? `; recusa ${recusados.join(', ')}` : ''}`);

const ambiguo = [...Object.keys(FROTA), ...escritos].filter(t => t === 'p' || t === 'v');
poe('T2', ambiguo.length === 0, 'PROVED', 'nenhum veículo se chama "p" nem "v", então sala e jogo classificam cada vivo do mesmo jeito');

const chaves = Object.keys(FROTA), fora = NOMES.slice(0, BICIS).map((n, i) => n === chaves[i] ? null : `${i}:${n}/${chaves[i]}`).filter(Boolean);
poe('T3', fora.length === 0 && chaves.length === BICIS, 'PROVED', `NOMES[0..${BICIS}) de frota.blood é igual, em ordem, às ${chaves.length} chaves de FROTA em catalogo.js${fora.length ? `; difere em ${fora.slice(0, 3)}` : ''}`);

const POSES = lista(rede, /const POSES: \[str; \d+\] = \[([^\]]*)\]/);
const POSES_SALA = JSON.parse(servidor.match(/const POSES = new Set\((\[[^\]]*\])\)/)[1].replace(/'/g, '"'));
const pessoa = pose => [0, 0, 0, 0, pose, 0, 0, 0, 0, 0];
const semPose = POSES.filter(p => !mod.lePessoa(pessoa(p)));
poe('T4', semPose.length === 0 && POSES.length === POSES_SALA.length && POSES_SALA.every(p => POSES.includes(p)), 'PROVED', `as ${POSES.length} poses do jogo e da sala são as mesmas`);

const protoPagina = /^import \{ PROTO \} from '\.\.\/js\/proto\.js'/m.test(salaJs) ? +le('game/js/proto.js').match(/PROTO = (\d+)/)[1] : NaN;
poe('T5', protoPagina === mod.PROTO, 'PROVED', `PROTO da página (${protoPagina}) igual ao da sala (${mod.PROTO})`);

const PESSOAS = JSON.parse(salaJs.match(/PESSOAS = (\[[^\]]*\])/)[1]);
const CORPOS = +le('blood/jogo/gente.blood').match(/pub const CORPOS: u64 = (\d+)/)[1];
const corte = a => Math.max(0, Math.min(14, a | 0));
const { novaSala } = await import('./_sala.mjs');
const cortados = PESSOAS.filter(a => { const s = novaSala(), w = s.entra({ a }); const o = w.msgs.find(m => m.t === 'ola'); const w2 = s.entra({ a: 0 }); const g = w2.msgs.find(m => m.t === 'ola').g[0]; return !o || g.a !== a || corte(a) !== a || a >= CORPOS; });
poe('T6', cortados.length === 0, 'PROVED', `os ${PESSOAS.length} corpos da página passam pela sala e cabem em CORPOS = ${CORPOS}`);

const idx = le('servidor/src/index.js'), reSrv = new RegExp('^' + idx.match(/\^\\\/sala\\\/\((\[[^)]*)\)\$/)[1] + '$');
const reCli = new RegExp(salaJs.match(/return \/(\^\[[^/]*\$)\/\.test/)[1]);
const sorteados = lista(salaJs, /const NOMES = \[([^\]]*)\]/).flatMap(n => [1000, 9999].map(k => `${n}-${k}`));
const partes = re => re.source.match(/^\^(\[[^\]]*\])\{(\d+),(\d+)\}\$$/).slice(1);
const [cc, ca, cb] = partes(reCli), [sc, sa, sb] = partes(reSrv);
const dentro = cc === sc && +sa <= +ca && +cb <= +sb;
poe('T7', dentro && sorteados.every(s => reCli.test(s)), 'PROVED', `a página aceita ${cc}{${ca},${cb}} e o servidor ${sc}{${sa},${sb}}: todo código da página, e todo sorteado, abre a sala`);

fecha(L);
