// Bits que viajam: vidros da lata (destroco.blood x sala.js), casas de ka e kb (oficina.blood x oficina.js) e cor de 24 bits.
// Domínio finito (32 bits, tabelas): cada caso é conferido. Uso: node provas/protocolo/bits.mjs
import { le, mod, novaSala, fecha } from './_sala.mjs';

const destroco = le('blood/jogo/destroco.blood'), oficina = le('blood/jogo/oficina.blood'), ofJs = le('game/blood/oficina.js'), servidor = le('servidor/src/sala.js');
const L = [];
const poe = (id, ok, esperado, frase) => L.push({ id, veredito: ok ? 'PROVED' : 'REFUTED', esperado, frase });
const bitsDe = m => [...Array(32).keys()].filter(b => (m >>> b) & 1);

// B1: a sala só repassa os bits de vidro de um tiro ('d', sala.js 98) e o jogo só aceita VIDROS (rede.blood 629). As duas máscaras são a mesma.
const C = {};
for (const [, n, v] of destroco.matchAll(/pub const (\w+): u32 = 1 << (\d+)/g)) C[n] = (1 << +v) >>> 0;
const VIDROS = destroco.match(/pub const VIDROS: u32 = ([^\n]*)/)[1].split('|').reduce((a, n) => (a | C[n.trim()]) >>> 0, 0);
const MASCARA = Number(servidor.match(/m\.l & (0x[0-9a-f]+)/i)[1]) >>> 0;
// e a sala de verdade, bit a bit: só o vidro passa
const s = novaSala(), a = s.entra(), b = s.entra();
s.diz(a, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-1', 'gol', 0, 0, 0, ...Array(16).fill(0)]] });
const repassa = [];
for (let k = 0; k < 32; k++) { a.tira(); s.diz(b, { t: 'd', id: 's9-1', d: 0.1, l: (1 << k) >>> 0 }); const m = a.tira().find(m => m.t === 'd'); if (m?.l) repassa.push(k); }
poe('B1', VIDROS === MASCARA && repassa.join() === bitsDe(VIDROS).join(), 'PROVED',
  `VIDROS = 0x${VIDROS.toString(16)} e a sala deixa passar exatamente os bits ${repassa.join(',')}`);

// B2: as casas de ka e kb. A página (CASAS em oficina.js) escreve, o jogo (campo(...) em oficina.blood) lê. Não se sobrepõem, e cada leitura é uma casa.
const CASAS = Function(`return ${ofJs.match(/const CASAS = (\{[^}]*\})/)[1]}`)();
const mascara = ([, de, n]) => (((1 << n) - 1) << de) >>> 0;
let sobra = true;
for (const k of ['ka', 'kb']) { let usado = 0; for (const c of Object.values(CASAS).filter(c => c[0] === k)) { if (usado & mascara(c)) sobra = false; usado = (usado | mascara(c)) >>> 0; } }
const leituras = [...oficina.matchAll(/campo\(\w+\.(ka|kb), (\d+), (\d+)\)/g)].map(m => [m[1], +m[2], +m[3]]);
const soltas = leituras.filter(([k, de, n]) => !Object.values(CASAS).some(c => c[0] === k && c[1] === de && c[2] === n));
poe('B2', sobra && soltas.length === 0 && leituras.length > 0, 'PROVED', `as ${Object.keys(CASAS).length} casas da página não se sobrepõem e as ${leituras.length} leituras de oficina.blood caem cada uma numa casa`);

// B3: as máscaras feitas à mão em oficina.blood cobrem só as casas que o comentário de cada uma diz.
const uniao = nomes => nomes.reduce((m, n) => (m | mascara(CASAS[n])) >>> 0, 0);
const achaMascara = (re) => { const m = oficina.match(re); if (!m) throw new Error('máscara sumiu: ' + re); return m; };
const m1 = Number(achaMascara(/c\.ka & (0x[0-9A-F]+) == 0 \{ return \(0\.0, 0\.0\) \}/)[1]);          // regulado: só altura
const [, kaRodas, kbDesl, kbRodas] = achaMascara(/solta_rodas\(c: Carrinho\) -> bool \{ \(c\.ka & (0x[0-9A-F]+)\) \| \(c\.kb >> (\d+) & (0x[0-9A-F]+)\)/);
const m2 = Number(kaRodas), m3 = (Number(kbRodas) << +kbDesl) >>> 0;
const m4 = Number(achaMascara(/v\.kb & (0x[0-9A-F]+) == 0 \|\|/)[1]);                                 // neon
poe('B3a', m1 === uniao(['frente', 'tras']), 'PROVED', 'ka & 0x3FF (regulado e raspa_no_chao) é exatamente altura da frente e de trás');
poe('B3b', m2 === uniao(['frente', 'tras', 'cambagem', 'fora', 'aro']), 'PROVED', 'a parte de ka em solta_rodas é exatamente altura, cambagem, roda para fora e aro');
const rodasKb = uniao(['corRoda', 'temCor', 'roda']);
poe('B3c', m3 === rodasKb, 'REFUTED', `a parte de kb em solta_rodas (bits ${bitsDe(m3)[0]}-${bitsDe(m3).at(-1)}) devia ser só cor, tem-cor e desenho da roda; inclui ${bitsDe(m3 & ~rodasKb).map(b => Object.entries(CASAS).find(([, c]) => c[0] === 'kb' && mascara(c) >>> b & 1)?.[0] + '@' + b).join(', ')}`);
poe('B3d', m4 === uniao(['neon']), 'PROVED', 'kb & 0xFFF (luz do neon) é exatamente a cor do neon');

// B4: a sala guarda a cor com & 0xffffff (sala.js 37). Toda cor de fábrica (cores em frota.blood) e da paleta da oficina cabe em 24 bits.
const corte = Number(servidor.match(/c\[2\] >>> 0\) & (0x[0-9a-f]+)/)[1]);
const frota = le('blood/jogo/frota.blood');
const cores = [...frota.matchAll(/cores: \[(\d[^\]]*)\]/g)].flatMap(m => m[1].split(',').map(Number));
const paleta = Function(`return ${ofJs.match(/const CORES = (\[[^\]]*\])/)[1]}`)();
const grandes = [...cores, ...paleta].filter(c => (c & corte) !== c || c < 0);
// e a sala de verdade não mexe na maior delas
const s2 = novaSala(), x = s2.entra(), y = s2.entra(), maior = Math.max(...cores, ...paleta);
s2.diz(x, { t: 'e', ms: 1, p: [0, 0, 0, 0, 'idle', 0, 0, 0, 0, 0], c: [['s9-2', 'gol', maior, 0, 0, ...Array(16).fill(0)]] });
const viu = y.tira().find(m => m.t === 'e')?.c[0][2];
poe('B4', grandes.length === 0 && viu === maior && cores.length > 0, 'PROVED', `as ${cores.length} cores de fábrica e as ${paleta.length} da oficina cabem nos 24 bits que a sala guarda`);

// B5: ka, kb e lata atravessam a sala sem mudar: leCarro faz >>> 0, que é a identidade em [0, 2^32). Bordas e cada bit sozinho.
const valores = [0, 1, 0x7fffffff, 0x80000000, 0xffffffff, 0xa3000000, ...bitsDe(0xffffffff).map(k => (1 << k) >>> 0)];
const mudou = [];
for (const v of valores) for (const [ka, kb, lata] of [[v, 0, 0], [0, v, 0], [0, 0, v], [v, v, v]]) {
  const c = ['s9-3', 'gol', 0, 0, 0, ...Array(16).fill(0), ...(ka | kb | lata ? [0, ka, kb] : []), ...(lata ? [lata] : [])]; // rede.blood 1664 e 1665
  const r = mod.leCarro(c), quer = ka | kb | lata ? [ka, kb, ...(lata ? [lata] : [])] : [];
  if (!r || JSON.stringify(r.slice(22)) !== JSON.stringify(quer)) mudou.push([ka, kb, lata]);
}
poe('B5', mudou.length === 0, 'PROVED', `ka, kb e lata em ${valores.length * 4} combinações de borda saem da sala como entraram`);

fecha(L);
