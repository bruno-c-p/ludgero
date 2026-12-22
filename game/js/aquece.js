// Manda os shaders para a placa assim que cada parte da cidade entra na cena. O navegador compila em paralelo, enquanto o resto é montado,
// e no primeiro quadro já está tudo pronto. Precisa das luzes e do céu na cena, porque o programa muda com eles.
import { THREE } from './core.js';
export function aquecedor(R, sc, cam, rt) {
  const vistos = new Set(), mats = new Set();
  return {
    passa() { const a = R.getRenderTarget(); R.setRenderTarget(rt); for (const o of [...sc.children]) if (!vistos.has(o)) { vistos.add(o); for (const m of R.compile(o, cam, sc)) mats.add(m); } R.setRenderTarget(a); },
    async pronto() { const prog = R.info.programs; while (prog.some(p => !p.isReady())) await new Promise(r => setTimeout(r, 8)); return mats; },
  };
}
