import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
