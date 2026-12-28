// O quadro movido (blood/jogo/dobra.blood), a sombra feita aos pedaços, o chão que chega curto e o texto dos programas.
// Não há placa: o que se olha é o que o jogo pede a ela, ouvindo as chamadas gl_* que saem do jogo.wasm.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { gunzipSync } from 'node:zlib';
import { abreJogo, le, importa, paraTodo } from './base.mjs';

// ---- o jogo com um ouvido na placa
const POUCOS = /^gl_(elementos|elementos_curtos)$/, VARIOS = /^gl_varios(_curtos)?$/;
/** `placa`: os programas que o jogo compilou, e o que ele avisar em `ouve(nome, args, volta)`. */
function abre(opcoes = {}, cansa = false) {
  const Antes = WebAssembly.Instance, placa = { programas: [], ouve: null, chegou: null }; let mem;
  const texto = (p, n) => Buffer.from(new Uint8Array(mem.buffer, p >>> 0, n >>> 0)).toString();
  const camadas = new Map(), presa = {}; let preso = 0, usado = 0;
  WebAssembly.Instance = function (m, { env }) {
    // `cansa`: no navegador o relógio anda dentro do quadro, aqui não, e um laço que espera o tempo acabar não voltaria nunca. Depois de 40 perguntas ele dispara
    let perguntas = 0; if (cansa) { const agora = env.pagina_agora; env = { ...env, pagina_agora: () => agora() + Math.max(0, ++perguntas - 40) * 50 }; }
    const ouvido = Object.fromEntries(Object.entries(env).map(([nome, f]) => [nome, !nome.startsWith('gl_') ? f : (...a) => {
      const volta = f(...a);
      if (/^gl_(pede_)?programa$/.test(nome)) placa.programas.push({ id: volta, vs: texto(a[0], a[1]), fs: texto(a[2], a[3]) });
      else if (nome === 'gl_liga_alvo' && a[0] !== undefined) preso = a[1];
      else if (nome === 'gl_alvo_camada') camadas.set(preso, { tex: a[1], n: a[2] });
      else if (nome === 'gl_liga_tex') presa[a[1]] = a[2];
      else if (nome === 'gl_usa') usado = a[0];
      placa.ouve?.(nome, a, { alvo: camadas.get(preso), presa, usado, mem });
      return volta;
    }]));
    const feito = new Antes(m, { env: ouvido }).exports; mem = feito.memory;
    return { exports: { ...feito, jogo_passo: (...a) => { perguntas = 0; return feito.jogo_passo(...a); }, jogo_chegou: (j, id, total, p, n) => { placa.chegou?.(id, total, Buffer.from(new Uint8Array(mem.buffer, p >>> 0, n))); return feito.jogo_chegou(j, id, total, p, n); } } };
  };
  try { const g = abreJogo(opcoes); g.placa = placa; g.e.jogo_estado(g.j, 1); g.passo(); return g; } finally { WebAssembly.Instance = Antes; }
}
let dirigindo; // um jogo só para as cenas de carro: abrir e entrar no carro é a parte cara
const passa = (g, n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) { g.e.jogo_perdoa(g.j); g.passo(dt); } };
const movido = g => g.n(55) > 0, camera = g => [g.n(70), g.n(71), g.n(72)], longe = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const toca = (g, k) => { g.e.jogo_tecla(g.j, k, 1); g.e.jogo_tecla(g.j, k, 0); };
const V = (g, i, k) => g.e.jogo_veiculo(g.j, i, k), meu = g => { for (let i = 0; i < g.n(14); i++) if (V(g, i, 4) === 1) return i; };
const liga = g => { g.e.jogo_dobra_vezes(g.j, 1); g.e.jogo_dobra(g.j, 1); for (let i = 0; !g.e.jogo_dobra_pronta(g.j); i++) { assert.ok(i < 200, 'o quadro movido nunca ficou pronto: o caso não prova nada'); passa(g); } };
/** A rodovia reta: `m` metros adiante do começo do trecho. */
const naEstrada = (g, m) => g.e.jogo_poe(g.j, 560.6 + .9973 * m, -314.6 - .0733 * m, 1.6442);
/** No Fusca do jogador, parado na rodovia, com o quadro movido ligado. */
function noCarro() {
  if (dirigindo) return dirigindo;
  const g = abre(); g.vai(g.n(11) + 1.5, g.n(12)); passa(g, 40); g.e.jogo_carro(g.j); for (let i = 0; i < 400 && g.n(7); i++) passa(g);
  assert.equal(g.n(7), 0, 'não entrou no carro: o caso não prova nada');
  g.e.jogo_tempo(g.j, 0, 15); for (let i = 0; i < 90 || g.n(0) !== 1; i++) { assert.ok(i < 900, 'a rodovia não ficou pronta'); naEstrada(g, 40); passa(g, 1, 1 / 45); }
  liga(g); return dirigindo = g;
}
/** Anda pela rodovia a `v` m/s, um quadro de cada vez, com o tempo que `dt(o anterior foi movido?)` der; `cada` vê cada um. */
const roda = (g, v, quadros, dt, cada) => { let m = 40; for (let i = -20; i < quadros; i++) { const t = dt(movido(g)); m += v * t; naEstrada(g, m); passa(g, 1, t); if (i >= 0) cada?.(i); } };

