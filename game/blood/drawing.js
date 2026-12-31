const qs = new URLSearchParams(location.search), saved = () => { try { return JSON.parse(localStorage.gtasl_opt || '{}').q; } catch { } };
export const off = name => (qs.get('sem') || '').split(',').includes(name);
export const TOUCH = matchMedia('(pointer:coarse)').matches || qs.has('toque');
const level = +(qs.get('q') ?? saved() ?? 1);
export const ULTRA = qs.has('ultra') ? qs.get('ultra') !== '0' : level < 0;
export const LIGHT = !TOUCH && (qs.has('light') ? qs.get('light') !== '0' : ULTRA || level <= 0);
export const SMALL = TOUCH || LIGHT || qs.has('leve');
