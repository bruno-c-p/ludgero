type PlayerState = (number | string)[];
type CarState = (number | string | null)[];
type LiveState = any[];

interface Attachment { i: number; n: string; a: number; p: PlayerState | null; k: string; order: number; em?: number; sala?: string; away?: 1; }
interface SharedCar { c: CarState; dono: number; mot: number; travel?: Budget; }
interface Budget { n: number; at: number; }
interface Budgets { hits: Map<number | string, Budget>; messages?: Budget; travel?: Budget; jump?: Budget; missed?: boolean; }
interface LiveEntity { v: LiveState; dono: number; em: number; sabe: Set<number>; x?: any; }
