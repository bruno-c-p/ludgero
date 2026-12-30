// The public rooms open now. Each room reports its changes and renews itself; one that dies without reporting expires.
import { DurableObject } from 'cloudflare:workers';

export const RENOVA = 120e3;
const VALE = 300e3, POR_MINUTO = 60, MOSTRA = 50;
export const indice = env => env.INDICE.get(env.INDICE.idFromName('unico'));

export class Indice extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.minuto = 0; this.pedidos = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS salas (sala TEXT PRIMARY KEY, n INTEGER, nasceu INTEGER, visto INTEGER) WITHOUT ROWID');
  }

  avisa(sala, n, nasceu) {
    if (n) this.sql.exec('INSERT OR REPLACE INTO salas VALUES (?, ?, ?, ?)', sala, n, nasceu, Date.now()); else this.sql.exec('DELETE FROM salas WHERE sala = ?', sala);
  }

  /** `null` when this address has asked too often in this minute. Addresses stay only in memory, until the minute turns. */
  lista(ip, cabem) {
    const agora = Date.now(), minuto = Math.floor(agora / 60e3); if (minuto !== this.minuto) { this.minuto = minuto; this.pedidos.clear(); }
    const vezes = (this.pedidos.get(ip) || 0) + 1; this.pedidos.set(ip, vezes); if (vezes > POR_MINUTO) return null;
    this.sql.exec('DELETE FROM salas WHERE visto < ?', agora - VALE);
    return this.sql.exec('SELECT sala, n, nasceu FROM salas ORDER BY n >= ?, n DESC, nasceu DESC LIMIT ?', cabem, MOSTRA).toArray().map(({ sala, n, nasceu }) => ({ sala, n, cheia: n >= cabem, ha: Math.max(0, Math.round((agora - nasceu) / 1000)) }));
  }
}
