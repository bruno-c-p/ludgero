// Os arquivos do jogo, da rede até a ponte. Cada um é pedido com a soma dele no endereço (somas.js, gravado por pipeline/blood/versao.mjs): o que não mudou fica
// guardado no aparelho e nem é perguntado de novo (game/_headers). Os da abertura são pedidos assim que a página nasce, sem esperar o jogo.wasm descobrir quais são.
import { SOMAS, CEDO, CEDO_CELULAR, CEDO_COMPUTADOR, WASM } from './somas.js?v=67908c62fce7';
const base = new URL('.', import.meta.url), qs = new URLSearchParams(location.search), sem = (qs.get('sem') || '').split(',');
const somas = new Map(); for (const [pasta, l] of Object.entries(SOMAS)) for (const x of l.split('|')) { const [n, s] = x.split(' '); somas.set(pasta + n, s); }
export const VERSAO = WASM, existe = u => somas.has(u);
const endereco = u => { const s = somas.get(u); return new URL(s ? u + '?v=' + s : u, base); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const confere = async (b, s) => !s || !crypto.subtle || hex(await crypto.subtle.digest('SHA-256', b)).startsWith(s);
// a soma de cada arquivo é feita fora da página: aqui dentro ela segurava a montagem da cidade por 1 s
let ajudante = null; const perguntas = new Map(); let pergunta = 0;
if (crypto.subtle && window.Worker) try {
  ajudante = new Worker(URL.createObjectURL(new Blob(["onmessage=async({data:[k,b]})=>{let r='';try{r=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{}postMessage([k,r])}"], { type: 'text/javascript' })));
  ajudante.onmessage = ({ data: [k, r] }) => { perguntas.get(k)?.(r); perguntas.delete(k); }; ajudante.onerror = () => { ajudante = null; for (const f of perguntas.values()) f(''); perguntas.clear(); };
} catch { }
/** O Blob é o arquivo que se pediu? */
const bate = async (b, s) => { const r = ajudante && await new Promise(ok => { perguntas.set(++pergunta, ok); ajudante.postMessage([pergunta, b]); }); return r ? r.startsWith(s) : confere(await b.arrayBuffer(), s); };
// quatro somas por vez: para conferir, o arquivo passa inteiro pela memória
const vezes = [0, 1, 2, 3].map(() => Promise.resolve()); let vez = 0; const naFila = f => { const k = vez++ & 3, p = vezes[k].then(f); vezes[k] = p.catch(() => {}); return p; };
// quem já abriu esta versão até o fim tem os arquivos certos guardados, e não confere tudo outra vez
const MARCA = 'ludgero_conferido', ESTA = import.meta.url.split('v=')[1] || ''; let visto = false, falhou = false; try { const [v, t] = (localStorage[MARCA] || '').split(' '); visto = !!ESTA && v === ESTA && Date.now() - t > 36e5; } catch { } // na primeira hora ainda pode vir um antigo
/** A abertura chegou ao fim com tudo conferido. */
export const abriu = () => { try { if (ESTA && !falhou && !(localStorage[MARCA] || '').startsWith(ESTA)) localStorage[MARCA] = ESTA + ' ' + Date.now(); } catch { } };
const URGE = 6;
// Pedido que não anda: o fetch não desiste sozinho, e um só parado segurava a abertura para sempre. Desiste com 20 s sem chegar nada em pedido nenhum, ou quando este já tinha
// começado e parou por 60 s enquanto os outros andam. O que ainda não começou espera: em rede lenta, o servidor pode estar mandando um arquivo de cada vez.
const abertos = new Set(); let chegou = Date.now(), volta_ = chegou; // página que dormiu no bolso não conta como rede parada
setInterval(() => { const t = Date.now(); if (t - volta_ > 9000) { chegou = t; for (const a of abertos) a.t = t; } volta_ = t; for (const a of abertos) if (a.veio && t - a.t > 60000 || t - a.t > 20000 && t - chegou > 20000) a.c.abort(Object.assign(new Error('parou no meio'), { fila: t - chegou <= 20000 })); }, 3000);
/** Busca com vigia. Devolve [resposta, bytes em pedaços]. `usa` recebe a resposta inteira na hora em que ela começa, e aí os bytes vêm de uma cópia. */
async function vigia(u, o, usa) {
  const a = { c: new AbortController(), t: Date.now() }, anda = () => { a.t = chegou = Date.now(); }; abertos.add(a);
  try {
    const r = await fetch(u, { ...o, signal: a.c.signal }); anda(); const c = r.ok && usa ? r.clone() : r; if (c !== r) usa(r); const l = [], q = r.ok && c.body?.getReader();
    if (q) for (; ;) { const { done, value } = await q.read(); if (done) break; anda(); a.veio = true; l.push(value); }
    return [r, l];
  } finally { abertos.delete(a); }
}
const PRIMEIROS = new Set([CEDO, CEDO_CELULAR, CEDO_COMPUTADOR].flat().flatMap(x => x.split(/[|;]/)));
// O Safari abre Brotli sozinho, e nele os arquivos grandes da abertura vêm num gêmeo 10% menor (pipeline/blood/pacotes.mjs). Se o gêmeo falhar, vem o de sempre
const gemeo = (() => { try { new DecompressionStream('brotli'); } catch { return u => u; } return u => { const g = u.replace(/\.(bin|json)$/, '.b.bin'); return !sem.includes('brotli') && somas.has(g) ? g : u; }; })();
/** Baixa um arquivo e devolve o Blob. Logo depois de publicar, um arquivo pode levar alguns segundos para chegar a todo lugar, e a rede de casa também falha: tenta de novo por uns 25 segundos. */
async function baixa(u, k = 0, urge = URGE) {
  let cortes = 0; // com os outros andando, um corte não gasta tentativa
  for (; ; k++) try {
    const g = k ? u : gemeo(u), s = somas.get(g);
    // da quarta vez em diante muda o endereço: a rede no meio do caminho pode ter guardado o errado neste
    const [r, l] = await vigia(s && k > 3 ? endereco(g) + '.' + k : endereco(g), k ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(u + ' ' + r.status); const b = new Blob(l, { type: r.headers.get('content-type') || '' }); if (!b.size) throw new Error(u + ' veio vazio');
    // de outra versão: foto ainda serve, na última tentativa; dado em outro formato travaria o jogo no meio
    if (s && !(visto && !k && (PRIMEIROS.has(u) || u.startsWith('pac/'))) && !await naFila(() => bate(b, s))) { falhou = true; if (k <= urge || !/\.(webp|jpg)$/.test(u)) throw new Error(u + ' é de outra versão'); console.warn(u, 'não bate com a soma'); }
    else if (s && k > 3) fetch(endereco(u), { cache: 'reload' }).catch(() => { }); // o errado não fica guardado no aparelho com o endereço certo
    return g === u ? b : await new Response(b.stream().pipeThrough(new DecompressionStream('brotli'))).blob();
  } catch (x) { if (x?.fila && ++cortes < 6) { k--; continue; } if (k > urge) throw x; console.warn('de novo', u, String(x)); await new Promise(ok => setTimeout(ok, Math.min(5000, 700 * 1.6 ** k))); }
}
// ---- pedidos adiantados ----
// Vão em três turnos (cedo.json): o mundo, as ruas e quadras, as fotos e os veículos. A rede divide a banda entre tudo o que está aberto, e com todos juntos o mundo, que são os
// arquivos grandes, só ficava pronto no fim. Um turno começa quando faltam dois pedidos do anterior; assim o jogo monta a cidade enquanto o resto chega.
const JUNTOS = 16, adiantados = new Map(), espera = [], faltam = [0, 0, 0]; let indo = 0, ultimo = 0;
/** Quando chegou o último dos pedidos adiantados (?tempos). */
export const chegaram = () => ultimo;
// Os pequenos vêm juntos num pacote (pipeline/blood/pacotes.mjs), que se reparte sem ser lido inteiro. Pacote que não vem depois de três tentativas é trocado pelos arquivos dele, um a um
const reparte = async (b, n) => { const h = new DataView(await b.slice(0, 4 + 4 * n).arrayBuffer()), l = []; if (h.getUint32(0, true) !== n) throw new Error('pacote de outra lista'); for (let i = 0, o = 4 + 4 * n; i < n; i++) { const t = h.getUint32(4 + 4 * i, true); l.push(b.slice(o, o + t)); o += t; } return l; };
const traz = c => c.l.length === 1 ? baixa(c.l[0].u).then(c.l[0].ok, c.l[0].nao) : baixa(c.nome, 0, 1).then(b => reparte(b, c.l.length)).then(l => l.forEach((b, i) => c.l[i].ok(b))).catch(x => { console.warn('sem o pacote', c.nome, String(x)); return Promise.all(c.l.map(a => baixa(a.u).then(a.ok, a.nao))); });
const comeca = c => { indo++; traz(c).then(() => { indo--; faltam[c.g]--; ultimo = performance.now(); anda(); }); };
const anda = () => { while (indo < JUNTOS && espera.length) { const c = espera[0]; if (faltam.slice(0, c.g).some(n => n > 2)) return; espera.shift(); comeca(c); } };
/** Um arquivo do jogo. k > 0 pede de novo, sem passar pelo que ficou guardado. */
export function busca(u, k = 0) { const c = adiantados.get(u); if (!c || k) return baixa(u, k); adiantados.delete(u); return c.p; }
if (!sem.includes('cedo')) {
  const celular = matchMedia('(pointer:coarse)').matches || qs.has('toque') || qs.has('leve'), so = celular ? CEDO_CELULAR : CEDO_COMPUTADOR;
  for (const [letra, turnos] of [['D', CEDO], [celular ? 'L' : 'P', so]]) turnos.forEach((x, g) => { if (x) x.split(';').forEach((t, i) => {
    const l = t.split('|').map(u => { const a = { u }; a.p = new Promise((ok, nao) => { a.ok = ok; a.nao = nao; }); a.p.catch(() => { }); adiantados.set(u, a); return a; });
    for (const c of l.length > 1 && sem.includes('pacotes') ? l.map(a => [a]) : [l]) { espera.push({ l: c, g, nome: `pac/${letra}${g}.${i}.bin` }); faltam[g]++; }
  }); });
  espera.sort((a, b) => a.g - b.g);
}
// ---- jogo.wasm ----
// compila enquanto baixa. Logo após uma troca de versão a rede pode entregar o antigo: confere a soma e pede de novo até bater
let foi; const veio = new Promise(ok => foi = ok);
async function programa_(k = 0, avisa) {
  let m = null, b = null;
  try {
    const [r, l] = await vigia(new URL(`jogo.wasm?v=${WASM}${k ? '.' + k : ''}`, base), k ? { cache: 'reload' } : {}, r => m = (WebAssembly.compileStreaming ? WebAssembly.compileStreaming(r) : r.arrayBuffer().then(b => WebAssembly.compile(b))).catch(() => null));
    if (r.ok) { b = await new Blob(l).arrayBuffer(); foi(); if (await confere(b, WASM)) { const p = await m; if (p) return p; } }
  } catch (x) { console.warn('de novo jogo.wasm', String(x)); }
  if (k > 14) { avisa?.(b ? 'Saiu uma versão nova. Recarrega a página.' : 'Não consegui baixar o jogo. Vê a internet e recarrega a página.'); throw new Error('jogo.wasm não é o desta página'); }
  if (k) avisa?.('Chegando a versão nova'); await new Promise(ok => setTimeout(ok, 1500)); return programa_(k + 1, avisa);
}
// os dados só saem depois que ele chegou: juntos, dividiriam a rede, e sem ele nada anda
let recado = null; const p = programa_(0, t => recado?.(t)); p.catch(() => {}); veio.then(anda);
/** O programa do jogo, já compilado. diz recebe os avisos de demora. */
export const programa = diz => { recado = diz; return p; };
