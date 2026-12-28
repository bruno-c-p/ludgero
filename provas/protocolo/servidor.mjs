// O que o jogo escreve contra o que a sala de verdade aceita: formatos, faixas e cortes. As faixas do jogo saem das linhas de Blood
// citadas; o corte é sempre o da sala.js rodando. Uso: node provas/protocolo/servidor.mjs
import { le, mod, novaSala, fecha } from './_sala.mjs';

const rede = le('blood/jogo/rede.blood'), mundo = le('blood/jogo/mundo.blood'), frota = le('blood/jogo/frota.blood'), servidor = le('servidor/src/sala.js');
const L = [];
const poe = (id, veredito, esperado, frase) => L.push({ id, veredito, esperado, frase });
const pr = ok => ok ? 'PROVED' : 'REFUTED';
const cst = (s, re) => { const m = s.match(re); if (!m) throw new Error('sumiu: ' + re); return m; };

// Bordas do mapa (mundo.blood), o maior nid e o maior número de jogador
const X0 = +cst(mundo, /pub const X0: f32 = (-?[\d.]+)/)[1], Z0 = +cst(mundo, /pub const Z0: f32 = (-?[\d.]+)/)[1];
const LX = +cst(mundo, /pub const LADO_X: f32 = ([\d.]+)/)[1], LZ = +cst(mundo, /pub const LADO_Z: f32 = ([\d.]+)/)[1];
const [, mod24, soma] = cst(rede, /j\.sala\.sess = \(sorte\.to_u64\(\) % (0x[0-9A-F]+)\) \+ (\d+)/);
const SESS_MAX = Number(mod24) - 1 + +soma, SESS_MIN = +soma; // o resto vai até mod24 - 1
const nidMaior = `s${SESS_MAX}-${2 ** 32 - 1}`;

// S1: nomes. Todo nid que poe_nid (rede.blood 113) escreve passa por idCarro da sala; o mais comprido tem 20 letras.
const nids = ['f-0', 'v-1', `v-${2 ** 32 - 1}`, 'p-38', `c-${(1023 << 14 | 1023 << 4 | 15)}`, `s${SESS_MIN}-0`, nidMaior];
const recusa = nids.filter(id => !mod.leCarro([id, 'gol', 0, 0, 0, ...Array(16).fill(0)]));
poe('S1', pr(recusa.length === 0 && SESS_MIN > 4), 'PROVED', `todo nid do jogo cabe na gramática da sala (o maior, ${nidMaior}, tem ${nidMaior.length} de 24 letras) e sess >= ${SESS_MIN} não colide com f-, v-, p-, c-`);

// S2: pessoa. rede.blood 1624-1638 escreve 10 ou 15 itens. Lugar vai até cabem - 1 (jogo.blood 865); marcas da mão (treino.blood 356) até 4095.
const CABEM = Math.max(...[...frota.matchAll(/cabem: (\d+)/g)].map(m => +m[1]));
const maoMax = (8 + 1) << 2 | 63 << 6 | 3; // estação até ESTACOES (8) + 1 em 4 bits, forma em [-1, 1] dá 1..63 em 6 bits, arma e soco
const cantos = [[X0, Z0], [X0 + LX, Z0 + LZ]];
const ruins = [];
for (const [x, z] of cantos) for (let lugar = 0; lugar < CABEM; lugar++) for (const sobre of [false, true]) {
  const p = [x, 900, z, -3.142, 'sit', 0, -1.2, maoMax, nidMaior, lugar, ...(sobre ? [nidMaior, x, 3, z, 3.142] : [])];
  const r = mod.lePessoa(p);
  if (!r || JSON.stringify(r) !== JSON.stringify(p)) ruins.push(p);
}
poe('S2', pr(ruins.length === 0), 'PROVED', `a pessoa do jogo nos cantos do mapa, em cada lugar até ${CABEM - 1}, com marcas ${maoMax}, passa pela sala sem corte`);

// S3: vivos. Carro (conta_rua 1093-1099), pessoa (1148-1151) e vaca (1185-1188), com o extra mais comprido que o jogo escreve.
const u = 2 ** 32 - 1, n12 = Array(12).fill(-4296.99), n3 = [9, -9, 9];
const vivos = [
  [nidMaior, 'hilux', ...n12, 127, ...n3, { c: 0xffffff, g: u, d: 4, f: 1, ka: u, kb: u, l: u }],
  [nidMaior, 'p', X0, 900, Z0, 3.14, 4.99, 7.5, { r: u, k: 1, f: 1 }],
  ['c-16777215', 'v', X0, 900, Z0, 3.14, 2, 9, { k: 1 }],
];
const vRecusa = vivos.filter(v => { const r = mod.leVivo(v); return !r || JSON.stringify(r) !== JSON.stringify(v); });
poe('S3', pr(vRecusa.length === 0), 'PROVED', 'carro, pessoa e vaca da rua, com o extra mais comprido, passam inteiros por leVivo');

