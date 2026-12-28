// O livro dos defeitos (defeitos.tsv) e os testes dizem a mesma coisa: quem está como "propriedade" tem teste com o número do commit, e todo número de teste está no livro.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const AQUI = import.meta.dirname, linhas = fs.readFileSync(path.join(AQUI, 'defeitos.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
test('cada propriedade do livro existe, e cada teste está no livro', () => {
  const doLivro = linhas.filter(l => l[1] === 'propriedade').flatMap(l => l[2].split(', ').map(f => `${l[0]} ${f}`)).sort(), dosTestes = new Set();
  for (const f of fs.readdirSync(AQUI).filter(f => f.endsWith('.test.mjs') && f !== 'defeitos.test.mjs')) for (const [, nomes] of fs.readFileSync(path.join(AQUI, f), 'utf8').matchAll(/^test\('((?:[0-9a-f]{8}(?:, )?)+):/gm)) for (const h of nomes.split(', ')) dosTestes.add(`${h} ${f}`);
  assert.deepEqual([...dosTestes].sort(), doLivro);
});
