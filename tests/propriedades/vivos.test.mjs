// Consertos em código que segue no ar e que tinham sido dados por perdidos pelo título: a rua, a abertura, o painel, a folha de estilo e a página.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import zlib from 'node:zlib'; import { abreJogo, importa, le, paraTodo, Sorte } from './base.mjs';
import { anda, g, noJogo, V } from './cidade.mjs';

const CAMERA = 16; // a tecla C
const passos = (j, n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { j.e.jogo_perdoa(j.j); j.passo(dt); } };

// ---- a rua
/** Alguém do trânsito vindo reto, depressa e sem nada na frente, ou -1. */
const quemVem = () => { for (let i = 0; i < g.n(14); i++) { if (V(i, 4) !== 2 || V(i, 3) > 60 || V(i, 5) < 6.5 || V(i, 10) !== 0) continue; const a = V(i, 2), s = Math.sin(a), c = Math.cos(a); let livre = true; for (let k = 0; k < g.n(14); k++) if (k !== i) { const x = V(k, 0) - V(i, 0), z = V(k, 1) - V(i, 1), f = x * s + z * c; if (f > -8 && f < 40 && Math.abs(x * c - z * s) < 2.6) livre = false; } if (livre) return i; } return -1; };
const acha = n => { for (let i = 0; i < g.n(14); i++) if (V(i, 14) === n) return i; return -1; };
let chegadas = 0;
test('970206d7: quem vem dirigindo espera atrás do carro em que alguém está entrando, sem bater nem empurrar', () => paraTodo(7, s => ({ l: s.um([[60, -85], [-42, -140], [200, -60], [41, -28]]), roda: s.inteiro(40, 90), folga: s.entre(0, 6) }), noJogo((g, { l, roda, folga }) => {
  if (g.n(7) === 0) { g.e.jogo_carro(g.j); anda(90); } assert.equal(g.n(7), 1, 'não desceu do carro'); g.vai(...l); anda(roda, .05);
  const q = quemVem(); if (q < 0) return; const n = V(q, 14), a = V(q, 2), D = Math.min(32, Math.max(19, 8 + V(q, 5) ** 2 / 10)) + folga, x = V(q, 0) + Math.sin(a) * D, z = V(q, 1) + Math.cos(a) * D, y = a - 1.57;
  g.e.jogo_vai(g.j, x - Math.sin(y) * 6, z - Math.cos(y) * 6, y, 15); if (!g.e.jogo_surge(g.j, 0)) return; const u = V(g.n(14) - 1, 14); if (acha(n) < 0) return; const o = acha(u), era = [V(o, 0), V(o, 1)];
  g.e.jogo_vai(g.j, x + Math.cos(a) * 1.9, z - Math.sin(a) * 1.9, a, 15); g.e.jogo_carro(g.j); let perto = 99, pancada = 0, caiu = false;
  for (let i = 0; i < 55; i++) { anda(1, .033); const e = acha(u), w = acha(n); if (e < 0 || w < 0 || g.n(7) === 0) break; if (Math.hypot(V(e, 0) - era[0], V(e, 1) - era[1]) > .02) pancada = Math.max(pancada, V(e, 5)); caiu ||= g.n(49) > 0; perto = Math.min(perto, Math.hypot(V(e, 0) - V(w, 0), V(e, 1) - V(w, 1))); }
  if (perto > 9) return; chegadas++; assert.ok(pancada <= .8, `bateram no carro e o empurraram a ${pancada.toFixed(1)} m/s`); assert.ok(!caiu, 'derrubaram quem estava entrando');
})).then(() => assert.ok(chegadas >= 3, `só ${chegadas} chegaram perto: o caso não prova nada`)));

