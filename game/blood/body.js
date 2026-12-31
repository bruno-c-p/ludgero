export const BODIES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
export const currentBody = store => { const a = store.get('av', 6); return BODIES.includes(a) ? a : 6; };
