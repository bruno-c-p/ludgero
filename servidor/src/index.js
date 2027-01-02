import { answer } from './front.js';
export { Sala } from './sala.js';
export { Indice } from './indice.js';
export { Telemetria } from './telemetria.js';

export default { fetch: (req, env) => answer(req, env, new URL(req.url)) };
