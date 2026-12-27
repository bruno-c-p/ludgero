// Emenda o que os programas do chão, dos detalhes, da grama e do mato fizeram na janela do sul (pipeline/sul.py) com o que já havia ao norte:
//   node pipeline/blood/emenda_sul.mjs PASTA_NORTE PASTA_JANELA PASTA_SAIDA
// Cada pasta tem game/blood e pipeline/raw. O norte pode já estar separado em piso/ e detalhe/. Depois: reparte.py, pedacos.py, cedo.mjs e versao.mjs.
// Os quadrados das malhas são de 64 e 128 m contados do zero do mundo, então elas trocam de dono em z = 4224. O resto troca em 4228, onde o relevo troca.
import fs from 'node:fs'; import path from 'node:path'; import { gunzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { aperta, desaperta } from '../aperta.mjs'; import { partePele } from './pele_parte.mjs';
const [NORTE, JANELA, SAIDA] = process.argv.slice(2), Z0 = -3196, DESCE = 2048, MALHA = 4224, DIVISA = 4228, B = p => path.join(p, 'game/blood');
// a capela antiga do Morro da Cruz, que estava no morro errado
const velha = (x, z) => x > -1110 && x < -1066 && z > 3940 && z < 4002;
const sul = (z, corte) => z >= corte, le = f => { const d = fs.readFileSync(f), n = d.readUInt32LE(0), t = d.subarray(4, 4 + n); return [JSON.parse(t[0] === 31 ? gunzipSync(t) : t), d.subarray(4 + n)]; };
const igual = (a, b, o) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error(o + ' mudou entre o norte e a janela'); };
const abre = z => { const b = gunzipSync(z); return b.toString('latin1', 0, 4) === 'PLN1' ? desaperta(b) : b; };
const arquivo = () => { const l = []; let n = 0; return { poe: b => { l.push(b); n += b.length; return { at: n - b.length, t: b.length }; }, tudo: () => Buffer.concat(l) }; };
const corta = (l, n, fica) => { const r = []; for (let i = 0; i < l.length; i += n) if (fica(l, i)) for (let k = 0; k < n; k++) r.push(l[i + k]); return r; };
const grava = (f, j, corpo) => { const c = Buffer.from(JSON.stringify(j)), h = Buffer.alloc(4); h.writeUInt32LE(c.length); fs.writeFileSync(f, Buffer.concat([h, c, corpo])); };
// de que lado fica um bloco: o primeiro metro inteiro dele, com folga para a rampa que passa da borda
const doSul = q => q.c[4] >= MALHA - 3;

function pele() {
  const [a, ca] = le(path.join(B(NORTE), 'pele.bin')), [b, cb] = le(path.join(B(JANELA), 'pele.bin')), A = arquivo(); igual(a.larg, b.larg, 'o formato do chão');
  const parte = p => { const l = []; return k => l[k] ||= fs.readFileSync(path.join(B(p), 'piso', k + '.bin')); }, blocos = [], conta = [0, 0];
  for (const [w, j, P] of [[0, a, parte(NORTE)], [1, b, parte(JANELA)]]) for (const q of j.blocos) { if (doSul(q) !== !!w) continue; if (w && q.k === 5) throw Error('calçada nova no sul: falta juntar o mapa de donos'); const { p, ...r } = q; blocos.push({ ...r, ...A.poe(P(p).subarray(q.at, q.at + q.t)) }); conta[w]++; }
  blocos.sort((p, q) => p.k - q.k);
  const mapas = {}; for (const [k, m] of Object.entries(a.mapas)) if (k !== 'chao') mapas[k] = { ...m, ...A.poe(ca.subarray(m.at, m.at + m.t)) };
  const onde = [], tipos = []; for (const [w, j, c] of [[0, a, ca], [1, b, cb]]) for (const q of j.mapas.chao.l) { const d = gunzipSync(c.subarray(q.at, q.at + q.t)), n = d.length / 516;
    for (let i = 0; i < n; i++) { const o = d.readUInt32LE(i * 4) + w * DESCE / 16 * 512; if (sul((o >> 9) * 16 + Z0, DIVISA) !== !!w) continue; onde.push(o); tipos.push(d.subarray(n * 4 + i * 512, n * 4 + i * 512 + 512)); } }
  mapas.chao = { n: onde.length, ...A.poe(aperta(Buffer.concat([Buffer.from(Uint32Array.from(onde).buffer), ...tipos]), [[0, onde.length, 1, 4]])) };
  const postes = [...corta(a.postes, 6, (l, i) => !sul(l[i + 2], DIVISA)), ...corta(b.postes, 6, (l, i) => sul(l[i + 2], DIVISA))];
  console.log('chão:', conta.join(' + '), 'blocos,', onde.length, 'quadrados de piso,', postes.length / 6, 'postes', partePele({ larg: a.larg, blocos, mapas, postes }, A.tudo(), B(SAIDA)));
}

