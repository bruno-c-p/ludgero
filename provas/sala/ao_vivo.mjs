// Repete os contraexemplos na sala de verdade: wrangler dev, o workerd da Cloudflare e WebSocket. Precisa de `npm ci` em servidor/.
// Cada caso usa uma sala só dele e todos correm juntos; o sono da Cloudflare vem depois de uns 10 s sem recado.
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { pessoa, carro, relata } from './mundo.mjs';
const PORTA = 8811, SONO = 14e3, espera = ms => new Promise(r => setTimeout(r, ms)), pasta = fileURLToPath(new URL('../../servidor/', import.meta.url));
const srv = spawn('npx', ['wrangler', 'dev', '--port', PORTA, '--persist-to', `.wrangler/provas-${process.pid}`], { cwd: pasta, stdio: 'ignore', detached: true }); process.on('exit', () => { try { process.kill(-srv.pid); } catch { /* já saiu */ } });
let pe = false; for (let i = 0; i < 160 && !pe; i++) { try { pe = (await fetch(`http://localhost:${PORTA}/sala/`)).ok; } catch { await espera(250); } } if (!pe) { console.log('OPEN S-AOVIVO o wrangler não subiu'); process.exit(1); }
const J = async (s, mais = {}) => {
  const ws = new WebSocket(`ws://localhost:${PORTA}/sala/${s}-${process.pid}`), m = []; ws.onmessage = e => m.push(JSON.parse(e.data)); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); const j = { m, diz: q => ws.send(JSON.stringify(q)), sai: () => ws.close(1000), ve: async (t, ms = 4000) => { for (const f = performance.now() + ms; performance.now() < f; await espera(15)) { const k = m.findIndex(q => q.t === t); if (k >= 0) return m.splice(k, 1)[0]; } return null; } };
  j.diz({ t: 'oi', v: 7, n: 'J', a: 0, h: 9, c: 0, ...mais }); j.ola = await j.ve('ola'); return j;
};
const e = (p, c = [], mais = {}) => ({ t: 'e', ms: 1, p, c, ...mais }), rua = (id, x) => [id, 'p', 5, 0, 0, 0, 1, 1, ...(x ? [x] : [])];

// O preparo espera recado chegar, nunca um tempo fixo. Preparo que não deu certo vira OPEN, para não passar por invariante que vale.
const exige = (x, o) => { if (!x) throw new Error('preparo falhou: ' + o); return x; }, TIRO = { t: 's', p: [0, 0, 0, 0, 0, 0] };
/** `de` manda um tiro e `para` o recebe: tudo que `de` mandou antes já passou pela sala. */
const passou = async (de, para) => { de.diz(TIRO); exige(await para.ve('s', 9000), 'a sala não respondeu'); };
const ve = async (j, t, o = t) => exige(await j.ve(t, 9000), 'não chegou ' + o);

