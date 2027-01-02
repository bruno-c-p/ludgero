import { shared } from './shared.js';

export const isValidEnvironment = d => shared.pass('server_has_valid_environment', JSON.stringify(d) ?? 'null') === 1;