// S4: carro de jogador. rede.blood 1657-1665: 21, 24 ou 25 itens; marcas até 31 + 2*100*32 (marcas_de, 1451).
const marcasMax = 31 + 200 * 32;
const formas = [[], [0, u, u], [0, 0, 0, u], [0, u, u, u]].map(k => [nidMaior, 'cg160', 0xffffff, 1, 1, ...n12, marcasMax, ...n3, ...k]);
const fRecusa = formas.filter(c => { const r = mod.leCarro(c); return !r || r[17] !== marcasMax || r[5] !== n12[0] || r.length !== c.length; });
poe('S4', pr(fRecusa.length === 0), 'PROVED', `as quatro formas do carro do jogador passam por leCarro, marcas ${marcasMax} e posição sem corte`);

// Eventos: a sala corta cada um; as faixas do jogo vêm das linhas citadas.
const s = novaSala(), a = s.entra(), b = s.entra();
const repassa = (de, para, m, t) => { para.tira(); s.diz(de, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev: [m] }); return para.tira().find(x => x.t === t); };
s.diz(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-1', 'gol', 0, 0, 0, ...Array(16).fill(0)]] });

// S5: 'h' soco e tiro em amigo. policia.blood 169: 34 + forma * 26 com forma <= 1, x e z 2.5; policia.blood 323: 55 e 3. Corte: 60 e 6.
const socoMax = 34 + 1 * 26;
const h = repassa(b, a, { t: 'h', a: 1, d: socoMax, x: 3, z: -3 }, 'h');
poe('S5', pr(h && h.d === socoMax && h.x === 3 && h.z === -3), 'PROVED', `soco (até ${socoMax}) e tiro (55) em amigo passam pelo corte de 60 e 6 sem mudar`);

// S6: 'd' tiro na lata. fura_em recebe 0.07 (jogo.blood 363), TIRO_NA_LATA e 0.035 (policia.blood 311, 580). Corte: 0.2.
const TIRO = +cst(le('blood/jogo/alvo.blood'), /const TIRO_NA_LATA: f32 = ([\d.]+)/)[1];
const dd = [0.07, TIRO, 0.035].map(d => repassa(b, a, { t: 'd', id: 's9-1', d }, 'd')?.d);
poe('S6', pr(dd.join() === [0.07, TIRO, 0.035].join()), 'PROVED', `os três estragos de tiro (${dd.join(', ')}) ficam abaixo do corte de 0.2`);

// S7: 'bt' batida. O jogo manda f = vn de trombada (fisica.blood 520), a velocidade de aproximação, sem teto; a sala corta em 60.
const bt = (() => { a.tira(); s.diz(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev: [{ t: 'bt', id: 's9-1', j: [1, 1, 0, 0, 100] }] }); return a.tira().find(x => x.t === 'bt'); })();
const vMax = Math.max(...[...frota.matchAll(/Ficha \{ v: ([\d.]+)/g)].map(m => +m[1]));
poe('S7', bt && bt.j[4] < 100 ? 'REFUTED' : 'PROVED', 'REFUTED', `a sala corta a força da batida em ${bt?.j[4]}, mas dois carros de frente (v até ${vMax} m/s cada) chegam a ${2 * vMax}; prova_protocolo_tests.blood mostra vn > 60 na trombada de verdade`);

// S8: 'pf' ferido de outro. Corte d <= 100, x e z <= 30. Maior d do jogo: 90 (estrago.blood 51); vida máxima 90 (rede.blood 829), então o corte não muda quem cai.
const pf = (() => { s.diz(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], v: [['s9-7', 'p', 0, 0, 0, 0, 0, 0, { r: 1, k: 0 }]] }); return repassa(b, a, { t: 'pf', id: 's9-7', d: 90, x: 9, z: -9 }, 'pf'); })();
poe('S8', pr(pf && pf.d === 90 && pf.x === 9), 'PROVED', "'pf' com o maior estrago fixo (90) e o empurrão da explosão (9) passa sem corte");

// S9: hora. rede.blood 1511 escreve j.hora com 3 casas: 23.9996 vira "24"; a sala aceita 24 (sala.js 105) e o jogo limita a 23.999 (rede.blood 680).
const m24 = repassa(b, a, { t: 'm', h: 24, c: 1 }, 'm');
poe('S9', pr(m24 && m24.h === 24), 'PROVED', 'a hora arredondada para 24 ainda passa pela sala');