const casos = {
  // quem dirige um carro que nunca parou, com todas as abas escondidas: quem chega não recebe o carro
  async 'S-SONO-SOME'() { const a = await J('some'); a.diz(e(pessoa(1, 'a'), [carro('a', 1, 1)])); await ve(a, 'teu'); a.diz({ t: 'fora' }); await espera(SONO); const c = await J('some'); await ve(a, 'acordou'); exige(c.ola.g[0].p[8] === 'a', 'o motorista não está no carro'); return !c.ola.c.some(k => k[0] === 'a'); },
  // o mesmo com um carro que já esteve parado: volta para a vaga antiga, livre, e quem chega leva
  async 'S-SONO-ROUBA'() {
    const a = await J('rouba'); a.diz(e(pessoa(1), [carro('a', 0, 1, 5)])); await ve(a, 'teu'); a.diz(e(pessoa(1, 'a'), [carro('a', 1, 1, 900)])); await ve(a, 'teu'); a.diz({ t: 'fora' }); await espera(SONO); const c = await J('rouba'); await ve(a, 'acordou'); const k = c.ola.c.find(k => k[0] === 'a'); if (!k || k[5] !== 5 || k[3] !== 0) return false;
    c.diz(e(pessoa(1, 'a'), [carro('a', 1, 1, 5)])); await ve(c, 'teu'); a.diz(e(pessoa(1, 'a'), [carro('a', 1, 0, 900)])); const n = await a.ve('n', 9000); return n?.c[21] === c.ola.i && n.c[3] === 1;
  },
  // o dono sai enquanto a sala acorda sem a rua: ninguém avisa quem ainda vê as coisas dele. b se cala antes, para a coisa não passar para ele
  async 'S-SONO-FANTASMA'() {
    const a = await J('fant'), b = await J('fant'); b.diz(e(pessoa(1))); await ve(a, 'e'); a.diz(e(pessoa(1), [], { v: [rua('p1', { r: 1 })] })); exige((await ve(b, 'e')).v?.length === 1, 'b não viu o pedestre'); b.diz({ t: 'fora' }); await passou(b, a); a.diz({ t: 'fora' }); await passou(a, b); exige(!b.m.some(q => q.t === 'dono'), 'o pedestre mudou de dono');
    await espera(SONO); b.diz(e(pessoa(1))); await ve(a, 'e'); await ve(b, 'acordou'); a.sai(); await ve(b, 'tchau'); const c = await J('fant'); await passou(c, b); return !b.m.some(q => q.t === 'some' || q.t === 'dono');
  },
  // aba escondida no meio da perseguição: a polícia some para os outros e não volta
  async 'S-POLICIA'() { const a = await J('pm'), b = await J('pm'); b.diz(e(pessoa(1))); await ve(a, 'e'); a.diz(e(pessoa(1), [], { v: [rua('p1', { r: 1, k: 1, f: 1 })] })); exige((await ve(b, 'e')).v?.length === 1, 'b não viu o policial'); a.diz({ t: 'fora' }); exige((await ve(b, 'some')).ids[0] === 'p1', 'sumiu outro'); for (let i = 0; i < 5; i++) a.diz(e(pessoa(1), [], { v: [rua('p1')] })); await passou(a, b); return b.m.filter(q => q.t === 'e').length === 5 && b.m.every(q => !q.v && !q.vs); },
  // um sai e outro entra no mesmo instante, muitas vezes: o número só pode voltar depois do tchau de quem o tinha
  async 'S-CORRIDA'() {
    let trocou = 0, voltas = 0; await Promise.all(Array.from({ length: 8 }, async (_, k) => { const b = await J('corre' + k); let a = await J('corre' + k); for (const f = performance.now() + SONO; performance.now() < f;) { b.m.length = 0; const i = a.ola.i; a.sai(); a = await J('corre' + k); let o = []; for (const g = performance.now() + 5000; performance.now() < g && o.length < 2; await espera(5)) o = b.m.filter(q => q.t === 'chega' || q.t === 'tchau').map(q => q.t + q.i); voltas++; if (o.length < 2) corrida.falta++; else if (a.ola.i !== i) corrida.outro++; else if (o[0] === 'chega' + i) { trocou++; corrida.ordem ??= o.join(' > '); } } }));
    corrida.voltas = voltas; corrida.trocou = trocou; if (corrida.falta) throw new Error(`${corrida.falta} trocas sem resposta em 5 s`); return trocou > 0;
  },
};
const corrida = { voltas: 0, outro: 0, falta: 0 };
const r = Object.fromEntries(await Promise.all(Object.entries(casos).map(async ([k, f]) => [k, await f().catch(x => (console.log('#', k, x.message), null))])));
console.log('# corrida:', JSON.stringify(corrida));
const v = k => r[k] === null ? 'OPEN' : r[k] ? 'REFUTED' : 'TESTED';
relata([
  ['S-SONO-SOME', v('S-SONO-SOME'), 'REFUTED', 'depois de dormir, a sala ainda tem todo carro em que alguém está'],
  ['S-SONO-ROUBA', v('S-SONO-ROUBA'), 'REFUTED', 'depois de dormir, ninguém toma o volante de quem está dirigindo'],
  ['S-SONO-FANTASMA', v('S-SONO-FANTASMA'), 'REFUTED', 'quem sai leva embora o que simulava na tela dos outros'],
  ['S-POLICIA', v('S-POLICIA'), 'REFUTED', 'a polícia que um jogador simula é a mesma que os outros veem'],
  ['S-CORRIDA', v('S-CORRIDA'), 'TESTED', `quem entra no instante em que outro sai não herda o número antes do tchau (${corrida.voltas} trocas, ${corrida.outro} com a saída ainda a caminho)`],
]); process.exit();
