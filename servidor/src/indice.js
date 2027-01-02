import { DurableObject } from 'cloudflare:workers';
import { Restarting } from './engine.js'; import { RENEWS } from './shared.js'; import { Storage } from './storage.js';

export const RENOVA = RENEWS;
export const indice = env => env.INDICE.get(env.INDICE.idFromName('unico'));

export class Indice extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.engine = new Restarting(new Storage(ctx), 'index_open'); }
  avisa(...report) { this.engine.ask('index_report', report, Date.now()); }
  lista(...question) { return this.engine.ask('index_list', question, Date.now()); }
}