// S10: até 40 acontecimentos por aviso (sala.js 89). O jogo limita por bytes (ev.len() > 4000, rede.blood 1327), não por conta.
const menor = '{"t":"k","por":0}'.length; // o menor que o jogo escreve (rede.blood 1524)
const cabe = Math.floor(4000 / (menor + 1)) + 1;
a.tira(); const ev = Array.from({ length: 41 }, () => ({ t: 's', p: [0, 0, 0, 0, 0, 0] }));
s.diz(b, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], ev });
const chegou = a.tira().filter(x => x.t === 's').length;
poe('S10', chegou < 41 ? 'LATENT' : 'PROVED', 'LATENT', `a sala repassa ${chegou} de 41 acontecimentos; o jogo junta até ${cabe} num aviso, mas precisaria de mais de 40 em ~66 ms`);

// S11: vivos por aviso. O jogo para em n > 300, 380 e 395 (rede.blood 1075, 1112, 1177): no máximo 396. A sala lê 400 (sala.js 141).
const limites = [/n > (\d+) \{ continue \}/g].flatMap(re => [...rede.matchAll(re)].map(m => +m[1]));
const nVivos = Math.max(...limites) + 1, lidos = +cst(servidor, /this\.cidade\(ws, eu, m\.v\.slice\(0, (\d+)\)\)/)[1];
poe('S11', pr(nVivos <= lidos), 'PROVED', `o jogo manda no máximo ${nVivos} vivos por aviso e a sala lê ${lidos}`);

// S12: os que saíram ('r'). A sala lê 400 (sala.js 142). O jogo junta em j.sala.tirei e só esvazia em conta_rua, que não roda sozinho na sala (rede.blood 1539).
const s2 = novaSala(), c1 = s2.entra();
const ids = Array.from({ length: 401 }, (_, k) => `c-${k + 1}`);
for (const parte of [ids.slice(0, 400), ids.slice(400)]) s2.diz(c1, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], v: parte.map(id => [id, 'v', 0, 0, 0, 0, 0, 0, { k: 1 }]) });
s2.diz(c1, { t: 'e', ms: 2, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], r: ids });
const ficou = [...s2.sala.vivos.keys()];
const rLidos = +cst(servidor, /m\.r\.slice\(0, (\d+)\)/)[1];
poe('S12', ficou.length > 0 ? 'LATENT' : 'PROVED', 'LATENT', `de 401 vivos que o dono diz que saíram, a sala lê ${rLidos}, esquece ${401 - ficou.length} e ${ficou.length} (${ficou[0]}) fica de fantasma; tirei não tem teto enquanto se joga sozinho na sala`);

// S13: tamanho. A sala fecha acima de 200e3 letras (sala.js 85). Sem 'r', o aviso tem teto: cada número com |x| < 1e6 e 2 ou 3 casas cabe em 11 letras.
const N = 11, nid = nidMaior.length + 2;
const carroRua = 2 + nid + 3 + 10 + 15 * (N + 1) + 5 + JSON.stringify(vivos[0].at(-1)).length;
const pessoaRua = 2 + nid + 6 + 6 * (N + 1) + JSON.stringify(vivos[1].at(-1)).length;
const vacaRua = 2 + nid + 6 + 6 * (N + 1) + 8;
const carroMeu = 2 + nid + 10 + 10 + 4 + 15 * (N + 1) + 5 + 3 * 11;
const p = 200 + 6 * carroMeu + 4000 + 200;
const teto = p + 301 * carroRua + 80 * pessoaRua + 15 * vacaRua;
const LIM = Number(cst(servidor, /bruto\.length > ([\de.]+)\)/)[1]);
const fechado = (() => { const s3 = novaSala(), w = s3.entra(); s3.diz(w, 'x'.repeat(LIM + 1)); return w.fechou; })();
poe('S13', pr(teto < LIM && fechado === 1009), 'PROVED', `sem a lista 'r', o maior aviso do jogo tem ${teto} letras, abaixo das ${LIM} em que a sala fecha (1009)`);

// S14: sessão. Cada página sorteia sess = sorte % mod24 + soma com sorte de crypto (ponte.js 276); duas páginas na mesma sala podem tirar a mesma,
// e aí os nomes s<sess>-<n> de uma valem pelos da outra (a sala acha que é o mesmo carro). Sorte 0 e sorte mod24 (as duas cabem em u32) dão a mesma sessão.
const sessDe = sorte => sorte % Number(mod24) + +soma;
const parSorte = [0, Number(mod24)], pares = 6 * 5 / 2, chance = pares / Number(mod24);
poe('S14', parSorte[1] <= 0xFFFFFFFF && sessDe(parSorte[0]) === sessDe(parSorte[1]) ? 'LATENT' : 'PROVED', 'LATENT', `sorte ${parSorte.join(' e ')} dão a mesma sessão ${sessDe(0)}; numa sala cheia a chance de duas páginas colidirem é ${pares}/${Number(mod24)} = ${chance.toExponential(1)}`);

fecha(L);
