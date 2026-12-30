/** What the page's modules share through `window`, and what the browser has and the DOM library does not declare. */
interface Window {
  /** The city is ready and the game can be played. */
  READY?: boolean;
  PARADO?: number;
  VIVA: number;
  PLACA: () => string;
  RENDEU: () => string;
  /** Test hooks, only with `?teste`. */
  T?: any;
  TEMPOS?: any; PARTES_?: any; CUSTO_?: any; BOTTLENECK?: any;
  TELA: typeof TELA;
  /** The visit report: the inline script at the top of index.html. */
  VISIT: {
    allowed(): boolean; told(): boolean; start(): void; stop(): void; noticed(): void; mark(stage: string): void;
    follow(pace: () => object | null): void; gpu(maker: string, model: string | null): void; lost(behind: boolean): void;
  };
  webkitAudioContext?: typeof AudioContext;
}
/** Set by tela.js. When the game turns the page sideways, positions are already in the turned page. */
declare const TELA: any;

/** The elements are the ones in index.html: the code knows which kind each one is. */
interface Document { getElementById(id: string): any; }
interface ParentNode { querySelector(selectors: string): any; querySelectorAll(selectors: string): NodeListOf<any>; }

interface Navigator { standalone?: boolean; globalPrivacyControl?: boolean; }
interface Performance { memory?: { usedJSHeapSize: number }; }

/** What js/som/motor.js sees: it runs in the audio thread. */
declare class AudioWorkletProcessor { readonly port: MessagePort; }
declare function registerProcessor(name: string, processor: new (...a: any[]) => AudioWorkletProcessor): void;
declare const sampleRate: number;

/** What the Blood compiler adds to every program. The game's own calls come from the Blood source: see engine.mjs. */
interface EngineRuntime {
  memory: WebAssembly.Memory;
  __wasm_call_ctors?(): void;
  __blood_last_trap_ptr?(): number;
  blood_alloc(bytes: number, align: number): number;
  blood_free(at: number, bytes: number): void;
}

/** What the player chooses in Opções (Options). An option without a value is chosen by the device. */
interface Options {
  q: 0 | 1 | 2; esc?: number; auto: 0 | 1; sens: number; inv: 0 | 1;
  limite: 0 | 30 | 60; bordas?: 0 | 2 | 4; sombra: 0 | 1 | 2; longe: 0 | 1 | 2; sem: number; fps: 0 | 1;
}