// ---- quadro movido
test('183cb5a3: a placa monta os programas do quadro movido um de cada vez, com folga', () => {
  const g = abre({ peso: 3 }), antes = g.placa.programas.length, primeiro = new Map(); let quadro = 0;
  g.e.jogo_dobra(g.j, 1); const dele = new Set(g.placa.programas.slice(antes).map(p => p.id));
  g.placa.ouve = (nome, a, { usado }) => { if (nome === 'gl_pontos' && dele.has(usado) && !primeiro.has(usado)) primeiro.set(usado, quadro); };
  for (; quadro < 200; quadro++) passa(g);
  assert.equal(dele.size, 3, 'na placa fraca são três programas: o caso não prova nada'); assert.equal(primeiro.size, 3, `só ${primeiro.size} dos três desenharam uma vez antes de valer`);
  const q = [...primeiro.values()].sort((a, b) => a - b); assert.ok(q[1] - q[0] >= 6 && q[2] - q[1] >= 6, `os programas desenharam pela primeira vez nos quadros ${q}: juntos, param o jogo`);
});

test('f3f3e72e: com um quadro longo e um curto, dirigindo, a imagem continua sendo movida', () => {
  const g = noCarro();
  return paraTodo(4, s => ({ v: s.entre(8, 11), longo: s.entre(.035, .05), curto: s.entre(.006, .01) }), ({ v, longo, curto }) => {
    let movidos = 0; roda(g, v, 60, era => era ? curto : longo, () => { if (movido(g)) movidos++; });
    assert.ok(movidos >= 23, `só ${movidos} de 60 quadros movidos: a câmera que andou num quadro longo foi recusada`);
  });
});

test('183cb5a3: o segundo quadro movido nunca fica a mais de 0,9 m do pintado', async () => {
  const g = noCarro(); g.e.jogo_dobra_vezes(g.j, 2); let segundos = 0;
  try {
    await paraTodo(5, s => s.um([s.entre(10, 22), s.entre(28, 45)]), v => {
      let pintado = null; roda(g, v, 80, () => 1 / 57, () => {
        if (!movido(g)) { pintado = camera(g); return; }
        if (!pintado) return; const d = longe(camera(g), pintado);
        if (g.n(55) === 2) { segundos++; assert.ok(d <= .92, `segundo quadro movido a ${d.toFixed(2)} m do pintado, a ${(v * 3.6).toFixed(0)} km/h: o poste sai em dobro`); }
      });
    });
    assert.ok(segundos > 20, `só ${segundos} segundos movidos: o caso não prova nada`);
  } finally { g.e.jogo_dobra_vezes(g.j, 1); }
});

