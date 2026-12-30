/** What the page and the server keep about a room. The messages (`RoomMessage`, `HelloMessage`, `RoomPlayer`) are made from pipeline/blood/protocol.mjs, which also says what each position of the lists below holds. */

/** `ROWS.PLAYER` */
type PlayerState = (number | string)[];
/** `ROWS.CAR` */
type CarState = (number | string | null)[];
/** `ROWS.LIVE_CAR`, `LIVE_PERSON` or `LIVE_COW` */
type LiveState = any[];

/** What the server keeps on each connection. `i` is 0 until the player joins, and again after they leave. `order` is the order of arrival, or 0 for a creator who returned: the lowest is the host. `sala` is the room code, until the player joins. */
interface Attachment { i: number; n: string; a: number; p: PlayerState | null; k: string; order: number; em?: number; sala?: string; }
/** A shared car. `dono` simulates it, `mot` drives it. */
interface SharedCar { c: CarState; dono: number; mot: number; }
/** A car or person of the city. `sabe` is who was told about it, `x` its details. */
interface LiveEntity { v: LiveState; dono: number; em: number; sabe: Set<number>; x?: any; }
