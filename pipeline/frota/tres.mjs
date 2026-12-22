// faz 'three' apontar para a cópia que o jogo já traz
import { registerHooks } from 'node:module';
const alvo = new URL('../../game/vendor/three.module.js', import.meta.url).href;
registerHooks({ resolve: (e, c, n) => e === 'three' ? { url: alvo, format: 'module', shortCircuit: true } : n(e, c), load: (u, c, n) => u.includes('/game/vendor/') ? n(u, { ...c, format: 'module' }) : n(u, c) });
