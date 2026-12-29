/** The messages of a room. The engine writes and reads most of them as text; these types cover the page and the server. */

/** x, y, z, yaw, pose, three speeds, car and seat, then the drone when there is one. */
type PlayerState = (number | string)[];
/** ID, model, colour, driving, taken, 16 numbers, then the owner and the workshop parts when there are any. */
type CarState = (number | string | null)[];
/** ID, model or kind, 16 or 6 numbers, then the details when they changed. */
type LiveState = any[];

interface RoomPlayer { i: number; n: string; a: number; p: PlayerState | null; }

/** First message from the page. `p` is where the player is, on a reconnection. */
interface HelloMessage { t: 'oi'; v: number; k: string; n: string; a: number; h: number; c: number; p?: number[]; }

/** From the server to the players. */
type RoomMessage =
  | { t: 'nao'; por: 'versao' | 'cheia' }
  | { t: 'ola'; i: number; host: number; g: RoomPlayer[]; c: CarState[]; vs: [number, LiveState][]; h: number; ch: number; ha: number }
  | { t: 'chega'; i: number; host: number; n: string; a: number }
  | { t: 'tchau'; i: number; host: number }
  | { t: 'k'; i: number; por: number }
  | { t: 's'; i: number; p: number[] }
  | { t: 'm'; h: number; c: number; i: number }
  | { t: 'b' | 'x'; id: string }
  | { t: 'acordou' }
  /** Read only by the engine. */
  | { t: 'e' | 'vs' | 'some' | 'dono' | 'n' | 'teu' | 'h' | 'd' | 'bt' | 'pf' };

/** What the server keeps on each connection. `i` is 0 until the player joins, and again after they leave. `order` is the order of arrival: the lowest is the host. */
interface Attachment { i: number; n: string; a: number; p: PlayerState | null; k: string; order: number; em?: number; }
/** A shared car. `dono` simulates it, `mot` drives it. */
interface SharedCar { c: CarState; dono: number; mot: number; travel?: Budget; }
/** What is left of a limit, and when that was. */
interface Budget { n: number; at: number; }
/** What each connection has left. `hits` is by player number or car ID; `missed` means the room ignored something the game should send again. */
interface Budgets { hits: Map<number | string, Budget>; messages?: Budget; travel?: Budget; jump?: Budget; missed?: boolean; }
/** A car or person of the city. `sabe` is who was told about it, `x` its details. */
interface LiveEntity { v: LiveState; dono: number; em: number; sabe: Set<number>; x?: any; }