// ---- o carro por dentro
test('149e4647: carro cujo painel e volante ainda não chegaram é visto de fora, e por dentro quando chegam', () => paraTodo(3, s => ({ tipo: s.um([0, 1, 2, 3, 4, 5]), l: s.um([[60, -85], [41, -28], [200, -60]]) }), ({ tipo, l }) => {
  const presos = []; let k = 600; // o interior do veículo k vem no arquivo k.perto.bin, com o número 600+k
  const j = abreJogo({ troca: (u, b) => { if (!u.includes('.perto.bin')) return b; presos.push(b); return null; } }); j.e.jogo_estado(j.j, 1); j.passo();
  j.vai(...l, 0, 15); for (let i = 0; i < 300 && !j.e.jogo_surge(j.j, tipo); i++) passos(j, 1);
  // o veículo é seguido pelo número dele, porque os da rua entram e saem da lista
  const num = j.e.jogo_veiculo(j.j, j.n(14) - 1, 14), V = k => { for (let i = 0; i < j.n(14); i++) if (j.e.jogo_veiculo(j.j, i, 14) === num) return j.e.jogo_veiculo(j.j, i, k); assert.fail('o veículo sumiu: o caso não prova nada'); };
  j.e.jogo_vai(j.j, V(0) + Math.cos(V(2)) * 1.9, V(1) - Math.sin(V(2)) * 1.9, V(2), 15); passos(j, 5); j.e.jogo_carro(j.j); for (let i = 0; i < 600 && (j.n(7) !== 0 || i < 120); i++) passos(j, 1); assert.equal(j.n(7), 0, 'não entrou: o caso não prova nada');
  const longe = () => Math.hypot(j.n(70) - V(0), j.n(72) - V(1));
  for (let modo = 0; modo < 3; modo++) { j.e.jogo_tecla(j.j, CAMERA, 1); j.e.jogo_tecla(j.j, CAMERA, 0); passos(j, 2); } // a terceira é a de dentro
  passos(j, 30); assert.ok(presos.length, 'o interior não foi pedido: o caso não prova nada'); assert.ok(longe() > 2, `a câmera está a ${longe().toFixed(2)} m do meio de um carro sem painel nem volante`);
  k += V(3); for (const b of presos) j.entrega(k, b[0] === 31 && b[1] === 139 ? zlib.gunzipSync(b) : b); passos(j, 60); assert.ok(longe() < 1.5, `com o interior em mãos a câmera ficou a ${longe().toFixed(1)} m: o caso não prova nada`);
}));

// ---- a abertura
/** Abre o jogo com os pedidos da abertura saindo na ordem de `s`, e um deles só depois de `atraso` quadros. */
function abreFora(s, atraso) {
  const Era = WebAssembly.Instance, fila = []; let quadros = 0, juntando = true, preso = null, cedo = null, e;
  WebAssembly.Instance = function (m, imp) {
    // o endereço é guardado já na chamada: os montados na hora somem da memória do jogo logo depois
    const env = { ...imp.env }, chama = ([k, id, u]) => { const p = e.blood_alloc(u.length, 1) >>> 0; new Uint8Array(e.memory.buffer).set(u, p); imp.env[k](id, p, u.length); };
    for (const k of ['pagina_pede', 'pagina_pede_pontos']) env[k] = (id, p, n) => juntando ? fila.push([k, id, new Uint8Array(e.memory.buffer, p >>> 0, n).slice()]) : imp.env[k](id, p, n);
    e = new Era(m, { env }).exports;
    // sem jogo_aceita a página entrega tudo como chega, e quem veio antes da vez tem que esperar dentro do jogo
    return { exports: { ...e, jogo_aceita: null, jogo_novo: () => { const j = e.jogo_novo(); juntando = false; assert.ok(fila.length > 10, 'a abertura não pediu arquivo: o caso não prova nada'); for (let i = fila.length - 1; i > 0; i--) { const k = s.inteiro(0, i); [fila[i], fila[k]] = [fila[k], fila[i]]; } preso = fila.pop(); fila.forEach(chama); return j; }, jogo_passo: (...a) => { if (++quadros === atraso) chama(preso); e.jogo_passo(...a); if (quadros <= atraso && e.jogo_numero(a[0], 50) === 1) cedo ??= quadros; } } };
  };
  try { const j = abreJogo(); return { j, cedo, quadros }; } finally { WebAssembly.Instance = Era; }
}
let certo = null;
const CHAO = j => Array.from({ length: 40 }, (_, i) => { const s = new Sorte(i + 5), x = s.entre(-150, 250), z = s.entre(-250, 100); return [j.e.jogo_altura(j.j, x, z).toFixed(2), j.e.jogo_piso(j.j, x, z)]; });
test('fc2bc969: os arquivos chegam em qualquer ordem, o jogo só abre com todos, e a cidade sai igual', () => paraTodo(2, s => ({ semente: s.inteiro(1, 1e9), atraso: s.inteiro(150, 250) }), ({ semente, atraso }) => {
  certo ??= CHAO(abreJogo()); const { j, cedo, quadros } = abreFora(new Sorte(semente), atraso);
  assert.equal(cedo, null, `abriu no quadro ${cedo}, sem o arquivo que só chegou no ${atraso}`); assert.ok(quadros > atraso, 'o arquivo atrasado nem fez falta: o caso não prova nada'); assert.deepEqual(CHAO(j), certo);
}));

