/** The messages of a room. The engine writes and reads most of them as text; these types cover the page and the server. */

/** x, y, z, yaw, pose, three speeds, car and seat, then the drone when there is one. */
type PlayerState = (number | string)[];
/** ID, model, colour, driving, taken, 16 numbers, then the owner and the workshop parts when there are any. */
type CarState = (number | string | null)[];
/** ID, model or kind, 16 or 6 numbers, then the details when they changed. */
type LiveState = any[];

interface RoomPlayer { i: number; n: string; a: number; p: PlayerState | null; }

/** First message from the page. `p` is where the player is, on a reconnection. `pub` is 1 to open a public room, and only counts for whoever opens it. */
interface HelloMessage { t: 'oi'; v: number; k: string; n: string; a: number; h: number; c: number; p?: number[]; pub: number; }

/** From the server to the players. */
type RoomMessage =
  | { t: 'nao'; por: 'versao' | 'cheia' | 'tirado' }
  | { t: 'ola'; i: number; n: string; host: number; pub: number; g: RoomPlayer[]; c: CarState[]; vs: [number, LiveState][]; h: number; ch: number; ha: number }
  | { t: 'chega'; i: number; host: number; n: string; a: number }
  | { t: 'tchau'; i: number; host: number }
  | { t: 'lista'; pub: number }
  | { t: 'k'; i: number; por: number }
  | { t: 's'; i: number; p: number[] }
  | { t: 'm'; h: number; c: number; i: number }
  | { t: 'b' | 'x'; id: string }
  | { t: 'acordou' }
  /** Read only by the engine. */
  | { t: 'e' | 'vs' | 'some' | 'dono' | 'n' | 'teu' | 'h' | 'd' | 'bt' | 'pf' };

/** What the server keeps on each connection. `i` is 0 until the player joins, and again after they leave. `order` is the order of arrival, or 0 for a creator who returned: the lowest is the host. `sala` is the room code, until the player joins. */
interface Attachment { i: number; n: string; a: number; p: PlayerState | null; k: string; order: number; em?: number; sala?: string; }
/** A shared car. `dono` simulates it, `mot` drives it. */
interface SharedCar { c: CarState; dono: number; mot: number; }
/** A car or person of the city. `sabe` is who was told about it, `x` its details. */
interface LiveEntity { v: LiveState; dono: number; em: number; sabe: Set<number>; x?: any; }