test('cbe4809f: dirigindo depressa, a sombra de perto é pintada uma vez por quadro inteiro e nenhuma no movido', () => {
  const g = noCarro(), guarda = new Set(); let copias = 0;
  g.placa.ouve = (nome, a, { alvo, presa }) => {
    // a cópia do mapa guardado para a faixa de perto: um desenho na camada 0 de um mapa, lendo o outro
    if (nome !== 'gl_pontos' || !alvo) return; const lido = presa[0x8C1A]; if (lido && lido !== alvo.tex) { guarda.add(lido); if (alvo.n === 0) copias++; }
  };
  return paraTodo(4, s => s.entre(12, 38), v => {
    let movidos = 0, m = 0; let antes = 0;
    roda(g, v, 70, () => { antes = copias; return 1 / 45; }, () => {
      const n = copias - antes; if (movido(g)) { movidos++; m += n; assert.equal(n, 0, `a ${(v * 3.6).toFixed(0)} km/h a sombra de perto foi pintada no quadro movido, e de novo no inteiro`); } else assert.equal(n, 1, `quadro inteiro com a sombra de perto pintada ${n} vezes`);
    });
    assert.ok(movidos > 15, `só ${movidos} movidos: o caso não prova nada`);
  }).then(() => assert.equal(guarda.size, 1, 'não achou o mapa guardado: o caso não prova nada')).finally(() => g.placa.ouve = null);
});

test('91c34c93: carro que passa colado mantém o quadro inteiro por um quarto de segundo ou mais, e depois volta a mover', () => {
  const g = noCarro(), i = meu(g), outros = [...Array(g.n(14)).keys()].filter(k => k !== i);
  return paraTodo(5, s => ({ k: s.um(outros), lado: s.sim() ? 1 : -1 }), ({ k, lado }) => {
    const fica = l => { naEstrada(g, 40); g.e.jogo_encosta(g.j, i, k, l); passa(g, 1, 1 / 60); };
    for (let q = 0; q < 90; q++) fica(lado);
    let antes = 0; for (let q = 0; q < 10; q++) { fica(lado); if (movido(g)) antes++; }
    assert.ok(antes >= 4, `com o outro carro parado só ${antes} de 10 foram movidos: o caso não prova nada`);
    for (let q = 0; !movido(g); q++) { assert.ok(q < 60, 'parado o outro, a imagem não voltou a ser movida'); fica(lado); }
    let inteiros = 0; for (let q = 0; q < 60; q++) { fica(q % 2 ? lado : -lado); if (movido(g)) break; inteiros++; } // pula de um lado ao outro: está sempre passando
    assert.ok(inteiros >= 16, `com um carro passando colado, só ${inteiros} quadros inteiros antes de voltar a mover`);
    assert.ok(inteiros <= 30, `${inteiros} quadros inteiros seguidos: quem anda ao lado não pode tirar o ganho o tempo todo`);
  });
});

test('4e4073df: olho que pula no banco do carro pede o quadro inteiro', async () => {
  const g = noCarro(), i = meu(g), dentro = () => Math.hypot(g.n(70) - V(g, i, 0), g.n(72) - V(g, i, 1)) < .4 && g.n(71) - V(g, i, 11) < 1.35;
  const parado = () => { naEstrada(g, 40); passa(g, 1, 1 / 60); }, troca = () => { toca(g, 16); for (let q = 0; q < 60; q++) parado(); };
  for (let t = 0; t < 6 && !dentro(); t++) troca();
  assert.ok(dentro(), 'não chegou à vista de dentro: o caso não prova nada');
  const olho = () => [g.n(70) - V(g, i, 0), g.n(71) - V(g, i, 11), g.n(72) - V(g, i, 1)];
  let pulos = 0, movidos = 0;
  try {
    // acelera e freia: a cabeça vai para trás e para a frente no banco
    await paraTodo(4, s => ({ forca: s.entre(.55, .7), vez: s.inteiro(4, 6) }), ({ forca, vez }) => {
      let v = 0, sentido = 1, pintado = null; naEstrada(g, 40);
      for (let q = 0; q < 90; q++) {
        if (q && q % vez === 0) sentido = -sentido; v = Math.max(0, v + sentido * forca); g.e.jogo_empurra(g.j, i, v); passa(g, 1, .05);
        const c = olho(), d = pintado ? longe(c, pintado) : 0; if (d > .022) pulos++;
        if (!movido(g)) { pintado = c; continue; }
        // o limite é 1,5 cm; a folga é do carro que afunda na suspensão
        if (pintado) { movidos++; assert.ok(d <= .02, `quadro movido com o olho ${(d * 100).toFixed(1)} cm fora de onde foi pintado`); }
      }
    });
    assert.ok(pulos > 20 && movidos > 30, `${pulos} pulos e ${movidos} movidos: o caso não prova nada`);
  } finally { for (let t = 0; t < 6 && dentro(); t++) troca(); }
});