// ---- o que a página faz com o que o jogo manda
const estilo = () => le('game/blood/dedo.css').toString();
const elemento = () => { const marcas = new Set(); const e = { marcas, style: { setProperty() { } }, dataset: {}, children: [], classList: { toggle: (n, on = !marcas.has(n)) => { on ? marcas.add(n) : marcas.delete(n); }, add: n => marcas.add(n), remove: n => marcas.delete(n), contains: n => marcas.has(n) }, append() { }, querySelector: () => elemento(), addEventListener() { }, setAttribute() { }, getContext: () => null }; e.firstChild = { textContent: '' }; return e; };
/** Os elementos da página pelo nome, criados quando alguém pergunta. */
const paginaDeMentira = () => { const por = {}, $ = i => por[i] ??= Object.assign(elemento(), { children: Array.from({ length: 5 }, elemento) }); Object.assign(globalThis, { window: globalThis, location: new URL('http://localhost/blood/?sem=cedo'), matchMedia: () => ({ matches: false }), document: { getElementById: $, createElement: () => elemento(), body: $('body'), documentElement: $('html'), addEventListener() { } } }); globalThis.localStorage ??= {}; return $; };

test('149e4647: com estrelas a página marca o quadro de procurado, que é o que tira o dinheiro de baixo dele', async () => {
  const { ligaPainel } = await semRede('game/blood/painel.js'), $ = paginaDeMentira(), p = ligaPainel({ nomes: () => 'a', avisa() { }, balcao: { guarda() { } }, guardaForma() { } });
  await paraTodo(300, s => ({ estrelas: s.sim(.4) ? 0 : s.inteiro(1, 5), foge: +s.sim(), em: s.inteiro(0, 2) }), ({ estrelas, foge, em }) => {
    const d = Array(32).fill(0); d[0] = 100; d[1] = estrelas; d[2] = foge; d[5] = em; p.recebe(d); assert.equal($('tr').marcas.has('on'), estrelas > 0, `${estrelas} estrelas e o quadro ${$('tr').marcas.has('on') ? 'marcado' : 'sem marca'}`);
  });
});

