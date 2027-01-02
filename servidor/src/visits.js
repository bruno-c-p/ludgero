import { shared } from './shared.js';

export const STAGES = ['start', 'page', 'compiled', 'created', 'world', 'models', 'city', 'playable'];
export const readVisit = (d, userAgent) => shared.ask('server_read_visit', [d ?? null, userAgent]);
export const summarizeVisits = l => shared.ask('server_summarize_visits', l);
