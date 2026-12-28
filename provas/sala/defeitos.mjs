// Estraga uma cópia da sala, um pedaço por vez, e exige que a busca perceba. Prova que nunca falha não prova nada.
import { roda as carros } from './carros.mjs'; import { roda as rua } from './rua.mjs'; import { roda as sono } from './sono.mjs';
const op = { para: true, segundos: 25 }, D = [
  ['quem sai do volante continua dono dele', carros, ["{ k.mot = 0; k.c[3] = 0; this.grava(id, k); }\n    eu.p", "{ }\n    eu.p"]],
  ['a sala esquece de olhar quem está no volante', carros, ['if (preso ||', 'if (']],
  ['quem cai continua motorista', carros, ['if (k.mot) { k.mot = 0; k.c[3] = 0;', 'if (k.mot) { k.c[3] = 0;']],
  ['quem cai continua dono', carros, ['k.dono = 0; this.grava(id, k); }', 'this.grava(id, k); }']],
  ['a sala vazia não é limpa', carros, ['if (!this.todos.length) this.zera(); else this.revisa(eu.i);', 'this.revisa(eu.i);']],
  ['número repetido', carros, ['while (gente.some(g => g.i === i)) i++;', '']],
  ['carro da rua continua na rua depois de pego', d => rua('pega', d, op), ['this.vivos.delete(id); // carro da rua', '// carro da rua']],
  ['quem se afasta não é esquecido', d => rua('gente', d, op), ['{ k.sabe.delete(eu.i); vai.push(id); }', 'vai.push(id);']],
  ['o novo dono não recebe antes o que não conhecia', d => rua('gente', d, op), ['this.mostra(w, i, K.filter(k => !k.sabe.has(i)), 0);', ';']],
  ['quem sai continua dono da rua', d => rua('gente', d, op), ['else if (!nomes.has(k.dono) || k.dono === saiu || !o && k.x?.f)', 'else if (!o && k.x?.f)']],
  ['o carro que ganha motorista não vai para o banco', sono, ['novo || trocou || ', '']],
  ['a sala acorda sem motorista', sono, ['{ c, dono: mot, mot }', '{ c, dono: 0, mot: 0 }']],
  ['esconder a aba não guarda o lugar', sono, ['if (k.dono === eu.i) this.grava(id, k); return', 'return']],
];
let ok = true; for (const [nome, f, d] of D) { const r = await (f === carros || f === sono ? f(d, op) : f(d)); const [q] = r.quebras; ok &&= !!q; console.log(`${q ? 'pegou' : 'NÃO PEGOU'}: ${nome}${q ? ` -> ${q[0]} (${q[1].length} passos)` : ''}`); }
process.exitCode = ok ? 0 : 1;