// as duas regras que escondem uma coisa atrás da outra no celular, lidas como o navegador lê: marcas do corpo, depois o elemento
const visivel = (css, id, corpo) => { let v = true; for (const [, sel, decl] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const m = /visibility:(hidden|visible)/.exec(decl); if (!m) continue; for (const um of sel.split(',')) { const q = /^((?:\.[\w-]+)+) #([\w-]+)$/.exec(um.trim()); if (q && q[2] === id && q[1].slice(1).split('.').every(c => corpo.includes(c))) v = m[1] === 'visible'; } } return v; };
test('911028a8: no celular, com a lista do comércio aberta o cartão do pedido não fica por baixo dela, e volta quando ela fecha', () => paraTodo(100, s => ({ outras: ['jogando', 'dentro', 'capacete', 'semrelogio'].filter(() => s.sim()), aberta: s.sim() }), ({ outras, aberta }) => {
  const corpo = ['dedo', ...outras, ...(aberta ? ['nobalcao'] : [])]; assert.equal(visivel(estilo(), 'ped', corpo), !aberta, `lista ${aberta ? 'aberta' : 'fechada'}: cartão ${visivel(estilo(), 'ped', corpo) ? 'à mostra' : 'escondido'}`);
}));

test('9b633e68: com a lista do comércio aberta, os avisos passam por cima dela', () => {
  const css = estilo(), lista = +/#balcao\{[^}]*z-index:(\d+)/.exec(css)?.[1], hud = /\.nobalcao #hud\{[^}]*z-index:(\d+)/.exec(css)?.[1];
  assert.ok(lista, 'a lista não tem camada: o caso não prova nada'); assert.ok(+hud > lista, `avisos na camada ${hud ?? 'de sempre'}, a lista na ${lista}`);
});

test('7ffb8b42: no celular, o dedo numa barra das Opções não pega a barra da linha de baixo', () => {
  const linha = +/\.row\{[^}]*min-height:([\d.]+)em/.exec(le('game/menu.css'))[1], r = /html\.toque \.row input\[type=range\]\{([^}]*)\}/.exec(estilo()); assert.ok(linha && r, 'não achei a linha ou a barra: o caso não prova nada');
  const alto = /(?:^|;)height:([\d.]+)(em|px)/.exec(r[1]), margem = /margin:(-?[\d.]+)(em|px)/.exec(r[1]);
  return paraTodo(100, s => s.entre(11, 26), letra => { const px = m => +m[1] * (m[2] === 'em' ? letra : 1), passa = (px(alto) - linha * letra) / 2; assert.ok(passa <= .01, `com letra de ${letra.toFixed(0)} px a área de toque passa ${passa.toFixed(1)} px da linha, em cima e embaixo`); assert.ok(px(alto) + 2 * px(margem) < px(alto), 'a margem não encolhe a barra'); });
});

test('4a574a7d: a pausa escurece o painel por si, sem depender do desfoque, que celular deixa preto ou transparente', () => {
  const regra = /#menu\.pause \.tab\{([^}]*)\}/.exec(le('game/menu.css'))?.[1]; assert.ok(regra, 'o painel da pausa não tem regra própria');
  assert.match(regra, /(^|;)backdrop-filter:none/); const fundo = /background:rgba\([^)]*,\s*([\d.]+)\)/.exec(regra); assert.ok(fundo && +fundo[1] >= .75, `fundo da pausa: ${fundo?.[0] || 'nenhum'}`);
});

for (const [commit, regra] of [['3a5b2d05', 'as folhas de estilo vão sem marca de junção e com as chaves fechadas'], ['1bfd1052', 'nenhuma junção deixa um bloco repetido na folha de estilo']]) test(`${commit}: ${regra}`, () => {
  for (const f of ['game/blood/dedo.css', 'game/menu.css', 'game/sala.css', 'game/drone.css', 'game/blood/oficina.css']) {
    const css = le(f).toString(); assert.ok(css.length > 100, `${f} vazio: o caso não prova nada`);
    if (commit === '3a5b2d05') { assert.doesNotMatch(css, /^(<{7}|={7}|>{7})/m, `${f} com marca de junção`); let n = 0; for (const c of css.replace(/\/\*[\s\S]*?\*\//g, '')) { n += c === '{' ? 1 : c === '}' ? -1 : 0; assert.ok(n >= 0, `${f}: chave fechada sem abrir`); } assert.equal(n, 0, `${f}: ${n} chaves sem fechar`); continue; }
    const linhas = css.split('\n').filter(l => l.length > 60 && l.includes('{')), rep = linhas.filter((l, i) => linhas.indexOf(l) !== i); assert.deepEqual(rep.map(l => l.slice(0, 60)), [], `${f}: regra escrita duas vezes`);
  }
});

// ---- falas
const GIRIA = /(?<![\p{L}])(tchê|bah|capaz|barbaridade|guri|guria|piá|tri|bagual|tás|tolo|istepô|és)(?![\p{L}])/iu;
test('dafea66e: ninguém fala gíria gaúcha nem manezinho', async () => {
  const f = await importa('game/js/falas.js'), tudo = []; const junta = x => { if (typeof x === 'string') tudo.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(junta); }; junta([f.FALA, f.OI, f.MEDO, f.POLICIA, f.PAPO, ['ve', 'ne'].map(d => ['OI', 'FALA', 'MEDO'].map(q => f.fala(d, q)))]);
  assert.ok(tudo.length > 80, `só ${tudo.length} falas: o caso não prova nada`); assert.deepEqual(tudo.filter(t => GIRIA.test(t)), []);
});

// ---- depois de uma queda
test('345d1e17: se a página fechou sozinha, abre de novo no gráfico leve, e o resto das opções fica', async () => {
  paginaDeMentira(); const { confere } = await importa('game/blood/diario.js');
  await paraTodo(200, s => ({ opt: { q: s.inteiro(0, 2), sens: s.entre(.3, 2.5), vol: s.u(), ...(s.sim(.7) ? { esc: s.um([.6, .75, 1, 1.25]) } : {}) }, saiu: +s.sim(.3) }), async ({ opt, saiu }) => {
    globalThis.localStorage = { gtasl_opt: JSON.stringify(opt), ludgero_blood_diario: JSON.stringify({ saiu, vezes: 1, etapa: 'cidade', seg: 3, versao: 'x' }) }; await confere('x'); const fica = JSON.parse(localStorage.gtasl_opt);
    if (saiu) return assert.deepEqual(fica, opt, 'saiu de propósito e as opções mudaram'); assert.equal(fica.q, 0, 'voltou no gráfico em que caiu'); assert.deepEqual([fica.sens, fica.vol], [opt.sens, opt.vol]);
  });
});
test('8e6be1c3: depois de uma queda a escala de resolução escolhida volta ao inicial', async () => {
  paginaDeMentira(); const { confere } = await importa('game/blood/diario.js');
  await paraTodo(100, s => ({ q: s.inteiro(0, 2), esc: s.um([.5, .75, 1, 1.25, 1.5]) }), async opt => {
    globalThis.localStorage = { gtasl_opt: JSON.stringify(opt), ludgero_blood_diario: JSON.stringify({ saiu: 0, vezes: 1 }) }; await confere('x'); assert.ok(!('esc' in JSON.parse(localStorage.gtasl_opt)), `a escala ${opt.esc} ficou guardada`);
  });
});

// ---- os arquivos pela rede
let rede = null;
/** Importa um módulo que puxa rede.js sem deixar o relógio dele de pé, nem sair atrás do jogo.wasm. */
async function semRede(f) {
  paginaDeMentira(); const era = { s: globalThis.setInterval, f: globalThis.fetch }; globalThis.setInterval = () => 0; globalThis.fetch = () => new Promise(() => { });
  try { return await importa(f); } finally { globalThis.setInterval = era.s; globalThis.fetch = era.f; }
}
const comRede = async (fetch, f) => { const era = { t: globalThis.setTimeout, f: globalThis.fetch, w: console.warn }; globalThis.fetch = fetch; globalThis.setTimeout = ok => era.t(ok, 0); console.warn = () => { }; try { return await f(); } finally { globalThis.setTimeout = era.t; globalThis.fetch = era.f; console.warn = era.w; } };
test('5e43674b: arquivo que não vem é pedido de novo até vir, seja erro do servidor, rede caída ou resposta vazia', async () => {
  rede ??= await semRede('game/blood/rede.js');
  await paraTodo(60, s => ({ falhas: Array.from({ length: s.inteiro(1, 6) }, () => s.um(['erro', 'queda', 'vazio'])), bytes: Array.from({ length: s.inteiro(1, 40) }, () => s.inteiro(0, 255)) }), async ({ falhas, bytes }) => {
    let k = 0; const b = await comRede(async () => { const como = falhas[k++]; if (como === 'queda') throw new TypeError('rede'); return como === 'erro' ? new Response('', { status: 503 }) : new Response(new Uint8Array(como === 'vazio' ? [] : bytes)); }, () => rede.busca('nao_existe.bin'));
    assert.deepEqual([...new Uint8Array(await b.arrayBuffer())], bytes, `depois de ${falhas.join(', ')}`);
  });
});

// ---- o mapa grande
test('a8816365: fechar o mapa da cidade devolve a memória dos desenhos feitos', async () => {
  await semRede('game/blood/mapa.js'); const $ = paginaDeMentira(), telas = []; const nada = new Proxy(function () { }, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 9 : nada, set: () => true, apply: () => nada });
  const tela = () => { const c = Object.assign(elemento(), { width: 0, height: 0 }); c.getContext = () => new Proxy({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) }, { get: (o, k) => o[k] ?? nada, set: () => true }); telas.push(c); return c; };
  document.createElement = tela; const mapa = tela(); document.getElementById = i => i === 'map' ? mapa : $(i);
  Object.assign(globalThis, { Path2D: class { moveTo() { } lineTo() { } closePath() { } addPath() { } }, TELA: { w: 800, h: 400, x: () => 0, y: () => 0 }, devicePixelRatio: 1, requestAnimationFrame: f => setImmediate(f), addEventListener() { } });
  const { ligaMapa } = await importa('game/blood/mapa.js'), onde = { x: 0, z: 0, yaw: 0, marcas: [] }, m = ligaMapa({ onde: () => onde, marca() { }, solta() { }, nomes: () => 'a' });
  await comRede(async () => new Response(le('game/blood/mapa.bin')), async () => {
    await paraTodo(3, s => [s.entre(-900, 900), s.entre(-900, 900)], async ([x, z]) => {
      Object.assign(onde, { x, z }); telas.length = 1; let cresce; try { await m.abre(true); for (const fim = Date.now() + 5000; telas.length < 2 && Date.now() < fim;) await new Promise(ok => setImmediate(ok)); cresce = telas.length; } finally { await m.abre(false); }
      assert.ok(cresce > 1, 'o mapa não fez desenho nenhum: o caso não prova nada');
      const sobra = telas.filter(c => c.width || c.height); assert.deepEqual(sobra.map(c => `${c.width}×${c.height}`), [], `${sobra.length} de ${cresce} desenhos ficaram`);
    });
  });
});
