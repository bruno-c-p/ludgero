import { Restarting } from './engine.js';

export const shared = new Restarting(null);
const number = which => shared.call('room_number', which);
export const MAX_PLAYERS = number(0), MAX_CARS = number(1), MAX_LIVE = number(2), NEAR = number(3), MIDDLE = number(4), MIDDLE_GAP = number(5), FAR_GAP = number(6), RENEWS = number(7);
