// One line per frame: a hash of every bridge call with its lists decoded and, every third frame, of all people, vehicles and cows.
// Two builds that draw and simulate the same give the same file. node provas/desenho/frame_digests.mjs <script|phone|tour|phone-tour|drive> <jogo.wasm> <out>
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { RAIZ, abre, banca, roteiro } from './banca.mjs';

const [, , scenario, wasm, out] = process.argv, compile = WebAssembly.compile, phone = scenario.startsWith('phone'), CAMERA = 16;
WebAssembly.compile = () => compile(fs.readFileSync(wasm));
const BYTES = { u8: 1, u16: 2, u32: 4, i32: 4, f32: 4 }, lists = {};
for (const [, args, name] of fs.readFileSync(path.join(RAIZ, 'blood/placa/gl.blood'), 'utf8').matchAll(/fn \w+\(([^)]*)\)[^=\n]*= "(\w+)"/g)) lists[name] = [...args.matchAll(/: (\[?)(\w+)/g)].map(([, list, type]) => list ? BYTES[type] : 0);

let hash = createHash('sha1'), calls = 0, ready = false; const lines = [], number = new Float64Array(1), bytes = new Uint8Array(number.buffer);
const put = v => { number[0] = Number(v); hash.update(bytes); };
// A list arrives as pointer and length. The pointer depends on the build, so only the contents count.
const olho = (name, args, B) => {
  calls++; hash.update(name); if (!lists[name]) { for (const v of args) if (typeof v === 'number') put(v); return; }
  let i = 0; for (const size of lists[name]) if (size) { const p = args[i++], n = args[i++]; put(n); if (B.u8) hash.update(B.u8(p, n * size)); } else put(args[i++]);
};
const B = await banca({ olho, celular: phone ? 1 : 0, peso: phone ? 2 : 1 }), { e, jogo: j, quadro } = B;
const each = (count, keys, read) => { for (let i = 0; i < count; i++) for (const k of keys) put(read(j, i, k)); }, upTo = n => Array.from({ length: n }, (_, k) => k);
B.quadro = (...a) => {
  quadro(...a); ready ||= B.numero(0) === 1;
  if (ready && lines.length % 3 === 0) { for (const k of [2, 3, 4, 5, 6, 13, 14, 15, 17, 18, 19, 20, 21, 40, 43, 44, 70, 71, 72]) put(B.numero(k)); each(B.numero(18), upTo(20), e.jogo_alguem); each(B.numero(14), [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 14, 22, 23, 29, 30, 31, 32], e.jogo_veiculo); each(B.numero(40), upTo(6), e.jogo_vaca); }
  lines.push(`${lines.length} ${calls} ${hash.digest('hex')}`); hash = createHash('sha1'); calls = 0;
};

if (scenario === 'script' || scenario === 'phone') { Date.now = () => 0; roteiro(B); } else {
  abre(B, 4000, Infinity); e.jogo_abriu(j); e.jogo_estado(j, 1);
  if (scenario === 'drive') {
    e.jogo_vai(j, B.numero(11) + 1.5, B.numero(12), 2, 15); e.jogo_carro(j); e.jogo_tecla(j, 0, 1);
    for (let i = 0; i < 800; i++) { e.jogo_perdoa(j); if (i % 50 === 0) e.jogo_empurra(j, 0, 22); e.jogo_tecla(j, CAMERA, i % 200 === 199 ? 1 : 0); B.quadro(1 / 30); }
  } else for (const [x, z, hour] of [[41, -28, 15], [600, -400, 15], [-500, 700, 22], [60, -85, 22], [1500, 900, 15], [41, -28, 15]]) {
    e.jogo_vai(j, x, z, 1.4, hour); for (let i = 0; i < 130; i++) { e.jogo_perdoa(j); e.jogo_olha(j, .05, 0); B.quadro(1 / 30); }
  }
}
fs.writeFileSync(out, lines.join('\n') + '\n'); console.log(`${scenario}: ${lines.length} frames, ${B.numero(18)} people, ${B.numero(14)} vehicles, ${B.erros.length} errors`);
