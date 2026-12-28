// A sala copiada à mão em blood/prova/roubo_tests.blood (na_sala, Nota, Volta) contra servidor/src/sala.js rodando (estado, sai, entra).
// Percorre todo estado abstrato que o modelo alcança (existe, dono, mot, dir, ent, la) e toda mensagem abstrata, e compara a saída e
// o estado seguinte. O lado do modelo é um porte linha a linha das funções do .blood, citadas abaixo. Uso: node provas/protocolo/modelo.mjs
import { le, novaSala, conexao, fecha } from './_sala.mjs';

const fonte = le('blood/prova/roubo_tests.blood');
// o porte vale enquanto as linhas portadas estão lá do mesmo jeito
const PORTADO = [
  'let preso = s.existe && s.mot != 0 && s.mot != eu && s.la[q.to_u64()]',
  'if preso || (s.existe && s.dono != eu && s.dono != 0 && s.la[q.to_u64()] && !e.toma && !e.dirige) {',
  'if e.dirige || e.toma { n.vem[p.to_u64()].poe(Msg { t: .Nega, tem: true, dirige: s.dir, entrando: s.ent, dono: s.dono }) }',
  'n.mot = if e.dirige { eu } else { 0 }',
  'if e.toma && !calada { n.vem[p.to_u64()].poe(Msg { t: .Teu }) }',
  'if n.mot == eu && !e.pessoa {',
  'n.vem[q.to_u64()].poe(Msg { t: .Estado, tem: vai, dirige: e.dirige, entrando: e.entrando, pessoa: e.pessoa, dono: eu })',
  'if s.mot == p + 1 {', 'if s.dono == p + 1 { n.dono = 0 }', 'if !s.la[q.to_u64()] {',
  'n.vem[p.to_u64()].poe(Msg { t: .Ola, tem: s.existe, dirige: s.dir, entrando: s.ent, pessoa: s.mot == q + 1, dono: s.dono })',
];
const faltam = PORTADO.filter(l => !fonte.includes(l));

// ---- o modelo (roubo_tests.blood 143-168, 276-290, 291-296) ----
function naSala(s, p, e) {
  const n = { ...s, la: [...s.la] }, q = 1 - p, eu = p + 1, prap = [], praq = [];
  let vai = false;
  if (e.tem) {
    const preso = s.existe && s.mot !== 0 && s.mot !== eu && s.la[q];
    if (preso || (s.existe && s.dono !== eu && s.dono !== 0 && s.la[q] && !e.toma && !e.dirige)) {
      if (e.dirige || e.toma) prap.push({ t: 'Nega', dirige: s.dir, entrando: s.ent, dono: s.dono });
    } else {
      Object.assign(n, { existe: true, dono: eu, mot: e.dirige ? eu : 0, dir: e.dirige, ent: e.entrando }); vai = true;
      if (e.toma) prap.push({ t: 'Teu' });
    }
  }
  if (n.mot === eu && !e.pessoa) { n.mot = 0; n.dir = false; }
  if (s.la[q]) praq.push({ t: 'Estado', tem: vai, ...(vai ? { dirige: e.dirige, entrando: e.entrando } : {}), pessoa: e.pessoa, dono: eu });
  return { n, prap, praq };
}
function nota(s, p) {
  const n = { ...s, la: [...s.la] }, q = 1 - p, praq = [];
  n.la[p] = false;
  if (s.mot === p + 1) { n.mot = 0; n.dir = false; }
  if (s.dono === p + 1) n.dono = 0;
  if (s.la[q]) praq.push({ t: 'Tchau' });
  if (!s.la[q]) { n.existe = false; n.dono = 0; }
  return { n, prap: [], praq };
}
function volta(s, p) {
  const q = 1 - p, n = { ...s, la: [...s.la] }; n.la[p] = true;
  return { n, prap: [{ t: 'Ola', tem: s.existe, ...(s.existe ? { dirige: s.dir, entrando: s.ent, dono: s.dono } : {}), pessoa: s.mot === q + 1 }], praq: [] };
}