test('8c90bcec: onde mover a imagem não rende, o jogo não fica com ela ligada; em quem segura 60, nunca liga', async () => {
  globalThis.window ??= globalThis; globalThis.location ??= new URL('http://localhost/blood/'); globalThis.document ??= { getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], body: { dataset: {}, classList: { contains: () => false } }, addEventListener() { } }; globalThis.localStorage ??= {};
  const { ritmo } = await importa('game/blood/comando.js');
  await paraTodo(200, s => ({ ms: s.sim() ? s.entre(8, 17) : s.entre(26, 70), tranco: s.entre(.95, 1.05) }), ({ ms, tranco }) => {
    let ligada = false, com = 0, t = 0, ligou = 0; const r = ritmo(null, sim => { if (sim && !ligada) ligou++; ligada = sim; }, () => { });
    while (t < 600e3) { const q = ms * (ligada ? tranco : 1); t += q; if (ligada) com += q; r(q); } // ligada ou não, cada quadro custa o mesmo
    if (ms < 18) assert.equal(ligou, 0, 'ligou num aparelho que segura 60'); else assert.ok(com / t < .2, `a ajuda não rende e ficou ligada ${(100 * com / t).toFixed(0)}% de dez minutos`);
  });
});

// ---- sombra e chunks
test('5f0ee80b: andando, a sombra das faixas largas vem aos pedaços, sem travar um quadro', async () => {
  const g = noCarro(), tri = { q: 0 };
  g.placa.ouve = (nome, a, { alvo, mem }) => {
    if (!alvo || !alvo.n) return; // camadas 1 e 2: as faixas do meio e de longe
    if (POUCOS.test(nome)) tri.q += a[0] / 3 * a[2]; else if (VARIOS.test(nome)) { const l = new Int32Array(mem.buffer, a[0] >>> 0, a[1]); for (let k = 1; k < l.length; k += 2) tri.q += l[k] / 3; }
  };
  g.e.jogo_peso(g.j, 3); g.e.jogo_dobra(g.j, 0);
  try {
    await paraTodo(2, s => s.entre(18, 30), v => {
      let pior = 0, soma = 0; roda(g, v, 200, () => { tri.q = 0; return 1 / 30; }, () => { pior = Math.max(pior, tri.q); soma += tri.q; });
      assert.ok(soma > 200e3, `só ${soma | 0} triângulos de sombra: nada foi refeito, o caso não prova nada`);
      assert.ok(pior < 150e3, `um quadro só pintou ${pior | 0} triângulos de sombra`);
    });
  } finally { g.placa.ouve = null; g.e.jogo_peso(g.j, 2); g.e.jogo_dobra(g.j, 1); }
});

test('5f0ee80b: chunk que chega manda as versões menores só do pedaço dele', () => {
  const g = abre(), janelas = new Set(); let menores = 0, inteiras = 0;
  g.placa.ouve = (nome, a, { presa }) => {
    if (nome === 'gl_sobe_camada') janelas.add(presa[0x8C1A]); else if (nome === 'gl_sobe_nivel') menores++;
    else if (nome === 'gl_mips' && janelas.has(presa[a[0]])) inteiras++;
  };
  return paraTodo(8, s => [s.entre(-1500, 1500), s.entre(-1500, 1500)], ([x, z]) => {
    g.vai(x, z); passa(g, 20);
    assert.equal(inteiras, 0, 'chegou um chunk e os níveis menores da janela inteira foram refeitos');
  }).then(() => assert.ok(janelas.size && menores > 0, 'nenhum chunk chegou: o caso não prova nada')).finally(() => g.placa.ouve = null);
});

