// A raiz do repositório, de onde cada prova lê os arquivos de verdade.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
