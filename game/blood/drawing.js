const qs = new URLSearchParams(location.search), saved = () => { try { return JSON.parse(localStorage.gtasl_opt || '{}').q; } catch { } };
/** The player uses a finger. It decides the controls on the screen, not how much the GPU can draw. */
export const TOUCH = matchMedia('(pointer:coarse)').matches || qs.has('toque');
const level = +(qs.get('q') ?? saved() ?? 1);
/** Ultra Leve (Ultra light), on any device: the light drawing with simple shadows and matte materials. ?ultra=1 and ?ultra=0 choose it. */
export const ULTRA = qs.has('ultra') ? qs.get('ultra') !== '0' : level < 0;
/** On a computer, Leve (Light) opens with the drawing made for phones with a weak GPU. ?light=1 and ?light=0 choose it for any computer. */
export const LIGHT = !TOUCH && (qs.has('light') ? qs.get('light') !== '0' : ULTRA || level <= 0);
/** The short list of files and the smaller photos. */
export const SMALL = TOUCH || LIGHT || qs.has('leve');