function detalhe() {
  const [a, ca] = le(path.join(B(NORTE), 'detalhe.bin')), [b, cb] = le(path.join(B(JANELA), 'detalhe.bin')), A = arquivo(), tira = (c, q) => c.subarray(q.at, q.at + q.t), l_ = [], longe = q => q.l === undefined ? ca : l_[q.l] ||= fs.readFileSync(path.join(B(NORTE), 'detalhe', q.l + '.bin'));
  // cada parede aponta para uma linha da lista de tipos e tamanhos: as novas entram no fim
  const linhas = [...a.linhas], lugar = new Map(linhas.map((l, i) => [l.join(), i])), linha = l => { const k = l.join(); if (!lugar.has(k)) { lugar.set(k, linhas.length); linhas.push(l); } return lugar.get(k); };
  const blocos = a.blocos.filter(q => !doSul(q) && !(velha((q.c[0] + q.c[1]) / 2, (q.c[4] + q.c[5]) / 2) && q.c[2] > 380)).map(({ l, ...q }) => ({ ...q, ...A.poe(tira(longe({ l }), q)) })), fica = blocos.length;
  for (const q of b.blocos.filter(doSul)) { const d = Buffer.from(abre(tira(cb, q)));
    for (let i = 0; i < q.nv; i++) { const t = d[i * 28 + 15]; if (t < 40 && t !== 20) d.writeUInt32LE(linha(b.linhas[d.readUInt32LE(i * 28 + 24)]), i * 28 + 24); }
    blocos.push({ ...q, ...A.poe(aperta(d, [[0, q.nv, 7, 4], [q.nv * 28, q.ni / 3, 3, 4]])) }); }
  const junta = (k, n, x, z) => [...corta(a[k], n, (l, i) => !sul(l[i + z], DIVISA) && !velha(l[i + x], l[i + z])), ...corta(b[k], n, (l, i) => sul(l[i + z], DIVISA))], pares = (k, x, z) => [...a[k].filter(p => !sul(p[z], DIVISA) && !velha(p[x], p[z])), ...b[k].filter(p => sul(p[z], DIVISA))];
  const lista = (qa, qb, T, n, x, z, um) => { const abrir = (c, q) => { const d = abre(tira(c, q)); return new T(d.buffer.slice(d.byteOffset, d.byteOffset + d.length)); }, r = T.from([...corta(abrir(ca, qa), n, (l, i) => !sul(l[i + z] / um, DIVISA) && !velha(l[i + x] / um, l[i + z] / um)), ...corta(abrir(cb, qb), n, (l, i) => sul(l[i + z] / um, DIVISA))]); return [A.poe(aperta(Buffer.from(r.buffer), [[0, r.length / n, n, 4]])), r.length / n]; };
  const pecas = a.pecas.map(p => { const q = b.pecas.find(q => q.nome === p.nome), perto = { ...p.perto, ...A.poe(tira(ca, p.perto)) }, longe = p.longe.at === p.perto.at ? perto : { ...p.longe, ...A.poe(tira(ca, p.longe)) }; const [l, n] = q ? lista(p.lista, q.lista, Float32Array, 7, 0, 2, 1) : [A.poe(tira(ca, p.lista)), p.n]; return { ...p, perto, longe, lista: l, n }; });
  // os nomes de rua do sul teriam outro lugar na imagem das placas: hoje não há nenhum
  const novas = Object.fromEntries(pecas.map((p, i) => [p.nome, p.n - a.pecas[i].n]).filter(p => p[1])); if (novas.rua > 0) throw Error('placa com nome de rua no sul: falta juntar a imagem das placas');
  const [solidos, n] = lista(a.solidos, b.solidos, Int32Array, 9, 0, 1, 1000), [rampas] = lista(a.rampas, b.rampas, Int32Array, 7, 0, 1, 10000);
  grava(path.join(B(SAIDA), 'detalhe.bin'), { rampas, vitrines: junta('vitrines', 6, 0, 1), postes: pares('postes', 0, 2), manchas: junta('manchas', 2, 0, 1), claroes: junta('claroes', 4, 0, 2), linhas, blocos, pecas, obj: a.obj, solidos: { ...solidos, n }, fora: pares('fora', 0, 1) }, A.tudo());
  console.log('detalhes:', a.blocos.length, '>', fica, '+', blocos.length - fica, 'blocos,', linhas.length - a.linhas.length, 'linhas novas,', a.solidos.n, '>', n, 'sólidos, peças a mais', JSON.stringify(novas));
}

