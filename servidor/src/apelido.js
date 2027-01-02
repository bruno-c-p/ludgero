import { shared } from './shared.js';

export const feio = nome => shared.pass('server_is_rude', nome) === 1;
