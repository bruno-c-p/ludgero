// Carries the player's place and room across the reload that follows a graphics failure. It knows nothing about WebGL, so any graphics backend can report to it.
// The record lives in sessionStorage: it belongs to this tab, and the normal saves in localStorage are never touched.
const KEY = 'ludgero_recovery', VERSION = 1, MINUTE = 60e3;
const FAILURE_WINDOW = 10 * MINUTE, AUTOMATIC_RELOADS = 2, PLACE_LASTS = 60 * MINUTE, ROOM_LASTS = 10 * MINUTE;
// x and z are the limits of the world in blood/jogo/mundo.blood
const RANGES = { x: [-4296, 3896], y: [-1e3, 1e4], z: [-3196, 7044], yaw: [-1e4, 1e4], hour: [0, 24], rain: [0, 1] };

function readPlace(p) {
  const place = /** @type {Record<string, any>} */ ({ standing: p?.standing === true });
  for (const [k, [min, max]] of Object.entries(RANGES)) { const v = p?.[k]; if (!Number.isFinite(v) || v < min || v > max) return null; place[k] = v; }
  return place;
}

function readRecord(text, now) {
  let r; try { r = JSON.parse(text); } catch { }
  if (r?.v !== VERSION) return { at: 0, failures: [], place: null, room: '' };
  const age = now - r.at, fresh = limit => age >= 0 && age < limit;
  return {
    at: r.at, failures: Array.isArray(r.failures) ? r.failures.filter(t => t <= now && now - t < FAILURE_WINDOW) : [],
    place: fresh(PLACE_LASTS) ? readPlace(r.place) : null, room: fresh(ROOM_LASTS) && typeof r.room === 'string' && /^[a-z0-9-]{3,18}$/.test(r.room) ? r.room : '',
  };
}

/** `storage` is a function because the browser can refuse access to it. `reloaded` says whether this page came from a reload: a link, a new tab or the back button starts clean. */
export function openRecovery(storage, reloaded, now = Date.now) {
  let text = null; try { if (reloaded) text = storage().getItem(KEY); else storage().removeItem(KEY); } catch { }
  let record = readRecord(text, now());
  const save = () => { try { storage().setItem(KEY, JSON.stringify({ v: VERSION, ...record })); return true; } catch { return false; } };
  return {
    place: record.place, room: record.room,
    /** The game opened. What was saved is spent, and only the failure count stays. */
    arrived() { if (text === null) return; record = { at: 0, failures: record.failures, place: null, room: '' }; save(); },
    /** Returns whether the page may reload by itself. Without `state` the game had not opened yet, and what the last failure saved still counts. */
    fail(state) {
      record = { ...record, ...state && { ...state, at: now() }, failures: [...record.failures, now()].filter(t => now() - t < FAILURE_WINDOW) };
      return save() && record.failures.length <= AUTOMATIC_RELOADS;
    },
  };
}
