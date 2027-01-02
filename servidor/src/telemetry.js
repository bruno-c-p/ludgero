import { DurableObject } from 'cloudflare:workers';
import { Restarting } from './engine.js'; import { answer } from './front.js'; import { Storage } from './storage.js';

export class TelemetryStore extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.storage = new Storage(ctx); this.engine = new Restarting(this.storage, 'telemetry_open'); }
  async ask(name, question) { const answer = this.engine.ask(name, question, Date.now()); await this.storage.settled; return answer; }
  guarda(events, sessions = []) { return this.ask('telemetry_keep_events', [events, sessions]); }
  keepVisit(visit) { return this.ask('telemetry_keep_visit', [visit]); }
  resumo(days) { return this.ask('telemetry_summary', [days]); }
  async alarm() { this.engine.call('telemetry_alarm', Date.now()); await this.storage.settled; }
}

export const handleTelemetry = answer;
