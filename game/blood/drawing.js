const qs = new URLSearchParams(location.search), saved = () => { try { return JSON.parse(localStorage.gtasl_opt || '{}').q; } catch { } };
/** The player uses a finger. It decides the controls on the screen, not how much the GPU can draw. */
export const TOUCH = matchMedia('(pointer:coarse)').matches || qs.has('toque');
/** On a computer, Leve (Light) opens with the drawing made for phones with a weak GPU. ?light=1 and ?light=0 choose it for any computer. */
export const LIGHT = !TOUCH && (qs.has('light') ? qs.get('light') !== '0' : +(qs.get('q') ?? saved() ?? 1) === 0);
/** The short list of files and the smaller photos. */
export const SMALL = TOUCH || LIGHT || qs.has('leve');
