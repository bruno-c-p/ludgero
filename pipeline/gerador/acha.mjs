// Onde está cada arquivo que o gerador pede: primeiro nesta pasta, depois em game/, de onde vêm os dados, as fotos e os módulos que a Blood também usa.
import fs from 'fs'; import path from 'path';
export const GERADOR = path.resolve(new URL('.', import.meta.url).pathname); const JOGO = path.resolve(GERADOR, '../../game');
export const acha = u => [GERADOR, JOGO].map(r => [r, path.join(r, u)]).find(([r, f]) => f.startsWith(r + path.sep) && fs.existsSync(f))?.[1];