// ---- chão
const PELE = le('game/blood/pele.bin'), CHAO = (() => { const d = PELE[0] === 31 ? gunzipSync(PELE) : PELE, t = d.subarray(4, 4 + d.readUInt32LE(0)); return JSON.parse(t[0] === 31 ? gunzipSync(t) : t).blocos; })();
const PLACAS = {}; for (const b of CHAO) (PLACAS[b.p] ??= []).push(b);
const meio = b => [(b.c[0] + b.c[1]) / 2, (b.c[4] + b.c[5]) / 2], SOZINHAS = CHAO.filter(b => PLACAS[b.p].length === 1);

test('7771bdb7: pedaço de chão que chega aberto ou cortado, em qualquer ponto, não para o jogo', async () => {
  let g, caso, veio, vistos = 0;
  await paraTodo(14, s => ({ b: s.sim(.7) ? s.um(SOZINHAS) : s.um(CHAO), aberto: s.sim(.7), corte: s.sim(.3) ? 1 : s.entre(.05, 1) }), c => {
    caso = c; veio = false;
    try {
      g ??= abre({ troca: (u, d) => { if (!u.startsWith('piso/')) return d; if (u === `piso/${caso.b.p}.bin`) veio = true; const x = caso.aberto && d[0] === 31 ? gunzipSync(d) : d; return x.subarray(0, Math.ceil(x.length * caso.corte)); } }, true);
      // longe primeiro, para o pedaço sair da memória e vir de novo
      const [x, z] = meio(c.b); g.vai(x > 0 ? -2000 : 2000, z > 0 ? -2000 : 2000); passa(g, 100); g.vai(x, z); passa(g, 60);
    } catch (e) { g = null; throw new Error(`o jogo parou com o chão curto: ${e.message}`); }
    if (veio) vistos++;
  });
  assert.ok(vistos >= 5, `só ${vistos} pedaços pedidos: o caso não prova nada`);
});

test('7771bdb7: pedaço de chão com uma placa só chega ao jogo fechado, como os outros', () => {
  const g = abre(), chegou = new Map(), pedidos = []; let abertos = 0;
  g.placa.chegou = (id, total, d) => { if (!chegou.has(id)) chegou.set(id, { total, d }); };
  return paraTodo(8, s => s.um(SOZINHAS), b => {
    g.vai(...meio(b)); passa(g, 60);
    const arquivo = le(`game/blood/piso/${b.p}.bin`), veio = [...chegou.values()].find(c => c.total >= 0 && c.d.subarray(0, 64).equals((arquivo[0] === 31 ? gunzipSync(arquivo) : arquivo).subarray(0, 64)));
    if (veio) abertos++; else if ([...chegou.values()].some(c => c.total === arquivo.length && c.d.subarray(0, 64).equals(arquivo.subarray(0, 64)))) pedidos.push(b.p);
    assert.ok(!veio, `piso/${b.p}.bin foi aberto pela página: o lugar da placa dentro dele deixa de valer`);
  }).then(() => assert.ok(pedidos.length > 2, 'quase nenhum pedaço chegou: o caso não prova nada'));
});

