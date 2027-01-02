import { DurableObject } from 'cloudflare:workers';
import { FROTA } from '../../game/js/frota/catalogo.js'; import { PROTO } from '../../game/js/proto.js';
import { Engine } from './engine.js'; import { indice } from './indice.js'; import { Storage } from './storage.js';
export { FAR_GAP, MAX_CARS as MAX_CARROS, MAX_LIVE as MAX_VIVOS, MAX_PLAYERS as MAX_JOGADORES, MIDDLE, MIDDLE_GAP, NEAR } from './shared.js';
export { PROTO };

const SETUP = JSON.stringify({ version: PROTO, models: [...Object.keys(FROTA), 'pm', 'moto', 'bici'] });
const NOT_TEXT = 0xffffffff;

class Session extends Storage {
  constructor(ctx, room) {
    super(ctx); this.room = room; this.slots = new Map(); this.sockets = new Map(); this.last = 0; this.engine = new Engine(this); this.id = this.engine.pass('room_open', SETUP);
    for (const ws of ctx.getWebSockets()) if (ws.readyState === 1) this.slot(ws); this.engine.call('room_wake', this.id);
  }
  slot(ws) {
    const known = this.slots.get(ws); if (known !== undefined) return known; const slot = ++this.last, kept = ws.deserializeAttachment(); this.slots.set(ws, slot); this.sockets.set(slot, ws);
    this.engine.pass('room_connect', typeof kept === 'string' ? kept : JSON.stringify(kept ?? {}), [this.id, slot]); return slot;
  }
  drop(ws) { this.sockets.delete(this.slots.get(ws)); this.slots.delete(ws); }
  tell(name, ...values) { this.engine.call(name, this.id, ...values, Date.now()); }
  hear(ws, text, length) { this.engine.pass('room_message', text, [this.id, this.slot(ws)], [length, Date.now()]); }

  send(slot, text) { try { this.sockets.get(slot).send(text); } catch { } }
  close(slot, code, why) { try { this.sockets.get(slot).close(code, why); } catch { } }
  keep(slot, text) { this.sockets.get(slot).serializeAttachment(text); }
  heard(slot) { return this.ctx.getWebSocketAutoResponseTimestamp(this.sockets.get(slot))?.getTime() || 0; }
  timer(wait) { setTimeout(() => this.room.guard(s => s.tell('room_timer')), wait); }
  list(report) { this.room.list(report); }
}

export class Sala extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.avisos = Promise.resolve(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('.', '.')); this.session = new Session(ctx, this); }

  guard(act) { try { act(this.session); } catch (x) { console.error('the room starts again from what it stored:', x); this.session = new Session(this.ctx, this); } }
  hangUp(ws, code, answers) { this.guard(s => { s.tell('room_hung_up', s.slot(ws), code, answers); s.drop(ws); }); }
  list(report) { this.avisos = this.avisos.then(() => indice(this.env).avisa(...report)).catch(x => console.warn('the room list did not respond:', x.message)); }

  async fetch(req) {
    const { 0: client, 1: ws } = new WebSocketPair(); this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment(JSON.stringify({ i: 0, sala: new URL(req.url).pathname.split('/').pop() })); return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) { this.guard(s => typeof data === 'string' ? s.hear(ws, data, data.length) : s.hear(ws, '', NOT_TEXT)); }
  webSocketClose(ws, code) { this.hangUp(ws, code, 1); }
  webSocketError(ws) { this.hangUp(ws, 1006, 0); }
  async alarm() { this.guard(s => s.tell('room_alarm')); await this.avisos; }
}
