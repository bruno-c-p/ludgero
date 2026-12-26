// Os arquivos do jogo, da rede até a ponte. Cada um é pedido com a soma dele no endereço (somas.js, gravado por pipeline/blood/versao.mjs): o que não mudou fica
// guardado no aparelho e nem é perguntado de novo (game/_headers). Os da abertura são pedidos assim que a página nasce, sem esperar o jogo.wasm descobrir quais são.
import { SOMAS, CEDO, CEDO_CELULAR, CEDO_COMPUTADOR, WASM } from './somas.js?v=2b625b751f22';
const base = new URL('.', import.meta.url), qs = new URLSearchParams(location.search), sem = (qs.get('sem') || '').split(',');
const somas = new Map(); for (const [pasta, l] of Object.entries(SOMAS)) for (const x of l.split('|')) { const [n, s] = x.split(' '); somas.set(pasta + n, s); }
export const VERSAO = WASM, existe = u => somas.has(u);
const endereco = u => { const s = somas.get(u); return new URL(s ? u + '?v=' + s : u, base); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const confere = async (b, s) => !s || !crypto.subtle || hex(await crypto.subtle.digest('SHA-256', b)).startsWith(s);
// quatro somas por vez: para conferir, o arquivo passa inteiro pela memória
const vezes = [0, 1, 2, 3].map(() => Promise.resolve()); let vez = 0; const naFila = f => { const k = vez++ & 3, p = vezes[k].then(f); vezes[k] = p.catch(() => {}); return p; };
// quem já abriu esta versão até o fim tem os arquivos certos guardados, e não confere tudo outra vez
const MARCA = 'ludgero_conferido', ESTA = import.meta.url.split('v=')[1] || ''; let visto = false, falhou = false; try { const [v, t] = (localStorage[MARCA] || '').split(' '); visto = !!ESTA && v === ESTA && Date.now() - t > 36e5; } catch { } // na primeira hora ainda pode vir um antigo
/** A abertura chegou ao fim com tudo conferido. */
export const abriu = () => { try { if (ESTA && !falhou && !(localStorage[MARCA] || '').startsWith(ESTA)) localStorage[MARCA] = ESTA + ' ' + Date.now(); } catch { } };
const URGE = 6;
/** Baixa um arquivo e devolve o Blob. Logo depois de publicar, um arquivo pode levar alguns segundos para chegar a todo lugar, e a rede de casa também falha: tenta de novo por uns 25 segundos. */
async function baixa(u, k = 0) {
  const s = somas.get(u);
  for (; ; k++) try {
    const r = await fetch(endereco(u), k ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(u + ' ' + r.status); const b = await r.blob(); if (!b.size) throw new Error(u + ' veio vazio');
    // de outra versão: na última tentativa entra assim mesmo, porque a soma também pode ter ficado para trás
    if (s && !(visto && !k) && !await naFila(async () => confere(await b.arrayBuffer(), s))) { if (k <= URGE) throw new Error(u + ' é de outra versão'); falhou = true; console.warn(u, 'não bate com a soma'); }
    return b;
  } catch (x) { if (k > URGE) throw x; console.warn('de novo', u, String(x)); await new Promise(ok => setTimeout(ok, Math.min(5000, 700 * 1.6 ** k))); }
}
// ---- pedidos adiantados ----
const JUNTOS = 16, adiantados = new Map(), espera = []; let indo = 0;
const anda = () => { while (indo < JUNTOS && espera.length) { const c = espera.shift(); if (c.p) continue; indo++; c.p = baixa(c.u); c.p.catch(() => {}).then(() => { indo--; anda(); }); } };
/** Um arquivo do jogo. k > 0 pede de novo, sem passar pelo que ficou guardado. */
export function busca(u, k = 0) { const c = adiantados.get(u); if (!c || k) return baixa(u, k); adiantados.delete(u); return c.p ||= baixa(u); }
if (!sem.includes('cedo')) {
  const celular = matchMedia('(pointer:coarse)').matches || qs.has('toque') || qs.has('leve');
  for (const u of [...CEDO, ...celular ? CEDO_CELULAR : CEDO_COMPUTADOR].join('|').split('|')) { const c = { u, p: null }; adiantados.set(u, c); espera.push(c); }
}
// ---- jogo.wasm ----
// compila enquanto baixa. Logo após uma troca de versão a rede pode entregar o antigo: confere a soma e pede de novo até bater
let foi; const veio = new Promise(ok => foi = ok);
async function programa_(k = 0, avisa) {
  const r = await fetch(new URL(`jogo.wasm?v=${WASM}${k ? '.' + k : ''}`, base), k ? { cache: 'reload' } : {});
  if (r.ok) { const c = r.clone(), m = (WebAssembly.compileStreaming ? WebAssembly.compileStreaming(r) : r.arrayBuffer().then(b => WebAssembly.compile(b))).catch(() => null); const b = await c.arrayBuffer(); foi(); if (await confere(b, WASM)) { const p = await m; if (p) return p; } }
  if (k > 14) { avisa?.('Saiu uma versão nova. Recarrega a página.'); throw new Error('jogo.wasm não é o desta página'); }
  if (k) avisa?.('Chegando a versão nova'); await new Promise(ok => setTimeout(ok, 1500)); return programa_(k + 1, avisa);
}
// os dados só saem depois que ele chegou: juntos, dividiriam a rede, e sem ele nada anda
let recado = null; const p = programa_(0, t => recado?.(t)); p.catch(() => {}); veio.then(anda);
/** O programa do jogo, já compilado. diz recebe os avisos de demora. */
export const programa = diz => { recado = diz; return p; };