// ---- texto dos programas
/** As duas metades de cada `pow(` do texto. */
function potencias(s) {
  const l = []; for (const m of s.matchAll(/\bpow\(/g)) { let fundo = 1, i = m.index + 4, virgula = 0; for (; fundo; i++) { if (s[i] === '(') fundo++; else if (s[i] === ')') fundo--; else if (s[i] === ',' && fundo === 1) virgula ||= i; } l.push({ em: m.index, base: s.slice(m.index + 4, virgula), expoente: s.slice(virgula + 1, i - 1) }); }
  return l;
}
/** Corta `e` nos sinais de `quais` que estão fora de parênteses. */
function partes(e, quais) {
  const l = []; let fundo = 0, de = 0;
  for (let i = 0; i < e.length; i++) { if (e[i] === '(') fundo++; else if (e[i] === ')') fundo--; else if (!fundo && quais.includes(e[i]) && !(e[i] === '-' && /(^|[(*/+,=e])$/.test(e.slice(0, i)))) { l.push(e.slice(de, i)); de = i + 1; } }
  l.push(e.slice(de)); return l;
}
/** Dá para garantir, só pelo texto, que `e` não fica abaixo de zero? */
function nuncaNegativa(e, s, ate, vistos = 0) {
  e = e.trim(); if (vistos > 6) return false; const n = x => nuncaNegativa(x, s, ate, vistos + 1);
  if (partes(e, '-').length > 1) return false;
  const soma = partes(e, '+'); if (soma.length > 1) return soma.every(n);
  const fator = partes(e, '*/'); if (fator.length > 1) return fator.every(n);
  if (/^(\d+\.?\d*|\.\d+)(e-?\d+)?$/.test(e)) return true;
  const f = /^(\w*)\((.*)\)(\.[rgbaxyzw]+)?$/.exec(e);
  if (f) {
    const [, nome, dentro] = f, a = partes(dentro, ',');
    if (nome === '') return n(dentro);
    if (nome === 'max') return a.some(n);
    if (nome === 'min') return a.every(n);
    if (nome === 'clamp') return n(a[1]);
    // cor lida de foto, e o sorteio `hs1`, que é um `fract`
    return /^(abs|sqrt|exp|length|smoothstep|fract|step|hs1|texture|textureLod|texelFetch|tx_)$/.test(nome) || /^vec[234]$/.test(nome) && a.every(n)
      // função do próprio programa que só lê uma foto
      || new RegExp(`\\b${nome}\\([^)]*\\)\\{return texture`).test(s);
  }
  const nome = /^(\w+)(\.[rgbaxyzw]+)?$/.exec(e)?.[1];
  if (nome) {
    // só o que veio antes do comando em que a potência está
    const de = [...s.slice(0, s.lastIndexOf(';', ate)).matchAll(new RegExp(`(?<![\\w.])${nome}=(?!=)`, 'g'))].at(-1); if (!de) return false;
    let fundo = 0, i = de.index + de[0].length; const ini = i; for (; i < s.length; i++) { if (s[i] === '(') fundo++; else if (s[i] === ')') fundo--; if (fundo < 0 || !fundo && (s[i] === ',' || s[i] === ';')) break; }
    return nuncaNegativa(s.slice(ini, i), s, de.index, vistos + 1);
  }
  return false;
}

test('64cb350c: nenhum programa eleva a uma potência o que o arredondamento ou a borda deixam abaixo de zero', () => {
  const jogos = [abre({ celular: 0, peso: 1 }), abre({ peso: 3 }), noCarro()];
  for (const g of jogos.slice(0, 2)) { g.e.jogo_dobra(g.j, 1); g.e.jogo_tempo(g.j, 1, 22); passa(g, 120); }
  const textos = new Set(jogos.flatMap(g => g.placa.programas.flatMap(p => [p.vs, p.fs]))), ruins = new Map(); let contas = 0;
  assert.ok(textos.size > 60, `só ${textos.size} textos: o caso não prova nada`);
  for (const s of textos) for (const { em, base, expoente } of potencias(s)) {
    contas++;
    // o sino, exp(-pow((x-a)/b,2.)-...), eleva ao quadrado os dois lados de propósito
    if (expoente.trim() === '2.' && /exp\(-(pow\([^;]*?,2\.\)-)?$/.test(s.slice(Math.max(0, em - 80), em))) continue;
    // `claro` passa a cor de foto para luz: o que entra nela é sempre lido de uma foto
    if (base === '(c+.055)/1.055' && [...s.matchAll(/(?<!vec3 )\bclaro\(/g)].every(m => /^claro\((texture|textureLod|tx_)\(/.test(s.slice(m.index, m.index + 24)))) continue;
    // o ramo só é tomado com uJ.x menor que 1
    if (base === '1.-uJ.x' && s.slice(0, em).endsWith('uJ.x>=1.?1.:1.-')) continue;
    if (!nuncaNegativa(base, s, em)) ruins.set(base, expoente);
  }
  assert.ok(contas > 100, `só ${contas} potências: o caso não prova nada`);
  assert.deepEqual([...ruins].map(([b, e]) => `pow(${b},${e})`), [], 'base que pode ficar negativa: a placa devolve valor inválido, ponto preto com brilho em volta');
});
