export const BODIES = [6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 1, 2, 3, 4, 5];
/** The player's body, from 0 to 14, the same alone and in a room. */
export const currentBody = store => { const a = store.get('av', 6); return BODIES.includes(a) ? a : 6; };
