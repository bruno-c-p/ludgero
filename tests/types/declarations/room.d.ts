/** What the page and the server keep about a room. The messages (`RoomMessage`, `HelloMessage`, `RoomPlayer`) are made from pipeline/blood/protocol.mjs, which also says what each position of the lists below holds. */

/** `ROWS.PLAYER` */
type PlayerState = (number | string)[];
/** `ROWS.CAR` */
type CarState = (number | string | null)[];
/** `ROWS.LIVE_CAR`, `LIVE_PERSON` or `LIVE_COW` */
type LiveState = any[];

/** What the server keeps on each connection. `i` is 0 until the player joins, and again after they leave. `order` is the order of arrival, or 0 for a creator who returned: the lowest is the host. `sala` is the room code, until the player joins. */
interface Attachment { i: number; n: string; a: number; p: PlayerState | null; k: string; order: number; em?: number; sala?: string; away?: 1; }
/** A shared car. `dono` simulates it, `mot` drives it. */
interface SharedCar { c: CarState; dono: number; mot: number; travel?: Budget; }
/** What is left of a limit, and when that was. */
interface Budget { n: number; at: number; }
/** What each connection has left. `hits` is by player number or car ID; `missed` means the room ignored something the game should send again. */
interface Budgets { hits: Map<number | string, Budget>; messages?: Budget; travel?: Budget; jump?: Budget; missed?: boolean; }
/** A car or person of the city. `sabe` is who was told about it, `x` its details. */
interface LiveEntity { v: LiveState; dono: number; em: number; sabe: Set<number>; x?: any; }
