// Tabelas que a física e o corpo leem sem conferir: o esqueleto de game/gente/gente.bin e as curvas escritas no fonte.
// Domínio finito: cada caso é olhado, então PROVED vale para os dados de hoje; um dado novo muda o veredito.
// Uso: node provas/fisica/dados.mjs [gente.bin] [pasta com os .blood]
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import { fileURLToPath } from 'url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const GENTE = process.argv[2] || path.resolve(AQUI, '../../game/gente/gente.bin');
const PASTA = process.argv[3] || path.resolve(AQUI, '../../blood/jogo');
const ler = f => fs.readFileSync(path.join(PASTA, f), 'utf8');
let ruim = false;
const diz = (esperado, achado, id, frase) => { console.log(`${achado} ${id} ${frase}`); if (achado !== esperado) ruim = true; };

// ---------- FIS07: o laço de Gente.ate_osso (passo.blood:74-78) termina e cabe na fila de 16 ----------
// while k > 0 { fila[n] = k; n += 1; k = g.pai[k].to_u64() }: termina se pai[k] < k para todo k >= 1, e a fila (16 lugares)
// precisa caber a cadeia mais funda. pai[0] < 0 é a raiz, que o laço nunca lê. OSSOS vem de gente.blood.
{
  const b = zlib.gunzipSync(fs.readFileSync(GENTE)), n = b.readUInt32LE(0), J = JSON.parse(b.subarray(4, 4 + n));
  const OSSOS = +/pub const OSSOS: u64 = (\d+)/.exec(ler('gente.blood'))[1];
  const FILA = +/let fila: \[u64; (\d+)\]/.exec(ler('passo.blood'))[1];
  const pai = J.pai;
  let ok = pai.length === OSSOS && pai[0] < 0, fundo = 0;
  for (let k = 1; k < pai.length; k++) {
    if (!(Number.isInteger(pai[k]) && pai[k] >= 0 && pai[k] < k)) ok = false;
    let d = 0; for (let q = k; q > 0 && d <= pai.length; q = pai[q]) d++;
    fundo = Math.max(fundo, d);
  }
  ok = ok && fundo <= FILA;
  diz('PROVED', ok ? 'PROVED' : 'REFUTED', 'FIS07', `o esqueleto tem ${pai.length} ossos, cada pai vem antes do filho e a cadeia mais funda tem ${fundo} ossos, então ate_osso termina e cabe na fila de ${FILA}`);
  // FIS08: os atos. levanta.blood:10 divide por atos[k].hq e lê o quadro DO_CHAO (10 de costas, 3 de bruços); o resto divide por fps e usa n - 1.
  const atos = J.ac, porNome = Object.fromEntries(atos.map(a => [a.nome, a]));
  const DO_CHAO = JSON.parse(/const DO_CHAO: \[f32; 2\] = (\[[^\]]*\])/.exec(ler('levanta.blood'))[1]);
  const bons = atos.every(a => Number.isInteger(a.n) && a.n >= 1 && a.fps > 0 && a.hq > 0) && porNome.costas?.n > DO_CHAO[0] && porNome.brucos?.n > DO_CHAO[1];
  diz('PROVED', bons ? 'PROVED' : 'REFUTED', 'FIS08', `os ${atos.length} atos capturados têm n >= 1, fps > 0 e hq > 0, e levantar de costas e de bruços tem o quadro ${DO_CHAO.join(' e ')} que levanta.blood lê`);
  // FIS09: os ciclos de corpo, também em gente.bin (gente.blood:241-255), que o resto divide por hq e por fps.
  // Os que andam (até CORRE_) também dividem pela rapidez, em povo.blood:135.
  const ciclos = Object.entries(J.cl), ANDA = ['devagar', 'anda', 'anda2', 'rapido', 'corre'], certo = L => L.length > 0 && L.every(([k, c]) => Number.isInteger(c.n) && c.n >= 1 && c.fps > 0 && c.hq > 0 && (!ANDA.includes(k.slice(2)) || c.v > 0));
  diz('PROVED', certo(ciclos) && !certo([['f_parado', { n: 0, fps: 30, hq: 1 }]]) && !certo([['f_anda', { n: 9, fps: 30, hq: 1, v: 0 }]]) ? 'PROVED' : 'REFUTED', 'FIS09', `os ${ciclos.length} ciclos de corpo têm n >= 1, fps > 0 e hq > 0, e os que andam têm rapidez maior que zero`);
}

// ---------- FIS06: as curvas interpoladas crescem estrito na primeira coluna ----------
// lateral (equilibrio.blood:13-16) divide por t[i + 1].0 - t[i].0; atleta.blood:113-114 divide por ALVO_G[i + 1][0] - ALVO_G[i][0].
{
  const tabela = (arq, nome) => {
    const m = new RegExp(`const ${nome}: [^=]+= (\\[.*\\])\\s*$`, 'm').exec(ler(arq));
    return JSON.parse(m[1].replace(/\(/g, '[').replace(/\)/g, ']').replace(/f32/g, ''));
  };
  const cresce = l => l.every((x, i) => i === 0 || x[0] > l[i - 1][0]);
  const T = [['equilibrio.blood', 'CURVA_MOTO'], ['equilibrio.blood', 'CURVA_BICI'], ['atleta.blood', 'ALVO_G']].map(([a, n]) => [n, tabela(a, n)]);
  const ok = T.every(([, l]) => l.length >= 2 && cresce(l));
  diz('PROVED', ok ? 'PROVED' : 'REFUTED', 'FIS06', `${T.map(([n, l]) => `${n} (${l.map(x => x[0]).join(' < ')})`).join(', ')} crescem estrito, então nenhuma interpolação divide por zero`);
}
process.exit(ruim ? 1 : 0);