// ---- a sala de verdade, montada no estado abstrato ----
const ID = 's9-1';
const carro = (dir, ent, toma = false) => [ID, 'gol', 0, dir ? 1 : 0, toma ? 1 : 0, ...Array(12).fill(0), ent ? 6 : 0, 0, 0, 0];
const pessoa = noCarro => [0, 0, 0, 0, noCarro ? 'sit' : 'idle', 0, 0, 0, noCarro ? ID : 0, 0];
function monta(s) {
  const S = novaSala(), w = [S.entra(), S.entra()];
  // a última pessoa de cada um diz que está no volante quando a sala acha que ele está (ver RELATO, M4)
  for (const k of [0, 1]) { const a = w[k].deserializeAttachment(); a.p = pessoa(s.mot === k + 1); w[k].serializeAttachment(a); }
  if (s.existe) S.sala.carros.set(ID, { c: carro(s.dir, s.ent), dono: s.dono, mot: s.mot });
  for (const k of [0, 1]) if (!s.la[k]) w[k].readyState = 3;
  w.forEach(x => x.tira());
  return { S, w };
}
function abstrai(S, la) {
  const k = S.sala.carros.get(ID);
  return k ? { existe: true, dono: k.dono, mot: k.mot, dir: k.c[3] === 1, ent: (k.c[17] & 6) === 6, la } : { existe: false, dono: 0, mot: 0, dir: false, ent: false, la };
}
const deCarro = c => ({ dirige: c[3] === 1, entrando: (c[17] & 6) === 6 });
function leSaida(msgs) {
  const o = [];
  for (const m of msgs) {
    if (m.t === 'n') o.push({ t: 'Nega', ...deCarro(m.c), dono: m.c[21] });
    else if (m.t === 'teu') o.push({ t: 'Teu' });
    else if (m.t === 'e') o.push({ t: 'Estado', tem: m.c.length > 0, ...(m.c.length ? deCarro(m.c[0]) : {}), pessoa: m.p[8] === ID && m.p[9] === 0, dono: m.i });
    else if (m.t === 'tchau') o.push({ t: 'Tchau' });
    else if (m.t === 'ola') { const c = m.c[0], g = m.g[0]; o.push({ t: 'Ola', tem: !!c, ...(c ? { ...deCarro(c), dono: c[21] } : {}), pessoa: !!g && g.p?.[8] === ID && g.p?.[9] === 0 }); }
  }
  return o;
}
function real(s, passo, p, e) {
  const { S, w } = monta(s), q = 1 - p;
  if (passo === 'sala') {
    S.diz(w[p], { t: 'e', ms: 1, p: pessoa(e.pessoa), c: e.tem ? [carro(e.dirige, e.entrando, e.toma)] : [] });
    return { n: abstrai(S, s.la), prap: leSaida(w[p].tira()), praq: s.la[q] ? leSaida(w[q].tira()) : [] };
  }
  if (passo === 'nota') {
    S.sala.webSocketClose(w[p], 1006); w[p].readyState = 3;
    const la = [...s.la]; la[p] = false;
    return { n: abstrai(S, la), prap: [], praq: s.la[q] ? leSaida(w[q].tira()) : [] };
  }
  const nova = conexao(); S.ctx.acceptWebSocket(nova); nova.serializeAttachment({ i: 0 });
  S.diz(nova, { t: 'oi', v: 7, n: 'x', a: 6, h: 19, c: 0 });
  const la = [...s.la]; la[p] = true;
  return { n: abstrai(S, la), prap: leSaida(nova.tira()), praq: [] };
}

