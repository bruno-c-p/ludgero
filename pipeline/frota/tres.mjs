import { registerHooks } from 'node:module';
const alvo = new URL('../gerador/vendor/three.module.js', import.meta.url).href;
registerHooks({ resolve: (e, c, n) => e === 'three' ? { url: alvo, format: 'module', shortCircuit: true } : n(e, c), load: (u, c, n) => u.includes('/gerador/vendor/') ? n(u, { ...c, format: 'module' }) : n(u, c) });