function beira() {
  const r = [], ler = (p, w) => { const d = fs.readFileSync(path.join(B(p), 'beira.bin')); for (let k = 0; k < d.readUInt32LE(0); k++) { const o = 4 + k * 12, j = d.readUInt16LE(o + 2) + w * DESCE / 64, at = d.readUInt32LE(o + 4); if (sul(j * 64 + Z0, DIVISA) === !!w) r.push([d.readUInt16LE(o), j, d.subarray(at, at + d.readUInt32LE(o + 8))]); } return r.length; };
  const n = ler(NORTE, 0); ler(JANELA, 1); const h = Buffer.alloc(4 + r.length * 12); h.writeUInt32LE(r.length, 0); let at = h.length; r.forEach(([i, j, z], k) => { const o = 4 + k * 12; h.writeUInt16LE(i, o); h.writeUInt16LE(j, o + 2); h.writeUInt32LE(at, o + 4); h.writeUInt32LE(z.length, o + 8); at += z.length; });
  fs.writeFileSync(path.join(B(SAIDA), 'beira.bin'), Buffer.concat([h, ...r.map(q => q[2])])); console.log('grama da beira:', n, '+', r.length - n, 'blocos');
}

function mato() {
  const [a, ca] = le(path.join(B(NORTE), 'mato.bin')), [b, cb] = le(path.join(B(JANELA), 'mato.bin')), A = abre(ca), J = abre(cb); igual(a.tipos.map(t => t.nome), b.tipos.map(t => t.nome), 'a lista de plantas');
  const ini = a.nv * 28 + a.ni * 4, cel = new Map(), conta = [0, 0]; for (const [w, d, o, n] of [[0, A, ini, a.plantas], [1, J, b.nv * 28 + b.ni * 4, b.plantas]]) for (let i = 0; i < n; i++) { const p = d.subarray(o + i * 14, o + i * 14 + 14), x = p.readFloatLE(0), z = p.readFloatLE(4); if (sul(z, DIVISA) !== !!w || !w && velha(x, z)) continue; const k = Math.floor(x / 256) + ',' + Math.floor(z / 256); (cel.get(k) || cel.set(k, []).get(k)).push(p); conta[w]++; }
  const quadros = [], L = []; for (const [k, l] of cel) { quadros.push([...k.split(',').map(Number), l.length]); l.sort((p, q) => p[10] - q[10] || p.readFloatLE(0) - q.readFloatLE(0)); L.push(...l); }
  const limpos = [...a.limpos.filter(p => !sul(p[1], DIVISA) && Math.hypot(p[0] + 1088, p[1] - 3959) > 140), ...b.limpos.filter(p => sul(p[1], DIVISA))], corpo = aperta(Buffer.concat([A.subarray(0, ini), ...L]), [[0, a.nv, 7, 4], [a.nv * 28, a.ni / 3, 3, 4], [ini, L.length, 7, 2]]);
  grava(path.join(B(SAIDA), 'mato.bin'), { ...a, quadros, limpos, plantas: L.length }, corpo); console.log('mato:', conta.join(' + '), 'plantas,', a.limpos.length, '>', limpos.length, 'pontos cercados');
}

// campo e capim: um ponto a cada 2 m
const cola = f => execFileSync('python3', ['-I', '-c', 'import sys, numpy as np\nfrom PIL import Image\nImage.MAX_IMAGE_PIXELS = None\na, b = (np.asarray(Image.open(f).convert("RGB")) for f in sys.argv[1:3]); c, d = map(int, sys.argv[4:6])\nImage.fromarray(np.vstack([a[:c], b[c - d:]])).save(sys.argv[3], lossless=True, quality=80, method=4)', ...[NORTE, JANELA, SAIDA].map(p => path.join(p, f)), (DIVISA - Z0) / 2, DESCE / 2].map(String));
const TUDO = { pele, detalhe, beira, mato, campo: () => cola('pipeline/raw/campo.webp'), quintal: () => cola('game/blood/quintal.webp') };
for (const k of process.env.SO ? process.env.SO.split(',') : Object.keys(TUDO)) TUDO[k]();