// ---- todo estado que o modelo alcança: mot != 0 só com dir e com dono = mot; ninguém ausente é dono; sala vazia não tem carro ----
const estados = [];
for (const existe of [false, true]) for (const dono of [0, 1, 2]) for (const mot of [0, 1, 2]) for (const ent of [false, true]) for (const la0 of [false, true]) for (const la1 of [false, true]) {
  const la = [la0, la1], dir = mot !== 0;
  if (!existe && (dono || mot || ent)) continue;
  if (mot && dono !== mot) continue;
  if ((dono && !la[dono - 1]) || (!la0 && !la1 && existe)) continue;
  estados.push({ existe, dono, mot, dir, ent, la });
}
const todas = [];
for (let b = 0; b < 32; b++) todas.push({ tem: !!(b & 1), toma: !!(b & 2), dirige: !!(b & 4), entrando: !!(b & 8), pessoa: !!(b & 16) });
// Mundo_.manda (roubo_tests.blood 136): tem só com mesmo, dirige = d, pessoa = d && mesmo. Com carro, pessoa == dirige; sem, pessoa só com dirige.
const PORTA_MANDA = 'tem: l.sala && l.mesmo && l.longe == 0 && (l.toma || d || l.sujo), toma: l.toma, dirige: d, entrando: l.entrando, pessoa: d && l.mesmo';
if (!fonte.includes(PORTA_MANDA)) faltam.push(PORTA_MANDA);
const manda = e => (e.tem ? e.pessoa === e.dirige : !e.pessoa || e.dirige);
const msgs = todas.filter(manda), fora = todas.filter(e => !manda(e));

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const norm = r => ({ ...r, n: r.n.existe ? r.n : { ...r.n, ent: false } });
const dif = { sala: [], nota: [], volta: [] }; let casos = { sala: 0, nota: 0, volta: 0 };
for (const s of estados) for (const p of [0, 1]) {
  if (s.la[p]) for (const e of msgs) { casos.sala++; const a = norm(naSala(s, p, e)), r = norm(real(s, 'sala', p, e)); if (!igual(a, r)) dif.sala.push({ s, p, e, modelo: a, sala: r }); }
  if (s.la[p]) { casos.nota++; const a = norm(nota(s, p)), r = norm(real(s, 'nota', p)); if (!igual(a, r)) dif.nota.push({ s, p, modelo: a, sala: r }); }
  if (!s.la[p]) { casos.volta++; const a = norm(volta(s, p)), r = norm(real(s, 'volta', p)); if (!igual(a, r)) dif.volta.push({ s, p, modelo: a, sala: r }); }
}
let apelido = 0;
for (const s of estados) for (const p of [0, 1]) if (s.la[p]) for (const e of fora) { const a = norm(naSala(s, p, e)), r = norm(real(s, 'sala', p, e)); if (!igual(a, r)) apelido++; }
if (process.env.MOSTRA) for (const k in dif) for (const d of dif[k].slice(0, 2)) console.error(k, JSON.stringify(d));

const L = [];
L.push({ id: 'M0', veredito: faltam.length ? 'OPEN' : 'PROVED', esperado: 'PROVED', frase: `as ${PORTADO.length} linhas portadas de roubo_tests.blood estão lá como foram portadas${faltam.length ? `; mudou: ${faltam[0]}` : ''}` });
L.push({ id: 'M1', veredito: dif.sala.length ? 'REFUTED' : 'PROVED', esperado: 'PROVED', frase: `na_sala do modelo e estado da sala dão a mesma resposta e o mesmo carro nos ${casos.sala} casos (${estados.length} estados x 2 jogadores x ${msgs.length} mensagens que manda gera)${dif.sala.length ? `; diferem em ${dif.sala.length}` : ''}` });
L.push({ id: 'M2', veredito: dif.nota.length ? 'REFUTED' : 'PROVED', esperado: 'PROVED', frase: `Nota do modelo e sai da sala dão o mesmo tchau e o mesmo carro nos ${casos.nota} casos${dif.nota.length ? `; diferem em ${dif.nota.length}` : ''}` });
L.push({ id: 'M3', veredito: dif.volta.length ? 'REFUTED' : 'PROVED', esperado: 'PROVED', frase: `Volta do modelo e entra da sala dão o mesmo ola nos ${casos.volta} casos${dif.volta.length ? `; diferem em ${dif.volta.length}` : ''}` });
L.push({ id: 'M1b', veredito: apelido ? 'LATENT' : 'PROVED', esperado: 'LATENT', frase: `fora do que o modelo manda (carro com dirige e pessoa fora dele), a sala repassa dirige 0 em ${apelido} casos: sala.js 139 zera c[3] no mesmo array que vai no aviso; o modelo não cobre essa entrada` });
fecha(L);
